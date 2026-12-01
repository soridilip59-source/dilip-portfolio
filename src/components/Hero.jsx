import { Mail, ArrowDown } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from '@/components/Icons'
import HeroBackground from '@/components/HeroBackground'

export default function Hero() {
  return (
    <section
      id="home"
      className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden"
    >
      {/* Looping background video (Cloudinary / local) */}
      <HeroBackground />

      {/* Background gradient blob */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#A3E635]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-3xl w-full text-center relative z-10">
        {/* Greeting */}
        <p className="text-[#A3E635] text-sm font-medium tracking-widest uppercase mb-4">
          👋 Hello, I am
        </p>

        {/* Name */}
        <h1 className="text-5xl md:text-7xl font-bold text-[#EDEDED] leading-tight mb-4">
          Dilip Kumar
          <span className="text-[#A3E635]"> Sori</span>
        </h1>

        {/* Title */}
        <p className="text-xl md:text-2xl text-[#9CA3AF] mb-6">
          Full-Stack Developer{' '}
          <span className="text-[#262626]">|</span>{' '}
          <span className="text-[#A3E635]/80">AI/ML Enthusiast</span>
        </p>

        {/* Bio */}
        <p className="text-[#9CA3AF] text-base md:text-lg max-w-xl mx-auto leading-relaxed mb-10">
          I build modern web applications and explore AI/ML. Passionate about
          creating solutions that make a real difference in education and
          community development.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
          <a
            href="#projects"
            className="px-6 py-3 bg-[#A3E635] text-black font-semibold rounded-lg hover:bg-[#84cc16] transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] text-sm"
          >
            View Projects
          </a>
          <a
            href="/resumeofDilip2.pdf"
            download
            className="px-6 py-3 border border-[#262626] text-[#EDEDED] font-semibold rounded-lg hover:border-[#A3E635] hover:text-[#A3E635] transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] text-sm"
          >
            Download Resume
          </a>
        </div>

        {/* Social Links */}
        <div className="flex items-center justify-center gap-5">
          <a
            href="https://github.com/dilipkumarsori"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="text-[#9CA3AF] hover:text-[#A3E635] transition-colors"
          >
            <GithubIcon size={22} />
          </a>
          <a
            href="https://linkedin.com/in/dilipkumarsori"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="text-[#9CA3AF] hover:text-[#A3E635] transition-colors"
          >
            <LinkedinIcon size={22} />
          </a>
          <a
            href="mailto:dilip@example.com"
            aria-label="Email"
            className="text-[#9CA3AF] hover:text-[#A3E635] transition-colors"
          >
            <Mail size={22} />
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-[#9CA3AF]">
        <ArrowDown size={20} />
      </div>
    </section>
  )
}
