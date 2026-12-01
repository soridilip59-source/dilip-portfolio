import crypto from 'crypto'
import { cookies } from 'next/headers'

export const SESSION_COOKIE = 'dilip_admin_session'

function getSecret() {
  const secret = process.env.AUTH_SECRET?.trim()
  if (secret) return secret

  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET environment variable must be configured in production.')
  }

  // Ephemeral per-process fallback for local development when AUTH_SECRET is unset
  if (!globalThis.__dilipDevAuthSecret) {
    globalThis.__dilipDevAuthSecret = crypto.randomBytes(32).toString('hex')
  }
  return globalThis.__dilipDevAuthSecret
}

export function signSession(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = crypto.createHmac('sha256', getSecret()).update(data).digest('base64url')
  return `${data}.${sig}`
}

export function verifySession(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null
  const parts = token.split('.')
  if (parts.length !== 2) return null

  const [data, sig] = parts
  if (!data || !sig) return null

  let expected
  try {
    expected = crypto.createHmac('sha256', getSecret()).update(data).digest('base64url')
  } catch {
    return null
  }

  const sigBuf = Buffer.from(sig, 'utf-8')
  const expectedBuf = Buffer.from(expected, 'utf-8')
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null
  }

  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8'))
    if (parsed.exp && Date.now() > parsed.exp) return null
    return parsed
  } catch {
    return null
  }
}

export async function getSessionUser() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  return verifySession(token)
}
