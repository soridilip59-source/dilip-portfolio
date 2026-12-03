'use client'

import { Code2, Brain, Users } from 'lucide-react'
import ScrollReveal from '@/components/ScrollReveal'
import { usePortfolio } from '@/components/PortfolioProvider'

const highlightIcons = [
  <Code2 key="code" size={22} className="text-[#A3E635]" />,
  <Brain key="brain" size={22} className="text-[#A3E635]" />,
  <Users key="users" size={22} className="text-[#A3E635]" />,
]

export default function About() {
  const { about, home } = usePortfolio()

  return (
    <section id="about" className="py-24 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Section heading */}
        <ScrollReveal>
          <div className="mb-14 text-center">
            <p className="text-[#A3E635] text-sm font-medium tracking-widest uppercase mb-2">
              {about.eyebrow}
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#EDEDED]">
              {about.heading}
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-2 gap-12 items-start">
          {/* Bio */}
          <ScrollReveal delay={80}>
            <div>
              {(about.paragraphs || []).map((para, idx) => (
                <p
                  key={idx}
                  className="text-[#9CA3AF] leading-relaxed mb-5 last:mb-8"
                >
                  {para}
                </p>
              ))}

              <div className="flex gap-4 mt-8">
                <a
                  href={home.resumeUrl || '/resumeofDilip2.pdf'}
                  download
                  className="px-5 py-2.5 bg-[#A3E635] text-black font-semibold rounded-lg hover:bg-[#84cc16] transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] text-sm"
                >
                  Download Resume
                </a>
                <a
                  href="#contact"
                  className="px-5 py-2.5 border border-[#262626] text-[#EDEDED] font-semibold rounded-lg hover:border-[#A3E635] hover:text-[#A3E635] transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] text-sm"
                >
                  Contact Me
                </a>
              </div>
            </div>
          </ScrollReveal>

          {/* Highlights */}
          <ScrollReveal delay={160}>
            <div className="flex flex-col gap-5">
              {(about.highlights || []).map(({ title, desc }, idx) => (
                <div
                  key={idx}
                  className="flex gap-4 p-5 bg-[#171717] border border-[#262626] rounded-xl hover:border-[#A3E635]/40 transition-colors"
                >
                  <div className="mt-0.5 shrink-0">
                    {highlightIcons[idx % highlightIcons.length]}
                  </div>
                  <div>
                    <h3 className="text-[#EDEDED] font-semibold mb-1">{title}</h3>
                    <p className="text-[#9CA3AF] text-sm leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}

              {/* Quick facts */}
              {(about.quickFacts || []).length > 0 && (
                <div className="p-5 bg-[#171717] border border-[#262626] rounded-xl">
                  <h3 className="text-[#EDEDED] font-semibold mb-3">Quick Facts</h3>
                  <ul className="space-y-2 text-sm text-[#9CA3AF]">
                    {about.quickFacts.map((fact, idx) => (
                      <li key={idx}>{fact}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}
