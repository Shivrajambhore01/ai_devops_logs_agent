'use client'

import { Sparkles } from 'lucide-react'

interface AskAIButtonProps {
  onClick: () => void
  isOpen?: boolean
}

export function AskAIButton({ onClick, isOpen = false }: AskAIButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open Ask AI Assistant"
      aria-expanded={isOpen}
      className={`group relative inline-flex items-center gap-2 rounded-full pl-1 pr-3 py-1 text-xs font-semibold transition-all duration-200 active:scale-95 ${
        isOpen
          ? 'bg-primary/15 text-primary ring-1 ring-primary/40 shadow-sm'
          : 'bg-card/80 text-foreground border border-border/80 hover:border-primary/40 hover:bg-accent/60 shadow-xs'
      }`}
    >
      {/* Circular Animated Ring Container */}
      <span className="relative grid size-7 place-items-center rounded-full">
        {/* Outer soft rotating glow */}
        <span
          aria-hidden="true"
          className="animate-ai-ring pointer-events-none absolute -inset-[2px] rounded-full opacity-75 blur-[3px] transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #38bdf8 275deg, #818cf8 320deg, #c084fc 350deg, transparent 360deg)',
          }}
        />

        {/* Crisp rotating glowing light line */}
        <span
          aria-hidden="true"
          className="animate-ai-ring pointer-events-none absolute -inset-[1.5px] rounded-full"
          style={{
            background:
              'conic-gradient(from 0deg, rgba(99,102,241,0.18) 0deg, rgba(99,102,241,0.18) 230deg, #38bdf8 285deg, #a855f7 335deg, #ffffff 355deg, rgba(99,102,241,0.18) 360deg)',
          }}
        />

        {/* Secondary subtle counter-rotating shimmer */}
        <span
          aria-hidden="true"
          className="animate-ai-ring-slow pointer-events-none absolute -inset-[1px] rounded-full opacity-50"
          style={{
            background:
              'conic-gradient(from 180deg, transparent 0deg, transparent 290deg, rgba(56,189,248,0.65) 330deg, transparent 360deg)',
          }}
        />

        {/* Inner circle mask */}
        <span
          className={`relative z-10 grid size-[24px] place-items-center rounded-full transition-colors duration-200 ${
            isOpen
              ? 'bg-primary text-primary-foreground'
              : 'bg-background text-primary group-hover:bg-primary/10'
          }`}
        >
          <Sparkles className="size-3.5 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
        </span>
      </span>

      {/* Label */}
      <span className="bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 bg-clip-text text-transparent font-bold tracking-tight dark:from-sky-400 dark:via-indigo-400 dark:to-purple-400">
        Ask AI
      </span>
    </button>
  )
}
