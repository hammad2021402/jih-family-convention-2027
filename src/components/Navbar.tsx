import { Menu, X } from 'lucide-react'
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
    <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-cream-50/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <a
          href="#top"
          className="flex min-w-0 items-center gap-2.5 text-emerald-950 transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-900 text-xs font-bold tracking-wider text-gold-400 shadow-sm ring-1 ring-gold-400/30">
            FC
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate font-serif text-base font-bold tracking-tight text-emerald-950 sm:text-lg">
              {ORG_SHORT}
            </span>
            <span className="truncate text-[11px] font-medium text-emerald-700/85">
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
          <div className="flex items-center gap-2.5">
            <a
              href="#register"
              className="inline-flex items-center justify-center rounded-full border border-emerald-800 bg-emerald-800 px-5 py-2 text-sm font-semibold text-cream-50 shadow-sm transition-all hover:border-emerald-900 hover:bg-emerald-900 active:scale-[0.98]"
            >
              Register
            </a>
            <Link
              to="/admin"
              className="inline-flex items-center justify-center rounded-full border border-emerald-800 bg-transparent px-5 py-2 text-sm font-semibold text-emerald-800 transition-all hover:bg-emerald-800/10 active:scale-[0.98]"
            >
              Admin
            </Link>
          </div>
        </nav>

        {/* Mobile controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 md:hidden">
          <a
            href="#register"
            className="inline-flex shrink-0 items-center justify-center rounded-full border border-emerald-800 bg-emerald-800 px-3.5 py-1.5 text-xs font-semibold text-cream-50 shadow-sm transition-colors hover:border-emerald-900 hover:bg-emerald-900"
          >
            Register
          </a>
          <Link
            to="/admin"
            className="inline-flex shrink-0 items-center justify-center rounded-full border border-emerald-800 bg-transparent px-3.5 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-800/10"
          >
            Admin
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-900/15 text-emerald-950 transition-colors hover:bg-emerald-50"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="border-t border-emerald-900/10 bg-cream-50 px-4 pb-4 pt-2 shadow-lg md:hidden">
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
            <a
              href="#tracker"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-900"
            >
              Live Tracker
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}
