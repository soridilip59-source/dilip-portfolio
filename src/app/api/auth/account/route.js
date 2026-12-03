import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/mongodb'
import Admin from '@/models/Admin'
import { getSessionUser, SESSION_COOKIE, signSession } from '@/lib/auth'
import { checkRateLimit } from '@/lib/rateLimit'
import { NextResponse } from 'next/server'

export async function PUT(request) {
  const { allowed, retryAfterSeconds } = checkRateLimit(request, 'account', {
    maxRequests: 10,
    windowMs: 15 * 60 * 1000,
  })
  if (!allowed) {
    return NextResponse.json(
      { error: `Too many attempts. Wait ${retryAfterSeconds}s.` },
      { status: 429 }
    )
  }

  const session = await getSessionUser()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized. Please log in.' }, { status: 401 })
  }

  try {
    const { newEmail, newPassword, currentPassword } = await request.json()

    if (!currentPassword) {
      return NextResponse.json(
        { error: 'Current password is required.' },
        { status: 400 }
      )
    }

    const db = await connectDB()
    if (!db) {
      return NextResponse.json(
        {
          error:
            'MongoDB is not connected. Add MONGODB_URI to .env.local or update ADMIN_EMAIL / ADMIN_PASSWORD directly in .env.local.',
        },
        { status: 503 }
      )
    }

    const admin = await Admin.findOne({ email: session.email.toLowerCase() })
    if (!admin) {
      return NextResponse.json({ error: 'Admin account not found.' }, { status: 404 })
    }

    const valid = await bcrypt.compare(currentPassword, admin.passwordHash)
    if (!valid) {
      return NextResponse.json(
        { error: 'Current password is incorrect.' },
        { status: 401 }
      )
    }

    if (newEmail?.trim()) {
      admin.email = newEmail.trim().toLowerCase()
    }
    if (newPassword && newPassword.length >= 6) {
      admin.passwordHash = await bcrypt.hash(newPassword, 10)
    } else if (newPassword && newPassword.length < 6) {
      return NextResponse.json(
        { error: 'New password must be at least 6 characters.' },
        { status: 400 }
      )
    }

    await admin.save()

    const updatedUser = { email: admin.email, name: admin.name }
    const token = signSession({
      ...updatedUser,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    })

    const res = NextResponse.json({
      success: true,
      user: updatedUser,
      message: 'Admin credentials updated in MongoDB!',
    })
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    })

    return res
  } catch (error) {
    console.error('Account update error:', error)
    return NextResponse.json(
      { error: 'Failed to update credentials.' },
      { status: 500 }
    )
  }
}
