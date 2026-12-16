export type NavTab = 'base' | 'arena' | 'deck' | 'profile';
export type WindowTheme = 'system' | 'scenario' | 'ascended' | 'danger';
export type ArenaStance = 'Aggressive' | 'Defensive' | 'Balanced';
export type ArenaMode = '1v1' | '2v2';
export type CardRarity = 'COMMON' | 'RARE' | 'MYTHIC' | 'EPIC' | 'LEGENDARY' | 'SHADOW';
export type CardRole = 'STRIKE' | 'GUARD' | 'CHANNEL';
export type CardSpecial =
  | 'Heal'
  | 'Shield'
  | 'Double Attack'
  | 'Steal'
  | 'Pierce'
  | 'Drain';
export type CardFoilId = 'none' | 'foil' | 'etched' | 'galaxy' | 'oil-slick';

export const MAX_DECK_SLOTS = 5;

export interface CardFoilOption {
  id: CardFoilId;
  label: string;
  cost: number;
  premium: boolean;
}

export const CARD_FOIL_CATALOG: CardFoilOption[] = [
  { id: 'none', label: 'Standard Glare', cost: 0, premium: false },
  { id: 'foil', label: 'Prism Foil', cost: 60, premium: true },
  { id: 'etched', label: 'Etched Crystal', cost: 90, premium: true },
  { id: 'galaxy', label: 'Galaxy Holo', cost: 120, premium: true },
  { id: 'oil-slick', label: 'Oil-Slick Foil', cost: 150, premium: true },
];

export type PlayerRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'ASCENDED';

export type DivinePantheonRank =
  | 'The Absolute'
  | 'Sovereigns'
  | 'Grand Watchers'
  | 'High Lords'
  | 'Patrons'
  | 'Watchers'
  | 'Dormant';

export type AscensionStatus = 'NONE' | 'ELIGIBLE' | 'IN_TRIAL' | 'DECLINED' | 'ASCENDED';

export interface RankTierInfo {
  rank: PlayerRank;
  title: string;
  shortLabel: string;
  minRp: number;
  maxRp: number | null;
  requiresTrial?: boolean;
  unlockPerk: string;
}

export const RANK_TIERS: RankTierInfo[] = [
  {
    rank: 'E',
    title: 'E-Rank Mortal',
    shortLabel: 'E-RANK',
    minRp: 0,
    maxRp: 499,
    unlockPerk: '1 Main Skill Slot · Astral Coliseum Access',
  },
  {
    rank: 'D',
    title: 'D-Rank Awakened',
    shortLabel: 'D-RANK',
    minRp: 500,
    maxRp: 1199,
    unlockPerk: '2 Main Skill Slots & Shadow Domain Unlocked',
  },
  {
    rank: 'C',
    title: 'C-Rank Vanguard',
    shortLabel: 'C-RANK',
    minRp: 1200,
    maxRp: 2199,
    unlockPerk: 'Vanguard Deck Perk (+15 Core Bonus)',
  },
  {
    rank: 'B',
    title: 'B-Rank Elite',
    shortLabel: 'B-RANK',
    minRp: 2200,
    maxRp: 3499,
    unlockPerk: "Monarch's Aura Skill Slot & Elite Arena",
  },
  {
    rank: 'A',
    title: 'A-Rank Sovereign',
    shortLabel: 'A-RANK',
    minRp: 3500,
    maxRp: 4999,
    unlockPerk: 'Sovereign Foil & Shadow Reservoir',
  },
  {
    rank: 'S',
    title: 'S-Rank Monarch',
    shortLabel: 'S-RANK',
    minRp: 5000,
    maxRp: 6999,
    unlockPerk: 'Global S-Rank Ladder & Season Ascension Gate',
  },
  {
    rank: 'ASCENDED',
    title: 'Ascended / Pantheon',
    shortLabel: 'PANTHEON',
    minRp: 7000,
    maxRp: null,
    requiresTrial: true,
    unlockPerk: 'Eternal Pantheon Seat & Cosmic Monarch Crown',
  },
];

export const PANTHEON_DIVINE_RANKS: DivinePantheonRank[] = [
  'The Absolute',
  'Sovereigns',
  'Grand Watchers',
  'High Lords',
  'Patrons',
  'Watchers',
  'Dormant',
];

export interface LeaderboardEntry {
  username: string;
  rank: PlayerRank;
  rp: number;
  wins: number;
  losses: number;
  streak: number;
  isPlayer?: boolean;
}

export interface PantheonGodEntry {
  username: string;
  divineRank: DivinePantheonRank;
  seasonAscended: number;
  rp: number;
  isPlayer?: boolean;
}

export const SEASON_LENGTH_DAYS = 90;
export const SEASON_NEW_GODS_CAP = 12;

export const GLOBAL_S_RANK_LADDER: LeaderboardEntry[] = [
  { username: '@Ashborn', rank: 'S', rp: 7180, wins: 194, losses: 38, streak: 9 },
  { username: '@Antares', rank: 'S', rp: 6840, wins: 178, losses: 44, streak: 6 },
  { username: '@Bellion', rank: 'S', rp: 6410, wins: 162, losses: 49, streak: 4 },
  { username: '@ThomasAndre', rank: 'S', rp: 5980, wins: 149, losses: 53, streak: 3 },
  { username: '@LiuZhigang', rank: 'S', rp: 5640, wins: 138, losses: 57, streak: 5 },
  { username: '@ChaHaeIn', rank: 'S', rp: 5320, wins: 129, losses: 48, streak: 4 },
  { username: '@GoGunhee', rank: 'S', rp: 5090, wins: 118, losses: 51, streak: 2 },
];

export const INITIAL_PANTHEON_GODS: PantheonGodEntry[] = [
  { username: '@FirstShadow', divineRank: 'The Absolute', seasonAscended: 0, rp: 9420 },
  { username: '@MonarchOfDestruction', divineRank: 'Sovereigns', seasonAscended: 0, rp: 8740 },
  { username: '@FrostSovereign', divineRank: 'Grand Watchers', seasonAscended: 0, rp: 8120 },
  { username: '@PlagueQueen', divineRank: 'High Lords', seasonAscended: 0, rp: 7780 },
  { username: '@IronMonarch', divineRank: 'Patrons', seasonAscended: 0, rp: 7490 },
  { username: '@Transfiguration', divineRank: 'Watchers', seasonAscended: 0, rp: 7260 },
  { username: '@SlumberingStar', divineRank: 'Dormant', seasonAscended: 0, rp: 7020 },
];

export type ActiveWindow =
  | null
  | { type: 'scenario' }
  | { type: 'arena'; fromScenario?: boolean; mode?: ArenaMode }
  | { type: 'coliseum'; fromScenario?: boolean; mode?: ArenaMode }
  | { type: 'deck' }
  | { type: 'status' }
  | { type: 'ladder' }
  | { type: 'trial' }
  | { type: 'packs' }
  | { type: 'skills' }
  | { type: 'quests' }
  | { type: 'alert' }
  | { type: 'settings' };

export interface ShadowCard {
  id: string;
  name: string;
  rarity: CardRarity;
  cost: number;
  power: string;
  atk: number;
  def: number;
  hp?: number;
  special: CardSpecial;
  penaltyTag?: string;
  mythicPenalty?: string;
  upgradeLevel?: number;
  baseAtk?: number;
  baseDef?: number;
  baseHp?: number;
  sourceCardId?: string;
  artSourceName?: string;
  equipped: boolean;
}

export type SkillCategory = 'shadow' | 'insight' | 'combat' | 'utility';

export const MAX_MAIN_SKILL_SLOTS = 2;

export interface PassiveSkillDef {
  id: string;
  name: string;
  rarity?: 'COMMON' | 'RARE' | 'MYTHIC' | 'LEGENDARY';
  category: SkillCategory;
  shortDesc: string;
  effectValue: (level: number) => string;
  baseCost: number;
  maxLevel: number;
}

