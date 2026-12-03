import { checkRateLimit } from '@/lib/rateLimit'

export async function POST(request) {
  const { allowed, retryAfterSeconds } = checkRateLimit(request, 'contact', {
    maxRequests: 5,
    windowMs: 15 * 60 * 1000,
  })
  if (!allowed) {
    return Response.json(
      { success: false, message: `Too many submissions. Please try again in ${retryAfterSeconds}s.` },
      { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
    )
  }

  try {
    const { name, email, subject, message } = await request.json()

    const cleanName = typeof name === 'string' ? name.trim() : ''
    const cleanEmail = typeof email === 'string' ? email.trim() : ''
    const cleanSubject = typeof subject === 'string' ? subject.trim() : ''
    const cleanMessage = typeof message === 'string' ? message.trim() : ''

    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
      return Response.json(
        { success: false, message: 'All fields are required.' },
        { status: 400 }
      )
    }

    if (cleanName.length > 100 || cleanEmail.length > 200 || cleanSubject.length > 200) {
      return Response.json(
        { success: false, message: 'Input exceeds maximum allowed length.' },
        { status: 400 }
      )
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return Response.json(
        { success: false, message: 'Invalid email address.' },
        { status: 400 }
      )
    }

    if (cleanMessage.length < 20 || cleanMessage.length > 3000) {
      return Response.json(
        { success: false, message: 'Message must be between 20 and 3000 characters.' },
        { status: 400 }
      )
    }

    // Log submission metadata on server (ready to plug in Nodemailer / Resend later)
    console.log('Contact form submission:', {
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
    })

    return Response.json({
      success: true,
      message: 'Message submitted successfully.',
    })
  } catch (error) {
    console.error('Contact API error:', error)
    return Response.json(
      { success: false, message: 'Failed to submit message.' },
      { status: 500 }
    )
  }
}
