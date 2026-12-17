import {
  ACTIVE_HAND_LIMIT,
  ROLE_SLOTS,
  acceptPartnerOffer,
  advanceAfterClash,
  assignCardToRole,
  createInitialColiseumState,
  doesCardMatchRole,
  isCardAssignedToSlot,
  resolveClaimLeadershipClash,
  resolveFormationClash,
  resolvePreMatchCoinFlip,
  type ArenaCard,
  type CoinFace,
  type ColiseumDuelState,
  type RoleSlot,
} from './arenaEngine.ts';
import type { ArenaMode, ArenaStance, PlayerRank, ShadowCard } from './gameState.ts';

export interface SeededRng {
  next: () => number;
  nextInt: (maxExclusive: number) => number;
  pick: <T>(items: readonly T[]) => T;
  shuffle: <T>(items: readonly T[]) => T[];
}

export function fnv1a32(input: string, seedOffset = 0x811c9dc5): number {
  let hash = seedOffset >>> 0;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

export function deterministicDigestHex(input: string): string {
  const h1 = fnv1a32(input, 0x811c9dc5).toString(16).padStart(8, '0');
  const h2 = fnv1a32(`s2:${input}`, 0x9e3779b9).toString(16).padStart(8, '0');
  const h3 = fnv1a32(`s3:${input}`, 0x85ebca6b).toString(16).padStart(8, '0');
  const h4 = fnv1a32(`s4:${input}`, 0xc2b2ae35).toString(16).padStart(8, '0');
  return `${h1}${h2}${h3}${h4}`;
}

export function canonicalStringify(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalStringify(item)).join(',')}]`;
  }
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  const entries = keys
    .filter((k) => record[k] !== undefined)
    .map((k) => `${JSON.stringify(k)}:${canonicalStringify(record[k])}`);
  return `{${entries.join(',')}}`;
}

export function createSeededRng(seed: string, nonce: string, step = 0): SeededRng {
  let state = fnv1a32(`${seed}:${nonce}:${step}`, 0x6d2b79f5) || 0x1a2b3c4d;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const nextInt = (maxExclusive: number): number => {
    if (maxExclusive <= 1) return 0;
    return Math.floor(next() * maxExclusive);
  };

  const pick = <T>(items: readonly T[]): T => {
    return items[nextInt(items.length)]!;
  };

  const shuffle = <T>(items: readonly T[]): T[] => {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = nextInt(i + 1);
      const tmp = arr[i]!;
      arr[i] = arr[j]!;
      arr[j] = tmp;
    }
    return arr;
  };

  return { next, nextInt, pick, shuffle };
}

export function createBattleStateFromPlayer(opts: {
  stance: ArenaStance;
  deck: ShadowCard[];
  shadowMonarchLevel: number;
  mode: ArenaMode;
  playerName: string;
  playerRank: PlayerRank;
  playerWinStreak: number;
  isFinalTrial?: boolean;
}): ColiseumDuelState {
  return createInitialColiseumState(opts.stance, opts.deck, {
    shadowMonarchLevel: opts.shadowMonarchLevel,
    mode: opts.mode,
    playerName: opts.playerName,
    playerRank: opts.playerRank,
    playerWinStreak: opts.playerWinStreak,
    isFinalTrial: opts.isFinalTrial,
  });
}

export function resolveSeededPreMatchLeader(
  state: ColiseumDuelState,
  seed: string,
  nonce: string,
  opts: {
    method: 'COIN_FLIP' | 'AUTO_CHOOSE' | 'CLAIM_CLASH';
    call?: CoinFace;
  },
): ColiseumDuelState {
  if (state.phase !== 'PRE_MATCH') return state;
  if (opts.method === 'CLAIM_CLASH') {
    return resolveClaimLeadershipClash(state, { bothClaim: true });
  }
  const rng = createSeededRng(seed, nonce, 10);
  const coinResult: CoinFace = rng.next() < 0.5 ? 'HEADS' : 'TAILS';
  if (opts.method === 'AUTO_CHOOSE') {
    const forceWinner = rng.next() < 0.5 ? 'PLAYER' : 'PARTNER';
    return resolvePreMatchCoinFlip(state, {
      call: opts.call ?? 'HEADS',
      coinResult,
      autoChoose: true,
      forceWinner,
    });
  }
  return resolvePreMatchCoinFlip(state, {
    call: opts.call ?? 'HEADS',
    coinResult,
    autoChoose: false,
  });
}

export function autoAssignTimeoutFormation(
  state: ColiseumDuelState,
  seed: string,
  nonce: string,
): ColiseumDuelState {
  if (state.phase !== 'PLANNING') return state;
  const rng = createSeededRng(seed, nonce, state.turn * 100 + 7);
  let working = state;

  if (working.mode === '2v2' && working.partnerOffer && !working.partnerOffer.accepted) {
    const targetRole = working.partnerOffer.targetRole;
    if (working.playerSlots[targetRole] === null) {
      working = acceptPartnerOffer(working);
    }
  }

  for (const role of ROLE_SLOTS) {
    if (working.playerSlots[role]) continue;
    const playerAvail = working.playerHand.filter(
      (c) => isCardAssignedToSlot(working.playerSlots, c.id) === null,
    );
    const partnerAvail =
      working.mode === '2v2'
        ? working.partnerHand.filter((c) => isCardAssignedToSlot(working.playerSlots, c.id) === null)
        : [];
    const primaryPool =
      working.mode === '2v2' && working.leaderSide === 'PARTNER'
        ? [...partnerAvail, ...playerAvail]
        : [...playerAvail, ...partnerAvail];

    if (primaryPool.length === 0) continue;
    const roleMatches = primaryPool.filter((c) => doesCardMatchRole(c, role));
    const candidates = roleMatches.length > 0 ? roleMatches : primaryPool;
    const picked = rng.pick(candidates);
    working = assignCardToRole(working, picked.id, role);
  }

  return working;
}

export function chooseSeededOpponentFormation(
  state: ColiseumDuelState,
  seed: string,
  nonce: string,
): Record<RoleSlot, ArenaCard> {
  const rng = createSeededRng(seed, nonce, state.turn * 100 + 31);
  const lockedSurvivors = state.opponentSlots;
  const alivePool = state.opponentPool.filter((c) => !c.defeated && c.currentHp > 0);
  const sourcePool = alivePool.length >= 3 ? alivePool : [...alivePool, ...state.opponentPool];
  const shuffled = rng.shuffle(sourcePool);

  const used = new Set<string>();
  for (const role of ROLE_SLOTS) {
    if (state.opponentSlotsLocked[role] && lockedSurvivors[role]) {
      used.add(lockedSurvivors[role]!.id);
    }
  }

  const pickForRole = (role: RoleSlot): ArenaCard => {
    if (state.opponentSlotsLocked[role] && lockedSurvivors[role]) {
      return lockedSurvivors[role]!;
    }
    const exact = shuffled.find((c) => !used.has(c.id) && doesCardMatchRole(c, role));
    const fallback = shuffled.find((c) => !used.has(c.id)) ?? sourcePool[0]!;
    const picked = exact ?? fallback;
    used.add(picked.id);
    return picked;
  };

  return {
    WARRIOR: pickForRole('WARRIOR'),
    SENTINEL: pickForRole('SENTINEL'),
    MAGE: pickForRole('MAGE'),
  };
}

export function computePlanChecksum(params: {
  battleId: string;
  turn: number;
  slots: Partial<Record<RoleSlot, string | null>>;
  playerHp: number;
  opponentHp: number;
  seed: string;
  nonce: string;
}): string {
  return deterministicDigestHex(
    canonicalStringify({
      battleId: params.battleId,
      turn: params.turn,
      warrior: params.slots.WARRIOR ?? null,
      sentinel: params.slots.SENTINEL ?? null,
      mage: params.slots.MAGE ?? null,
      playerHp: params.playerHp,
      opponentHp: params.opponentHp,
      seed: params.seed,
      nonce: params.nonce,
    }),
  );
}

export function computeOutcomeHash(
  duel: ColiseumDuelState,
  seed: string,
  nonce: string,
): string {
  return deterministicDigestHex(
    canonicalStringify({
      seed,
      nonce,
      turn: duel.turn,
      phase: duel.phase,
      winner: duel.winner,
      playerHp: duel.playerHp,
      opponentHp: duel.opponentHp,
      playerShield: duel.playerShield,
      opponentShield: duel.opponentShield,
      coresReward: duel.coresReward,
      rpReward: duel.rpReward,
      mvpBonusCores: duel.mvpBonusCores,
      lastClashWinner: duel.lastClash?.clashWinner ?? null,
      dmgToOpp: duel.lastClash?.totalCoreDamageToOpponent ?? 0,
      dmgToPlayer: duel.lastClash?.totalCoreDamageToPlayer ?? 0,
      playerGraveIds: duel.playerGraveyard.map((g) => g.card.id),
      oppGraveIds: duel.opponentGraveyard.map((g) => g.card.id),
      extractedSourceId: duel.extractedShadow?.sourceCardId ?? null,
    }),
  );
}

export function applyRequestedFormationSlots(
  state: ColiseumDuelState,
  requestedSlots: Partial<Record<RoleSlot, string | null>>,
): { nextState: ColiseumDuelState; error?: string } {
  if (state.phase !== 'PLANNING') {
    return { nextState: state, error: 'Battle is not in PLANNING phase.' };
  }

  let working: ColiseumDuelState = {
    ...state,
    playerSlots: {
      WARRIOR: state.playerSlotsLocked.WARRIOR ? state.playerSlots.WARRIOR : null,
      SENTINEL: state.playerSlotsLocked.SENTINEL ? state.playerSlots.SENTINEL : null,
      MAGE: state.playerSlotsLocked.MAGE ? state.playerSlots.MAGE : null,
    },
  };

  for (const role of ROLE_SLOTS) {
    if (working.playerSlotsLocked[role] && working.mode !== '2v2') {
      continue;
    }
    const requestedId = requestedSlots[role];
    if (!requestedId) continue;

    // Keep surviving locked card in 2v2 if unchanged
    if (working.playerSlotsLocked[role] && working.playerSlots[role]?.id === requestedId) {
      continue;
    }

    const availableInHand =
      working.playerHand.some((c) => c.id === requestedId) ||
      (working.mode === '2v2' && working.partnerHand.some((c) => c.id === requestedId));

    if (!availableInHand) {
      return {
        nextState: state,
        error: `Card ${requestedId} is not available in your active hand.`,
      };
    }

    working = assignCardToRole(working, requestedId, role);
    if (working.playerSlots[role]?.id !== requestedId) {
      return {
        nextState: state,
        error: working.combatLog[0] || `Invalid assignment for ${role}.`,
      };
    }
  }

  return { nextState: working };
}

export function simulateDeterministicTurn(
  state: ColiseumDuelState,
  opts: {
    seed: string;
    nonce: string;
    slots?: Partial<Record<RoleSlot, string | null>>;
    allowAutoFill?: boolean;
    shadowMonarchLevel?: number;
    sovereignsEchoEquipped?: boolean;
    existingShadowSourceIds?: string[];
  },
): {
  lockedState: ColiseumDuelState;
  clashedState: ColiseumDuelState;
  finalState: ColiseumDuelState;
  outcomeHash: string;
  error?: string;
} {
  let working = state;

  if (opts.slots) {
    const applied = applyRequestedFormationSlots(working, opts.slots);
    if (applied.error) {
      return {
        lockedState: state,
        clashedState: state,
        finalState: state,
        outcomeHash: '',
        error: applied.error,
      };
    }
    working = applied.nextState;
  }

  const shouldAutoFill =
    Boolean(opts.allowAutoFill) || (working.mode === '2v2' && working.leaderSide === 'PARTNER');
  if (shouldAutoFill) {
    working = autoAssignTimeoutFormation(working, opts.seed, opts.nonce);
  }

  if (!ROLE_SLOTS.every((r) => working.playerSlots[r] !== null)) {
    return {
      lockedState: working,
      clashedState: working,
      finalState: working,
      outcomeHash: '',
      error: 'All 3 formation roles (WARRIOR, SENTINEL, MAGE) must be assigned.',
    };
  }

  const playerFormation: Record<RoleSlot, ArenaCard> = {
    WARRIOR: working.playerSlots.WARRIOR!,
    SENTINEL: working.playerSlots.SENTINEL!,
    MAGE: working.playerSlots.MAGE!,
  };
  const opponentFormation = chooseSeededOpponentFormation(working, opts.seed, opts.nonce);

  const newlyDeployedIds = new Set(
    ROLE_SLOTS.filter((r) => !working.playerSlotsLocked[r]).map((r) => playerFormation[r].id),
  );
  const nextPlayerHand = working.playerHand
    .filter((c) => !newlyDeployedIds.has(c.id))
    .slice(0, ACTIVE_HAND_LIMIT);
  const nextPartnerHand = working.partnerHand
    .filter((c) => !newlyDeployedIds.has(c.id))
    .slice(0, ACTIVE_HAND_LIMIT);

  const newlyDeployedOppIds = new Set(
    ROLE_SLOTS.filter((r) => !working.opponentSlotsLocked[r]).map((r) => opponentFormation[r].id),
  );
  const nextOppPool = working.opponentPool.filter((c) => !newlyDeployedOppIds.has(c.id));

  const lockedState: ColiseumDuelState = {
    ...working,
    phase: 'REVEAL',
    playerHand: nextPlayerHand,
    partnerHand: nextPartnerHand,
    opponentPool: nextOppPool,
    pendingPlayerFormation: playerFormation,
    pendingOpponentFormation: opponentFormation,
    combatLog: [
      `Both commanders lock formations — REVEALING...`,
      `WARRIOR · SENTINEL · MAGE prepare simultaneous clash!`,
    ],
  };

  const clashedState = resolveFormationClash(lockedState);
  const shadowRng = createSeededRng(opts.seed, opts.nonce, working.turn * 100 + 77);

  const finalState = advanceAfterClash(clashedState, {
    shadowMonarchLevel: opts.shadowMonarchLevel,
    sovereignsEchoEquipped: opts.sovereignsEchoEquipped,
    existingShadowSourceIds: opts.existingShadowSourceIds,
    randomRoll: shadowRng.next(),
  });

  const outcomeHash = computeOutcomeHash(finalState, opts.seed, opts.nonce);

  return {
    lockedState,
    clashedState,
    finalState,
    outcomeHash,
  };
}

export function sanitizeDuelForClient(duel: ColiseumDuelState): ColiseumDuelState {
  // Never leak the opponent's unplayed pool card details while planning; expose only count/minimal hidden placeholders
  return {
    ...duel,
    opponentPool: duel.opponentPool.map((c, idx) => ({
      id: `hidden-opp-${idx + 1}`,
      name: 'Hidden Vessel',
      rarity: 'COMMON',
      atk: 0,
      def: 0,
      maxHp: 1,
      currentHp: 1,
      special: c.special,
      defeated: c.defeated,
    })),
  };
}
