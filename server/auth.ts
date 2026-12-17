import crypto from 'node:crypto';

export interface TelegramUserPayload {
  id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
  language_code?: string;
  is_premium?: boolean;
}

export interface ValidatedTelegramInitData {
  telegramId: string;
  username: string;
  authDateSec: number;
  queryId?: string;
  accountAgeDaysEstimate: number;
  user: TelegramUserPayload;
}

export interface SessionTokenPayload {
  sub: string; // player_id
  tgId: string; // telegram_id
  iat: number;
  exp: number;
  jti: string;
  isPreview?: boolean;
}

const MAX_INIT_DATA_BYTES = 4096;
const MAX_AUTH_AGE_SEC = 24 * 60 * 60; // 24 hours
const MAX_FUTURE_SKEW_SEC = 5 * 60;
const SESSION_TTL_SEC = 24 * 60 * 60;

// In-memory cryptographic fallback when SESSION_SECRET env var is unset
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : EPHEMERAL_SESSION_SECRET;
}

export function getTelegramBotToken(): string | null {
  const raw = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!raw || raw === 'MY_TELEGRAM_BOT_TOKEN') return null;
  return raw;
}

/**
 * Estimates relative Telegram account age bucket from numeric Telegram user ID ranges.
 * Used solely as a secondary heuristic for multi-account / anomaly scoring.
 */
export function estimateTelegramAccountAgeDays(numericTgId: number): number {
  if (!Number.isFinite(numericTgId) || numericTgId <= 0) return 0;
  if (numericTgId < 500_000_000) return 2200;
  if (numericTgId < 1_500_000_000) return 1400;
  if (numericTgId < 5_000_000_000) return 720;
  if (numericTgId < 6_800_000_000) return 320;
  if (numericTgId < 7_400_000_000) return 90;
  return 14;
}

export function validateTelegramInitData(
  rawInitData: string,
  botToken: string,
  nowMs = Date.now(),
): { ok: true; data: ValidatedTelegramInitData } | { ok: false; reason: string } {
  if (typeof rawInitData !== 'string' || rawInitData.trim().length === 0) {
    return { ok: false, reason: 'Missing Telegram initData.' };
  }
  if (Buffer.byteLength(rawInitData, 'utf8') > MAX_INIT_DATA_BYTES) {
    return { ok: false, reason: 'initData payload too large.' };
  }
  if (!botToken) {
    return { ok: false, reason: 'Telegram bot token is not configured on server.' };
  }

  let params: URLSearchParams;
  try {
    params = new URLSearchParams(rawInitData);
  } catch {
    return { ok: false, reason: 'Malformed initData query string.' };
  }

  const receivedHash = params.get('hash');
  if (!receivedHash || !/^[a-f0-9]{64}$/i.test(receivedHash)) {
    return { ok: false, reason: 'Invalid or missing initData hash.' };
  }

  const authDateRaw = params.get('auth_date');
  const authDateSec = authDateRaw ? Number(authDateRaw) : NaN;
  if (!Number.isInteger(authDateSec) || authDateSec <= 0) {
    return { ok: false, reason: 'Invalid or missing auth_date.' };
  }

  const nowSec = Math.floor(nowMs / 1000);
  if (nowSec - authDateSec > MAX_AUTH_AGE_SEC) {
    return { ok: false, reason: 'Telegram initData expired (older than 24h).' };
  }
  if (authDateSec - nowSec > MAX_FUTURE_SKEW_SEC) {
    return { ok: false, reason: 'Telegram auth_date is in the future.' };
  }

  const pairs: [string, string][] = [];
  for (const [key, value] of params.entries()) {
    if (key === 'hash') continue;
    pairs.push([key, value]);
  }
  if (pairs.length === 0) {
    return { ok: false, reason: 'Empty initData payload.' };
  }

  pairs.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const dataCheckString = pairs.map(([k, v]) => `${k}=${v}`).join('\n');

  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const expectedHashHex = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');

  const receivedBuf = Buffer.from(receivedHash.toLowerCase(), 'hex');
  const expectedBuf = Buffer.from(expectedHashHex.toLowerCase(), 'hex');
  if (
    receivedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(receivedBuf, expectedBuf)
  ) {
    return { ok: false, reason: 'Telegram initData HMAC verification failed.' };
  }

  const userRaw = params.get('user');
  if (!userRaw) {
    return { ok: false, reason: 'Missing user object in initData.' };
  }

  let parsedUser: TelegramUserPayload;
  try {
    parsedUser = JSON.parse(userRaw) as TelegramUserPayload;
  } catch {
    return { ok: false, reason: 'Malformed user JSON in initData.' };
  }

  if (
    !parsedUser ||
    typeof parsedUser.id !== 'number' ||
    !Number.isSafeInteger(parsedUser.id) ||
    parsedUser.id <= 0
  ) {
    return { ok: false, reason: 'Invalid Telegram user ID.' };
  }

  const rawHandle = parsedUser.username?.trim() || parsedUser.first_name?.trim() || `Hunter${parsedUser.id}`;
  const cleanHandle = rawHandle.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 24) || `Hunter${parsedUser.id}`;
  const username = `@${cleanHandle}`;

  return {
    ok: true,
    data: {
      telegramId: String(parsedUser.id),
      username,
      authDateSec,
      queryId: params.get('query_id') ?? undefined,
      accountAgeDaysEstimate: estimateTelegramAccountAgeDays(parsedUser.id),
      user: parsedUser,
    },
  };
}

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function fromBase64Url(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
  return Buffer.from(padded, 'base64');
}

