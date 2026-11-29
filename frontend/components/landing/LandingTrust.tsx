'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, ShieldCheck, ArrowRightLeft, Users, RefreshCw, Sparkles } from 'lucide-react'

export function LandingTrust() {
  const [activeRole, setActiveRole] = useState<number>(0)

  const roles = [
    {
      title: 'DevOps & SRE Lead',
      avatarColor: 'bg-amber-500',
      initials: 'DL',
      color: '#e5984a',
      description: 'Maintains zero-crash operations, container self-restarts, and automated canary rollbacks.',
    },
    {
      title: 'Production Architect',
      avatarColor: 'bg-blue-500',
      initials: 'PA',
      color: '#61afef',
      description: 'Monitors database connection pools, memory leak triggers, and microservice latencies.',
    },
    {
      title: 'SecOps & Compliance',
      avatarColor: 'bg-emerald-500',
      initials: 'SC',
      color: '#00b894',
      description: 'Enforces local credential protection, zero telemetry persistence, and vulnerability audits.',
    },
    {
      title: 'Full-Stack Developer',
      avatarColor: 'bg-purple-500',
      initials: 'FD',
      color: '#c678dd',
      description: 'Receives instant AI root-cause explanations with 1-click terminal fix commands upon build failure.',
    },
  ]

  return (
    <section id="trust" className="py-24 bg-white text-slate-900 overflow-hidden relative border-t border-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header with Scroll Reveal */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-xs uppercase font-mono tracking-widest text-[#00b894] font-bold mb-2">
            HUMAN-IN-THE-LOOP SAFETY
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 font-sans tracking-tight">
            Engineered for DevOps &amp; Incident Teams
          </h2>
          <div className="mx-auto mt-4 w-16 h-1 rounded-full bg-[#00b894]" />
        </motion.div>

        {/* 2-Column Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* ── Left Column: Circular Collaborative Hub with Spring Reveal ── */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex items-center justify-center py-10"
          >
            {/* Outer Circular Ring */}
            <div className="relative size-72 sm:size-88 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center">
              {/* Rotating SVG Orbit Ring */}
              <svg className="absolute inset-0 size-full animate-spin-slow pointer-events-none" viewBox="0 0 350 350">
                <circle
                  cx="175"
                  cy="175"
                  r="150"
                  fill="none"
                  stroke="#00b894"
                  strokeWidth="2.5"
                  strokeDasharray="80 180"
                  strokeLinecap="round"
                />
              </svg>

              {/* ── Center Interchange Hub ── */}
              <div className="relative size-28 sm:size-32 rounded-2xl bg-slate-900 border-2 border-slate-700 shadow-2xl flex flex-col items-center justify-center p-3 text-center z-10">
                <div className="flex items-center gap-1.5 text-amber-400 mb-1">
                  <ArrowRightLeft className="size-6 animate-pulse" />
                </div>
                <span className="text-[10px] font-mono font-bold text-white uppercase tracking-wider">
                  AI Incident Engine
                </span>
                <span className="text-[8px] font-mono text-[#00b894] font-semibold">
                  100% Human Sign-Off
                </span>
              </div>

              {/* ── Orbiting Role Nodes (4 nodes around the perimeter) ── */}
              {/* Node 1: Top (Amber/Red) */}
              <button
                onClick={() => setActiveRole(0)}
                className="absolute -top-5 left-1/2 -translate-x-1/2 group flex flex-col items-center z-20 focus:outline-none"
              >
                <div className="size-12 sm:size-14 rounded-full bg-amber-500 text-white font-mono font-bold text-xs grid place-items-center shadow-lg border-2 border-white hover:scale-110 transition-transform">
                  <span className="text-lg">🧑‍💻</span>
                </div>
                <span className="mt-1 text-[10px] font-mono font-semibold text-slate-700 bg-white px-2 py-0.5 rounded-full shadow-xs border border-slate-200">
                  DevOps Lead
                </span>
              </button>

              {/* Node 2: Right (Blue/PA) */}
              <button
                onClick={() => setActiveRole(1)}
                className="absolute top-1/2 -right-5 -translate-y-1/2 group flex flex-col items-center z-20 focus:outline-none"
              >
                <div className="size-12 sm:size-14 rounded-full bg-blue-500 text-white font-mono font-bold text-xs grid place-items-center shadow-lg border-2 border-white hover:scale-110 transition-transform">
                  <span className="text-lg">👨‍💼</span>
                </div>
                <span className="mt-1 text-[10px] font-mono font-semibold text-slate-700 bg-white px-2 py-0.5 rounded-full shadow-xs border border-slate-200">
                  Architect
                </span>
              </button>

              {/* Node 3: Bottom (Blonde/SecOps) */}
              <button
                onClick={() => setActiveRole(2)}
                className="absolute -bottom-5 left-1/2 -translate-x-1/2 group flex flex-col items-center z-20 focus:outline-none"
              >
                <div className="size-12 sm:size-14 rounded-full bg-emerald-500 text-white font-mono font-bold text-xs grid place-items-center shadow-lg border-2 border-white hover:scale-110 transition-transform">
                  <span className="text-lg">👩‍🔧</span>
                </div>
                <span className="mt-1 text-[10px] font-mono font-semibold text-slate-700 bg-white px-2 py-0.5 rounded-full shadow-xs border border-slate-200">
                  SecOps
                </span>
              </button>

              {/* Node 4: Left (Cyan/Dev) */}
              <button
                onClick={() => setActiveRole(3)}
                className="absolute top-1/2 -left-5 -translate-y-1/2 group flex flex-col items-center z-20 focus:outline-none"
              >
                <div className="size-12 sm:size-14 rounded-full bg-indigo-500 text-white font-mono font-bold text-xs grid place-items-center shadow-lg border-2 border-white hover:scale-110 transition-transform">
                  <span className="text-lg">🧑‍💻</span>
                </div>
                <span className="mt-1 text-[10px] font-mono font-semibold text-slate-700 bg-white px-2 py-0.5 rounded-full shadow-xs border border-slate-200">
                  Developer
                </span>
              </button>
            </div>
          </motion.div>

          {/* ── Right Column: Explanatory Narrative & 3 Teal Bullets (with scroll reveal) ── */}
          <motion.div 
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeRole}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-sm"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="size-2 rounded-full bg-[#00b894] animate-ping" />
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00b894]">
                    Active Perspective: {roles[activeRole].title}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                  {roles[activeRole].description}
                </p>
              </motion.div>
            </AnimatePresence>

            <p className="text-sm md:text-base text-slate-600 leading-relaxed font-sans">
              Our autonomous agent bridges the divide between distributed cloud infrastructure and actual developer commits.
              By ingesting stdout/stderr socket streams and running real-time AST code-diff analysis,
              every incident is diagnosed in under 2 seconds without ever storing your proprietary keys or secrets.
            </p>

            {/* ── 3 High-Impact Bullet Items with Solid Teal Green Circles ── */}
            <ul className="space-y-4 pt-2">
              <motion.li 
                initial={{ opacity: 0, x: 25 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                whileHover={{ x: 6 }}
                className="flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors"
              >
                <span className="size-2.5 rounded-full bg-[#00b894] mt-1.5 shrink-0 shadow-sm shadow-[#00b894]/40" />
                <div className="flex-1">
                  <strong className="text-sm font-semibold text-slate-900 block font-sans">
                    Real-time WebSocket streaming of stdout/stderr and container crash logs
                  </strong>
                  <span className="text-xs text-slate-500 mt-0.5 block leading-normal">
                    Continuous sub-second telemetry without high server load or heavy third-party agent daemons.
                  </span>
                </div>
              </motion.li>

              <motion.li 
                initial={{ opacity: 0, x: 25 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                whileHover={{ x: 6 }}
                className="flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors"
              >
                <span className="size-2.5 rounded-full bg-[#00b894] mt-1.5 shrink-0 shadow-sm shadow-[#00b894]/40" />
                <div className="flex-1">
                  <strong className="text-sm font-semibold text-slate-900 block font-sans">
                    Automated Gemini AI code risk evaluation &amp; diff-based patch breakdown
                  </strong>
                  <span className="text-xs text-slate-500 mt-0.5 block leading-normal">
                    Multi-branch commit analysis identifying breaking migrations, auth vulnerabilities, and infrastructure regressions.
                  </span>
                </div>
              </motion.li>

              <motion.li 
                initial={{ opacity: 0, x: 25 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                whileHover={{ x: 6 }}
                className="flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors"
              >
                <span className="size-2.5 rounded-full bg-[#00b894] mt-1.5 shrink-0 shadow-sm shadow-[#00b894]/40" />
                <div className="flex-1">
                  <strong className="text-sm font-semibold text-slate-900 block font-sans">
                    Mandatory Human Approval Gate &amp; Local Credential Isolation
                  </strong>
                  <span className="text-xs text-slate-500 mt-0.5 block leading-normal">
                    Proposed code diffs, bash scripts, and PR submissions require explicit human sign-off before execution. Your tokens and logs stay local.
                  </span>
                </div>
              </motion.li>
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
