import { computePlanChecksum, deterministicDigestHex } from './gameCore';
import type { CoinFace, ColiseumDuelState, RoleSlot, StrategyPingId } from './arenaEngine';
import type {
  ArenaMode,
  ArenaStance,
  CardFoilId,
  LeaderboardEntry,
  OpenedPackResult,
  PlayerState,
  ShadowCard,
  TelegramWebApp,
} from './gameState';

// Security: Session token lives strictly in JS memory — NEVER persisted to localStorage/sessionStorage.
let memorySessionToken: string | null = null;
let cachedDeviceFingerprint: string | null = null;

function getRawTelegramInitData(): string | null {
  if (typeof window === 'undefined') return null;
  const wa = (window as { Telegram?: { WebApp?: TelegramWebApp & { initData?: string } } }).Telegram?.WebApp;
  const raw = wa?.initData;
  return typeof raw === 'string' && raw.trim().length > 0 ? raw.trim() : null;
}

export function getDeviceFingerprint(): string {
  if (cachedDeviceFingerprint) return cachedDeviceFingerprint;
  if (typeof window === 'undefined') {
    cachedDeviceFingerprint = 'fp-server';
    return cachedDeviceFingerprint;
  }
  const nav = window.navigator;
  const scr = window.screen;
  const raw = [
    nav.userAgent || 'ua',
    nav.language || 'en',
    `${scr?.width ?? 0}x${scr?.height ?? 0}`,
    String(nav.hardwareConcurrency ?? 0),
  ].join('|');
  cachedDeviceFingerprint = `fp-${deterministicDigestHex(raw).slice(0, 16)}`;
  return cachedDeviceFingerprint;
}

export function setMemorySessionToken(token: string | null): void {
  memorySessionToken = token;
}

export function getMemorySessionToken(): string | null {
  return memorySessionToken;
}

async function apiRequest<T>(
  path: string,
  opts: {
    method?: 'GET' | 'POST';
    body?: unknown;
    skipAuth?: boolean;
  } = {},
): Promise<T> {
  const headers: Record<string, string> = {
    'X-Device-Fingerprint': getDeviceFingerprint(),
  };
  if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  const rawInitData = getRawTelegramInitData();
  if (rawInitData) {
    headers['X-Telegram-Init-Data'] = rawInitData;
  }
  if (!opts.skipAuth && memorySessionToken) {
    headers['Authorization'] = `Bearer ${memorySessionToken}`;
  }

  const res = await fetch(path, {
    method: opts.method ?? 'POST',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });

  const json = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(json?.error || `Request failed (${res.status})`);
  }
  return json;
}

export interface AuthSessionResponse {
  sessionToken: string;
  authMode: 'telegram' | 'preview';
  player: PlayerState;
  flaggedReview: boolean;
  flagReason: string | null;
}

export async function authenticateSession(previewId?: string): Promise<AuthSessionResponse> {
  const initData = getRawTelegramInitData();
  const payload = initData
    ? { initData }
    : { previewMode: true, previewId: previewId ?? 'sungjin-preview' };

  const res = await apiRequest<AuthSessionResponse>('/api/auth/telegram', {
    method: 'POST',
    body: payload,
    skipAuth: true,
  });
  setMemorySessionToken(res.sessionToken);
  return res;
}

export async function fetchPlayerMe(): Promise<{
  player: PlayerState;
  leaderboardPosition: number;
  flaggedReview: boolean;
  flagReason: string | null;
}> {
  return apiRequest('/api/player/me', { method: 'GET' });
}

export interface BattleSessionResponse {
  battleId: string;
  seed: string;
  nonce: string;
  duel: ColiseumDuelState;
  lobbyId?: string;
}

export async function startServerBattle(params: {
  mode: ArenaMode;
  fromScenario?: boolean;
  isFinalTrial?: boolean;
}): Promise<BattleSessionResponse> {
  return apiRequest('/api/battle/start', {
    method: 'POST',
    body: params,
  });
}

export async function assignServerBattleSlots(params: {
  battleId: string;
  slots: Partial<Record<RoleSlot, string | null>>;
}): Promise<{ battleId: string; duel: ColiseumDuelState }> {
  return apiRequest('/api/battle/assign', {
    method: 'POST',
    body: params,
  });
}

export interface EndBattlePhaseResponse {
  battleId: string;
  outcomeHash: string;
  clashedDuel: ColiseumDuelState;
  nextDuel: ColiseumDuelState;
  player: PlayerState;
  rewardsBlocked: boolean;
}

