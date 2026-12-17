import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  INITIAL_DECK,
  INITIAL_PLAYER_STATE,
  SEASON_LENGTH_DAYS,
  getCardDisplayHp,
  getCardRole,
  getEstimatedLadderRank,
  getS_RankLeaderboard,
  isPlayerAscensionEligible,
  type ArenaMode,
  type CardFoilId,
  type DivinePantheonRank,
  type LeaderboardEntry,
  type PlayerState,
  type ShadowCard,
} from '../src/gameState.ts';
import type { ColiseumDuelState } from '../src/arenaEngine.ts';
import type {
  AntiCheatLogRecord,
  CardInventoryRecord,
  LedgerEntryRecord,
  PlayerRecordForScan,
} from './anticheat.ts';

export interface PlayerRecord extends PlayerRecordForScan {
  username: string;
  rank: PlayerState['rank'];
  peak_rank: PlayerState['rank'];
  peak_rp: number;
  streak: number;
  max_insight: number;
  season_id: number;
  season_day: number;
  season_total_days: number;
  season_new_gods_ascended: number;
  ascension_status: PlayerState['ascensionStatus'];
  ascension_eligible: boolean;
  divine_rank: DivinePantheonRank | null;
  last_rank_transition: PlayerState['lastRankTransition'];
  atk: number;
  def: number;
  watchers: number;
  scenario_day: number;
  scenario_total_days: number;
  scenario_title: string;
  hidden_rule_revealed: boolean;
  hidden_rule_text: string;
  selected_stance: PlayerState['selectedStance'];
  last_duel_result: string | null;
  scanlines_enabled: boolean;
  particles_enabled: boolean;
  deck_slots: (string | null)[];
  unlocked_foils: CardFoilId[];
  equipped_foil: CardFoilId;
  equipped_skill_ids: string[];
  skill_levels: Record<string, number>;
  updated_at: string;
}

export interface ShadowCardRecord {
  id: string;
  player_id: string;
  original_card_id: string;
  monochrome_copy_data: ShadowCard;
  frozen_stats: { atk: number; def: number; hp: number };
  extracted_at: string;
}

export interface BattleRecord {
  battle_id: string;
  mode: ArenaMode;
  seed: string;
  nonce: string;
  player_ids: string[];
  from_scenario: boolean;
  is_final_trial: boolean;
  deploy_state: Record<string, unknown> | null;
  resolved_state: ColiseumDuelState | null;
  duel_state: ColiseumDuelState;
  outcome_hash: string | null;
  used_outcome_hashes: string[];
  status: 'PRE_MATCH' | 'PLANNING' | 'FINISHED' | 'CANCELLED';
  created_at: string;
  updated_at: string;
}

export interface GraveyardRecord {
  id: string;
  player_id: string;
  card_id: string;
  card_name: string;
  rarity: ShadowCard['rarity'];
  role: string;
  cause_of_death: string;
  destroyed_at: string;
  battle_id: string;
}

export interface LeaderboardSeasonRecord {
  season_id: number;
  player_id: string;
  username: string;
  rp: number;
  rank: PlayerState['rank'];
  wins: number;
  losses: number;
  streak: number;
  position: number;
  ascension_eligible: boolean;
  updated_at: string;
}

export interface PackOpeningRecord {
  id: string;
  player_id: string;
  pack_id: string;
  seed: number;
  cards_dropped: { cardId: string; name: string; rarity: string; isDuplicate: boolean }[];
  duplicate_cores: number;
  holo_unlock: CardFoilId | null;
  timestamp: string;
}

export interface Lobby2v2Record {
  lobby_id: string;
  host_player_id: string;
  partner_player_id: string | null;
  partner_name: string;
  mode: '2v2';
  status: 'WAITING' | 'READY' | 'IN_BATTLE';
  battle_id: string | null;
  leader_side: 'PLAYER' | 'PARTNER' | null;
  coin_result: 'HEADS' | 'TAILS' | null;
  created_at: string;
}

export interface DatabaseState {
  players: Record<string, PlayerRecord>; // keyed by player_id
  telegramIndex: Record<string, string>; // telegram_id -> player_id (unique 1:1 constraint)
  cards_inventory: Record<string, CardInventoryRecord[]>; // keyed by player_id
  shadow_cards: Record<string, ShadowCardRecord[]>; // keyed by player_id; unique(player_id, original_card_id)
  battles: Record<string, BattleRecord>; // keyed by battle_id
  ledger: LedgerEntryRecord[]; // append-only
  graveyard: GraveyardRecord[];
  leaderboard_season: Record<string, LeaderboardSeasonRecord>; // keyed by `${season_id}:${player_id}`
  anticheat_logs: AntiCheatLogRecord[];
  packs_openings: PackOpeningRecord[];
  lobbies_2v2: Record<string, Lobby2v2Record>;
}

