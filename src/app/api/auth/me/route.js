import { getSessionUser } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'

export async function GET() {
  const user = await getSessionUser()
  if (!user) {
    return Response.json({ authenticated: false }, { status: 401 })
  }
  const db = await connectDB().catch(() => null)
  return Response.json({
    authenticated: true,
    user,
    dbConnected: Boolean(db),
  })
}
