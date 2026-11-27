import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/mongodb'
import Admin from '@/models/Admin'
import { SESSION_COOKIE, signSession } from '@/lib/auth'
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const { email, password } = await request.json()

    if (!email?.trim() || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      )
    }

    const defaultEmail = (process.env.ADMIN_EMAIL || 'dilip@portfolio.dev').toLowerCase()
    const defaultPassword = process.env.ADMIN_PASSWORD || 'Dilip@2026'
    const inputEmail = email.trim().toLowerCase()

    const db = await connectDB()
    let adminUser = null

    if (db) {
      let existing = await Admin.findOne({ email: inputEmail })
      const totalAdmins = await Admin.countDocuments()

      // Seed initial admin in MongoDB on first run
      if (totalAdmins === 0 && inputEmail === defaultEmail) {
        const passwordHash = await bcrypt.hash(defaultPassword, 10)
        existing = await Admin.create({
          email: defaultEmail,
          passwordHash,
          name: 'Dilip Kumar Sori',
        })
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
      // Fallback when MONGODB_URI is not yet configured
      if (inputEmail !== defaultEmail || password !== defaultPassword) {
        return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
      }
      adminUser = { email: defaultEmail, name: 'Dilip Kumar Sori' }
    }

    const token = signSession({
      ...adminUser,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
    })

    const res = NextResponse.json({ user: adminUser, dbConnected: Boolean(db) })
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    })

    return res
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Login failed. Please try again.' }, { status: 500 })
  }
}