export const PASSIVE_SKILLS_CATALOG: PassiveSkillDef[] = [
  {
    id: 'shadow-affinity',
    name: 'Shadow Affinity',
    rarity: 'RARE',
    category: 'shadow',
    shortDesc: '+10% Core yield on Coliseum upsets & Gate clears.',
    effectValue: (lv) => `+${10 + (lv - 1) * 5}% Core yield`,
    baseCost: 30,
    maxLevel: 5,
  },
  {
    id: 'prophets-eye',
    name: "Prophet's Eye",
    rarity: 'RARE',
    category: 'insight',
    shortDesc: '+1 daily Insight token; reveals Stage 1 hidden rule on entry.',
    effectValue: (lv) => (lv <= 1 ? '+1 Insight / Day' : `+${lv} Insight & Rule Peek`),
    baseCost: 30,
    maxLevel: 5,
  },
  {
    id: 'blade-resonance',
    name: 'Blade Resonance',
    rarity: 'COMMON',
    category: 'combat',
    shortDesc: '+1 ATK when playing Strike on Turn 1.',
    effectValue: (lv) => `+${lv} Turn-1 Strike ATK`,
    baseCost: 30,
    maxLevel: 5,
  },
  {
    id: 'aegis-ward',
    name: 'Aegis Ward',
    rarity: 'COMMON',
    category: 'combat',
    shortDesc: '+2 DEF when playing Guard in Awakening (HP <= 3).',
    effectValue: (lv) => `+${2 + (lv - 1)} Awakening DEF`,
    baseCost: 30,
    maxLevel: 5,
  },
  {
    id: 'chain-weaver',
    name: 'Chain Weaver',
    rarity: 'MYTHIC',
    category: 'combat',
    shortDesc: 'Chain x2 bonus increases from +2 to +3.',
    effectValue: (lv) => `+${3 + (lv - 1)} Chain x2`,
    baseCost: 30,
    maxLevel: 5,
  },
  {
    id: 'sovereigns-echo',
    name: "Sovereign's Echo",
    rarity: 'LEGENDARY',
    category: 'shadow',
    shortDesc: 'Once per battle on win: extract 1 destroyed foe as a -20% monochrome Shadow.',
    effectValue: (tier) => `Extract 1x/Battle (-20% Frozen)${tier >= 5 ? ' · 2 Slots' : ''}`,
    baseCost: 50,
    maxLevel: 5,
  },
  {
    id: 'collectors-focus',
    name: "Collector's Focus",
    rarity: 'RARE',
    category: 'utility',
    shortDesc: 'Duplicate card conversion yields +25% extra Cores.',
    effectValue: (tier) => `+${25 + (tier - 1) * 10}% Dup Cores`,
    baseCost: 30,
    maxLevel: 5,
  },
  {
    id: 'gatebreaker',
    name: 'Gatebreaker',
    rarity: 'MYTHIC',
    category: 'utility',
    shortDesc: '+5 Bonus RP & +10% Core yield from Scenario stages.',
    effectValue: (tier) => `+${5 + (tier - 1) * 2} RP · +${10 + (tier - 1) * 5}% Cores`,
    baseCost: 30,
    maxLevel: 5,
  },
];

export interface RankTransitionNotice {
  from: PlayerRank;
  to: PlayerRank;
  type: 'PROMOTION' | 'DEMOTION';
}

export interface PlayerState {
  username: string;
  rank: PlayerRank;
  ladderRank: string;
  rp: number;
  wins: number;
  losses: number;
  peakRank: PlayerRank;
  peakRp: number;
  seasonNumber: number;
  seasonDay: number;
  seasonTotalDays: number;
  seasonNewGodsAscended: number;
  ascensionStatus: AscensionStatus;
  godTier: DivinePantheonRank | null;
  lastRankTransition: RankTransitionNotice | null;
  atk: number;
  def: number;
  cores: number;
  insight: number;
  maxInsight: number;
  streak: number;
  watchers: number;
  scenarioDay: number;
  scenarioTotalDays: number;
  scenarioTitle: string;
  hiddenRuleRevealed: boolean;
  hiddenRuleText: string;
  selectedStance: ArenaStance;
  lastDuelResult: string | null;
  scanlinesEnabled: boolean;
  particlesEnabled: boolean;
  deck: ShadowCard[];
  deckSlots: (string | null)[];
  unlockedFoils: CardFoilId[];
  equippedFoil: CardFoilId;
  equippedSkillIds: string[];
  skillLevels: Record<string, number>;
  packOpenCount: number;
}

export interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  disableVerticalSwipes?: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  initDataUnsafe?: {
    user?: {
      username?: string;
      first_name?: string;
    };
  };
}

export function getCardRole(special: CardSpecial): CardRole {
  if (special === 'Pierce' || special === 'Double Attack') return 'STRIKE';
  if (special === 'Shield') return 'GUARD';
  return 'CHANNEL';
}

export function getCardEffectText(
  special: CardSpecial,
  rarity?: CardRarity,
  mythicPenalty?: string,
): string {
  if (rarity === 'COMMON' || rarity === 'RARE') {
    return 'No Effect · Base stats only';
  }
  let base: string;
  switch (special) {
    case 'Double Attack':
      base = '+2 ATK strike and +2 Empower';
      break;
    case 'Pierce':
      base = 'Ignores 60% enemy Guard DEF';
      break;
    case 'Shield':
      base = 'Grants +2 Ward & +2 Guard DEF';
      break;
    case 'Drain':
      base = '+1 ATK and siphons 1 Core HP';
      break;
    case 'Heal':
      base = 'Restores +2 Core & Card HP';
      break;
    case 'Steal':
      base = 'Steals enemy Guard DEF bonus';
      break;
  }
  if (rarity === 'MYTHIC' || rarity === 'EPIC') {
    return `${base} · Penalty: ${mythicPenalty ?? 'Recoil -1 Core'}`;
  }
  if (rarity === 'SHADOW') {
    return `${base} · Any Role (1x/Duel)`;
  }
  if (rarity === 'LEGENDARY') {
    return `${base} · Pack Exclusive`;
  }
  return base;
}

export function getCardDisplayHp(card: { atk: number; def: number; hp?: number }): number {
  if (typeof card.hp === 'number') return card.hp;
  return 6 + card.def * 2 + Math.floor(card.atk / 2);
}

export const INITIAL_DECK: ShadowCard[] = [
  {
    id: 'c1',
    name: 'Igris, Blood-Red',
    rarity: 'SHADOW',
    cost: 4,
    power: 'ATK 18',
    atk: 6,
    def: 3,
    hp: 13,
    special: 'Double Attack',
    penaltyTag: 'FROZEN -20%',
    artSourceName: 'Igris, Blood-Red',
    upgradeLevel: 0,
    equipped: true,
  },
  {
    id: 'c2',
    name: 'Umbral Syphon',
    rarity: 'MYTHIC',
    cost: 3,
    power: 'DRAIN',
    atk: 5,
    def: 3,
    hp: 12,
    special: 'Drain',
    mythicPenalty: 'Recoil -1 Core',
    upgradeLevel: 0,
    equipped: true,
  },
  {
    id: 'c3',
    name: "Ruler's Authority",
    rarity: 'RARE',
    cost: 3,
    power: 'GUARD',
    atk: 3,
    def: 5,
    hp: 14,
    special: 'Shield',
    upgradeLevel: 0,
    equipped: true,
  },
  {
    id: 'c4',
    name: 'Steel Fang Wolf',
    rarity: 'COMMON',
    cost: 1,
    power: 'ATK 7',
    atk: 4,
    def: 2,
    hp: 10,
    special: 'Pierce',
    upgradeLevel: 0,
    equipped: false,
  },
  {
    id: 'c5',
    name: 'Crimson Elixir',
    rarity: 'RARE',
    cost: 2,
    power: 'BASE',
    atk: 2,
    def: 4,
    hp: 12,
    special: 'Heal',
    upgradeLevel: 0,
    equipped: false,
  },
];

