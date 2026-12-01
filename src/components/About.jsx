import { Code2, Brain, Users } from 'lucide-react'
import ScrollReveal from '@/components/ScrollReveal'

const highlights = [
  {
    icon: <Code2 size={22} className="text-[#A3E635]" />,
    title: 'Full-Stack Development',
    desc: 'Building end-to-end web applications with React, Next.js, Node.js, and MongoDB.',
  },
  {
    icon: <Brain size={22} className="text-[#A3E635]" />,
    title: 'AI / ML Exploration',
    desc: 'Learning machine learning fundamentals and integrating AI APIs like Mistral into real products.',
  },
  {
    icon: <Users size={22} className="text-[#A3E635]" />,
    title: 'Education & Community',
    desc: 'Former teacher with hands-on experience educating students in Chhattisgarh.',
  },
]

export default function About() {
  return (
    <section id="about" className="py-24 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Section heading */}
        <ScrollReveal>
          <div className="mb-14 text-center">
            <p className="text-[#A3E635] text-sm font-medium tracking-widest uppercase mb-2">
              About Me
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#EDEDED]">
              Who I Am
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-2 gap-12 items-start">
          {/* Bio */}
          <ScrollReveal delay={80}>
            <div>
            <p className="text-[#9CA3AF] leading-relaxed mb-5">
              Hi! I am <span className="text-[#EDEDED] font-medium">Dilip Kumar Sori</span>,
              a passionate Full-Stack Developer from Bacheli, Chhattisgarh, India.
              My journey into technology began through a curiosity about how software
              can solve real-world problems, especially in education and rural communities.
            </p>
            <p className="text-[#9CA3AF] leading-relaxed mb-5">
              I have worked as an Assistant Teacher and Academic Facilitator at NavGurukul,
              which gave me a deep appreciation for accessible education and the power of
              technology to bridge gaps. I now channel that passion into building
              Full-Stack web applications and exploring AI/ML.
            </p>
            <p className="text-[#9CA3AF] leading-relaxed mb-8">
              Currently I am sharpening my skills in <span className="text-[#A3E635]">Next.js</span>,{' '}
              <span className="text-[#A3E635]">Node.js</span>, and{' '}
              <span className="text-[#A3E635]">Machine Learning</span>, working toward
              remote developer roles and meaningful open-source contributions.
            </p>

            <div className="flex gap-4">
              <a
                href="/resumeofDilip2.pdf"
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
            {highlights.map(({ icon, title, desc }) => (
              <div
                key={title}
                className="flex gap-4 p-5 bg-[#171717] border border-[#262626] rounded-xl hover:border-[#A3E635]/40 transition-colors"
              >
                <div className="mt-0.5 shrink-0">{icon}</div>
                <div>
                  <h3 className="text-[#EDEDED] font-semibold mb-1">{title}</h3>
                  <p className="text-[#9CA3AF] text-sm leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}

            {/* Quick facts */}
            <div className="p-5 bg-[#171717] border border-[#262626] rounded-xl">
              <h3 className="text-[#EDEDED] font-semibold mb-3">Quick Facts</h3>
              <ul className="space-y-2 text-sm text-[#9CA3AF]">
                <li>📍 Bacheli, Chhattisgarh, India</li>
                <li>🎓 D.El.Ed & ADCA Qualified</li>
                <li>🏆 CTET Primary & CG TET Middle Qualified</li>
                <li>🌐 EF SET English B2 (Score: 55)</li>
                <li>💼 Open to remote & freelance opportunities</li>
              </ul>
            </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}
