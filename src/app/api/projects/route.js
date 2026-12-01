import mongoose from 'mongoose'
import { connectDB } from '@/lib/mongodb'
import Project from '@/models/Project'
import { readProjects, writeProjects } from '@/lib/projectsStore'
import { getSessionUser } from '@/lib/auth'
import { sanitizeUrl } from '@/lib/security'

const VALID_STATUSES = new Set(['Planned', 'In Development', 'Completed'])

function normalizeProject(doc) {
  return {
    id: doc._id ? doc._id.toString() : doc.id,
    title: doc.title,
    description: doc.description,
    technologies: doc.technologies || [],
    github: doc.github || '',
    live: doc.live || '',
    image: doc.image || '',
    status: doc.status || 'In Development',
    featured: doc.featured ?? true,
  }
}

export async function GET() {
  try {
    const db = await connectDB()
    if (db) {
      let docs = await Project.find().sort({ createdAt: -1 }).lean()
      if (docs.length === 0) {
        const seed = await readProjects()
        if (seed.length > 0) {
          await Project.insertMany(
            seed.map(({ id: _id, ...rest }) => rest)
          )
          docs = await Project.find().sort({ createdAt: -1 }).lean()
        }
      }
      return Response.json({
        projects: docs.map(normalizeProject),
        storage: 'mongodb',
      })
    }
  } catch (err) {
    console.error('MongoDB GET /api/projects error:', err)
  }

  const projects = await readProjects()
  return Response.json({ projects, storage: 'local' })
}

