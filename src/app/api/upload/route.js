import { v2 as cloudinary } from 'cloudinary'
import fs from 'fs/promises'
import path from 'path'
import { getSessionUser } from '@/lib/auth'

export async function POST(request) {
  const user = await getSessionUser()
  if (!user) {
    return Response.json({ error: 'Unauthorized. Please log in.' }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file')

    if (!file || typeof file === 'string') {
      return Response.json({ error: 'No image file provided.' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME
    const apiKey = process.env.CLOUDINARY_API_KEY
    const apiSecret = process.env.CLOUDINARY_API_SECRET

    if (cloudName && apiKey && apiSecret) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
      })

      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { folder: 'dilip-portfolio/projects' },
          (err, res) => {
            if (err) reject(err)
            else resolve(res)
          }
        )
        uploadStream.end(buffer)
      })

      return Response.json({ url: result.secure_url, provider: 'cloudinary' })
    }

    // Local fallback: save to public/projects/ so image upload works immediately
    const ext = path.extname(file.name || '.png') || '.png'
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`
    const uploadDir = path.join(process.cwd(), 'public', 'projects')
    await fs.mkdir(uploadDir, { recursive: true })
    await fs.writeFile(path.join(uploadDir, safeName), buffer)

    return Response.json({ url: `/projects/${safeName}`, provider: 'local' })
  } catch (error) {
    console.error('Upload error:', error)
    return Response.json({ error: 'Image upload failed.' }, { status: 500 })
  }
}