export function issueSessionToken(params: {
  playerId: string;
  telegramId: string;
  isPreview?: boolean;
  nowMs?: number;
}): string {
  const nowSec = Math.floor((params.nowMs ?? Date.now()) / 1000);
  const payload: SessionTokenPayload = {
    sub: params.playerId,
    tgId: params.telegramId,
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SEC,
    jti: crypto.randomBytes(12).toString('hex'),
    ...(params.isPreview ? { isPreview: true } : {}),
  };
  const encodedPayload = toBase64Url(JSON.stringify(payload));
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest();
  return `${encodedPayload}.${toBase64Url(sig)}`;
}

export function verifySessionToken(
  token: string,
  nowMs = Date.now(),
): { ok: true; payload: SessionTokenPayload } | { ok: false; reason: string } {
  if (typeof token !== 'string' || !token.includes('.')) {
    return { ok: false, reason: 'Invalid session token format.' };
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return { ok: false, reason: 'Invalid session token structure.' };
  }
  const [encodedPayload, encodedSig] = parts as [string, string];
  if (!encodedPayload || !encodedSig) {
    return { ok: false, reason: 'Empty token segment.' };
  }

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest();

  let providedSig: Buffer;
  try {
    providedSig = fromBase64Url(encodedSig);
  } catch {
    return { ok: false, reason: 'Malformed signature encoding.' };
  }

  if (
    providedSig.length !== expectedSig.length ||
    !crypto.timingSafeEqual(providedSig, expectedSig)
  ) {
    return { ok: false, reason: 'Invalid session token signature.' };
  }

  let parsed: SessionTokenPayload;
  try {
    parsed = JSON.parse(fromBase64Url(encodedPayload).toString('utf8')) as SessionTokenPayload;
  } catch {
    return { ok: false, reason: 'Corrupt session payload.' };
  }

  const nowSec = Math.floor(nowMs / 1000);
  if (
    !parsed ||
    typeof parsed.sub !== 'string' ||
    typeof parsed.tgId !== 'string' ||
    typeof parsed.exp !== 'number' ||
    parsed.exp <= nowSec
  ) {
    return { ok: false, reason: 'Session token expired.' };
  }

  return { ok: true, payload: parsed };
}

/**
 * Helper to create a valid signed initData string in tests only.
 */
export function buildSignedTelegramInitDataForTest(
  fields: Record<string, string>,
  botToken: string,
): string {
  const entries = Object.entries(fields).filter(([k]) => k !== 'hash');
  entries.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const dataCheckString = entries.map(([k, v]) => `${k}=${v}`).join('\n');
  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const hash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');
  const params = new URLSearchParams();
  for (const [k, v] of entries) {
    params.set(k, v);
  }
  params.set('hash', hash);
  return params.toString();
}
