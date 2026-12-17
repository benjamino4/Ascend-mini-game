export interface RateLimitRule {
  windowMs: number;
  maxRequests: number;
}

export const RATE_LIMIT_RULES: Record<string, RateLimitRule> = {
  auth: { windowMs: 60_000, maxRequests: 25 },
  'battle-start': { windowMs: 60_000, maxRequests: 20 },
  'battle-assign': { windowMs: 60_000, maxRequests: 60 },
  'battle-end': { windowMs: 60_000, maxRequests: 45 },
  '2v2': { windowMs: 60_000, maxRequests: 30 },
  'pack-open': { windowMs: 60_000, maxRequests: 20 },
  'card-burn': { windowMs: 60_000, maxRequests: 25 },
  'skills-equip': { windowMs: 60_000, maxRequests: 30 },
  default: { windowMs: 60_000, maxRequests: 90 },
};

interface BucketEntry {
  timestamps: number[];
}

export class SlidingWindowRateLimiter {
  private buckets = new Map<string, BucketEntry>();
  private opsSincePrune = 0;

  checkAndConsume(
    group: string,
    key: string,
    nowMs = Date.now(),
  ): { allowed: boolean; retryAfterSec: number; remaining: number } {
    const rule = RATE_LIMIT_RULES[group] ?? RATE_LIMIT_RULES.default!;
    const bucketKey = `${group}:${key}`;
    const cutoff = nowMs - rule.windowMs;
    const entry = this.buckets.get(bucketKey) ?? { timestamps: [] };
    entry.timestamps = entry.timestamps.filter((t) => t > cutoff);

    if (entry.timestamps.length >= rule.maxRequests) {
      const oldest = entry.timestamps[0] ?? nowMs;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + rule.windowMs - nowMs) / 1000));
      this.buckets.set(bucketKey, entry);
      return { allowed: false, retryAfterSec, remaining: 0 };
    }

    entry.timestamps.push(nowMs);
    this.buckets.set(bucketKey, entry);

    this.opsSincePrune += 1;
    if (this.opsSincePrune >= 200) {
      this.opsSincePrune = 0;
      this.prune(nowMs);
    }

    return {
      allowed: true,
      retryAfterSec: 0,
      remaining: Math.max(0, rule.maxRequests - entry.timestamps.length),
    };
  }

  private prune(nowMs: number): void {
    const maxWindow = 60_000;
    for (const [k, entry] of this.buckets.entries()) {
      entry.timestamps = entry.timestamps.filter((t) => t > nowMs - maxWindow);
      if (entry.timestamps.length === 0) {
        this.buckets.delete(k);
      }
    }
  }
}
