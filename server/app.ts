import crypto from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  acceptPartnerOffer,
  getPlayerSkillMonarchLevel,
  hasSovereignsEchoEquipped,
  offerPartnerCard,
  ROLE_SLOTS,
  sendStrategyPing,
  swapLeaderAfterTurn2,
  type CoinFace,
  type RoleSlot,
  type StrategyPingId,
} from '../src/arenaEngine.ts';
import {
  applyRequestedFormationSlots,
  computePlanChecksum,
  createBattleStateFromPlayer,
  resolveSeededPreMatchLeader,
  sanitizeDuelForClient,
  simulateDeterministicTurn,
} from '../src/gameCore.ts';
import {
  acceptAscension,
  advanceScenarioDay,
  applyColiseumOutcome,
  burnCardToUpgrade,
  completeFinalTrial,
  declineAscension,
  dismissRankTransition,
  equipPassiveSkill,
  extractAndEquipShadow,
  lockArenaStance,
  revealHiddenRule,
  sacrificeDeckCard,
  startNewSeason,
  toggleDeckCardSlot,
  unequipPassiveSkill,
  unlockOrEquipFoil,
  unsealObsidianPack,
  upgradePassiveSkill,
  type ArenaStance,
  type CardFoilId,
} from '../src/gameState.ts';
import {
  createAntiCheatLog,
  detectSharedIpCohort,
  runAnomalyScan,
} from './anticheat.ts';
import {
  getTelegramBotToken,
  issueSessionToken,
  validateTelegramInitData,
  verifySessionToken,
} from './auth.ts';
import { SlidingWindowRateLimiter } from './rateLimit.ts';
import {
  appendLedgerEntry,
  buildServerSRankLeaderboard,
  createInitialPlayerInDb,
  getPlayerCombinedDeck,
  ServerStore,
  syncPlayerFromClientDeckMutation,
  toClientPlayerState,
  upsertPlayerLeaderboardEntry,
  type BattleRecord,
  type DatabaseState,
  type Lobby2v2Record,
  type PlayerRecord,
} from './store.ts';

interface AuthenticatedContext {
  playerId: string;
  telegramId: string;
  ip: string;
  deviceFingerprint: string;
}

type AuthedRequest = Request & { authCtx?: AuthenticatedContext };

function getClientIp(req: Request): string {
  const xff = req.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  return (req.ip || req.socket?.remoteAddress || '127.0.0.1').slice(0, 64);
}

function getDeviceFingerprint(req: Request): string {
  const raw =
    req.get('x-device-fingerprint') ||
    (typeof req.body?.deviceFingerprint === 'string' ? req.body.deviceFingerprint : '') ||
    'unknown-device';
  return raw.replace(/[^a-zA-Z0-9_.:-]/g, '').slice(0, 64) || 'unknown-device';
}

function getRawInitDataFromRequest(req: Request): string | null {
  const headerInitData = req.get('x-telegram-init-data');
  if (typeof headerInitData === 'string' && headerInitData.trim().length > 0) {
    return headerInitData.trim();
  }
  const authHeader = req.get('authorization');
  if (typeof authHeader === 'string' && authHeader.startsWith('tma ')) {
    const val = authHeader.slice(4).trim();
    if (val) return val;
  }
  if (req.body && typeof req.body === 'object' && typeof req.body.initData === 'string') {
    const val = req.body.initData.trim();
    if (val) return val;
  }
  return null;
}

function getBearerTokenFromRequest(req: Request): string | null {
  const authHeader = req.get('authorization');
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    return token || null;
  }
  return null;
}

function isValidIdString(val: unknown, maxLen = 128): val is string {
  return typeof val === 'string' && val.length > 0 && val.length <= maxLen && /^[a-zA-Z0-9_.-]+$/.test(val);
}

function applyLedgerSyncedState(
  db: DatabaseState,
  player: PlayerRecord,
  nextState: ReturnType<typeof toClientPlayerState>,
  reason: string,
  battleId?: string,
): void {
  const coreDelta = nextState.cores - player.cores;
  const rpDelta = nextState.rp - player.rp;
  const insightDelta = nextState.insight - player.insight;

  player.username = nextState.username;
  player.rank = nextState.rank;
  player.rp = nextState.rp;
  player.peak_rank = nextState.peakRank;
  player.peak_rp = nextState.peakRp;
  player.wins = nextState.wins;
  player.losses = nextState.losses;
  player.streak = nextState.streak;
  player.cores = nextState.cores;
  player.insight = nextState.insight;
  player.max_insight = nextState.maxInsight;
  player.season_id = nextState.seasonNumber;
  player.season_day = nextState.seasonDay;
  player.season_total_days = nextState.seasonTotalDays;
  player.season_new_gods_ascended = nextState.seasonNewGodsAscended;
  player.ascension_status = nextState.ascensionStatus;
  player.divine_rank = nextState.godTier;
  player.last_rank_transition = nextState.lastRankTransition;
  player.scenario_day = nextState.scenarioDay;
  player.scenario_total_days = nextState.scenarioTotalDays;
  player.hidden_rule_revealed = nextState.hiddenRuleRevealed;
  player.selected_stance = nextState.selectedStance;
  player.last_duel_result = nextState.lastDuelResult;
  player.scanlines_enabled = nextState.scanlinesEnabled;
  player.particles_enabled = nextState.particlesEnabled;
  player.deck_slots = [...nextState.deckSlots];
  player.unlocked_foils = [...nextState.unlockedFoils];
  player.equipped_foil = nextState.equippedFoil;
  player.equipped_skill_ids = [...nextState.equippedSkillIds];
  player.skill_levels = { ...nextState.skillLevels };
  player.pack_open_count = nextState.packOpenCount;
  player.updated_at = new Date().toISOString();

  syncPlayerFromClientDeckMutation(db, player.player_id, nextState);

  if (coreDelta !== 0) {
    appendLedgerEntry(db, {
      player_id: player.player_id,
      delta_type: 'CORES',
      delta_amount: coreDelta,
      balance_after: player.cores,
      reason,
      battle_id: battleId,
    });
  }
  if (rpDelta !== 0) {
    appendLedgerEntry(db, {
      player_id: player.player_id,
      delta_type: 'RP',
      delta_amount: rpDelta,
      balance_after: player.rp,
      reason,
      battle_id: battleId,
    });
  }
  if (insightDelta !== 0) {
    appendLedgerEntry(db, {
      player_id: player.player_id,
      delta_type: 'INSIGHT',
      delta_amount: insightDelta,
      balance_after: player.insight,
      reason,
      battle_id: battleId,
    });
  }

  upsertPlayerLeaderboardEntry(db, player);
}

