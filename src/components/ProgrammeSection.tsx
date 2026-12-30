import { BookOpen, Clock, Sparkles, UtensilsCrossed } from 'lucide-react'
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
      className="border-y border-emerald-900/10 bg-cream-100/70 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-800">
            Programme Schedule
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-emerald-950 sm:text-4xl">
            A full day together
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Join us on Sunday, 3 January 2027 for reflection, fellowship, good food, and family joy.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PROGRAMME_SCHEDULE.map((item, idx) => {
            const Icon = ICONS[item.icon]
            return (
              <article
                key={item.title}
                className="group relative flex flex-col rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-7"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-900 text-gold-400 shadow-sm">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-800/60">
                    0{idx + 1}
                  </span>
                </div>

                <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <Clock className="h-3.5 w-3.5" />
                  {item.time}
                </div>

                <h3 className="mt-4 font-serif text-xl font-bold text-emerald-950">
                  {item.title}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <span className="text-xs font-semibold text-gold-600">
                    {item.highlight}
                  </span>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
