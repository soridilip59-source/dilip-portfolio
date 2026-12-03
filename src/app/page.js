import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import About from '@/components/About'
import Skills from '@/components/Skills'
import Projects from '@/components/Projects'
import Experience from '@/components/Experience'
import Education from '@/components/Education'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import ChatAssistant from '@/components/ChatAssistant'
import { PortfolioProvider } from '@/components/PortfolioProvider'

export default function Home() {
  return (
    <PortfolioProvider>
      <div className="min-h-screen bg-[#0A0A0A] text-[#EDEDED]">
        <Navbar />
        <main>
          <Hero />
          <About />
          <Skills />
          <Projects />
          <Experience />
          <Education />
          <Contact />
        </main>
        <Footer />
        <ChatAssistant />
      </div>
    </PortfolioProvider>
  )
}
