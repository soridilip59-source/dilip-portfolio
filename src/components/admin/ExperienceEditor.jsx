'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { InputField, FeedbackBanner, SaveButton } from './AdminUI'

const TYPES = ['Employment', 'Internship', 'Facilitation']

export default function ExperienceEditor({ initialExperience, onSaveSection }) {
  const [items, setItems] = useState(initialExperience || [])
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    setItems(initialExperience || [])
  }, [initialExperience])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)
    const ok = await onSaveSection('experience', items)
    setSaving(false)
    setFeedback(
      ok
        ? { type: 'success', text: 'Experience section saved!' }
        : { type: 'error', text: 'Failed to save Experience.' }
    )
  }

  const updateItem = (idx, key, value) => {
    const next = [...items]
    next[idx] = { ...next[idx], [key]: value }
    setItems(next)
  }

  const addExperience = () => {
    setItems([
      {
        id: Date.now(),
        role: '',
        organization: '',
        duration: '',
        type: 'Employment',
        description: [''],
      },
      ...items,
    ])
  }

  return (
    <form
      onSubmit={handleSave}
      className="p-6 bg-[#171717] border border-[#262626] rounded-xl space-y-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Experience Timeline</h2>
        <button
          type="button"
          onClick={addExperience}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#262626] bg-[#0A0A0A] text-xs text-[#A3E635] hover:border-[#A3E635]"
        >
          <Plus size={13} /> Add Experience
        </button>
      </div>

      <div className="space-y-5">
        {items.map((exp, idx) => (
          <div
            key={exp.id || idx}
            className="p-4 bg-[#0A0A0A] border border-[#262626] rounded-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#A3E635]">
                Entry {idx + 1}
              </span>
              <button
                type="button"
                onClick={() => setItems(items.filter((_, i) => i !== idx))}
                className="inline-flex items-center gap-1 text-xs text-red-400 hover:underline"
              >
                <Trash2 size={13} /> Remove
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <InputField
                label="Role / Position"
                value={exp.role}
                onChange={(v) => updateItem(idx, 'role', v)}
              />
              <InputField
                label="Organization"
                value={exp.organization}
                onChange={(v) => updateItem(idx, 'organization', v)}
              />
              <InputField
                label="Duration"
                value={exp.duration}
                onChange={(v) => updateItem(idx, 'duration', v)}
              />
              <div>
                <label className="block text-xs text-[#9CA3AF] mb-1.5">Type</label>
                <select
                  value={exp.type || 'Employment'}
                  onChange={(e) => updateItem(idx, 'type', e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#171717] border border-[#262626] rounded-lg text-sm text-[#EDEDED] focus:outline-none focus:border-[#A3E635]"
                >
                  {TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-[#9CA3AF]">Key Points</label>
                <button
                  type="button"
                  onClick={() =>
                    updateItem(idx, 'description', [...(exp.description || []), ''])
                  }
                  className="text-xs text-[#A3E635] hover:underline"
                >
                  + Add Point
                </button>
              </div>
              {(exp.description || []).map((pt, ptIdx) => (
                <div key={ptIdx} className="flex gap-2">
                  <input
                    type="text"
                    value={pt}
                    onChange={(e) => {
                      const nextDesc = [...exp.description]
                      nextDesc[ptIdx] = e.target.value
                      updateItem(idx, 'description', nextDesc)
                    }}
                    className="flex-1 px-3 py-2 bg-[#171717] border border-[#262626] rounded-lg text-xs text-[#EDEDED] focus:outline-none focus:border-[#A3E635]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateItem(
                        idx,
                        'description',
                        exp.description.filter((_, i) => i !== ptIdx)
                      )
                    }
                    className="p-2 text-red-400 hover:bg-[#171717] rounded-lg"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <FeedbackBanner feedback={feedback} />
      <SaveButton saving={saving} label="Save Experience" />
    </form>
  )
}
