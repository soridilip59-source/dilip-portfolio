import { CheckCircle2, AlertCircle, Loader2, Save } from 'lucide-react'

export function InputField({ label, value, onChange, placeholder = '', type = 'text' }) {
  return (
    <div>
      <label className="block text-xs text-[#9CA3AF] mb-1.5">{label}</label>
      <input
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 bg-[#0A0A0A] border border-[#262626] rounded-lg text-sm text-[#EDEDED] focus:outline-none focus:border-[#A3E635]"
      />
    </div>
  )
}

export function TextAreaField({ label, value, onChange, placeholder = '', rows = 3 }) {
  return (
    <div>
      <label className="block text-xs text-[#9CA3AF] mb-1.5">{label}</label>
      <textarea
        rows={rows}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 bg-[#0A0A0A] border border-[#262626] rounded-lg text-sm text-[#EDEDED] resize-y focus:outline-none focus:border-[#A3E635]"
      />
    </div>
  )
}

export function FeedbackBanner({ feedback }) {
  if (!feedback) return null
  return (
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
  )
}

export function SaveButton({ saving, label = 'Save Changes', onClick, type = 'submit' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={saving}
      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#A3E635] text-black font-semibold rounded-lg hover:bg-[#84cc16] transition-all duration-300 disabled:opacity-60 text-xs sm:text-sm"
    >
      {saving ? (
        <>
          <Loader2 size={15} className="animate-spin" /> Saving…
        </>
      ) : (
        <>
          <Save size={15} /> {label}
        </>
      )}
    </button>
  )
}
