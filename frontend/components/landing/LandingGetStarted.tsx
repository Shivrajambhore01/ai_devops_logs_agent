'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Zap, Terminal, Shield } from 'lucide-react'
import { DualVideoBackground } from '@/components/ui/DualVideoBackground'

interface LandingGetStartedProps {
  onOpenAuth?: (mode: 'login' | 'signup') => void
}

export function LandingGetStarted({ onOpenAuth }: LandingGetStartedProps) {
  return (
    <section id="get-started" className="py-20 bg-slate-100 overflow-hidden relative">
      {/* ── Banner Container with Video Background (Card on RIGHT side, video screens open on LEFT) ── */}
      <div className="relative mx-auto max-w-7xl min-h-[460px] sm:min-h-[500px] rounded-3xl overflow-hidden shadow-2xl flex items-center justify-end px-6 sm:px-12 lg:px-16 my-8 bg-slate-900">
        <DualVideoBackground
          opacity={1}
          overlayClassName="bg-gradient-to-r from-transparent via-transparent to-[#070b12]/20"
        />

        {/* ── Overlapping White Card (Positioned on the RIGHT Side with Scroll Reveal) ── */}
        <motion.div 
          initial={{ opacity: 0, x: 60, scale: 0.96 }}
          whileInView={{ opacity: 1, x: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-8 sm:p-12 shadow-2xl border border-slate-100 space-y-6 my-6"
        >
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 font-sans tracking-tight leading-tight">
            Deploy Autonomous DevOps Incident Resolution
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
            Spin up the complete AI DevOps platform locally or via Docker.
            Stream live terminal output, detect container crashes in real-time, inspect multi-branch commit risks, and generate sandbox-verified fixes.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            {/* Direct Launch to Live App */}
            <Link
              href="/dashboard"
              className="px-8 py-3 rounded-lg bg-[#00b894] hover:bg-[#00a383] active:scale-95 text-white font-bold text-sm tracking-wide shadow-lg shadow-[#00b894]/25 transition-all flex items-center gap-2"
            >
              <Zap className="size-4" />
              <span>Deploy Agent</span>
            </Link>

            {/* Register / Sign In */}
            <Link
              href="/signup"
              className="px-6 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
            >
              <span>Get Started</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center gap-4 text-[11px] font-mono text-slate-500">
            <span className="flex items-center gap-1">
              <Check className="size-3.5 text-[#00b894]" /> Docker &amp; Python 3.12
            </span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Shield className="size-3.5 text-[#00b894]" /> Local &amp; Private
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