export const INITIAL_PLAYER_STATE: PlayerState = {
  username: '@SungJin',
  rank: 'E',
  ladderRank: '#8,912',
  rp: 420,
  wins: 14,
  losses: 6,
  peakRank: 'E',
  peakRp: 420,
  seasonNumber: 1,
  seasonDay: 42,
  seasonTotalDays: SEASON_LENGTH_DAYS,
  seasonNewGodsAscended: 4,
  ascensionStatus: 'NONE',
  godTier: null,
  lastRankTransition: null,
  atk: 14,
  def: 11,
  cores: 120,
  insight: 2,
  maxInsight: 3,
  streak: 2,
  watchers: 3,
  scenarioDay: 3,
  scenarioTotalDays: 7,
  scenarioTitle: 'THE CRIMSON GATE',
  hiddenRuleRevealed: false,
  hiddenRuleText: 'Shadow & Turn 3 strikes deal +2 escalation damage.',
  selectedStance: 'Balanced',
  lastDuelResult: null,
  scanlinesEnabled: true,
  particlesEnabled: true,
  deck: INITIAL_DECK,
  deckSlots: ['c1', 'c2', 'c3', null, null],
  unlockedFoils: ['none'],
  equippedFoil: 'none',
  equippedSkillIds: ['sovereigns-echo', 'prophets-eye'],
  skillLevels: {
    'shadow-affinity': 1,
    'prophets-eye': 1,
    'blade-resonance': 1,
    'aegis-ward': 1,
    'chain-weaver': 1,
    'sovereigns-echo': 1,
    'collectors-focus': 1,
    gatebreaker: 1,
  },
  packOpenCount: 0,
};

export interface ParticleSeed {
  id: number;
  leftPct: number;
  topPct: number;
  durationSec: number;
  delaySec: number;
  sizePx: number;
  tint: 'purple' | 'cyan' | 'amber';
  angleDeg: number;
  radiusPx: number;
}

export const SYSTEM_PARTICLES: ParticleSeed[] = Array.from({ length: 3 }, (_, idx) => ({
  id: idx,
  leftPct: 16 + ((idx * 23) % 68),
  topPct: 20 + ((idx * 21) % 60),
  durationSec: 10 + (idx % 3) * 2.5,
  delaySec: -((idx * 2.1) % 9),
  sizePx: 2 + (idx % 2),
  tint: idx % 3 === 0 ? 'amber' : idx % 2 === 0 ? 'cyan' : 'purple',
  angleDeg: Math.round((idx * 360) / 3 + (idx % 2) * 18),
  radiusPx: 118 + (idx % 3) * 22,
}));

