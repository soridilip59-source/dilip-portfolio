import { Mistral } from '@mistralai/mistralai'
import { getPortfolioData } from '@/lib/portfolioStore'
import { connectDB } from '@/lib/mongodb'
import Project from '@/models/Project'
import { readProjects } from '@/lib/projectsStore'
import { checkRateLimit } from '@/lib/rateLimit'

const ALLOWED_ROLES = new Set(['user', 'assistant'])
const MAX_MESSAGES = 12
const MAX_MESSAGE_LENGTH = 1000

async function buildSystemPrompt() {
  const { data } = await getPortfolioData()
  let projects = []
  try {
    const db = await connectDB()
    projects = db ? await Project.find().lean() : await readProjects()
  } catch {
    projects = await readProjects()
  }

  const home = data.home || {}
  const skillsText = (data.skills || [])
    .map((g) => `${g.category}: ${(g.items || []).map((i) => `${i.name} (${i.level})`).join(', ')}`)
    .join('; ')
  const projectsText = projects
    .map((p) => `${p.title} [${p.status}] — ${p.description}`)
    .join('; ')
  const expText = (data.experience || [])
    .map((e) => `${e.role} at ${e.organization} (${e.duration})`)
    .join('; ')
  const eduText = (data.education || [])
    .map((e) => `${e.degree}${e.institution ? ` (${e.institution})` : ''} - ${e.year || e.status}`)
    .join('; ')
  const achText = (data.achievements || [])
    .map((a) => `${a.title}: ${a.description}`)
    .join('; ')

  return `You are an AI assistant for ${home.firstName || 'Dilip Kumar'} ${home.lastName || 'Sori'}'s personal developer portfolio.
You answer questions about Dilip in a friendly, concise, and professional way.

About Dilip:
- Full name: ${home.firstName || 'Dilip Kumar'} ${home.lastName || 'Sori'}
- Role: ${home.title || 'Full-Stack Developer'} | ${home.subtitle || 'AI/ML Enthusiast'}
- Bio: ${home.bio || ''}
- Location: ${data.contact?.location || 'Bacheli, Chhattisgarh, India'}
- Skills: ${skillsText}
- Projects: ${projectsText}
- Experience: ${expText}
- Education: ${eduText}
- Achievements: ${achText}
- Contact: Email ${data.contact?.email || home.email || ''}, LinkedIn ${data.contact?.linkedin || home.linkedin || ''}, GitHub ${data.contact?.github || home.github || ''}

Keep answers short and helpful. If you don't know something, say you are not sure and suggest they contact Dilip directly.`
}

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

    const systemPrompt = await buildSystemPrompt()
    const client = new Mistral({ apiKey })

    const response = await client.chat.complete({
      model: 'mistral-small-latest',
      messages: [
        { role: 'system', content: systemPrompt },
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
