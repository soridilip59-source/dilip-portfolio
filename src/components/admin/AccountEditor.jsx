'use client'

import { useState } from 'react'
import { InputField, FeedbackBanner, SaveButton } from './AdminUI'

export default function AccountEditor({ currentEmail, onEmailUpdated }) {
  const [newEmail, setNewEmail] = useState(currentEmail || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)

    try {
      const res = await fetch('/api/auth/account', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newEmail, currentPassword, newPassword }),
      })
      const data = await res.json()

      if (res.ok) {
        setFeedback({
          type: 'success',
          text: data.message || 'Credentials updated!',
        })
        setCurrentPassword('')
        setNewPassword('')
        if (onEmailUpdated && data.user?.email) onEmailUpdated(data.user.email)
      } else {
        setFeedback({ type: 'error', text: data.error || 'Update failed.' })
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while updating.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 bg-[#171717] border border-[#262626] rounded-xl space-y-4 max-w-xl"
    >
      <h2 className="text-lg font-semibold">Admin Login Credentials</h2>
      <p className="text-xs text-[#9CA3AF]">
        Update your Admin Email and Password stored in MongoDB. (If MongoDB is not connected yet, update <code>ADMIN_EMAIL</code> and <code>ADMIN_PASSWORD</code> in <code>.env.local</code>.)
      </p>

      <InputField
        label="Admin Email"
        type="email"
        value={newEmail}
        onChange={setNewEmail}
      />
      <InputField
        label="Current Password *"
        type="password"
        value={currentPassword}
        onChange={setCurrentPassword}
        placeholder="Enter current password"
      />
      <InputField
        label="New Password (min 6 chars, optional)"
        type="password"
        value={newPassword}
        onChange={setNewPassword}
        placeholder="Leave blank to keep current password"
      />

      <FeedbackBanner feedback={feedback} />
      <SaveButton saving={saving} label="Update Credentials" />
    </form>
  )
}
