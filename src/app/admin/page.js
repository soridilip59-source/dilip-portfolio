'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
  LogOut,
  Database,
} from 'lucide-react'

const EMPTY_FORM = {
  title: '',
  description: '',
  technologies: '',
  github: '',
  live: '',
  image: '',
  status: 'In Development',
  featured: true,
}

export default function AdminProjectsPage() {
  const router = useRouter()
  const [authChecked, setAuthChecked] = useState(false)
  const [storageMode, setStorageMode] = useState('local')
  const [projects, setProjects] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const loadProjects = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/projects')
      const data = await res.json()
      setProjects(data.projects || [])
      if (data.storage) setStorageMode(data.storage)
    } catch {
      setFeedback({ type: 'error', text: 'Failed to load projects.' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (!res.ok) {
          router.replace('/login')
          return null
        }
        return res.json()
      })
      .then((data) => {
        if (data?.authenticated) {
          setAuthChecked(true)
          loadProjects()
        }
      })
      .catch(() => router.replace('/login'))
  }, [router])

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setFeedback(null)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()

      if (res.ok && data.url) {
        setForm((prev) => ({ ...prev, image: data.url }))
        setFeedback({
          type: 'success',
          text:
            data.provider === 'cloudinary'
              ? 'Image uploaded to Cloudinary!'
              : 'Image uploaded locally (public/projects)!',
        })
      } else {
        setFeedback({ type: 'error', text: data.error || 'Upload failed.' })
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error during upload.' })
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.description.trim()) {
      setFeedback({ type: 'error', text: 'Title and description are required.' })
      return
    }

    setSaving(true)
    setFeedback(null)
    try {
      const method = editingId ? 'PUT' : 'POST'
      const payload = editingId ? { ...form, id: editingId } : form

      const res = await fetch('/api/projects', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()

      if (res.ok) {
        setFeedback({
          type: 'success',
          text: editingId ? 'Project updated!' : 'Project added!',
        })
        setForm(EMPTY_FORM)
        setEditingId(null)
        await loadProjects()
      } else {
        setFeedback({ type: 'error', text: data.error || 'Save failed.' })
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while saving.' })
    } finally {
      setSaving(false)
    }
  }

  const startEdit = (project) => {
    setEditingId(project.id)
    setForm({
      title: project.title || '',
      description: project.description || '',
      technologies: Array.isArray(project.technologies)
        ? project.technologies.join(', ')
        : '',
      github: project.github || '',
      live: project.live || '',
      image: project.image || '',
      status: project.status || 'In Development',
      featured: project.featured ?? true,
    })
    setFeedback(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFeedback(null)
  }

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete "${title}"?`)) return
    setFeedback(null)
    try {
      const res = await fetch(`/api/projects?id=${id}`, { method: 'DELETE' })
      if (res.ok) {
        if (editingId === id) cancelEdit()
        setFeedback({ type: 'success', text: `Deleted "${title}".` })
        await loadProjects()
      } else {
        setFeedback({ type: 'error', text: 'Failed to delete project.' })
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while deleting.' })
    }
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-[#9CA3AF] flex items-center justify-center text-sm">
        <Loader2 size={18} className="animate-spin text-[#A3E635] mr-2" />
        Checking session…
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#EDEDED] py-12 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <div>
            <p className="text-[#A3E635] text-xs font-medium tracking-widest uppercase mb-1">
              Portfolio Manager
            </p>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">Manage Projects</h1>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium ${
                  storageMode === 'mongodb'
                    ? 'bg-[#A3E635]/10 text-[#A3E635] border-[#A3E635]/30'
                    : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                }`}
              >
                <Database size={11} />
                {storageMode === 'mongodb' ? 'MongoDB Connected' : 'Local JSON Fallback'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#262626] bg-[#171717] rounded-lg text-sm text-[#EDEDED] hover:border-[#A3E635] hover:text-[#A3E635] transition-all"
            >
              <ArrowLeft size={16} /> Back to Portfolio
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#262626] bg-[#171717] rounded-lg text-sm text-red-400 hover:border-red-500/50 transition-all"
            >
              <LogOut size={15} /> Logout
            </button>
          </div>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="p-6 bg-[#171717] border border-[#262626] rounded-xl mb-10 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#EDEDED]">
              {editingId ? 'Edit Project' : 'Add New Project'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="inline-flex items-center gap-1 text-xs text-[#9CA3AF] hover:text-[#EDEDED]"
              >
                <X size={14} /> Cancel Edit
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#9CA3AF] mb-1.5">
                Project Title *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. SkillBridge AI"
                className="w-full px-4 py-2.5 bg-[#0A0A0A] border border-[#262626] rounded-lg text-sm text-[#EDEDED] focus:outline-none focus:border-[#A3E635]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#9CA3AF] mb-1.5">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#0A0A0A] border border-[#262626] rounded-lg text-sm text-[#EDEDED] focus:outline-none focus:border-[#A3E635]"
              >
                <option value="Planned">Planned</option>
                <option value="In Development">In Development</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#9CA3AF] mb-1.5">
              Description *
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what the project does..."
              className="w-full px-4 py-2.5 bg-[#0A0A0A] border border-[#262626] rounded-lg text-sm text-[#EDEDED] resize-none focus:outline-none focus:border-[#A3E635]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#9CA3AF] mb-1.5">
              Technologies (comma-separated)
            </label>
            <input
              type="text"
              value={form.technologies}
              onChange={(e) =>
                setForm({ ...form, technologies: e.target.value })
              }
              placeholder="Next.js, Node.js, MongoDB, Tailwind CSS"
              className="w-full px-4 py-2.5 bg-[#0A0A0A] border border-[#262626] rounded-lg text-sm text-[#EDEDED] focus:outline-none focus:border-[#A3E635]"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#9CA3AF] mb-1.5">
                GitHub URL
              </label>
              <input
                type="url"
                value={form.github}
                onChange={(e) => setForm({ ...form, github: e.target.value })}
                placeholder="https://github.com/..."
                className="w-full px-4 py-2.5 bg-[#0A0A0A] border border-[#262626] rounded-lg text-sm text-[#EDEDED] focus:outline-none focus:border-[#A3E635]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#9CA3AF] mb-1.5">
                Live Demo URL
              </label>
              <input
                type="url"
                value={form.live}
                onChange={(e) => setForm({ ...form, live: e.target.value })}
                placeholder="https://..."
                className="w-full px-4 py-2.5 bg-[#0A0A0A] border border-[#262626] rounded-lg text-sm text-[#EDEDED] focus:outline-none focus:border-[#A3E635]"
              />
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-xs text-[#9CA3AF] mb-1.5">
              Project Thumbnail (Upload or Paste URL — auto-blends with dark cards)
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="https://res.cloudinary.com/... or /projects/..."
                className="flex-1 px-4 py-2.5 bg-[#0A0A0A] border border-[#262626] rounded-lg text-sm text-[#EDEDED] focus:outline-none focus:border-[#A3E635]"
              />
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#262626] bg-[#0A0A0A] rounded-lg text-xs font-medium text-[#EDEDED] hover:border-[#A3E635] hover:text-[#A3E635] transition-colors cursor-pointer shrink-0">
                {uploading ? (
                  <>
                    <Loader2 size={14} className="animate-spin text-[#A3E635]" />
                    Uploading…
                  </>
                ) : (
                  <>
                    <Upload size={14} />
                    Upload Image
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>

            {form.image && (
              <div className="mt-3 relative w-full max-w-xs h-36 rounded-lg overflow-hidden border border-[#262626] bg-[#0A0A0A]">
                <img
                  src={form.image}
                  alt="Preview"
                  className="w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-[#171717]/30 to-transparent pointer-events-none" />
              </div>
            )}
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#9CA3AF] cursor-pointer">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="accent-[#A3E635]"
            />
            Featured project
          </label>

          {feedback && (
            <div
              className={`flex items-center gap-2 text-xs ${
                feedback.type === 'success' ? 'text-[#A3E635]' : 'text-red-400'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 size={15} />
              ) : (
                <AlertCircle size={15} />
              )}
              {feedback.text}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#A3E635] text-black font-semibold rounded-lg hover:bg-[#84cc16] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 text-sm"
            >
              {saving ? (
                <>
                  <Loader2 size={15} className="animate-spin" /> Saving…
                </>
              ) : (
                <>
                  <Plus size={15} />
                  {editingId ? 'Update Project' : 'Add Project'}
                </>
              )}
            </button>
          </div>
        </form>

        {/* Existing Projects List */}
        <div>
          <h2 className="text-lg font-semibold mb-4">
            Existing Projects ({projects.length})
          </h2>

          {loading ? (
            <p className="text-sm text-[#9CA3AF]">Loading projects…</p>
          ) : (
            <div className="space-y-3">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="p-4 bg-[#171717] border border-[#262626] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    {p.image && (
                      <div className="relative w-16 h-12 rounded-md border border-[#262626] overflow-hidden shrink-0 bg-[#0A0A0A]">
                        <img
                          src={p.image}
                          alt={p.title}
                          className="w-full h-full object-cover opacity-85"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/70 to-transparent" />
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-sm text-[#EDEDED]">
                          {p.title}
                        </h3>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-[#0A0A0A] border border-[#262626] text-[#9CA3AF]">
                          {p.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#9CA3AF] mt-1 line-clamp-2">
                        {p.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => startEdit(p)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#262626] bg-[#0A0A0A] text-xs text-[#EDEDED] hover:border-[#A3E635] hover:text-[#A3E635] transition-colors"
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(p.id, p.title)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#262626] bg-[#0A0A0A] text-xs text-red-400 hover:border-red-500/60 transition-colors"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