export function createServerApp(store = new ServerStore()): express.Express {
  const app = express();
  const rateLimiter = new SlidingWindowRateLimiter();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  // Defensive security headers (no X-Frame-Options because Mini App & preview run in iframes)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const enforceRateLimit = (group: string) => {
    return (req: AuthedRequest, res: Response, next: NextFunction) => {
      const ip = getClientIp(req);
      const actor = req.authCtx?.telegramId ?? 'anon';
      const check = rateLimiter.checkAndConsume(group, `${actor}:${ip}`);
      if (!check.allowed) {
        res.setHeader('Retry-After', String(check.retryAfterSec));
        res.status(429).json({
          error: 'Too many requests. Please slow down.',
          retryAfterSec: check.retryAfterSec,
        });
        return;
      }
      next();
    };
  };

  const requireAuth = async (req: AuthedRequest, res: Response, next: NextFunction) => {
    const botToken = getTelegramBotToken();
    const rawInitData = getRawInitDataFromRequest(req);
    const bearer = getBearerTokenFromRequest(req);
    const ip = getClientIp(req);
    const fp = getDeviceFingerprint(req);

    // If raw Telegram initData is attached, always verify it when botToken is configured
    if (rawInitData) {
      if (!botToken) {
        res.status(503).json({
          error: 'Telegram Bot Token is not configured on the server to verify initData.',
        });
        return;
      }
      const verified = validateTelegramInitData(rawInitData, botToken);
      if (!verified.ok) {
        res.status(401).json({ error: verified.reason });
        return;
      }
      // Also ensure bearer token (if provided) belongs to the exact same telegram_id
      if (bearer) {
        const session = verifySessionToken(bearer);
        if (!session.ok || session.payload.tgId !== verified.data.telegramId) {
          res.status(401).json({ error: 'Session token does not match Telegram identity.' });
          return;
        }
      }

      const player = await store.readOnly((db) => {
        const pid = db.telegramIndex[verified.data.telegramId];
        return pid ? db.players[pid] : undefined;
      });
      if (!player) {
        res.status(401).json({ error: 'Player session not initialized. Call /api/auth/telegram first.' });
        return;
      }
      req.authCtx = {
        playerId: player.player_id,
        telegramId: player.telegram_id,
        ip,
        deviceFingerprint: fp,
      };
      next();
      return;
    }

    if (!bearer) {
      res.status(401).json({ error: 'Authentication required (Telegram initData or Bearer session).' });
      return;
    }

    const session = verifySessionToken(bearer);
    if (!session.ok) {
      res.status(401).json({ error: session.reason });
      return;
    }

    // Production guard: preview sessions cannot access APIs once TELEGRAM_BOT_TOKEN is configured
    if (botToken && session.payload.isPreview) {
      res.status(401).json({ error: 'Telegram WebApp initData session required.' });
      return;
    }

    const playerExists = await store.readOnly((db) => Boolean(db.players[session.payload.sub]));
    if (!playerExists) {
      res.status(401).json({ error: 'Account not found for session.' });
      return;
    }

    req.authCtx = {
      playerId: session.payload.sub,
      telegramId: session.payload.tgId,
      ip,
      deviceFingerprint: fp,
    };
    next();
  };

  app.get('/api/health', (_req, res) => {
    const botConfigured = Boolean(getTelegramBotToken());
    res.json({
      ok: true,
      authMode: botConfigured ? 'telegram-hmac' : 'preview-session',
      storage: 'transactional-server-store',
    });
  });

  /* ------------------------------------------------------------------ */
  /* 1. SECURE TELEGRAM AUTH                                            */
  /* ------------------------------------------------------------------ */
  app.post('/api/auth/telegram', enforceRateLimit('auth'), async (req: AuthedRequest, res: Response) => {
    const botToken = getTelegramBotToken();
    const rawInitData = getRawInitDataFromRequest(req);
    const ip = getClientIp(req);
    const deviceFingerprint = getDeviceFingerprint(req);

    let telegramId: string;
    let username: string;
    let accountAgeDaysEstimate: number;
    let isPreview = false;

    if (botToken) {
      if (!rawInitData) {
        res.status(401).json({ error: 'Missing Telegram initData.' });
        return;
      }
      const verified = validateTelegramInitData(rawInitData, botToken);
      if (!verified.ok) {
        res.status(401).json({ error: verified.reason });
        return;
      }
      telegramId = verified.data.telegramId;
      username = verified.data.username;
      accountAgeDaysEstimate = verified.data.accountAgeDaysEstimate;
    } else if (rawInitData) {
      res.status(503).json({ error: 'Server TELEGRAM_BOT_TOKEN is not configured.' });
      return;
    } else if (req.body?.previewMode === true) {
      const previewSeed = isValidIdString(req.body?.previewId, 48)
        ? req.body.previewId
        : 'sungjin-preview';
      telegramId = `preview-${previewSeed}`;
      username = '@SungJin';
      accountAgeDaysEstimate = 365;
      isPreview = true;
    } else {
      res.status(401).json({ error: 'Telegram initData required.' });
      return;
    }

    const authResult = await store.runTransaction((db) => {
      const existed = Boolean(db.telegramIndex[telegramId]);
      const player = createInitialPlayerInDb(db, {
        telegramId,
        username,
        ip,
        deviceFingerprint,
        accountAgeDaysEstimate,
      });

      if (!existed) {
        const cohort = detectSharedIpCohort({
          players: Object.values(db.players),
          ip,
        });
        if (cohort.exceeded) {
          for (const pid of cohort.cohortIds) {
            const target = db.players[pid];
            if (target) {
              target.flagged_review = true;
              target.flag_reason = 'SHARED_IP_COHORT';
            }
          }
          db.anticheat_logs.push(
            createAntiCheatLog({
              player_id: player.player_id,
              telegram_id: player.telegram_id,
              ip,
              device_fingerprint: deviceFingerprint,
              event_type: 'MULTI_ACCOUNT_IP_COHORT',
              severity: 'HIGH',
              details: `${cohort.cohortIds.length} accounts registered from same IP within 24h`,
            }),
          );
        }
      }

      const anomalies = runAnomalyScan({
        player,
        cards: db.cards_inventory[player.player_id] ?? [],
        ledger: db.ledger,
        ip,
      });
      if (anomalies.length > 0) {
        db.anticheat_logs.push(...anomalies);
        if (anomalies.some((a) => a.severity === 'HIGH' || a.severity === 'CRITICAL')) {
          player.flagged_review = true;
          player.flag_reason = anomalies[0]!.event_type;
        }
      }

      return {
        playerId: player.player_id,
        telegramId: player.telegram_id,
        flaggedReview: player.flagged_review,
        flagReason: player.flag_reason,
        clientPlayer: toClientPlayerState(db, player.player_id),
      };
    });

    const sessionToken = issueSessionToken({
      playerId: authResult.playerId,
      telegramId: authResult.telegramId,
      isPreview,
    });

    res.json({
      sessionToken,
      authMode: isPreview ? 'preview' : 'telegram',
      player: authResult.clientPlayer,
      flaggedReview: authResult.flaggedReview,
      flagReason: authResult.flagReason,
    });
  });

  /* ------------------------------------------------------------------ */
  /* 2. PLAYER PROFILE                                                  */
  /* ------------------------------------------------------------------ */
  app.get('/api/player/me', requireAuth, enforceRateLimit('default'), async (req: AuthedRequest, res: Response) => {
    const { playerId } = req.authCtx!;
    const data = await store.readOnly((db) => {
      const player = db.players[playerId];
      if (!player) return null;
      const board = buildServerSRankLeaderboard(db, playerId);
      return {
        player: toClientPlayerState(db, playerId),
        shadowCards: db.shadow_cards[playerId] ?? [],
        ledgerCount: db.ledger.filter((e) => e.player_id === playerId).length,
        leaderboardPosition: board.position,
        flaggedReview: player.flagged_review,
        flagReason: player.flag_reason,
      };
    });
    if (!data) {
      res.status(404).json({ error: 'Player not found.' });
      return;
    }
    res.json(data);
  });

  /* ------------------------------------------------------------------ */
  /* 3. BATTLE START / ASSIGN / END-PHASE (ANTI-CHEAT DETERMINISTIC)    */
  /* ------------------------------------------------------------------ */
  app.post('/api/battle/start', requireAuth, enforceRateLimit('battle-start'), async (req: AuthedRequest, res: Response) => {
    const { playerId } = req.authCtx!;
    const mode = req.body?.mode === '2v2' ? '2v2' : '1v1';
    const fromScenario = Boolean(req.body?.fromScenario);
    const requestedFinalTrial = Boolean(req.body?.isFinalTrial);

    const created = await store.runTransaction((db) => {
      const player = db.players[playerId];
      if (!player) return { error: 'Player not found.' as const };

      if (
        requestedFinalTrial &&
        player.ascension_status !== 'IN_TRIAL' &&
        player.ascension_status !== 'ELIGIBLE'
      ) {
        return { error: 'Final Ascension Trial is not unlocked yet.' as const };
      }

      const clientPlayer = toClientPlayerState(db, playerId);
      const duel = createBattleStateFromPlayer({
        stance: clientPlayer.selectedStance,
        deck: getPlayerCombinedDeck(db, playerId),
        shadowMonarchLevel: getPlayerSkillMonarchLevel(clientPlayer),
        mode,
        playerName: clientPlayer.username,
        playerRank: clientPlayer.rank,
        playerWinStreak: clientPlayer.streak,
        isFinalTrial: requestedFinalTrial,
      });

      const battleId = `btl-${crypto.randomBytes(8).toString('hex')}`;
      const seed = crypto.randomBytes(16).toString('hex');
      const nonce = crypto.randomBytes(8).toString('hex');
      const nowIso = new Date().toISOString();

      const record: BattleRecord = {
        battle_id: battleId,
        mode,
        seed,
        nonce,
        player_ids: [playerId],
        from_scenario: fromScenario,
        is_final_trial: requestedFinalTrial,
        deploy_state: null,
        resolved_state: null,
        duel_state: duel,
        outcome_hash: null,
        used_outcome_hashes: [],
        status: duel.phase === 'PRE_MATCH' ? 'PRE_MATCH' : 'PLANNING',
        created_at: nowIso,
        updated_at: nowIso,
      };
      db.battles[battleId] = record;

      return {
        battleId,
        seed,
        nonce,
        duel: sanitizeDuelForClient(duel),
      };
    });

    if ('error' in created) {
      res.status(400).json({ error: created.error });
      return;
    }
    res.json(created);
  });

  app.post('/api/battle/assign', requireAuth, enforceRateLimit('battle-assign'), async (req: AuthedRequest, res: Response) => {
    const { playerId } = req.authCtx!;
    const { battleId, slots } = req.body ?? {};
    if (!isValidIdString(battleId)) {
      res.status(400).json({ error: 'Invalid battleId.' });
      return;
    }
    if (!slots || typeof slots !== 'object') {
      res.status(400).json({ error: 'slots object required.' });
      return;
    }

    const cleanSlots: Partial<Record<RoleSlot, string | null>> = {};
    for (const role of ROLE_SLOTS) {
      const val = (slots as Record<string, unknown>)[role];
      if (val === null || val === undefined) {
        cleanSlots[role] = null;
      } else if (isValidIdString(val)) {
        cleanSlots[role] = val;
      } else {
        res.status(400).json({ error: `Invalid card ID in ${role} slot.` });
        return;
      }
    }

    const result = await store.runTransaction((db) => {
      const battle = db.battles[battleId];
      if (!battle || !battle.player_ids.includes(playerId)) {
        return { status: 404 as const, error: 'Battle not found.' };
      }
      if (battle.status === 'FINISHED' || battle.duel_state.phase !== 'PLANNING') {
        return { status: 409 as const, error: 'Battle is not accepting card assignments.' };
      }

      const applied = applyRequestedFormationSlots(battle.duel_state, cleanSlots);
      if (applied.error) {
        return { status: 400 as const, error: applied.error };
      }

      battle.deploy_state = cleanSlots;
      battle.duel_state = applied.nextState;
      battle.updated_at = new Date().toISOString();

      return {
        status: 200 as const,
        battleId,
        duel: sanitizeDuelForClient(applied.nextState),
      };
    });

    if (result.status !== 200) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.post('/api/battle/end-phase', requireAuth, enforceRateLimit('battle-end'), async (req: AuthedRequest, res: Response) => {
    const { playerId, telegramId, ip, deviceFingerprint } = req.authCtx!;
    const { battleId, slots, timeoutAutoAssign, clientChecksum, reportedOutcome } = req.body ?? {};
    if (!isValidIdString(battleId)) {
      res.status(400).json({ error: 'Invalid battleId.' });
      return;
    }

    const cleanSlots: Partial<Record<RoleSlot, string | null>> | undefined =
      slots && typeof slots === 'object'
        ? {
            WARRIOR: isValidIdString(slots.WARRIOR) ? slots.WARRIOR : null,
            SENTINEL: isValidIdString(slots.SENTINEL) ? slots.SENTINEL : null,
            MAGE: isValidIdString(slots.MAGE) ? slots.MAGE : null,
          }
        : undefined;

    const outcome = await store.runTransaction((db) => {
      const player = db.players[playerId];
      const battle = db.battles[battleId];
      if (!player || !battle || !battle.player_ids.includes(playerId)) {
        return { status: 404 as const, error: 'Battle not found.' };
      }
      if (battle.status === 'FINISHED' || battle.duel_state.phase !== 'PLANNING') {
        return { status: 409 as const, error: 'Battle phase is already locked or finished.' };
      }

      // Verify optional clientChecksum against authoritative battle seed/nonce/slots
      if (typeof clientChecksum === 'string' && clientChecksum.length > 0 && !timeoutAutoAssign) {
        const slotsForCheck: Partial<Record<RoleSlot, string | null>> = cleanSlots ?? {
          WARRIOR: battle.duel_state.playerSlots.WARRIOR?.id ?? null,
          SENTINEL: battle.duel_state.playerSlots.SENTINEL?.id ?? null,
          MAGE: battle.duel_state.playerSlots.MAGE?.id ?? null,
        };
        const expectedChecksum = computePlanChecksum({
          battleId,
          turn: battle.duel_state.turn,
          slots: slotsForCheck,
          playerHp: battle.duel_state.playerHp,
          opponentHp: battle.duel_state.opponentHp,
          seed: battle.seed,
          nonce: battle.nonce,
        });
        if (clientChecksum !== expectedChecksum) {
          db.anticheat_logs.push(
            createAntiCheatLog({
              player_id: playerId,
              telegram_id: telegramId,
              ip,
              device_fingerprint: deviceFingerprint,
              event_type: 'ANTI_CHEAT_CHECKSUM_MISMATCH',
              severity: 'HIGH',
              details: `Plan checksum mismatch on battle ${battleId} turn ${battle.duel_state.turn}`,
            }),
          );
          return { status: 409 as const, error: 'Client state checksum mismatch rejected.' };
        }
      }

      const clientPlayer = toClientPlayerState(db, playerId);
      const existingShadowSourceIds = (db.shadow_cards[playerId] ?? []).map((s) => s.original_card_id);

      const sim = simulateDeterministicTurn(battle.duel_state, {
        seed: battle.seed,
        nonce: battle.nonce,
        slots: cleanSlots,
        allowAutoFill: Boolean(timeoutAutoAssign),
        shadowMonarchLevel: getPlayerSkillMonarchLevel(clientPlayer),
        sovereignsEchoEquipped: hasSovereignsEchoEquipped(clientPlayer),
        existingShadowSourceIds,
      });

      if (sim.error) {
        return { status: 400 as const, error: sim.error };
      }

      // Anti-cheat: if client reported outcome hash or rewards, compare with deterministic server replay
      if (reportedOutcome && typeof reportedOutcome === 'object') {
        const rep = reportedOutcome as Record<string, unknown>;
        const hashMismatch =
          typeof rep.outcomeHash === 'string' && rep.outcomeHash !== sim.outcomeHash;
        const rpMismatch =
          typeof rep.rpReward === 'number' && rep.rpReward !== sim.finalState.rpReward;
        const coreMismatch =
          typeof rep.coresReward === 'number' && rep.coresReward !== sim.finalState.coresReward;
        const winnerMismatch =
          typeof rep.winner === 'string' && rep.winner !== sim.finalState.winner;

        if (hashMismatch || rpMismatch || coreMismatch || winnerMismatch) {
          db.anticheat_logs.push(
            createAntiCheatLog({
              player_id: playerId,
              telegram_id: telegramId,
              ip,
              device_fingerprint: deviceFingerprint,
              event_type: 'ANTI_CHEAT_OUTCOME_MISMATCH',
              severity: 'CRITICAL',
              details: `Client reported tampered outcome on battle ${battleId} (rp=${String(rep.rpReward)} vs ${sim.finalState.rpReward}, cores=${String(rep.coresReward)} vs ${sim.finalState.coresReward})`,
            }),
          );
          player.flagged_review = true;
          player.flag_reason = 'ANTI_CHEAT_OUTCOME_MISMATCH';
          return { status: 409 as const, error: 'Outcome verification mismatch; anti-cheat logged.' };
        }
      }

      // Guard against duplicate outcome hash replay
      if (battle.used_outcome_hashes.includes(sim.outcomeHash)) {
        db.anticheat_logs.push(
          createAntiCheatLog({
            player_id: playerId,
            telegram_id: telegramId,
            ip,
            device_fingerprint: deviceFingerprint,
            event_type: 'DUPLICATE_OUTCOME_REPLAY',
            severity: 'HIGH',
            details: `Repeated outcome hash ${sim.outcomeHash} on battle ${battleId}`,
          }),
        );
        return { status: 409 as const, error: 'Duplicate battle outcome replay rejected.' };
      }

      battle.used_outcome_hashes.push(sim.outcomeHash);
      battle.deploy_state = cleanSlots ?? battle.deploy_state;
      battle.resolved_state = sim.clashedState;
      battle.duel_state = sim.finalState;
      battle.outcome_hash = sim.outcomeHash;
      battle.updated_at = new Date().toISOString();

      let rewardsBlocked = false;

      if (sim.finalState.phase === 'DUEL_END') {
        battle.status = 'FINISHED';

        // Persist Graveyard entries from this duel
        for (const entry of sim.finalState.playerGraveyard) {
          const alreadyLogged = db.graveyard.some(
            (g) => g.battle_id === battleId && g.player_id === playerId && g.card_id === entry.card.id,
          );
          if (!alreadyLogged) {
            db.graveyard.push({
              id: `grv-${crypto.randomBytes(6).toString('hex')}`,
              player_id: playerId,
              card_id: entry.card.id,
              card_name: entry.card.name,
              rarity: entry.card.rarity,
              role: entry.role,
              cause_of_death: entry.causeOfDeath,
              destroyed_at: new Date().toISOString(),
              battle_id: battleId,
            });
          }
        }

        const won = sim.finalState.winner === 'PLAYER';
        const isDraw = sim.finalState.winner === 'DRAW';
        let nextPlayerState = clientPlayer;

        if (player.flagged_review) {
          rewardsBlocked = true;
          db.anticheat_logs.push(
            createAntiCheatLog({
              player_id: playerId,
              telegram_id: telegramId,
              ip,
              device_fingerprint: deviceFingerprint,
              event_type: 'FLAGGED_REWARD_RESTRICTED',
              severity: 'MEDIUM',
              details: `Restricted positive rewards on battle ${battleId} while account is flagged (${player.flag_reason ?? 'REVIEW'})`,
            }),
          );
          nextPlayerState = applyColiseumOutcome(clientPlayer, {
            won,
            isDraw,
            coresDelta: 0,
            rpDelta: Math.min(0, sim.finalState.rpReward),
            opponentRank: sim.finalState.opponentRank,
            mode: sim.finalState.mode,
            fromScenario: battle.from_scenario,
          });
        } else if (battle.is_final_trial) {
          nextPlayerState = completeFinalTrial(clientPlayer, won);
        } else {
          nextPlayerState = applyColiseumOutcome(clientPlayer, {
            won,
            isDraw,
            coresDelta: sim.finalState.coresReward + sim.finalState.mvpBonusCores,
            rpDelta: sim.finalState.rpReward,
            opponentRank: sim.finalState.opponentRank,
            mode: sim.finalState.mode,
            fromScenario: battle.from_scenario,
          });
        }

        // Apply unique Shadow Extraction if Sovereign's Echo extracted a card and rewards aren't restricted
        if (won && !rewardsBlocked && sim.finalState.extractedShadow) {
          const sourceId =
            sim.finalState.extractedShadow.sourceCardId ?? sim.finalState.extractedShadow.id;
          const hasShadowAlready = (db.shadow_cards[playerId] ?? []).some(
            (s) => s.original_card_id === sourceId,
          );
          if (!hasShadowAlready) {
            nextPlayerState = extractAndEquipShadow(nextPlayerState, sim.finalState.extractedShadow);
          }
        }

        const rpDeltaApplied = nextPlayerState.rp - player.rp;
        applyLedgerSyncedState(
          db,
          player,
          nextPlayerState,
          battle.is_final_trial ? 'FINAL_ASCENSION_TRIAL' : `BATTLE_${battle.mode}_END`,
          battleId,
        );

        const anomalies = runAnomalyScan({
          player,
          cards: db.cards_inventory[playerId] ?? [],
          ledger: db.ledger,
          recentRpDelta: rpDeltaApplied,
          ip,
        });
        if (anomalies.length > 0) {
          db.anticheat_logs.push(...anomalies);
        }
      }

      return {
        status: 200 as const,
        battleId,
        outcomeHash: sim.outcomeHash,
        clashedDuel: sanitizeDuelForClient(sim.clashedState),
        nextDuel: sanitizeDuelForClient(sim.finalState),
        player: toClientPlayerState(db, playerId),
        rewardsBlocked,
      };
    });

    if (outcome.status !== 200) {
      res.status(outcome.status).json({ error: outcome.error });
      return;
    }
    res.json(outcome);
  });

  /* ------------------------------------------------------------------ */
  /* 4. 2v2 TWIN VESSEL LOBBY & LEADER COIN                             */
  /* ------------------------------------------------------------------ */
  app.post('/api/2v2/create', requireAuth, enforceRateLimit('2v2'), async (req: AuthedRequest, res: Response) => {
    const { playerId } = req.authCtx!;
    const fromScenario = Boolean(req.body?.fromScenario);

    const created = await store.runTransaction((db) => {
      const player = db.players[playerId];
      if (!player) return null;
      const clientPlayer = toClientPlayerState(db, playerId);
      const duel = createBattleStateFromPlayer({
        stance: clientPlayer.selectedStance,
        deck: getPlayerCombinedDeck(db, playerId),
        shadowMonarchLevel: getPlayerSkillMonarchLevel(clientPlayer),
        mode: '2v2',
        playerName: clientPlayer.username,
        playerRank: clientPlayer.rank,
        playerWinStreak: clientPlayer.streak,
      });

      const lobbyId = `lob-${crypto.randomBytes(6).toString('hex')}`;
      const battleId = `btl-${crypto.randomBytes(8).toString('hex')}`;
      const seed = crypto.randomBytes(16).toString('hex');
      const nonce = crypto.randomBytes(8).toString('hex');
      const nowIso = new Date().toISOString();

      const battle: BattleRecord = {
        battle_id: battleId,
        mode: '2v2',
        seed,
        nonce,
        player_ids: [playerId],
        from_scenario: fromScenario,
        is_final_trial: false,
        deploy_state: null,
        resolved_state: null,
        duel_state: duel,
        outcome_hash: null,
        used_outcome_hashes: [],
        status: 'PRE_MATCH',
        created_at: nowIso,
        updated_at: nowIso,
      };
      db.battles[battleId] = battle;

      const lobby: Lobby2v2Record = {
        lobby_id: lobbyId,
        host_player_id: playerId,
        partner_player_id: null,
        partner_name: '@Kael',
        mode: '2v2',
        status: 'READY',
        battle_id: battleId,
        leader_side: null,
        coin_result: null,
        created_at: nowIso,
      };
      db.lobbies_2v2[lobbyId] = lobby;

      return {
        lobbyId,
        battleId,
        seed,
        nonce,
        lobby,
        duel: sanitizeDuelForClient(duel),
      };
    });

    if (!created) {
      res.status(404).json({ error: 'Player not found.' });
      return;
    }
    res.json(created);
  });

  app.post('/api/2v2/join', requireAuth, enforceRateLimit('2v2'), async (req: AuthedRequest, res: Response) => {
    const { playerId } = req.authCtx!;
    const { lobbyId } = req.body ?? {};
    if (!isValidIdString(lobbyId)) {
      res.status(400).json({ error: 'Invalid lobbyId.' });
      return;
    }

    const joined = await store.runTransaction((db) => {
      const lobby = db.lobbies_2v2[lobbyId];
      const player = db.players[playerId];
      if (!lobby || !player) return { status: 404 as const, error: 'Lobby not found.' };
      if (!lobby.battle_id || !db.battles[lobby.battle_id]) {
        return { status: 404 as const, error: 'Battle not initialized for lobby.' };
      }

      const battle = db.battles[lobby.battle_id]!;
      if (lobby.host_player_id !== playerId) {
        if (lobby.partner_player_id && lobby.partner_player_id !== playerId) {
          return { status: 409 as const, error: 'Lobby is already full.' };
        }
        lobby.partner_player_id = playerId;
        lobby.partner_name = player.username;
        if (!battle.player_ids.includes(playerId)) {
          battle.player_ids.push(playerId);
        }
        battle.duel_state = {
          ...battle.duel_state,
          partnerName: player.username,
        };
      }
      lobby.status = 'IN_BATTLE';

      return {
        status: 200 as const,
        lobby,
        battleId: battle.battle_id,
        seed: battle.seed,
        nonce: battle.nonce,
        duel: sanitizeDuelForClient(battle.duel_state),
      };
    });

    if (joined.status !== 200) {
      res.status(joined.status).json({ error: joined.error });
      return;
    }
    res.json(joined);
  });

  app.post('/api/2v2/leader-coin', requireAuth, enforceRateLimit('2v2'), async (req: AuthedRequest, res: Response) => {
    const { playerId } = req.authCtx!;
    const { battleId, method, call } = req.body ?? {};
    if (!isValidIdString(battleId)) {
      res.status(400).json({ error: 'Invalid battleId.' });
      return;
    }
    const cleanMethod: 'COIN_FLIP' | 'AUTO_CHOOSE' | 'CLAIM_CLASH' =
      method === 'CLAIM_CLASH'
        ? 'CLAIM_CLASH'
        : method === 'AUTO_CHOOSE'
          ? 'AUTO_CHOOSE'
          : 'COIN_FLIP';
    const cleanCall: CoinFace = call === 'TAILS' ? 'TAILS' : 'HEADS';

    const resolved = await store.runTransaction((db) => {
      const battle = db.battles[battleId];
      if (!battle || !battle.player_ids.includes(playerId)) {
        return { status: 404 as const, error: 'Battle not found.' };
      }
      if (battle.duel_state.phase !== 'PRE_MATCH') {
        return { status: 409 as const, error: 'Leader already decided for this duel.' };
      }

      const nextDuel = resolveSeededPreMatchLeader(battle.duel_state, battle.seed, battle.nonce, {
        method: cleanMethod,
        call: cleanCall,
      });

      battle.duel_state = nextDuel;
      battle.status = 'PLANNING';
      battle.updated_at = new Date().toISOString();

      const lobby = Object.values(db.lobbies_2v2).find((l) => l.battle_id === battleId);
      if (lobby) {
        lobby.leader_side = nextDuel.leaderSide;
        lobby.coin_result = nextDuel.leaderDecision?.coinResult ?? null;
        lobby.status = 'IN_BATTLE';
      }

      return {
        status: 200 as const,
        battleId,
        leaderDecision: nextDuel.leaderDecision,
        duel: sanitizeDuelForClient(nextDuel),
      };
    });

    if (resolved.status !== 200) {
      res.status(resolved.status).json({ error: resolved.error });
      return;
    }
    res.json(resolved);
  });

  app.post('/api/2v2/action', requireAuth, enforceRateLimit('2v2'), async (req: AuthedRequest, res: Response) => {
    const { playerId } = req.authCtx!;
    const { battleId, action, pingId, cardId, targetRole } = req.body ?? {};
    if (!isValidIdString(battleId)) {
      res.status(400).json({ error: 'Invalid battleId.' });
      return;
    }

    const updated = await store.runTransaction((db) => {
      const battle = db.battles[battleId];
      if (!battle || !battle.player_ids.includes(playerId)) {
        return { status: 404 as const, error: 'Battle not found.' };
      }
      if (battle.duel_state.mode !== '2v2' || battle.duel_state.phase !== 'PLANNING') {
        return { status: 409 as const, error: '2v2 action invalid in current phase.' };
      }

      let nextDuel = battle.duel_state;
      if (action === 'PING' && (pingId === 'ALL_IN_WARRIOR' || pingId === 'GUARD_UP' || pingId === 'MAGE_BUFF')) {
        nextDuel = sendStrategyPing(nextDuel, pingId as StrategyPingId);
      } else if (action === 'OFFER' && isValidIdString(cardId)) {
        const cleanRole: RoleSlot | undefined =
          targetRole === 'WARRIOR' || targetRole === 'SENTINEL' || targetRole === 'MAGE'
            ? targetRole
            : undefined;
        nextDuel = offerPartnerCard(nextDuel, cardId, cleanRole);
      } else if (action === 'ACCEPT_OFFER') {
        nextDuel = acceptPartnerOffer(nextDuel);
      } else if (action === 'SWAP_LEADER') {
        nextDuel = swapLeaderAfterTurn2(nextDuel);
      } else {
        return { status: 400 as const, error: 'Unknown 2v2 action.' };
      }

      battle.duel_state = nextDuel;
      battle.updated_at = new Date().toISOString();
      return {
        status: 200 as const,
        battleId,
        duel: sanitizeDuelForClient(nextDuel),
      };
    });

    if (updated.status !== 200) {
      res.status(updated.status).json({ error: updated.error });
      return;
    }
    res.json(updated);
  });

  /* ------------------------------------------------------------------ */
  /* 5. PACK OPENING (SERVER RNG, ATOMIC)                               */
  /* ------------------------------------------------------------------ */
  app.post('/api/packs/open', requireAuth, enforceRateLimit('pack-open'), async (req: AuthedRequest, res: Response) => {
    const { playerId, ip } = req.authCtx!;
    const packId = isValidIdString(req.body?.packId, 64) ? req.body.packId : 'obsidian-rune-pack';

    const outcome = await store.runTransaction((db) => {
      const player = db.players[playerId];
      if (!player) return { status: 404 as const, error: 'Player not found.' };

      const clientPlayer = toClientPlayerState(db, playerId);
      // Use server CSPRNG seed after showcase packs (or always for subsequent packs)
      const serverSeed = crypto.randomInt(10_000, 9_999_999);
      const packRes = unsealObsidianPack(clientPlayer, {
        cost: 40,
        seed: clientPlayer.packOpenCount < 2 ? undefined : serverSeed,
      });
      if (!packRes.opened) {
        return { status: 400 as const, error: packRes.error ?? 'Insufficient Cores to open pack.' };
      }

      applyLedgerSyncedState(db, player, packRes.nextState, `PACK_OPEN:${packId}`);
      db.packs_openings.push({
        id: `pck-${crypto.randomBytes(8).toString('hex')}`,
        player_id: playerId,
        pack_id: packId,
        seed: serverSeed,
        cards_dropped: packRes.opened.cards.map((drop) => ({
          cardId: drop.card.id,
          name: drop.card.name,
          rarity: drop.card.rarity,
          isDuplicate: drop.isDuplicate,
        })),
        duplicate_cores: packRes.opened.totalDuplicateCores,
        holo_unlock: packRes.opened.unlockedFoil?.id ?? null,
        timestamp: new Date().toISOString(),
      });

      const anomalies = runAnomalyScan({
        player,
        cards: db.cards_inventory[playerId] ?? [],
        ledger: db.ledger,
        ip,
      });
      if (anomalies.length > 0) db.anticheat_logs.push(...anomalies);

      return {
        status: 200 as const,
        opened: packRes.opened,
        player: toClientPlayerState(db, playerId),
      };
    });

    if (outcome.status !== 200) {
      res.status(outcome.status).json({ error: outcome.error });
      return;
    }
    res.json(outcome);
  });

  /* ------------------------------------------------------------------ */
  /* 6. CARD BURNING UPGRADE (ATOMIC + STRICT CAPS)                     */
  /* ------------------------------------------------------------------ */
  app.post('/api/cards/burn', requireAuth, enforceRateLimit('card-burn'), async (req: AuthedRequest, res: Response) => {
    const { playerId, ip } = req.authCtx!;
    const { targetCardId, fodderCardId } = req.body ?? {};
    if (!isValidIdString(targetCardId) || !isValidIdString(fodderCardId)) {
      res.status(400).json({ error: 'Valid targetCardId and fodderCardId are required.' });
      return;
    }

    const outcome = await store.runTransaction((db) => {
      const player = db.players[playerId];
      if (!player) return { status: 404 as const, error: 'Player not found.' };

      const clientPlayer = toClientPlayerState(db, playerId);
      const burnRes = burnCardToUpgrade(clientPlayer, targetCardId, fodderCardId);
      if (burnRes.error || !burnRes.burnedCard || !burnRes.updatedCard) {
        return { status: 400 as const, error: burnRes.error ?? 'Card burn rejected.' };
      }

      applyLedgerSyncedState(db, player, burnRes.nextState, 'CARD_BURN_UPGRADE');

      // Record burned fodder ID on target card record in cards_inventory
      const invTarget = (db.cards_inventory[playerId] ?? []).find(
        (r) => r.card_id === targetCardId,
      );
      if (invTarget) {
        invTarget.burned_from.push(fodderCardId);
      }

      const anomalies = runAnomalyScan({
        player,
        cards: db.cards_inventory[playerId] ?? [],
        ledger: db.ledger,
        ip,
      });
      if (anomalies.length > 0) db.anticheat_logs.push(...anomalies);

      return {
        status: 200 as const,
        burnedCard: burnRes.burnedCard,
        updatedCard: burnRes.updatedCard,
        gainAtk: burnRes.gainAtk,
        gainDef: burnRes.gainDef,
        gainHp: burnRes.gainHp,
        player: toClientPlayerState(db, playerId),
      };
    });

    if (outcome.status !== 200) {
      res.status(outcome.status).json({ error: outcome.error });
      return;
    }
    res.json(outcome);
  });

  /* ------------------------------------------------------------------ */
  /* 7. PASSIVE SKILLS (EQUIP / UNEQUIP / UPGRADE)                      */
  /* ------------------------------------------------------------------ */
  app.post('/api/skills/equip', requireAuth, enforceRateLimit('skills-equip'), async (req: AuthedRequest, res: Response) => {
    const { playerId } = req.authCtx!;
    const { action, skillId, replaceSlotIdx } = req.body ?? {};
    if (!isValidIdString(skillId, 64)) {
      res.status(400).json({ error: 'Invalid skillId.' });
      return;
    }

    const op = action === 'unequip' || action === 'upgrade' ? action : 'equip';

    const outcome = await store.runTransaction((db) => {
      const player = db.players[playerId];
      if (!player) return { status: 404 as const, error: 'Player not found.' };

      const clientPlayer = toClientPlayerState(db, playerId);

      if (op === 'unequip') {
        const resUnequip = unequipPassiveSkill(clientPlayer, skillId);
        if (!resUnequip.removed) {
          return { status: 400 as const, error: resUnequip.message };
        }
        applyLedgerSyncedState(db, player, resUnequip.nextState, `SKILL_UNEQUIP:${skillId}`);
        return {
          status: 200 as const,
          action: 'unequipped',
          message: resUnequip.message,
          player: toClientPlayerState(db, playerId),
        };
      }

      if (op === 'upgrade') {
        const resUpgrade = upgradePassiveSkill(clientPlayer, skillId);
        if (!resUpgrade.upgraded) {
          return { status: 400 as const, error: resUpgrade.error ?? 'Upgrade failed.' };
        }
        applyLedgerSyncedState(db, player, resUpgrade.nextState, `SKILL_UPGRADE:${skillId}`);
        return {
          status: 200 as const,
          action: 'upgraded',
          newLevel: resUpgrade.newLevel,
          cost: resUpgrade.cost,
          message: `Upgraded to Tier ${resUpgrade.newLevel}`,
          player: toClientPlayerState(db, playerId),
        };
      }

      const slotChoice =
        typeof replaceSlotIdx === 'number' && Number.isInteger(replaceSlotIdx)
          ? replaceSlotIdx
          : undefined;
      const resEquip = equipPassiveSkill(clientPlayer, skillId, slotChoice);
      if (resEquip.action === 'invalid') {
        return { status: 400 as const, error: resEquip.message };
      }
      if (resEquip.action === 'slots_full' || resEquip.action === 'already_equipped') {
        return {
          status: 200 as const,
          action: resEquip.action,
          slotIndex: resEquip.slotIndex,
          message: resEquip.message,
          player: clientPlayer,
        };
      }

      applyLedgerSyncedState(db, player, resEquip.nextState, `SKILL_EQUIP:${skillId}`);
      return {
        status: 200 as const,
        action: resEquip.action,
        slotIndex: resEquip.slotIndex,
        message: resEquip.message,
        player: toClientPlayerState(db, playerId),
      };
    });

    if (outcome.status !== 200) {
      res.status(outcome.status).json({ error: outcome.error });
      return;
    }
    res.json(outcome);
  });

  /* ------------------------------------------------------------------ */
  /* 8. S-RANK LEADERBOARD & SEASON ELIGIBILITY                         */
  /* ------------------------------------------------------------------ */
  app.get('/api/leaderboard/s-rank', requireAuth, enforceRateLimit('default'), async (req: AuthedRequest, res: Response) => {
    const { playerId } = req.authCtx!;
    const board = await store.readOnly((db) => buildServerSRankLeaderboard(db, playerId));
    res.json(board);
  });

  /* ------------------------------------------------------------------ */
  /* 9. DECK SLOTS, FOILS, STANCE, SCENARIO, ASCENSION, SETTINGS        */
  /* ------------------------------------------------------------------ */
  app.post('/api/player/deck-slot', requireAuth, enforceRateLimit('default'), async (req: AuthedRequest, res: Response) => {
    const { playerId } = req.authCtx!;
    const { action, cardId, preferredSlotIdx } = req.body ?? {};
    if (!isValidIdString(cardId)) {
      res.status(400).json({ error: 'Invalid cardId.' });
      return;
    }

    const result = await store.runTransaction((db) => {
      const player = db.players[playerId];
      if (!player) return { status: 404 as const, error: 'Player not found.' };
      const clientPlayer = toClientPlayerState(db, playerId);

      if (action === 'sacrifice') {
        const sac = sacrificeDeckCard(clientPlayer, cardId);
        if (!sac.sacrificed) {
          return { status: 400 as const, error: 'Cannot sacrifice selected card.' };
        }
        applyLedgerSyncedState(db, player, sac.nextState, `CARD_SACRIFICE:${cardId}`);
        return {
          status: 200 as const,
          action: 'sacrificed',
          coresGained: sac.coresGained,
          sacrificedName: sac.sacrificed.name,
          player: toClientPlayerState(db, playerId),
        };
      }

      const slotChoice =
        typeof preferredSlotIdx === 'number' && Number.isInteger(preferredSlotIdx)
          ? preferredSlotIdx
          : undefined;
      const toggled = toggleDeckCardSlot(clientPlayer, cardId, slotChoice);
      if (toggled.action === 'blocked') {
        return { status: 400 as const, error: toggled.message };
      }
      applyLedgerSyncedState(db, player, toggled.nextState, 'DECK_SLOT_UPDATE');
      return {
        status: 200 as const,
        action: toggled.action,
        slotIndex: toggled.slotIndex,
        message: toggled.message,
        player: toClientPlayerState(db, playerId),
      };
    });

    if (result.status !== 200) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.post('/api/player/foil', requireAuth, enforceRateLimit('default'), async (req: AuthedRequest, res: Response) => {
    const { playerId } = req.authCtx!;
    const { foilId } = req.body ?? {};
    if (!isValidIdString(foilId, 32)) {
      res.status(400).json({ error: 'Invalid foilId.' });
      return;
    }
    const result = await store.runTransaction((db) => {
      const player = db.players[playerId];
      if (!player) return { status: 404 as const, error: 'Player not found.' };
      const clientPlayer = toClientPlayerState(db, playerId);
      const resFoil = unlockOrEquipFoil(clientPlayer, foilId as CardFoilId);
      if (resFoil.error) {
        return { status: 400 as const, error: resFoil.error };
      }
      applyLedgerSyncedState(
        db,
        player,
        resFoil.nextState,
        resFoil.unlockedNow ? `FOIL_UNLOCK:${foilId}` : `FOIL_EQUIP:${foilId}`,
      );
      return {
        status: 200 as const,
        unlockedNow: resFoil.unlockedNow,
        player: toClientPlayerState(db, playerId),
      };
    });

    if (result.status !== 200) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.post('/api/player/stance', requireAuth, enforceRateLimit('default'), async (req: AuthedRequest, res: Response) => {
    const { playerId } = req.authCtx!;
    const stance = req.body?.stance;
    if (stance !== 'Aggressive' && stance !== 'Defensive' && stance !== 'Balanced') {
      res.status(400).json({ error: 'Invalid Arena stance.' });
      return;
    }
    const result = await store.runTransaction((db) => {
      const player = db.players[playerId];
      if (!player) return null;
      const clientPlayer = toClientPlayerState(db, playerId);
      const next = lockArenaStance(clientPlayer, stance as ArenaStance);
      applyLedgerSyncedState(db, player, next, `STANCE_LOCK:${stance}`);
      return { player: toClientPlayerState(db, playerId) };
    });
    if (!result) {
      res.status(404).json({ error: 'Player not found.' });
      return;
    }
    res.json(result);
  });

  app.post('/api/player/scenario', requireAuth, enforceRateLimit('default'), async (req: AuthedRequest, res: Response) => {
    const { playerId } = req.authCtx!;
    const action = req.body?.action;
    if (action !== 'reveal' && action !== 'advance') {
      res.status(400).json({ error: 'Invalid scenario action.' });
      return;
    }
    const result = await store.runTransaction((db) => {
      const player = db.players[playerId];
      if (!player) return null;
      const clientPlayer = toClientPlayerState(db, playerId);
      const next =
        action === 'reveal' ? revealHiddenRule(clientPlayer) : advanceScenarioDay(clientPlayer);
      applyLedgerSyncedState(
        db,
        player,
        next,
        action === 'reveal' ? 'SCENARIO_REVEAL_RULE' : 'SCENARIO_ADVANCE_DAY',
      );
      return { player: toClientPlayerState(db, playerId) };
    });
    if (!result) {
      res.status(404).json({ error: 'Player not found.' });
      return;
    }
    res.json(result);
  });

  app.post('/api/player/ascension', requireAuth, enforceRateLimit('default'), async (req: AuthedRequest, res: Response) => {
    const { playerId } = req.authCtx!;
    const action = req.body?.action;
    if (
      action !== 'accept' &&
      action !== 'decline' &&
      action !== 'new-season' &&
      action !== 'dismiss-transition'
    ) {
      res.status(400).json({ error: 'Invalid ascension action.' });
      return;
    }
    const result = await store.runTransaction((db) => {
      const player = db.players[playerId];
      if (!player) return null;
      const clientPlayer = toClientPlayerState(db, playerId);
      const next =
        action === 'accept'
          ? acceptAscension(clientPlayer)
          : action === 'decline'
            ? declineAscension(clientPlayer)
            : action === 'new-season'
              ? startNewSeason(clientPlayer)
              : dismissRankTransition(clientPlayer);
      applyLedgerSyncedState(db, player, next, `ASCENSION_${String(action).toUpperCase()}`);
      return { player: toClientPlayerState(db, playerId) };
    });
    if (!result) {
      res.status(404).json({ error: 'Player not found.' });
      return;
    }
    res.json(result);
  });

  app.post('/api/player/settings', requireAuth, enforceRateLimit('default'), async (req: AuthedRequest, res: Response) => {
    const { playerId } = req.authCtx!;
    const { scanlinesEnabled, particlesEnabled } = req.body ?? {};
    const result = await store.runTransaction((db) => {
      const player = db.players[playerId];
      if (!player) return null;
      if (typeof scanlinesEnabled === 'boolean') player.scanlines_enabled = scanlinesEnabled;
      if (typeof particlesEnabled === 'boolean') player.particles_enabled = particlesEnabled;
      player.updated_at = new Date().toISOString();
      return { player: toClientPlayerState(db, playerId) };
    });
    if (!result) {
      res.status(404).json({ error: 'Player not found.' });
      return;
    }
    res.json(result);
  });

  return app;
}
