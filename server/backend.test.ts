import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { doesCardMatchRole, ROLE_SLOTS, type RoleSlot } from '../src/arenaEngine.ts';
import {
  autoAssignTimeoutFormation,
  computePlanChecksum,
  createBattleStateFromPlayer,
  resolveSeededPreMatchLeader,
  simulateDeterministicTurn,
} from '../src/gameCore.ts';
import { INITIAL_DECK, INITIAL_PLAYER_STATE } from '../src/gameState.ts';
import { checkLedgerDrift } from './anticheat.ts';
import { createServerApp } from './app.ts';
import {
  buildSignedTelegramInitDataForTest,
  issueSessionToken,
  validateTelegramInitData,
  verifySessionToken,
} from './auth.ts';
import { ServerStore } from './store.ts';

const TEST_BOT_TOKEN = '999999999:AAFakeTestBotTokenForHmacVerificationOnly';

async function startTestServer(store = new ServerStore(null)): Promise<{
  baseUrl: string;
  store: ServerStore;
  close: () => Promise<void>;
}> {
  const app = createServerApp(store);
  const server = http.createServer(app);
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const addr = server.address();
  if (!addr || typeof addr === 'string') {
    throw new Error('Failed to bind ephemeral port.');
  }
  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    store,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}

function makeSignedInitData(userId: number, username: string, authDateSec?: number): string {
  const nowSec = Math.floor(Date.now() / 1000);
  return buildSignedTelegramInitDataForTest(
    {
      auth_date: String(authDateSec ?? nowSec),
      query_id: `AAHdF6IQAAAAAN0XohD-${userId}`,
      user: JSON.stringify({
        id: userId,
        username,
        first_name: username,
      }),
    },
    TEST_BOT_TOKEN,
  );
}

test('Telegram HMAC-SHA256 validation accepts valid initData and rejects tampered or >24h expired payloads', () => {
  const nowMs = Date.now();
  const valid = makeSignedInitData(100200300, 'SungJinWoo', Math.floor(nowMs / 1000) - 60);
  const resValid = validateTelegramInitData(valid, TEST_BOT_TOKEN, nowMs);
  assert.equal(resValid.ok, true);
  if (resValid.ok) {
    assert.equal(resValid.data.telegramId, '100200300');
    assert.equal(resValid.data.username, '@SungJinWoo');
  }

  // Tampered hash
  const tampered = valid.replace(/hash=[a-f0-9]+/, 'hash=' + 'a'.repeat(64));
  const resTampered = validateTelegramInitData(tampered, TEST_BOT_TOKEN, nowMs);
  assert.equal(resTampered.ok, false);

  // Expired (>24h)
  const expired = makeSignedInitData(100200300, 'SungJinWoo', Math.floor(nowMs / 1000) - 90_000);
  const resExpired = validateTelegramInitData(expired, TEST_BOT_TOKEN, nowMs);
  assert.equal(resExpired.ok, false);

  // Session token issue/verify + tamper guard
  const token = issueSessionToken({
    playerId: 'plr_1',
    telegramId: '100200300',
    nowMs,
  });
  const verified = verifySessionToken(token, nowMs);
  assert.equal(verified.ok, true);
  const corruptedToken = `${token.slice(0, -4)}zzzz`;
  assert.equal(verifySessionToken(corruptedToken, nowMs).ok, false);
});

test('gameCore deterministic simulation produces identical outcomes on client & server seeds', () => {
  const duelA = createBattleStateFromPlayer({
    stance: 'Balanced',
    deck: INITIAL_DECK,
    shadowMonarchLevel: 2,
    mode: '2v2',
    playerName: '@SungJin',
    playerRank: 'E',
    playerWinStreak: 2,
  });
  const duelB = createBattleStateFromPlayer({
    stance: 'Balanced',
    deck: INITIAL_DECK,
    shadowMonarchLevel: 2,
    mode: '2v2',
    playerName: '@SungJin',
    playerRank: 'E',
    playerWinStreak: 2,
  });
  // Align hands to simulate identical server->client hydrated state
  const alignedB = structuredClone(duelA);
  assert.ok(duelB);

  const seed = 'deadbeef12345678';
  const nonce = '0011223344556677';
  const leadA = resolveSeededPreMatchLeader(duelA, seed, nonce, {
    method: 'COIN_FLIP',
    call: 'HEADS',
  });
  const leadB = resolveSeededPreMatchLeader(alignedB, seed, nonce, {
    method: 'COIN_FLIP',
    call: 'HEADS',
  });
  assert.equal(leadA.leaderSide, leadB.leaderSide);
  assert.equal(leadA.leaderDecision?.coinResult, leadB.leaderDecision?.coinResult);

  const autoA = autoAssignTimeoutFormation(leadA, seed, nonce);
  const simA = simulateDeterministicTurn(autoA, {
    seed,
    nonce,
    allowAutoFill: true,
    shadowMonarchLevel: 2,
    sovereignsEchoEquipped: true,
  });
  const simB = simulateDeterministicTurn(leadB, {
    seed,
    nonce,
    allowAutoFill: true,
    shadowMonarchLevel: 2,
    sovereignsEchoEquipped: true,
  });
  assert.equal(simA.outcomeHash, simB.outcomeHash);
  assert.equal(simA.finalState.playerHp, simB.finalState.playerHp);
  assert.equal(simA.finalState.opponentHp, simB.finalState.opponentHp);
});

