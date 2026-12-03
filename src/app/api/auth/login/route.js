import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/mongodb'
import Admin from '@/models/Admin'
import { SESSION_COOKIE, signSession } from '@/lib/auth'
import { checkRateLimit } from '@/lib/rateLimit'
import { timingSafeStringEqual } from '@/lib/security'
import { NextResponse } from 'next/server'

export async function POST(request) {
  const { allowed, retryAfterSeconds } = checkRateLimit(request, 'login', {
    maxRequests: 10,
    windowMs: 15 * 60 * 1000,
  })
  if (!allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Try again in ${retryAfterSeconds}s.` },
      { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
    )
  }

  try {
    const { email, password } = await request.json()

    if (!email?.trim() || typeof password !== 'string' || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      )
    }

    const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
    const configuredPassword = process.env.ADMIN_PASSWORD
    const inputEmail = email.trim().toLowerCase()

    const db = await connectDB()
    let adminUser = null

    if (db) {
      let existing = await Admin.findOne({ email: inputEmail })
      const totalAdmins = await Admin.countDocuments()

      // Seed initial admin in MongoDB on first run only when env credentials are explicitly set
      if (totalAdmins === 0) {
        if (!configuredEmail || !configuredPassword) {
          return NextResponse.json(
            { error: 'Admin credentials are not configured on the server.' },
            { status: 503 }
          )
        }
        if (inputEmail === configuredEmail) {
          const passwordHash = await bcrypt.hash(configuredPassword, 12)
          existing = await Admin.create({
            email: configuredEmail,
            passwordHash,
            name: 'Dilip Kumar Sori',
          })
        }
      }

      if (!existing) {
        return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
      }

      const valid = await bcrypt.compare(password, existing.passwordHash)
      if (!valid) {
        return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
      }

      adminUser = { email: existing.email, name: existing.name }
    } else {
      // Fallback when MONGODB_URI is not configured: require explicit env credentials
      if (!configuredEmail || !configuredPassword) {
        return NextResponse.json(
          { error: 'Admin credentials are not configured on the server.' },
          { status: 503 }
        )
      }

      const emailMatch = timingSafeStringEqual(inputEmail, configuredEmail)
      const passMatch = timingSafeStringEqual(password, configuredPassword)
      if (!emailMatch || !passMatch) {
        return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
      }
      adminUser = { email: configuredEmail, name: 'Dilip Kumar Sori' }
    }

    const token = signSession({
      ...adminUser,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
    })

    const res = NextResponse.json({ user: adminUser, dbConnected: Boolean(db) })
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    })

    return res
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Login failed. Please try again.' }, { status: 500 })
  }
}
