'use client'

import { useEffect, useRef, useState } from 'react'

export default function ScrollReveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Hide-and-seek: reveal when entering viewport, hide when leaving
        setVisible(entry.isIntersecting)
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const hiddenTransform =
    direction === 'up'
      ? 'translate-y-7 scale-[0.98]'
      : direction === 'down'
        ? '-translate-y-7 scale-[0.98]'
        : 'scale-[0.97]'

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${visible ? delay : 0}ms` }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
        visible
          ? 'opacity-100 translate-y-0 scale-100 blur-0'
          : `opacity-0 ${hiddenTransform} blur-[2px]`
      } ${className}`}
    >
      {children}
    </div>
  )
}
