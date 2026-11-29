'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  AlertTriangle, 
  Cpu, 
  CheckCircle2, 
  ShieldCheck, 
  Terminal, 
  ArrowRight, 
  Zap, 
  Activity, 
  GitBranch,
  Play
} from 'lucide-react'

interface TimelineStep {
  id: number
  badge: string
  title: string
  subtitle: string
  timestamp: string
  status: 'critical' | 'processing' | 'testing' | 'resolved'
  statusLabel: string
  logs: string[]
  metrics: { label: string; value: string; color?: string }[]
}

const steps: TimelineStep[] = [
  {
    id: 1,
    badge: 'STAGE 01 — DETECTION',
    title: 'Container Crash Loop Detected',
    subtitle: 'Zero-latency WebSocket monitoring catches SIGSEGV in worker-pool container.',
    timestamp: '00:00.142',
    status: 'critical',
    statusLabel: 'CRITICAL EVENT',
    logs: [
      '[10:42:01.142] [DOCKER] Container node-worker-7 crashed with status code 139 (SIGSEGV)',
      '[10:42:01.189] [TELEMETRY] Memory spike: heap limit reached 2.048 GB / 2.048 GB',
      '[10:42:01.215] [MONITOR] CrashLoopBackOff triggered: 3 failed attempts in 45s',
      '[10:42:01.240] [ALERT] Incident INC-8821 opened automatically. Dispatching Agent...'
    ],
    metrics: [
      { label: 'Detection Speed', value: '142ms', color: '#ff7675' },
      { label: 'Container ID', value: 'c9f82a1' },
      { label: 'Severity', value: 'SEV-1' }
    ]
  },
  {
    id: 2,
    badge: 'STAGE 02 — COGNITIVE RCA',
    title: 'Gemini 2.5 Flash Stack Trace Reasoning',
    subtitle: 'Correlates commit diffs, stack frames, and memory leak patterns to identify the root cause.',
    timestamp: '00:04.810',
    status: 'processing',
    statusLabel: 'AI ANALYZING',
    logs: [
      '[10:42:02.010] [RCA] Ingesting last 2000 log lines from buffer stdout/stderr',
      '[10:42:02.430] [GIT] Correlating commit 7f3b89a by alex@corp: "feat(buffer): unbounded queue"',
      '[10:42:03.920] [GEMINI 2.5] Identified circular reference in event listener buffer leak',
      '[10:42:04.810] [CONFIDENCE] Root cause diagnosed with 98.4% probabilistic certainty'
    ],
    metrics: [
      { label: 'AI Confidence', value: '98.4%', color: '#6ba4e8' },
      { label: 'Model', value: 'Gemini 2.5 Flash' },
      { label: 'AST Nodes Checked', value: '1,420' }
    ]
  },
  {
    id: 3,
    badge: 'STAGE 03 — SANDBOX VERIFICATION',
    title: 'Isolated Docker Sandbox Patch Validation',
    subtitle: 'Generates minimal unified git patch and verifies build in a sandboxed ephemeral container.',
    timestamp: '00:18.420',
    status: 'testing',
    statusLabel: 'SANDBOX TESTING',
    logs: [
      '[10:42:05.100] [SANDBOX] Provisioning isolated test container sandbox-run-492',
      '[10:42:07.820] [PATCH] Applying unified diff: adding queue bounded limit & cleanup handler',
      '[10:42:12.300] [BUILD] Executing: npm run build & unit-tests (14 passed, 0 failed)',
      '[10:42:18.420] [VERIFIED] Memory plateau: stabilized at 128 MB (94% memory reduction)'
    ],
    metrics: [
      { label: 'Test Suite', value: '100% Pass', color: '#00b894' },
      { label: 'Sandbox Type', value: 'Docker Isolated' },
      { label: 'Fix Diff', value: '+8 / -3 lines' }
    ]
  },
  {
    id: 4,
    badge: 'STAGE 04 — RESOLUTION',
    title: 'Human-Approved Hotfix & Auto-Rollback Guard',
    subtitle: 'Verified patch is ready for 1-click promotion with canary monitoring and instant rollback.',
    timestamp: '00:26.110',
    status: 'resolved',
    statusLabel: 'INCIDENT RESOLVED',
    logs: [
      '[10:42:19.000] [SAFETY] Enforcing human sign-off requirement for cluster promotion',
      '[10:42:21.400] [APPROVAL] SRE Lead authorized promotion via 1-click UI signature',
      '[10:42:24.150] [DEPLOY] Rolling update executed: 4 healthy nodes replaced 0 errors',
      '[10:42:26.110] [CLOSE] Incident INC-8821 closed. MTTR: 26.1s (industry avg: 4.2h)'
    ],
    metrics: [
      { label: 'Total MTTR', value: '26.1s', color: '#00b894' },
      { label: 'Downtime', value: '0.00s' },
      { label: 'Status', value: 'Healthy' }
    ]
  }
]

