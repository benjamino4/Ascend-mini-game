import {
  calculateRpChange,
  type ArenaMode,
  type ArenaStance,
  type CardRarity,
  type CardSpecial,
  type PlayerRank,
  type PlayerState,
  type ShadowCard,
} from './gameState.ts';

export type RoleSlot = 'WARRIOR' | 'SENTINEL' | 'MAGE';

export const ROLE_SLOTS: RoleSlot[] = ['WARRIOR', 'SENTINEL', 'MAGE'];

export type DuelPhase =
  | 'PRE_MATCH'
  | 'PLANNING'
  | 'REVEAL'
  | 'CLASH_RESOLVE'
  | 'DUEL_END'
  | 'ARISE_SHATTER'
  | 'ARISE_EXTRACTED';

export type TeamCommanderSide = 'PLAYER' | 'PARTNER';

export type StrategyPingId = 'ALL_IN_WARRIOR' | 'GUARD_UP' | 'MAGE_BUFF';

export const STRATEGY_PINGS: {
  id: StrategyPingId;
  label: string;
  shortLabel: string;
  role: RoleSlot;
}[] = [
  { id: 'ALL_IN_WARRIOR', label: 'ALL-IN WARRIOR', shortLabel: 'ALL-IN WAR', role: 'WARRIOR' },
  { id: 'GUARD_UP', label: 'GUARD UP', shortLabel: 'GUARD UP', role: 'SENTINEL' },
  { id: 'MAGE_BUFF', label: 'MAGE BUFF', shortLabel: 'MAGE BUFF', role: 'MAGE' },
];

export interface ArenaCard {
  id: string;
  name: string;
  rarity: CardRarity;
  atk: number;
  def: number;
  maxHp: number;
  currentHp: number;
  special: CardSpecial;
  penaltyTag?: string;
  mythicPenalty?: string;
  upgradeLevel?: number;
  sourceCardId?: string;
  artSourceName?: string;
  statusTags?: string[];
  defeated?: boolean;
  ownerSide?: TeamCommanderSide;
  resonanceBonus?: number;
}

export type FormationSlots = Record<RoleSlot, ArenaCard | null>;
export type LockedSlotsMap = Record<RoleSlot, boolean>;

export interface GraveyardEntry {
  card: ArenaCard;
  role: RoleSlot;
  turnLost: number;
  causeOfDeath: string;
}

export interface PartnerCardOffer {
  card: ArenaCard;
  fromSide: TeamCommanderSide;
  targetRole: RoleSlot;
  accepted: boolean;
}

export type CoinFace = 'HEADS' | 'TAILS';

export interface LeaderDecisionInfo {
  method: 'COIN_FLIP' | 'CLAIM_CLASH' | 'AUTO_CHOOSE';
  winner: TeamCommanderSide;
  coinCall?: CoinFace;
  coinResult?: CoinFace;
  playerCard?: ArenaCard;
  partnerCard?: ArenaCard;
  summary: string;
}

export interface ClashStatModifier {
  label: string;
  delta: number;
}

export interface TriggeredEffectBadge {
  side: 'PLAYER' | 'OPPONENT';
  badge: string;
  text: string;
  tone: 'crimson' | 'cyan' | 'violet' | 'emerald' | 'amber';
}

export interface WarriorVsSentinelBreakdown {
  attackerSide: 'PLAYER' | 'OPPONENT';
  attackerName: string;
  baseAtk: number;
  atkModifiers: ClashStatModifier[];
  finalAtk: number;
  defenderName: string;
  baseDef: number;
  defModifiers: ClashStatModifier[];
  finalDef: number;
  effectiveDef: number;
  pierceIgnoredDef: number;
  damageToSentinel: number;
  sentinelHpBefore: number;
  sentinelHpAfter: number;
  sentinelShattered: boolean;
  breakthroughToMage: number;
  breakthroughToCore: number;
  formulaLine: string;
}

export interface MageClashBreakdown {
  playerMageName: string;
  playerSpecial: CardSpecial;
  playerPower: number;
  oppMageName: string;
  oppSpecial: CardSpecial;
  oppPower: number;
  damageToOppMage: number;
  damageToPlayerMage: number;
  summaryLine: string;
}

export interface RoleOutcome {
  role: RoleSlot;
  playerCard: ArenaCard;
  opponentCard: ArenaCard;
  playerPower: number;
  opponentPower: number;
  damageToOpponentCard: number;
  damageToPlayerCard: number;
  opponentCardDefeated: boolean;
  playerCardDefeated: boolean;
  coreDamageToOpponent: number;
  coreDamageToPlayer: number;
  effectLabel: string;
}

export interface ClashSummary {
  turn: number;
  playerFormation: Record<RoleSlot, ArenaCard>;
  opponentFormation: Record<RoleSlot, ArenaCard>;
  roles: Record<RoleSlot, RoleOutcome>;
  playerWarriorVsOppSentinel: WarriorVsSentinelBreakdown;
  oppWarriorVsPlayerSentinel: WarriorVsSentinelBreakdown;
  mageBreakdown: MageClashBreakdown;
  triggeredEffects: TriggeredEffectBadge[];
  clashWinner: 'PLAYER' | 'OPPONENT' | 'DRAW';
  totalCoreDamageToOpponent: number;
  totalCoreDamageToPlayer: number;
  playerHeal: number;
  opponentHeal: number;
  playerShieldGranted: number;
  opponentShieldGranted: number;
  warriorEmpowered: boolean;
  enemyShieldStolen: boolean;
  escalationActive: boolean;
  playerAwakened: boolean;
  opponentAwakened: boolean;
  resonanceTriggered: boolean;
  playerDefeatedIds: string[];
  opponentDefeatedIds: string[];
  logLines: [string, string];
}

export interface ColiseumDuelState {
  mode: ArenaMode;
  turn: number;
  maxTurns: number;
  phase: DuelPhase;
  playerName: string;
  playerRank: PlayerRank;
  playerWinStreak: number;
  partnerName: string;
  opponentName: string;
  opponentRank: PlayerRank;
  opponentRankLabel: string;
  isFinalTrial?: boolean;
  leaderSide: TeamCommanderSide;
  leaderDecision: LeaderDecisionInfo | null;
  canSwapLeader: boolean;
  leaderSwappedAfterTurn2: boolean;
  playerHp: number;
  playerMaxHp: number;
  opponentHp: number;
  opponentMaxHp: number;
  playerShield: number;
  opponentShield: number;
  playerStance: ArenaStance;
  playerHand: ArenaCard[];
  playerReserve: ArenaCard[];
  partnerHand: ArenaCard[];
  partnerReserve: ArenaCard[];
  partnerOffer: PartnerCardOffer | null;
  activePings: StrategyPingId[];
  resonanceSlotsThisTurn: Partial<Record<RoleSlot, boolean>>;
  playerSlots: FormationSlots;
  playerSlotsLocked: LockedSlotsMap;
  opponentSlots: FormationSlots;
  opponentSlotsLocked: LockedSlotsMap;
  selectedHandCardId: string | null;
  opponentPool: ArenaCard[];
  pendingPlayerFormation: Record<RoleSlot, ArenaCard> | null;
  pendingOpponentFormation: Record<RoleSlot, ArenaCard> | null;
  lastClash: ClashSummary | null;
  combatLog: [string, string];
  winner: 'PLAYER' | 'OPPONENT' | 'DRAW' | null;
  coresReward: number;
  rpReward: number;
  rpBreakdown?: {
    baseDelta: number;
    upsetBonus: boolean;
    streakBonus: number;
    teamBonus: number;
  };
  mvpBonusCores: number;
  upsetBonus: boolean;
  extractionChancePct: number;
  extractedShadow: ShadowCard | null;
  totalDamageDealt: number;
  totalDamageTaken: number;
  bestMatchCard: ArenaCard | null;
  bestMatchDamage: number;
  lostCards: ArenaCard[];
  playerGraveyard: GraveyardEntry[];
  opponentGraveyard: GraveyardEntry[];
  playedCards: ArenaCard[];
}

const RAW_FALLBACK_CARDS: Omit<ArenaCard, 'maxHp' | 'currentHp'>[] = [
  {
    id: 'h-igris',
    name: 'Igris, Blood-Red',
    rarity: 'SHADOW',
    atk: 6,
    def: 3,
    special: 'Double Attack',
    penaltyTag: 'FROZEN -20%',
    artSourceName: 'Igris, Blood-Red',
  },
  {
    id: 'h-fang',
    name: 'Crimson Fang',
    rarity: 'MYTHIC',
    atk: 6,
    def: 2,
    special: 'Pierce',
    mythicPenalty: 'Recoil -1 Core',
  },
  {
    id: 'h-aegis',
    name: 'Abyssal Aegis',
    rarity: 'RARE',
    atk: 2,
    def: 4,
    special: 'Shield',
  },
  {
    id: 'h-bulwark',
    name: 'Iron Bastion',
    rarity: 'COMMON',
    atk: 2,
    def: 4,
    special: 'Shield',
  },
  {
    id: 'h-siphon',
    name: 'Soul Siphon',
    rarity: 'MYTHIC',
    atk: 4,
    def: 3,
    special: 'Drain',
    mythicPenalty: 'Expose -1 DEF',
  },
  {
    id: 'h-remedy',
    name: 'Astral Pulse',
    rarity: 'LEGENDARY',
    atk: 3,
    def: 4,
    special: 'Heal',
  },
  {
    id: 'h-vanguard',
    name: 'Ashen Cleaver',
    rarity: 'RARE',
    atk: 5,
    def: 3,
    special: 'Pierce',
  },
  {
    id: 'h-ward',
    name: 'Citadel Titan',
    rarity: 'MYTHIC',
    atk: 3,
    def: 5,
    special: 'Shield',
    mythicPenalty: 'Recoil -1 Core',
  },
  {
    id: 'h-eclipse',
    name: 'Void Thief',
    rarity: 'MYTHIC',
    atk: 4,
    def: 3,
    special: 'Steal',
    mythicPenalty: 'Expose -1 DEF',
  },
  {
    id: 'h-glaive',
    name: 'Dusk Halberd',
    rarity: 'RARE',
    atk: 5,
    def: 2,
    special: 'Double Attack',
  },
  {
    id: 'h-wall',
    name: 'Runed Rampart',
    rarity: 'COMMON',
    atk: 2,
    def: 4,
    special: 'Shield',
  },
  {
    id: 'h-oracle',
    name: 'Sanguine Vessel',
    rarity: 'MYTHIC',
    atk: 3,
    def: 4,
    special: 'Heal',
    mythicPenalty: 'Recoil -1 Core',
  },
];

