'use client'

import { useState } from 'react'
import { Mail, Send, CheckCircle2, AlertCircle } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from '@/components/Icons'
import ScrollReveal from '@/components/ScrollReveal'
import { usePortfolio } from '@/components/PortfolioProvider'

function validate(form) {
  const errors = {}
  if (!form.name.trim()) errors.name = 'Name is required.'
  if (!form.email.trim()) errors.email = 'Email is required.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    errors.email = 'Enter a valid email address.'
  if (!form.subject.trim()) errors.subject = 'Subject is required.'
  if (form.message.trim().length < 20)
    errors.message = 'Message must be at least 20 characters.'
  return errors
}

function cleanDisplayUrl(url) {
  return (url || '').replace(/^https?:\/\/(www\.)?/, '')
}

export default function Contact() {
  const { contact } = usePortfolio()
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate(form)
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        setStatus('success')
        setForm({ name: '', email: '', subject: '', message: '' })
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
    setLoading(false)
  }

  return (
    <section id="contact" className="py-24 px-6 bg-[#0D0D0D]">
      <div className="max-w-5xl mx-auto">
        {/* Heading */}
        <ScrollReveal>
          <div className="mb-14 text-center">
            <p className="text-[#A3E635] text-sm font-medium tracking-widest uppercase mb-2">
              {contact.eyebrow}
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#EDEDED]">{contact.heading}</h2>
            <p className="text-[#9CA3AF] mt-3 max-w-md mx-auto text-sm">
              {contact.description}
            </p>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-2 gap-10">
          {/* Contact info */}
          <ScrollReveal delay={80}>
            <div className="space-y-5">
              {contact.email && (
                <ContactCard
                  icon={<Mail size={18} />}
                  label="Email"
                  value={contact.email}
                  href={`mailto:${contact.email}`}
                />
              )}
              {contact.linkedin && (
                <ContactCard
                  icon={<LinkedinIcon size={18} />}
                  label="LinkedIn"
                  value={cleanDisplayUrl(contact.linkedin)}
                  href={contact.linkedin}
                />
              )}
              {contact.github && (
                <ContactCard
                  icon={<GithubIcon size={18} />}
                  label="GitHub"
                  value={cleanDisplayUrl(contact.github)}
                  href={contact.github}
                />
              )}

              <div className="p-5 bg-[#171717] border border-[#262626] rounded-xl">
                <p className="text-sm text-[#9CA3AF] leading-relaxed">
                  📍 <span className="text-[#EDEDED]">{contact.location}</span><br />
                  🕐 {contact.availability}<br />
                  💬 {contact.responseTime}
                </p>
              </div>
            </div>
          </ScrollReveal>

          {/* Contact form */}
          <ScrollReveal delay={160}>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Field label="Name" name="name" type="text" placeholder="Your name" value={form.name} onChange={handleChange} error={errors.name} />
              <Field label="Email" name="email" type="email" placeholder="your@email.com" value={form.email} onChange={handleChange} error={errors.email} />
              <Field label="Subject" name="subject" type="text" placeholder="What is this about?" value={form.subject} onChange={handleChange} error={errors.subject} />
              <div>
                <label className="block text-sm text-[#9CA3AF] mb-1.5">Message</label>
                <textarea
                  name="message"
                  rows={5}
                  placeholder="Tell me more..."
                  value={form.message}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 bg-[#171717] border rounded-lg text-[#EDEDED] placeholder-[#9CA3AF]/50 text-sm resize-none focus:outline-none focus:border-[#A3E635] transition-colors ${
                    errors.message ? 'border-red-500' : 'border-[#262626]'
                  }`}
                />
                {errors.message && <p className="text-red-400 text-xs mt-1">{errors.message}</p>}
              </div>

              {status === 'success' && (
                <div className="flex items-center gap-2 text-[#A3E635] text-sm">
                  <CheckCircle2 size={16} /> Message sent! I will get back to you soon.
                </div>
              )}
              {status === 'error' && (
                <div className="flex items-center gap-2 text-red-400 text-sm">
                  <AlertCircle size={16} /> Something went wrong. Please try again or email directly.
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 bg-[#A3E635] text-black font-semibold rounded-lg hover:bg-[#84cc16] transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 text-sm"
              >
                {loading ? 'Sending…' : <><Send size={15} /> Send Message</>}
              </button>
            </form>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

function ContactCard({ icon, label, value, href }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-4 p-4 bg-[#171717] border border-[#262626] rounded-xl hover:border-[#A3E635]/40 transition-colors group"
    >
      <div className="text-[#A3E635] group-hover:scale-110 transition-transform">{icon}</div>
      <div>
        <p className="text-xs text-[#9CA3AF]">{label}</p>
        <p className="text-sm text-[#EDEDED] font-medium">{value}</p>
      </div>
    </a>
  )
}

function Field({ label, name, type, placeholder, value, onChange, error }) {
  return (
    <div>
      <label className="block text-sm text-[#9CA3AF] mb-1.5">{label}</label>
      <input
        type={type}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`w-full px-4 py-3 bg-[#171717] border rounded-lg text-[#EDEDED] placeholder-[#9CA3AF]/50 text-sm focus:outline-none focus:border-[#A3E635] transition-colors ${
          error ? 'border-red-500' : 'border-[#262626]'
        }`}
      />
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  )
}