function createEmptyDb(): DatabaseState {
  return {
    players: {},
    telegramIndex: {},
    cards_inventory: {},
    shadow_cards: {},
    battles: {},
    ledger: [],
    graveyard: [],
    leaderboard_season: {},
    anticheat_logs: [],
    packs_openings: [],
    lobbies_2v2: {},
  };
}

export function cardRoleToInventoryClass(card: Pick<ShadowCard, 'special'>): 'WARRIOR' | 'SENTINEL' | 'MAGE' {
  const role = getCardRole(card.special);
  if (role === 'STRIKE') return 'WARRIOR';
  if (role === 'GUARD') return 'SENTINEL';
  return 'MAGE';
}

export function shadowCardToInventoryRecord(playerId: string, card: ShadowCard): CardInventoryRecord {
  const hp = getCardDisplayHp(card);
  return {
    player_id: playerId,
    card_id: card.id,
    name: card.name,
    rarity: card.rarity,
    class: cardRoleToInventoryClass(card),
    stats: {
      atk: card.atk,
      def: card.def,
      hp,
      baseAtk: card.baseAtk ?? card.atk,
      baseDef: card.baseDef ?? card.def,
      baseHp: card.baseHp ?? hp,
    },
    mastery: 0,
    level: card.upgradeLevel ?? 0,
    burned_from: [],
    equipped: card.equipped,
    special: card.special,
    mythic_penalty: card.mythicPenalty,
    penalty_tag: card.penaltyTag,
    art_source_name: card.artSourceName,
  };
}

export function inventoryRecordToShadowCard(rec: CardInventoryRecord): ShadowCard {
  return {
    id: rec.card_id,
    name: rec.name,
    rarity: rec.rarity,
    cost: rec.rarity === 'SHADOW' ? 4 : rec.rarity === 'LEGENDARY' ? 4 : rec.rarity === 'MYTHIC' ? 3 : 2,
    power: `ATK ${rec.stats.atk}`,
    atk: rec.stats.atk,
    def: rec.stats.def,
    hp: rec.stats.hp,
    baseAtk: rec.stats.baseAtk,
    baseDef: rec.stats.baseDef,
    baseHp: rec.stats.baseHp,
    special: rec.special,
    penaltyTag: rec.penalty_tag,
    mythicPenalty: rec.mythic_penalty,
    upgradeLevel: rec.level,
    artSourceName: rec.art_source_name,
    equipped: rec.equipped,
  };
}

export class ServerStore {
  private db: DatabaseState = createEmptyDb();
  private loaded = false;
  private mutex: Promise<void> = Promise.resolve();
  private readonly filePath: string | null;

  constructor(filePath: string | null = path.resolve(process.cwd(), '.data', 'ascended-db.json')) {
    this.filePath = filePath;
  }

  private async ensureLoaded(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    if (!this.filePath) return;
    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<DatabaseState>;
      this.db = {
        ...createEmptyDb(),
        ...parsed,
      };
    } catch {
      await this.flushToDisk();
    }
  }

  private async flushToDisk(): Promise<void> {
    if (!this.filePath) return;
    const dir = path.dirname(this.filePath);
    await fs.mkdir(dir, { recursive: true });
    const tmpPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(this.db), 'utf8');
    await fs.rename(tmpPath, this.filePath);
  }

  /**
   * Serialized atomic transaction wrapper (prevents concurrent race conditions / double spend).
   */
  async runTransaction<T>(fn: (db: DatabaseState) => T | Promise<T>): Promise<T> {
    let release!: () => void;
    const prev = this.mutex;
    this.mutex = new Promise<void>((resolve) => {
      release = resolve;
    });
    await prev;
    try {
      await this.ensureLoaded();
      const snapshot = structuredClone(this.db);
      try {
        const result = await fn(this.db);
        await this.flushToDisk();
        return result;
      } catch (err) {
        // Roll back in-memory state if transaction threw
        this.db = snapshot;
        throw err;
      }
    } finally {
      release();
    }
  }

  async readOnly<T>(fn: (db: DatabaseState) => T | Promise<T>): Promise<T> {
    await this.mutex;
    await this.ensureLoaded();
    return fn(this.db);
  }
}

