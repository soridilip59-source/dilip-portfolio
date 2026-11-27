import crypto from 'crypto'
import { cookies } from 'next/headers'

export const SESSION_COOKIE = 'dilip_admin_session'

function getSecret() {
  return process.env.AUTH_SECRET || 'dilip-portfolio-local-secret-change-in-prod'
}

export function signSession(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = crypto.createHmac('sha256', getSecret()).update(data).digest('base64url')
  return `${data}.${sig}`
}

export function verifySession(token) {
  if (!token || !token.includes('.')) return null
  const [data, sig] = token.split('.')
  const expected = crypto.createHmac('sha256', getSecret()).update(data).digest('base64url')
  if (sig !== expected) return null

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
