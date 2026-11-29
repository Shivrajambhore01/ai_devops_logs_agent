'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { clearAuthSession } from '@/lib/auth-session'

interface SignUpCardProps {
  initialMode?: 'login' | 'signup'
  onToggleMode?: (mode: 'login' | 'signup') => void
  onSuccess?: () => void
}

export function SignUpCard({
  initialMode = 'login',
  onToggleMode,
  onSuccess,
}: SignUpCardProps) {
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    rememberMe: true,
  })
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleModeSwitch = (newMode: 'login' | 'signup') => {
    setMode(newMode)
    setError(null)
    if (onToggleMode) onToggleMode(newMode)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    const API_BASE =
      process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8090'

    try {
      if (mode === 'signup') {
        // ── Register ──────────────────────────────────────────────────────
        const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
            full_name: formData.name.trim() || undefined,
            role: 'ENGINEER',
          }),
        })

        const data = await res.json()

        if (!res.ok) {
          throw new Error(
            data?.detail || 'Registration failed. Please try again.'
          )
        }

        // Auto-login after successful registration
        const loginRes = await fetch(`${API_BASE}/api/v1/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
          }),
        })

        const loginData = await loginRes.json()
        if (!loginRes.ok) {
          throw new Error(loginData?.detail || 'Auto-login failed after registration.')
        }

        // Purge previous user's credentials from localStorage and store new user session
        if (typeof window !== 'undefined') {
          clearAuthSession()
          localStorage.setItem('auth_token', loginData.access_token)
          document.cookie = `auth_token=${loginData.access_token}; path=/; max-age=604800; SameSite=Lax`
          if (formData.rememberMe) {
            localStorage.setItem('auth_token_persist', '1')
          }
        }
      } else {
        // ── Login ─────────────────────────────────────────────────────────
        const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
          }),
        })

        const data = await res.json()

        if (!res.ok) {
          throw new Error(
            data?.detail || 'Login failed. Check your email and password.'
          )
        }

        // Purge previous user's credentials from localStorage and store new user session
        if (typeof window !== 'undefined') {
          clearAuthSession()
          localStorage.setItem('auth_token', data.access_token)
          document.cookie = `auth_token=${data.access_token}; path=/; max-age=604800; SameSite=Lax`
          if (formData.rememberMe) {
            localStorage.setItem('auth_token_persist', '1')
          }
        }
      }

      setIsSuccess(true)
      setTimeout(() => {
        if (onSuccess) onSuccess()
        window.location.replace('/dashboard')
      }, 600)
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred.')
    } finally {
      if (!isSuccess) setIsLoading(false)
    }
  }

  const handleOAuthLogin = (provider: string) => {
    setError(
      `${provider} OAuth is not yet configured. Use email + password to sign in.`
    )
  }

  return (
    <div
      className="w-full max-w-[390px] sm:max-w-[400px] rounded-[26px] sm:rounded-[28px] backdrop-blur-2xl bg-white/85 sm:bg-white/90 border border-white/90 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.16),0_4px_16px_rgba(0,0,0,0.06),inset_0_1px_1px_0_rgba(255,255,255,0.95)] p-4 sm:p-5 text-slate-900 transition-all duration-300 relative select-none font-sans"
      style={{
        fontFamily:
          "var(--font-inter), 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* ── Top Brand Status Bar ── */}
      <div className="flex items-center justify-between mb-2">
        <Link
          href="/landing"
          className="flex items-center gap-1 group cursor-pointer"
        >
          <span className="text-xs sm:text-sm font-extrabold tracking-tight text-slate-900 group-hover:text-slate-800 transition-colors">
            AI DevOps{' '}
            <span className="text-[#00b894] font-black group-hover:drop-shadow-[0_0_10px_#00b894] transition-all">
              Agent
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-[#00b894]/40 text-[9px] font-mono font-bold text-emerald-800 shadow-sm">
          <span className="size-1.5 rounded-full bg-[#00b894] animate-pulse" />
          <span>Active Sandbox</span>
        </div>
      </div>

      {/* ── Title & Subtitle ── */}
      <div className="mb-2.5 sm:mb-3">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-none">
          {mode === 'login' ? 'Sign in' : 'Sign up'}
        </h1>
        <p className="text-slate-600 text-xs font-medium mt-1 leading-tight">
          {mode === 'login'
            ? 'Good to see you again.'
            : 'Get started with autonomous DevOps observability.'}
        </p>
      </div>

      {/* ── Error Banner ── */}
      {error && (
        <div className="mb-2.5 flex items-start gap-2 px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] font-medium leading-snug">
          <AlertCircle className="size-3.5 flex-shrink-0 mt-0.5 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/* ── Authentication Form ── */}
      <form onSubmit={handleSubmit} className="space-y-2 sm:space-y-2.5">
        {mode === 'signup' && (
          <div>
            <label className="block text-[11px] font-bold text-slate-800 mb-0.5 tracking-wide">
              Full name
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="Alex Mercer"
              disabled={isLoading || isSuccess}
              className="w-full px-3 py-2 sm:py-2.5 rounded-xl bg-white/95 hover:bg-white focus:bg-white border border-slate-300 hover:border-slate-400 focus:border-[#00b894] focus:ring-2 focus:ring-[#00b894]/30 text-slate-900 placeholder:text-slate-400 text-xs sm:text-sm font-medium outline-none shadow-sm transition-all duration-200 disabled:opacity-60"
            />
          </div>
        )}

        <div>
          <label className="block text-[11px] font-bold text-slate-800 mb-0.5 tracking-wide">
            Email address
          </label>
          <input
            type="email"
            required
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            placeholder="you@studio.com"
            autoComplete="email"
            disabled={isLoading || isSuccess}
            className="w-full px-3 py-2 sm:py-2.5 rounded-xl bg-white/95 hover:bg-white focus:bg-white border border-slate-300 hover:border-slate-400 focus:border-[#00b894] focus:ring-2 focus:ring-[#00b894]/30 text-slate-900 placeholder:text-slate-400 text-xs sm:text-sm font-medium outline-none shadow-sm transition-all duration-200 disabled:opacity-60"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-800 mb-0.5 tracking-wide">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              placeholder="••••••••••••"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              minLength={8}
              disabled={isLoading || isSuccess}
              className="w-full px-3 py-2 sm:py-2.5 pr-9 rounded-xl bg-white/95 hover:bg-white focus:bg-white border border-slate-300 hover:border-slate-400 focus:border-[#00b894] focus:ring-2 focus:ring-[#00b894]/30 text-slate-900 placeholder:text-slate-400 text-xs sm:text-sm font-medium outline-none shadow-sm transition-all duration-200 disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              tabIndex={-1}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer p-0.5"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          {mode === 'signup' && (
            <p className="text-[10px] text-slate-400 mt-0.5 ml-0.5">
              Minimum 8 characters
            </p>
          )}
        </div>

        {/* ── Remember Me & Forgot Password ── */}
        <div className="flex items-center justify-between text-[11px] pt-0">
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 hover:text-slate-900 select-none transition-colors group">
            <input
              type="checkbox"
              checked={formData.rememberMe}
              onChange={(e) =>
                setFormData({ ...formData, rememberMe: e.target.checked })
              }
              className="size-3.5 rounded border border-slate-400 bg-white checked:bg-[#00b894] checked:border-[#00b894] accent-[#00b894] cursor-pointer transition-all"
            />
            <span className="font-semibold text-slate-700 group-hover:text-slate-900">
              Remember me
            </span>
          </label>

          {mode === 'login' ? (
            <a
              href="#forgot-password"
              onClick={(e) => {
                e.preventDefault()
                alert(
                  'Contact your admin or use the Forgot Password API endpoint:\nPOST /api/v1/auth/forgot-password'
                )
              }}
              className="text-slate-700 hover:text-[#00b894] underline underline-offset-2 hover:decoration-[#00b894] font-semibold transition-all"
            >
              Forgot password?
            </a>
          ) : (
            <span className="text-[10px] text-slate-500 font-medium">
              Enterprise SOC2
            </span>
          )}
        </div>

        {/* ── Primary Submit Button ── */}
        <div className="pt-1">
          <button
            type="submit"
            disabled={isLoading || isSuccess}
            className={`w-full py-2.5 sm:py-3 px-4 rounded-xl font-extrabold text-xs sm:text-sm tracking-tight transition-all duration-200 shadow-[0_10px_24px_rgba(0,0,0,0.1),0_2px_4px_rgba(0,0,0,0.05)] flex items-center justify-center gap-1.5 group cursor-pointer active:scale-[0.98] border border-slate-200/90 disabled:cursor-not-allowed ${
              isSuccess
                ? 'bg-[#00b894] text-slate-950 shadow-[0_0_20px_rgba(0,184,148,0.6)] border-[#00b894]'
                : 'bg-white text-slate-950 hover:bg-[#00b894] hover:text-slate-950 hover:border-[#00b894] hover:shadow-[0_0_24px_rgba(0,184,148,0.5)] disabled:bg-slate-100 disabled:text-slate-400'
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>
                  {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                </span>
              </>
            ) : isSuccess ? (
              <>
                <Check className="size-4 text-slate-950 stroke-[2.5]" />
                <span>Success! Redirecting...</span>
              </>
            ) : (
              <>
                <span>{mode === 'login' ? 'Sign in' : 'Sign up'}</span>
                <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* ── Or Continue With Divider ── */}
      <div className="relative my-2.5 sm:my-3 flex items-center justify-center">
        <div className="w-full border-t border-slate-300" />
        <span className="absolute bg-[#2d3748] text-slate-200 px-3 py-0.5 text-[10px] font-semibold tracking-wide rounded-full shadow-sm">
          or continue with
        </span>
      </div>

      {/* ── 3 Social Buttons (UI only for now) ── */}
      <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={() => handleOAuthLogin('Enterprise SSO')}
          title="Sign in with Enterprise SSO"
          className="py-2 px-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 hover:border-slate-400 shadow-sm hover:shadow flex items-center justify-center text-slate-700 hover:text-slate-950 transition-all duration-200 hover:scale-[1.03] active:scale-95 cursor-pointer"
        >
          <Globe className="size-4 stroke-[1.9]" />
        </button>

        <button
          type="button"
          onClick={() => handleOAuthLogin('GitHub')}
          title="Sign in with GitHub"
          className="py-2 px-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 hover:border-slate-400 shadow-sm hover:shadow flex items-center justify-center text-slate-900 transition-all duration-200 hover:scale-[1.03] active:scale-95 cursor-pointer"
        >
          <svg className="size-4 fill-slate-900" viewBox="0 0 24 24">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
            />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => handleOAuthLogin('Google')}
          title="Sign in with Google"
          className="py-2 px-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 hover:border-slate-400 shadow-sm hover:shadow flex items-center justify-center transition-all duration-200 hover:scale-[1.03] active:scale-95 cursor-pointer"
        >
          <svg className="size-4" viewBox="0 0 24 24">
            <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z" />
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z" />
            <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3 0-.8.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15.2c0 2.8.7 5.5 1.9 7.9l3.7-2.9z" />
            <path fill="#34A853" d="M12 23.5c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16.5C3.7 20.2 7.5 23.5 12 23.5z" />
          </svg>
        </button>
      </div>

      {/* ── Footer Link ── */}
      <div className="mt-2.5 pt-0.5 text-center space-y-0.5">
        <p className="text-[11px] sm:text-xs text-slate-600 font-medium">
          {mode === 'login' ? (
            <>
              New to AI DevOps?{' '}
              <button
                type="button"
                onClick={() => handleModeSwitch('signup')}
                className="text-slate-900 font-extrabold underline underline-offset-2 hover:text-[#00b894] hover:decoration-[#00b894] transition-colors cursor-pointer"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => handleModeSwitch('login')}
                className="text-slate-900 font-extrabold underline underline-offset-2 hover:text-[#00b894] hover:decoration-[#00b894] transition-colors cursor-pointer"
              >
                Sign in
              </button>
            </>
          )}
        </p>

        <p className="text-[10px] text-slate-400 font-medium tracking-wide">
          Demo — nothing is sent.
        </p>
      </div>
    </div>
  )
}