const RAW_KAEL_POOL: Omit<ArenaCard, 'maxHp' | 'currentHp'>[] = [
  {
    id: 'kael-w1',
    name: 'Cobalt Stormblade',
    rarity: 'MYTHIC',
    atk: 6,
    def: 3,
    special: 'Pierce',
    mythicPenalty: 'Recoil -1 Core',
  },
  {
    id: 'kael-s1',
    name: 'Glacier Bulwark',
    rarity: 'RARE',
    atk: 2,
    def: 5,
    special: 'Shield',
  },
  {
    id: 'kael-m1',
    name: 'Zephyr Conduit',
    rarity: 'MYTHIC',
    atk: 4,
    def: 3,
    special: 'Heal',
    mythicPenalty: 'Expose -1 DEF',
  },
  {
    id: 'kael-w2',
    name: 'Tempest Twin-Edge',
    rarity: 'RARE',
    atk: 5,
    def: 2,
    special: 'Double Attack',
  },
  {
    id: 'kael-s2',
    name: 'Azure Tower Shield',
    rarity: 'MYTHIC',
    atk: 3,
    def: 4,
    special: 'Shield',
    mythicPenalty: 'Recoil -1 Core',
  },
  {
    id: 'kael-m2',
    name: 'Mirage Siphoner',
    rarity: 'MYTHIC',
    atk: 4,
    def: 3,
    special: 'Drain',
    mythicPenalty: 'Expose -1 DEF',
  },
  {
    id: 'kael-w3',
    name: 'Skybreaker Lance',
    rarity: 'MYTHIC',
    atk: 6,
    def: 3,
    special: 'Pierce',
    mythicPenalty: 'Recoil -1 Core',
  },
  {
    id: 'kael-s3',
    name: 'Frostplate Warden',
    rarity: 'RARE',
    atk: 2,
    def: 4,
    special: 'Shield',
  },
  {
    id: 'kael-m3',
    name: 'Tactician Sigil',
    rarity: 'LEGENDARY',
    atk: 4,
    def: 4,
    special: 'Steal',
  },
  {
    id: 'kael-m4',
    name: 'Silver Mendicant',
    rarity: 'RARE',
    atk: 3,
    def: 3,
    special: 'Heal',
  },
];

const RAW_VEX_POOL: Omit<ArenaCard, 'maxHp' | 'currentHp'>[] = [
  {
    id: 'vex-w1',
    name: 'Blood-Fang Cerberus',
    rarity: 'MYTHIC',
    atk: 5,
    def: 2,
    special: 'Pierce',
    mythicPenalty: 'Recoil -1 Core',
  },
  {
    id: 'vex-s1',
    name: 'Obsidian Ward',
    rarity: 'RARE',
    atk: 2,
    def: 4,
    special: 'Shield',
  },
  {
    id: 'vex-m1',
    name: 'Crimson Leech',
    rarity: 'MYTHIC',
    atk: 4,
    def: 3,
    special: 'Steal',
    mythicPenalty: 'Expose -1 DEF',
  },
  {
    id: 'vex-w2',
    name: 'Scarlet Reaver',
    rarity: 'RARE',
    atk: 5,
    def: 3,
    special: 'Double Attack',
  },
  {
    id: 'vex-s2',
    name: 'Cinder Bastion',
    rarity: 'COMMON',
    atk: 2,
    def: 4,
    special: 'Shield',
  },
  {
    id: 'vex-m2',
    name: 'Vex Sovereign Edge',
    rarity: 'LEGENDARY',
    atk: 5,
    def: 3,
    special: 'Drain',
  },
  {
    id: 'vex-w3',
    name: 'Hellfire Halberd',
    rarity: 'MYTHIC',
    atk: 6,
    def: 3,
    special: 'Pierce',
    mythicPenalty: 'Recoil -1 Core',
  },
  {
    id: 'vex-s3',
    name: 'Abyssal Sentinel',
    rarity: 'MYTHIC',
    atk: 3,
    def: 4,
    special: 'Shield',
    mythicPenalty: 'Recoil -1 Core',
  },
  {
    id: 'vex-m3',
    name: 'Blood Altar',
    rarity: 'RARE',
    atk: 3,
    def: 4,
    special: 'Heal',
  },
  {
    id: 'vex-w4',
    name: 'Rift Executioner',
    rarity: 'MYTHIC',
    atk: 5,
    def: 2,
    special: 'Double Attack',
    mythicPenalty: 'Expose -1 DEF',
  },
  {
    id: 'vex-s4',
    name: 'Basalt Guardian',
    rarity: 'RARE',
    atk: 2,
    def: 4,
    special: 'Shield',
  },
  {
    id: 'vex-m4',
    name: 'Hex Binder',
    rarity: 'MYTHIC',
    atk: 4,
    def: 3,
    special: 'Steal',
    mythicPenalty: 'Recoil -1 Core',
  },
];

function computeArenaCardHp(raw: { atk: number; def: number; hp?: number }): number {
  const base = typeof raw.hp === 'number' ? Math.min(12, Math.max(7, raw.hp - 3)) : 4 + raw.def + Math.floor(raw.atk / 2);
  return Math.min(12, Math.max(7, base));
}

function hydrateCard(
  raw: {
    id: string;
    name: string;
    rarity: CardRarity;
    atk: number;
    def: number;
    hp?: number;
    special: CardSpecial;
    penaltyTag?: string;
    mythicPenalty?: string;
    upgradeLevel?: number;
    sourceCardId?: string;
    artSourceName?: string;
  },
  ownerSide: TeamCommanderSide = 'PLAYER',
): ArenaCard {
  const maxHp = computeArenaCardHp(raw);
  return {
    id: raw.id,
    name: raw.name,
    rarity: raw.rarity,
    atk: raw.atk,
    def: raw.def,
    maxHp,
    currentHp: maxHp,
    special: raw.special,
    penaltyTag: raw.penaltyTag,
    mythicPenalty: raw.mythicPenalty,
    upgradeLevel: raw.upgradeLevel,
    sourceCardId: raw.sourceCardId,
    artSourceName: raw.artSourceName,
    statusTags: raw.penaltyTag ? [raw.penaltyTag] : [],
    defeated: false,
    ownerSide,
    resonanceBonus: 0,
  };
}

export function cardHasActiveEffect(card: Pick<ArenaCard, 'rarity'>): boolean {
  return card.rarity !== 'COMMON' && card.rarity !== 'RARE';
}

export function getNativeRoleSlot(card: Pick<ArenaCard, 'special' | 'rarity'>): RoleSlot {
  if (card.special === 'Pierce' || card.special === 'Double Attack') return 'WARRIOR';
  if (card.special === 'Shield') return 'SENTINEL';
  return 'MAGE';
}

export function doesCardMatchRole(
  card: Pick<ArenaCard, 'special' | 'rarity'>,
  role: RoleSlot,
): boolean {
  if (card.rarity === 'SHADOW') return true;
  if (getNativeRoleSlot(card) === role) return true;
  return false;
}

export function getCardRoleLabel(role: RoleSlot): string {
  return role;
}

export const ACTIVE_HAND_LIMIT = 3;
export const MATCH_DECK_POOL_SIZE = 6;

export function buildPlayerArenaHand(deck: ShadowCard[]): ArenaCard[] {
  const { hand } = buildBalancedPool(
    deck.map((c) => hydrateCard(c, 'PLAYER')),
    RAW_FALLBACK_CARDS.map((r) => hydrateCard(r, 'PLAYER')),
  );
  return hand;
}

export function buildBalancedPool(
  primary: ArenaCard[],
  fallbacks: ArenaCard[],
): { hand: ArenaCard[]; reserve: ArenaCard[] } {
  const candidates: ArenaCard[] = [...primary];
  for (const fb of fallbacks) {
    if (candidates.length >= 12) break;
    if (!candidates.some((c) => c.name === fb.name)) {
      candidates.push(fb);
    }
  }

  // Build a strictly 6-card match pool (2 WARRIOR, 2 SENTINEL, 2 MAGE)
  const pool6: ArenaCard[] = [];
  const usedIds = new Set<string>();
  const quotas: [RoleSlot, number][] = [
    ['WARRIOR', 2],
    ['SENTINEL', 2],
    ['MAGE', 2],
  ];

  for (const [role, count] of quotas) {
    let added = 0;
    for (const card of candidates) {
      if (added >= count) break;
      if (!usedIds.has(card.id) && getNativeRoleSlot(card) === role) {
        pool6.push(card);
        usedIds.add(card.id);
        added += 1;
      }
    }
  }

  for (const card of candidates) {
    if (pool6.length >= MATCH_DECK_POOL_SIZE) break;
    if (!usedIds.has(card.id)) {
      pool6.push(card);
      usedIds.add(card.id);
    }
  }

  // Split 6-card pool cleanly into 3-card Active Hand (1 WARRIOR, 1 SENTINEL, 1 MAGE) + 3 Reserve
  const hand: ArenaCard[] = [];
  const handIds = new Set<string>();
  for (const role of ROLE_SLOTS) {
    const match = pool6.find((c) => !handIds.has(c.id) && getNativeRoleSlot(c) === role);
    if (match) {
      hand.push(match);
      handIds.add(match.id);
    }
  }
  for (const card of pool6) {
    if (hand.length >= ACTIVE_HAND_LIMIT) break;
    if (!handIds.has(card.id)) {
      hand.push(card);
      handIds.add(card.id);
    }
  }

  const reserve = pool6.filter((c) => !handIds.has(c.id)).slice(0, MATCH_DECK_POOL_SIZE - hand.length);
  return { hand: hand.slice(0, ACTIVE_HAND_LIMIT), reserve };
}

export function calculateShadowExtractionChance(opts: {
  upsetBonus: boolean;
  shadowMonarchLevel?: number;
  turn?: number;
}): number {
  const base = Math.min(22, Math.max(8, 12 + ((opts.turn ?? 1) - 1) * 2));
  const upsetMult = opts.upsetBonus ? 1.5 : 1;
  const skillBonus = (opts.shadowMonarchLevel ?? 0) * 5;
  return Math.min(85, Math.round(base * upsetMult + skillBonus));
}

export function createEmptySlots(): FormationSlots {
  return { WARRIOR: null, SENTINEL: null, MAGE: null };
}

export function createUnlockedMap(): LockedSlotsMap {
  return { WARRIOR: false, SENTINEL: false, MAGE: false };
}

