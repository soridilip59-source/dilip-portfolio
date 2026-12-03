'use client'

import ScrollReveal from '@/components/ScrollReveal'
import { usePortfolio } from '@/components/PortfolioProvider'

const levelColor = {
  Proficient: 'bg-[#A3E635]/20 text-[#A3E635] border-[#A3E635]/30',
  Intermediate: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Learning: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  Beginner: 'bg-[#9CA3AF]/10 text-[#9CA3AF] border-[#9CA3AF]/20',
}

export default function Skills() {
  const { skills } = usePortfolio()

  return (
    <section id="skills" className="py-24 px-6 bg-[#0D0D0D]">
      <div className="max-w-5xl mx-auto">
        {/* Heading */}
        <ScrollReveal>
          <div className="mb-14 text-center">
            <p className="text-[#A3E635] text-sm font-medium tracking-widest uppercase mb-2">
              What I Know
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#EDEDED]">
              Technical Skills
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid sm:grid-cols-2 gap-6">
          {(skills || []).map(({ category, items }, idx) => (
            <ScrollReveal key={category || idx} delay={idx * 90}>
              <div className="h-full p-6 bg-[#171717] border border-[#262626] rounded-xl hover:border-[#A3E635]/30 transition-colors">
                <h3 className="text-[#A3E635] font-semibold text-sm uppercase tracking-wider mb-5">
                  {category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(items || []).map(({ name, level }, i) => (
                    <span
                      key={`${name}-${i}`}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${levelColor[level] ?? levelColor['Beginner']}`}
                    >
                      {name}
                      <span className="opacity-60 text-[10px]">· {level}</span>
                    </span>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-8 flex flex-wrap gap-4 justify-center text-xs text-[#9CA3AF]">
          {Object.entries(levelColor).map(([level, cls]) => (
            <span key={level} className={`px-2 py-1 rounded border ${cls}`}>
              {level}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
