import { Lock, MessageCircle, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CONTACTS, EVENT_TITLE, ORG_NAME, VENUE_NAME } from '../lib/constants'

export function FooterSection() {
  return (
    <footer id="contact" className="islamic-pattern relative overflow-hidden text-cream-50">
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[38rem] -translate-x-1/2 rounded-full bg-gold-400/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-16 sm:px-6 sm:pt-20">
        <div className="mb-10 text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-400">
            Contact Organisers
          </span>
          <h2 className="mt-2.5 font-serif text-2xl font-bold sm:text-3xl">
            Need help with registration or transport?
          </h2>
          <p className="mt-2 text-sm text-emerald-100/80">
            Reach out directly to our unit representatives for any assistance.
          </p>
        </div>

        <div className="mx-auto grid max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2">
          {[CONTACTS.gents, CONTACTS.ladies].map((person) => (
            <div
              key={person.phoneDisplay}
              className="glass-dark rounded-3xl border border-gold-400/25 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-400/45"
            >
              <span className="inline-block rounded-full bg-gold-500/20 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-gold-100">
                {person.label}
              </span>
              <h3 className="mt-3 font-serif text-xl font-bold text-cream-50">
                {person.name}
              </h3>
              <p className="text-xs text-emerald-100/80">{person.designation}</p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href={person.phoneHref}
                  className="inline-flex items-center gap-2 rounded-full bg-cream-50 px-4 py-2 text-xs font-semibold text-emerald-950 transition-colors hover:bg-gold-100"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {person.phoneDisplay}
                </a>
                <a
                  href={person.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-700/60 px-4 py-2 text-xs font-semibold text-cream-50 transition-colors hover:bg-emerald-600"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-cream-50/15 pt-6 text-xs text-emerald-100/75 sm:flex-row">
          <div className="flex items-center gap-2.5 text-center sm:text-left">
            <img
              src="/jih-logo.png"
              alt="Jamaat-e-Islami Hind Logo"
              className="h-8 w-8 shrink-0 rounded-lg bg-white object-contain p-1 shadow-xs"
            />
            <p>
              © 2027 {ORG_NAME} • {EVENT_TITLE} • {VENUE_NAME}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <Link
              to="/my-tickets"
              className="font-medium text-emerald-100/80 underline-offset-4 transition-colors hover:text-gold-100 hover:underline"
            >
              My Tickets
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-cream-50/20 bg-emerald-950/40 px-3.5 py-1.5 text-xs font-medium text-emerald-100/75 transition-colors hover:border-gold-400/50 hover:bg-emerald-900/70 hover:text-gold-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60"
            >
              <Lock className="h-3.5 w-3.5 opacity-80" />
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
