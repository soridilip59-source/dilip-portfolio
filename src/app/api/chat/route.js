import { Mistral } from '@mistralai/mistralai'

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

export async function POST(request) {
  try {
    const { messages } = await request.json()

    if (!messages || !Array.isArray(messages)) {
      return Response.json({ error: 'Invalid request' }, { status: 400 })
    }

    const apiKey = process.env.MISTRAL_API_KEY
    if (!apiKey) {
      return Response.json(
        { error: 'Mistral API key is not configured. Please add MISTRAL_API_KEY to your .env.local file.' },
        { status: 503 }
      )
    }

    const client = new Mistral({ apiKey })

    const response = await client.chat.complete({
      model: 'mistral-small-latest',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...messages,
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
