import { Lock, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ORG_SHORT } from '../lib/constants'

const NAV_LINKS = [
  { label: 'Programme', href: '#programme' },
  { label: 'Venue', href: '#venue' },
  { label: 'Contact', href: '#contact' },
]

export function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-white/95 shadow-[0_1px_0_rgba(6,61,47,0.06),0_8px_24px_-18px_rgba(3,38,29,0.22)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <a
          href="#top"
          className="flex items-center gap-2 text-emerald-950 transition-opacity hover:opacity-90 sm:gap-2.5"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-800 to-emerald-950 text-xs font-bold tracking-wider text-gold-400 shadow-sm ring-1 ring-gold-400/35">
            FC
          </span>
          <span className="flex flex-col leading-tight">
            <span className="whitespace-nowrap font-serif text-[15px] font-bold tracking-tight text-emerald-950 sm:text-lg">
              {ORG_SHORT}
            </span>
            <span className="whitespace-nowrap text-[10px] font-medium text-emerald-700/85 sm:text-[11px]">
              Family Convention 2027
            </span>
          </span>
        </a>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-700 transition-colors hover:text-emerald-800"
            >
              {link.label}
            </a>
          ))}
          <Link
            to="/my-tickets"
            className="text-sm font-medium text-slate-700 transition-colors hover:text-emerald-800"
          >
            My Tickets
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              to="/register"
              className="btn-emerald inline-flex items-center justify-center rounded-full border border-emerald-800 bg-emerald-800 px-5 py-2 text-sm font-semibold text-cream-50 hover:border-emerald-900 hover:bg-emerald-900"
            >
              Register
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center justify-center rounded-full border border-emerald-800/80 bg-white/50 px-5 py-2 text-sm font-semibold text-emerald-900 transition-all hover:border-emerald-900 hover:bg-emerald-800/10 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
            >
              Admin
            </Link>
          </div>
        </nav>

        {/* Mobile controls */}
        <div className="flex shrink-0 items-center gap-2 md:hidden">
          <Link
            to="/register"
            className="btn-emerald inline-flex shrink-0 items-center justify-center rounded-full border border-emerald-800 bg-emerald-800 px-3.5 py-1.5 text-xs font-semibold text-cream-50 hover:border-emerald-900 hover:bg-emerald-900"
          >
            Register
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-900/15 bg-white text-emerald-950 transition-colors hover:bg-emerald-50"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="border-t border-emerald-900/10 bg-white/98 px-4 pb-4 pt-2 shadow-lg backdrop-blur-md md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-900"
              >
                {link.label}
              </a>
            ))}
            <Link
              to="/my-tickets"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-900"
            >
              My Tickets
            </Link>
            <a
              href="#tracker"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-900"
            >
              Live Tracker
            </a>
            <div className="mt-1.5 border-t border-emerald-900/10 pt-2">
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-800/80 bg-cream-50 px-4 py-2.5 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-50"
              >
                <Lock className="h-3.5 w-3.5" />
                Admin
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
