import { Ratelimit } from "@upstash/ratelimit";
import { getRedis } from "@/lib/redis";

/**
 * Sliding-window rate limiters backed by Upstash Redis.
 *
 * Why module-scoped `ephemeralCache`:
 * - When an IP/user is already blocked, `ephemeralCache` rejects repeat bursts
 *   in memory inside warm serverless instances without burning extra Redis calls.
 * - `timeout: 1000` makes limiters fail open if Redis is temporarily unreachable
 *   so legitimate shoppers aren't locked out by a network blip.
 */

type RateLimitBucket = "auth" | "api" | "collect";

const ephemeralCache = new Map<string, number>();

const limiters: Partial<Record<RateLimitBucket, Ratelimit>> = {};

const BUCKET_CONFIG: Record<
  RateLimitBucket,
  { requests: number; window: `${number} ${"s" | "m" | "h"}`; prefix: string }
> = {
  // Strict limit on login/signup/OTP endpoints to stop credential stuffing.
  auth: { requests: 10, window: "1 m", prefix: "comfyklothes:rl:auth" },
  // General API & checkout protection against automated scraping/abuse.
  api: { requests: 60, window: "1 m", prefix: "comfyklothes:rl:api" },
  // Higher allowance for first-party `/api/collect` tracking beacons.
  collect: { requests: 120, window: "1 m", prefix: "comfyklothes:rl:collect" },
};

function getLimiter(bucket: RateLimitBucket): Ratelimit | null {
  if (limiters[bucket]) return limiters[bucket];

  const redis = getRedis();
  if (!redis) return null;

  const cfg = BUCKET_CONFIG[bucket];
  const instance = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(cfg.requests, cfg.window),
    prefix: cfg.prefix,
    ephemeralCache,
    timeout: 1000,
  });

  limiters[bucket] = instance;
  return instance;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number | null;
  resetAt: number | null;
  reason?: string;
}

/**
 * Checks whether `identifier` (typically client IP or authenticated user ID)
 * may proceed under the requested rate-limit bucket.
 */
export async function checkRateLimit(
  bucket: RateLimitBucket,
  identifier: string,
): Promise<RateLimitResult> {
  const limiter = getLimiter(bucket);
  if (!limiter) {
    return { allowed: true, remaining: null, resetAt: null, reason: "unconfigured" };
  }

  const { success, remaining, reset, reason } = await limiter.limit(identifier);
  return {
    allowed: success,
    remaining,
    resetAt: reset,
    reason,
  };
}
