'use client'

import { useState, useEffect } from 'react'
import { Film, Upload, Loader2 } from 'lucide-react'
import { InputField, TextAreaField, FeedbackBanner, SaveButton } from './AdminUI'

export default function HomeEditor({ initialHome, onSaveSection }) {
  const [home, setHome] = useState(initialHome || {})
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const [heroVideoUrl, setHeroVideoUrl] = useState('')
  const [heroVideoOpacity, setHeroVideoOpacity] = useState(0.25)
  const [heroUploading, setHeroUploading] = useState(false)
  const [heroSaving, setHeroSaving] = useState(false)
  const [heroFeedback, setHeroFeedback] = useState(null)

  useEffect(() => {
    setHome(initialHome || {})
  }, [initialHome])

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.settings) {
          setHeroVideoUrl(data.settings.heroVideoUrl || '')
          setHeroVideoOpacity(data.settings.heroVideoOpacity ?? 0.25)
        }
      })
      .catch(() => {})
  }, [])

  const handleSaveHome = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)
    const ok = await onSaveSection('home', home)
    setSaving(false)
    setFeedback(
      ok
        ? { type: 'success', text: 'Home section saved!' }
        : { type: 'error', text: 'Failed to save Home section.' }
    )
  }

  const handleHeroVideoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setHeroUploading(true)
    setHeroFeedback(null)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('folder', 'hero')
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()

      if (res.ok && data.url) {
        setHeroVideoUrl(data.url)
        setHeroFeedback({
          type: 'success',
          text:
            data.provider === 'cloudinary'
              ? 'Video uploaded to Cloudinary! Click Save Hero Background.'
              : 'Video saved locally (public/videos)! Click Save Hero Background.',
        })
      } else {
        setHeroFeedback({ type: 'error', text: data.error || 'Video upload failed.' })
      }
    } catch {
      setHeroFeedback({ type: 'error', text: 'Network error during upload.' })
    } finally {
      setHeroUploading(false)
    }
  }

  const handleSaveHeroVideo = async (overrideUrl) => {
    setHeroSaving(true)
    setHeroFeedback(null)
    const nextUrl = overrideUrl !== undefined ? overrideUrl : heroVideoUrl
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ heroVideoUrl: nextUrl, heroVideoOpacity }),
      })
      const data = await res.json()
      if (res.ok) {
        setHeroVideoUrl(data.settings.heroVideoUrl)
        setHeroVideoOpacity(data.settings.heroVideoOpacity)
        setHeroFeedback({
          type: 'success',
          text: nextUrl ? 'Hero background video updated!' : 'Hero background video removed.',
        })
      } else {
        setHeroFeedback({ type: 'error', text: data.error || 'Failed to save.' })
      }
    } catch {
      setHeroFeedback({ type: 'error', text: 'Network error while saving.' })
    } finally {
      setHeroSaving(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Home Text & Links */}
      <form
        onSubmit={handleSaveHome}
        className="p-6 bg-[#171717] border border-[#262626] rounded-xl space-y-4"
      >
        <h2 className="text-lg font-semibold">Home / Hero Content</h2>

        <div className="grid sm:grid-cols-3 gap-4">
          <InputField
            label="Greeting"
            value={home.greeting}
            onChange={(v) => setHome({ ...home, greeting: v })}
          />
          <InputField
            label="First Name"
            value={home.firstName}
            onChange={(v) => setHome({ ...home, firstName: v })}
          />
          <InputField
            label="Last Name (Accent)"
            value={home.lastName}
            onChange={(v) => setHome({ ...home, lastName: v })}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <InputField
            label="Primary Title"
            value={home.title}
            onChange={(v) => setHome({ ...home, title: v })}
          />
          <InputField
            label="Subtitle (Accent)"
            value={home.subtitle}
            onChange={(v) => setHome({ ...home, subtitle: v })}
          />
        </div>

        <TextAreaField
          label="Short Intro Bio"
          value={home.bio}
          onChange={(v) => setHome({ ...home, bio: v })}
          rows={3}
        />

        <div className="grid sm:grid-cols-2 gap-4">
          <InputField
            label="GitHub URL"
            value={home.github}
            onChange={(v) => setHome({ ...home, github: v })}
          />
          <InputField
            label="LinkedIn URL"
            value={home.linkedin}
            onChange={(v) => setHome({ ...home, linkedin: v })}
          />
          <InputField
            label="Email"
            type="email"
            value={home.email}
            onChange={(v) => setHome({ ...home, email: v })}
          />
          <InputField
            label="Resume Path / URL"
            value={home.resumeUrl}
            onChange={(v) => setHome({ ...home, resumeUrl: v })}
          />
        </div>

        <FeedbackBanner feedback={feedback} />
        <SaveButton saving={saving} label="Save Home Section" />
      </form>

      {/* Hero Background Video */}
      <div className="p-6 bg-[#171717] border border-[#262626] rounded-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Film size={18} className="text-[#A3E635]" />
            <h2 className="text-lg font-semibold">Hero Background Video (Cloudinary)</h2>
          </div>
          {heroVideoUrl && (
            <button
              type="button"
              onClick={() => handleSaveHeroVideo('')}
              disabled={heroSaving}
              className="text-xs text-red-400 hover:text-red-300"
            >
              Remove Video
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={heroVideoUrl}
            onChange={(e) => setHeroVideoUrl(e.target.value)}
            placeholder="https://res.cloudinary.com/.../video/upload/...mp4"
            className="flex-1 px-4 py-2.5 bg-[#0A0A0A] border border-[#262626] rounded-lg text-sm text-[#EDEDED] focus:outline-none focus:border-[#A3E635]"
          />
          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#262626] bg-[#0A0A0A] rounded-lg text-xs font-medium text-[#EDEDED] hover:border-[#A3E635] hover:text-[#A3E635] transition-colors cursor-pointer shrink-0">
            {heroUploading ? (
              <>
                <Loader2 size={14} className="animate-spin text-[#A3E635]" /> Uploading…
              </>
            ) : (
              <>
                <Upload size={14} /> Upload Video
              </>
            )}
            <input
              type="file"
              accept="video/mp4,video/webm,video/*"
              onChange={handleHeroVideoUpload}
              disabled={heroUploading}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <div className="flex justify-between text-xs text-[#9CA3AF] mb-1">
              <span>Video Opacity</span>
              <span className="text-[#A3E635] font-medium">
                {Math.round(heroVideoOpacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.75"
              step="0.05"
              value={heroVideoOpacity}
              onChange={(e) => setHeroVideoOpacity(Number(e.target.value))}
              className="w-full accent-[#A3E635]"
            />
          </div>
          <SaveButton
            type="button"
            saving={heroSaving}
            onClick={() => handleSaveHeroVideo()}
            label="Save Hero Background"
          />
        </div>

        {heroVideoUrl && (
          <div className="relative w-full h-36 rounded-lg overflow-hidden border border-[#262626] bg-[#0A0A0A] flex items-center justify-center">
            <video
              key={heroVideoUrl}
              src={heroVideoUrl}
              autoPlay
              loop
              muted
              playsInline
              style={{ opacity: heroVideoOpacity }}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/70 via-transparent to-[#0A0A0A]" />
            <span className="relative z-10 text-xs font-medium text-[#EDEDED]">
              Live Preview ({Math.round(heroVideoOpacity * 100)}% opacity)
            </span>
          </div>
        )}

        <FeedbackBanner feedback={heroFeedback} />
      </div>
    </div>
  )
}
