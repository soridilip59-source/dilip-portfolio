'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ExternalLink, Settings2 } from 'lucide-react'
import { GithubIcon } from '@/components/Icons'
import initialProjects from '@/data/projects.json'
import ScrollReveal from '@/components/ScrollReveal'
import { isVideoUrl } from '@/lib/media'

function safeExternalHref(url) {
  if (!url) return ''
  const trimmed = String(url).trim()
  return /^https?:\/\//i.test(trimmed) ? trimmed : ''
}

const statusColor = {
  Planned: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  'In Development': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Completed: 'bg-[#A3E635]/10 text-[#A3E635] border-[#A3E635]/20',
}

export default function Projects() {
  const [projects, setProjects] = useState(initialProjects)

  useEffect(() => {
    fetch('/api/projects')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.projects) setProjects(data.projects)
      })
      .catch(() => {})
  }, [])

  return (
    <section id="projects" className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Heading */}
        <ScrollReveal>
          <div className="mb-14 text-center">
            <p className="text-[#A3E635] text-sm font-medium tracking-widest uppercase mb-2">
              What I Build
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#EDEDED]">
              Projects
            </h2>
            <div className="mt-4 flex justify-center">
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#262626] bg-[#171717] text-xs font-medium text-[#9CA3AF] hover:border-[#A3E635] hover:text-[#A3E635] transition-all duration-300"
              >
                <Settings2 size={14} />
                Manage Projects
              </Link>
            </div>
          </div>
        </ScrollReveal>

        <div className="grid sm:grid-cols-2 gap-6">
          {projects.map((project, idx) => (
            <ScrollReveal key={project.id} delay={idx * 90}>
              <div className="h-full flex flex-col bg-[#171717] border border-[#262626] rounded-xl hover:border-[#A3E635]/40 transition-all duration-300 group overflow-hidden">
                {project.image && (
                  <div className="relative w-full h-52 bg-[#0A0A0A] overflow-hidden">
                    {isVideoUrl(project.image) ? (
                      <video
                        src={project.image}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-95 group-hover:scale-105 transition-all duration-500"
                      />
                    ) : (
                      <img
                        src={project.image}
                        alt={project.title}
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-95 group-hover:scale-105 transition-all duration-500"
                      />
                    )}
                    {/* Seamless dark blend into card surface */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-[#171717]/40 to-transparent pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#171717]/30 via-transparent to-[#171717]/30 pointer-events-none" />
                  </div>
                )}

                <div className="p-6 flex flex-col flex-1">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-[#EDEDED] font-semibold text-lg group-hover:text-[#A3E635] transition-colors">
                      {project.title}
                    </h3>
                    <span
                      className={`px-2.5 py-1 rounded-lg border text-xs font-medium shrink-0 ml-3 ${
                        statusColor[project.status] ?? statusColor['Planned']
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-[#9CA3AF] text-sm leading-relaxed mb-5 flex-1">
                    {project.description}
                  </p>

                  {/* Tech tags */}
                  <div className="flex flex-wrap gap-2 mb-5">
                    {(project.technologies || []).map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 bg-[#0A0A0A] border border-[#262626] rounded-md text-xs text-[#9CA3AF]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Links */}
                  <div className="flex gap-3">
                    {safeExternalHref(project.github) ? (
                      <a
                        href={safeExternalHref(project.github)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs text-[#9CA3AF] hover:text-[#A3E635] transition-colors"
                      >
                        <GithubIcon size={14} /> GitHub
                      </a>
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs text-[#9CA3AF]/40 cursor-not-allowed">
                        <GithubIcon size={14} /> GitHub (coming soon)
                      </span>
                    )}
                    {safeExternalHref(project.live) && (
                      <a
                        href={safeExternalHref(project.live)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs text-[#9CA3AF] hover:text-[#A3E635] transition-colors"
                      >
                        <ExternalLink size={14} /> Live Demo
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
