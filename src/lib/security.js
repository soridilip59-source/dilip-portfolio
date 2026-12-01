import crypto from 'crypto'

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:'])

/**
 * Validates a URL string for safe rendering and storage.
 * Returns normalized string (empty if blank) or null if invalid/unsafe.
 */
export function sanitizeUrl(value, { allowRelative = false } = {}) {
  if (value === undefined || value === null) return ''
  const trimmed = String(value).trim()
  if (!trimmed) return ''

  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed
  }

  try {
    const parsed = new URL(trimmed)
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      return null
    }
    return trimmed
  } catch {
    return null
  }
}

export function timingSafeStringEqual(a, b) {
  const aBuf = Buffer.from(String(a), 'utf-8')
  const bBuf = Buffer.from(String(b), 'utf-8')
  if (aBuf.length !== bBuf.length) {
    const dummy = Buffer.alloc(aBuf.length)
    crypto.timingSafeEqual(aBuf, dummy)
    return false
  }
  return crypto.timingSafeEqual(aBuf, bBuf)
}
