/**
 * Ask AI API client.
 * Handles chat messaging, history retrieval, and history clearing.
 * All requests include the JWT auth token for per-user data isolation.
 */

function getApiBase(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL
  }
  if (typeof window !== 'undefined' && window.location.hostname) {
    return `${window.location.protocol}//${window.location.hostname}:8090`
  }
  return 'http://localhost:8090'
}

function getAuthHeaders(): Record<string, string> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

export interface AIChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  context_sources: string[]
  created_at: string
}

export interface AIChatHistoryResponse {
  messages: AIChatMessage[]
  total: number
}

/**
 * Send a message to the AI assistant and receive a context-aware response.
 */
export async function sendAIMessage(
  message: string,
  contextAreas: string[] = ['terminal', 'docker', 'github', 'deployment']
): Promise<AIChatMessage> {
  const res = await fetch(`${getApiBase()}/api/v1/ask-ai/chat`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      message,
      context_areas: contextAreas,
    }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`AI chat failed (${res.status}): ${err}`)
  }
  return res.json()
}

/**
 * Retrieve paginated chat history for the authenticated user.
 */
export async function getAIHistory(
  limit: number = 50,
  offset: number = 0
): Promise<AIChatHistoryResponse> {
  const res = await fetch(
    `${getApiBase()}/api/v1/ask-ai/history?limit=${limit}&offset=${offset}`,
    { headers: getAuthHeaders() }
  )
  if (!res.ok) {
    throw new Error(`Failed to fetch AI history (${res.status})`)
  }
  return res.json()
}

/**
 * Clear all chat history for the authenticated user.
 */
export async function clearAIHistory(): Promise<{ deleted: number }> {
  const res = await fetch(`${getApiBase()}/api/v1/ask-ai/history`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
  if (!res.ok) {
    throw new Error(`Failed to clear AI history (${res.status})`)
  }
  return res.json()
}