export function createInitialColiseumState(
  stance: ArenaStance,
  deck: ShadowCard[],
  opts?: {
    shadowMonarchLevel?: number;
    mode?: ArenaMode;
    playerName?: string;
    playerRank?: PlayerRank;
    playerWinStreak?: number;
    isFinalTrial?: boolean;
  },
): ColiseumDuelState {
  const mode: ArenaMode = opts?.mode ?? '1v1';
  const playerName = opts?.playerName ?? '@SungJin';
  const playerRank: PlayerRank = opts?.playerRank ?? 'E';
  const playerWinStreak = opts?.playerWinStreak ?? 0;
  const isFinalTrial = Boolean(opts?.isFinalTrial);

  const equippedFirst = [
    ...deck.filter((c) => c.equipped),
    ...deck.filter((c) => !c.equipped),
  ];
  const { hand: playerHand, reserve: playerReserve } = buildBalancedPool(
    equippedFirst.map((c) => hydrateCard(c, 'PLAYER')),
    RAW_FALLBACK_CARDS.map((r) => hydrateCard(r, 'PLAYER')),
  );

  const { hand: partnerHand, reserve: partnerReserve } =
    mode === '2v2'
      ? buildBalancedPool(
          RAW_KAEL_POOL.map((r) => hydrateCard(r, 'PARTNER')),
          [],
        )
      : { hand: [], reserve: [] };

  const opponentPool = RAW_VEX_POOL.slice(0, 6).map((raw) => hydrateCard(raw));
  const opponentRank: PlayerRank = isFinalTrial ? 'ASCENDED' : 'B';
  const upsetBonus = opponentRank !== playerRank;
  const extractionChancePct = calculateShadowExtractionChance({
    upsetBonus,
    shadowMonarchLevel: opts?.shadowMonarchLevel ?? 0,
    turn: 1,
  });

  const is2v2 = mode === '2v2';

  return {
    mode,
    turn: 1,
    maxTurns: 4,
    phase: is2v2 ? 'PRE_MATCH' : 'PLANNING',
    playerName,
    playerRank,
    playerWinStreak,
    partnerName: '@Kael',
    opponentName: isFinalTrial ? '@FirstShadow' : is2v2 ? '@Vex & @Riven' : '@Vex',
    opponentRank,
    opponentRankLabel: isFinalTrial ? 'PANTHEON TRIAL' : is2v2 ? 'B-RANK DUO' : 'B-RANK',
    isFinalTrial,
    leaderSide: 'PLAYER',
    leaderDecision: null,
    canSwapLeader: false,
    leaderSwappedAfterTurn2: false,
    playerHp: 12,
    playerMaxHp: 12,
    opponentHp: 12,
    opponentMaxHp: 12,
    playerShield: 0,
    opponentShield: 0,
    playerStance: stance,
    playerHand,
    playerReserve,
    partnerHand,
    partnerReserve,
    partnerOffer: null,
    activePings: [],
    resonanceSlotsThisTurn: {},
    playerSlots: createEmptySlots(),
    playerSlotsLocked: createUnlockedMap(),
    opponentSlots: createEmptySlots(),
    opponentSlotsLocked: createUnlockedMap(),
    selectedHandCardId: null,
    opponentPool,
    pendingPlayerFormation: null,
    pendingOpponentFormation: null,
    lastClash: null,
    combatLog: is2v2
      ? [
          `PRE-MATCH (15s) · Flip Gate Rune Coin (Heads/Tails) or Auto-Choose Leader!`,
          `${playerName} & @Kael face B-Rank @Vex & @Riven (Shared 12 HP).`,
        ]
      : [
          `Turn 1/4 · Assign 3 cards face-down into WARRIOR, SENTINEL & MAGE.`,
          `${isFinalTrial ? '@FirstShadow' : '@Vex'} is planning a hidden 3-card formation.`,
        ],
    winner: null,
    coresReward: 0,
    rpReward: 0,
    mvpBonusCores: 0,
    upsetBonus,
    extractionChancePct,
    extractedShadow: null,
    totalDamageDealt: 0,
    totalDamageTaken: 0,
    bestMatchCard: playerHand[0] ?? null,
    bestMatchDamage: -1,
    lostCards: [],
    playerGraveyard: [],
    opponentGraveyard: [],
    playedCards: [],
  };
}

export function getLeaderRoleBanner(state: ColiseumDuelState): {
  leaderText: string;
  partnerText: string;
} {
  if (state.leaderSide === 'PLAYER') {
    return {
      leaderText: `LEADER: ${state.playerName} — COMMANDER`,
      partnerText: `PARTNER: ${state.partnerName} — TACTICIAN`,
    };
  }
  return {
    leaderText: `LEADER: ${state.partnerName} — COMMANDER`,
    partnerText: `PARTNER: ${state.playerName} — TACTICIAN`,
  };
}

export function resolvePreMatchCoinFlip(
  state: ColiseumDuelState,
  opts?: {
    call?: CoinFace;
    coinResult?: CoinFace;
    autoChoose?: boolean;
    forceWinner?: TeamCommanderSide;
  },
): ColiseumDuelState {
  if (state.phase !== 'PRE_MATCH') return state;
  const call: CoinFace = opts?.call ?? 'HEADS';
  const coinResult: CoinFace =
    opts?.coinResult ??
    (opts?.forceWinner === 'PARTNER'
      ? call === 'HEADS'
        ? 'TAILS'
        : 'HEADS'
      : call);
  const winner: TeamCommanderSide =
    opts?.forceWinner ?? (call === coinResult ? 'PLAYER' : 'PARTNER');
  const leaderName = winner === 'PLAYER' ? state.playerName : state.partnerName;
  const partnerName = winner === 'PLAYER' ? state.partnerName : state.playerName;
  const method = opts?.autoChoose ? 'AUTO_CHOOSE' : 'COIN_FLIP';

  const base: ColiseumDuelState = {
    ...state,
    phase: 'PLANNING',
    leaderSide: winner,
    leaderDecision: {
      method,
      winner,
      coinCall: call,
      coinResult,
      summary: opts?.autoChoose
        ? `Auto-Choose flipped ${coinResult} → ${leaderName} leads!`
        : `Called ${call} · Coin landed ${coinResult} → ${leaderName} leads!`,
    },
    combatLog: [
      `LEADER: ${leaderName} — COMMANDER · PARTNER: ${partnerName} — TACTICIAN`,
      winner === 'PLAYER'
        ? 'Assign 3 cards face-down or accept @Kael offer (+1 Resonance)!'
        : '@Kael commands board · Offer a card from your hand for +1 Resonance!',
    ],
  };

  return seedAiPartnerTurnAssist(base);
}

export function resolveClaimLeadershipClash(
  state: ColiseumDuelState,
  opts?: { bothClaim?: boolean },
): ColiseumDuelState {
  if (state.phase !== 'PRE_MATCH') return state;
  const bothClaim = opts?.bothClaim ?? true;
  if (!bothClaim) {
    return {
      ...state,
      phase: 'PLANNING',
      leaderSide: 'PLAYER',
      leaderDecision: {
        method: 'CLAIM_CLASH',
        winner: 'PLAYER',
        summary: `${state.playerName} claimed uncontested Leadership.`,
      },
      combatLog: [
        `LEADER: ${state.playerName} — COMMANDER · PARTNER: ${state.partnerName} — TACTICIAN`,
        'Assign 3 cards face-down or accept @Kael offer (+1 Resonance)!',
      ],
    };
  }

  const pCard = [...state.playerHand].sort((a, b) => b.atk + b.def - (a.atk + a.def))[0];
  const kCard = [...state.partnerHand].sort((a, b) => b.atk + b.def - (a.atk + a.def))[0];
  const pScore = (pCard?.atk ?? 0) + (pCard?.def ?? 0);
  const kScore = (kCard?.atk ?? 0) + (kCard?.def ?? 0);
  const winner: TeamCommanderSide = pScore >= kScore ? 'PLAYER' : 'PARTNER';
  const leaderName = winner === 'PLAYER' ? state.playerName : state.partnerName;

  const base: ColiseumDuelState = {
    ...state,
    phase: 'PLANNING',
    leaderSide: winner,
    leaderDecision: {
      method: 'CLAIM_CLASH',
      winner,
      playerCard: pCard,
      partnerCard: kCard,
      summary: `1-Card Clash: ${pCard?.name ?? 'Vanguard'} (${pScore}) vs ${kCard?.name ?? 'Partner'} (${kScore}) → ${leaderName} leads!`,
    },
    combatLog: [
      `CLAIM CLASH: ${leaderName} wins Leadership (${pScore} vs ${kScore})!`,
      winner === 'PLAYER'
        ? 'Deploy 3 cards or accept @Kael offer for +1 Tactician Resonance!'
        : '@Kael leads the board · Tap a card to OFFER TO LEADER!',
    ],
  };

  return seedAiPartnerTurnAssist(base);
}

export function seedAiPartnerTurnAssist(state: ColiseumDuelState): ColiseumDuelState {
  if (state.mode !== '2v2' || state.phase !== 'PLANNING') return state;
  if (state.leaderSide !== 'PLAYER') return state;
  if (state.partnerOffer) return state;

  // @Kael as Partner proactively offers a high-value unassigned card for an open (or wounded) slot
  const openOrWoundedRole =
    ROLE_SLOTS.find((r) => state.playerSlots[r] === null) ??
    ROLE_SLOTS.find((r) => {
      const c = state.playerSlots[r];
      return c !== null && c.currentHp < c.maxHp;
    }) ??
    'MAGE';

  const offerCard =
    state.partnerHand.find(
      (c) =>
        isCardAssignedToSlot(state.playerSlots, c.id) === null &&
        doesCardMatchRole(c, openOrWoundedRole),
    ) ??
    state.partnerHand.find((c) => isCardAssignedToSlot(state.playerSlots, c.id) === null);

  if (!offerCard) return state;

  const ping: StrategyPingId =
    openOrWoundedRole === 'WARRIOR'
      ? 'ALL_IN_WARRIOR'
      : openOrWoundedRole === 'SENTINEL'
        ? 'GUARD_UP'
        : 'MAGE_BUFF';

  return {
    ...state,
    partnerOffer: {
      card: offerCard,
      fromSide: 'PARTNER',
      targetRole: openOrWoundedRole,
      accepted: false,
    },
    activePings: state.activePings.includes(ping)
      ? state.activePings
      : [...state.activePings, ping],
  };
}

export function sendStrategyPing(
  state: ColiseumDuelState,
  ping: StrategyPingId,
): ColiseumDuelState {
  if (state.mode !== '2v2' || state.phase !== 'PLANNING') return state;
  const meta = STRATEGY_PINGS.find((p) => p.id === ping);
  const without = state.activePings.filter((p) => p !== ping);
  const nextPings = [...without.slice(-2), ping];

  return {
    ...state,
    activePings: nextPings,
    combatLog: [
      `STRATEGY PING: ${meta?.label ?? ping}!`,
      state.combatLog[1],
    ],
  };
}

export function offerPartnerCard(
  state: ColiseumDuelState,
  cardId: string,
  targetRole?: RoleSlot,
): ColiseumDuelState {
  if (state.mode !== '2v2' || state.phase !== 'PLANNING') return state;
  const fromPlayer = state.playerHand.find((c) => c.id === cardId);
  const fromPartner = state.partnerHand.find((c) => c.id === cardId);
  const card = fromPlayer ?? fromPartner;
  if (!card) return state;

  const fromSide: TeamCommanderSide = fromPlayer ? 'PLAYER' : 'PARTNER';
  const role = targetRole ?? getNativeRoleSlot(card);

  return {
    ...state,
    partnerOffer: {
      card,
      fromSide,
      targetRole: role,
      accepted: false,
    },
    selectedHandCardId: null,
    combatLog: [
      `${fromSide === 'PLAYER' ? state.playerName : state.partnerName} offers ${card.name} for ${role} (+1 Resonance)!`,
      state.leaderSide === 'PLAYER'
        ? `Tap ACCEPT OFFER on ${role} to deploy with +1 Special.`
        : `${state.partnerName} sees your offer — ready to deploy!`,
    ],
  };
}

export function acceptPartnerOffer(state: ColiseumDuelState): ColiseumDuelState {
  if (state.mode !== '2v2' || state.phase !== 'PLANNING' || !state.partnerOffer) return state;
  const { card, targetRole, accepted } = state.partnerOffer;
  if (accepted) return state;

  const existing = state.playerSlots[targetRole];
  let nextPlayerReserve = state.playerReserve;
  let nextPartnerReserve = state.partnerReserve;

  // In 2v2, replacing an existing board survivor returns the wounded survivor to its owner's reserve pool
  if (existing && state.playerSlotsLocked[targetRole]) {
    if (existing.ownerSide === 'PARTNER') {
      nextPartnerReserve = [...nextPartnerReserve, existing];
    } else {
      nextPlayerReserve = [...nextPlayerReserve, existing];
    }
  }

  const resonantCard: ArenaCard = {
    ...card,
    resonanceBonus: 1,
    statusTags: Array.from(new Set([...(card.statusTags ?? []), 'RESONANCE +1'])),
  };

  const nextSlots: FormationSlots = {
    ...state.playerSlots,
    [targetRole]: resonantCard,
  };

  // Clear lock flag on replaced slot so it flips face-down or enters freshly this turn
  const nextLocks: LockedSlotsMap = {
    ...state.playerSlotsLocked,
    [targetRole]: false,
  };

  return {
    ...state,
    playerSlots: nextSlots,
    playerSlotsLocked: nextLocks,
    playerReserve: nextPlayerReserve,
    partnerReserve: nextPartnerReserve,
    partnerOffer: { ...state.partnerOffer, accepted: true },
    resonanceSlotsThisTurn: {
      ...state.resonanceSlotsThisTurn,
      [targetRole]: true,
    },
    combatLog: [
      `RESONANCE ACTIVE! Accepted ${card.name} into ${targetRole} (+1 Special)!`,
      ROLE_SLOTS.every((r) => nextSlots[r] !== null)
        ? 'All 3 sockets armed — tap LOCK & CLASH!'
        : `Assign remaining ${ROLE_SLOTS.filter((r) => nextSlots[r] === null).join(' & ')}.`,
    ],
  };
}

