'use client'

import { useState, useEffect } from 'react'
import initialSettings from '@/data/settings.json'

export default function HeroBackground() {
  const [videoUrl, setVideoUrl] = useState(initialSettings.heroVideoUrl || '')
  const [opacity, setOpacity] = useState(initialSettings.heroVideoOpacity ?? 0.25)

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.settings) {
          setVideoUrl(data.settings.heroVideoUrl || '')
          setOpacity(data.settings.heroVideoOpacity ?? 0.25)
        }
      })
      .catch(() => {})
  }, [])

  if (!videoUrl) return null

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
      <video
        key={videoUrl}
        src={videoUrl}
        autoPlay
        loop
        muted
        playsInline
        style={{ opacity }}
        className="w-full h-full object-cover transition-opacity duration-700"
      />
      {/* Seamless dark blend into #0A0A0A */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/80 via-[#0A0A0A]/30 to-[#0A0A0A]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,#0A0A0A_90%)]" />
    </div>
  )
}
