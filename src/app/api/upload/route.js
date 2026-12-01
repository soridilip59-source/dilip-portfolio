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
    const folderType = formData.get('folder') === 'hero' ? 'hero' : 'projects'

    if (!file || typeof file === 'string') {
      return Response.json({ error: 'No file provided.' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const isVideo = file.type?.startsWith('video/') || /\.(mp4|webm|mov|ogg)$/i.test(file.name || '')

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
          {
            folder: `dilip-portfolio/${folderType}`,
            resource_type: 'auto',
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
    const ext = path.extname(file.name || (isVideo ? '.mp4' : '.png')) || (isVideo ? '.mp4' : '.png')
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
