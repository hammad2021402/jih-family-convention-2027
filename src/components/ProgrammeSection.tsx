import { ArrowRight, BookOpen, Clock, Sparkles, UtensilsCrossed } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PROGRAMME_SCHEDULE } from '../lib/constants'

const ICONS = {
  book: BookOpen,
  utensils: UtensilsCrossed,
  sparkles: Sparkles,
}

export function ProgrammeSection() {
  return (
    <section
      id="programme"
      className="border-y border-emerald-900/10 bg-gradient-to-b from-cream-100/80 via-cream-50 to-cream-100/60 py-16 sm:py-22"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-gold-500/25 bg-gold-100/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-900">
            Programme Schedule
          </span>
          <h2 className="mt-3 font-serif text-3xl font-bold text-emerald-950 sm:text-4xl">
            A full day together
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
            Join us on Sunday, 3 January 2027 for reflection, fellowship, good food, and family joy.
          </p>
        </div>

        <div className="mt-11 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PROGRAMME_SCHEDULE.map((item, idx) => {
            const Icon = ICONS[item.icon]
            return (
              <article
                key={item.title}
                className="editorial-card editorial-card-hover group relative flex flex-col rounded-3xl p-6 sm:p-7"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-800 to-emerald-950 text-gold-400 shadow-sm ring-1 ring-gold-400/25 transition-transform duration-300 group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-800/50">
                    0{idx + 1}
                  </span>
                </div>

                <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-700/15 bg-emerald-50/90 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <Clock className="h-3.5 w-3.5" />
                  {item.time}
                </div>

                <h3 className="mt-4 font-serif text-xl font-bold text-emerald-950">
                  {item.title}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>

                <div className="mt-5 border-t border-emerald-900/8 pt-4">
                  <span className="text-xs font-semibold text-gold-600">
                    {item.highlight}
                  </span>
                </div>
              </article>
            )
          })}
        </div>

        <div className="mt-11 text-center">
          <Link
            to="/register"
            className="btn-emerald inline-flex items-center justify-center gap-2 rounded-full bg-emerald-900 px-7 py-3 text-sm font-semibold text-cream-50 hover:bg-emerald-950"
          >
            Register Your Family
            <ArrowRight className="h-4 w-4 text-gold-400" />
          </Link>
        </div>
      </div>
    </section>
  )
}
