import { ArrowRight, Bus, Calendar, ExternalLink, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EVENT_DATE_LABEL, TRANSPORT_OPTIONS, VENUE_MAPS_URL, VENUE_NAME } from '../lib/constants'

export function VenueSection() {
  return (
    <section id="venue" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-22">
      <div className="editorial-card overflow-hidden rounded-3xl">
        <div className="grid grid-cols-1 lg:grid-cols-5">
          {/* Decorative Venue Visual Panel */}
          <div className="islamic-pattern relative flex flex-col justify-between p-7 text-cream-50 sm:p-9 lg:col-span-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/35 bg-emerald-950/50 px-3 py-1 text-xs font-semibold text-gold-100 backdrop-blur-sm">
                <MapPin className="h-3.5 w-3.5 text-gold-400" />
                Convention Venue
              </span>
              <h2 className="mt-4 font-serif text-2xl font-bold leading-snug sm:text-3xl">
                {VENUE_NAME}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-emerald-100/85">
                Surrounded by lush greenery, open lawns, and peaceful walking paths — ideal for a wholesome day with the whole family.
              </p>
            </div>

            <div className="glass-dark mt-8 space-y-2 rounded-2xl border border-gold-400/20 p-4 text-sm">
              <div className="flex items-center gap-2 text-gold-100">
                <Calendar className="h-4 w-4 text-gold-400" />
                <span className="font-medium">{EVENT_DATE_LABEL}</span>
              </div>
              <p className="text-xs text-emerald-100/80">
                Please arrive by 9:00 AM for smooth check-in and welcome tea.
              </p>
            </div>
          </div>

          {/* Details & Directions */}
          <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-3">
            <div>
              <h3 className="font-serif text-xl font-bold text-emerald-950 sm:text-2xl">
                Getting There &amp; Free Transport
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Free dedicated buses are arranged from three convenient pick-up points across Khammam. You may also choose to travel by your own transport.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {TRANSPORT_OPTIONS.map((point) => (
                  <div
                    key={point}
                    className="flex items-center gap-3 rounded-2xl border border-emerald-900/10 bg-cream-50/80 px-4 py-3.5 transition-all hover:border-gold-500/35 hover:bg-white hover:shadow-xs"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100/90 text-emerald-800 ring-1 ring-emerald-700/10">
                      <Bus className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-emerald-950">{point}</p>
                      <p className="text-xs text-slate-500">
                        {point === 'Own transport'
                          ? 'Direct parking at venue'
                          : 'Free bus pick-up point'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={VENUE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-emerald inline-flex items-center justify-center gap-2 rounded-full bg-emerald-800 px-6 py-3 text-sm font-semibold text-cream-50 hover:bg-emerald-900"
              >
                <MapPin className="h-4 w-4" />
                Open in Google Maps
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>
              <Link
                to="/register"
                className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
              >
                Reserve Your Spot
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
