'use client'

import { useState, useEffect, useCallback } from 'react'
import { Check, Cloud, Copy, Laptop, RefreshCw } from 'lucide-react'
import {
  checkLocalAgentHealth,
  DEFAULT_LOCAL_AGENT_URL,
  getLocalAgentUrl,
  isLocalAgentEnabled,
  setLocalAgentEnabled,
  setLocalAgentUrl,
} from '@/lib/local-agent'

interface LocalAgentBannerProps {
  onModeChange?: () => void
}

export function LocalAgentBanner({ onModeChange }: LocalAgentBannerProps) {
  const [enabled, setEnabled] = useState(false)
  const [agentUrl, setAgentUrl] = useState(DEFAULT_LOCAL_AGENT_URL)
  const [connected, setConnected] = useState<boolean | null>(null)
  const [checking, setChecking] = useState(false)
  const [copied, setCopied] = useState(false)

  const checkHealth = useCallback(async (urlToCheck?: string) => {
    setChecking(true)
    const ok = await checkLocalAgentHealth(urlToCheck)
    setConnected(ok)
    setChecking(false)
    return ok
  }, [])

  useEffect(() => {
    const isEn = isLocalAgentEnabled()
    const url = getLocalAgentUrl()
    setEnabled(isEn)
    setAgentUrl(url)
    if (isEn) {
      checkHealth(url)
    }
  }, [checkHealth])

  const handleToggle = async () => {
    const next = !enabled
    setEnabled(next)
    setLocalAgentEnabled(next)
    if (next) {
      await checkHealth(agentUrl)
    } else {
      setConnected(null)
    }
    onModeChange?.()
  }

  const handleUrlBlur = async () => {
    setLocalAgentUrl(agentUrl)
    if (enabled) {
      await checkHealth(agentUrl)
      onModeChange?.()
    }
  }

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText('cd backend && uvicorn app.main:app --host 127.0.0.1 --port 8090')
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card/80 px-4 py-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`grid size-8 shrink-0 place-items-center rounded-lg ${
              enabled
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'bg-primary/10 text-primary'
            }`}
          >
            {enabled ? <Laptop className="size-4" /> : <Cloud className="size-4" />}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-foreground">
                {enabled ? 'Local Machine Bridge Active' : 'Cloud Backend Mode'}
              </span>
              {enabled && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                    connected === true
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : connected === false
                        ? 'border-destructive/30 bg-destructive/10 text-destructive'
                        : 'border-border bg-muted text-muted-foreground'
                  }`}
                >
                  <span
                    className={`size-1.5 rounded-full ${
                      connected === true
                        ? 'bg-emerald-500'
                        : connected === false
                          ? 'bg-destructive'
                          : 'bg-muted-foreground'
                    }`}
                  />
                  {checking ? 'Checking...' : connected === true ? 'Connected' : connected === false ? 'Offline' : 'Unknown'}
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground truncate">
              {enabled
                ? 'Terminal & Docker commands run directly on the machine running the local bridge.'
                : 'Enable Local Machine Bridge to access this computer’s local terminal & Docker from the deployed app.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {enabled && (
            <>
              <input
                type="text"
                value={agentUrl}
                onChange={(e) => setAgentUrl(e.target.value)}
                onBlur={handleUrlBlur}
                placeholder="http://127.0.0.1:8090"
                className="w-44 rounded-lg border border-border bg-background px-2.5 py-1.5 font-mono text-[11px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="button"
                onClick={() => checkHealth(agentUrl)}
                disabled={checking}
                title="Test local bridge connection"
                className="rounded-lg border border-border bg-background p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <RefreshCw className={`size-3.5 ${checking ? 'animate-spin' : ''}`} />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleToggle}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              enabled
                ? 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400'
                : 'bg-primary text-primary-foreground hover:bg-primary/90'
            }`}
          >
            {enabled ? 'Switch to Cloud' : 'Connect Local Machine'}
          </button>
        </div>
      </div>

      {enabled && connected === false && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-300">
          <span>
            Start the local bridge on this machine to enable local Terminal & Docker:
            <code className="ml-1.5 rounded bg-background/80 px-1.5 py-0.5 font-mono text-[10.5px] text-foreground">
              cd backend && uvicorn app.main:app --host 127.0.0.1 --port 8090
            </code>
          </span>
          <button
            type="button"
            onClick={copyCommand}
            className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-background/80 px-2 py-0.5 text-[10px] font-semibold text-foreground hover:bg-background"
          >
            {copied ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      )}
    </div>
  )
}
