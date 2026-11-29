'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  Container,
  Copy,
  GitBranch,
  LoaderCircle,
  Rocket,
  Send,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  X,
} from 'lucide-react'
import {
  clearAIHistory,
  getAIHistory,
  sendAIMessage,
  type AIChatMessage,
} from '@/lib/ask-ai-api'

interface AskAIPanelProps {
  isOpen: boolean
  onClose: () => void
  userId?: string | null
  userName?: string | null
}

type ContextArea = 'terminal' | 'docker' | 'github' | 'deployment'

const CONTEXT_OPTIONS: {
  id: ContextArea
  label: string
  icon: typeof Terminal
  activeClass: string
}[] = [
  {
    id: 'terminal',
    label: 'Terminal',
    icon: Terminal,
    activeClass: 'border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-400',
  },
  {
    id: 'docker',
    label: 'Docker',
    icon: Container,
    activeClass: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'github',
    label: 'GitHub',
    icon: GitBranch,
    activeClass: 'border-purple-500/40 bg-purple-500/10 text-purple-600 dark:text-purple-400',
  },
  {
    id: 'deployment',
    label: 'Deployment',
    icon: Rocket,
    activeClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
]

const SUGGESTED_PROMPTS = [
  {
    label: 'Analyze recent errors',
    prompt: 'Analyze my recent Docker and Terminal errors, identify root causes, and give step-by-step fixes.',
  },
  {
    label: 'Review GitHub activity',
    prompt: 'Summarize my recent GitHub repositories and activity, and highlight anything that needs attention.',
  },
  {
    label: 'Check deployment health',
    prompt: 'Check my connected deployment projects and explain any build or runtime issues.',
  },
  {
    label: 'Explain in simple terms',
    prompt: 'Explain the most critical issue in my workspace right now in simple terms and show the exact command to fix it.',
  },
]

function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
      title="Copy code"
    >
      {copied ? (
        <>
          <Check className="size-3 text-emerald-400" />
          <span className="text-emerald-400">Copied</span>
        </>
      ) : (
        <>
          <Copy className="size-3" />
          <span>Copy</span>
        </>
      )}
    </button>
  )
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  // Split on inline code (`...`) and bold (**...**)
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g)
  return tokens.map((token, i) => {
    if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      return (
        <code
          key={i}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-primary"
        >
          {token.slice(1, -1)}
        </code>
      )
    }
    if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>
      )
    }
    return <span key={i}>{token}</span>
  })
}