export async function POST(request) {
  const user = await getSessionUser()
  if (!user) {
    return Response.json({ error: 'Unauthorized. Please log in.' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { title, description, technologies, github, live, image, status, featured } = body

    const cleanTitle = typeof title === 'string' ? title.trim() : ''
    const cleanDescription = typeof description === 'string' ? description.trim() : ''
    if (!cleanTitle || !cleanDescription) {
      return Response.json(
        { error: 'Title and description are required.' },
        { status: 400 }
      )
    }
    if (cleanTitle.length > 150 || cleanDescription.length > 2000) {
      return Response.json(
        { error: 'Title or description exceeds maximum length.' },
        { status: 400 }
      )
    }

    const cleanGithub = sanitizeUrl(github, { allowRelative: false })
    const cleanLive = sanitizeUrl(live, { allowRelative: false })
    const cleanImage = sanitizeUrl(image, { allowRelative: true })
    if (cleanGithub === null || cleanLive === null || cleanImage === null) {
      return Response.json(
        { error: 'Invalid URL provided. Only http/https links (or relative media paths) are allowed.' },
        { status: 400 }
      )
    }

    const cleanStatus = VALID_STATUSES.has(status) ? status : 'In Development'

    const techList = Array.isArray(technologies)
      ? technologies.map((t) => String(t).trim()).filter(Boolean).slice(0, 20)
      : String(technologies || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 20)

    const db = await connectDB()
    if (db) {
      const created = await Project.create({
        title: cleanTitle,
        description: cleanDescription,
        technologies: techList,
        github: cleanGithub,
        live: cleanLive,
        image: cleanImage,
        status: cleanStatus,
        featured: featured !== undefined ? Boolean(featured) : true,
      })
      return Response.json({ project: normalizeProject(created) }, { status: 201 })
    }

    const projects = await readProjects()
    const nextId = projects.length
      ? Math.max(...projects.map((p) => Number(p.id) || 0)) + 1
      : 1

    const newProject = {
      id: nextId,
      title: cleanTitle,
      description: cleanDescription,
      technologies: techList,
      github: cleanGithub,
      live: cleanLive,
      image: cleanImage,
      status: cleanStatus,
      featured: featured !== undefined ? Boolean(featured) : true,
    }

    projects.unshift(newProject)
    await writeProjects(projects)
    return Response.json({ project: newProject }, { status: 201 })
  } catch (error) {
    console.error('POST /api/projects error:', error)
    return Response.json({ error: 'Failed to create project.' }, { status: 500 })
  }
}

export async function PUT(request) {
  const user = await getSessionUser()
  if (!user) {
    return Response.json({ error: 'Unauthorized. Please log in.' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { id, title, description, technologies, github, live, image, status, featured } = body

    if (!id) {
      return Response.json({ error: 'Project ID is required.' }, { status: 400 })
    }

    const cleanGithub = github !== undefined ? sanitizeUrl(github, { allowRelative: false }) : undefined
    const cleanLive = live !== undefined ? sanitizeUrl(live, { allowRelative: false }) : undefined
    const cleanImage = image !== undefined ? sanitizeUrl(image, { allowRelative: true }) : undefined
    if (cleanGithub === null || cleanLive === null || cleanImage === null) {
      return Response.json(
        { error: 'Invalid URL provided. Only http/https links (or relative media paths) are allowed.' },
        { status: 400 }
      )
    }

    if (title !== undefined && (!String(title).trim() || String(title).trim().length > 150)) {
      return Response.json({ error: 'Invalid project title.' }, { status: 400 })
    }
    if (description !== undefined && (!String(description).trim() || String(description).trim().length > 2000)) {
      return Response.json({ error: 'Invalid project description.' }, { status: 400 })
    }
    if (status !== undefined && !VALID_STATUSES.has(status)) {
      return Response.json({ error: 'Invalid project status.' }, { status: 400 })
    }

    const techList = Array.isArray(technologies)
      ? technologies.map((t) => String(t).trim()).filter(Boolean).slice(0, 20)
      : typeof technologies === 'string'
        ? technologies
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
            .slice(0, 20)
        : undefined

    const db = await connectDB()
    if (db) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return Response.json({ error: 'Invalid project ID.' }, { status: 400 })
      }
      const updateFields = {}
      if (title !== undefined) updateFields.title = String(title).trim()
      if (description !== undefined) updateFields.description = String(description).trim()
      if (techList !== undefined) updateFields.technologies = techList
      if (cleanGithub !== undefined) updateFields.github = cleanGithub
      if (cleanLive !== undefined) updateFields.live = cleanLive
      if (cleanImage !== undefined) updateFields.image = cleanImage
      if (status !== undefined) updateFields.status = status
      if (featured !== undefined) updateFields.featured = Boolean(featured)

      const updated = await Project.findByIdAndUpdate(id, updateFields, { new: true }).lean()
      if (!updated) {
        return Response.json({ error: 'Project not found.' }, { status: 404 })
      }
      return Response.json({ project: normalizeProject(updated) })
    }

    const projects = await readProjects()
    const index = projects.findIndex((p) => String(p.id) === String(id))
    if (index === -1) {
      return Response.json({ error: 'Project not found.' }, { status: 404 })
    }

    const updated = {
      ...projects[index],
      title: title !== undefined ? String(title).trim() : projects[index].title,
      description: description !== undefined ? String(description).trim() : projects[index].description,
      technologies: techList ?? projects[index].technologies,
      github: cleanGithub !== undefined ? cleanGithub : projects[index].github,
      live: cleanLive !== undefined ? cleanLive : projects[index].live,
      image: cleanImage !== undefined ? cleanImage : projects[index].image,
      status: status || projects[index].status,
      featured: featured !== undefined ? Boolean(featured) : projects[index].featured,
    }

    projects[index] = updated
    await writeProjects(projects)
    return Response.json({ project: updated })
  } catch (error) {
    console.error('PUT /api/projects error:', error)
    return Response.json({ error: 'Failed to update project.' }, { status: 500 })
  }
}

export async function DELETE(request) {
  const user = await getSessionUser()
  if (!user) {
    return Response.json({ error: 'Unauthorized. Please log in.' }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return Response.json({ error: 'Project ID is required.' }, { status: 400 })
    }

    const db = await connectDB()
    if (db) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return Response.json({ error: 'Invalid project ID.' }, { status: 400 })
      }
      const deleted = await Project.findByIdAndDelete(id)
      if (!deleted) {
        return Response.json({ error: 'Project not found.' }, { status: 404 })
      }
      return Response.json({ success: true })
    }

    const projects = await readProjects()
    const filtered = projects.filter((p) => String(p.id) !== String(id))
    if (filtered.length === projects.length) {
      return Response.json({ error: 'Project not found.' }, { status: 404 })
    }

    await writeProjects(filtered)
    return Response.json({ success: true })
  } catch (error) {
    console.error('DELETE /api/projects error:', error)
    return Response.json({ error: 'Failed to delete project.' }, { status: 500 })
  }
}