export function LandingIncidentTimeline() {
  const [activeStep, setActiveStep] = useState<number>(0)
  const [isPlaying, setIsPlaying] = useState<boolean>(true)

  // Auto-advance step every 4.5 seconds if playing
  useEffect(() => {
    if (!isPlaying) return
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length)
    }, 4500)
    return () => clearInterval(interval)
  }, [isPlaying])

  const current = steps[activeStep]

  return (
    <section className="py-24 bg-[#0a0f18] text-white relative overflow-hidden border-t border-slate-800/80">
      {/* ── Ambient Background Glows ── */}
      <div className="absolute top-1/4 left-1/4 size-96 bg-[#00b894]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 size-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* ── Cybernetic Background Grid Pattern ── */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ── Section Header ── */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00b894]/15 border border-[#00b894]/30 text-[#00b894] text-xs font-mono font-bold uppercase tracking-wider mb-3">
            <Activity className="size-3.5 animate-pulse" />
            <span>Autonomous Incident Resolution Lifecycle</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white font-sans tracking-tight">
            How It Works in <span className="text-[#00b894]">Real-Time</span>
          </h2>

          <p className="mt-4 text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
            From SIGSEGV container crash loops to isolated sandbox-verified patches in under 30 seconds.
            Watch the LangGraph agent pipeline execute autonomously below.
          </p>
        </motion.div>

        {/* ── Interactive Progress Step Tabs ── */}
        <motion.div 
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8"
        >
          {steps.map((s, idx) => {
            const isActive = activeStep === idx
            return (
              <button
                key={s.id}
                onClick={() => {
                  setActiveStep(idx)
                  setIsPlaying(false)
                }}
                className={`relative p-4 rounded-2xl border text-left transition-all duration-300 cursor-pointer overflow-hidden ${
                  isActive
                    ? 'bg-slate-900/90 border-[#00b894] shadow-[0_0_25px_rgba(0,184,148,0.25)] ring-1 ring-[#00b894]/40'
                    : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60 text-slate-400'
                }`}
              >
                {/* Active Step Top Progress Bar (animates during play) */}
                {isActive && isPlaying && (
                  <motion.div
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 4.5, ease: 'linear' }}
                    className="absolute top-0 left-0 h-1 bg-gradient-to-r from-[#00b894] to-[#00cec9]"
                  />
                )}

                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400">
                    STAGE 0{s.id}
                  </span>
                  <span
                    className={`size-2 rounded-full ${
                      s.status === 'critical'
                        ? 'bg-red-500 animate-ping'
                        : s.status === 'processing'
                        ? 'bg-blue-400 animate-pulse'
                        : s.status === 'testing'
                        ? 'bg-amber-400 animate-bounce'
                        : 'bg-[#00b894]'
                    }`}
                  />
                </div>

                <div className="text-xs sm:text-sm font-bold text-white truncate">
                  {s.title}
                </div>

                <div className="text-[11px] font-mono text-slate-400 mt-1">
                  t = {s.timestamp}
                </div>
              </button>
            )
          })}
        </motion.div>

        {/* ── Main Live Simulation Console ── */}
        <motion.div 
          key={current.id}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="rounded-3xl border border-slate-800 bg-[#0d1424]/95 shadow-2xl overflow-hidden backdrop-blur-xl"
        >
          {/* Top Window Chrome */}
          <div className="px-5 py-3.5 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="size-3 rounded-full bg-red-500/80" />
              <div className="size-3 rounded-full bg-amber-500/80" />
              <div className="size-3 rounded-full bg-emerald-500/80" />
              <span className="ml-2 text-xs font-mono text-slate-400 flex items-center gap-2">
                <Terminal className="size-3.5 text-[#00b894]" />
                agent-session-stream — {current.badge}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Play / Pause Auto-Tour */}
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800/80 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Auto-Tour: ON</span>
                  </>
                ) : (
                  <>
                    <Play className="size-3 text-slate-300" />
                    <span>Resume Tour</span>
                  </>
                )}
              </button>

              <span className="hidden sm:inline-flex px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#00b894]/20 text-[#00b894] border border-[#00b894]/30">
                {current.statusLabel}
              </span>
            </div>
          </div>

          {/* Console Body: 2 Columns (Live Output + Telemetry HUD) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
            {/* Left 2 Cols: Streaming Output */}
            <div className="lg:col-span-2 p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white font-sans">
                    {current.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {current.subtitle}
                  </p>
                </div>
              </div>

              {/* Terminal Streaming Box */}
              <div className="rounded-xl bg-slate-950 p-4 sm:p-5 border border-slate-800/80 font-mono text-xs text-slate-300 space-y-2 overflow-x-auto shadow-inner">
                {current.logs.map((log, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.12 }}
                    className="flex items-start gap-2"
                  >
                    <span className="text-[#00b894] select-none">&gt;</span>
                    <span className={log.includes('CRITICAL') || log.includes('SIGSEGV') ? 'text-rose-400 font-bold' : log.includes('VERIFIED') || log.includes('RESOLVED') ? 'text-emerald-400 font-bold' : 'text-slate-300'}>
                      {log}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* Progress Tracker Strip */}
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2">
                <span className="flex items-center gap-1.5">
                  <Activity className="size-3.5 text-[#00b894]" />
                  <span>Execution Timeline: {current.timestamp}</span>
                </span>
                <span className="text-emerald-400 font-bold">100% Sandbox Isolated</span>
              </div>
            </div>

            {/* Right 1 Col: Live Telemetry HUD */}
            <div className="p-6 sm:p-8 bg-slate-950/40 flex flex-col justify-between space-y-6">
              <div>
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-4">
                  Stage Telemetry &amp; Metrics
                </h4>

                <div className="space-y-4">
                  {current.metrics.map((m, i) => (
                    <div key={i} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                      <div className="text-[11px] text-slate-400 mb-0.5">{m.label}</div>
                      <div className="text-xl font-bold font-mono text-white" style={{ color: m.color || '#ffffff' }}>
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Next Step CTA */}
              <div className="pt-4 border-t border-slate-800/80">
                <button
                  onClick={() => {
                    setActiveStep((activeStep + 1) % steps.length)
                    setIsPlaying(false)
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#00b894] to-[#00cec9] hover:from-[#00a383] hover:to-[#00b8b3] text-slate-950 font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#00b894]/25 active:scale-98"
                >
                  <span>Advance to Next Stage</span>
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
