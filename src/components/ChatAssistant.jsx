'use client'

import { useState, useRef, useEffect } from 'react'
import { MessageSquare, X, Send, Sparkles, Loader2 } from 'lucide-react'

const SUGGESTED_QUESTIONS = [
  "What are Dilip's skills?",
  'Tell me about his projects',
  'What is his teaching experience?',
  'Is he open to remote roles?',
]

export default function ChatAssistant() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        "Hi! I'm Dilip's AI assistant powered by Mistral AI. Ask me anything about his skills, projects, experience, or education!",
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text) => {
    const trimmed = (text ?? input).trim()
    if (!trimmed || loading) return

    const userMsg = { role: 'user', content: trimmed }
    const nextMessages = [...messages, userMsg]
    setMessages(nextMessages)
    setInput('')
    setLoading(true)

    try {
      // Send conversation history excluding the initial greeting
      const apiMessages = nextMessages
        .slice(1)
        .map(({ role, content }) => ({ role, content }))

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      })

      const data = await res.json()
      if (res.ok && data.reply) {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }])
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content:
              data.error ||
              'Sorry, I could not reach Mistral AI right now. Please try again later.',
          },
        ])
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Network error. Please check your connection and try again.',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    sendMessage()
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Window */}
      {open && (
        <div className="mb-3 w-[340px] sm:w-[380px] h-[480px] bg-[#171717] border border-[#262626] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 bg-[#0A0A0A] border-b border-[#262626] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-[#A3E635]" />
              <div>
                <p className="text-sm font-semibold text-[#EDEDED]">
                  Ask Dilip&apos;s AI
                </p>
                <p className="text-[11px] text-[#9CA3AF]">Powered by Mistral AI</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="text-[#9CA3AF] hover:text-[#EDEDED] transition-colors p-1"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[82%] px-3.5 py-2.5 rounded-xl text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#A3E635] text-black font-medium rounded-br-sm'
                      : 'bg-[#0A0A0A] border border-[#262626] text-[#EDEDED] rounded-bl-sm'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-[#262626] text-[#9CA3AF] text-xs flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin text-[#A3E635]" />
                  Thinking…
                </div>
              </div>
            )}

            {/* Quick suggestions on first open */}
            {messages.length === 1 && !loading && (
              <div className="pt-2 flex flex-wrap gap-1.5">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="text-[11px] px-2.5 py-1.5 rounded-lg bg-[#0A0A0A] border border-[#262626] text-[#9CA3AF] hover:border-[#A3E635]/50 hover:text-[#A3E635] transition-colors text-left"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-[#0A0A0A] border-t border-[#262626] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Dilip..."
              className="flex-1 px-3 py-2 bg-[#171717] border border-[#262626] rounded-lg text-xs text-[#EDEDED] placeholder-[#9CA3AF]/60 focus:outline-none focus:border-[#A3E635] transition-colors"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="p-2 bg-[#A3E635] text-black rounded-lg hover:bg-[#84cc16] transition-colors disabled:opacity-50"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setOpen(!open)}
        aria-label="Toggle AI chat assistant"
        className="ml-auto flex items-center gap-2 px-4 py-3 rounded-full bg-[#A3E635] text-black font-semibold text-sm shadow-lg hover:bg-[#84cc16] transition-all hover:scale-105"
      >
        {open ? <X size={18} /> : <MessageSquare size={18} />}
        <span className="hidden sm:inline">{open ? 'Close' : 'Ask AI'}</span>
      </button>
    </div>
  )
}
