import crypto from 'node:crypto';
import { MAX_CARD_UPGRADE_LEVEL, getCardBaseStats, getCardStatCaps, type ShadowCard } from '../src/gameState.ts';

export type AntiCheatSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface AntiCheatLogRecord {
  id: string;
  player_id: string;
  telegram_id: string;
  ip: string;
  device_fingerprint: string;
  event_type: string;
  severity: AntiCheatSeverity;
  details: string;
  timestamp: string;
}

export interface LedgerEntryRecord {
  id: string;
  player_id: string;
  delta_type: 'CORES' | 'RP' | 'INSIGHT';
  delta_amount: number;
  balance_after: number;
  reason: string;
  battle_id?: string;
  timestamp: string;
}

export interface PlayerRecordForScan {
  player_id: string;
  telegram_id: string;
  rp: number;
  cores: number;
  insight: number;
  wins: number;
  losses: number;
  pack_open_count: number;
  telegram_account_age_days: number;
  registration_ip: string;
  device_fingerprint: string;
  flagged_review: boolean;
  flag_reason: string | null;
  created_at: string;
}

export interface CardInventoryRecord {
  player_id: string;
  card_id: string;
  name: string;
  rarity: ShadowCard['rarity'];
  class: 'WARRIOR' | 'SENTINEL' | 'MAGE';
  stats: {
    atk: number;
    def: number;
    hp: number;
    baseAtk: number;
    baseDef: number;
    baseHp: number;
  };
  mastery: number;
  level: number;
  burned_from: string[];
  equipped: boolean;
  special: ShadowCard['special'];
  mythic_penalty?: string;
  penalty_tag?: string;
  art_source_name?: string;
}

export function createAntiCheatLog(params: {
  player_id: string;
  telegram_id: string;
  ip: string;
  device_fingerprint: string;
  event_type: string;
  severity: AntiCheatSeverity;
  details: string;
  nowIso?: string;
}): AntiCheatLogRecord {
  return {
    id: `ac-${crypto.randomBytes(8).toString('hex')}`,
    player_id: params.player_id,
    telegram_id: params.telegram_id,
    ip: params.ip,
    device_fingerprint: params.device_fingerprint,
    event_type: params.event_type,
    severity: params.severity,
    details: params.details.slice(0, 400),
    timestamp: params.nowIso ?? new Date().toISOString(),
  };
}

export function detectSharedIpCohort(params: {
  players: PlayerRecordForScan[];
  ip: string;
  nowMs?: number;
}): { exceeded: boolean; cohortIds: string[] } {
  const nowMs = params.nowMs ?? Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const recentSameIp = params.players.filter((p) => {
    if (p.registration_ip !== params.ip) return false;
    const createdMs = Date.parse(p.created_at);
    return Number.isFinite(createdMs) && nowMs - createdMs <= dayMs;
  });
  return {
    exceeded: recentSameIp.length > 3,
    cohortIds: recentSameIp.map((p) => p.player_id),
  };
}

export function checkLedgerDrift(
  player: Pick<PlayerRecordForScan, 'player_id' | 'cores' | 'rp' | 'insight'>,
  ledgerEntries: LedgerEntryRecord[],
): { hasDrift: boolean; coreDrift: number; rpDrift: number } {
  const playerEntries = ledgerEntries.filter((e) => e.player_id === player.player_id);
  const sumCores = playerEntries
    .filter((e) => e.delta_type === 'CORES')
    .reduce((acc, e) => acc + e.delta_amount, 0);
  const sumRp = playerEntries
    .filter((e) => e.delta_type === 'RP')
    .reduce((acc, e) => acc + e.delta_amount, 0);

  const coreDrift = player.cores - sumCores;
  const rpDrift = player.rp - Math.max(0, sumRp);
  return {
    hasDrift: coreDrift !== 0 || rpDrift !== 0,
    coreDrift,
    rpDrift,
  };
}