export function appendLedgerEntry(
  db: DatabaseState,
  params: {
    player_id: string;
    delta_type: 'CORES' | 'RP' | 'INSIGHT';
    delta_amount: number;
    balance_after: number;
    reason: string;
    battle_id?: string;
    nowIso?: string;
  },
): LedgerEntryRecord {
  const entry: LedgerEntryRecord = {
    id: `led-${crypto.randomBytes(8).toString('hex')}`,
    player_id: params.player_id,
    delta_type: params.delta_type,
    delta_amount: params.delta_amount,
    balance_after: params.balance_after,
    reason: params.reason,
    battle_id: params.battle_id,
    timestamp: params.nowIso ?? new Date().toISOString(),
  };
  db.ledger.push(entry);
  return entry;
}

export function upsertPlayerLeaderboardEntry(db: DatabaseState, player: PlayerRecord): void {
  const key = `${player.season_id}:${player.player_id}`;
  const eligible = isPlayerAscensionEligible({
    rank: player.rank,
    rp: player.rp,
    seasonDay: player.season_day,
    seasonTotalDays: player.season_total_days,
    ascensionStatus: player.ascension_status,
    seasonNewGodsAscended: player.season_new_gods_ascended,
  });
  player.ascension_eligible = eligible;

  db.leaderboard_season[key] = {
    season_id: player.season_id,
    player_id: player.player_id,
    username: player.username,
    rp: player.rp,
    rank: player.rank,
    wins: player.wins,
    losses: player.losses,
    streak: player.streak,
    position: 0,
    ascension_eligible: eligible,
    updated_at: new Date().toISOString(),
  };
}