test('End-to-end API routes enforce Telegram HMAC auth, anti-cheat checksum/outcome checks, card burning, packs, skills, and zero ledger drift', async () => {
  const prevToken = process.env.TELEGRAM_BOT_TOKEN;
  process.env.TELEGRAM_BOT_TOKEN = TEST_BOT_TOKEN;
  const { baseUrl, store, close } = await startTestServer();

  try {
    // 1. Reject previewMode when TELEGRAM_BOT_TOKEN is configured
    const rejectPreview = await fetch(`${baseUrl}/api/auth/telegram`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ previewMode: true }),
    });
    assert.equal(rejectPreview.status, 401);

    // 2. Authenticate valid signed Telegram user
    const initData = makeSignedInitData(55001122, 'MonarchHero');
    const authRes = await fetch(`${baseUrl}/api/auth/telegram`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Telegram-Init-Data': initData,
        'X-Device-Fingerprint': 'fp-test-device-1',
      },
      body: JSON.stringify({}),
    });
    assert.equal(authRes.status, 200);
    const authJson = (await authRes.json()) as {
      sessionToken: string;
      player: typeof INITIAL_PLAYER_STATE;
    };
    assert.ok(authJson.sessionToken);
    assert.equal(authJson.player.username, '@MonarchHero');
    assert.equal(authJson.player.cores, INITIAL_PLAYER_STATE.cores);

    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authJson.sessionToken}`,
      'X-Telegram-Init-Data': initData,
      'X-Device-Fingerprint': 'fp-test-device-1',
    };

    // 3. Start 1v1 battle, assign cards, test checksum tampering rejection (409), then valid clash
    const startRes = await fetch(`${baseUrl}/api/battle/start`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ mode: '1v1' }),
    });
    assert.equal(startRes.status, 200);
    const battle = (await startRes.json()) as {
      battleId: string;
      seed: string;
      nonce: string;
      duel: ReturnType<typeof createBattleStateFromPlayer>;
    };

    const pickSlot = (role: RoleSlot, used: Set<string>): string => {
      const exact = battle.duel.playerHand.find((c) => !used.has(c.id) && doesCardMatchRole(c, role));
      const any = exact ?? battle.duel.playerHand.find((c) => !used.has(c.id))!;
      used.add(any.id);
      return any.id;
    };
    const usedIds = new Set<string>();
    const slots: Record<RoleSlot, string> = {
      WARRIOR: pickSlot('WARRIOR', usedIds),
      SENTINEL: pickSlot('SENTINEL', usedIds),
      MAGE: pickSlot('MAGE', usedIds),
    };

    const assignRes = await fetch(`${baseUrl}/api/battle/assign`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ battleId: battle.battleId, slots }),
    });
    assert.equal(assignRes.status, 200);

    // Tampered checksum rejected & logged
    const badChecksumRes = await fetch(`${baseUrl}/api/battle/end-phase`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        battleId: battle.battleId,
        slots,
        clientChecksum: 'deadbeef00000000deadbeef00000000',
      }),
    });
    assert.equal(badChecksumRes.status, 409);

    // Tampered reportedOutcome rejected & logged
    const validChecksum = computePlanChecksum({
      battleId: battle.battleId,
      turn: battle.duel.turn,
      slots,
      playerHp: battle.duel.playerHp,
      opponentHp: battle.duel.opponentHp,
      seed: battle.seed,
      nonce: battle.nonce,
    });
    const forgedOutcomeRes = await fetch(`${baseUrl}/api/battle/end-phase`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        battleId: battle.battleId,
        slots,
        clientChecksum: validChecksum,
        reportedOutcome: { rpReward: 9999, coresReward: 50000, winner: 'PLAYER' },
      }),
    });
    assert.equal(forgedOutcomeRes.status, 409);

    // Valid end-phase succeeds
    const okEndRes = await fetch(`${baseUrl}/api/battle/end-phase`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        battleId: battle.battleId,
        slots,
        clientChecksum: validChecksum,
      }),
    });
    assert.equal(okEndRes.status, 200);
    const endJson = (await okEndRes.json()) as {
      outcomeHash: string;
      clashedDuel: typeof battle.duel;
      nextDuel: typeof battle.duel;
    };
    assert.ok(endJson.outcomeHash);
    assert.equal(endJson.clashedDuel.phase, 'CLASH_RESOLVE');

    // 4. Open Obsidian Pack via server RNG
    const packRes = await fetch(`${baseUrl}/api/packs/open`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ packId: 'obsidian-rune-pack' }),
    });
    assert.equal(packRes.status, 200);
    const packJson = (await packRes.json()) as {
      player: typeof INITIAL_PLAYER_STATE;
    };

    // 5. Burn extra fodder card -> target non-Shadow card; reject burning Shadow as target
    const nonShadowTarget = packJson.player.deck.find((c) => c.rarity !== 'SHADOW')!;
    const fodder = packJson.player.deck.find(
      (c) => c.id !== nonShadowTarget.id && c.rarity === 'COMMON',
    );
    const shadowTarget = packJson.player.deck.find((c) => c.rarity === 'SHADOW')!;

    const rejectShadowBurn = await fetch(`${baseUrl}/api/cards/burn`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ targetCardId: shadowTarget.id, fodderCardId: nonShadowTarget.id }),
    });
    assert.equal(rejectShadowBurn.status, 400);

    if (fodder) {
      const burnRes = await fetch(`${baseUrl}/api/cards/burn`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ targetCardId: nonShadowTarget.id, fodderCardId: fodder.id }),
      });
      assert.equal(burnRes.status, 200);
      const burnJson = (await burnRes.json()) as {
        updatedCard: { upgradeLevel?: number };
      };
      assert.equal(burnJson.updatedCard.upgradeLevel, 1);
    }

    // 6. Skill equip/upgrade & Leaderboard fetch
    const skillRes = await fetch(`${baseUrl}/api/skills/equip`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ action: 'upgrade', skillId: 'shadow-affinity' }),
    });
    assert.equal(skillRes.status, 200);

    const lbRes = await fetch(`${baseUrl}/api/leaderboard/s-rank`, {
      method: 'GET',
      headers: authHeaders,
    });
    assert.equal(lbRes.status, 200);

    // 7. Verify zero ledger drift & anti-cheat logs recorded tampered attempt
    const audit = await store.readOnly((db) => {
      const pid = db.telegramIndex['55001122']!;
      const player = db.players[pid]!;
      return {
        drift: checkLedgerDrift(player, db.ledger),
        logs: db.anticheat_logs.map((l) => l.event_type),
      };
    });
    assert.equal(audit.drift.hasDrift, false);
    assert.ok(audit.logs.includes('ANTI_CHEAT_CHECKSUM_MISMATCH'));
    assert.ok(audit.logs.includes('ANTI_CHEAT_OUTCOME_MISMATCH'));
  } finally {
    if (prevToken === undefined) {
      delete process.env.TELEGRAM_BOT_TOKEN;
    } else {
      process.env.TELEGRAM_BOT_TOKEN = prevToken;
    }
    await close();
  }
});

test('Multi-account cohort (>3 accounts on same IP within 24h) flags cohort and rate limiter blocks flood', async () => {
  const prevToken = process.env.TELEGRAM_BOT_TOKEN;
  process.env.TELEGRAM_BOT_TOKEN = TEST_BOT_TOKEN;
  const { baseUrl, store, close } = await startTestServer();

  try {
    // Register 4 distinct Telegram users from identical IP
    for (let i = 1; i <= 4; i++) {
      const id = 700000 + i;
      const initData = makeSignedInitData(id, `AltUser${i}`);
      const res = await fetch(`${baseUrl}/api/auth/telegram`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Telegram-Init-Data': initData,
          'X-Forwarded-For': '203.0.113.55',
          'X-Device-Fingerprint': 'fp-shared-emulator',
        },
        body: JSON.stringify({}),
      });
      assert.equal(res.status, 200);
    }

    const flaggedAudit = await store.readOnly((db) => ({
      flaggedCount: Object.values(db.players).filter((p) => p.flagged_review).length,
      events: db.anticheat_logs.map((l) => l.event_type),
    }));
    assert.equal(flaggedAudit.flaggedCount, 4);
    assert.ok(flaggedAudit.events.includes('MULTI_ACCOUNT_IP_COHORT'));

    // Rate limit test on /api/auth/telegram (limit 25/min per actor+IP)
    const spamInitData = makeSignedInitData(888888, 'RateSpammer');
    let hit429 = false;
    for (let attempt = 0; attempt < 30; attempt++) {
      const r = await fetch(`${baseUrl}/api/auth/telegram`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Telegram-Init-Data': spamInitData,
          'X-Forwarded-For': '198.51.100.9',
        },
        body: JSON.stringify({}),
      });
      if (r.status === 429) {
        hit429 = true;
        break;
      }
    }
    assert.equal(hit429, true);
  } finally {
    if (prevToken === undefined) {
      delete process.env.TELEGRAM_BOT_TOKEN;
    } else {
      process.env.TELEGRAM_BOT_TOKEN = prevToken;
    }
    await close();
  }
});
