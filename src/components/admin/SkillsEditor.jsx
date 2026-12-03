'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { FeedbackBanner, SaveButton } from './AdminUI'

const LEVELS = ['Proficient', 'Intermediate', 'Learning', 'Beginner']

export default function SkillsEditor({ initialSkills, onSaveSection }) {
  const [skills, setSkills] = useState(initialSkills || [])
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    setSkills(initialSkills || [])
  }, [initialSkills])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)
    const ok = await onSaveSection('skills', skills)
    setSaving(false)
    setFeedback(
      ok
        ? { type: 'success', text: 'Skills saved!' }
        : { type: 'error', text: 'Failed to save Skills.' }
    )
  }

  const updateCategoryName = (catIdx, category) => {
    const next = [...skills]
    next[catIdx] = { ...next[catIdx], category }
    setSkills(next)
  }

  const addSkill = (catIdx) => {
    const next = [...skills]
    next[catIdx] = {
      ...next[catIdx],
      items: [...(next[catIdx].items || []), { name: '', level: 'Intermediate' }],
    }
    setSkills(next)
  }

  const updateSkill = (catIdx, itemIdx, key, value) => {
    const next = [...skills]
    const items = [...(next[catIdx].items || [])]
    items[itemIdx] = { ...items[itemIdx], [key]: value }
    next[catIdx] = { ...next[catIdx], items }
    setSkills(next)
  }

  const removeSkill = (catIdx, itemIdx) => {
    const next = [...skills]
    next[catIdx] = {
      ...next[catIdx],
      items: next[catIdx].items.filter((_, i) => i !== itemIdx),
    }
    setSkills(next)
  }

  return (
    <form
      onSubmit={handleSave}
      className="p-6 bg-[#171717] border border-[#262626] rounded-xl space-y-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Technical Skills</h2>
        <button
          type="button"
          onClick={() =>
            setSkills([...skills, { category: 'New Category', items: [] }])
          }
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#262626] bg-[#0A0A0A] text-xs text-[#A3E635] hover:border-[#A3E635]"
        >
          <Plus size={13} /> Add Category
        </button>
      </div>

      <div className="space-y-5">
        {skills.map((group, catIdx) => (
          <div
            key={catIdx}
            className="p-4 bg-[#0A0A0A] border border-[#262626] rounded-xl space-y-3"
          >
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={group.category}
                onChange={(e) => updateCategoryName(catIdx, e.target.value)}
                placeholder="Category name"
                className="flex-1 px-3 py-2 bg-[#171717] border border-[#262626] rounded-lg text-sm font-semibold text-[#A3E635] focus:outline-none focus:border-[#A3E635]"
              />
              <button
                type="button"
                onClick={() => addSkill(catIdx)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#262626] bg-[#171717] text-xs text-[#EDEDED] hover:border-[#A3E635] hover:text-[#A3E635]"
              >
                <Plus size={13} /> Skill
              </button>
              <button
                type="button"
                onClick={() => setSkills(skills.filter((_, i) => i !== catIdx))}
                className="p-2 text-red-400 hover:bg-[#171717] rounded-lg"
                aria-label="Remove category"
              >
                <Trash2 size={14} />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              {(group.items || []).map((item, itemIdx) => (
                <div key={itemIdx} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) =>
                      updateSkill(catIdx, itemIdx, 'name', e.target.value)
                    }
                    placeholder="Skill name"
                    className="flex-1 px-3 py-2 bg-[#171717] border border-[#262626] rounded-lg text-xs text-[#EDEDED] focus:outline-none focus:border-[#A3E635]"
                  />
                  <select
                    value={item.level}
                    onChange={(e) =>
                      updateSkill(catIdx, itemIdx, 'level', e.target.value)
                    }
                    className="px-2.5 py-2 bg-[#171717] border border-[#262626] rounded-lg text-xs text-[#EDEDED] focus:outline-none focus:border-[#A3E635]"
                  >
                    {LEVELS.map((lv) => (
                      <option key={lv} value={lv}>
                        {lv}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => removeSkill(catIdx, itemIdx)}
                    className="p-1.5 text-red-400 hover:bg-[#171717] rounded"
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
      <SaveButton saving={saving} label="Save Skills" />
    </form>
  )
}