export function createInitialPlayerInDb(
  db: DatabaseState,
  params: {
    telegramId: string;
    username: string;
    ip: string;
    deviceFingerprint: string;
    accountAgeDaysEstimate: number;
  },
): PlayerRecord {
  const existingPlayerId = db.telegramIndex[params.telegramId];
  if (existingPlayerId && db.players[existingPlayerId]) {
    const existing = db.players[existingPlayerId]!;
    if (params.username && params.username !== existing.username && params.telegramId !== 'preview-user') {
      existing.username = params.username;
      existing.updated_at = new Date().toISOString();
    }
    return existing;
  }

  const nowIso = new Date().toISOString();
  const playerId = `plr-${crypto.createHash('sha256').update(params.telegramId).digest('hex').slice(0, 16)}`;

  const player: PlayerRecord = {
    player_id: playerId,
    telegram_id: params.telegramId,
    username: params.username || INITIAL_PLAYER_STATE.username,
    rp: INITIAL_PLAYER_STATE.rp,
    rank: INITIAL_PLAYER_STATE.rank,
    peak_rank: INITIAL_PLAYER_STATE.peakRank,
    peak_rp: INITIAL_PLAYER_STATE.peakRp,
    wins: INITIAL_PLAYER_STATE.wins,
    losses: INITIAL_PLAYER_STATE.losses,
    streak: INITIAL_PLAYER_STATE.streak,
    cores: INITIAL_PLAYER_STATE.cores,
    insight: INITIAL_PLAYER_STATE.insight,
    max_insight: INITIAL_PLAYER_STATE.maxInsight,
    season_id: INITIAL_PLAYER_STATE.seasonNumber,
    season_day: INITIAL_PLAYER_STATE.seasonDay,
    season_total_days: SEASON_LENGTH_DAYS,
    season_new_gods_ascended: INITIAL_PLAYER_STATE.seasonNewGodsAscended,
    ascension_status: INITIAL_PLAYER_STATE.ascensionStatus,
    ascension_eligible: false,
    divine_rank: INITIAL_PLAYER_STATE.godTier,
    last_rank_transition: null,
    atk: INITIAL_PLAYER_STATE.atk,
    def: INITIAL_PLAYER_STATE.def,
    watchers: INITIAL_PLAYER_STATE.watchers,
    scenario_day: INITIAL_PLAYER_STATE.scenarioDay,
    scenario_total_days: INITIAL_PLAYER_STATE.scenarioTotalDays,
    scenario_title: INITIAL_PLAYER_STATE.scenarioTitle,
    hidden_rule_revealed: INITIAL_PLAYER_STATE.hiddenRuleRevealed,
    hidden_rule_text: INITIAL_PLAYER_STATE.hiddenRuleText,
    selected_stance: INITIAL_PLAYER_STATE.selectedStance,
    last_duel_result: null,
    scanlines_enabled: true,
    particles_enabled: true,
    deck_slots: [...INITIAL_PLAYER_STATE.deckSlots],
    unlocked_foils: [...INITIAL_PLAYER_STATE.unlockedFoils],
    equipped_foil: INITIAL_PLAYER_STATE.equippedFoil,
    equipped_skill_ids: [...INITIAL_PLAYER_STATE.equippedSkillIds],
    skill_levels: { ...INITIAL_PLAYER_STATE.skillLevels },
    pack_open_count: INITIAL_PLAYER_STATE.packOpenCount,
    registration_ip: params.ip,
    device_fingerprint: params.deviceFingerprint,
    telegram_account_age_days: params.accountAgeDaysEstimate,
    flagged_review: false,
    flag_reason: null,
    created_at: nowIso,
    updated_at: nowIso,
  };

  db.telegramIndex[params.telegramId] = playerId;
  db.players[playerId] = player;

  // Populate normalized cards_inventory + shadow_cards (unique per original_card_id)
  const invRecords: CardInventoryRecord[] = [];
  const shadowRecords: ShadowCardRecord[] = [];

  for (const card of INITIAL_DECK) {
    if (card.rarity === 'SHADOW') {
      const originalId = card.sourceCardId ?? card.id;
      shadowRecords.push({
        id: `shd-${playerId}-${originalId}`,
        player_id: playerId,
        original_card_id: originalId,
        monochrome_copy_data: { ...card, sourceCardId: originalId },
        frozen_stats: {
          atk: card.atk,
          def: card.def,
          hp: getCardDisplayHp(card),
        },
        extracted_at: nowIso,
      });
    } else {
      invRecords.push(shadowCardToInventoryRecord(playerId, card));
    }
  }

  db.cards_inventory[playerId] = invRecords;
  db.shadow_cards[playerId] = shadowRecords;

  // Seed initial append-only ledger entries matching initial balances so ledger drift check is exact from birth
  appendLedgerEntry(db, {
    player_id: playerId,
    delta_type: 'CORES',
    delta_amount: player.cores,
    balance_after: player.cores,
    reason: 'INITIAL_GRANT',
    nowIso,
  });
  appendLedgerEntry(db, {
    player_id: playerId,
    delta_type: 'RP',
    delta_amount: player.rp,
    balance_after: player.rp,
    reason: 'INITIAL_RANK_POINTS',
    nowIso,
  });
  appendLedgerEntry(db, {
    player_id: playerId,
    delta_type: 'INSIGHT',
    delta_amount: player.insight,
    balance_after: player.insight,
    reason: 'INITIAL_INSIGHT',
    nowIso,
  });

  upsertPlayerLeaderboardEntry(db, player);
  return player;
}

export function getPlayerCombinedDeck(db: DatabaseState, playerId: string): ShadowCard[] {
  const shadows = (db.shadow_cards[playerId] ?? []).map((s) => ({
    ...s.monochrome_copy_data,
  }));
  const normal = (db.cards_inventory[playerId] ?? []).map(inventoryRecordToShadowCard);
  const player = db.players[playerId];
  const equippedSet = new Set((player?.deck_slots ?? []).filter((id): id is string => id !== null));

  const combined = [...shadows, ...normal].map((c) => ({
    ...c,
    equipped: equippedSet.has(c.id),
  }));
  return combined;
}

