/**
 * Local Machine Agent Bridge configuration.
 *
 * Allows a cloud-deployed frontend (e.g., on Vercel) to route Terminal Hub and
 * Docker Monitor requests directly to a lightweight local backend running on
 * the user's own machine (http://127.0.0.1:8090) while keeping Auth, GitHub,
 * Deployment, and Ask AI connected to the cloud backend.
 */

const LOCAL_AGENT_ENABLED_KEY = 'pulseops_local_agent_enabled'
const LOCAL_AGENT_URL_KEY = 'pulseops_local_agent_url'
export const DEFAULT_LOCAL_AGENT_URL = 'http://127.0.0.1:8090'

export function isLocalAgentEnabled(): boolean {
  if (typeof window === 'undefined') return false
  return localStorage.getItem(LOCAL_AGENT_ENABLED_KEY) === 'true'
}

export function setLocalAgentEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(LOCAL_AGENT_ENABLED_KEY, enabled ? 'true' : 'false')
  window.dispatchEvent(new Event('pulseops-local-agent-changed'))
}

export function getLocalAgentUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_LOCAL_AGENT_URL
  const saved = localStorage.getItem(LOCAL_AGENT_URL_KEY)
  return (saved || DEFAULT_LOCAL_AGENT_URL).replace(/\/+$/, '')
}

export function setLocalAgentUrl(url: string): void {
  if (typeof window === 'undefined') return
  const normalized = (url || DEFAULT_LOCAL_AGENT_URL).trim().replace(/\/+$/, '')
  localStorage.setItem(LOCAL_AGENT_URL_KEY, normalized || DEFAULT_LOCAL_AGENT_URL)
  window.dispatchEvent(new Event('pulseops-local-agent-changed'))
}

export function getRuntimeApiBase(): string {
  if (isLocalAgentEnabled()) {
    return getLocalAgentUrl()
  }
  return (process.env.NEXT_PUBLIC_API_URL || DEFAULT_LOCAL_AGENT_URL).replace(/\/+$/, '')
}

export function getRuntimeWsBase(): string {
  if (isLocalAgentEnabled()) {
    const httpUrl = getLocalAgentUrl()
    return httpUrl.replace(/^https:\/\//i, 'wss://').replace(/^http:\/\//i, 'ws://')
  }
  return (process.env.NEXT_PUBLIC_WS_URL || 'ws://127.0.0.1:8090').replace(/\/+$/, '')
}

export async function checkLocalAgentHealth(url?: string): Promise<boolean> {
  const target = (url || getLocalAgentUrl()).replace(/\/+$/, '')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 2000)
  try {
    const res = await fetch(`${target}/health`, {
      method: 'GET',
      signal: controller.signal,
    })
    return res.ok
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}
