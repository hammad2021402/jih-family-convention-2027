import type { Session } from '@supabase/supabase-js'
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  FileSpreadsheet,
  LayoutDashboard,
  Loader2,
  LogOut,
  RefreshCw,
  Table2,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminOverviewTab } from '../components/admin/AdminOverviewTab'
import { AdminReconcileTab } from '../components/admin/AdminReconcileTab'
import { AdminTableTab } from '../components/admin/AdminTableTab'
import { EVENT_TITLE, ORG_SHORT } from '../lib/constants'
import { getSupabaseConfigError, isSupabaseConfigured, supabase } from '../lib/supabase'
import type { Registration, RegistrationStatus } from '../lib/types'

type AdminTab = 'overview' | 'table' | 'reconcile'

export function AdminPage() {
  const [session, setSession] = useState<Session | null>(null)
  const [authLoading, setAuthLoading] = useState<boolean>(Boolean(supabase))
  const [emailInput, setEmailInput] = useState('')
  const [passwordInput, setPasswordInput] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [signingIn, setSigningIn] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [authError, setAuthError] = useState('')

  const [tab, setTab] = useState<AdminTab>('overview')
  const [registrations, setRegistrations] = useState<Registration[]>([])
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!supabase) return

    let active = true

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return
        if (error) {
          setAuthError(`Could not restore session: ${error.message}`)
        }
        setSession(data.session)
        setAuthLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setAuthError(
          `Could not restore session: ${err instanceof Error ? err.message : 'Unknown error.'}`,
        )
        setAuthLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      setSession(nextSession)
      setAuthLoading(false)
      if (!nextSession) {
        setRegistrations([])
        setErrorMsg('')
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const loadRegistrations = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    if (!supabase) {
      setErrorMsg(getSupabaseConfigError())
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('registrations')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setErrorMsg(`Failed to load registrations: ${error.message}`)
    } else {
      setRegistrations((data ?? []) as Registration[])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!session || !supabase) return

    let active = true
    const run = async () => {
      setLoading(true)
      const { data, error } = await supabase!
        .from('registrations')
        .select('*')
        .order('created_at', { ascending: false })

      if (!active) return
      if (error) {
        setErrorMsg(`Failed to load registrations: ${error.message}`)
      } else {
        setErrorMsg('')
        setRegistrations((data ?? []) as Registration[])
      }
      setLoading(false)
    }

    void run()
    return () => {
      active = false
    }
  }, [session])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('')

    if (!supabase) {
      setAuthError(getSupabaseConfigError())
      return
    }

    const email = emailInput.trim()
    if (!email || !passwordInput) {
      setAuthError('Please enter both your admin email and password.')
      return
    }

    setSigningIn(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: passwordInput,
      })

      if (error) {
        setAuthError(error.message)
        return
      }

      setSession(data.session)
      setPasswordInput('')
      setShowPassword(false)
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in. Please try again.')
    } finally {
      setSigningIn(false)
    }
  }

  const handleLogout = async () => {
    if (!supabase) return
    setSigningOut(true)
    setErrorMsg('')
    try {
      const { error } = await supabase.auth.signOut()
      if (error) {
        setErrorMsg(`Failed to sign out: ${error.message}`)
        return
      }
      setSession(null)
      setRegistrations([])
      setPasswordInput('')
      setShowPassword(false)
    } finally {
      setSigningOut(false)
    }
  }

  const handleUpdateStatus = async (id: string, status: RegistrationStatus) => {
    if (!supabase) {
      setErrorMsg(getSupabaseConfigError())
      return
    }

    const patch: { status: RegistrationStatus; verified_at: string | null } = {
      status,
      verified_at: status === 'VERIFIED' ? new Date().toISOString() : null,
    }

    const { error } = await supabase.from('registrations').update(patch).eq('id', id)
    if (error) {
      setErrorMsg(`Could not update status: ${error.message}`)
      return
    }

    setRegistrations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    )
  }

  if (authLoading) {
    return (
      <div className="islamic-pattern flex min-h-screen items-center justify-center px-4 py-12">
        <div className="flex flex-col items-center rounded-3xl border border-gold-400/25 bg-cream-50 px-10 py-10 text-center shadow-2xl">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-900" />
          <p className="mt-3 text-sm font-medium text-emerald-950">Checking admin session...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="islamic-pattern flex min-h-screen items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-gold-400/25 bg-cream-50 p-7 shadow-2xl sm:p-8">
          <div className="mb-6 text-center">
            <img
              src="/jih-logo.png"
              alt="Jamaat-e-Islami Hind Logo"
              className="mx-auto h-14 w-14 rounded-2xl bg-white object-contain p-1.5 shadow-md ring-1 ring-emerald-900/10"
            />
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-800">
              {ORG_SHORT}
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold text-emerald-950">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              {EVENT_TITLE} • Payment Verification &amp; Bank Reconciliation
            </p>
          </div>

          {!isSupabaseConfigured && (
            <div className="mb-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p>{getSupabaseConfigError()}</p>
            </div>
          )}

          <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={emailInput}
                onChange={(e) => {
                  setEmailInput(e.target.value)
                  if (authError) setAuthError('')
                }}
                placeholder="admin@example.com"
                autoFocus
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-700 focus:ring-2 focus:ring-emerald-200"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value)
                    if (authError) setAuthError('')
                  }}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-4 pr-11 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-700 focus:ring-2 focus:ring-emerald-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:text-slate-800"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <p className="text-xs font-medium text-rose-600">{authError}</p>
            )}

            <button
              type="submit"
              disabled={signingIn || !isSupabaseConfigured}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-900 px-6 py-3 text-sm font-bold text-cream-50 shadow-sm transition-colors hover:bg-emerald-950 disabled:opacity-60"
            >
              {signingIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to public site
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const adminEmail = session.user.email ?? 'Signed in'

  const tabs: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview & Export', icon: LayoutDashboard },
    { id: 'table', label: 'Registrations Table', icon: Table2 },
    { id: 'reconcile', label: 'Auto-Verify Payments', icon: FileSpreadsheet },
  ]

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-emerald-900/10 bg-emerald-950 text-cream-50">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Link
              to="/"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-900 text-gold-400 transition-colors hover:bg-emerald-800"
              title="Back to public site"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <img
              src="/jih-logo.png"
              alt="Jamaat-e-Islami Hind Logo"
              className="h-9 w-9 shrink-0 rounded-lg bg-white object-contain p-1 shadow-xs sm:h-10 sm:w-10"
            />
            <div className="min-w-0">
              <h1 className="truncate font-serif text-base font-bold sm:text-lg">
                FC 2027 Admin
              </h1>
              <p className="truncate text-[11px] text-emerald-200/80" title={adminEmail}>
                {adminEmail}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => void loadRegistrations()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-cream-50/20 bg-emerald-900 px-3.5 py-1.5 text-xs font-semibold text-cream-50 transition-colors hover:bg-emerald-800 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-cream-50/20 px-3.5 py-1.5 text-xs font-semibold text-cream-100 transition-colors hover:bg-emerald-900 disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {tabs.map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? 'bg-emerald-900 text-cream-50 shadow-sm'
                    : 'border border-emerald-900/15 bg-white text-slate-700 hover:bg-emerald-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            )
          })}
        </div>

        {errorMsg && (
          <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>{errorMsg}</p>
          </div>
        )}

        {tab === 'overview' && <AdminOverviewTab registrations={registrations} />}
        {tab === 'table' && (
          <AdminTableTab
            registrations={registrations}
            onUpdateStatus={handleUpdateStatus}
          />
        )}
        {tab === 'reconcile' && (
          <AdminReconcileTab
            onReconciled={loadRegistrations}
            onUpdateStatus={handleUpdateStatus}
          />
        )}
      </main>
    </div>
  )
}
