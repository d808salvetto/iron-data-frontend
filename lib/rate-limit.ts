const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX = 30
const RATE_LIMIT_MAX_KEYS = 10_000

const hits = new Map<string, number[]>()

export function isRateLimited(key: string): boolean {
  const now = Date.now()
  const arr = (hits.get(key) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS)

  if (hits.size >= RATE_LIMIT_MAX_KEYS && !hits.has(key)) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) hits.delete(k)
      if (hits.size < RATE_LIMIT_MAX_KEYS) break
    }
  }

  arr.push(now)
  hits.set(key, arr)
  return arr.length > RATE_LIMIT_MAX
}

export function clientKeyFromRequest(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return req.headers.get('x-real-ip') ?? 'unknown'
}
