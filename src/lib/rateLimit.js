const stores = globalThis.__rateLimitStores ?? (globalThis.__rateLimitStores = new Map())

export function getClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim() || 'unknown'
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown'
}

/**
 * Simple in-memory fixed-window rate limiter.
 * Returns { allowed: boolean, retryAfterSeconds: number }.
 */
export function checkRateLimit(request, namespace, { maxRequests = 10, windowMs = 15 * 60 * 1000 } = {}) {
  const ip = getClientIp(request)
  const key = `${namespace}:${ip}`
  const now = Date.now()

  if (stores.size > 5000) {
    for (const [k, entry] of stores.entries()) {
      if (entry.resetAt <= now) stores.delete(k)
    }
  }

  const existing = stores.get(key)
  if (!existing || existing.resetAt <= now) {
    stores.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, retryAfterSeconds: 0 }
  }

  if (existing.count >= maxRequests) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
    return { allowed: false, retryAfterSeconds }
  }

  existing.count += 1
  return { allowed: true, retryAfterSeconds: 0 }
}
