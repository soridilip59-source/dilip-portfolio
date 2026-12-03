import { connectDB } from '@/lib/mongodb'
import PortfolioContent from '@/models/PortfolioContent'
import {
  getPortfolioData,
  readLocalPortfolio,
  writeLocalPortfolio,
} from '@/lib/portfolioStore'
import { getSessionUser } from '@/lib/auth'

const ALLOWED_SECTIONS = [
  'home',
  'about',
  'skills',
  'experience',
  'education',
  'achievements',
  'contact',
]

export async function GET() {
  const result = await getPortfolioData()
  return Response.json({ portfolio: result.data, storage: result.storage })
}

export async function PUT(request) {
  const user = await getSessionUser()
  if (!user) {
    return Response.json({ error: 'Unauthorized. Please log in.' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { section, value, portfolio: fullPayload } = body

    const current = await getPortfolioData()
    let nextData = { ...(current.data || {}) }

    if (section) {
      if (!ALLOWED_SECTIONS.includes(section)) {
        return Response.json({ error: 'Invalid section name.' }, { status: 400 })
      }
      nextData[section] = value
    } else if (fullPayload && typeof fullPayload === 'object') {
      for (const key of ALLOWED_SECTIONS) {
        if (fullPayload[key] !== undefined) {
          nextData[key] = fullPayload[key]
        }
      }
    } else {
      return Response.json({ error: 'No update payload provided.' }, { status: 400 })
    }

    const db = await connectDB()
    if (db) {
      const updated = await PortfolioContent.findOneAndUpdate(
        { key: 'main' },
        { data: nextData },
        { upsert: true, new: true }
      ).lean()
      return Response.json({ portfolio: updated.data, storage: 'mongodb' })
    }

    const existingLocal = await readLocalPortfolio()
    const merged = { ...existingLocal, ...nextData }
    await writeLocalPortfolio(merged)
    return Response.json({ portfolio: merged, storage: 'local' })
  } catch (error) {
    console.error('PUT /api/portfolio error:', error)
    return Response.json(
      { error: 'Failed to save portfolio content.' },
      { status: 500 }
    )
  }
}
