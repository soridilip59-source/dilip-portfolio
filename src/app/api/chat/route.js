import { Mistral } from '@mistralai/mistralai'
import { checkRateLimit } from '@/lib/rateLimit'

const SYSTEM_PROMPT = `You are an AI assistant for Dilip Kumar Sori's personal developer portfolio.
You answer questions about Dilip in a friendly, concise, and professional way.

About Dilip:
- Full name: Dilip Kumar Sori
- Role: Full-Stack Developer with an interest in AI/ML
- Location: Bacheli, Chhattisgarh, India
- Skills: HTML, CSS, JavaScript, React.js, Next.js, Tailwind CSS (frontend); Node.js, Express.js, Python, FastAPI, REST APIs (backend); MongoDB, PostgreSQL, Git, GitHub, Postman (tools); NumPy, Pandas, Scikit-learn, Machine Learning fundamentals, Mistral AI (AI/ML)
- Projects: SkillBridge AI (planned), Student Performance Predictor (planned), Hostel Maintenance Tracker (in development), CouncilTrack AI (in development)
- Education: B.Com (Pursuing), D.El.Ed (2025), ADCA (2026), DCA (2024), ITI Diesel Mechanic (2022), Class 12 from DAV Public School Bacheli (2019)
- Experience: Assistant Teacher at Government Middle School Bacheli (June 2024 – May 2025), Teaching Intern, Academic Facilitator at NavGurukul Dantewada
- Achievements: CTET Primary qualified, CG TET Middle qualified, EF SET English B2 (Score: 55)
- Open to: Remote developer roles, internships, freelance projects, collaborations
- Contact: Available on LinkedIn and GitHub

Keep answers short and helpful. If you don't know something, say you are not sure and suggest they contact Dilip directly.`

const ALLOWED_ROLES = new Set(['user', 'assistant'])
const MAX_MESSAGES = 12
const MAX_MESSAGE_LENGTH = 1000

export async function POST(request) {
  const { allowed, retryAfterSeconds } = checkRateLimit(request, 'chat', {
    maxRequests: 20,
    windowMs: 10 * 60 * 1000,
  })
  if (!allowed) {
    return Response.json(
      { error: `Too many requests. Please wait ${retryAfterSeconds}s.` },
      { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
    )
  }

  try {
    const { messages } = await request.json()

    if (!Array.isArray(messages) || messages.length === 0) {
      return Response.json({ error: 'Invalid request' }, { status: 400 })
    }

    const sanitizedMessages = []
    for (const msg of messages.slice(-MAX_MESSAGES)) {
      if (!msg || typeof msg !== 'object') continue
      if (!ALLOWED_ROLES.has(msg.role)) continue
      if (typeof msg.content !== 'string') continue
      const content = msg.content.trim().slice(0, MAX_MESSAGE_LENGTH)
      if (!content) continue
      sanitizedMessages.push({ role: msg.role, content })
    }

    if (sanitizedMessages.length === 0) {
      return Response.json({ error: 'No valid messages provided.' }, { status: 400 })
    }

    const apiKey = process.env.MISTRAL_API_KEY?.trim()
    if (!apiKey) {
      return Response.json(
        { error: 'Mistral API key is not configured. Please add MISTRAL_API_KEY to your environment.' },
        { status: 503 }
      )
    }

    const client = new Mistral({ apiKey })

    const response = await client.chat.complete({
      model: 'mistral-small-latest',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...sanitizedMessages,
      ],
      maxTokens: 400,
      temperature: 0.7,
    })

    const reply = response.choices[0]?.message?.content ?? 'Sorry, I could not generate a response.'

    return Response.json({ reply })
  } catch (error) {
    console.error('Mistral API error:', error)
    return Response.json({ error: 'Failed to get response. Please try again.' }, { status: 500 })
  }
}
