import { ArrowDown, Calendar, Clock, MapPin, ShieldCheck } from 'lucide-react'
import {
  EVENT_DATE_LABEL,
  EVENT_TITLE,
  ORG_NAME,
  QURAN_VERSE,
  REGISTRATION_DEADLINE_LABEL,
  VENUE_NAME,
} from '../lib/constants'
import { CountdownTimer } from './CountdownTimer'

export function HeroSection() {
  return (
    <section id="top" className="islamic-pattern relative overflow-hidden text-cream-50">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-cream-50/10 to-transparent" />

      <div className="relative mx-auto max-w-5xl px-4 pb-16 pt-12 text-center sm:px-6 sm:pb-20 sm:pt-16">
        {/* Quranic Verse Card */}
        <div className="mx-auto mb-8 max-w-3xl rounded-3xl border border-gold-400/25 bg-emerald-950/45 px-5 py-6 shadow-xl backdrop-blur-sm sm:px-8 sm:py-7">
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic-verse text-xl font-normal text-gold-100 sm:text-2xl md:text-[1.75rem]"
          >
            {QURAN_VERSE.arabic}
          </p>
          <p
            dir="rtl"
            lang="ur"
            className="font-urdu-verse mt-3 text-sm text-cream-100/90 sm:text-base"
          >
            {QURAN_VERSE.urdu}
          </p>
          <p className="mt-3 text-xs italic leading-relaxed text-emerald-100/85 sm:text-sm">
            &ldquo;{QURAN_VERSE.english}&rdquo;
          </p>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-400">
            — {QURAN_VERSE.surah}
          </p>
        </div>

        {/* Deadline badge */}
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-500/15 px-4 py-1.5 text-xs font-semibold text-gold-100 backdrop-blur-sm sm:text-sm">
          <Clock className="h-3.5 w-3.5 shrink-0 text-gold-400" />
          <span>{REGISTRATION_DEADLINE_LABEL}</span>
        </div>

        {/* Main Heading */}
        <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-cream-50 sm:text-5xl md:text-[3.35rem]">
          {EVENT_TITLE}
          <span className="mt-2 block text-xl font-semibold text-gold-400 sm:text-2xl md:text-3xl">
            — {ORG_NAME}
          </span>
        </h1>

        {/* Event Date & Venue */}
        <div className="mx-auto mt-6 flex max-w-2xl flex-col items-center justify-center gap-3 text-sm text-emerald-50 sm:flex-row sm:gap-6 sm:text-base">
          <span className="inline-flex items-center gap-2 font-medium">
            <Calendar className="h-4 w-4 shrink-0 text-gold-400" />
            {EVENT_DATE_LABEL}
          </span>
          <span className="hidden h-4 w-px bg-cream-50/25 sm:block" aria-hidden="true" />
          <span className="inline-flex items-center gap-2 font-medium">
            <MapPin className="h-4 w-4 shrink-0 text-gold-400" />
            {VENUE_NAME}
          </span>
        </div>

        {/* Live Countdown */}
        <div className="mt-9">
          <CountdownTimer />
        </div>

        {/* CTA Buttons */}
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <a
            href="#register"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-500 px-8 py-3.5 text-sm font-bold text-emerald-950 shadow-lg shadow-emerald-950/30 transition-all hover:bg-gold-400 active:scale-[0.98] sm:w-auto sm:text-base"
          >
            Register Your Family
            <ArrowDown className="h-4 w-4" />
          </a>
          <a
            href="#programme"
            className="inline-flex w-full items-center justify-center rounded-full border border-cream-50/30 bg-emerald-950/30 px-7 py-3.5 text-sm font-semibold text-cream-50 backdrop-blur-sm transition-colors hover:bg-emerald-950/55 sm:w-auto sm:text-base"
          >
            View Programme
          </a>
        </div>

        {/* Zero-commission note */}
        <p className="mt-6 inline-flex items-center gap-1.5 text-xs text-emerald-100/80">
          <ShieldCheck className="h-3.5 w-3.5 text-gold-400" />
          Direct zero-commission UPI &amp; bank transfer • Free bus transport available
        </p>
      </div>
    </section>
  )
}
