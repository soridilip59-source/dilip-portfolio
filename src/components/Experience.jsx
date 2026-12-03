'use client'

import ScrollReveal from '@/components/ScrollReveal'
import { usePortfolio } from '@/components/PortfolioProvider'

const typeBadge = {
  Employment: 'bg-[#A3E635]/10 text-[#A3E635] border-[#A3E635]/20',
  Internship: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Facilitation: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
}

export default function Experience() {
  const { experience } = usePortfolio()

  return (
    <section id="experience" className="py-24 px-6 bg-[#0D0D0D]">
      <div className="max-w-4xl mx-auto">
        {/* Heading */}
        <ScrollReveal>
          <div className="mb-14 text-center">
            <p className="text-[#A3E635] text-sm font-medium tracking-widest uppercase mb-2">
              Work History
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#EDEDED]">
              Experience
            </h2>
          </div>
        </ScrollReveal>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-5 top-0 bottom-0 w-px bg-[#262626]" />

          <div className="space-y-10">
            {(experience || []).map((exp, idx) => (
              <ScrollReveal key={exp.id || idx} delay={idx * 100}>
                <div className="relative pl-14">
                  {/* Dot */}
                  <div className="absolute left-3.5 top-1 w-3 h-3 rounded-full bg-[#A3E635] border-2 border-[#0D0D0D] shadow-[0_0_6px_#A3E635]" />

                  <div className="p-6 bg-[#171717] border border-[#262626] rounded-xl hover:border-[#A3E635]/30 transition-colors">
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                      <div>
                        <h3 className="text-[#EDEDED] font-semibold">{exp.role}</h3>
                        <p className="text-[#A3E635] text-sm">{exp.organization}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="text-[#9CA3AF] text-xs">{exp.duration}</span>
                        <span
                          className={`px-2 py-0.5 rounded border text-xs font-medium ${
                            typeBadge[exp.type] ?? typeBadge['Employment']
                          }`}
                        >
                          {exp.type}
                        </span>
                      </div>
                    </div>
                    <ul className="space-y-1.5">
                      {(exp.description || []).map((point, i) => (
                        <li key={i} className="flex gap-2 text-sm text-[#9CA3AF]">
                          <span className="text-[#A3E635] mt-0.5 shrink-0">▸</span>
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