export function detectImpossibleCards(cards: CardInventoryRecord[]): string[] {
  const issues: string[] = [];
  for (const card of cards) {
    if (card.level < 0 || card.level > MAX_CARD_UPGRADE_LEVEL) {
      issues.push(`Card ${card.card_id} has invalid upgrade level ${card.level}`);
    }
    if (card.rarity === 'SHADOW' && card.level > 0) {
      issues.push(`Shadow card ${card.card_id} cannot have upgrade level > 0`);
    }
    const synthetic: ShadowCard = {
      id: card.card_id,
      name: card.name,
      rarity: card.rarity,
      cost: 1,
      power: '',
      atk: card.stats.atk,
      def: card.stats.def,
      hp: card.stats.hp,
      baseAtk: card.stats.baseAtk,
      baseDef: card.stats.baseDef,
      baseHp: card.stats.baseHp,
      special: card.special,
      equipped: card.equipped,
    };
    const base = getCardBaseStats(synthetic);
    const caps = getCardStatCaps(synthetic);
    if (
      card.stats.atk < base.baseAtk ||
      card.stats.def < base.baseDef ||
      card.stats.hp < base.baseHp ||
      card.stats.atk > caps.capAtk ||
      card.stats.def > caps.capDef ||
      card.stats.hp > caps.capHp
    ) {
      issues.push(`Card ${card.card_id} stats exceed +25% cap or below base`);
    }
  }
  return issues;
}

export function runAnomalyScan(params: {
  player: PlayerRecordForScan;
  cards: CardInventoryRecord[];
  ledger: LedgerEntryRecord[];
  recentRpDelta?: number;
  ip: string;
}): AntiCheatLogRecord[] {
  const logs: AntiCheatLogRecord[] = [];
  const { player, cards, ledger, recentRpDelta, ip } = params;

  const drift = checkLedgerDrift(player, ledger);
  if (drift.hasDrift) {
    logs.push(
      createAntiCheatLog({
        player_id: player.player_id,
        telegram_id: player.telegram_id,
        ip,
        device_fingerprint: player.device_fingerprint,
        event_type: 'LEDGER_DRIFT',
        severity: 'CRITICAL',
        details: `Balance mismatch vs append-only ledger (coreDrift=${drift.coreDrift}, rpDrift=${drift.rpDrift})`,
      }),
    );
  }

  if (typeof recentRpDelta === 'number' && Math.abs(recentRpDelta) > 120) {
    logs.push(
      createAntiCheatLog({
        player_id: player.player_id,
        telegram_id: player.telegram_id,
        ip,
        device_fingerprint: player.device_fingerprint,
        event_type: 'SUDDEN_RP_JUMP',
        severity: 'HIGH',
        details: `Single-event RP jump ${recentRpDelta} exceeded bounds`,
      }),
    );
  }

  const totalMatches = player.wins + player.losses;
  if (
    player.telegram_account_age_days <= 14 &&
    (player.cores > 2500 || (player.rp > 2000 && totalMatches < 10))
  ) {
    logs.push(
      createAntiCheatLog({
        player_id: player.player_id,
        telegram_id: player.telegram_id,
        ip,
        device_fingerprint: player.device_fingerprint,
        event_type: 'ANOMALOUS_PROGRESSION_VS_AGE',
        severity: 'HIGH',
        details: `High balance/RP (cores=${player.cores}, rp=${player.rp}) on new account (${player.telegram_account_age_days}d, matches=${totalMatches})`,
      }),
    );
  }

  const cardIssues = detectImpossibleCards(cards);
  for (const issue of cardIssues) {
    logs.push(
      createAntiCheatLog({
        player_id: player.player_id,
        telegram_id: player.telegram_id,
        ip,
        device_fingerprint: player.device_fingerprint,
        event_type: 'IMPOSSIBLE_CARD_INVENTORY',
        severity: 'CRITICAL',
        details: issue,
      }),
    );
  }

  return logs;
}
