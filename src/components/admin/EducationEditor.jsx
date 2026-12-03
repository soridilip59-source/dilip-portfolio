'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { InputField, FeedbackBanner, SaveButton } from './AdminUI'

export default function EducationEditor({
  initialEducation,
  initialAchievements,
  onSavePortfolio,
}) {
  const [education, setEducation] = useState(initialEducation || [])
  const [achievements, setAchievements] = useState(initialAchievements || [])
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    setEducation(initialEducation || [])
    setAchievements(initialAchievements || [])
  }, [initialEducation, initialAchievements])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)
    const ok = await onSavePortfolio({ education, achievements })
    setSaving(false)
    setFeedback(
      ok
        ? { type: 'success', text: 'Education & Achievements saved!' }
        : { type: 'error', text: 'Failed to save changes.' }
    )
  }

  const updateEdu = (idx, key, val) => {
    const next = [...education]
    next[idx] = { ...next[idx], [key]: val }
    setEducation(next)
  }

  const updateAch = (idx, key, val) => {
    const next = [...achievements]
    next[idx] = { ...next[idx], [key]: val }
    setAchievements(next)
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {/* Education */}
      <div className="p-6 bg-[#171717] border border-[#262626] rounded-xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Education</h2>
          <button
            type="button"
            onClick={() =>
              setEducation([
                { id: Date.now(), degree: '', institution: '', year: '', status: 'Completed' },
                ...education,
              ])
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#262626] bg-[#0A0A0A] text-xs text-[#A3E635] hover:border-[#A3E635]"
          >
            <Plus size={13} /> Add Qualification
          </button>
        </div>

        <div className="space-y-4">
          {education.map((item, idx) => (
            <div
              key={item.id || idx}
              className="p-4 bg-[#0A0A0A] border border-[#262626] rounded-xl space-y-3"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs text-[#A3E635]">Qualification {idx + 1}</span>
                <button
                  type="button"
                  onClick={() => setEducation(education.filter((_, i) => i !== idx))}
                  className="text-xs text-red-400 hover:underline inline-flex items-center gap-1"
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <InputField
                  label="Degree / Course"
                  value={item.degree}
                  onChange={(v) => updateEdu(idx, 'degree', v)}
                />
                <InputField
                  label="Institution"
                  value={item.institution}
                  onChange={(v) => updateEdu(idx, 'institution', v)}
                />
                <InputField
                  label="Year"
                  value={item.year}
                  onChange={(v) => updateEdu(idx, 'year', v)}
                />
                <div>
                  <label className="block text-xs text-[#9CA3AF] mb-1.5">Status</label>
                  <select
                    value={item.status || 'Completed'}
                    onChange={(e) => updateEdu(idx, 'status', e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#171717] border border-[#262626] rounded-lg text-sm text-[#EDEDED] focus:outline-none focus:border-[#A3E635]"
                  >
                    <option value="Completed">Completed</option>
                    <option value="Pursuing">Pursuing</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div className="p-6 bg-[#171717] border border-[#262626] rounded-xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Achievements</h2>
          <button
            type="button"
            onClick={() =>
              setAchievements([
                { id: Date.now(), title: '', description: '', icon: '🏆' },
                ...achievements,
              ])
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#262626] bg-[#0A0A0A] text-xs text-[#A3E635] hover:border-[#A3E635]"
          >
            <Plus size={13} /> Add Achievement
          </button>
        </div>

        <div className="space-y-4">
          {achievements.map((item, idx) => (
            <div
              key={item.id || idx}
              className="p-4 bg-[#0A0A0A] border border-[#262626] rounded-xl space-y-3"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs text-[#A3E635]">Achievement {idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    setAchievements(achievements.filter((_, i) => i !== idx))
                  }
                  className="text-xs text-red-400 hover:underline inline-flex items-center gap-1"
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>
              <div className="grid sm:grid-cols-4 gap-3">
                <InputField
                  label="Icon (Emoji)"
                  value={item.icon}
                  onChange={(v) => updateAch(idx, 'icon', v)}
                />
                <div className="sm:col-span-3">
                  <InputField
                    label="Title"
                    value={item.title}
                    onChange={(v) => updateAch(idx, 'title', v)}
                  />
                </div>
              </div>
              <InputField
                label="Description"
                value={item.description}
                onChange={(v) => updateAch(idx, 'description', v)}
              />
            </div>
          ))}
        </div>

        <FeedbackBanner feedback={feedback} />
        <SaveButton saving={saving} label="Save Education & Achievements" />
      </div>
    </form>
  )
}
