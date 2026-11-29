'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  GitBranch,
  GitCommit,
  Search,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Sparkles,
  KeyRound,
  Lock,
  Globe,
  ArrowRight,
  Eye,
  EyeOff,
  ChevronLeft,
  FolderGit2,
  FileCode2,
  Check,
  Copy,
  ChevronDown,
  ChevronUp,
  Zap,
} from 'lucide-react'
import {
  getGitHubStatus,
  connectGitHubToken,
  connectGitHubEnvToken,
  disconnectGitHub,
  fetchGitHubRepos,
  fetchBranchesWithCommits,
  fetchCommitDeepAnalysis,
  GitHubUserProfile,
  GitHubRepository,
  BranchesWithCommitsResponse,
  GitHubCommitItem,
  CommitDeepAnalysisResponse,
} from '@/lib/github-monitor-api'

function GithubIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  )
}

const RISK_BADGE: Record<string, { badge: string; border: string; bg: string; text: string }> = {
  CRITICAL: { badge: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30', border: 'border-red-500/30', bg: 'bg-red-500/5', text: 'text-red-600 dark:text-red-400' },
  HIGH:     { badge: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30', border: 'border-amber-500/30', bg: 'bg-amber-500/5', text: 'text-amber-600 dark:text-amber-400' },
  MEDIUM:   { badge: 'bg-yellow-500/15 text-yellow-600 dark:text-yellow-400 border-yellow-500/30', border: 'border-yellow-500/30', bg: 'bg-yellow-500/5', text: 'text-yellow-600 dark:text-yellow-400' },
  LOW:      { badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30', border: 'border-emerald-500/30', bg: 'bg-emerald-500/5', text: 'text-emerald-600 dark:text-emerald-400' },
}

const CATEGORY_STYLES: Record<string, { label: string; badge: string; icon: string }> = {
  SECURITY:       { label: 'Security & Auth', badge: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30', icon: '🛡️' },
  FEATURE:        { label: 'New Feature', badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30', icon: '✨' },
  BUG_FIX:        { label: 'Bug Fix', badge: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30', icon: '🐛' },
  INFRASTRUCTURE: { label: 'DevOps / Infra', badge: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30', icon: '⚙️' },
  REFACTOR:       { label: 'Refactor / Clean', badge: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30', icon: '🔄' },
  TEST:           { label: 'Testing & QA', badge: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30', icon: '🧪' },
}

function parseLegacyWhatWasDone(text: string) {
  if (!text) return { lead: '', items: [] }
  const parts = text.split(/(?=\b\d+\)\s*)/g).map(s => s.trim()).filter(Boolean)
  if (parts.length > 1) {
    const lead = parts[0].replace(/\bSpecifically,\s*it introduces:\s*/i, '').replace(/:\s*$/, '').trim()
    const items = parts.slice(1).map(p => p.replace(/^\d+\)\s*/, '').trim())
    return { lead, items }
  }
  return { lead: text, items: [] }
}

export function GitHubMonitor() {
  // Connection state
  const [isConnected, setIsConnected] = useState<boolean | null>(null)
  const [userProfile, setUserProfile] = useState<GitHubUserProfile | null>(null)
  const [tokenInput, setTokenInput] = useState('')
  const [showToken, setShowToken] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [connectError, setConnectError] = useState('')

  // Repository Selection state
  const [repositories, setRepositories] = useState<GitHubRepository[]>([])
  const [reposLoading, setReposLoading] = useState(false)
  const [repoSearch, setRepoSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'public' | 'private'>('all')
  const [selectedRepo, setSelectedRepo] = useState<GitHubRepository | null>(null)
  const [manualRepoInput, setManualRepoInput] = useState('')

  // Branch & Commits state
  const [branchesData, setBranchesData] = useState<BranchesWithCommitsResponse | null>(null)
  const [activeBranch, setActiveBranch] = useState<string>('')
  const [loadingCommits, setLoadingCommits] = useState(false)

  // Selected Commit Deep AI Analysis state
  const [selectedCommitSha, setSelectedCommitSha] = useState<string | null>(null)
  const [deepAnalysisMap, setDeepAnalysisMap] = useState<Record<string, CommitDeepAnalysisResponse>>({})
  const [loadingDeepAnalysis, setLoadingDeepAnalysis] = useState(false)
  const [expandedDiffFiles, setExpandedDiffFiles] = useState<Record<string, boolean>>({})
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null)
  const [activeDetailTab, setActiveDetailTab] = useState<'story' | 'diff' | 'devops'>('story')
  const [hasSystemToken, setHasSystemToken] = useState(false)

  // Check initial connection status on mount
  useEffect(() => {
    checkStatus()
  }, [])

  const checkStatus = async () => {
    try {
      const res = await getGitHubStatus()
      setIsConnected(res.connected)
      setUserProfile(res.user)
      if (res.has_system_token !== undefined) {
        setHasSystemToken(res.has_system_token)
      }
      if (res.connected) {
        loadRepositories()
      }
    } catch {
      setIsConnected(false)
    }
  }

  const loadRepositories = async (searchQuery?: string) => {
    setReposLoading(true)
    try {
      const repos = await fetchGitHubRepos(searchQuery)
      setRepositories(repos)
      // DO NOT auto-select repo: let user explicitly choose!
    } catch (err: any) {
      console.error('Failed to load GitHub repos:', err)
    } finally {
      setReposLoading(false)
    }
  }

  const handleConnectToken = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = tokenInput.trim()
    if (!trimmed) return
    setConnecting(true)
    setConnectError('')
    try {
      const res = await connectGitHubToken(trimmed)
      setIsConnected(true)
      setUserProfile(res.user)
      setTokenInput('')
      setRepositories([])
      setSelectedRepo(null)
      setBranchesData(null)
      setSelectedCommitSha(null)
      setDeepAnalysisMap({})
      setConnecting(false)
      loadRepositories()
    } catch (err: any) {
      setConnectError(err.message || 'Failed to connect GitHub token')
      setConnecting(false)
    }
  }

  const handleConnectEnvToken = async () => {
    setConnecting(true)
    setConnectError('')
    try {
      const res = await connectGitHubEnvToken()
      setIsConnected(true)
      setUserProfile(res.user)
      setTokenInput('')
      setRepositories([])
      setSelectedRepo(null)
      setBranchesData(null)
      setSelectedCommitSha(null)
      setDeepAnalysisMap({})
      setConnecting(false)
      loadRepositories()
    } catch (err: any) {
      setConnectError(err.message || 'Failed to connect using environment token')
      setConnecting(false)
    }
  }

  const handleDisconnect = async () => {
    if (!confirm('Disconnect your GitHub account from GitHub Monitor?')) return
    try {
      await disconnectGitHub()
      setIsConnected(false)
      setUserProfile(null)
      setRepositories([])
      setSelectedRepo(null)
      setBranchesData(null)
      setSelectedCommitSha(null)
      setDeepAnalysisMap({})
      setTokenInput('')
    } catch (err: any) {
      console.error('Failed to disconnect GitHub:', err)
    }
  }

  const handleSelectRepo = async (repo: GitHubRepository) => {
    setSelectedRepo(repo)
    setLoadingCommits(true)
    setSelectedCommitSha(null)
    try {
      const data = await fetchBranchesWithCommits(repo.owner.login, repo.name)
      setBranchesData(data)
      const initialBranch = data.default_branch || data.branches[0]?.name || 'main'
      setActiveBranch(initialBranch)

      // Auto-select the first commit of the initial branch
      const branchObj = data.branches.find(b => b.name === initialBranch)
      if (branchObj && branchObj.commits.length > 0) {
        handleSelectCommit(repo.owner.login, repo.name, branchObj.commits[0].sha)
      }
    } catch (err: any) {
      console.error('Failed to load branches & commits:', err)
    } finally {
      setLoadingCommits(false)
    }
  }

  const handleManualRepoSelect = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = manualRepoInput.trim()
    if (!trimmed.includes('/')) {
      alert('Please enter a valid format: owner/repo (e.g. Shivrajambhore01/ai_devops_logs_agent)')
      return
    }
    const [owner, repoName] = trimmed.split('/')
    const dummyRepo: GitHubRepository = {
      id: Date.now(),
      name: repoName,
      full_name: trimmed,
      owner: { login: owner, avatar_url: '' },
      private: false,
      html_url: `https://github.com/${trimmed}`,
      default_branch: 'main',
      updated_at: new Date().toISOString(),
      language: 'Unknown',
      stargazers_count: 0,
      forks_count: 0,
      open_issues_count: 0,
    }
    handleSelectRepo(dummyRepo)
  }

  const handleSelectBranch = (branchName: string) => {
    setActiveBranch(branchName)
    const branchObj = branchesData?.branches.find(b => b.name === branchName)
    if (branchObj && branchObj.commits.length > 0 && selectedRepo) {
      handleSelectCommit(selectedRepo.owner.login, selectedRepo.name, branchObj.commits[0].sha)
    } else {
      setSelectedCommitSha(null)
    }
  }

  const handleSelectCommit = async (owner: string, repoName: string, commitSha: string) => {
    setSelectedCommitSha(commitSha)
    if (deepAnalysisMap[commitSha]) {
      return // Already cached
    }

    setLoadingDeepAnalysis(true)
    try {
      const deep = await fetchCommitDeepAnalysis(owner, repoName, commitSha)
      setDeepAnalysisMap(prev => ({ ...prev, [commitSha]: deep }))
    } catch (err: any) {
      console.error(`Failed to load deep commit analysis for ${commitSha}:`, err)
    } finally {
      setLoadingDeepAnalysis(false)
    }
  }

  const handleCopyCommand = (cmd: string) => {
    navigator.clipboard.writeText(cmd)
    setCopiedCmd(cmd)
    setTimeout(() => setCopiedCmd(null), 2000)
  }

  const toggleDiffFile = (filename: string) => {
    setExpandedDiffFiles(prev => ({ ...prev, [filename]: !prev[filename] }))
  }

  const filteredRepos = useMemo(() => {
    let list = repositories
    if (filterType === 'public') list = list.filter(r => !r.private)
    if (filterType === 'private') list = list.filter(r => r.private)
    if (!repoSearch.trim()) return list
    const q = repoSearch.toLowerCase()
    return list.filter(
      r => r.full_name.toLowerCase().includes(q) || (r.description && r.description.toLowerCase().includes(q))
    )
  }, [repositories, repoSearch, filterType])

  const currentBranchData = branchesData?.branches.find(b => b.name === activeBranch)
  const currentDeep = selectedCommitSha ? deepAnalysisMap[selectedCommitSha] : null

  return (
    <div className="flex flex-col h-full bg-background text-foreground overflow-hidden">
      {/* ── Top Header Bar ── */}
      <div className="px-6 py-4 border-b border-border shrink-0 bg-card flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/30 grid place-items-center text-primary">
            <GithubIcon className="size-5 text-foreground" />
          </div>
          <div>
            <h1 className="text-base font-bold text-foreground tracking-tight flex items-center gap-2">
              GitHub Monitor
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/30 font-semibold">
                Multi-Branch AI Intelligence
              </span>
            </h1>
            <p className="text-xs text-muted-foreground">
              Automated code risk evaluation &amp; deep diff-based AI analysis across commits
            </p>
          </div>
        </div>

        {/* Right Header Status / Account Chip */}
        <div className="flex items-center gap-2">
          {isConnected && userProfile ? (
            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 dark:bg-card px-3 py-1.5">
              {userProfile.avatar_url && (
                <img src={userProfile.avatar_url} alt={userProfile.login} className="size-5 rounded-full border border-border" />
              )}
              <span className="text-xs font-mono font-medium text-foreground">@{userProfile.login}</span>
              <span className="size-1.5 rounded-full bg-emerald-500" />
              <button
                onClick={handleDisconnect}
                className="text-[10px] text-muted-foreground hover:text-red-500 font-mono ml-2 transition-colors"
                title="Disconnect GitHub"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-600 dark:text-amber-400">
              <AlertTriangle className="size-3.5" />
              <span>GitHub Not Connected</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Main Workspace Body ── */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* ─────────────────────────────────────────────────────────────
            STAGE 1: NOT CONNECTED (Step-by-Step Onboarding Guide)
        ───────────────────────────────────────────────────────────── */}
        {!isConnected ? (
          <div className="flex-1 overflow-y-auto p-6 md:p-10 flex justify-center">
            <div className="w-full max-w-3xl space-y-6">
              <div className="p-6 rounded-2xl border border-border bg-card shadow-xl relative overflow-hidden">
                <div className="absolute -right-10 -top-10 size-48 rounded-full bg-primary/5 blur-3xl" />
                <div className="flex items-start gap-4">
                  <div className="size-12 rounded-xl bg-primary/10 border border-primary/30 grid place-items-center text-primary shrink-0">
                    <KeyRound className="size-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground">Connect Your GitHub Credentials</h2>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      To enable real-time commit monitoring, actual code diff inspection, and multi-branch AI risk analysis,
                      connect your GitHub Personal Access Token (PAT).
                    </p>
                  </div>
                </div>

                {/* Step-by-Step Guide */}
                <div className="mt-6 pt-6 border-t border-border grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl border border-border bg-muted/40 dark:bg-muted/20 flex flex-col justify-between">
                    <div>
                      <div className="size-6 rounded-full bg-primary/15 text-primary text-xs font-mono font-bold grid place-items-center mb-2">1</div>
                      <p className="text-xs font-semibold text-foreground">Open Token Page</p>
                      <p className="text-[11px] text-muted-foreground mt-1">Visit GitHub developer settings to create a new token.</p>
                    </div>
                    <a
                      href="https://github.com/settings/tokens/new?scopes=repo,read:user&description=AI-DevOps-Agent-Monitor"
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-mono text-primary hover:underline"
                    >
                      <span>1-Click Generate</span>
                      <ExternalLink className="size-3" />
                    </a>
                  </div>

                  <div className="p-3.5 rounded-xl border border-border bg-muted/40 dark:bg-muted/20">
                    <div className="size-6 rounded-full bg-primary/15 text-primary text-xs font-mono font-bold grid place-items-center mb-2">2</div>
                    <p className="text-xs font-semibold text-foreground">Select Scopes</p>
                    <p className="text-[11px] text-muted-foreground mt-1">
                      Check <code className="text-emerald-600 dark:text-emerald-400 font-mono">repo</code> (full repository access) and <code className="text-emerald-600 dark:text-emerald-400 font-mono">read:user</code>.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-border bg-muted/40 dark:bg-muted/20">
                    <div className="size-6 rounded-full bg-primary/15 text-primary text-xs font-mono font-bold grid place-items-center mb-2">3</div>
                    <p className="text-xs font-semibold text-foreground">Generate Token</p>
                    <p className="text-[11px] text-muted-foreground mt-1">Click &quot;Generate token&quot; at the bottom and copy your key.</p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-border bg-muted/40 dark:bg-muted/20">
                    <div className="size-6 rounded-full bg-primary/15 text-primary text-xs font-mono font-bold grid place-items-center mb-2">4</div>
                    <p className="text-xs font-semibold text-foreground">Paste &amp; Connect</p>
                    <p className="text-[11px] text-muted-foreground mt-1">Paste your token below to start AI commit monitoring.</p>
                  </div>
                </div>

                {/* Pre-configured Token Quick Connect */}
                {hasSystemToken && (
                  <div className="mt-6 p-4 rounded-xl border border-primary/30 bg-primary/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="size-9 rounded-lg bg-primary/20 text-primary grid place-items-center shrink-0">
                        <KeyRound className="size-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-foreground">Pre-configured Environment Token Detected</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">A valid GITHUB_TOKEN is found in your server .env configuration.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleConnectEnvToken}
                      disabled={connecting}
                      className="px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 shrink-0 shadow-md shadow-primary/10"
                    >
                      {connecting ? <RefreshCw className="size-3.5 animate-spin" /> : <Zap className="size-3.5" />}
                      <span>1-Click Connect (.env)</span>
                    </button>
                  </div>
                )}

                {/* Token Input Form */}
                <form onSubmit={handleConnectToken} className="mt-6 pt-4 border-t border-border space-y-4">
                  {connectError && (
                    <div className="p-3.5 rounded-xl border border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400 text-xs space-y-1">
                      <div className="flex items-center gap-2 font-semibold">
                        <AlertTriangle className="size-4 shrink-0 text-red-500" />
                        <span>{connectError}</span>
                      </div>
                      <p className="text-[11px] text-red-600/80 dark:text-red-400/80 pl-6 leading-relaxed">
                        If GitHub returned &ldquo;Bad credentials&rdquo;, verify there are no mistyped characters (e.g. digit <code className="font-mono bg-muted px-1 py-0.5 rounded">1</code> instead of letter <code className="font-mono bg-muted px-1 py-0.5 rounded">l</code> or <code className="font-mono bg-muted px-1 py-0.5 rounded">i</code>), or generate a new token with <code className="font-mono bg-muted px-1 py-0.5 rounded">repo</code> scope.
                      </p>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold font-mono text-foreground">
                        GitHub Personal Access Token (PAT)
                      </label>
                      {hasSystemToken && (
                        <button
                          type="button"
                          onClick={handleConnectEnvToken}
                          className="text-[11px] text-primary hover:underline flex items-center gap-1"
                        >
                          <Zap className="size-3" />
                          <span>Use token from .env</span>
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type={showToken ? 'text' : 'password'}
                        value={tokenInput}
                        onChange={e => setTokenInput(e.target.value)}
                        placeholder="ghp_... or github_pat_..."
                        className="w-full h-11 rounded-xl border border-input bg-card px-4 pr-11 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowToken(!showToken)}
                        className="absolute right-3.5 top-3 text-muted-foreground hover:text-foreground"
                      >
                        {showToken ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                      <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                      Token is securely verified and stored for your user session.
                    </span>
                    <button
                      type="submit"
                      disabled={connecting || !tokenInput.trim()}
                      className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary/90 transition-opacity disabled:opacity-50 flex items-center gap-2"
                    >
                      {connecting ? (
                        <>
                          <RefreshCw className="size-3.5 animate-spin" />
                          <span>Verifying with GitHub…</span>
                        </>
                      ) : (
                        <>
                          <span>Verify &amp; Connect Repository Access</span>
                          <ArrowRight className="size-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        ) : !selectedRepo ? (
          /* ─────────────────────────────────────────────────────────────
              STAGE 2: REPOSITORY SELECTION (Pick A Repo First)
          ───────────────────────────────────────────────────────────── */
          <div className="flex-1 overflow-y-auto p-6 md:p-10">
            <div className="max-w-6xl mx-auto space-y-6">
              {/* Header Title Banner */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl border border-border bg-card">
                <div>
                  <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                    <FolderGit2 className="size-5 text-primary" />
                    Select a Repository to Monitor
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    Choose one of your GitHub repositories below. Our platform will inspect its branches,
                    retrieve the latest 5 commits, and generate real diff-based AI code reviews.
                  </p>
                </div>

                {/* Direct Manual Entry Form */}
                <form onSubmit={handleManualRepoSelect} className="flex items-center gap-2 shrink-0">
                  <input
                    type="text"
                    value={manualRepoInput}
                    onChange={e => setManualRepoInput(e.target.value)}
                    placeholder="owner/repo (e.g. org/project)"
                    className="h-9 px-3 rounded-lg border border-input bg-background font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary w-56"
                  />
                  <button
                    type="submit"
                    className="h-9 px-3.5 rounded-lg bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary/90 transition-colors"
                  >
                    Load Repo
                  </button>
                </form>
              </div>

              {/* Search & Filter Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="size-4 absolute left-3 top-2.5 text-muted-foreground" />
                  <input
                    type="text"
                    value={repoSearch}
                    onChange={e => setRepoSearch(e.target.value)}
                    placeholder="Search repositories by name or description…"
                    className="w-full h-9 pl-9 pr-4 rounded-xl border border-input bg-card font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1.5 bg-muted/60 p-1 rounded-xl border border-border">
                  {(['all', 'public', 'private'] as const).map(type => (
                    <button
                      key={type}
                      onClick={() => setFilterType(type)}
                      className={`px-3 py-1 rounded-lg text-xs font-mono capitalize transition-all ${
                        filterType === type
                          ? 'bg-card text-foreground border border-border font-bold shadow-xs'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Repository Cards Grid */}
              {reposLoading ? (
                <div className="py-24 text-center">
                  <RefreshCw className="size-6 animate-spin mx-auto text-primary mb-2" />
                  <p className="text-xs text-muted-foreground font-mono">Loading repositories from GitHub…</p>
                </div>
              ) : filteredRepos.length === 0 ? (
                <div className="py-20 text-center p-8 rounded-2xl border border-border bg-card">
                  <FolderGit2 className="size-10 mx-auto text-muted-foreground mb-2" />
                  <h3 className="text-sm font-semibold text-foreground">No repositories found</h3>
                  <p className="text-xs text-muted-foreground mt-1">Try adjusting your search query or connect a token with access.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredRepos.map(repo => (
                    <div
                      key={repo.id}
                      className="p-5 rounded-2xl border border-border bg-card hover:border-primary/50 transition-all flex flex-col justify-between group shadow-xs hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="text-sm font-bold text-foreground font-mono truncate group-hover:text-primary transition-colors">
                            {repo.name}
                          </h3>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border shrink-0 flex items-center gap-1">
                            {repo.private ? (
                              <>
                                <Lock className="size-3 text-amber-500" />
                                <span>Private</span>
                              </>
                            ) : (
                              <>
                                <Globe className="size-3 text-emerald-600 dark:text-emerald-400" />
                                <span>Public</span>
                              </>
                            )}
                          </span>
                        </div>

                        <p className="text-xs text-muted-foreground line-clamp-2 min-h-[32px] mb-4">
                          {repo.description || 'No description provided for this repository.'}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-border/60 space-y-3">
                        <div className="flex items-center gap-3 text-[11px] text-muted-foreground font-mono flex-wrap">
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">{repo.language}</span>
                          <span>·</span>
                          <span className="text-amber-500">★ {repo.stargazers_count}</span>
                          <span>·</span>
                          <span className="text-primary">{repo.default_branch}</span>
                        </div>

                        <button
                          onClick={() => handleSelectRepo(repo)}
                          className="w-full py-2 px-3 rounded-xl bg-muted/80 hover:bg-primary text-foreground hover:text-primary-foreground font-semibold font-mono text-xs transition-all flex items-center justify-center gap-1.5 border border-border group-hover:border-primary"
                        >
                          <span>Select &amp; Monitor Repository</span>
                          <ArrowRight className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ─────────────────────────────────────────────────────────────
              STAGE 3: 3-PANEL REPO WORKSPACE
              Panel 1: Branches List
              Panel 2: Commits List (click commit to inspect)
              Panel 3: Deep AI Code Diff Analysis (What was done, files, diff)
          ───────────────────────────────────────────────────────────── */
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Repo Header & Back Switcher Bar */}
            <div className="px-6 py-3 border-b border-border bg-card flex items-center justify-between shrink-0">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSelectedRepo(null)}
                  className="px-2.5 py-1.5 rounded-lg border border-border bg-muted/50 hover:bg-muted text-xs font-mono text-primary transition-colors flex items-center gap-1.5"
                  title="Return to repository selection"
                >
                  <ChevronLeft className="size-3.5" />
                  <span>Switch Repository</span>
                </button>

                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold text-foreground font-mono">{selectedRepo.full_name}</h2>
                  <a
                    href={selectedRepo.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-muted-foreground hover:text-primary"
                    title="View on GitHub"
                  >
                    <ExternalLink className="size-3.5" />
                  </a>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-emerald-600 dark:text-emerald-400 border border-border">
                    {selectedRepo.language}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleSelectRepo(selectedRepo)}
                  className="px-3 py-1.5 rounded-lg border border-border bg-muted/50 text-muted-foreground hover:text-foreground font-mono text-xs flex items-center gap-1.5 transition-colors"
                  title="Refresh branch commits"
                >
                  <RefreshCw className="size-3.5" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {/* 3-Column Split Layout */}
            <div className="flex-1 flex min-h-0 overflow-hidden">
              {/* ── COLUMN 1: List of Branches (220px) ── */}
              <div className="w-56 shrink-0 border-r border-border bg-card/60 flex flex-col">
                <div className="p-3 border-b border-border bg-muted/40">
                  <span className="text-xs font-mono font-bold uppercase text-foreground flex items-center gap-1.5">
                    <GitBranch className="size-4 text-primary" />
                    Branches ({branchesData?.branches.length || 0})
                  </span>
                  <p className="text-[10px] text-muted-foreground mt-0.5 font-mono">Select branch</p>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-1" style={{ scrollbarWidth: 'thin' }}>
                  {loadingCommits ? (
                    <div className="py-12 text-center text-xs text-muted-foreground animate-pulse font-mono">
                      Loading…
                    </div>
                  ) : branchesData?.branches.map(b => {
                    const isActive = activeBranch === b.name

                    return (
                      <button
                        key={b.name}
                        onClick={() => handleSelectBranch(b.name)}
                        className={`w-full text-left px-3 py-2 rounded-xl font-mono text-xs transition-all flex flex-col gap-0.5 border ${
                          isActive
                            ? 'bg-primary/10 text-primary border-primary/40 font-bold shadow-xs'
                            : 'text-muted-foreground hover:text-foreground hover:bg-muted/60 border-transparent hover:border-border'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold truncate flex items-center gap-1.5">
                            <span className="size-1.5 rounded-full bg-primary shrink-0" />
                            <span className="truncate">{b.name}</span>
                          </span>
                          {b.is_default && (
                            <span className="text-[9px] px-1 rounded bg-muted text-primary border border-primary/30 font-semibold shrink-0">
                              default
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-muted-foreground/70 pl-3">
                          {b.commits.length} commits
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* ── COLUMN 2: Commits List for '{activeBranch}' (350px) ── */}
              <div className="w-80 shrink-0 border-r border-border bg-card/30 flex flex-col">
                <div className="p-3 border-b border-border bg-muted/40">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold uppercase text-foreground flex items-center gap-1.5">
                      <GitCommit className="size-4 text-primary" />
                      Commits on &lsquo;{activeBranch}&rsquo;
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      {currentBranchData?.commits.length || 0}
                    </span>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-0.5 font-mono">
                    Click any commit to view deep AI analysis
                  </p>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-2" style={{ scrollbarWidth: 'thin' }}>
                  {loadingCommits ? (
                    <div className="py-12 text-center text-xs text-muted-foreground animate-pulse font-mono">
                      Fetching commits…
                    </div>
                  ) : !currentBranchData || currentBranchData.commits.length === 0 ? (
                    <div className="p-6 text-center text-xs text-muted-foreground">
                      No commits found on this branch.
                    </div>
                  ) : (
                    currentBranchData.commits.map(c => {
                      const isSelected = selectedCommitSha === c.sha
                      const cached = deepAnalysisMap[c.sha]
                      const riskLevel = cached?.analysis.risk_level || 'LOW'
                      const risk = RISK_BADGE[riskLevel] || RISK_BADGE.LOW

                      return (
                        <button
                          key={c.sha}
                          onClick={() => handleSelectCommit(selectedRepo.owner.login, selectedRepo.name, c.sha)}
                          className={`w-full text-left p-3 rounded-xl border transition-all flex flex-col gap-1.5 ${
                            isSelected
                              ? 'border-primary bg-primary/10 shadow-xs ring-1 ring-primary/40'
                              : 'border-border bg-card hover:border-muted-foreground/30 hover:bg-muted/40'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              {c.author_avatar ? (
                                <img src={c.author_avatar} alt={c.author_name} className="size-5 rounded-full border border-border shrink-0" />
                              ) : (
                                <div className="size-5 rounded-full bg-muted grid place-items-center text-[9px] font-mono font-bold text-foreground shrink-0">
                                  {c.author_name.slice(0, 2).toUpperCase()}
                                </div>
                              )}
                              <span className="text-xs font-mono font-bold text-foreground truncate max-w-[140px]">
                                {c.author_name}
                              </span>
                            </div>

                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-muted text-primary shrink-0">
                              {c.short_sha}
                            </span>
                          </div>

                          <p className="text-xs font-mono text-foreground line-clamp-2 leading-snug">
                            {c.message}
                          </p>

                          <div className="flex items-center justify-between pt-1 border-t border-border/50 text-[10px] text-muted-foreground">
                            <span>{c.date ? new Date(c.date).toLocaleDateString() : 'recent'}</span>
                            {cached ? (
                              <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold border ${risk.badge}`}>
                                {riskLevel}
                              </span>
                            ) : (
                              <span className="text-[9px] text-muted-foreground font-mono">click to analyze</span>
                            )}
                          </div>
                        </button>
                      )
                    })
                  )}
                </div>
              </div>

              {/* ── COLUMN 3: Deep AI Commit Intelligence & Code Walkthrough (flex-1) ── */}
              <div className="flex-1 flex flex-col bg-background overflow-hidden">
                {loadingDeepAnalysis ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                    <div className="relative size-16 mb-4">
                      <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping" />
                      <div className="size-16 rounded-full bg-card border border-primary/40 grid place-items-center text-2xl shadow-xs">
                        ⚡
                      </div>
                    </div>
                    <h3 className="text-sm font-bold text-foreground font-mono">Analyzing Actual Code Diff</h3>
                    <p className="text-xs text-muted-foreground mt-1 max-w-sm font-mono">
                      Gemini AI is inspecting code patches, modified functions, and file changes for commit {selectedCommitSha?.slice(0, 7)}…
                    </p>
                  </div>
                ) : currentDeep ? (
                  <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                    {/* Commit Header Banner */}
                    <div className="p-4 border-b border-border bg-card shrink-0">
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-primary border border-border font-bold">
                              {currentDeep.short_sha}
                            </span>
                            <span className="text-xs font-mono text-muted-foreground">
                              by <strong className="text-foreground">{currentDeep.author_name}</strong>
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              on {currentDeep.date ? new Date(currentDeep.date).toLocaleString() : 'recently'}
                            </span>
                            <a
                              href={currentDeep.html_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] font-mono text-primary hover:underline inline-flex items-center gap-1"
                            >
                              <span>GitHub</span>
                              <ExternalLink className="size-2.5" />
                            </a>
                          </div>

                          <h2 className="text-sm font-bold text-foreground font-mono leading-snug pt-1">
                            {currentDeep.message}
                          </h2>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-[10px] font-mono px-2.5 py-1 rounded-full font-bold border ${RISK_BADGE[currentDeep.analysis.risk_level]?.badge}`}>
                            {currentDeep.analysis.risk_level} RISK
                          </span>
                        </div>
                      </div>

                      {/* Stats row */}
                      <div className="mt-3 pt-2.5 border-t border-border/60 flex items-center gap-4 text-xs font-mono text-muted-foreground">
                        <span>
                          Files changed: <strong className="text-foreground font-bold">{currentDeep.files.length}</strong>
                        </span>
                        <span>·</span>
                        <span className="text-emerald-600 dark:text-emerald-400">+{currentDeep.stats.additions || 0} additions</span>
                        <span>·</span>
                        <span className="text-red-600 dark:text-red-400">-{currentDeep.stats.deletions || 0} deletions</span>
                      </div>
                    </div>

                    {/* Navigation Tab Bar for Details */}
                    <div className="flex items-center gap-1 border-b border-border bg-muted/30 px-4 pt-1 shrink-0">
                      <button
                        onClick={() => setActiveDetailTab('story')}
                        className={`pb-2.5 px-3 font-mono text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
                          activeDetailTab === 'story'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <span>💡</span>
                        <span>AI Story &amp; Changes</span>
                      </button>
                      <button
                        onClick={() => setActiveDetailTab('diff')}
                        className={`pb-2.5 px-3 font-mono text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
                          activeDetailTab === 'diff'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <FileCode2 className="size-3.5" />
                        <span>Changed Files &amp; Diffs ({currentDeep.files.length})</span>
                      </button>
                      <button
                        onClick={() => setActiveDetailTab('devops')}
                        className={`pb-2.5 px-3 font-mono text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
                          activeDetailTab === 'devops'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <span>⚙️</span>
                        <span>DevOps &amp; Testing</span>
                      </button>
                    </div>

                    {/* Scrollable Tab Content */}
                    <div className="flex-1 overflow-y-auto p-5 space-y-5" style={{ scrollbarWidth: 'thin' }}>
                      {activeDetailTab === 'story' && (
                        <>
                          {/* 1. Plain-English Executive Summary */}
                          {(() => {
                            const legacy = parseLegacyWhatWasDone(currentDeep.analysis.what_was_done)
                            const summaryText = currentDeep.analysis.summary || legacy.lead || currentDeep.analysis.what_was_done

                            return (
                              <div className="p-5 rounded-2xl border border-primary/30 bg-primary/5 space-y-3 shadow-xs">
                                <div className="flex items-center justify-between">
                                  <h3 className="text-xs font-bold uppercase font-mono tracking-wider text-primary flex items-center gap-2">
                                    <span>✨</span> Plain-English Executive Summary
                                  </h3>
                                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/30">
                                    Human Understandable
                                  </span>
                                </div>

                                <p className="text-xs md:text-sm text-foreground leading-relaxed font-sans font-medium">
                                  {summaryText}
                                </p>

                                {/* Key Takeaways Bullets */}
                                {currentDeep.analysis.key_takeaways && currentDeep.analysis.key_takeaways.length > 0 && (
                                  <div className="pt-3 border-t border-border/80 space-y-2">
                                    <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block font-mono">
                                      Key Highlights at a Glance:
                                    </span>
                                    <div className="grid grid-cols-1 gap-1.5">
                                      {currentDeep.analysis.key_takeaways.map((t, tidx) => (
                                        <div key={tidx} className="flex items-start gap-2.5 text-xs text-foreground bg-card p-2.5 rounded-xl border border-border shadow-xs">
                                          <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0">✓</span>
                                          <span className="font-medium">{t}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )
                          })()}

                          {/* 2. Structured What Changed & Why Cards */}
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <h3 className="text-xs font-bold uppercase font-mono tracking-wider text-foreground flex items-center gap-2">
                                <span>📋</span> Detailed Changes Breakdown
                              </h3>
                              <span className="text-[10px] text-muted-foreground font-mono">
                                What was changed &amp; why
                              </span>
                            </div>

                            {/* If changes_breakdown is present */}
                            {currentDeep.analysis.changes_breakdown && currentDeep.analysis.changes_breakdown.length > 0 ? (
                              <div className="space-y-3">
                                {currentDeep.analysis.changes_breakdown.map((change, cidx) => {
                                  const category = CATEGORY_STYLES[change.category] || CATEGORY_STYLES.REFACTOR

                                  return (
                                    <div
                                      key={cidx}
                                      className="p-4 rounded-2xl border border-border bg-card space-y-3 hover:border-primary/40 transition-colors shadow-xs"
                                    >
                                      <div className="flex items-start justify-between gap-3 flex-wrap">
                                        <div className="flex items-center gap-2">
                                          <span className="text-lg">{category.icon}</span>
                                          <h4 className="text-xs font-bold text-foreground font-mono">{change.title}</h4>
                                        </div>
                                        <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold border ${category.badge}`}>
                                          {category.label}
                                        </span>
                                      </div>

                                      <p className="text-xs text-muted-foreground leading-relaxed">
                                        {change.user_explanation}
                                      </p>

                                      {/* Before vs After comparison */}
                                      {change.before_and_after && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
                                          <div className="p-3 rounded-xl bg-red-500/5 border border-red-500/20 text-muted-foreground">
                                            <span className="text-[10px] uppercase font-bold text-red-600 dark:text-red-400 flex items-center gap-1 mb-1">
                                              <span>🔴</span> Before this change
                                            </span>
                                            <span className="leading-snug block">{change.before_and_after.before}</span>
                                          </div>
                                          <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-foreground">
                                            <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mb-1">
                                              <span>🟢</span> With this change
                                            </span>
                                            <span className="leading-snug block">{change.before_and_after.after}</span>
                                          </div>
                                        </div>
                                      )}

                                      {/* Under-the-hood code location */}
                                      {change.technical_detail && (
                                        <div className="text-[11px] font-mono text-muted-foreground pt-1 flex items-center gap-2 border-t border-border/50">
                                          <span className="text-primary font-semibold shrink-0">Code modified:</span>
                                          <span className="text-foreground truncate">{change.technical_detail}</span>
                                        </div>
                                      )}
                                    </div>
                                  )
                                })}
                              </div>
                            ) : (() => {
                              // Legacy items fallback
                              const legacy = parseLegacyWhatWasDone(currentDeep.analysis.what_was_done)
                              if (legacy.items.length > 0) {
                                return (
                                  <div className="space-y-2.5">
                                    {legacy.items.map((item, idx) => {
                                      const isSec = item.toLowerCase().includes('security') || item.toLowerCase().includes('auth') || item.toLowerCase().includes('hash') || item.toLowerCase().includes('forbidden')
                                      const isDocker = item.toLowerCase().includes('docker') || item.toLowerCase().includes('env')
                                      const isTest = item.toLowerCase().includes('test') || item.toLowerCase().includes('script')
                                      const cat = isSec ? CATEGORY_STYLES.SECURITY : isDocker ? CATEGORY_STYLES.INFRASTRUCTURE : isTest ? CATEGORY_STYLES.TEST : CATEGORY_STYLES.FEATURE

                                      return (
                                        <div key={idx} className="p-3.5 rounded-xl border border-border bg-card space-y-1.5 shadow-xs">
                                          <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-bold text-foreground font-mono flex items-center gap-1.5">
                                              <span>{cat.icon}</span>
                                              <span>Item #{idx + 1}</span>
                                            </span>
                                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${cat.badge}`}>
                                              {cat.label}
                                            </span>
                                          </div>
                                          <p className="text-xs text-muted-foreground font-mono leading-relaxed">
                                            {item}
                                          </p>
                                        </div>
                                      )
                                    })}
                                  </div>
                                )
                              }
                              return (
                                <div className="p-4 rounded-xl border border-border bg-card text-xs font-mono text-muted-foreground leading-relaxed shadow-xs">
                                  {currentDeep.analysis.what_was_done}
                                </div>
                              )
                            })()}
                          </div>

                          {/* 3. Risk & Security Card */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-2xl border border-border bg-card space-y-2 shadow-xs">
                              <h3 className="text-xs font-bold uppercase font-mono tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-2">
                                <AlertTriangle className="size-4 text-amber-500" />
                                Breaking Changes &amp; Security
                              </h3>
                              <div className="space-y-2 text-xs font-mono">
                                <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
                                  <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">Breaking Changes</span>
                                  <p className="text-foreground">{currentDeep.analysis.breaking_changes || 'None detected'}</p>
                                </div>
                                <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
                                  <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">Security Findings</span>
                                  <p className="text-foreground">{currentDeep.analysis.security_analysis || 'No security regressions observed.'}</p>
                                </div>
                              </div>
                            </div>

                            <div className="p-4 rounded-2xl border border-border bg-card space-y-2 shadow-xs">
                              <h3 className="text-xs font-bold uppercase font-mono tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                                <ShieldCheck className="size-4 text-emerald-500" />
                                Risk Rating Rationale
                              </h3>
                              <div className="p-3 rounded-xl bg-muted/40 border border-border/60 text-xs font-mono space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className={`text-[10px] px-2 py-0.5 rounded font-bold border ${RISK_BADGE[currentDeep.analysis.risk_level]?.badge}`}>
                                    {currentDeep.analysis.risk_level} RISK
                                  </span>
                                </div>
                                <p className="text-muted-foreground leading-relaxed">
                                  {currentDeep.analysis.risk_justification || 'Standard code modification without critical security or operational regressions.'}
                                </p>
                              </div>
                            </div>
                          </div>
                        </>
                      )}

                      {activeDetailTab === 'diff' && (
                        /* Tab 2: Changed Files & Diffs */
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h3 className="text-xs font-bold uppercase font-mono tracking-wider text-foreground flex items-center gap-2">
                              <FileCode2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                              Changed Files ({currentDeep.files.length})
                            </h3>
                            <span className="text-[11px] font-mono text-muted-foreground">
                              Click any file to view code diff patch
                            </span>
                          </div>

                          <div className="space-y-2">
                            {currentDeep.files.map(file => {
                              const isExpanded = !!expandedDiffFiles[file.filename]

                              return (
                                <div
                                  key={file.filename}
                                  className="rounded-xl border border-border bg-card overflow-hidden shadow-xs"
                                >
                                  <div
                                    onClick={() => toggleDiffFile(file.filename)}
                                    className="p-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-muted/50 transition-colors"
                                  >
                                    <div className="flex items-center gap-2 font-mono text-xs truncate">
                                      <span className="size-1.5 rounded-full bg-primary" />
                                      <span className="text-foreground font-semibold truncate">{file.filename}</span>
                                      <span className="text-[10px] px-1.5 rounded bg-muted text-muted-foreground">
                                        {file.status}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
                                      <span className="text-emerald-600 dark:text-emerald-400">+{file.additions}</span>
                                      <span className="text-red-600 dark:text-red-400">-{file.deletions}</span>
                                      {file.patch && (
                                        <span className="text-muted-foreground pl-1">
                                          {isExpanded ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {/* Patch Diff Box */}
                                  {isExpanded && file.patch && (
                                    <div className="border-t border-border p-3 bg-slate-50 dark:bg-black/90 font-mono text-[11px] overflow-x-auto max-h-96" style={{ scrollbarWidth: 'thin' }}>
                                      <pre className="space-y-0.5">
                                        {file.patch.split('\n').map((line, li) => {
                                          const isAdd = line.startsWith('+') && !line.startsWith('+++')
                                          const isDel = line.startsWith('-') && !line.startsWith('---')
                                          const isHunk = line.startsWith('@@')

                                          const lineClass = isAdd
                                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                                            : isDel
                                            ? 'bg-red-500/10 text-red-700 dark:text-red-400'
                                            : isHunk
                                            ? 'text-blue-600 dark:text-blue-400 font-bold'
                                            : 'text-slate-600 dark:text-slate-400'

                                          return (
                                            <div key={li} className={`px-2 py-0.2 rounded-sm ${lineClass}`}>
                                              {line}
                                            </div>
                                          )
                                        })}
                                      </pre>
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {activeDetailTab === 'devops' && (
                        /* Tab 3: DevOps & Testing */
                        <div className="space-y-5">
                          {/* DevOps & Infrastructure Impact */}
                          <div className="p-5 rounded-2xl border border-border bg-card space-y-3 shadow-xs">
                            <h3 className="text-xs font-bold uppercase font-mono tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-2">
                              <span>⚙️</span> DevOps &amp; Infrastructure Impact
                            </h3>
                            <ul className="space-y-2 text-xs font-mono">
                              {currentDeep.analysis.devops_impact.map((d, di) => (
                                <li key={di} className="p-3 rounded-xl bg-muted/40 border border-border/60 flex items-start gap-2 text-foreground">
                                  <span className="text-purple-600 dark:text-purple-400 font-bold">▸</span>
                                  <span>{d}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Recommended Verification Tests */}
                          <div className="p-5 rounded-2xl border border-border bg-card space-y-3 shadow-xs">
                            <h3 className="text-xs font-bold uppercase font-mono tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                              <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
                              Recommended Verification &amp; Testing Commands
                            </h3>
                            <div className="space-y-2">
                              {currentDeep.analysis.recommended_tests.map((cmd, ci) => (
                                <div
                                  key={ci}
                                  className="p-3 rounded-xl bg-muted/40 border border-border/60 flex items-center justify-between gap-3"
                                >
                                  <code className="text-xs font-mono text-emerald-700 dark:text-emerald-400 flex-1 break-all">
                                    {cmd}
                                  </code>
                                  <button
                                    onClick={() => handleCopyCommand(cmd)}
                                    className="px-2.5 py-1 rounded bg-muted hover:bg-primary/10 text-primary text-[10px] font-mono flex items-center gap-1 shrink-0 transition-colors"
                                  >
                                    {copiedCmd === cmd ? <Check className="size-3 text-emerald-600 dark:text-emerald-400" /> : <Copy className="size-3" />}
                                    <span>{copiedCmd === cmd ? 'Copied' : 'Copy'}</span>
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                    <div className="size-14 rounded-2xl bg-card border border-border shadow-xs grid place-items-center text-2xl mb-3">
                      👈
                    </div>
                    <h3 className="text-sm font-bold text-foreground font-mono">Select a Commit to Analyze</h3>
                    <p className="text-xs text-muted-foreground mt-1 max-w-sm font-mono">
                      Click any commit from the middle column to inspect its full code diff and generate an in-depth AI breakdown.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
