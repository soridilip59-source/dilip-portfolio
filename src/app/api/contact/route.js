export async function POST(request) {
  try {
    const { name, email, subject, message } = await request.json()

    if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return Response.json(
        { success: false, message: 'All fields are required.' },
        { status: 400 }
      )
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json(
        { success: false, message: 'Invalid email address.' },
        { status: 400 }
      )
    }

    if (message.trim().length < 20) {
      return Response.json(
        { success: false, message: 'Message must be at least 20 characters.' },
        { status: 400 }
      )
    }

    // Log submission on server (ready to plug in Nodemailer / Resend later)
    console.log('Contact form submission:', { name, email, subject, message })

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
