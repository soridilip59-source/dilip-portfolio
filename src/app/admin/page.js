'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Loader2,
  LogOut,
  Database,
  Home,
  User,
  Wrench,
  FolderGit2,
  Briefcase,
  GraduationCap,
  Mail,
  KeyRound,
} from 'lucide-react'
import HomeEditor from '@/components/admin/HomeEditor'
import AboutEditor from '@/components/admin/AboutEditor'
import SkillsEditor from '@/components/admin/SkillsEditor'
import ProjectsEditor from '@/components/admin/ProjectsEditor'
import ExperienceEditor from '@/components/admin/ExperienceEditor'
import EducationEditor from '@/components/admin/EducationEditor'
import ContactEditor from '@/components/admin/ContactEditor'
import AccountEditor from '@/components/admin/AccountEditor'

const TABS = [
  { id: 'home', label: 'Home & Video', icon: Home },
  { id: 'about', label: 'About', icon: User },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'contact', label: 'Contact', icon: Mail },
  { id: 'account', label: 'Account', icon: KeyRound },
]

export default function AdminPortalPage() {
  const router = useRouter()
  const [authChecked, setAuthChecked] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')
  const [storageMode, setStorageMode] = useState('local')
  const [activeTab, setActiveTab] = useState('home')
  const [portfolio, setPortfolio] = useState(null)

  const loadPortfolio = async () => {
    try {
      const res = await fetch('/api/portfolio')
      const data = await res.json()
      if (data?.portfolio) setPortfolio(data.portfolio)
      if (data?.storage) setStorageMode(data.storage)
    } catch {}
  }

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (!res.ok) {
          router.replace('/login')
          return null
        }
        return res.json()
      })
      .then((data) => {
        if (data?.authenticated) {
          setAuthChecked(true)
          setAdminEmail(data.user?.email || '')
          if (data.dbConnected) setStorageMode('mongodb')
          loadPortfolio()
        }
      })
      .catch(() => router.replace('/login'))
  }, [router])

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  const saveSection = async (section, value) => {
    try {
      const res = await fetch('/api/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section, value }),
      })
      const data = await res.json()
      if (res.ok && data.portfolio) {
        setPortfolio(data.portfolio)
        if (data.storage) setStorageMode(data.storage)
        return true
      }
      return false
    } catch {
      return false
    }
  }

  const savePortfolioPartial = async (partial) => {
    try {
      const res = await fetch('/api/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ portfolio: partial }),
      })
      const data = await res.json()
      if (res.ok && data.portfolio) {
        setPortfolio(data.portfolio)
        if (data.storage) setStorageMode(data.storage)
        return true
      }
      return false
    } catch {
      return false
    }
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-[#9CA3AF] flex items-center justify-center text-sm">
        <Loader2 size={18} className="animate-spin text-[#A3E635] mr-2" />
        Checking session…
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#EDEDED] py-10 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-[#A3E635] text-xs font-medium tracking-widest uppercase mb-1">
              Portfolio CMS
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold">Admin Portal</h1>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium ${
                  storageMode === 'mongodb'
                    ? 'bg-[#A3E635]/10 text-[#A3E635] border-[#A3E635]/30'
                    : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                }`}
              >
                <Database size={11} />
                {storageMode === 'mongodb' ? 'MongoDB Connected' : 'Local JSON Fallback'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#262626] bg-[#171717] rounded-lg text-sm text-[#EDEDED] hover:border-[#A3E635] hover:text-[#A3E635] transition-all"
            >
              <ArrowLeft size={16} /> View Portfolio
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#262626] bg-[#171717] rounded-lg text-sm text-red-400 hover:border-red-500/50 transition-all"
            >
              <LogOut size={15} /> Logout
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 pb-4 border-b border-[#262626]">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all ${
                  active
                    ? 'bg-[#A3E635] text-black font-semibold'
                    : 'bg-[#171717] border border-[#262626] text-[#9CA3AF] hover:border-[#A3E635]/40 hover:text-[#EDEDED]'
                }`}
              >
                <Icon size={14} />
                {label}
              </button>
            )
          })}
        </div>

        {/* Active Tab Editor */}
        {!portfolio && activeTab !== 'projects' && activeTab !== 'account' ? (
          <div className="flex items-center gap-2 text-sm text-[#9CA3AF]">
            <Loader2 size={16} className="animate-spin text-[#A3E635]" />
            Loading portfolio content…
          </div>
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeEditor
                initialHome={portfolio?.home}
                onSaveSection={saveSection}
              />
            )}
            {activeTab === 'about' && (
              <AboutEditor
                initialAbout={portfolio?.about}
                onSaveSection={saveSection}
              />
            )}
            {activeTab === 'skills' && (
              <SkillsEditor
                initialSkills={portfolio?.skills}
                onSaveSection={saveSection}
              />
            )}
            {activeTab === 'projects' && (
              <ProjectsEditor onStorageDetected={setStorageMode} />
            )}
            {activeTab === 'experience' && (
              <ExperienceEditor
                initialExperience={portfolio?.experience}
                onSaveSection={saveSection}
              />
            )}
            {activeTab === 'education' && (
              <EducationEditor
                initialEducation={portfolio?.education}
                initialAchievements={portfolio?.achievements}
                onSavePortfolio={savePortfolioPartial}
              />
            )}
            {activeTab === 'contact' && (
              <ContactEditor
                initialContact={portfolio?.contact}
                onSaveSection={saveSection}
              />
            )}
            {activeTab === 'account' && (
              <AccountEditor
                currentEmail={adminEmail}
                onEmailUpdated={setAdminEmail}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}
