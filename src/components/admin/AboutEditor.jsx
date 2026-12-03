'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { InputField, TextAreaField, FeedbackBanner, SaveButton } from './AdminUI'

export default function AboutEditor({ initialAbout, onSaveSection }) {
  const [about, setAbout] = useState(initialAbout || {})
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    setAbout(initialAbout || {})
  }, [initialAbout])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)
    const ok = await onSaveSection('about', about)
    setSaving(false)
    setFeedback(
      ok
        ? { type: 'success', text: 'About section saved!' }
        : { type: 'error', text: 'Failed to save About section.' }
    )
  }

  const updateParagraph = (idx, value) => {
    const next = [...(about.paragraphs || [])]
    next[idx] = value
    setAbout({ ...about, paragraphs: next })
  }

  const updateHighlight = (idx, key, value) => {
    const next = [...(about.highlights || [])]
    next[idx] = { ...next[idx], [key]: value }
    setAbout({ ...about, highlights: next })
  }

  const updateFact = (idx, value) => {
    const next = [...(about.quickFacts || [])]
    next[idx] = value
    setAbout({ ...about, quickFacts: next })
  }

  return (
    <form
      onSubmit={handleSave}
      className="p-6 bg-[#171717] border border-[#262626] rounded-xl space-y-6"
    >
      <h2 className="text-lg font-semibold">About Section</h2>

      <div className="grid sm:grid-cols-2 gap-4">
        <InputField
          label="Eyebrow Label"
          value={about.eyebrow}
          onChange={(v) => setAbout({ ...about, eyebrow: v })}
        />
        <InputField
          label="Main Heading"
          value={about.heading}
          onChange={(v) => setAbout({ ...about, heading: v })}
        />
      </div>

      {/* Bio Paragraphs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-[#EDEDED]">Bio Paragraphs</label>
          <button
            type="button"
            onClick={() =>
              setAbout({ ...about, paragraphs: [...(about.paragraphs || []), ''] })
            }
            className="inline-flex items-center gap-1 text-xs text-[#A3E635] hover:underline"
          >
            <Plus size={13} /> Add Paragraph
          </button>
        </div>
        {(about.paragraphs || []).map((para, idx) => (
          <div key={idx} className="flex gap-2 items-start">
            <div className="flex-1">
              <TextAreaField
                label={`Paragraph ${idx + 1}`}
                value={para}
                onChange={(v) => updateParagraph(idx, v)}
                rows={2}
              />
            </div>
            <button
              type="button"
              onClick={() =>
                setAbout({
                  ...about,
                  paragraphs: about.paragraphs.filter((_, i) => i !== idx),
                })
              }
              className="mt-6 p-2 text-red-400 hover:bg-[#0A0A0A] rounded-lg"
              aria-label="Remove paragraph"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Highlights */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-[#EDEDED]">Highlight Cards</label>
          <button
            type="button"
            onClick={() =>
              setAbout({
                ...about,
                highlights: [...(about.highlights || []), { title: '', desc: '' }],
              })
            }
            className="inline-flex items-center gap-1 text-xs text-[#A3E635] hover:underline"
          >
            <Plus size={13} /> Add Highlight
          </button>
        </div>
        {(about.highlights || []).map((item, idx) => (
          <div
            key={idx}
            className="p-4 bg-[#0A0A0A] border border-[#262626] rounded-lg space-y-3"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs text-[#9CA3AF]">Card {idx + 1}</span>
              <button
                type="button"
                onClick={() =>
                  setAbout({
                    ...about,
                    highlights: about.highlights.filter((_, i) => i !== idx),
                  })
                }
                className="text-xs text-red-400 hover:underline"
              >
                Remove
              </button>
            </div>
            <InputField
              label="Title"
              value={item.title}
              onChange={(v) => updateHighlight(idx, 'title', v)}
            />
            <InputField
              label="Description"
              value={item.desc}
              onChange={(v) => updateHighlight(idx, 'desc', v)}
            />
          </div>
        ))}
      </div>

      {/* Quick Facts */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-[#EDEDED]">Quick Facts</label>
          <button
            type="button"
            onClick={() =>
              setAbout({ ...about, quickFacts: [...(about.quickFacts || []), ''] })
            }
            className="inline-flex items-center gap-1 text-xs text-[#A3E635] hover:underline"
          >
            <Plus size={13} /> Add Fact
          </button>
        </div>
        {(about.quickFacts || []).map((fact, idx) => (
          <div key={idx} className="flex gap-2">
            <input
              type="text"
              value={fact}
              onChange={(e) => updateFact(idx, e.target.value)}
              className="flex-1 px-4 py-2 bg-[#0A0A0A] border border-[#262626] rounded-lg text-sm text-[#EDEDED] focus:outline-none focus:border-[#A3E635]"
            />
            <button
              type="button"
              onClick={() =>
                setAbout({
                  ...about,
                  quickFacts: about.quickFacts.filter((_, i) => i !== idx),
                })
              }
              className="p-2 text-red-400 hover:bg-[#0A0A0A] rounded-lg"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      <FeedbackBanner feedback={feedback} />
      <SaveButton saving={saving} label="Save About Section" />
    </form>
  )
}