export interface VortexStreamSeed {
  id: number;
  d: string;
  ribbonPath: string;
  palette: 'cyan' | 'violet' | 'crimson';
  strokeWidth: number;
  opacity: number;
  durationSec: number;
  delaySec: number;
}

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const BLACK_HOLE_VORTEX_STREAMS: VortexStreamSeed[] = Array.from(
  { length: 22 },
  (_, idx) => {
    const cx = 200;
    const cy = 220;
    const r1 = seededUnit(idx * 3 + 1);
    const r2 = seededUnit(idx * 3 + 2);
    const r3 = seededUnit(idx * 3 + 3);
    const angle = (idx / 22) * Math.PI * 2 + (r1 - 0.5) * 0.22;
    const outerRadius = 136 + r2 * 82;
    const startX = cx + Math.cos(angle) * outerRadius;
    const startY = cy + Math.sin(angle) * (outerRadius * 1.06);
    const cp1Angle = angle - (1.3 + r3 * 0.45);
    const cp1Radius = outerRadius * (0.7 + r1 * 0.12);
    const cp1x = cx + Math.cos(cp1Angle) * cp1Radius;
    const cp1y = cy + Math.sin(cp1Angle) * (cp1Radius * 1.03);
    const cp2Angle = angle - (0.52 + r2 * 0.3);
    const cp2Radius = outerRadius * (0.28 + r3 * 0.1);
    const cp2x = cx + Math.cos(cp2Angle) * cp2Radius;
    const cp2y = cy + Math.sin(cp2Angle) * (cp2Radius * 1.02);

    // Tapered filled ribbon polygon that widens on outer rim and narrows into singularity
    const perpX = -Math.sin(angle) * (3.2 + r1 * 2.5);
    const perpY = Math.cos(angle) * (3.2 + r1 * 2.5);
    const sx2 = startX + perpX;
    const sy2 = startY + perpY;

    const palette: VortexStreamSeed['palette'] =
      idx % 4 === 0 ? 'crimson' : idx % 2 === 0 ? 'cyan' : 'violet';

    return {
      id: idx,
      d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${cx} ${cy}`,
      ribbonPath: `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${cx} ${cy} C ${(cp2x + perpX * 0.25).toFixed(1)} ${(cp2y + perpY * 0.25).toFixed(1)}, ${(cp1x + perpX * 0.6).toFixed(1)} ${(cp1y + perpY * 0.6).toFixed(1)}, ${sx2.toFixed(1)} ${sy2.toFixed(1)} Z`,
      palette,
      strokeWidth: Number((1.1 + r1 * 0.85).toFixed(2)),
      opacity: Number((0.28 + r2 * 0.36).toFixed(2)),
      durationSec: Number((12 + r3 * 6).toFixed(2)),
      delaySec: Number((-(r1 * 8)).toFixed(2)),
    };
  },
);

export function getCappedDevicePixelRatio(rawDpr = 1, deviceMemoryGb?: number): number {
  if (!Number.isFinite(rawDpr) || rawDpr <= 1) return 1;
  if (typeof deviceMemoryGb === 'number' && deviceMemoryGb <= 4) return 1;
  return Math.min(1, rawDpr);
}

export function initTelegramMiniApp(tg?: TelegramWebApp): string | null {
  if (!tg) return null;
  tg.ready();
  tg.expand();
  if (tg.disableVerticalSwipes) {
    tg.disableVerticalSwipes();
  }
  tg.setHeaderColor?.('#080516');
  tg.setBackgroundColor?.('#080516');
  const user = tg.initDataUnsafe?.user;
  if (user?.username) return `@${user.username}`;
  if (user?.first_name) return user.first_name;
  return null;
}

export function getRankOrderIndex(rank: PlayerRank): number {
  return RANK_TIERS.findIndex((t) => t.rank === rank);
}

export function getRankTierInfo(rank: PlayerRank): RankTierInfo {
  return RANK_TIERS.find((t) => t.rank === rank) ?? RANK_TIERS[0]!;
}

export function getRankForRp(rp: number, ascensionCleared = false): PlayerRank {
  if (ascensionCleared && rp >= 7000) return 'ASCENDED';
  if (rp >= 5000) return 'S';
  if (rp >= 3500) return 'A';
  if (rp >= 2200) return 'B';
  if (rp >= 1200) return 'C';
  if (rp >= 500) return 'D';
  return 'E';
}

export function getNextRankThreshold(rank: PlayerRank, rp: number): {
  currentFloor: number;
  nextFloor: number;
  nextTitle: string;
  progressRatio: number;
} {
  if (rank === 'ASCENDED') {
    return {
      currentFloor: 7000,
      nextFloor: 9000,
      nextTitle: 'Pantheon Absolute',
      progressRatio: Math.max(0.12, Math.min(1, (rp - 7000) / 2000)),
    };
  }
  const idx = getRankOrderIndex(rank);
  const current = RANK_TIERS[idx]!;
  const next = RANK_TIERS[Math.min(RANK_TIERS.length - 1, idx + 1)]!;
  const span = Math.max(1, next.minRp - current.minRp);
  const ratio = Math.max(0.04, Math.min(1, (rp - current.minRp) / span));
  return {
    currentFloor: current.minRp,
    nextFloor: next.minRp,
    nextTitle: next.title,
    progressRatio: ratio,
  };
}

export function calculateRpChange(opts: {
  won: boolean;
  isDraw?: boolean;
  playerRank: PlayerRank;
  opponentRank: PlayerRank;
  winStreak: number;
  is2v2?: boolean;
}): {
  rpDelta: number;
  baseDelta: number;
  upsetBonus: boolean;
  streakBonus: number;
  teamBonus: number;
} {
  if (opts.isDraw) {
    return { rpDelta: 0, baseDelta: 0, upsetBonus: false, streakBonus: 0, teamBonus: 0 };
  }

  const pIdx = getRankOrderIndex(opts.playerRank);
  const oIdx = getRankOrderIndex(opts.opponentRank);

  if (opts.won) {
    const upsetBonus = oIdx > pIdx;
    const baseDelta = upsetBonus ? 35 : 20;
    const streakBonus = Math.min(15, Math.max(0, opts.winStreak) * 5);
    const teamBonus = opts.is2v2 ? 10 : 0;
    return {
      rpDelta: baseDelta + streakBonus + teamBonus,
      baseDelta,
      upsetBonus,
      streakBonus,
      teamBonus,
    };
  }

  // Loss: -15 base, -20 vs lower rank, -10 vs higher rank
  const lossDelta = oIdx < pIdx ? -20 : oIdx > pIdx ? -10 : -15;
  return {
    rpDelta: lossDelta,
    baseDelta: lossDelta,
    upsetBonus: false,
    streakBonus: 0,
    teamBonus: 0,
  };
}

export function getS_RankLeaderboard(player: Pick<PlayerState, 'username' | 'rank' | 'rp' | 'wins' | 'losses' | 'streak'>): LeaderboardEntry[] {
  const entries = GLOBAL_S_RANK_LADDER.map((e) => ({ ...e, isPlayer: false }));
  if (player.rp >= 5000 || player.rank === 'S' || player.rank === 'ASCENDED') {
    entries.push({
      username: player.username,
      rank: player.rank,
      rp: player.rp,
      wins: player.wins,
      losses: player.losses,
      streak: player.streak,
      isPlayer: true,
    });
  }
  return entries.sort((a, b) => b.rp - a.rp);
}

export function isPlayerAscensionEligible(
  player: Pick<
    PlayerState,
    'rank' | 'rp' | 'seasonDay' | 'seasonTotalDays' | 'ascensionStatus' | 'seasonNewGodsAscended'
  >,
): boolean {
  if (player.ascensionStatus === 'ASCENDED' || player.ascensionStatus === 'DECLINED') return false;
  if ((player.seasonNewGodsAscended ?? 0) >= SEASON_NEW_GODS_CAP) return false;
  const isSRank = player.rank === 'S' || player.rp >= 5000;
  return isSRank && player.seasonDay >= player.seasonTotalDays;
}

export function getEstimatedLadderRank(rp: number, rank: PlayerRank): string {
  if (rank === 'ASCENDED') return '#1–15 PANTHEON';
  if (rp >= 5000) {
    const pos = Math.max(1, 50 - Math.floor((rp - 5000) / 45));
    return `#${pos} S-RANK`;
  }
  const est = Math.max(51, Math.round(9800 - rp * 1.85));
  return `#${est.toLocaleString('en-US')}`;
}

export function revealHiddenRule(state: PlayerState): PlayerState {
  if (state.hiddenRuleRevealed || state.insight <= 0) {
    return state;
  }
  return {
    ...state,
    insight: state.insight - 1,
    hiddenRuleRevealed: true,
  };
}

function withUpdatedRpAndRank(
  state: PlayerState,
  nextRpRaw: number,
  ascensionCleared = state.rank === 'ASCENDED',
): PlayerState {
  const nextRp = Math.max(0, nextRpRaw);
  const nextRank = getRankForRp(nextRp, ascensionCleared);
  const prevIdx = getRankOrderIndex(state.rank);
  const nextIdx = getRankOrderIndex(nextRank);
  const peakIdx = getRankOrderIndex(state.peakRank);
  const transition: RankTransitionNotice | null =
    nextIdx > prevIdx
      ? { from: state.rank, to: nextRank, type: 'PROMOTION' }
      : nextIdx < prevIdx
        ? { from: state.rank, to: nextRank, type: 'DEMOTION' }
        : state.lastRankTransition;

  const nextPeakRp = Math.max(state.peakRp ?? state.rp, nextRp);
  const nextPeakRank = nextIdx > peakIdx ? nextRank : state.peakRank;
  const nextEligible =
    nextRank === 'S' &&
    state.seasonDay >= state.seasonTotalDays &&
    state.ascensionStatus === 'NONE'
      ? 'ELIGIBLE'
      : state.ascensionStatus;

  return {
    ...state,
    rp: nextRp,
    rank: nextRank,
    peakRp: nextPeakRp,
    peakRank: nextPeakRank,
    ladderRank: getEstimatedLadderRank(nextRp, nextRank),
    ascensionStatus: nextEligible,
    lastRankTransition: transition,
  };
}

export function advanceScenarioDay(state: PlayerState): PlayerState {
  const nextDay =
    state.scenarioDay >= state.scenarioTotalDays ? 1 : state.scenarioDay + 1;
  const nextSeasonDay = Math.min(state.seasonTotalDays, (state.seasonDay ?? 1) + 1);
  const gateEquipped = (state.equippedSkillIds ?? []).includes('gatebreaker');
  const gateTier = state.skillLevels?.['gatebreaker'] ?? 1;
  const rpBonus = 15 + (gateEquipped ? 5 + (gateTier - 1) * 2 : 0);

  const progressed = withUpdatedRpAndRank({
    ...state,
    scenarioDay: nextDay,
    seasonDay: nextSeasonDay,
    cores: state.cores + 15,
    streak: state.streak + 1,
    wins: state.wins + 1,
  }, state.rp + rpBonus);

  return progressed;
}

export function openQuickPack(state: PlayerState, cost = 40): PlayerState {
  if (state.cores < cost) return state;
  return {
    ...state,
    cores: state.cores - cost,
    insight: Math.min(state.maxInsight, state.insight + 1),
  };
}

export function lockArenaStance(state: PlayerState, stance: ArenaStance): PlayerState {
  const reward = stance === 'Defensive' ? 15 : stance === 'Balanced' ? 10 : 20;
  return {
    ...state,
    selectedStance: stance,
    cores: state.cores + reward,
    lastDuelResult: `${stance} Stance locked vs @Vex (B-Rank).`,
  };
}

export function applyColiseumOutcome(
  state: PlayerState,
  opts: {
    won: boolean;
    isDraw?: boolean;
    coresDelta: number;
    rpDelta?: number;
    opponentRank?: PlayerRank;
    mode?: ArenaMode;
    fromScenario?: boolean;
  },
): PlayerState {
  const nextDay =
    opts.won && opts.fromScenario
      ? state.scenarioDay >= state.scenarioTotalDays
        ? 1
        : state.scenarioDay + 1
      : state.scenarioDay;
  const nextSeasonDay = Math.min(state.seasonTotalDays, (state.seasonDay ?? 1) + 1);
  const rpCalc =
    typeof opts.rpDelta === 'number'
      ? { rpDelta: opts.rpDelta }
      : calculateRpChange({
          won: opts.won,
          isDraw: opts.isDraw,
          playerRank: state.rank,
          opponentRank: opts.opponentRank ?? 'B',
          winStreak: state.streak,
          is2v2: opts.mode === '2v2',
        });

  const rpDelta = rpCalc.rpDelta;
  const modeLabel = opts.mode === '2v2' ? '2v2 Twin Vessel' : '@Vex';
  const rpText = `${rpDelta >= 0 ? '+' : ''}${rpDelta} RP`;

  const updated = withUpdatedRpAndRank(
    {
      ...state,
      cores: Math.max(0, state.cores + opts.coresDelta),
      wins: opts.isDraw ? state.wins : opts.won ? state.wins + 1 : state.wins,
      losses: opts.isDraw ? state.losses : opts.won ? state.losses : state.losses + 1,
      streak: opts.isDraw ? state.streak : opts.won ? state.streak + 1 : 0,
      scenarioDay: nextDay,
      seasonDay: nextSeasonDay,
      lastDuelResult: opts.isDraw
        ? `Draw vs ${modeLabel} · 0 RP`
        : opts.won
          ? `Victory vs ${modeLabel}! +${opts.coresDelta} Cores · ${rpText}`
          : `Defeated by ${modeLabel} · ${rpText}`,
    },
    state.rp + rpDelta,
  );

  return updated;
}

export function acceptAscension(state: PlayerState): PlayerState {
  return {
    ...state,
    ascensionStatus: 'IN_TRIAL',
  };
}

export function declineAscension(state: PlayerState): PlayerState {
  return {
    ...state,
    ascensionStatus: 'DECLINED',
    lastDuelResult: 'Declined Ascension · Remained S-Rank Monarch.',
  };
}

export function completeFinalTrial(state: PlayerState, won: boolean): PlayerState {
  if (!won) {
    return {
      ...state,
      ascensionStatus: 'ELIGIBLE',
      losses: state.losses + 1,
      streak: 0,
      lastDuelResult: 'Final Ascension Trial failed — regroup before re-entering.',
    };
  }
  const ascendedRp = Math.max(7000, state.rp + 250);
  const nextGodsCount = Math.min(SEASON_NEW_GODS_CAP, (state.seasonNewGodsAscended ?? 0) + 1);
  return withUpdatedRpAndRank(
    {
      ...state,
      wins: state.wins + 1,
      streak: state.streak + 1,
      cores: state.cores + 250,
      ascensionStatus: 'ASCENDED',
      seasonNewGodsAscended: nextGodsCount,
      godTier: 'Watchers',
      lastDuelResult: 'ASCENDED! Cosmic Monarch Crown bound in the Pantheon.',
    },
    ascendedRp,
    true,
  );
}

export function startNewSeason(state: PlayerState): PlayerState {
  const nextSeason = (state.seasonNumber ?? 1) + 1;
  if (state.rank === 'ASCENDED') {
    return {
      ...state,
      seasonNumber: nextSeason,
      seasonDay: 1,
      seasonNewGodsAscended: 0,
      streak: 0,
      lastDuelResult: `Season ${nextSeason} dawned · Pantheon seat preserved.`,
    };
  }
  // Soft-reset mortal RP toward seasonal reset floor while preserving Peak Rank & W/L legacy
  const softResetRp = Math.max(0, Math.round(state.rp * 0.6));
  return withUpdatedRpAndRank(
    {
      ...state,
      seasonNumber: nextSeason,
      seasonDay: 1,
      seasonNewGodsAscended: 0,
      streak: 0,
      ascensionStatus: 'NONE',
      lastDuelResult: `Season ${nextSeason} opened (${softResetRp} RP soft-reset).`,
    },
    softResetRp,
    false,
  );
}

export function dismissRankTransition(state: PlayerState): PlayerState {
  if (!state.lastRankTransition) return state;
  return { ...state, lastRankTransition: null };
}

function syncDeckEquippedFlags(
  deck: ShadowCard[],
  slots: (string | null)[],
): ShadowCard[] {
  const equippedSet = new Set(slots.filter((id): id is string => id !== null));
  return deck.map((c) => ({ ...c, equipped: equippedSet.has(c.id) }));
}

export function getNormalizedDeckSlots(state: PlayerState): (string | null)[] {
  const deckIds = new Set(state.deck.map((c) => c.id));
  const raw = Array.from({ length: MAX_DECK_SLOTS }, (_, i) => {
    const id = state.deckSlots?.[i] ?? null;
    return id && deckIds.has(id) ? id : null;
  });
  return raw;
}

export function getShadowSlotOccupied(state: PlayerState, candidateCardId: string): boolean {
  const candidate = state.deck.find((c) => c.id === candidateCardId);
  if (!candidate) return false;
  const slots = getNormalizedDeckSlots(state);
  if (candidate.rarity === 'SHADOW') {
    const existingShadowInDeck = state.deck.find(
      (c) => c.id !== candidate.id && c.rarity === 'SHADOW' && slots.includes(c.id),
    );
    if (existingShadowInDeck) return true;
  }
  return slots.every((id) => id !== null);
}

export function extractAndEquipShadow(
  state: PlayerState,
  extracted: ShadowCard,
): PlayerState {
  const withoutDup = state.deck.filter((c) => c.id !== extracted.id);
  const currentSlots = getNormalizedDeckSlots(state).map((id) =>
    id === extracted.id ? null : id,
  );

  const existingShadowIdx = currentSlots.findIndex((id) => {
    if (!id) return false;
    const card = withoutDup.find((c) => c.id === id);
    return card?.rarity === 'SHADOW';
  });

  const targetSlot =
    existingShadowIdx >= 0
      ? existingShadowIdx
      : currentSlots.findIndex((id) => id === null) >= 0
        ? currentSlots.findIndex((id) => id === null)
        : 0;

  const nextSlots = [...currentSlots];
  nextSlots[targetSlot] = extracted.id;
  const nextDeck = syncDeckEquippedFlags(
    [{ ...extracted, equipped: true }, ...withoutDup],
    nextSlots,
  );

  return {
    ...state,
    deck: nextDeck,
    deckSlots: nextSlots,
  };
}

export function toggleDeckCardSlot(
  state: PlayerState,
  cardId: string,
  preferredSlotIdx?: number,
): {
  nextState: PlayerState;
  action: 'equipped' | 'unequipped' | 'replaced' | 'blocked';
  slotIndex: number;
  message: string;
} {
  const card = state.deck.find((c) => c.id === cardId);
  if (!card) {
    return { nextState: state, action: 'blocked', slotIndex: -1, message: 'Card not found.' };
  }

  const slots = getNormalizedDeckSlots(state);
  const currentSlotIdx = slots.indexOf(cardId);

  if (currentSlotIdx >= 0) {
    const filledCount = slots.filter((s) => s !== null).length;
    if (filledCount <= 1) {
      return {
        nextState: state,
        action: 'blocked',
        slotIndex: currentSlotIdx,
        message: 'At least 1 vessel must remain equipped.',
      };
    }
    const nextSlots = [...slots];
    nextSlots[currentSlotIdx] = null;
    return {
      nextState: {
        ...state,
        deckSlots: nextSlots,
        deck: syncDeckEquippedFlags(state.deck, nextSlots),
      },
      action: 'unequipped',
      slotIndex: currentSlotIdx,
      message: `Unequipped ${card.name}`,
    };
  }

  if (card.rarity === 'SHADOW') {
    const occupiedShadowIdx = slots.findIndex((id) => {
      if (!id) return false;
      const c = state.deck.find((d) => d.id === id);
      return c?.rarity === 'SHADOW';
    });
    if (occupiedShadowIdx >= 0) {
      const nextSlots = [...slots];
      nextSlots[occupiedShadowIdx] = cardId;
      return {
        nextState: {
          ...state,
          deckSlots: nextSlots,
          deck: syncDeckEquippedFlags(state.deck, nextSlots),
        },
        action: 'replaced',
        slotIndex: occupiedShadowIdx,
        message: `Shadow Slot replaced with ${card.name}`,
      };
    }
  }

  if (
    typeof preferredSlotIdx === 'number' &&
    preferredSlotIdx >= 0 &&
    preferredSlotIdx < MAX_DECK_SLOTS &&
    slots[preferredSlotIdx] === null
  ) {
    const nextSlots = [...slots];
    nextSlots[preferredSlotIdx] = cardId;
    return {
      nextState: {
        ...state,
        deckSlots: nextSlots,
        deck: syncDeckEquippedFlags(state.deck, nextSlots),
      },
      action: 'equipped',
      slotIndex: preferredSlotIdx,
      message: `Equipped ${card.name} in Slot ${preferredSlotIdx + 1}`,
    };
  }

  const firstEmptyIdx = slots.findIndex((id) => id === null);
  if (firstEmptyIdx >= 0) {
    const nextSlots = [...slots];
    nextSlots[firstEmptyIdx] = cardId;
    return {
      nextState: {
        ...state,
        deckSlots: nextSlots,
        deck: syncDeckEquippedFlags(state.deck, nextSlots),
      },
      action: 'equipped',
      slotIndex: firstEmptyIdx,
      message: `Equipped ${card.name} in Slot ${firstEmptyIdx + 1}`,
    };
  }

  const replaceIdx =
    typeof preferredSlotIdx === 'number' &&
    preferredSlotIdx >= 0 &&
    preferredSlotIdx < MAX_DECK_SLOTS
      ? preferredSlotIdx
      : 0;
  const nextSlots = [...slots];
  nextSlots[replaceIdx] = cardId;
  return {
    nextState: {
      ...state,
      deckSlots: nextSlots,
      deck: syncDeckEquippedFlags(state.deck, nextSlots),
    },
    action: 'replaced',
    slotIndex: replaceIdx,
    message: `Replaced Slot ${replaceIdx + 1} with ${card.name}`,
  };
}

export function toggleDeckCard(state: PlayerState, cardId: string): PlayerState {
  return toggleDeckCardSlot(state, cardId).nextState;
}

export function sacrificeDeckCard(
  state: PlayerState,
  cardId: string,
): { nextState: PlayerState; sacrificed: ShadowCard | null; coresGained: number } {
  if (state.deck.length <= 1) {
    return { nextState: state, sacrificed: null, coresGained: 0 };
  }
  const target = state.deck.find((c) => c.id === cardId);
  if (!target) {
    return { nextState: state, sacrificed: null, coresGained: 0 };
  }
  const coresGained = target.rarity === 'SHADOW' ? 35 : 25;
  const remaining = state.deck.filter((c) => c.id !== cardId);
  const clearedSlots: (string | null)[] = getNormalizedDeckSlots(state).map((id) =>
    id === cardId ? null : id,
  );
  const nextSlots: (string | null)[] =
    clearedSlots.every((id) => id === null) && remaining[0]
      ? [remaining[0].id, ...clearedSlots.slice(1)]
      : clearedSlots;
  const normalized = syncDeckEquippedFlags(remaining, nextSlots);

  return {
    nextState: {
      ...state,
      cores: state.cores + coresGained,
      deck: normalized,
      deckSlots: nextSlots,
    },
    sacrificed: target,
    coresGained,
  };
}

export const MAX_CARD_UPGRADE_LEVEL = 5;

export const BURN_RARITY_GAIN_PCT: Record<CardRarity, number> = {
  COMMON: 0.01,
  RARE: 0.02,
  MYTHIC: 0.035,
  EPIC: 0.035,
  SHADOW: 0.025,
  LEGENDARY: 0.05,
};

export function getCardBaseStats(card: ShadowCard): {
  baseAtk: number;
  baseDef: number;
  baseHp: number;
} {
  return {
    baseAtk: card.baseAtk ?? card.atk,
    baseDef: card.baseDef ?? card.def,
    baseHp: card.baseHp ?? getCardDisplayHp(card),
  };
}

export function getCardStatCaps(card: ShadowCard): {
  capAtk: number;
  capDef: number;
  capHp: number;
} {
  const { baseAtk, baseDef, baseHp } = getCardBaseStats(card);
  return {
    capAtk: Math.floor(baseAtk * 1.25),
    capDef: Math.floor(baseDef * 1.25),
    capHp: Math.floor(baseHp * 1.25),
  };
}

export function canBurnCardToUpgrade(
  target: ShadowCard,
  fodder: ShadowCard,
  deckLength: number,
): { allowed: boolean; reason?: string } {
  if (deckLength <= 1) {
    return { allowed: false, reason: 'Cannot burn your last remaining card.' };
  }
  if (target.id === fodder.id) {
    return { allowed: false, reason: 'Cannot burn a card into itself.' };
  }
  if (target.rarity === 'SHADOW') {
    return { allowed: false, reason: 'Shadow cards are FROZEN -20% and cannot be upgraded.' };
  }
  if ((target.upgradeLevel ?? 0) >= MAX_CARD_UPGRADE_LEVEL) {
    return { allowed: false, reason: `Max upgrade level (${MAX_CARD_UPGRADE_LEVEL}/${MAX_CARD_UPGRADE_LEVEL}) reached.` };
  }
  if (
    target.rarity === 'LEGENDARY' &&
    fodder.rarity !== 'LEGENDARY' &&
    fodder.rarity !== 'MYTHIC' &&
    fodder.rarity !== 'EPIC'
  ) {
    return { allowed: false, reason: 'Legendary cards require Legendary or Mythic fodder.' };
  }
  const { capAtk, capDef, capHp } = getCardStatCaps(target);
  const curHp = getCardDisplayHp(target);
  if (target.atk >= capAtk && target.def >= capDef && curHp >= capHp) {
    return { allowed: false, reason: 'All stats are already at the +25% upgrade cap.' };
  }
  return { allowed: true };
}

export interface BurnUpgradePreview {
  allowed: boolean;
  reason?: string;
  gainAtk: number;
  gainDef: number;
  gainHp: number;
  nextAtk: number;
  nextDef: number;
  nextHp: number;
  nextLevel: number;
}

export function previewCardBurnUpgrade(
  target: ShadowCard,
  fodder: ShadowCard,
  deckLength = 2,
): BurnUpgradePreview {
  const curHp = getCardDisplayHp(target);
  const curLevel = target.upgradeLevel ?? 0;
  const check = canBurnCardToUpgrade(target, fodder, deckLength);
  if (!check.allowed) {
    return {
      allowed: false,
      reason: check.reason,
      gainAtk: 0,
      gainDef: 0,
      gainHp: 0,
      nextAtk: target.atk,
      nextDef: target.def,
      nextHp: curHp,
      nextLevel: curLevel,
    };
  }

  const { baseAtk, baseDef, baseHp } = getCardBaseStats(target);
  const { capAtk, capDef, capHp } = getCardStatCaps(target);
  const rate = BURN_RARITY_GAIN_PCT[fodder.rarity] ?? 0.01;
  const baseTotal = baseAtk + baseDef + baseHp;
  const totalGain = baseTotal * rate;
  const role = getCardRole(target.special);

  const weights =
    role === 'STRIKE'
      ? { atk: 0.6, def: 0.2, hp: 0.2, primary: 'atk' as const }
      : role === 'GUARD'
        ? { atk: 0.2, def: 0.6, hp: 0.2, primary: 'def' as const }
        : { atk: 0.25, def: 0.25, hp: 0.5, primary: 'hp' as const };

  let rawAtkGain = Math.floor(totalGain * weights.atk);
  let rawDefGain = Math.floor(totalGain * weights.def);
  let rawHpGain = Math.floor(totalGain * weights.hp);

  // Enforce minimum +1 to the primary stat per burn
  if (weights.primary === 'atk' && rawAtkGain < 1) rawAtkGain = 1;
  if (weights.primary === 'def' && rawDefGain < 1) rawDefGain = 1;
  if (weights.primary === 'hp' && rawHpGain < 1) rawHpGain = 1;

  let nextAtk = Math.min(capAtk, target.atk + rawAtkGain);
  let nextDef = Math.min(capDef, target.def + rawDefGain);
  let nextHp = Math.min(capHp, curHp + rawHpGain);

  // If primary stat hit its +25% cap earlier, spill +1 to remaining uncapped stats so every burn visibly increases something
  if (nextAtk === target.atk && nextDef === target.def && nextHp === curHp) {
    const order: ('hp' | 'atk' | 'def')[] =
      role === 'STRIKE'
        ? ['hp', 'def', 'atk']
        : role === 'GUARD'
          ? ['hp', 'atk', 'def']
          : ['atk', 'def', 'hp'];
    for (const stat of order) {
      if (stat === 'atk' && nextAtk < capAtk) {
        nextAtk += 1;
        break;
      }
      if (stat === 'def' && nextDef < capDef) {
        nextDef += 1;
        break;
      }
      if (stat === 'hp' && nextHp < capHp) {
        nextHp += 1;
        break;
      }
    }
  }

  return {
    allowed: true,
    gainAtk: nextAtk - target.atk,
    gainDef: nextDef - target.def,
    gainHp: nextHp - curHp,
    nextAtk,
    nextDef,
    nextHp,
    nextLevel: Math.min(MAX_CARD_UPGRADE_LEVEL, curLevel + 1),
  };
}

export function burnCardToUpgrade(
  state: PlayerState,
  targetCardId: string,
  fodderCardId: string,
): {
  nextState: PlayerState;
  burnedCard: ShadowCard | null;
  updatedCard: ShadowCard | null;
  gainAtk: number;
  gainDef: number;
  gainHp: number;
  error?: string;
} {
  const target = state.deck.find((c) => c.id === targetCardId);
  const fodder = state.deck.find((c) => c.id === fodderCardId);
  if (!target || !fodder) {
    return {
      nextState: state,
      burnedCard: null,
      updatedCard: null,
      gainAtk: 0,
      gainDef: 0,
      gainHp: 0,
      error: 'Selected cards not found in collection.',
    };
  }

  const preview = previewCardBurnUpgrade(target, fodder, state.deck.length);
  if (!preview.allowed) {
    return {
      nextState: state,
      burnedCard: null,
      updatedCard: null,
      gainAtk: 0,
      gainDef: 0,
      gainHp: 0,
      error: preview.reason ?? 'Upgrade blocked.',
    };
  }

  const { baseAtk, baseDef, baseHp } = getCardBaseStats(target);
  const updatedCard: ShadowCard = {
    ...target,
    baseAtk,
    baseDef,
    baseHp,
    atk: preview.nextAtk,
    def: preview.nextDef,
    hp: preview.nextHp,
    upgradeLevel: preview.nextLevel,
  };

  const remainingDeck = state.deck
    .filter((c) => c.id !== fodder.id)
    .map((c) => (c.id === target.id ? updatedCard : c));

  const clearedSlots: (string | null)[] = getNormalizedDeckSlots(state).map((id) =>
    id === fodder.id ? null : id,
  );
  const nextSlots: (string | null)[] =
    clearedSlots.every((id) => id === null) && remainingDeck[0]
      ? [remainingDeck[0].id, ...clearedSlots.slice(1)]
      : clearedSlots;
  const normalizedDeck = syncDeckEquippedFlags(remainingDeck, nextSlots);

  return {
    nextState: {
      ...state,
      deck: normalizedDeck,
      deckSlots: nextSlots,
    },
    burnedCard: fodder,
    updatedCard: normalizedDeck.find((c) => c.id === updatedCard.id) ?? updatedCard,
    gainAtk: preview.gainAtk,
    gainDef: preview.gainDef,
    gainHp: preview.gainHp,
  };
}

export function unlockOrEquipFoil(
  state: PlayerState,
  foilId: CardFoilId,
): { nextState: PlayerState; unlockedNow: boolean; error?: string } {
  const catalogEntry = CARD_FOIL_CATALOG.find((f) => f.id === foilId);
  if (!catalogEntry) {
    return { nextState: state, unlockedNow: false, error: 'Unknown foil.' };
  }
  const unlockedList = state.unlockedFoils ?? ['none'];
  if (unlockedList.includes(foilId)) {
    return {
      nextState: { ...state, equippedFoil: foilId },
      unlockedNow: false,
    };
  }
  if (state.cores < catalogEntry.cost) {
    return {
      nextState: state,
      unlockedNow: false,
      error: `Need ${catalogEntry.cost} Cores to unlock ${catalogEntry.label}.`,
    };
  }
  return {
    nextState: {
      ...state,
      cores: state.cores - catalogEntry.cost,
      unlockedFoils: [...unlockedList, foilId],
      equippedFoil: foilId,
    },
    unlockedNow: true,
  };
}

export const PACK_CARD_POOL: Omit<ShadowCard, 'equipped'>[] = [
  {
    id: 'c4',
    name: 'Steel Fang Wolf',
    rarity: 'COMMON',
    cost: 1,
    power: 'ATK 7',
    atk: 4,
    def: 2,
    hp: 10,
    special: 'Pierce',
  },
  {
    id: 'pack-common-sentinel',
    name: 'Ironclad Sentry',
    rarity: 'COMMON',
    cost: 1,
    power: 'DEF 6',
    atk: 2,
    def: 4,
    hp: 11,
    special: 'Shield',
  },
  {
    id: 'pack-rare-lancer',
    name: 'Stormblade Lancer',
    rarity: 'RARE',
    cost: 2,
    power: 'ATK 12',
    atk: 5,
    def: 3,
    hp: 12,
    special: 'Pierce',
  },
  {
    id: 'pack-rare-oracle',
    name: 'Azure Ward Aegis',
    rarity: 'RARE',
    cost: 2,
    power: 'CTRL',
    atk: 3,
    def: 5,
    hp: 13,
    special: 'Shield',
  },
  {
    id: 'pack-mythic-blade',
    name: 'Arcane Phantom Blade',
    rarity: 'MYTHIC',
    cost: 3,
    power: 'ATK 17',
    atk: 6,
    def: 4,
    hp: 14,
    special: 'Double Attack',
    mythicPenalty: 'Recoil -1 Core',
  },
  {
    id: 'pack-mythic-syphon',
    name: 'Astral Crown Reaver',
    rarity: 'MYTHIC',
    cost: 3,
    power: 'DRAIN',
    atk: 5,
    def: 4,
    hp: 13,
    special: 'Drain',
    mythicPenalty: 'Expose -1 DEF',
  },
  {
    id: 'pack-shadow-tank',
    name: 'Shadow Tank, Iron Wall',
    rarity: 'SHADOW',
    cost: 4,
    power: 'DEF 18',
    atk: 5,
    def: 6,
    hp: 16,
    special: 'Shield',
    penaltyTag: 'FROZEN -20%',
    artSourceName: 'Tank, Iron Wall',
  },
  {
    id: 'pack-legendary-monarch',
    name: 'Sovereign of Ash',
    rarity: 'LEGENDARY',
    cost: 4,
    power: 'ATK 20',
    atk: 7,
    def: 5,
    hp: 15,
    special: 'Double Attack',
  },
];

export interface PackDropResult {
  card: ShadowCard;
  isDuplicate: boolean;
  duplicateCores: number;
}

export interface OpenedPackResult {
  cards: [PackDropResult, PackDropResult];
  totalDuplicateCores: number;
  unlockedFoil: CardFoilOption | null;
  packCost: number;
}

function getDuplicateBaseCores(rarity: CardRarity): number {
  switch (rarity) {
    case 'COMMON':
      return 15;
    case 'RARE':
      return 20;
    case 'MYTHIC':
    case 'EPIC':
      return 25;
    case 'SHADOW':
    case 'LEGENDARY':
      return 30;
  }
}

function pickCardFromPoolByRarity(rarity: CardRarity, pickSeed: number): Omit<ShadowCard, 'equipped'> {
  const candidates = PACK_CARD_POOL.filter((c) => c.rarity === rarity);
  if (candidates.length === 0) return PACK_CARD_POOL[0]!;
  return candidates[Math.abs(pickSeed) % candidates.length]!;
}

export function unsealObsidianPack(
  state: PlayerState,
  opts?: { cost?: number; seed?: number },
): { nextState: PlayerState; opened: OpenedPackResult | null; error?: string } {
  const cost = opts?.cost ?? 40;
  if (state.cores < cost) {
    return { nextState: state, opened: null, error: `Need ${cost} Cores to unseal pack.` };
  }

  const packIdx = state.packOpenCount ?? 0;
  const hasSeed = typeof opts?.seed === 'number';

  let rawDrops: [Omit<ShadowCard, 'equipped'>, Omit<ShadowCard, 'equipped'>];

  if (!hasSeed && packIdx === 0) {
    // First Pack Showcase: Radiant Mythic + Special Shadow
    rawDrops = [
      PACK_CARD_POOL.find((c) => c.id === 'pack-mythic-blade')!,
      PACK_CARD_POOL.find((c) => c.id === 'pack-shadow-tank')!,
    ];
  } else if (!hasSeed && packIdx === 1) {
    // Second Pack Showcase: Electric Rare + Common Duplicate conversion
    rawDrops = [
      PACK_CARD_POOL.find((c) => c.id === 'pack-rare-lancer')!,
      PACK_CARD_POOL.find((c) => c.id === 'c4')!,
    ];
  } else {
    const baseSeed = hasSeed ? Math.abs(Math.floor(opts!.seed!)) : packIdx * 37 + state.deck.length * 13;
    const rollRarity = (offset: number): CardRarity => {
      const n = Math.abs(Math.floor(seededUnit(baseSeed + offset) * 100));
      if (n < 38) return 'COMMON';
      if (n < 68) return 'RARE';
      if (n < 87) return 'MYTHIC';
      if (n < 96) return 'SHADOW';
      return 'LEGENDARY';
    };
    const first = pickCardFromPoolByRarity(rollRarity(1), baseSeed + 3);
    let second = pickCardFromPoolByRarity(rollRarity(2), baseSeed + 11);
    if (second.id === first.id) {
      const fallbackIdx = (PACK_CARD_POOL.findIndex((c) => c.id === first.id) + 1) % PACK_CARD_POOL.length;
      second = PACK_CARD_POOL[fallbackIdx]!;
    }
    rawDrops = [first, second];
  }

  const equippedSkills = state.equippedSkillIds ?? [];
  const collectorEquipped = equippedSkills.includes('collectors-focus');
  const collectorLv = state.skillLevels?.['collectors-focus'] ?? 1;
  const dupMultiplier = collectorEquipped ? 1 + (25 + (collectorLv - 1) * 10) / 100 : 1;

  let workingDeck = [...state.deck];
  let totalDuplicateCores = 0;

  const dropResults: PackDropResult[] = rawDrops.map((template, idx) => {
    const existing = workingDeck.find(
      (c) => c.id === template.id || c.name.toLowerCase() === template.name.toLowerCase(),
    );
    if (existing) {
      const baseDup = getDuplicateBaseCores(template.rarity);
      const dupCores = Math.round(baseDup * dupMultiplier);
      totalDuplicateCores += dupCores;
      return {
        card: { ...existing },
        isDuplicate: true,
        duplicateCores: dupCores,
      };
    }
    const newCard: ShadowCard = {
      ...template,
      id: `${template.id}-${packIdx + 1}-${idx + 1}`,
      equipped: false,
    };
    workingDeck = [...workingDeck, newCard];
    return {
      card: newCard,
      isDuplicate: false,
      duplicateCores: 0,
    };
  });

  // Unlock a locked premium Holo Foil on Pack #0 or rare trigger
  const currentUnlocked = state.unlockedFoils ?? ['none'];
  const lockedPremium = CARD_FOIL_CATALOG.filter(
    (f) => f.premium && !currentUnlocked.includes(f.id),
  );
  let unlockedFoil: CardFoilOption | null = null;
  if (lockedPremium.length > 0 && (!hasSeed ? packIdx === 0 || packIdx % 3 === 2 : (opts!.seed! % 4) === 0)) {
    unlockedFoil = lockedPremium[0]!;
  }

  const nextUnlockedFoils = unlockedFoil
    ? [...currentUnlocked, unlockedFoil.id]
    : currentUnlocked;

  const nextState: PlayerState = {
    ...state,
    cores: state.cores - cost + totalDuplicateCores,
    insight: Math.min(state.maxInsight, state.insight + 1),
    deck: workingDeck,
    unlockedFoils: nextUnlockedFoils,
    packOpenCount: packIdx + 1,
  };

  return {
    nextState,
    opened: {
      cards: [dropResults[0]!, dropResults[1]!],
      totalDuplicateCores,
      unlockedFoil,
      packCost: cost,
    },
  };
}

export function getSkillUpgradeCost(skillId: string, level: number): number {
  const def = PASSIVE_SKILLS_CATALOG.find((s) => s.id === skillId);
  const base = def?.baseCost ?? 30;
  return base + Math.max(0, level - 1) * 20;
}

export function equipPassiveSkill(
  state: PlayerState,
  skillId: string,
  replaceSlotIdx?: number,
): {
  nextState: PlayerState;
  action: 'equipped' | 'swapped' | 'already_equipped' | 'slots_full' | 'invalid';
  slotIndex: number;
  message: string;
} {
  const def = PASSIVE_SKILLS_CATALOG.find((s) => s.id === skillId);
  if (!def) {
    return { nextState: state, action: 'invalid', slotIndex: -1, message: 'Skill not found.' };
  }
  const current = [...(state.equippedSkillIds ?? [])].slice(0, MAX_MAIN_SKILL_SLOTS);
  const existingIdx = current.indexOf(skillId);
  if (existingIdx >= 0) {
    return {
      nextState: state,
      action: 'already_equipped',
      slotIndex: existingIdx,
      message: `${def.name} active in Main Slot ${existingIdx + 1}`,
    };
  }
  if (current.length < MAX_MAIN_SKILL_SLOTS) {
    const nextEquipped = [...current, skillId];
    return {
      nextState: { ...state, equippedSkillIds: nextEquipped },
      action: 'equipped',
      slotIndex: nextEquipped.length - 1,
      message: `Equipped ${def.name} in Main Slot ${nextEquipped.length}`,
    };
  }
  if (
    typeof replaceSlotIdx === 'number' &&
    replaceSlotIdx >= 0 &&
    replaceSlotIdx < MAX_MAIN_SKILL_SLOTS
  ) {
    const nextEquipped = [...current];
    nextEquipped[replaceSlotIdx] = skillId;
    return {
      nextState: { ...state, equippedSkillIds: nextEquipped },
      action: 'swapped',
      slotIndex: replaceSlotIdx,
      message: `Swapped Main Slot ${replaceSlotIdx + 1} to ${def.name}`,
    };
  }
  return {
    nextState: state,
    action: 'slots_full',
    slotIndex: -1,
    message: 'Main slots full (2/2). Choose a slot to swap.',
  };
}

export function unequipPassiveSkill(
  state: PlayerState,
  skillId: string,
): { nextState: PlayerState; removed: boolean; message: string } {
  const current = state.equippedSkillIds ?? [];
  if (!current.includes(skillId)) {
    return { nextState: state, removed: false, message: 'Skill not equipped.' };
  }
  const def = PASSIVE_SKILLS_CATALOG.find((s) => s.id === skillId);
  return {
    nextState: {
      ...state,
      equippedSkillIds: current.filter((id) => id !== skillId),
    },
    removed: true,
    message: `Removed ${def?.name ?? skillId} from Main Loadout`,
  };
}

export function upgradePassiveSkill(
  state: PlayerState,
  skillId: string,
): { nextState: PlayerState; upgraded: boolean; newLevel: number; cost: number; error?: string } {
  const def = PASSIVE_SKILLS_CATALOG.find((s) => s.id === skillId);
  if (!def) {
    return { nextState: state, upgraded: false, newLevel: 1, cost: 0, error: 'Skill not found.' };
  }
  const currentLevel = state.skillLevels?.[skillId] ?? 1;
  if (currentLevel >= def.maxLevel) {
    return {
      nextState: state,
      upgraded: false,
      newLevel: currentLevel,
      cost: 0,
      error: `${def.name} is already Max Level.`,
    };
  }
  const cost = getSkillUpgradeCost(skillId, currentLevel);
  if (state.cores < cost) {
    return {
      nextState: state,
      upgraded: false,
      newLevel: currentLevel,
      cost,
      error: `Need ${cost} Cores to upgrade ${def.name}.`,
    };
  }
  const nextLevel = currentLevel + 1;
  return {
    nextState: {
      ...state,
      cores: state.cores - cost,
      skillLevels: {
        ...(state.skillLevels ?? {}),
        [skillId]: nextLevel,
      },
    },
    upgraded: true,
    newLevel: nextLevel,
    cost,
  };
}

export function getActiveDockTab(win: ActiveWindow): NavTab {
  if (!win) return 'base';
  if (win.type === 'arena' || win.type === 'coliseum' || win.type === 'trial') return 'arena';
  if (win.type === 'deck') return 'deck';
  if (win.type === 'status' || win.type === 'ladder') return 'profile';
  return 'base';
}