export function syncPlayerFromClientDeckMutation(
  db: DatabaseState,
  playerId: string,
  nextState: PlayerState,
): void {
  const player = db.players[playerId];
  if (!player) return;

  const existingShadows = new Map(
    (db.shadow_cards[playerId] ?? []).map((s) => [s.monochrome_copy_data.id, s]),
  );

  const nextShadows: ShadowCardRecord[] = [];
  const nextInventory: CardInventoryRecord[] = [];

  for (const card of nextState.deck) {
    if (card.rarity === 'SHADOW') {
      const existing = existingShadows.get(card.id);
      if (existing) {
        nextShadows.push({
          ...existing,
          monochrome_copy_data: {
            ...existing.monochrome_copy_data,
            equipped: card.equipped,
          },
        });
      } else {
        const origId = card.sourceCardId ?? card.id;
        // Enforce unique(player_id, original_card_id)
        if (!nextShadows.some((s) => s.original_card_id === origId)) {
          nextShadows.push({
            id: `shd-${playerId}-${origId}`,
            player_id: playerId,
            original_card_id: origId,
            monochrome_copy_data: { ...card, sourceCardId: origId },
            frozen_stats: {
              atk: card.atk,
              def: card.def,
              hp: getCardDisplayHp(card),
            },
            extracted_at: new Date().toISOString(),
          });
        }
      }
    } else {
      const existingInv = (db.cards_inventory[playerId] ?? []).find((r) => r.card_id === card.id);
      const rec = shadowCardToInventoryRecord(playerId, card);
      if (existingInv) {
        rec.burned_from = [...existingInv.burned_from];
        rec.mastery = existingInv.mastery;
      }
      nextInventory.push(rec);
    }
  }

  db.shadow_cards[playerId] = nextShadows;
  db.cards_inventory[playerId] = nextInventory;
  player.deck_slots = [...nextState.deckSlots];
  player.updated_at = new Date().toISOString();
}

export function toClientPlayerState(db: DatabaseState, playerId: string): PlayerState {
  const p = db.players[playerId];
  if (!p) return INITIAL_PLAYER_STATE;

  const deck = getPlayerCombinedDeck(db, playerId);
  const deckIds = new Set(deck.map((c) => c.id));
  const deckSlots = Array.from({ length: 5 }, (_, i) => {
    const id = p.deck_slots[i] ?? null;
    return id && deckIds.has(id) ? id : null;
  });

  return {
    username: p.username,
    rank: p.rank,
    ladderRank: getEstimatedLadderRank(p.rp, p.rank),
    rp: p.rp,
    wins: p.wins,
    losses: p.losses,
    peakRank: p.peak_rank,
    peakRp: p.peak_rp,
    seasonNumber: p.season_id,
    seasonDay: p.season_day,
    seasonTotalDays: p.season_total_days,
    seasonNewGodsAscended: p.season_new_gods_ascended,
    ascensionStatus: p.ascension_status,
    godTier: p.divine_rank,
    lastRankTransition: p.last_rank_transition,
    atk: p.atk,
    def: p.def,
    cores: p.cores,
    insight: p.insight,
    maxInsight: p.max_insight,
    streak: p.streak,
    watchers: p.watchers,
    scenarioDay: p.scenario_day,
    scenarioTotalDays: p.scenario_total_days,
    scenarioTitle: p.scenario_title,
    hiddenRuleRevealed: p.hidden_rule_revealed,
    hiddenRuleText: p.hidden_rule_text,
    selectedStance: p.selected_stance,
    lastDuelResult: p.last_duel_result,
    scanlinesEnabled: p.scanlines_enabled,
    particlesEnabled: p.particles_enabled,
    deck,
    deckSlots,
    unlockedFoils: [...p.unlocked_foils],
    equippedFoil: p.equipped_foil,
    equippedSkillIds: [...p.equipped_skill_ids],
    skillLevels: { ...p.skill_levels },
    packOpenCount: p.pack_open_count,
  };
}

export function buildServerSRankLeaderboard(
  db: DatabaseState,
  playerId: string,
): { entries: LeaderboardEntry[]; position: number | null; seasonId: number; ascensionEligible: boolean } {
  const player = db.players[playerId];
  const clientPlayer = toClientPlayerState(db, playerId);
  const baseEntries = getS_RankLeaderboard(clientPlayer);

  // Merge other real S-Rank / Ascended players from leaderboard_season
  const realSRankEntries: LeaderboardEntry[] = Object.values(db.leaderboard_season)
    .filter(
      (entry) =>
        entry.season_id === (player?.season_id ?? 1) &&
        entry.player_id !== playerId &&
        (entry.rp >= 5000 || entry.rank === 'S' || entry.rank === 'ASCENDED'),
    )
    .map((entry) => ({
      username: entry.username,
      rank: entry.rank,
      rp: entry.rp,
      wins: entry.wins,
      losses: entry.losses,
      streak: entry.streak,
      isPlayer: false,
    }));

  const merged = [...baseEntries, ...realSRankEntries].sort((a, b) => b.rp - a.rp);
  const idx = merged.findIndex((e) => e.isPlayer);
  return {
    entries: merged,
    position: idx >= 0 ? idx + 1 : null,
    seasonId: player?.season_id ?? 1,
    ascensionEligible: player?.ascension_eligible ?? false,
  };
}
