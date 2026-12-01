import { v2 as cloudinary } from 'cloudinary'
import fs from 'fs/promises'
import path from 'path'
import { getSessionUser } from '@/lib/auth'

const ALLOWED_IMAGE_TYPES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
  ['image/avif', '.avif'],
])

const ALLOWED_VIDEO_TYPES = new Map([
  ['video/mp4', '.mp4'],
  ['video/webm', '.webm'],
  ['video/quicktime', '.mov'],
  ['video/ogg', '.ogg'],
])

const MAX_IMAGE_BYTES = 10 * 1024 * 1024 // 10 MB
const MAX_VIDEO_BYTES = 25 * 1024 * 1024 // 25 MB

export async function POST(request) {
  const user = await getSessionUser()
  if (!user) {
    return Response.json({ error: 'Unauthorized. Please log in.' }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file')
    const folderType = formData.get('folder') === 'hero' ? 'hero' : 'projects'

    if (!file || typeof file === 'string') {
      return Response.json({ error: 'No file provided.' }, { status: 400 })
    }

    const mime = (file.type || '').toLowerCase()
    const isImage = ALLOWED_IMAGE_TYPES.has(mime)
    const isVideo = ALLOWED_VIDEO_TYPES.has(mime)

    if (!isImage && !isVideo) {
      return Response.json(
        { error: 'Unsupported file type. Allowed: JPG, PNG, WebP, GIF, AVIF, MP4, WebM, MOV, OGG.' },
        { status: 400 }
      )
    }

    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES
    if (file.size > maxBytes) {
      return Response.json(
        { error: `File too large. Max size is ${isVideo ? '25 MB' : '10 MB'}.` },
        { status: 413 }
      )
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim()
    const apiKey = process.env.CLOUDINARY_API_KEY?.trim()
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim()

    if (cloudName && apiKey && apiSecret) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
      })

      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: `dilip-portfolio/${folderType}`,
            resource_type: isVideo ? 'video' : 'image',
          },
          (err, res) => {
            if (err) reject(err)
            else resolve(res)
          }
        )
        uploadStream.end(buffer)
      })

      return Response.json({
        url: result.secure_url,
        provider: 'cloudinary',
        mediaType: result.resource_type === 'video' || isVideo ? 'video' : 'image',
      })
    }

    // Local fallback: save to public/projects/ or public/videos/
    const ext = isVideo ? ALLOWED_VIDEO_TYPES.get(mime) : ALLOWED_IMAGE_TYPES.get(mime)
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`
    const subDir = folderType === 'hero' ? 'videos' : 'projects'
    const uploadDir = path.join(process.cwd(), 'public', subDir)
    await fs.mkdir(uploadDir, { recursive: true })
    await fs.writeFile(path.join(uploadDir, safeName), buffer)

    return Response.json({
      url: `/${subDir}/${safeName}`,
      provider: 'local',
      mediaType: isVideo ? 'video' : 'image',
    })
  } catch (error) {
    console.error('Upload error:', error)
    return Response.json({ error: 'File upload failed.' }, { status: 500 })
  }
}
