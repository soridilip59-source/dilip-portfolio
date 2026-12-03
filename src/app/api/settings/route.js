import { connectDB } from '@/lib/mongodb'
import SiteSettings from '@/models/SiteSettings'
import { readSettings, writeSettings } from '@/lib/settingsStore'
import { getSessionUser } from '@/lib/auth'
import { sanitizeUrl } from '@/lib/security'

export async function GET() {
  try {
    const db = await connectDB()
    if (db) {
      let doc = await SiteSettings.findOne({ key: 'main' }).lean()
      if (!doc) {
        doc = await SiteSettings.create({
          key: 'main',
          heroVideoUrl: '',
          heroVideoOpacity: 0.25,
        })
      }
      return Response.json({
        settings: {
          heroVideoUrl: doc.heroVideoUrl || '',
          heroVideoOpacity: doc.heroVideoOpacity ?? 0.25,
        },
      })
    }
  } catch (err) {
    console.error('MongoDB GET /api/settings error:', err)
  }

  const settings = await readSettings()
  return Response.json({ settings })
}

export async function PUT(request) {
  const user = await getSessionUser()
  if (!user) {
    return Response.json({ error: 'Unauthorized. Please log in.' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const heroVideoUrl = sanitizeUrl(body.heroVideoUrl, { allowRelative: true })
    if (heroVideoUrl === null) {
      return Response.json(
        { error: 'Invalid video URL. Only http/https URLs or relative paths are allowed.' },
        { status: 400 }
      )
    }

    const rawOpacity = Number(body.heroVideoOpacity)
    const heroVideoOpacity = Number.isFinite(rawOpacity)
      ? Math.min(0.8, Math.max(0.05, rawOpacity))
      : 0.25

    const db = await connectDB()
    if (db) {
      const updated = await SiteSettings.findOneAndUpdate(
        { key: 'main' },
        { heroVideoUrl, heroVideoOpacity },
        { upsert: true, new: true }
      ).lean()
      return Response.json({
        settings: {
          heroVideoUrl: updated.heroVideoUrl || '',
          heroVideoOpacity: updated.heroVideoOpacity ?? 0.25,
        },
      })
    }

    const saved = await writeSettings({ heroVideoUrl, heroVideoOpacity })
    return Response.json({ settings: saved })
  } catch (error) {
    console.error('PUT /api/settings error:', error)
    return Response.json({ error: 'Failed to save settings.' }, { status: 500 })
  }
}
