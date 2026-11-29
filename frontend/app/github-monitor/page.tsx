'use client'

import { useEffect } from 'react'
import { GitHubMonitor } from '@/components/github/GitHubMonitor'
import { isJwtValid, logoutAndRedirectToLogin } from '@/lib/auth-session'

export default function GitHubMonitorPage() {
  useEffect(() => {
    const checkAuth = () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null
      if (!token || !isJwtValid(token)) {
        logoutAndRedirectToLogin()
      }
    }
    checkAuth()
    window.addEventListener('pageshow', checkAuth)
    window.addEventListener('popstate', checkAuth)
    return () => {
      window.removeEventListener('pageshow', checkAuth)
      window.removeEventListener('popstate', checkAuth)
    }
  }, [])

  return (
    <div className="h-full w-full overflow-hidden">
      <GitHubMonitor />
    </div>
  )
}
