'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface LandingNavbarProps {
  onOpenAuth?: (mode: 'login' | 'signup') => void
}

export function LandingNavbar({ onOpenAuth }: LandingNavbarProps = {}) {
  const [activeTab, setActiveTab] = useState<'home' | 'about' | 'services' | 'news' | 'contact'>('home')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollTo = (id: string, tab: typeof activeTab) => {
    setActiveTab(tab)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[#070b12]/85 backdrop-blur-xl border-b border-white/10 shadow-xl shadow-black/30'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="w-full flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo: AI DevOps Agent with pill container (placed snugly on the left) */}
        <Link
          href="/"
          className="flex items-center gap-2 group px-4 py-2 rounded-full bg-[#0c1524]/85 border border-slate-700/80 backdrop-blur-xl shadow-lg shadow-black/30 hover:border-[#00b894]/50 transition-all"
        >
          <span className="text-base sm:text-lg font-black tracking-tight text-white font-sans">
            AI DevOps <span className="text-[#00b894] font-black group-hover:drop-shadow-[0_0_12px_#00b894] transition-all">Agent</span>
          </span>
        </Link>

        {/* Center Nav Links: Highlighted Glass Capsule Pill */}
        <nav className="hidden md:flex items-center gap-1 bg-[#0c1524]/90 border border-slate-700/80 rounded-full px-2 py-1.5 backdrop-blur-xl shadow-xl shadow-black/40">
          <button
            onClick={() => scrollTo('services', 'services')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all cursor-pointer ${
              activeTab === 'services'
                ? 'bg-[#00b894] text-slate-950 shadow-md shadow-[#00b894]/40 font-extrabold'
                : 'text-slate-100 hover:text-white hover:bg-white/15'
            }`}
          >
            Capabilities
          </button>

          <button
            onClick={() => scrollTo('trust', 'about')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all cursor-pointer ${
              activeTab === 'about'
                ? 'bg-[#00b894] text-slate-950 shadow-md shadow-[#00b894]/40 font-extrabold'
                : 'text-slate-100 hover:text-white hover:bg-white/15'
            }`}
          >
            Human-in-the-Loop
          </button>

          <button
            onClick={() => scrollTo('get-started', 'contact')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all cursor-pointer ${
              activeTab === 'contact'
                ? 'bg-[#00b894] text-slate-950 shadow-md shadow-[#00b894]/40 font-extrabold'
                : 'text-slate-100 hover:text-white hover:bg-white/15'
            }`}
          >
            Quickstart
          </button>
        </nav>

        {/* Right CTA Action Buttons: Prominently Highlighted */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Agent Status Pill */}
          <div className="hidden xl:flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0c1524]/90 border border-[#00b894]/40 text-xs font-bold text-white backdrop-blur-xl shadow-lg shadow-black/30">
            <span className="size-2 rounded-full bg-[#00b894] animate-pulse shadow-[0_0_8px_#00b894]" />
            <span className="font-mono text-[11px] text-emerald-300 tracking-wide">LangGraph Agent Active</span>
          </div>

          {/* Login Button: Highlighted Blue Pill */}
          <Link
            href="/login"
            className="px-4 sm:px-5 py-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs tracking-wider uppercase transition-all shadow-lg shadow-blue-600/40 border border-blue-400/50 ring-1 ring-white/20 hover:shadow-blue-500/60 hover:scale-105 active:scale-95"
          >
            Login
          </Link>

          {/* Register Button: Glowing Emerald Pill */}
          <Link
            href="/signup"
            className="px-4 sm:px-5 py-2 rounded-full bg-gradient-to-r from-[#00b894] to-[#00cec9] hover:from-[#00c9a0] hover:to-[#00e0da] text-slate-950 font-extrabold text-xs tracking-wider uppercase transition-all shadow-lg shadow-[#00b894]/50 border border-emerald-300/60 ring-1 ring-white/25 hover:shadow-[#00b894]/70 hover:scale-105 active:scale-95 flex items-center gap-1.5"
          >
            <span>Register</span>
          </Link>
        </div>
      </div>
    </header>
  )
}
