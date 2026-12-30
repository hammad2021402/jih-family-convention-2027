import { ArrowRight, Calendar, Clock, MapPin, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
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
      {/* Subtle ambient radial glow accents */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-gold-400/12 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 right-0 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-cream-50/15 to-transparent" />

      <div className="relative mx-auto max-w-5xl px-4 pb-10 pt-6 text-center sm:px-6 sm:pb-12 sm:pt-8">
        {/* Quranic Verse Card */}
        <div className="glass-dark animate-fade-up mx-auto mb-5 max-w-3xl rounded-3xl border border-gold-400/25 px-4 py-4 sm:mb-6 sm:px-7 sm:py-5">
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic-verse text-lg font-normal leading-[1.85] text-gold-100 sm:text-xl md:text-[1.45rem]"
          >
            {QURAN_VERSE.arabic}
          </p>
          <div className="gold-divider mx-auto my-2.5 max-w-[12rem]" aria-hidden="true" />
          <p
            dir="rtl"
            lang="ur"
            className="font-urdu-verse text-xs leading-[1.95] text-cream-100/90 sm:text-sm"
          >
            {QURAN_VERSE.urdu}
          </p>
          <p className="mt-2 text-xs italic leading-relaxed text-emerald-100/85 sm:text-[13px]">
            &ldquo;{QURAN_VERSE.english}&rdquo;
          </p>
          <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-400 sm:text-[11px]">
            — {QURAN_VERSE.surah}
          </p>
        </div>

        {/* Deadline badge */}
        <div className="animate-fade-up animate-delay-1 mb-3.5 inline-flex max-w-full items-center gap-2 rounded-full border border-gold-400/40 bg-gold-500/15 px-3.5 py-1.5 text-[11px] font-semibold leading-snug text-gold-100 shadow-xs backdrop-blur-sm sm:px-4 sm:text-sm">
          <Clock className="h-3.5 w-3.5 shrink-0 text-gold-400" />
          <span>
            {REGISTRATION_DEADLINE_LABEL.includes('11:59 PM') ? (
              <>
                {REGISTRATION_DEADLINE_LABEL.replace('11:59 PM', '')}
                <span className="whitespace-nowrap">11:59 PM</span>
              </>
            ) : (
              REGISTRATION_DEADLINE_LABEL
            )}
          </span>
        </div>

        {/* Main Heading */}
        <h1 className="animate-fade-up animate-delay-1 font-serif text-3xl font-bold leading-[1.1] tracking-tight text-cream-50 sm:text-4xl md:text-[3rem]">
          {EVENT_TITLE}
          <span className="mt-1.5 block text-lg font-semibold tracking-normal text-gold-400 sm:text-xl md:text-2xl">
            — {ORG_NAME}
          </span>
        </h1>

        {/* Event Date & Venue */}
        <div className="animate-fade-up animate-delay-2 mx-auto mt-4 flex max-w-2xl flex-col items-center justify-center gap-2 text-sm text-emerald-50/95 sm:flex-row sm:gap-5 sm:text-[15px]">
          <span className="inline-flex items-center gap-2 font-medium">
            <Calendar className="h-4 w-4 shrink-0 text-gold-400" />
            {EVENT_DATE_LABEL}
          </span>
          <span className="hidden h-4 w-px bg-gold-400/35 sm:block" aria-hidden="true" />
          <span className="inline-flex items-center gap-2 font-medium">
            <MapPin className="h-4 w-4 shrink-0 text-gold-400" />
            {VENUE_NAME}
          </span>
        </div>

        {/* Live Countdown */}
        <div className="animate-fade-up animate-delay-2 mt-5 sm:mt-6">
          <CountdownTimer />
        </div>

        {/* CTA Buttons */}
        <div className="animate-fade-up animate-delay-3 mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Link
            to="/register"
            className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-3 text-sm font-bold sm:w-auto sm:py-3.5 sm:text-base"
          >
            Register Now
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#programme"
            className="inline-flex w-full items-center justify-center rounded-full border border-cream-50/30 bg-emerald-950/35 px-7 py-3 text-sm font-semibold text-cream-50 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-gold-400/50 hover:bg-emerald-950/60 sm:w-auto sm:py-3.5 sm:text-base"
          >
            View Programme
          </a>
        </div>

        {/* Zero-commission note */}
        <p className="animate-fade-up animate-delay-4 mt-4 inline-flex items-center gap-1.5 text-[11px] text-emerald-100/80 sm:text-xs">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-gold-400" />
          Direct zero-commission UPI &amp; bank transfer • Free bus transport available
        </p>
      </div>
    </section>
  )
}