export function swapLeaderAfterTurn2(state: ColiseumDuelState): ColiseumDuelState {
  if (
    state.mode !== '2v2' ||
    state.phase !== 'PLANNING' ||
    !state.canSwapLeader ||
    state.leaderSwappedAfterTurn2
  ) {
    return state;
  }

  const nextLeader: TeamCommanderSide = state.leaderSide === 'PLAYER' ? 'PARTNER' : 'PLAYER';
  const nextLeaderName = nextLeader === 'PLAYER' ? state.playerName : state.partnerName;
  const nextPartnerName = nextLeader === 'PLAYER' ? state.partnerName : state.playerName;

  const updated: ColiseumDuelState = {
    ...state,
    leaderSide: nextLeader,
    canSwapLeader: false,
    leaderSwappedAfterTurn2: true,
    partnerOffer: null,
    selectedHandCardId: null,
    combatLog: [
      `LEADER SWAPPED! ${nextLeaderName} now commands Turns 3–4!`,
      `${nextPartnerName} supports as Tactician (Card Offer +1 Special).`,
    ],
  };

  return seedAiPartnerTurnAssist(updated);
}

export function isCardAssignedToSlot(slots: FormationSlots, cardId: string): RoleSlot | null {
  for (const role of ROLE_SLOTS) {
    if (slots[role]?.id === cardId) return role;
  }
  return null;
}

export function getUnassignedHandCards(state: ColiseumDuelState): ArenaCard[] {
  return state.playerHand.filter((card) => isCardAssignedToSlot(state.playerSlots, card.id) === null);
}

export function canEndPhase(state: ColiseumDuelState): boolean {
  if (state.phase !== 'PLANNING') return false;
  if (state.mode === '2v2' && state.leaderSide === 'PARTNER') {
    // When Partner commands, player can tap COMMAND / END PHASE anytime (AI Leader fills remaining slots)
    return true;
  }
  return ROLE_SLOTS.every((role) => state.playerSlots[role] !== null);
}

export function assignCardToRole(
  state: ColiseumDuelState,
  cardId: string,
  role: RoleSlot,
): ColiseumDuelState {
  if (state.phase !== 'PLANNING') return state;

  const isLockedSurvivor = state.playerSlotsLocked[role];
  if (isLockedSurvivor && state.mode !== '2v2') {
    return {
      ...state,
      combatLog: [
        `${role} survivor is locked on the field until destroyed or duel ends.`,
        state.combatLog[1],
      ],
    };
  }

  const card =
    state.playerHand.find((c) => c.id === cardId) ??
    (state.mode === '2v2' ? state.partnerHand.find((c) => c.id === cardId) : undefined);
  if (!card) return state;

  // Shadow cards are 1x per duel wildcard vessels
  if (card.rarity === 'SHADOW') {
    const otherShadowInSlots = ROLE_SLOTS.some(
      (r) => state.playerSlots[r]?.rarity === 'SHADOW' && state.playerSlots[r]?.id !== card.id,
    );
    const otherShadowPlayed = state.playedCards.some(
      (c) => c.rarity === 'SHADOW' && c.id !== card.id,
    );
    if (otherShadowInSlots || otherShadowPlayed) {
      return {
        ...state,
        selectedHandCardId: null,
        combatLog: [
          `Shadow wildcard limit reached: only 1 Shadow card may enter each duel.`,
          state.combatLog[1],
        ],
      };
    }
  }

  const unassigned = getUnassignedHandCards(state);
  const hasMatchingAvailable = unassigned.some(
    (c) => c.rarity !== 'SHADOW' && getNativeRoleSlot(c) === role,
  );
  if (!doesCardMatchRole(card, role) && hasMatchingAvailable && !isLockedSurvivor) {
    return {
      ...state,
      selectedHandCardId: card.id,
      combatLog: [
        `${card.name} is ${getNativeRoleSlot(card)}. Tap matching socket or unassign first.`,
        state.combatLog[1],
      ],
    };
  }

  let nextPlayerReserve = state.playerReserve;
  let nextPartnerReserve = state.partnerReserve;
  const nextLocks: LockedSlotsMap = { ...state.playerSlotsLocked };
  const nextSlots: FormationSlots = { ...state.playerSlots };

  // Replace wounded/existing survivor in 2v2 cleanly
  if (isLockedSurvivor && nextSlots[role]) {
    const replaced = nextSlots[role]!;
    if (replaced.ownerSide === 'PARTNER') {
      nextPartnerReserve = [...nextPartnerReserve, replaced];
    } else {
      nextPlayerReserve = [...nextPlayerReserve, replaced];
    }
    nextLocks[role] = false;
  }

  const prevRole = isCardAssignedToSlot(nextSlots, cardId);
  if (prevRole && !nextLocks[prevRole]) {
    nextSlots[prevRole] = null;
  }

  const isPartnerCard = card.ownerSide === 'PARTNER';
  const placedCard: ArenaCard = isPartnerCard
    ? {
        ...card,
        resonanceBonus: 1,
        statusTags: Array.from(new Set([...(card.statusTags ?? []), 'RESONANCE +1'])),
      }
    : card;

  nextSlots[role] = placedCard;

  return {
    ...state,
    playerSlots: nextSlots,
    playerSlotsLocked: nextLocks,
    playerReserve: nextPlayerReserve,
    partnerReserve: nextPartnerReserve,
    resonanceSlotsThisTurn: isPartnerCard
      ? { ...state.resonanceSlotsThisTurn, [role]: true }
      : state.resonanceSlotsThisTurn,
    selectedHandCardId: null,
    combatLog: [
      isLockedSurvivor
        ? `Replaced wounded ${role} with ${card.name} face-down.`
        : `Placed ${card.name} face-down in ${role}.`,
      ROLE_SLOTS.every((r) => nextSlots[r] !== null)
        ? 'All 3 sockets armed — tap LOCK & CLASH!'
        : `Assign remaining ${ROLE_SLOTS.filter((r) => nextSlots[r] === null).join(' & ')}.`,
    ],
  };
}

export function unassignRoleSlot(
  state: ColiseumDuelState,
  role: RoleSlot,
): ColiseumDuelState {
  if (state.phase !== 'PLANNING') return state;
  if (state.playerSlotsLocked[role]) {
    return {
      ...state,
      combatLog: [
        `${state.playerSlots[role]?.name ?? role} survives on board — cards never return to hand.`,
        state.combatLog[1],
      ],
    };
  }
  const existing = state.playerSlots[role];
  if (!existing) return state;

  const nextSlots: FormationSlots = {
    ...state.playerSlots,
    [role]: null,
  };
  return {
    ...state,
    playerSlots: nextSlots,
    selectedHandCardId: existing.id,
    combatLog: [
      `Removed ${existing.name} from ${role} slot before phase lock.`,
      'Select a socket to reassign face-down.',
    ],
  };
}

export function autoFillFormation(state: ColiseumDuelState): ColiseumDuelState {
  if (state.phase !== 'PLANNING') return state;
  let working = state;

  // In 2v2, if a Partner offer is pending for an open slot, Leader/auto-assign accepts it first
  if (working.mode === '2v2' && working.partnerOffer && !working.partnerOffer.accepted) {
    const targetRole = working.partnerOffer.targetRole;
    if (working.playerSlots[targetRole] === null) {
      working = acceptPartnerOffer(working);
    }
  }

  for (const role of ROLE_SLOTS) {
    if (working.playerSlots[role]) continue;
    const primaryPool =
      working.mode === '2v2' && working.leaderSide === 'PARTNER'
        ? working.partnerHand.filter((c) => isCardAssignedToSlot(working.playerSlots, c.id) === null)
        : getUnassignedHandCards(working);
    const secondaryPool =
      working.mode === '2v2'
        ? working.leaderSide === 'PARTNER'
          ? getUnassignedHandCards(working)
          : working.partnerHand.filter((c) => isCardAssignedToSlot(working.playerSlots, c.id) === null)
        : [];
    const combined = [...primaryPool, ...secondaryPool];
    const match = combined.find((c) => doesCardMatchRole(c, role)) ?? combined[0];
    if (match) {
      working = assignCardToRole(working, match.id, role);
    }
  }
  return working;
}

