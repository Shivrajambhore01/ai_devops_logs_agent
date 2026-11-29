'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import {
  Server,
  Terminal,
  GitBranch,
  Sparkles,
  Cloud,
  ShieldCheck,
  Zap,
} from 'lucide-react'

interface ServiceItem {
  id: string
  title: string
  category: string
  description: string
  icon: any
  position: 'top-left' | 'mid-left' | 'bot-left' | 'top-right' | 'mid-right' | 'bot-right'
  stat: string
}

export function LandingServices() {
  const [selectedService, setSelectedService] = useState<string>('docker')

  const services: ServiceItem[] = [
    {
      id: 'docker',
      title: 'Autonomous Docker Healing',
      category: 'Container Observability',
      description: 'Sub-millisecond discovery cache, live streaming stdout/stderr, crash loop detection, and safe container restarts.',
      icon: Server,
      position: 'top-left',
      stat: '< 1ms cache',
    },
    {
      id: 'terminal',
      title: 'Interactive Terminal Hub',
      category: 'Real-Time Streaming',
      description: 'Zero-latency WebSocket console streaming, controlled process execution, and automated line-by-line error extraction.',
      icon: Terminal,
      position: 'mid-left',
      stat: '2000 lines buffer',
    },
    {
      id: 'github',
      title: 'GitHub Commit Intelligence',
      category: 'Branch Risk Evaluation',
      description: 'Multi-branch commit tracking, AST diff analysis, breaking change alerts, and commit risk evaluation.',
      icon: GitBranch,
      position: 'bot-left',
      stat: 'Multi-branch AI',
    },
    {
      id: 'root-cause',
      title: 'Root-Cause Diagnostics',
      category: 'Cognitive Reasoning',
      description: 'Gemini 2.5 Flash & local Ollama reasoning engines that diagnose stack traces, uncover failure mechanisms, and calculate confidence.',
      icon: Sparkles,
      position: 'top-right',
      stat: '96.4% confidence',
    },
    {
      id: 'deployments',
      title: 'Multi-Cloud Observability',
      category: 'Deployment Health',
      description: 'Ingests live logs from Vercel, Railway, and Render with automated AI health scoring, error pattern detection, and recommendations.',
      icon: Cloud,
      position: 'mid-right',
      stat: 'Live Log Scoring',
    },
    {
      id: 'sandbox',
      title: 'Sandbox Patch Testing',
      category: 'Safe Auto-Remediation',
      description: 'Generates unified git patch diffs, validates builds in isolated Docker sandboxes, and enforces human-in-the-loop approval.',
      icon: ShieldCheck,
      position: 'bot-right',
      stat: '100% human gated',
    },
  ]

  const active = services.find(s => s.id === selectedService) || services[0]

  return (
    <section id="services" className="py-24 bg-white text-slate-900 overflow-hidden relative border-t border-slate-100">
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
            INTELLIGENT INCIDENT RESOLUTION
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 font-sans tracking-tight">
            Core Agent Capabilities
          </h2>
          <div className="mx-auto mt-4 w-16 h-1 rounded-full bg-[#00b894]" />
        </motion.div>

        {/* ── Desktop Circular Layout with Entrance Animation ── */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:block relative max-w-5xl mx-auto h-[620px]"
        >
          {/* Large Outer Teal Circular Ring */}
          <div className="absolute inset-0 m-auto size-[520px] rounded-full border-2 border-[#00b894] shadow-[0_0_20px_rgba(0,184,148,0.15)] flex items-center justify-center">
            {/* Center: Server Cluster */}
            <div className="relative size-64 rounded-full flex items-center justify-center p-2 z-10">
              <div className="relative size-56 transition-transform hover:scale-105 duration-500 drop-shadow-2xl">
                <Image
                  src="/images/landing/servers-cluster.jpg"
                  alt="Autonomous Agent Operations Cluster"
                  fill
                  className="object-contain"
                  priority
                />
              </div>

              {/* Floating Agent Status Pulse Badge */}
              <div className="absolute -bottom-2 bg-slate-900 text-white border border-[#00b894]/40 px-3 py-1 rounded-full shadow-lg flex items-center gap-1.5 text-[10px] font-mono">
                <span className="size-1.5 rounded-full bg-[#00b894] animate-ping" />
                <span>LangGraph Agent Online</span>
              </div>
            </div>
          </div>

          {/* ── 6 Service Nodes Around the Perimeter ── */}

          {/* 1. TOP LEFT: Docker Healing */}
          <div className="absolute top-12 left-0 w-80 text-right pr-6 flex flex-col items-end">
            <h3 className="text-base font-bold text-slate-900 font-sans">
              {services[0].title}
              <span className="block text-xs font-mono text-[#00b894] font-medium">{services[0].category}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-[240px] leading-relaxed">
              {services[0].description}
            </p>
          </div>
          <button
            onClick={() => setSelectedService(services[0].id)}
            className="absolute top-14 left-[34%] -translate-x-1/2 -translate-y-1/2 size-14 rounded-full bg-[#00b894] text-white grid place-items-center shadow-lg shadow-[#00b894]/30 hover:scale-110 active:scale-95 transition-all z-20 cursor-pointer"
            title={services[0].title}
          >
            <Server className="size-6 text-white" />
          </button>

          {/* 2. MID LEFT: Terminal Hub */}
          <div className="absolute top-[280px] -left-8 w-80 text-right pr-6 flex flex-col items-end">
            <h3 className="text-base font-bold text-slate-900 font-sans">
              {services[1].title}
              <span className="block text-xs font-mono text-[#00b894] font-medium">{services[1].category}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-[240px] leading-relaxed">
              {services[1].description}
            </p>
          </div>
          <button
            onClick={() => setSelectedService(services[1].id)}
            className="absolute top-[310px] left-[24%] -translate-x-1/2 -translate-y-1/2 size-14 rounded-full bg-[#00b894] text-white grid place-items-center shadow-lg shadow-[#00b894]/30 hover:scale-110 active:scale-95 transition-all z-20 cursor-pointer"
            title={services[1].title}
          >
            <Terminal className="size-6 text-white" />
          </button>

          {/* 3. BOT LEFT: GitHub Intelligence */}
          <div className="absolute bottom-12 left-0 w-80 text-right pr-6 flex flex-col items-end">
            <h3 className="text-base font-bold text-slate-900 font-sans">
              {services[2].title}
              <span className="block text-xs font-mono text-[#00b894] font-medium">{services[2].category}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-[240px] leading-relaxed">
              {services[2].description}
            </p>
          </div>
          <button
            onClick={() => setSelectedService(services[2].id)}
            className="absolute bottom-14 left-[34%] -translate-x-1/2 -translate-y-1/2 size-14 rounded-full bg-[#00b894] text-white grid place-items-center shadow-lg shadow-[#00b894]/30 hover:scale-110 active:scale-95 transition-all z-20 cursor-pointer"
            title={services[2].title}
          >
            <GitBranch className="size-6 text-white" />
          </button>

          {/* 4. TOP RIGHT: Root-Cause Diagnostics */}
          <button
            onClick={() => setSelectedService(services[3].id)}
            className="absolute top-14 right-[34%] translate-x-1/2 -translate-y-1/2 size-14 rounded-full bg-[#00b894] text-white grid place-items-center shadow-lg shadow-[#00b894]/30 hover:scale-110 active:scale-95 transition-all z-20 cursor-pointer"
            title={services[3].title}
          >
            <Sparkles className="size-6 text-white" />
          </button>
          <div className="absolute top-12 right-0 w-80 text-left pl-6 flex flex-col items-start">
            <h3 className="text-base font-bold text-slate-900 font-sans">
              {services[3].title}
              <span className="block text-xs font-mono text-[#00b894] font-medium">{services[3].category}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-[240px] leading-relaxed">
              {services[3].description}
            </p>
          </div>

          {/* 5. MID RIGHT: Multi-Cloud Observability */}
          <button
            onClick={() => setSelectedService(services[4].id)}
            className="absolute top-[310px] right-[24%] translate-x-1/2 -translate-y-1/2 size-14 rounded-full bg-[#00b894] text-white grid place-items-center shadow-lg shadow-[#00b894]/30 hover:scale-110 active:scale-95 transition-all z-20 cursor-pointer"
            title={services[4].title}
          >
            <Cloud className="size-6 text-white" />
          </button>
          <div className="absolute top-[280px] -right-8 w-80 text-left pl-6 flex flex-col items-start">
            <h3 className="text-base font-bold text-slate-900 font-sans">
              {services[4].title}
              <span className="block text-xs font-mono text-[#00b894] font-medium">{services[4].category}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-[240px] leading-relaxed">
              {services[4].description}
            </p>
          </div>

          {/* 6. BOT RIGHT: Sandbox Patch Testing */}
          <button
            onClick={() => setSelectedService(services[5].id)}
            className="absolute bottom-14 right-[34%] translate-x-1/2 -translate-y-1/2 size-14 rounded-full bg-[#00b894] text-white grid place-items-center shadow-lg shadow-[#00b894]/30 hover:scale-110 active:scale-95 transition-all z-20 cursor-pointer"
            title={services[5].title}
          >
            <ShieldCheck className="size-6 text-white" />
          </button>
          <div className="absolute bottom-12 right-0 w-80 text-left pl-6 flex flex-col items-start">
            <h3 className="text-base font-bold text-slate-900 font-sans">
              {services[5].title}
              <span className="block text-xs font-mono text-[#00b894] font-medium">{services[5].category}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-[240px] leading-relaxed">
              {services[5].description}
            </p>
          </div>
        </motion.div>

        {/* ── Mobile / Tablet Responsive Fallback ── */}
        <div className="lg:hidden space-y-8">
          <div className="relative size-60 mx-auto drop-shadow-xl">
            <Image
              src="/images/landing/servers-cluster.jpg"
              alt="Autonomous Agent Operations Cluster"
              fill
              className="object-contain"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {services.map(s => {
              const Icon = s.icon
              const isSelected = selectedService === s.id

              return (
                <div
                  key={s.id}
                  onClick={() => setSelectedService(s.id)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                    isSelected
                      ? 'border-[#00b894] bg-[#00b894]/5 shadow-md'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="size-11 rounded-full bg-[#00b894] text-white grid place-items-center shrink-0">
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {s.title}
                      <span className="block text-xs font-mono text-[#00b894]">{s.category}</span>
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {s.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
