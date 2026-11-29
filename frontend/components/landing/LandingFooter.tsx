'use client'

import Link from 'next/link'
import { Activity, ShieldCheck, Terminal, Cpu, GitBranch, Server, Cloud, Sparkles } from 'lucide-react'

export function LandingFooter() {
  return (
    <footer className="w-full bg-[#151c28] text-slate-400 font-sans border-t border-slate-800/80">
      {/* ── Main Footer Columns ── */}
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          {/* Column 1: Brand & Overview */}
          <div className="space-y-4">
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-bold tracking-tight text-white font-sans">
                  AI DevOps <span className="text-[#00b894] font-extrabold">Agent</span>
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Next-generation autonomous DevOps intelligence platform. Real-time Docker container monitoring,
              Gemini 2.5 Flash &amp; local Ollama root-cause analysis, and multi-branch GitHub intelligence under one unified pane.
            </p>

            <div className="pt-2 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="size-1.5 rounded-full bg-[#00b894] animate-ping" />
                LangGraph Engine Active
              </span>
            </div>
          </div>

          {/* Column 2: Incident Resolution Suite */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white tracking-wide uppercase font-sans">
              Incident Suite
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors flex items-center gap-1.5">
                  <Terminal className="size-3 text-[#00b894]" />
                  <span>AI Command Center</span>
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  Docker Container Stream Monitor
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  GitHub Multi-Branch Commit Risk
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  Multi-Cloud Deployment Logs
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  Root Cause Diagnostics (RCA)
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  Docker Sandbox Fix Validation
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Supported Platforms */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white tracking-wide uppercase font-sans">
              Integrations
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  Docker Engine &amp; Compose
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  GitHub &amp; GitHub Actions
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  Vercel Deployment Logs
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  Railway &amp; Render Cloud
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  PostgreSQL &amp; Redis Cache
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  Python FastAPI &amp; Node.js
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Architecture & AI Engines */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white tracking-wide uppercase font-sans">
              AI &amp; Safety
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  LangGraph Multi-Node Pipeline
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  Google Gemini 2.5 Flash
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  Local Ollama (Qwen2.5-Coder)
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  Mandatory Human Sign-Off Gate
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  Isolated Docker Sandbox
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#00b894] transition-colors">
                  Local Token &amp; Secret Security
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* ── Sub-footer Copyright & Telemetry Bar ── */}
        <div className="mt-14 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} AI DevOps Agent. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="hover:text-slate-300 transition-colors">Command Center</Link>
            <Link href="/dashboard" className="hover:text-slate-300 transition-colors">Live Telemetry</Link>
            <Link href="/dashboard" className="text-[#00b894] hover:underline font-mono">
              Launch Console →
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