export function chooseOpponentFormation(
  state: ColiseumDuelState,
): Record<RoleSlot, ArenaCard> {
  const lockedSurvivors = state.opponentSlots;
  const alivePool = state.opponentPool.filter((c) => !c.defeated && c.currentHp > 0);
  const sourcePool = alivePool.length >= 3 ? alivePool : [...alivePool, ...state.opponentPool];
  const offset = (state.turn - 1) % Math.max(1, sourcePool.length);
  const rotated = [...sourcePool.slice(offset), ...sourcePool.slice(0, offset)];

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
    const exact = rotated.find((c) => !used.has(c.id) && doesCardMatchRole(c, role));
    const fallback = rotated.find((c) => !used.has(c.id)) ?? sourcePool[0]!;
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

export function endPlanningPhase(
  state: ColiseumDuelState,
  opts?: { allowAutoFill?: boolean },
): ColiseumDuelState {
  if (state.phase !== 'PLANNING') return state;
  const shouldAutoFill =
    Boolean(opts?.allowAutoFill) || (state.mode === '2v2' && state.leaderSide === 'PARTNER');
  const filledState = shouldAutoFill ? autoFillFormation(state) : state;
  if (!ROLE_SLOTS.every((r) => filledState.playerSlots[r] !== null)) return filledState;

  const playerFormation: Record<RoleSlot, ArenaCard> = {
    WARRIOR: filledState.playerSlots.WARRIOR!,
    SENTINEL: filledState.playerSlots.SENTINEL!,
    MAGE: filledState.playerSlots.MAGE!,
  };
  const opponentFormation = chooseOpponentFormation(filledState);

  // Deployed cards leave hand upon locking
  const newlyDeployedIds = new Set(
    ROLE_SLOTS.filter((r) => !filledState.playerSlotsLocked[r]).map((r) => playerFormation[r].id),
  );
  const nextPlayerHand = filledState.playerHand.filter((c) => !newlyDeployedIds.has(c.id));
  const nextPartnerHand = filledState.partnerHand.filter((c) => !newlyDeployedIds.has(c.id));

  const newlyDeployedOppIds = new Set(
    ROLE_SLOTS.filter((r) => !filledState.opponentSlotsLocked[r]).map((r) => opponentFormation[r].id),
  );
  const nextOppPool = filledState.opponentPool.filter((c) => !newlyDeployedOppIds.has(c.id));

  return {
    ...filledState,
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
}

function getEffectiveCardAtk(card: ArenaCard): number {
  return card.penaltyTag && !card.sourceCardId
    ? Math.max(1, Math.floor(card.atk * 0.8))
    : card.atk;
}

function getEffectiveCardDef(card: ArenaCard): number {
  return card.penaltyTag && !card.sourceCardId
    ? Math.max(1, Math.floor(card.def * 0.8))
    : card.def;
}

function formatModList(mods: ClashStatModifier[]): string {
  return mods
    .filter((m) => m.delta !== 0)
    .map((m) => `${m.delta > 0 ? '+' : ''}${m.delta} ${m.label}`)
    .join(', ');
}

export function resolveFormationClash(state: ColiseumDuelState): ColiseumDuelState {
  if (
    state.phase !== 'REVEAL' ||
    !state.pendingPlayerFormation ||
    !state.pendingOpponentFormation
  ) {
    return state;
  }

  const pForm = state.pendingPlayerFormation;
  const oForm = state.pendingOpponentFormation;

  const escalationActive = state.turn >= 3;
  const playerAwakened = state.playerHp <= 3;
  const opponentAwakened = state.opponentHp <= 3;
  const mageEscBonus = escalationActive ? 1 : 0;

  const warResonance = state.mode === '2v2' && Boolean(state.resonanceSlotsThisTurn.WARRIOR || pForm.WARRIOR.resonanceBonus) ? 1 : 0;
  const senResonance = state.mode === '2v2' && Boolean(state.resonanceSlotsThisTurn.SENTINEL || pForm.SENTINEL.resonanceBonus) ? 1 : 0;
  const mageResonance = state.mode === '2v2' && Boolean(state.resonanceSlotsThisTurn.MAGE || pForm.MAGE.resonanceBonus) ? 1 : 0;
  const resonanceTriggered = warResonance > 0 || senResonance > 0 || mageResonance > 0;

  // 1) MAGE PHASE
  const pMage = pForm.MAGE;
  const oMage = oForm.MAGE;
  const pMageMatch = doesCardMatchRole(pMage, 'MAGE');
  const oMageMatch = doesCardMatchRole(oMage, 'MAGE');

  let pHeal = 0;
  let oHeal = 0;
  let pShieldGrant = 0;
  let oShieldGrant = 0;
  let pWarriorBuff = 0;
  let oWarriorBuff = 0;
  let pSentinelBuff = 0;
  let oSentinelBuff = 0;
  let enemyGuardStolen = false;
  let playerGuardStolen = false;
  let pWarriorEmpowered = false;
  let oWarriorEmpowered = false;

  const triggeredEffects: TriggeredEffectBadge[] = [];

  if (resonanceTriggered) {
    triggeredEffects.push({
      side: 'PLAYER',
      badge: 'RESONANCE +1',
      text: `Tactician Partner offer boosted Special (+1)!`,
      tone: 'cyan',
    });
  }

  if (cardHasActiveEffect(pMage)) {
    if (pMage.special === 'Heal') {
      pHeal += 2 + mageEscBonus + mageResonance;
      triggeredEffects.push({
        side: 'PLAYER',
        badge: 'HEAL',
        text: `+${pHeal} Core HP & +${2 + mageResonance} Card HP`,
        tone: 'emerald',
      });
    } else if (pMage.special === 'Shield') {
      pSentinelBuff += 2 + mageEscBonus + mageResonance;
      pShieldGrant += 2 + mageResonance;
      triggeredEffects.push({
        side: 'PLAYER',
        badge: 'SHIELD',
        text: `+${pSentinelBuff} Guard DEF & +${pShieldGrant} Ward`,
        tone: 'cyan',
      });
    } else if (pMage.special === 'Drain') {
      pWarriorBuff += 1 + mageEscBonus + mageResonance;
      oWarriorBuff -= 1;
      pHeal += 1 + mageResonance;
      triggeredEffects.push({
        side: 'PLAYER',
        badge: 'DRAIN',
        text: `+${1 + mageEscBonus + mageResonance} ATK, -1 foe ATK, +${1 + mageResonance} HP`,
        tone: 'violet',
      });
    } else if (pMage.special === 'Steal') {
      enemyGuardStolen = true;
      pWarriorBuff += 1 + mageEscBonus + mageResonance;
      triggeredEffects.push({
        side: 'PLAYER',
        badge: 'STEAL',
        text: `Stole enemy Guard DEF bonus (+${1 + mageEscBonus + mageResonance} ATK)`,
        tone: 'amber',
      });
    } else {
      pWarriorEmpowered = true;
      pWarriorBuff += 2 + mageEscBonus + mageResonance;
      triggeredEffects.push({
        side: 'PLAYER',
        badge: 'EMPOWER',
        text: `+${2 + mageEscBonus + mageResonance} Warrior ATK surge`,
        tone: 'crimson',
      });
    }
  }

  if (cardHasActiveEffect(oMage)) {
    if (oMage.special === 'Heal') {
      oHeal += 2 + mageEscBonus;
      triggeredEffects.push({
        side: 'OPPONENT',
        badge: 'FOE HEAL',
        text: `${state.opponentName} restored +${oHeal} HP`,
        tone: 'emerald',
      });
    } else if (oMage.special === 'Shield') {
      oSentinelBuff += 2 + mageEscBonus;
      oShieldGrant += 2;
      triggeredEffects.push({
        side: 'OPPONENT',
        badge: 'FOE SHIELD',
        text: `${state.opponentName} gained +${oSentinelBuff} Guard DEF`,
        tone: 'cyan',
      });
    } else if (oMage.special === 'Drain') {
      oWarriorBuff += 1 + mageEscBonus;
      pWarriorBuff -= 1;
      oHeal += 1;
      triggeredEffects.push({
        side: 'OPPONENT',
        badge: 'FOE DRAIN',
        text: `Siphoned -1 ATK & +1 HP`,
        tone: 'violet',
      });
    } else if (oMage.special === 'Steal') {
      playerGuardStolen = true;
      oWarriorBuff += 1 + mageEscBonus;
      triggeredEffects.push({
        side: 'OPPONENT',
        badge: 'FOE STEAL',
        text: `Stripped player Guard DEF bonus`,
        tone: 'amber',
      });
    } else {
      oWarriorEmpowered = true;
      oWarriorBuff += 2 + mageEscBonus;
      triggeredEffects.push({
        side: 'OPPONENT',
        badge: 'FOE EMPOWER',
        text: `+${2 + mageEscBonus} foe Warrior ATK`,
        tone: 'crimson',
      });
    }
  }

  // Mythic Penalty Enforcement (Mythic cards carry clear drawbacks)
  let pMythicRecoil = 0;
  let oMythicRecoil = 0;
  for (const card of [pForm.WARRIOR, pForm.SENTINEL, pForm.MAGE]) {
    if (card.rarity === 'MYTHIC' || card.rarity === 'EPIC') {
      const pen = card.mythicPenalty ?? 'Recoil -1 Core';
      if (pen.includes('Expose')) {
        pSentinelBuff -= 1;
      } else {
        pMythicRecoil += 1;
      }
      triggeredEffects.push({
        side: 'PLAYER',
        badge: 'MYTHIC TOLL',
        text: `${card.name}: ${pen}`,
        tone: 'amber',
      });
    }
  }
  for (const card of [oForm.WARRIOR, oForm.SENTINEL, oForm.MAGE]) {
    if (card.rarity === 'MYTHIC' || card.rarity === 'EPIC') {
      const pen = card.mythicPenalty ?? 'Recoil -1 Core';
      if (pen.includes('Expose')) {
        oSentinelBuff -= 1;
      } else {
        oMythicRecoil += 1;
      }
      triggeredEffects.push({
        side: 'OPPONENT',
        badge: 'FOE TOLL',
        text: `${card.name}: ${pen}`,
        tone: 'amber',
      });
    }
  }

  const pStanceAtk = state.playerStance === 'Aggressive' ? 1 : state.playerStance === 'Balanced' ? 1 : 0;
  const pStanceDef = state.playerStance === 'Defensive' ? 1 : 0;

  // 2) WARRIOR vs SENTINEL CLASH BREAKDOWN: Damage = max(0, ATK - DEF)
  const pWar = pForm.WARRIOR;
  const oWar = oForm.WARRIOR;
  const pSen = pForm.SENTINEL;
  const oSen = oForm.SENTINEL;

  const pWarFrozenDelta = pWar.penaltyTag ? getEffectiveCardAtk(pWar) - pWar.atk : 0;
  const pWarRoleDelta = doesCardMatchRole(pWar, 'WARRIOR') ? 2 : 0;
  const pWarEscDelta = escalationActive ? 2 : 0;
  const pWarAwakeDelta = playerAwakened ? 2 : 0;
  const pWarDoubleDelta = (cardHasActiveEffect(pWar) && pWar.special === 'Double Attack' ? 2 : 0) + warResonance;
  const pWarEmpowerDelta = pWarriorEmpowered ? 2 : 0;

  const pWarMods: ClashStatModifier[] = [
    ...(pWarFrozenDelta !== 0 ? [{ label: 'Frozen', delta: pWarFrozenDelta }] : []),
    ...(pWarRoleDelta !== 0 ? [{ label: 'Role', delta: pWarRoleDelta }] : []),
    ...(pWarDoubleDelta !== 0 ? [{ label: cardHasActiveEffect(pWar) && pWar.special === 'Double Attack' ? '2x Strike' : 'Resonance', delta: pWarDoubleDelta }] : []),
    ...(pWarriorBuff !== 0 ? [{ label: 'Mage', delta: pWarriorBuff }] : []),
    ...(pWarEmpowerDelta !== 0 ? [{ label: 'Empower', delta: pWarEmpowerDelta }] : []),
    ...(pStanceAtk !== 0 ? [{ label: 'Stance', delta: pStanceAtk }] : []),
    ...(pWarEscDelta !== 0 ? [{ label: 'T3 Esc', delta: pWarEscDelta }] : []),
    ...(pWarAwakeDelta !== 0 ? [{ label: 'Awake', delta: pWarAwakeDelta }] : []),
  ];
  const pWarAtk = Math.max(
    1,
    pWar.atk + pWarMods.reduce((sum, m) => sum + m.delta, 0),
  );

  const oWarFrozenDelta = oWar.penaltyTag ? getEffectiveCardAtk(oWar) - oWar.atk : 0;
  const oWarRoleDelta = doesCardMatchRole(oWar, 'WARRIOR') ? 2 : 0;
  const oWarEscDelta = escalationActive ? 2 : 0;
  const oWarAwakeDelta = opponentAwakened ? 2 : 0;
  const oWarDoubleDelta = cardHasActiveEffect(oWar) && oWar.special === 'Double Attack' ? 2 : 0;
  const oWarEmpowerDelta = oWarriorEmpowered ? 2 : 0;

  const oWarMods: ClashStatModifier[] = [
    ...(oWarFrozenDelta !== 0 ? [{ label: 'Frozen', delta: oWarFrozenDelta }] : []),
    ...(oWarRoleDelta !== 0 ? [{ label: 'Role', delta: oWarRoleDelta }] : []),
    ...(oWarDoubleDelta !== 0 ? [{ label: '2x Strike', delta: oWarDoubleDelta }] : []),
    ...(oWarriorBuff !== 0 ? [{ label: 'Mage', delta: oWarriorBuff }] : []),
    ...(oWarEmpowerDelta !== 0 ? [{ label: 'Empower', delta: oWarEmpowerDelta }] : []),
    ...(oWarEscDelta !== 0 ? [{ label: 'T3 Esc', delta: oWarEscDelta }] : []),
    ...(oWarAwakeDelta !== 0 ? [{ label: 'Awake', delta: oWarAwakeDelta }] : []),
  ];
  const oWarAtk = Math.max(
    1,
    oWar.atk + oWarMods.reduce((sum, m) => sum + m.delta, 0),
  );

  // Sentinels DEF mods (+1 Resonance on Sentinel Special if Partner offered Sentinel)
  const pSenFrozenDelta = pSen.penaltyTag ? getEffectiveCardDef(pSen) - pSen.def : 0;
  const pSenGuardDelta = !playerGuardStolen && doesCardMatchRole(pSen, 'SENTINEL') ? 2 : 0;
  const pSenEscDelta = escalationActive ? 2 : 0;
  const pSenAwakeDelta = playerAwakened ? 2 : 0;
  const pSenResDelta = cardHasActiveEffect(pSen) && pSen.special === 'Shield' ? senResonance : 0;
  const pSenMods: ClashStatModifier[] = [
    ...(pSenFrozenDelta !== 0 ? [{ label: 'Frozen', delta: pSenFrozenDelta }] : []),
    ...(pSenGuardDelta !== 0 ? [{ label: 'Guard', delta: pSenGuardDelta }] : []),
    ...(pSentinelBuff !== 0 ? [{ label: 'Shield', delta: pSentinelBuff }] : []),
    ...(pSenResDelta !== 0 ? [{ label: 'Resonance', delta: pSenResDelta }] : []),
    ...(state.playerShield !== 0 ? [{ label: 'Ward', delta: state.playerShield }] : []),
    ...(pStanceDef !== 0 ? [{ label: 'Stance', delta: pStanceDef }] : []),
    ...(pSenEscDelta !== 0 ? [{ label: 'T3 Esc', delta: pSenEscDelta }] : []),
    ...(pSenAwakeDelta !== 0 ? [{ label: 'Awake', delta: pSenAwakeDelta }] : []),
  ];
  const pSenDef = Math.max(1, pSen.def + pSenMods.reduce((sum, m) => sum + m.delta, 0));

  const oSenFrozenDelta = oSen.penaltyTag ? getEffectiveCardDef(oSen) - oSen.def : 0;
  const oSenGuardDelta = !enemyGuardStolen && doesCardMatchRole(oSen, 'SENTINEL') ? 2 : 0;
  const oSenEscDelta = escalationActive ? 2 : 0;
  const oSenAwakeDelta = opponentAwakened ? 2 : 0;
  const oSenMods: ClashStatModifier[] = [
    ...(oSenFrozenDelta !== 0 ? [{ label: 'Frozen', delta: oSenFrozenDelta }] : []),
    ...(oSenGuardDelta !== 0 ? [{ label: 'Guard', delta: oSenGuardDelta }] : []),
    ...(oSentinelBuff !== 0 ? [{ label: 'Shield', delta: oSentinelBuff }] : []),
    ...(state.opponentShield !== 0 ? [{ label: 'Ward', delta: state.opponentShield }] : []),
    ...(oSenEscDelta !== 0 ? [{ label: 'T3 Esc', delta: oSenEscDelta }] : []),
    ...(oSenAwakeDelta !== 0 ? [{ label: 'Awake', delta: oSenAwakeDelta }] : []),
  ];
  const oSenDef = Math.max(1, oSen.def + oSenMods.reduce((sum, m) => sum + m.delta, 0));

  const pWarPierces = cardHasActiveEffect(pWar) && pWar.special === 'Pierce';
  const oWarPierces = cardHasActiveEffect(oWar) && oWar.special === 'Pierce';
  const effectiveOSenDef = pWarPierces ? Math.floor(oSenDef * 0.4) : oSenDef;
  const effectivePSenDef = oWarPierces ? Math.floor(pSenDef * 0.4) : pSenDef;
  const pPierceIgnored = pWarPierces ? oSenDef - effectiveOSenDef : 0;
  const oPierceIgnored = oWarPierces ? pSenDef - effectivePSenDef : 0;

  if (pWarPierces) {
    triggeredEffects.push({
      side: 'PLAYER',
      badge: 'PIERCE',
      text: `Ignored 60% Guard DEF (-${pPierceIgnored} DEF)`,
      tone: 'crimson',
    });
  }
  if (oWarPierces) {
    triggeredEffects.push({
      side: 'OPPONENT',
      badge: 'FOE PIERCE',
      text: `Ignored 60% Player DEF (-${oPierceIgnored} DEF)`,
      tone: 'amber',
    });
  }

  // Exact Spec: Damage = max(0, Warrior Final ATK - Enemy Sentinel Final DEF)
  const dmgToOppSentinelCard = Math.max(0, pWarAtk - effectiveOSenDef);
  const dmgToPlayerSentinelCard = Math.max(0, oWarAtk - effectivePSenDef);

  const oSenAfterHp = Math.max(0, oSen.currentHp - dmgToOppSentinelCard);
  const pSenAfterHp = Math.max(0, pSen.currentHp - dmgToPlayerSentinelCard);

  const oSenFell = oSenAfterHp <= 0;
  const pSenFell = pSenAfterHp <= 0;

  // Exact Spec: Warrior breakthrough = floor(ATK / 2) to exposed Mage or Core HP
  const pBreakthroughAmount = oSenFell ? Math.floor(pWarAtk / 2) : 0;
  const oBreakthroughAmount = pSenFell ? Math.floor(oWarAtk / 2) : 0;

  const pBreakthroughToMage = pBreakthroughAmount;
  const oBreakthroughToMage = oBreakthroughAmount;

  const pCoreBreakthrough = oSenFell
    ? Math.max(1, Math.floor(pWarAtk / 2))
    : dmgToOppSentinelCard >= 4
      ? 1
      : 0;

  const oCoreBreakthrough = pSenFell
    ? Math.max(1, Math.floor(oWarAtk / 2))
    : dmgToPlayerSentinelCard >= 4
      ? 1
      : 0;

  // Warrior duel exchange attrition
  const pWarTakesDmg = Math.max(1, Math.floor(oWarAtk * 0.5) - Math.floor(getEffectiveCardDef(pWar) * 0.5));
  const oWarTakesDmg = Math.max(1, Math.floor(pWarAtk * 0.5) - Math.floor(getEffectiveCardDef(oWar) * 0.5));

  const pWarAfterHp = Math.max(0, pWar.currentHp - pWarTakesDmg);
  const oWarAfterHp = Math.max(0, oWar.currentHp - oWarTakesDmg);

  // Mage vs Mage backline pressure + Exposed Sentinel breakthrough damage
  const pMagePower =
    getEffectiveCardAtk(pMage) + getEffectiveCardDef(pMage) + (pMageMatch ? 2 : 0) + mageEscBonus + mageResonance;
  const oMagePower =
    getEffectiveCardAtk(oMage) + getEffectiveCardDef(oMage) + (oMageMatch ? 2 : 0) + mageEscBonus;

  const dmgToOppMageCard = Math.max(1, Math.floor(pMagePower * 0.35)) + pBreakthroughToMage;
  const dmgToPlayerMageCard = Math.max(1, Math.floor(oMagePower * 0.35)) + oBreakthroughToMage;

  const oMageAfterHp = Math.max(0, oMage.currentHp - dmgToOppMageCard);
  const pMageAfterHp = Math.max(0, pMage.currentHp - dmgToPlayerMageCard);

  const pMageCoreDmg = pMagePower > oMagePower ? 1 : 0;
  const oMageCoreDmg = oMagePower > pMagePower ? 1 : 0;

  const totalCoreDamageToOpponent = pCoreBreakthrough + pMageCoreDmg + oMythicRecoil;
  const totalCoreDamageToPlayer = oCoreBreakthrough + oMageCoreDmg + pMythicRecoil;

  const playerRemainingScore =
    pWarAfterHp + pSenAfterHp + pMageAfterHp + totalCoreDamageToOpponent * 4;
  const opponentRemainingScore =
    oWarAfterHp + oSenAfterHp + oMageAfterHp + totalCoreDamageToPlayer * 4;

  const clashWinner: 'PLAYER' | 'OPPONENT' | 'DRAW' =
    playerRemainingScore > opponentRemainingScore
      ? 'PLAYER'
      : opponentRemainingScore > playerRemainingScore
        ? 'OPPONENT'
        : 'DRAW';

  const pHealCardBonus = cardHasActiveEffect(pMage) && pMage.special === 'Heal' ? 2 + mageResonance : 0;
  const oHealCardBonus = cardHasActiveEffect(oMage) && oMage.special === 'Heal' ? 2 : 0;

  const buildPostClashCard = (
    card: ArenaCard,
    role: RoleSlot,
    rawAfterHp: number,
    healBonus: number,
    side: 'PLAYER' | 'OPPONENT',
    isExposed: boolean,
  ): ArenaCard => {
    const healedHp = rawAfterHp <= 0 ? 0 : Math.min(card.maxHp, rawAfterHp + healBonus);
    const defeated = healedHp <= 0;
    const tags: string[] = [];
    if (card.penaltyTag) tags.push(card.penaltyTag);
    if (!defeated) {
      if (healedHp <= 3) tags.push('WOUNDED');
      if (isExposed) tags.push('EXPOSED');
      if (card.resonanceBonus && state.mode === '2v2') tags.push('RESONANCE +1');
      if (role === 'WARRIOR') {
        if ((side === 'PLAYER' && pWarriorEmpowered) || (side === 'OPPONENT' && oWarriorEmpowered)) {
          tags.push('EMPOWER +2');
        }
        if ((side === 'PLAYER' && pMage.special === 'Drain') || (side === 'OPPONENT' && oMage.special === 'Drain')) {
          tags.push('DRAIN +1');
        }
      }
      if (role === 'SENTINEL') {
        if (side === 'PLAYER' && pShieldGrant > 0) tags.push(`SHIELD +${pShieldGrant}`);
        if (side === 'OPPONENT' && oShieldGrant > 0) tags.push(`SHIELD +${oShieldGrant}`);
      }
    }
    return {
      ...card,
      currentHp: healedHp,
      defeated,
      statusTags: tags,
    };
  };

  const updatedPlayerCards: Record<RoleSlot, ArenaCard> = {
    WARRIOR: buildPostClashCard(pWar, 'WARRIOR', pWarAfterHp, pHealCardBonus, 'PLAYER', false),
    SENTINEL: buildPostClashCard(pSen, 'SENTINEL', pSenAfterHp, pHealCardBonus, 'PLAYER', false),
    MAGE: buildPostClashCard(pMage, 'MAGE', pMageAfterHp, pHealCardBonus, 'PLAYER', pSenFell),
  };

  const updatedOpponentCards: Record<RoleSlot, ArenaCard> = {
    WARRIOR: buildPostClashCard(oWar, 'WARRIOR', oWarAfterHp, oHealCardBonus, 'OPPONENT', false),
    SENTINEL: buildPostClashCard(oSen, 'SENTINEL', oSenAfterHp, oHealCardBonus, 'OPPONENT', false),
    MAGE: buildPostClashCard(oMage, 'MAGE', oMageAfterHp, oHealCardBonus, 'OPPONENT', oSenFell),
  };

  const playerDefeatedIds = ROLE_SLOTS.filter((r) => updatedPlayerCards[r].defeated).map(
    (r) => updatedPlayerCards[r].id,
  );
  const opponentDefeatedIds = ROLE_SLOTS.filter((r) => updatedOpponentCards[r].defeated).map(
    (r) => updatedOpponentCards[r].id,
  );

  const newPlayerGraveEntries: GraveyardEntry[] = [];
  for (const role of ROLE_SLOTS) {
    const c = updatedPlayerCards[role];
    if (!c.defeated) continue;
    const killer =
      role === 'SENTINEL'
        ? `${oWar.name} (${dmgToPlayerSentinelCard} DMG)`
        : role === 'WARRIOR'
          ? `${oWar.name} (${pWarTakesDmg} DMG)`
          : pSenFell
            ? `${oMage.name} + Breakthrough (${dmgToPlayerMageCard} DMG)`
            : `${oMage.name} (${dmgToPlayerMageCard} DMG)`;
    newPlayerGraveEntries.push({
      card: c,
      role,
      turnLost: state.turn,
      causeOfDeath: `Shattered by ${killer}`,
    });
  }

  const newOppGraveEntries: GraveyardEntry[] = [];
  for (const role of ROLE_SLOTS) {
    const c = updatedOpponentCards[role];
    if (!c.defeated) continue;
    const killer =
      role === 'SENTINEL'
        ? `${pWar.name} (${dmgToOppSentinelCard} DMG)`
        : role === 'WARRIOR'
          ? `${pWar.name} (${oWarTakesDmg} DMG)`
          : oSenFell
            ? `${pMage.name} + Breakthrough (${dmgToOppMageCard} DMG)`
            : `${pMage.name} (${dmgToOppMageCard} DMG)`;
    newOppGraveEntries.push({
      card: c,
      role,
      turnLost: state.turn,
      causeOfDeath: `Shattered by ${killer}`,
    });
  }

  const nextPlayerSlots: FormationSlots = {
    WARRIOR: updatedPlayerCards.WARRIOR.defeated ? null : updatedPlayerCards.WARRIOR,
    SENTINEL: updatedPlayerCards.SENTINEL.defeated ? null : updatedPlayerCards.SENTINEL,
    MAGE: updatedPlayerCards.MAGE.defeated ? null : updatedPlayerCards.MAGE,
  };
  const nextOppSlots: FormationSlots = {
    WARRIOR: updatedOpponentCards.WARRIOR.defeated ? null : updatedOpponentCards.WARRIOR,
    SENTINEL: updatedOpponentCards.SENTINEL.defeated ? null : updatedOpponentCards.SENTINEL,
    MAGE: updatedOpponentCards.MAGE.defeated ? null : updatedOpponentCards.MAGE,
  };

  const nextPlayerHp = Math.min(
    state.playerMaxHp,
    Math.max(0, state.playerHp - totalCoreDamageToPlayer + pHeal),
  );
  const nextOpponentHp = Math.min(
    state.opponentMaxHp,
    Math.max(0, state.opponentHp - totalCoreDamageToOpponent + oHeal),
  );

  const pWarModStr = formatModList(pWarMods);
  const oSenModStr = formatModList(oSenMods);
  const pFormulaLine = `WARRIOR: ${pWar.atk} Base${pWarModStr ? ` (${pWarModStr})` : ''} = ${pWarAtk} ATK vs SENTINEL: ${oSen.def} Base${oSenModStr ? ` (${oSenModStr})` : ''} = ${oSenDef}${pPierceIgnored > 0 ? ` [Pierce Eff ${effectiveOSenDef}]` : ''} → ${dmgToOppSentinelCard} DMG${pCoreBreakthrough > 0 ? ` · -${pCoreBreakthrough} Core` : ''}`;

  const oWarModStr = formatModList(oWarMods);
  const pSenModStr = formatModList(pSenMods);
  const oFormulaLine = `FOE WARRIOR: ${oWar.atk} Base${oWarModStr ? ` (${oWarModStr})` : ''} = ${oWarAtk} ATK vs SENTINEL: ${pSen.def} Base${pSenModStr ? ` (${pSenModStr})` : ''} = ${pSenDef}${oPierceIgnored > 0 ? ` [Pierce Eff ${effectivePSenDef}]` : ''} → ${dmgToPlayerSentinelCard} DMG${oCoreBreakthrough > 0 ? ` · -${oCoreBreakthrough} Core` : ''}`;

  const playerWarriorVsOppSentinel: WarriorVsSentinelBreakdown = {
    attackerSide: 'PLAYER',
    attackerName: pWar.name,
    baseAtk: pWar.atk,
    atkModifiers: pWarMods,
    finalAtk: pWarAtk,
    defenderName: oSen.name,
    baseDef: oSen.def,
    defModifiers: oSenMods,
    finalDef: oSenDef,
    effectiveDef: effectiveOSenDef,
    pierceIgnoredDef: pPierceIgnored,
    damageToSentinel: dmgToOppSentinelCard,
    sentinelHpBefore: oSen.currentHp,
    sentinelHpAfter: updatedOpponentCards.SENTINEL.currentHp,
    sentinelShattered: oSenFell,
    breakthroughToMage: pBreakthroughToMage,
    breakthroughToCore: pCoreBreakthrough,
    formulaLine: pFormulaLine,
  };

  const oppWarriorVsPlayerSentinel: WarriorVsSentinelBreakdown = {
    attackerSide: 'OPPONENT',
    attackerName: oWar.name,
    baseAtk: oWar.atk,
    atkModifiers: oWarMods,
    finalAtk: oWarAtk,
    defenderName: pSen.name,
    baseDef: pSen.def,
    defModifiers: pSenMods,
    finalDef: pSenDef,
    effectiveDef: effectivePSenDef,
    pierceIgnoredDef: oPierceIgnored,
    damageToSentinel: dmgToPlayerSentinelCard,
    sentinelHpBefore: pSen.currentHp,
    sentinelHpAfter: updatedPlayerCards.SENTINEL.currentHp,
    sentinelShattered: pSenFell,
    breakthroughToMage: oBreakthroughToMage,
    breakthroughToCore: oCoreBreakthrough,
    formulaLine: oFormulaLine,
  };

  const mageBreakdown: MageClashBreakdown = {
    playerMageName: pMage.name,
    playerSpecial: pMage.special,
    playerPower: pMagePower,
    oppMageName: oMage.name,
    oppSpecial: oMage.special,
    oppPower: oMagePower,
    damageToOppMage: dmgToOppMageCard,
    damageToPlayerMage: dmgToPlayerMageCard,
    summaryLine: `MAGE: ${pMage.special.toUpperCase()} (${pMagePower} PWR) vs ${oMage.special.toUpperCase()} (${oMagePower} PWR) → -${dmgToOppMageCard} / -${dmgToPlayerMageCard} HP`,
  };

  const roles: Record<RoleSlot, RoleOutcome> = {
    WARRIOR: {
      role: 'WARRIOR',
      playerCard: updatedPlayerCards.WARRIOR,
      opponentCard: updatedOpponentCards.WARRIOR,
      playerPower: pWarAtk,
      opponentPower: oWarAtk,
      damageToOpponentCard: dmgToOppSentinelCard,
      damageToPlayerCard: dmgToPlayerSentinelCard,
      opponentCardDefeated: Boolean(updatedOpponentCards.WARRIOR.defeated),
      playerCardDefeated: Boolean(updatedPlayerCards.WARRIOR.defeated),
      coreDamageToOpponent: pCoreBreakthrough,
      coreDamageToPlayer: oCoreBreakthrough,
      effectLabel: pWar.special === 'Pierce' ? 'PIERCE STRIKE' : `${pWarAtk} ATK CLASH`,
    },
    SENTINEL: {
      role: 'SENTINEL',
      playerCard: updatedPlayerCards.SENTINEL,
      opponentCard: updatedOpponentCards.SENTINEL,
      playerPower: pSenDef,
      opponentPower: oSenDef,
      damageToOpponentCard: dmgToOppSentinelCard,
      damageToPlayerCard: dmgToPlayerSentinelCard,
      opponentCardDefeated: oSenFell,
      playerCardDefeated: pSenFell,
      coreDamageToOpponent: 0,
      coreDamageToPlayer: 0,
      effectLabel: enemyGuardStolen
        ? 'GUARD SIPHONED'
        : pSenFell
          ? 'WARD SHATTERED'
          : `${pSenDef} GUARD`,
    },
    MAGE: {
      role: 'MAGE',
      playerCard: updatedPlayerCards.MAGE,
      opponentCard: updatedOpponentCards.MAGE,
      playerPower: pMagePower,
      opponentPower: oMagePower,
      damageToOpponentCard: dmgToOppMageCard,
      damageToPlayerCard: dmgToPlayerMageCard,
      opponentCardDefeated: Boolean(updatedOpponentCards.MAGE.defeated),
      playerCardDefeated: Boolean(updatedPlayerCards.MAGE.defeated),
      coreDamageToOpponent: pMageCoreDmg,
      coreDamageToPlayer: oMageCoreDmg,
      effectLabel:
        pMage.special === 'Heal'
          ? `+${pHeal} HEAL`
          : pMage.special === 'Steal'
            ? 'STEAL GUARD'
            : pWarriorEmpowered
              ? '2x EMPOWER'
              : `${pMage.special.toUpperCase()}`,
    },
  };

  const newlyLost = newPlayerGraveEntries.map((g) => g.card);
  const deployedList = [
    updatedPlayerCards.WARRIOR,
    updatedPlayerCards.SENTINEL,
    updatedPlayerCards.MAGE,
  ];
  const mergedPlayed = [...state.playedCards];
  for (const card of deployedList) {
    const idx = mergedPlayed.findIndex((p) => p.id === card.id);
    if (idx >= 0) mergedPlayed[idx] = card;
    else mergedPlayed.push(card);
  }

  const nextBestDmg =
    totalCoreDamageToOpponent >= state.bestMatchDamage
      ? totalCoreDamageToOpponent
      : state.bestMatchDamage;
  const nextBestCard =
    totalCoreDamageToOpponent >= state.bestMatchDamage
      ? updatedPlayerCards.WARRIOR
      : state.bestMatchCard;

  const line1 = pFormulaLine;
  const line2 =
    clashWinner === 'PLAYER'
      ? `Survivors hold board! ${newOppGraveEntries.length > 0 ? `${state.opponentName} lost ${newOppGraveEntries.length} card(s).` : `${state.opponentName} took -${totalCoreDamageToOpponent} Core HP.`}`
      : clashWinner === 'OPPONENT'
        ? `Formation battered (${newPlayerGraveEntries.length} shattered to Graveyard). Took -${totalCoreDamageToPlayer} Core.`
        : `Deadlocked Clash! Surviving cards remain on board.`;

  const summary: ClashSummary = {
    turn: state.turn,
    playerFormation: updatedPlayerCards,
    opponentFormation: updatedOpponentCards,
    roles,
    playerWarriorVsOppSentinel,
    oppWarriorVsPlayerSentinel,
    mageBreakdown,
    triggeredEffects,
    clashWinner,
    totalCoreDamageToOpponent,
    totalCoreDamageToPlayer,
    playerHeal: pHeal,
    opponentHeal: oHeal,
    playerShieldGranted: pShieldGrant,
    opponentShieldGranted: oShieldGrant,
    warriorEmpowered: pWarriorEmpowered,
    enemyShieldStolen: enemyGuardStolen,
    escalationActive,
    playerAwakened,
    opponentAwakened,
    resonanceTriggered,
    playerDefeatedIds,
    opponentDefeatedIds,
    logLines: [line1, line2],
  };

  return {
    ...state,
    phase: 'CLASH_RESOLVE',
    playerHp: nextPlayerHp,
    opponentHp: nextOpponentHp,
    playerShield: pShieldGrant,
    opponentShield: oShieldGrant,
    playerSlots: nextPlayerSlots,
    opponentSlots: nextOppSlots,
    lastClash: summary,
    combatLog: [line1, line2],
    totalDamageDealt: state.totalDamageDealt + totalCoreDamageToOpponent,
    totalDamageTaken: state.totalDamageTaken + totalCoreDamageToPlayer,
    bestMatchCard: nextBestCard,
    bestMatchDamage: nextBestDmg,
    lostCards: [...state.lostCards, ...newlyLost],
    playerGraveyard: [...state.playerGraveyard, ...newPlayerGraveEntries],
    opponentGraveyard: [...state.opponentGraveyard, ...newOppGraveEntries],
    playedCards: mergedPlayed,
  };
}

export function advanceAfterClash(
  state: ColiseumDuelState,
  opts?: {
    shadowMonarchLevel?: number;
    sovereignsEchoEquipped?: boolean;
    existingShadowSourceIds?: string[];
    randomRoll?: number;
  },
): ColiseumDuelState {
  if (state.phase !== 'CLASH_RESOLVE') return state;

  const koReached = state.playerHp <= 0 || state.opponentHp <= 0;
  const maxTurnsReached = state.turn >= state.maxTurns;
  const emptySlotsNeeded = ROLE_SLOTS.filter((r) => state.playerSlots[r] === null).length;
  const totalAvailableToTeam =
    state.playerHand.length +
    state.playerReserve.length +
    (state.mode === '2v2' ? state.partnerHand.length + state.partnerReserve.length : 0);
  const insufficientCards = totalAvailableToTeam < emptySlotsNeeded;

  if (koReached || maxTurnsReached || insufficientCards) {
    const isDraw =
      !insufficientCards &&
      ((state.playerHp <= 0 && state.opponentHp <= 0) ||
        (state.playerHp > 0 && state.playerHp === state.opponentHp));
    const playerWon =
      !isDraw &&
      (state.opponentHp <= 0 ||
        (state.playerHp > 0 && !insufficientCards && state.playerHp > state.opponentHp));

    const is2v2 = state.mode === '2v2';
    const coresReward = isDraw ? 20 : is2v2 ? (playerWon ? 70 : 18) : playerWon ? 60 : 12;
    const mvpBonusCores = is2v2 && playerWon ? 10 : 0;
    const rpCalc = calculateRpChange({
      won: playerWon,
      isDraw,
      playerRank: state.playerRank,
      opponentRank: state.opponentRank,
      winStreak: state.playerWinStreak,
      is2v2,
    });
    const rpReward = rpCalc.rpDelta;

    const echoEquipped =
      opts?.sovereignsEchoEquipped ?? (opts?.shadowMonarchLevel ?? 0) > 0;
    const existingSourceSet = new Set(opts?.existingShadowSourceIds ?? []);
    const eligibleDestroyed = state.opponentGraveyard.filter(
      (entry) =>
        entry.card.rarity !== 'SHADOW' && !existingSourceSet.has(entry.card.id),
    );

    const pickSeed =
      typeof opts?.randomRoll === 'number'
        ? Math.max(0, Math.min(0.9999, opts.randomRoll))
        : Math.random();
    const defeatedFoe =
      eligibleDestroyed.length > 0
        ? eligibleDestroyed[Math.floor(pickSeed * eligibleDestroyed.length)]!.card
        : null;

    const extractionChancePct = echoEquipped
      ? defeatedFoe
        ? 100
        : 0
      : calculateShadowExtractionChance({
          upsetBonus: rpCalc.upsetBonus,
          shadowMonarchLevel: opts?.shadowMonarchLevel ?? 0,
          turn: state.turn,
        });

    const extractedShadow: ShadowCard | null =
      playerWon && echoEquipped && defeatedFoe
        ? {
            id: `shadow-${defeatedFoe.id}`,
            sourceCardId: defeatedFoe.id,
            artSourceName: defeatedFoe.artSourceName ?? defeatedFoe.name,
            name: defeatedFoe.name.startsWith('Shadow ')
              ? defeatedFoe.name
              : `Shadow ${defeatedFoe.name}`,
            rarity: 'SHADOW',
            cost: 3,
            power: `ATK ${Math.max(1, Math.floor(defeatedFoe.atk * 0.8))}`,
            atk: Math.max(1, Math.floor(defeatedFoe.atk * 0.8)),
            def: Math.max(1, Math.floor(defeatedFoe.def * 0.8)),
            hp: Math.max(1, Math.floor(defeatedFoe.maxHp * 0.8)),
            special: defeatedFoe.special,
            penaltyTag: 'FROZEN -20%',
            upgradeLevel: 0,
            equipped: false,
          }
        : null;

    return {
      ...state,
      phase: 'DUEL_END',
      winner: isDraw ? 'DRAW' : playerWon ? 'PLAYER' : 'OPPONENT',
      coresReward,
      rpReward,
      rpBreakdown: {
        baseDelta: rpCalc.baseDelta,
        upsetBonus: rpCalc.upsetBonus,
        streakBonus: rpCalc.streakBonus,
        teamBonus: rpCalc.teamBonus,
      },
      mvpBonusCores,
      upsetBonus: rpCalc.upsetBonus,
      extractionChancePct,
      extractedShadow,
      combatLog: [
        isDraw
          ? `DRAW · Even stalemate vs ${state.opponentName}. 0 RP`
          : playerWon
            ? is2v2
              ? `2v2 VICTORY · ${state.playerName} & ${state.partnerName} win! +${rpReward} RP (+${mvpBonusCores} MVP Cores)`
              : `VICTORY · ${state.playerName} defeated ${state.opponentName}! +${rpReward} RP · +${coresReward} Cores`
            : `DEFEAT · ${state.opponentName} broke the formation (${rpReward} RP).`,
        playerWon
          ? extractedShadow
            ? `Sovereign's Echo ready: extract ${defeatedFoe!.name} (-20% Frozen)`
            : echoEquipped
              ? 'No unextracted enemy card destroyed this duel.'
              : "Equip Sovereign's Echo in Passive Skills to extract defeated foes."
          : 'Retreat & reinforce your Shadow Arsenal.',
      ],
    };
  }

  // Surviving cards stay on board! Auto-draw next cards from reserve so Active Hand stays <= 3 cards max.
  const playerNeed = Math.max(0, ACTIVE_HAND_LIMIT - state.playerHand.length);
  const playerDrawn = state.playerReserve.slice(0, playerNeed);
  const nextPlayerReserve = state.playerReserve.slice(playerNeed);
  const nextHand = [...state.playerHand, ...playerDrawn].slice(0, ACTIVE_HAND_LIMIT);

  const partnerNeed = state.mode === '2v2' ? Math.max(0, ACTIVE_HAND_LIMIT - state.partnerHand.length) : 0;
  const partnerDrawn = state.partnerReserve.slice(0, partnerNeed);
  const nextPartnerReserve = state.partnerReserve.slice(partnerNeed);
  const nextPartnerHand = [...state.partnerHand, ...partnerDrawn].slice(0, ACTIVE_HAND_LIMIT);

  const nextTurn = state.turn + 1;

  const nextPlayerLocks: LockedSlotsMap = {
    WARRIOR: state.playerSlots.WARRIOR !== null,
    SENTINEL: state.playerSlots.SENTINEL !== null,
    MAGE: state.playerSlots.MAGE !== null,
  };
  const nextOppLocks: LockedSlotsMap = {
    WARRIOR: state.opponentSlots.WARRIOR !== null,
    SENTINEL: state.opponentSlots.SENTINEL !== null,
    MAGE: state.opponentSlots.MAGE !== null,
  };

  const openSlots = ROLE_SLOTS.filter((r) => state.playerSlots[r] === null);
  const enableSwapAfterTurn2 =
    state.mode === '2v2' && nextTurn >= 3 && !state.leaderSwappedAfterTurn2;

  const nextState: ColiseumDuelState = {
    ...state,
    turn: nextTurn,
    phase: 'PLANNING',
    canSwapLeader: enableSwapAfterTurn2,
    playerHand: nextHand,
    playerReserve: nextPlayerReserve,
    partnerHand: nextPartnerHand,
    partnerReserve: nextPartnerReserve,
    partnerOffer: null,
    activePings: [],
    resonanceSlotsThisTurn: {},
    playerSlotsLocked: nextPlayerLocks,
    opponentSlotsLocked: nextOppLocks,
    selectedHandCardId: null,
    pendingPlayerFormation: null,
    pendingOpponentFormation: null,
    combatLog: [
      nextTurn === 3
        ? state.mode === '2v2'
          ? `TURN 3 ESCALATION · SWAP LEADER UNLOCKED (+2 WAR · +1 MAG · +2 SEN)`
          : `TURN 3 ESCALATION · WARRIOR +2 ATK · MAGE +1 BUFF · SENTINEL +2 DEF`
        : openSlots.length > 0
          ? `Fill destroyed slot(s): ${openSlots.join(', ')}`
          : `Survivors hold! Tap LOCK & CLASH or swap wounded`,
      state.playerHp <= 3
        ? `AWAKENING ACTIVE! +2 ATK / +2 DEF surge on ${state.playerName}.`
        : state.lastClash?.logLines[0] ?? 'Surviving cards stay on the board.',
    ],
  };

  return seedAiPartnerTurnAssist(nextState);
}

export function triggerAriseShatter(state: ColiseumDuelState): ColiseumDuelState {
  if (state.phase !== 'DUEL_END' || state.winner !== 'PLAYER') return state;
  return {
    ...state,
    phase: 'ARISE_SHATTER',
    combatLog: [
      `ARISE (${state.extractionChancePct}%) · The Astral Coliseum fractures into void shards...`,
      `Binding defeated essence into a Shadow Vessel...`,
    ],
  };
}

export function completeAriseExtraction(state: ColiseumDuelState): ColiseumDuelState {
  if (state.phase !== 'ARISE_SHATTER') return state;
  return {
    ...state,
    phase: 'ARISE_EXTRACTED',
    combatLog: [
      `SHADOW EXTRACTED · ${state.extractedShadow?.name ?? 'Shadow Vassal'} bound!`,
      `System Penalty Applied: FROZEN -20%`,
    ],
  };
}

export function getPlayerSkillMonarchLevel(player: Pick<PlayerState, 'equippedSkillIds' | 'skillLevels'>): number {
  const equipped = player.equippedSkillIds ?? [];
  if (equipped.includes('sovereigns-echo')) {
    return player.skillLevels?.['sovereigns-echo'] ?? 1;
  }
  if (equipped.includes('shadow-monarch')) {
    return player.skillLevels?.['shadow-monarch'] ?? 1;
  }
  return 0;
}

export function hasSovereignsEchoEquipped(player: Pick<PlayerState, 'equippedSkillIds'>): boolean {
  const equipped = player.equippedSkillIds ?? [];
  return equipped.includes('sovereigns-echo') || equipped.includes('shadow-monarch');
}
