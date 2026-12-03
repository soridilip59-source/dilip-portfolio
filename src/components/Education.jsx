'use client'

import { GraduationCap, Trophy } from 'lucide-react'
import ScrollReveal from '@/components/ScrollReveal'
import { usePortfolio } from '@/components/PortfolioProvider'

const statusStyle = {
  Completed: 'text-[#A3E635]',
  Pursuing: 'text-yellow-400',
}

export default function Education() {
  const { education, achievements } = usePortfolio()

  return (
    <section id="education" className="py-24 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Heading */}
        <ScrollReveal>
          <div className="mb-14 text-center">
            <p className="text-[#A3E635] text-sm font-medium tracking-widest uppercase mb-2">
              Academic Background
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#EDEDED]">
              Education &amp; Achievements
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-2 gap-10">
          {/* Education */}
          <ScrollReveal delay={80}>
            <div>
              <div className="flex items-center gap-2 mb-6">
                <GraduationCap size={20} className="text-[#A3E635]" />
                <h3 className="text-[#EDEDED] font-semibold text-lg">Education</h3>
              </div>
              <div className="space-y-3">
                {(education || []).map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-4 bg-[#171717] border border-[#262626] rounded-xl hover:border-[#A3E635]/30 transition-colors"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <p className="text-[#EDEDED] font-medium text-sm">{item.degree}</p>
                        {item.institution && (
                          <p className="text-[#9CA3AF] text-xs mt-0.5">{item.institution}</p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        {item.year && (
                          <p className="text-[#9CA3AF] text-xs">{item.year}</p>
                        )}
                        <p
                          className={`text-xs font-medium mt-0.5 ${
                            statusStyle[item.status] ?? 'text-[#9CA3AF]'
                          }`}
                        >
                          {item.status}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Achievements */}
          <ScrollReveal delay={160}>
            <div>
              <div className="flex items-center gap-2 mb-6">
                <Trophy size={20} className="text-[#A3E635]" />
                <h3 className="text-[#EDEDED] font-semibold text-lg">Achievements</h3>
              </div>
              <div className="space-y-4">
                {(achievements || []).map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-5 bg-[#171717] border border-[#262626] rounded-xl hover:border-[#A3E635]/30 transition-colors"
                  >
                    <div className="flex gap-3 items-start">
                      <span className="text-2xl">{item.icon || '🏆'}</span>
                      <div>
                        <h4 className="text-[#EDEDED] font-semibold text-sm mb-1">
                          {item.title}
                        </h4>
                        <p className="text-[#9CA3AF] text-xs leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}
