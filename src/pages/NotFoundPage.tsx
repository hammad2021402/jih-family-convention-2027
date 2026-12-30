import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EVENT_TITLE, ORG_SHORT } from '../lib/constants'

export function NotFoundPage() {
  return (
    <div className="islamic-pattern flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-gold-400/25 bg-cream-50 p-8 text-center shadow-2xl">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-900 text-gold-400 shadow-sm">
          <Compass className="h-7 w-7" />
        </span>
        <p className="mt-5 font-mono text-xs font-bold uppercase tracking-[0.25em] text-gold-600">
          Error 404
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-emerald-950">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you are looking for does not exist on the {ORG_SHORT} — {EVENT_TITLE} portal.
        </p>

        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-900 px-6 py-3 text-sm font-semibold text-cream-50 transition-colors hover:bg-emerald-950 sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Link>
          <Link
            to="/admin"
            className="inline-flex w-full items-center justify-center rounded-full border border-emerald-900/20 bg-white px-6 py-3 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-50 sm:w-auto"
          >
            Admin Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
