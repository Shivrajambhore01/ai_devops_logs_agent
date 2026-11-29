'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Terminal,
  Zap,
  ArrowRight,
  ChevronDown,
  Shield,
  Activity,
  Layers,
  Users,
} from 'lucide-react'
import { DualVideoBackground } from '@/components/ui/DualVideoBackground'

interface LandingHeroProps {
  onOpenAuth?: (mode: 'login' | 'signup') => void
}

export function LandingHero({ onOpenAuth }: LandingHeroProps = {}) {
  const scrollToServices = () => {
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="hero" className="relative min-h-screen flex items-center overflow-hidden bg-[#070b12]">
      {/* ── Background Video with High-Contrast Dark Gradient Overlay ── */}
      <DualVideoBackground
        opacity={1}
        overlayClassName="bg-gradient-to-r from-black/25 via-[#070b12]/55 to-[#070b12]/92"
      />

      {/* ── Main Content Container: Right side with ambient contrast glow ── */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pt-32 sm:pb-24 flex items-center justify-end">
        {/* Ambient Dark Glow to guarantee 100% text readability over any video background */}
        <div className="relative w-full lg:max-w-2xl flex flex-col items-start lg:items-end text-left lg:text-right space-y-6">
          <div className="absolute -inset-6 bg-[#070b12]/75 rounded-3xl blur-2xl -z-10 pointer-events-none" />

          {/* Top Status & Telemetry Badges with Flash Glow */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex flex-wrap items-center gap-2.5 lg:justify-end"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0b1422]/95 border border-[#00b894]/40 shadow-sm backdrop-blur-md">
              <span className="size-2 rounded-full bg-[#00b894] animate-pulse" />
              <span className="text-xs font-mono font-bold text-white flex items-center gap-1.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                <Zap className="size-3.5 text-[#00b894]" /> Gemini 2.5 Flash Live
              </span>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0b1422]/95 border border-slate-700/70 text-xs font-mono font-medium text-slate-200 shadow-sm backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-[#00b894]" />
              <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">Autonomous DevOps &amp; Incident Agent</span>
            </div>
          </motion.div>

          {/* ── Main Headline: Autonomous AI DevOps Agent with Subtle Flash ── */}
          <motion.h1 
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white font-sans leading-[1.08]"
            style={{ textShadow: '0 2px 14px rgba(0,0,0,0.85), 0 1px 3px rgba(0,0,0,1)' }}
          >
            Autonomous AI <br className="hidden sm:inline" />
            <span className="text-[#00d2a0] animate-text-flash inline-block">
              DevOps Agent
            </span>
          </motion.h1>

          {/* ── Action Button (Right-aligned with hover micro-spring) ── */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap items-center lg:justify-end gap-3.5 pt-2 w-full"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onClick={scrollToServices}
              className="relative overflow-hidden group px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#00b894] via-[#00cc9a] to-[#00cec9] hover:from-[#00a383] hover:to-[#00b8b3] text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-[#00b894]/20 transition-all cursor-pointer flex items-center gap-2.5 border border-emerald-300/40"
            >
              <span className="relative z-10 flex items-center gap-2">
                <span>Explore Capabilities</span>
                <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
              </span>
              <span className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-out" />
            </motion.button>
          </motion.div>

          {/* ── Live High-Contrast Metric Cards (Clean, readable, no blinding bloom) ── */}
          <motion.div 
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-slate-700/80 w-full max-w-2xl text-left"
          >
            {/* Metric 1 */}
            <div className="relative overflow-hidden rounded-xl bg-[#090e18]/90 border border-slate-800/80 p-3.5 backdrop-blur-xl shadow-lg hover:border-slate-700/80 transition-all flex flex-col justify-between">
              <span className="text-2xl font-black text-white font-mono tracking-tight drop-shadow-sm">
                &lt; 150ms
              </span>
              <span className="text-[11px] font-bold text-slate-200 mt-1 uppercase tracking-wider drop-shadow-xs flex items-center gap-1">
                <Activity className="size-3 text-[#00d2a0]" />
                Stream Latency
              </span>
            </div>

            {/* Metric 2 */}
            <div className="relative overflow-hidden rounded-xl bg-[#090e18]/90 border border-slate-800/80 p-3.5 backdrop-blur-xl shadow-lg hover:border-slate-700/80 transition-all flex flex-col justify-between">
              <span className="text-2xl font-black text-[#00d2a0] font-mono tracking-tight drop-shadow-sm">
                LangGraph
              </span>
              <span className="text-[11px] font-bold text-emerald-300 mt-1 uppercase tracking-wider drop-shadow-xs flex items-center gap-1">
                <Layers className="size-3 text-[#00d2a0]" />
                Agent Pipeline
              </span>
            </div>

            {/* Metric 3 */}
            <div className="relative overflow-hidden rounded-xl bg-[#090e18]/90 border border-slate-800/80 p-3.5 backdrop-blur-xl shadow-lg hover:border-slate-700/80 transition-all flex flex-col justify-between">
              <span className="text-2xl font-black text-white font-mono tracking-tight drop-shadow-sm">
                Sandbox
              </span>
              <span className="text-[11px] font-bold text-slate-200 mt-1 uppercase tracking-wider drop-shadow-xs flex items-center gap-1">
                <Shield className="size-3 text-emerald-400" />
                Patch Verified
              </span>
            </div>

            {/* Metric 4 */}
            <div className="relative overflow-hidden rounded-xl bg-[#090e18]/90 border border-slate-800/80 p-3.5 backdrop-blur-xl shadow-lg hover:border-slate-700/80 transition-all flex flex-col justify-between">
              <span className="text-2xl font-black text-[#60a5fa] font-mono tracking-tight drop-shadow-sm">
                100%
              </span>
              <span className="text-[11px] font-bold text-blue-200 mt-1 uppercase tracking-wider drop-shadow-xs flex items-center gap-1">
                <Users className="size-3 text-blue-400" />
                Human Approval
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Down Indicator */}
      <button
        onClick={scrollToServices}
        className="absolute bottom-4 right-8 z-20 text-slate-300 hover:text-white transition-colors animate-bounce p-2 hidden sm:block cursor-pointer"
        aria-label="Scroll down"
      >
        <ChevronDown className="size-5" />
      </button>
    </section>
  )
}
