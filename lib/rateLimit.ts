/**
 * Minimal in-memory sliding-window rate limiter.
 *
 * Best-effort only: on serverless hosting (Vercel) every warm instance keeps its own
 * memory, so the real ceiling is `limit` per IP *per instance*. That is enough to stop
 * casual spam from burning the email-gateway quota. For a hard guarantee, back this with
 * a shared store (Upstash Redis / Vercel KV) behind the same interface.
 */

interface Bucket {
  hits: number[]
}

const buckets = new Map<string, Bucket>()
const MAX_TRACKED_KEYS = 1000

export interface RateLimitResult {
  allowed: boolean
  /** Seconds until the oldest hit leaves the window (only meaningful when blocked). */
  retryAfterSeconds: number
}

export function checkRateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number }
): RateLimitResult {
  const now = Date.now()
  const cutoff = now - windowMs

  // Keep memory bounded: drop expired buckets once the map grows.
  if (buckets.size >= MAX_TRACKED_KEYS) {
    for (const [k, b] of buckets) {
      if (b.hits.every((t) => t <= cutoff)) buckets.delete(k)
    }
    // Still full of live buckets: evict the oldest entry rather than grow forever.
    if (buckets.size >= MAX_TRACKED_KEYS) {
      const oldest = buckets.keys().next().value
      if (oldest !== undefined) buckets.delete(oldest)
    }
  }

  const bucket = buckets.get(key) ?? { hits: [] }
  bucket.hits = bucket.hits.filter((t) => t > cutoff)

  if (bucket.hits.length >= limit) {
    buckets.set(key, bucket)
    const retryAfterMs = bucket.hits[0] + windowMs - now
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)) }
  }

  bucket.hits.push(now)
  buckets.set(key, bucket)
  return { allowed: true, retryAfterSeconds: 0 }
}

/** Client IP as seen behind Vercel / a reverse proxy. Falls back to a shared bucket. */
export function getClientIp(req: Request): string {
  const real = req.headers.get('x-real-ip')?.trim()
  if (real) return real
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  if (forwarded) return forwarded
  return 'unknown'
}

/** Test helper: clear all tracked state. */
export function resetRateLimit(): void {
  buckets.clear()
}