function FormattedMessageContent({ content }: { content: string }) {
  // Split content into fenced code blocks and prose blocks
  const segments = content.split(/(```[\s\S]*?```)/g)

  return (
    <div className="space-y-2.5 text-[13px] leading-relaxed">
      {segments.map((segment, idx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3)
          const firstNewline = inner.indexOf('\n')
          const lang = firstNewline !== -1 ? inner.slice(0, firstNewline).trim() : ''
          const code = firstNewline !== -1 ? inner.slice(firstNewline + 1) : inner

          return (
            <div
              key={idx}
              className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/90 px-3 py-1.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  {lang || 'code'}
                </span>
                <CopyCodeButton code={code.trimEnd()} />
              </div>
              <pre className="overflow-x-auto p-3 font-mono text-[11.5px] leading-5 text-zinc-100">
                <code>{code.trimEnd()}</code>
              </pre>
            </div>
          )
        }

        // Render prose lines (headings, lists, paragraphs)
        const lines = segment.split('\n')
        return (
          <div key={idx} className="space-y-1.5">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim()
              if (!trimmed) return <div key={lineIdx} className="h-1" />

              if (trimmed.startsWith('### ')) {
                return (
                  <h4 key={lineIdx} className="pt-1 text-xs font-bold uppercase tracking-wider text-primary">
                    {renderInlineFormatting(trimmed.slice(4))}
                  </h4>
                )
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h3 key={lineIdx} className="pt-1 text-sm font-bold text-foreground">
                    {renderInlineFormatting(trimmed.slice(3))}
                  </h3>
                )
              }
              if (trimmed.startsWith('# ')) {
                return (
                  <h3 key={lineIdx} className="pt-1 text-sm font-bold text-foreground">
                    {renderInlineFormatting(trimmed.slice(2))}
                  </h3>
                )
              }
              if (/^[-*•]\s+/.test(trimmed)) {
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary/70" />
                    <span className="flex-1">{renderInlineFormatting(trimmed.replace(/^[-*•]\s+/, ''))}</span>
                  </div>
                )
              }
              if (/^\d+\.\s+/.test(trimmed)) {
                const match = trimmed.match(/^(\d+\.)\s+(.*)$/)
                if (match) {
                  return (
                    <div key={lineIdx} className="flex items-start gap-2 pl-1">
                      <span className="font-mono text-xs font-semibold text-primary shrink-0">
                        {match[1]}
                      </span>
                      <span className="flex-1">{renderInlineFormatting(match[2])}</span>
                    </div>
                  )
                }
              }

              return (
                <p key={lineIdx} className="text-foreground/90">
                  {renderInlineFormatting(line)}
                </p>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

export function AskAIPanel({ isOpen, onClose, userId, userName }: AskAIPanelProps) {
  const [messages, setMessages] = useState<AIChatMessage[]>([])
  const [input, setInput] = useState('')
  const [selectedAreas, setSelectedAreas] = useState<ContextArea[]>([
    'terminal',
    'docker',
    'github',
    'deployment',
  ])
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [sending, setSending] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  // Reset and load authenticated user's isolated chat history whenever userId changes or panel opens
  const loadHistory = useCallback(async () => {
    if (!isOpen) return
    setLoadingHistory(true)
    setError(null)
    try {
      const data = await getAIHistory(50, 0)
      setMessages(data.messages || [])
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not load AI chat history.'
      setError(msg)
    } finally {
      setLoadingHistory(false)
    }
  }, [isOpen])

  useEffect(() => {
    // Clear local state immediately when userId changes to prevent cross-account flash
    setMessages([])
    setError(null)
  }, [userId])

  useEffect(() => {
    if (isOpen) {
      loadHistory()
      setTimeout(() => inputRef.current?.focus(), 220)
    }
  }, [isOpen, userId, loadHistory])

  useEffect(() => {
    if (isOpen) {
      scrollToBottom()
    }
  }, [messages, sending, isOpen, scrollToBottom])

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  const toggleArea = (area: ContextArea) => {
    setSelectedAreas((prev) => {
      if (prev.includes(area)) {
        // Keep at least one area selected
        if (prev.length === 1) return prev
        return prev.filter((a) => a !== area)
      }
      return [...prev, area]
    })
  }

  const handleSend = async (customText?: string) => {
    const text = (customText ?? input).trim()
    if (!text || sending) return

    setError(null)
    if (!customText) setInput('')

    const optimisticUserMsg: AIChatMessage = {
      id: `temp-user-${Date.now()}`,
      role: 'user',
      content: text,
      context_sources: selectedAreas,
      created_at: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, optimisticUserMsg])
    setSending(true)

    try {
      const reply = await sendAIMessage(text, selectedAreas)
      setMessages((prev) => [...prev, reply])
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to get response from Ask AI.'
      setError(msg)
    } finally {
      setSending(false)
    }
  }

  const handleClear = async () => {
    if (clearing || messages.length === 0) return
    setClearing(true)
    setError(null)
    try {
      await clearAIHistory()
      setMessages([])
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to clear chat history.'
      setError(msg)
    } finally {
      setClearing(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="ask-ai-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          {/* Right-side Sliding Panel */}
          <motion.aside
            key="ask-ai-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 34 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[480px] flex-col border-l border-border bg-background/95 shadow-2xl backdrop-blur-xl"
            aria-label="Ask AI Assistant Panel"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3.5 bg-card/60">
              <div className="flex items-center gap-3">
                <div className="relative grid size-9 place-items-center rounded-full">
                  <span
                    aria-hidden="true"
                    className="animate-ai-ring pointer-events-none absolute -inset-[1.5px] rounded-full"
                    style={{
                      background:
                        'conic-gradient(from 0deg, rgba(99,102,241,0.2) 0deg, rgba(99,102,241,0.2) 230deg, #38bdf8 285deg, #a855f7 340deg, #ffffff 358deg, rgba(99,102,241,0.2) 360deg)',
                    }}
                  />
                  <span className="relative z-10 grid size-8 place-items-center rounded-full bg-background text-primary">
                    <Sparkles className="size-4" />
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold tracking-tight text-foreground">
                      Ask AI Assistant
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck className="size-2.5" />
                      Isolated
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {userName ? `Context scoped to ${userName}` : 'Context-aware DevOps debugging'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClear}
                    disabled={clearing}
                    title="Clear chat history"
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors disabled:opacity-50"
                  >
                    {clearing ? (
                      <LoaderCircle className="size-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="size-3.5" />
                    )}
                    <span className="hidden sm:inline text-[11px]">Clear</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Ask AI Panel"
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Context Area Toggles */}
            <div className="border-b border-border bg-muted/20 px-4 py-2.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Active Context Sources
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {selectedAreas.length}/4 enabled
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CONTEXT_OPTIONS.map((opt) => {
                  const Icon = opt.icon
                  const isActive = selectedAreas.includes(opt.id)
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleArea(opt.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-all ${
                        isActive
                          ? opt.activeClass
                          : 'border-border bg-background/60 text-muted-foreground hover:bg-muted hover:text-foreground opacity-65'
                      }`}
                    >
                      <Icon className="size-3" />
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {loadingHistory ? (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
                  <LoaderCircle className="size-6 animate-spin text-primary" />
                  <p className="text-xs">Loading your private AI history...</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center px-2">
                  <div className="mb-3 grid size-12 place-items-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
                    <Sparkles className="size-6" />
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Your Personal DevOps AI
                  </h3>
                  <p className="mt-1 max-w-xs text-xs text-muted-foreground leading-relaxed">
                    Ask me about your Terminal sessions, Docker containers & errors, GitHub repos, or Deployment logs. Everything stays isolated to your account.
                  </p>

                  <div className="mt-5 grid w-full gap-2">
                    {SUGGESTED_PROMPTS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => handleSend(item.prompt)}
                        className="group flex flex-col items-start rounded-xl border border-border bg-card/70 px-3.5 py-2.5 text-left transition-all hover:border-primary/40 hover:bg-accent/50"
                      >
                        <span className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                          {item.label}
                        </span>
                        <span className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                          {item.prompt}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  const isUser = msg.role === 'user'
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 ${
                          isUser
                            ? 'bg-primary text-primary-foreground rounded-br-sm'
                            : 'border border-border bg-card text-card-foreground rounded-bl-sm shadow-xs'
                        }`}
                      >
                        {isUser ? (
                          <p className="whitespace-pre-wrap text-[13px] leading-relaxed">
                            {msg.content}
                          </p>
                        ) : (
                          <FormattedMessageContent content={msg.content} />
                        )}
                      </div>
                      {!isUser && msg.context_sources && msg.context_sources.length > 0 && (
                        <div className="mt-1 flex items-center gap-1 px-1">
                          <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground/70">
                            Sources: {msg.context_sources.join(' · ')}
                          </span>
                        </div>
                      )}
                    </div>
                  )
                })
              )}

              {sending && (
                <div className="flex items-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2.5 text-xs text-muted-foreground shadow-xs">
                    <LoaderCircle className="size-3.5 animate-spin text-primary" />
                    <span>Analyzing your workspace data...</span>
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {error}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Footer */}
            <div className="border-t border-border bg-card/60 p-3">
              <div className="flex items-end gap-2 rounded-xl border border-border bg-background p-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about errors, Docker, GitHub, or deployments..."
                  rows={2}
                  disabled={sending}
                  className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent px-1.5 py-1 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => handleSend()}
                  disabled={!input.trim() || sending}
                  aria-label="Send message"
                  className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground transition-all hover:bg-primary/90 active:scale-95 disabled:opacity-40 disabled:pointer-events-none"
                >
                  {sending ? (
                    <LoaderCircle className="size-4 animate-spin" />
                  ) : (
                    <Send className="size-3.5" />
                  )}
                </button>
              </div>
              <p className="mt-1.5 px-1 text-[10px] text-muted-foreground/70">
                Press <kbd className="rounded border border-border px-1 font-mono text-[9px]">Enter</kbd> to send · <kbd className="rounded border border-border px-1 font-mono text-[9px]">Shift+Enter</kbd> for new line
              </p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
