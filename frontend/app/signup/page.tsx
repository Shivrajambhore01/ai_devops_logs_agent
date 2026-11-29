'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { SignUpCard } from '@/components/auth/SignUpCard'
import { DualVideoBackground } from '@/components/ui/DualVideoBackground'

export default function SignUpPage() {
  return (
    <div className="relative h-screen h-[100dvh] max-h-screen bg-[#070b12] flex flex-col justify-between overflow-hidden selection:bg-[#00b894]/30 selection:text-white">
      {/* ── Background Video ── */}
      <DualVideoBackground
        opacity={1}
        src="/videos/auth-bg-video.mp4"
        overlayClassName="bg-gradient-to-r from-transparent via-transparent to-black/20"
      />

      {/* ── Compact Top Bar ── */}
      <header className="relative z-10 w-full bg-transparent flex-shrink-0">
        <div className="w-full flex h-12 sm:h-14 items-center justify-between px-4 sm:px-6 lg:px-10">
          <Link
            href="/landing"
            className="flex items-center gap-1.5 group px-3.5 py-1.5 rounded-full bg-[#0c1524]/85 border border-slate-700/80 backdrop-blur-xl shadow-md hover:border-[#00b894]/40 transition-colors"
          >
            <span className="text-base sm:text-lg font-bold tracking-tight text-white font-sans drop-shadow-md">
              AI DevOps{' '}
              <span className="text-[#00b894] font-extrabold group-hover:drop-shadow-[0_0_12px_#00b894] transition-all">
                Agent
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2 text-xs">
            <Link
              href="/landing"
              className="text-slate-200 hover:text-white flex items-center gap-1.5 transition-colors px-3 py-1.5 rounded-full bg-[#0c1524]/85 border border-slate-700/80 backdrop-blur-xl shadow-md text-xs font-medium hover:border-slate-500"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to Landing Page</span>
            </Link>
          </div>
        </div>
      </header>

      {/* ── Main Container (No Scroll, Perfectly Centered on Mobile / Right on Desktop) ── */}
      <main className="relative z-10 flex-1 flex items-center justify-center lg:justify-end px-4 sm:px-8 md:px-12 lg:px-16 xl:px-24 py-1 w-full min-h-0 overflow-hidden">
        <div className="w-full max-w-[390px] sm:max-w-[400px]">
          <SignUpCard initialMode="signup" />
        </div>
      </main>

      {/* ── Compact Footer ── */}
      <footer className="relative z-10 py-1 text-center text-[11px] text-slate-400 border-t border-white/5 bg-[#0a0f18]/60 backdrop-blur-sm flex-shrink-0">
        <p>© {new Date().getFullYear()} AI DevOps Agent. All rights reserved.</p>
      </footer>
    </div>
  )
}
