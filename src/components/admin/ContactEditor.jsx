'use client'

import { useState, useEffect } from 'react'
import { InputField, TextAreaField, FeedbackBanner, SaveButton } from './AdminUI'

export default function ContactEditor({ initialContact, onSaveSection }) {
  const [contact, setContact] = useState(initialContact || {})
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    setContact(initialContact || {})
  }, [initialContact])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)
    const ok = await onSaveSection('contact', contact)
    setSaving(false)
    setFeedback(
      ok
        ? { type: 'success', text: 'Contact section saved!' }
        : { type: 'error', text: 'Failed to save Contact section.' }
    )
  }

  return (
    <form
      onSubmit={handleSave}
      className="p-6 bg-[#171717] border border-[#262626] rounded-xl space-y-4"
    >
      <h2 className="text-lg font-semibold">Contact Section</h2>

      <div className="grid sm:grid-cols-2 gap-4">
        <InputField
          label="Eyebrow"
          value={contact.eyebrow}
          onChange={(v) => setContact({ ...contact, eyebrow: v })}
        />
        <InputField
          label="Heading"
          value={contact.heading}
          onChange={(v) => setContact({ ...contact, heading: v })}
        />
      </div>

      <TextAreaField
        label="Description"
        value={contact.description}
        onChange={(v) => setContact({ ...contact, description: v })}
        rows={2}
      />

      <div className="grid sm:grid-cols-3 gap-4">
        <InputField
          label="Email"
          type="email"
          value={contact.email}
          onChange={(v) => setContact({ ...contact, email: v })}
        />
        <InputField
          label="LinkedIn URL"
          value={contact.linkedin}
          onChange={(v) => setContact({ ...contact, linkedin: v })}
        />
        <InputField
          label="GitHub URL"
          value={contact.github}
          onChange={(v) => setContact({ ...contact, github: v })}
        />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <InputField
          label="Location"
          value={contact.location}
          onChange={(v) => setContact({ ...contact, location: v })}
        />
        <InputField
          label="Availability"
          value={contact.availability}
          onChange={(v) => setContact({ ...contact, availability: v })}
        />
        <InputField
          label="Response Time"
          value={contact.responseTime}
          onChange={(v) => setContact({ ...contact, responseTime: v })}
        />
      </div>

      <FeedbackBanner feedback={feedback} />
      <SaveButton saving={saving} label="Save Contact Section" />
    </form>
  )
}
