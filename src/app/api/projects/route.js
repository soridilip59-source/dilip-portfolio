import { connectDB } from '@/lib/mongodb'
import Project from '@/models/Project'
import { readProjects, writeProjects } from '@/lib/projectsStore'
import { getSessionUser } from '@/lib/auth'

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

    if (!title?.trim() || !description?.trim()) {
      return Response.json(
        { error: 'Title and description are required.' },
        { status: 400 }
      )
    }

    const techList = Array.isArray(technologies)
      ? technologies.map((t) => t.trim()).filter(Boolean)
      : String(technologies || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)

    const db = await connectDB()
    if (db) {
      const created = await Project.create({
        title: title.trim(),
        description: description.trim(),
        technologies: techList,
        github: github?.trim() || '',
        live: live?.trim() || '',
        image: image?.trim() || '',
        status: status || 'In Development',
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
      title: title.trim(),
      description: description.trim(),
      technologies: techList,
      github: github?.trim() || '',
      live: live?.trim() || '',
      image: image?.trim() || '',
      status: status || 'In Development',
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

    const techList = Array.isArray(technologies)
      ? technologies.map((t) => t.trim()).filter(Boolean)
      : typeof technologies === 'string'
        ? technologies
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : undefined

    const db = await connectDB()
    if (db) {
      const updateFields = {}
      if (title !== undefined) updateFields.title = title.trim()
      if (description !== undefined) updateFields.description = description.trim()
      if (techList !== undefined) updateFields.technologies = techList
      if (github !== undefined) updateFields.github = github.trim()
      if (live !== undefined) updateFields.live = live.trim()
      if (image !== undefined) updateFields.image = image.trim()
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
      title: title?.trim() || projects[index].title,
      description: description?.trim() || projects[index].description,
      technologies: techList ?? projects[index].technologies,
      github: github !== undefined ? github.trim() : projects[index].github,
      live: live !== undefined ? live.trim() : projects[index].live,
      image: image !== undefined ? image.trim() : projects[index].image,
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