export async function endServerBattlePhase(params: {
  battleId: string;
  turn: number;
  slots: Partial<Record<RoleSlot, string | null>>;
  playerHp: number;
  opponentHp: number;
  seed: string;
  nonce: string;
  timeoutAutoAssign?: boolean;
}): Promise<EndBattlePhaseResponse> {
  const clientChecksum = params.timeoutAutoAssign
    ? undefined
    : computePlanChecksum({
        battleId: params.battleId,
        turn: params.turn,
        slots: params.slots,
        playerHp: params.playerHp,
        opponentHp: params.opponentHp,
        seed: params.seed,
        nonce: params.nonce,
      });

  return apiRequest('/api/battle/end-phase', {
    method: 'POST',
    body: {
      battleId: params.battleId,
      slots: params.slots,
      timeoutAutoAssign: Boolean(params.timeoutAutoAssign),
      clientChecksum,
    },
  });
}

export async function createServer2v2Lobby(params: {
  fromScenario?: boolean;
}): Promise<BattleSessionResponse> {
  return apiRequest('/api/2v2/create', {
    method: 'POST',
    body: params,
  });
}

export async function joinServer2v2Lobby(params: {
  lobbyId: string;
}): Promise<BattleSessionResponse> {
  return apiRequest('/api/2v2/join', {
    method: 'POST',
    body: params,
  });
}

export async function resolveServer2v2LeaderCoin(params: {
  battleId: string;
  method: 'COIN_FLIP' | 'AUTO_CHOOSE' | 'CLAIM_CLASH';
  call?: CoinFace;
}): Promise<{
  battleId: string;
  leaderDecision: ColiseumDuelState['leaderDecision'];
  duel: ColiseumDuelState;
}> {
  return apiRequest('/api/2v2/leader-coin', {
    method: 'POST',
    body: params,
  });
}

export async function sendServer2v2Action(params: {
  battleId: string;
  action: 'PING' | 'OFFER' | 'ACCEPT_OFFER' | 'SWAP_LEADER';
  pingId?: StrategyPingId;
  cardId?: string;
  targetRole?: RoleSlot;
}): Promise<{ battleId: string; duel: ColiseumDuelState }> {
  return apiRequest('/api/2v2/action', {
    method: 'POST',
    body: params,
  });
}

export async function openServerPack(packId = 'obsidian-rune-pack'): Promise<{
  opened: OpenedPackResult;
  player: PlayerState;
}> {
  return apiRequest('/api/packs/open', {
    method: 'POST',
    body: { packId },
  });
}

export async function burnServerCard(
  targetCardId: string,
  fodderCardId: string,
): Promise<{
  burnedCard: ShadowCard;
  updatedCard: ShadowCard;
  gainAtk: number;
  gainDef: number;
  gainHp: number;
  player: PlayerState;
}> {
  return apiRequest('/api/cards/burn', {
    method: 'POST',
    body: { targetCardId, fodderCardId },
  });
}

export async function equipOrUpgradeServerSkill(params: {
  action: 'equip' | 'unequip' | 'upgrade';
  skillId: string;
  replaceSlotIdx?: number;
}): Promise<{
  action: string;
  slotIndex?: number;
  newLevel?: number;
  cost?: number;
  message: string;
  player: PlayerState;
}> {
  return apiRequest('/api/skills/equip', {
    method: 'POST',
    body: params,
  });
}

export async function fetchServerSRankLeaderboard(): Promise<{
  seasonId: number;
  seasonDay: number;
  seasonTotalDays: number;
  seasonNewGodsAscended: number;
  entries: LeaderboardEntry[];
  position: number;
  ascensionEligible: boolean;
}> {
  return apiRequest('/api/leaderboard/s-rank', { method: 'GET' });
}

export async function updateServerDeckSlot(params: {
  action: 'toggle' | 'sacrifice';
  cardId: string;
  preferredSlotIdx?: number;
}): Promise<{
  action: string;
  slotIndex?: number;
  coresGained?: number;
  sacrificedName?: string;
  message?: string;
  player: PlayerState;
}> {
  return apiRequest('/api/player/deck-slot', {
    method: 'POST',
    body: params,
  });
}

export async function unlockOrEquipServerFoil(foilId: CardFoilId): Promise<{
  unlockedNow: boolean;
  player: PlayerState;
}> {
  return apiRequest('/api/player/foil', {
    method: 'POST',
    body: { foilId },
  });
}

export async function lockServerStance(stance: ArenaStance): Promise<{
  player: PlayerState;
}> {
  return apiRequest('/api/player/stance', {
    method: 'POST',
    body: { stance },
  });
}

export async function runServerScenarioAction(action: 'reveal' | 'advance'): Promise<{
  player: PlayerState;
}> {
  return apiRequest('/api/player/scenario', {
    method: 'POST',
    body: { action },
  });
}

export async function runServerAscensionAction(
  action: 'accept' | 'decline' | 'new-season' | 'dismiss-transition',
): Promise<{ player: PlayerState }> {
  return apiRequest('/api/player/ascension', {
    method: 'POST',
    body: { action },
  });
}

export async function updateServerSettings(params: {
  scanlinesEnabled?: boolean;
  particlesEnabled?: boolean;
}): Promise<{ player: PlayerState }> {
  return apiRequest('/api/player/settings', {
    method: 'POST',
    body: params,
  });
}
