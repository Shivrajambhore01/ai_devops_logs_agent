export function getUserIdFromToken(token: string | null): string | null {
  if (!token) return null
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
    return payload.sub || null
  } catch {
    return null
  }
}

export function getCurrentUserId(): string | null {
  if (typeof window === 'undefined') return null
  return getUserIdFromToken(localStorage.getItem('auth_token'))
}

export function isJwtValid(token: string | null): boolean {
  if (!token) return false
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return false
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return false
    }
    return true
  } catch {
    return false
  }
}

export function clearAuthSession(): void {
  if (typeof window === 'undefined') return
  try {
    const keysToRemove: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (
        key &&
        (key.startsWith('auth_') ||
         key.startsWith('github_monitor_') ||
         key.startsWith('deployment_monitor_') ||
         key.startsWith('docker_'))
      ) {
        keysToRemove.push(key)
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k))
  } catch (err) {
    console.warn('Error clearing localStorage auth items:', err)
  }

  localStorage.removeItem('auth_token')
  localStorage.removeItem('auth_token_persist')
  sessionStorage.clear()
  document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax;'
}

export function logoutAndRedirectToLogin(): void {
  clearAuthSession()
  if (typeof window !== 'undefined') {
    window.location.replace('/login')
  }
}
