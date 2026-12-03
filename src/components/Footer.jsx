'use client'

import Link from 'next/link'
import { Mail, Heart, Lock } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from '@/components/Icons'
import { usePortfolio } from '@/components/PortfolioProvider'

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Education', href: '#education' },
  { label: 'Contact', href: '#contact' },
]

export default function Footer() {
  const { home } = usePortfolio()

  return (
    <footer className="border-t border-[#262626] bg-[#0A0A0A] py-10 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand */}
          <div>
            <p className="text-xl font-bold text-[#EDEDED]">
              DK<span className="text-[#A3E635]">.</span>
            </p>
            <p className="text-xs text-[#9CA3AF] mt-1">
              {home.title} · {home.subtitle}
            </p>
          </div>

          {/* Nav */}
          <ul className="flex flex-wrap justify-center gap-5">
            {navLinks.map(({ label, href }) => (
              <li key={href}>
                <a
                  href={href}
                  className="text-xs text-[#9CA3AF] hover:text-[#A3E635] transition-colors"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>

          {/* Social */}
          <div className="flex gap-4">
            {home.github && (
              <a href={home.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="text-[#9CA3AF] hover:text-[#A3E635] transition-colors">
                <GithubIcon size={18} />
              </a>
            )}
            {home.linkedin && (
              <a href={home.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-[#9CA3AF] hover:text-[#A3E635] transition-colors">
                <LinkedinIcon size={18} />
              </a>
            )}
            {home.email && (
              <a href={`mailto:${home.email}`} aria-label="Email" className="text-[#9CA3AF] hover:text-[#A3E635] transition-colors">
                <Mail size={18} />
              </a>
            )}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#1a1a1a] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-[#9CA3AF] flex items-center justify-center gap-1">
            © 2026 {home.firstName} {home.lastName}. Built with
            <Heart size={12} className="text-[#A3E635] fill-[#A3E635]" />
            using Next.js &amp; Tailwind CSS.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs text-[#9CA3AF]/70 hover:text-[#A3E635] transition-colors"
          >
            <Lock size={12} /> Admin
          </Link>
        </div>
      </div>
    </footer>
  )
}
