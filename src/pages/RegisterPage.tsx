import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { RegistrationForm } from '../components/RegistrationForm'
import { EVENT_DATE_LABEL, EVENT_TITLE, ORG_SHORT, VENUE_NAME } from '../lib/constants'

export function RegisterPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  return (
    <div className="register-backdrop min-h-screen text-slate-800">
      {/* Clean Distraction-Free Top Header */}
      <header className="glass-nav sticky top-0 z-40 border-b border-emerald-900/10">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            to="/"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-900/15 bg-white/80 px-3.5 py-2 text-xs font-semibold text-emerald-900 shadow-xs transition-all hover:border-emerald-700/40 hover:bg-emerald-50 hover:-translate-y-0.5 sm:px-4 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>

          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/jih-logo.png"
              alt="Jamaat-e-Islami Hind Logo"
              className="h-8 w-8 shrink-0 rounded-lg bg-white object-contain p-1 shadow-xs ring-1 ring-emerald-900/10 sm:h-9 sm:w-9"
            />
            <div className="min-w-0 text-left">
              <p className="truncate font-serif text-base font-bold text-emerald-950 sm:text-lg">
                {EVENT_TITLE}
              </p>
              <p className="hidden truncate text-[11px] font-medium text-emerald-800/75 sm:block">
                {ORG_SHORT}
              </p>
            </div>
          </div>

          <div className="hidden shrink-0 items-center gap-1.5 rounded-full border border-emerald-900/10 bg-emerald-50/80 px-3 py-1.5 text-[11px] font-semibold text-emerald-900 sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
            <span>Direct UPI / Bank</span>
          </div>
        </div>
      </header>

      {/* Centered Checkout / Pass-Booking Card */}
      <main className="mx-auto max-w-4xl px-4 pb-16 pt-8 sm:px-6 sm:pb-24 sm:pt-12">
        <div className="animate-fade-up">
          <RegistrationForm variant="page" />
        </div>

        <p className="mt-7 text-center text-sm text-slate-600">
          Already registered?{' '}
          <Link
            to="/my-tickets"
            className="font-semibold text-emerald-800 underline-offset-4 transition-colors hover:text-emerald-950 hover:underline"
          >
            Find &amp; download your ticket →
          </Link>
        </p>

        <p className="mt-5 text-center text-xs text-slate-500">
          {EVENT_DATE_LABEL} • {VENUE_NAME}
        </p>
      </main>
    </div>
  )
}
