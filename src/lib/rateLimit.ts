/**
 * Simple in-memory rate limiter for API routes.
 *
 * Uses a token-bucket approach stored in a module-level Map.
 * This is per-process (fine for single-instance; in multi-instance use
 * Redis or Upstash Rate Limit instead).
 *
 * Usage:
 *   const limiter = new RateLimit({ windowMs: 60_000, max: 10 });
 *   const result = limiter.check(identifier);
 *   if (!result.ok) return NextResponse.json({ message: 'Too many requests' }, { status: 429 });
 */

interface RateLimitOptions {
  /** Window size in milliseconds */
  windowMs: number;
  /** Max requests per window */
  max: number;
}

interface Entry {
  count: number;
  resetAt: number;
}

export class RateLimit {
  private store = new Map<string, Entry>();
  private windowMs: number;
  private max: number;

  constructor(options: RateLimitOptions) {
    this.windowMs = options.windowMs;
    this.max = options.max;
  }

  check(identifier: string): { ok: boolean; remaining: number; resetAt: number } {
    const now = Date.now();
    const entry = this.store.get(identifier);

    if (!entry || now >= entry.resetAt) {
      // Start a new window
      const resetAt = now + this.windowMs;
      this.store.set(identifier, { count: 1, resetAt });
      return { ok: true, remaining: this.max - 1, resetAt };
    }

    if (entry.count >= this.max) {
      return { ok: false, remaining: 0, resetAt: entry.resetAt };
    }

    entry.count++;
    return { ok: true, remaining: this.max - entry.count, resetAt: entry.resetAt };
  }

  /** Periodically clean up expired entries to prevent memory leaks */
  prune() {
    const now = Date.now();
    for (const [key, entry] of this.store) {
      if (now >= entry.resetAt) {
        this.store.delete(key);
      }
    }
  }
}

// Shared limiters for the booking flow
export const bookingLimiter = new RateLimit({ windowMs: 60_000, max: 5 });   // 5 bookings/min per IP
export const slotLimiter = new RateLimit({ windowMs: 10_000, max: 20 });     // 20 slot requests/10s per IP
export const authLimiter = new RateLimit({ windowMs: 60_000, max: 10 });     // 10 login attempts/min per IP

// Prune every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    bookingLimiter.prune();
    slotLimiter.prune();
    authLimiter.prune();
  }, 5 * 60 * 1000);
}
