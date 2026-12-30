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

      <div className="relative mx-auto max-w-5xl px-4 pb-16 pt-12 text-center sm:px-6 sm:pb-24 sm:pt-16">
        {/* Quranic Verse Card */}
        <div className="glass-dark animate-fade-up mx-auto mb-9 max-w-3xl rounded-3xl border border-gold-400/25 px-5 py-6 sm:px-9 sm:py-7">
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic-verse text-xl font-normal text-gold-100 sm:text-2xl md:text-[1.8rem]"
          >
            {QURAN_VERSE.arabic}
          </p>
          <div className="gold-divider mx-auto my-3.5 max-w-[14rem]" aria-hidden="true" />
          <p
            dir="rtl"
            lang="ur"
            className="font-urdu-verse text-sm text-cream-100/90 sm:text-base"
          >
            {QURAN_VERSE.urdu}
          </p>
          <p className="mt-3 text-xs italic leading-relaxed text-emerald-100/85 sm:text-sm">
            &ldquo;{QURAN_VERSE.english}&rdquo;
          </p>
          <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-400">
            — {QURAN_VERSE.surah}
          </p>
        </div>

        {/* Deadline badge */}
        <div className="animate-fade-up animate-delay-1 mb-5 inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-500/15 px-4 py-1.5 text-xs font-semibold text-gold-100 shadow-xs backdrop-blur-sm sm:text-sm">
          <Clock className="h-3.5 w-3.5 shrink-0 text-gold-400" />
          <span>{REGISTRATION_DEADLINE_LABEL}</span>
        </div>

        {/* Main Heading */}
        <h1 className="animate-fade-up animate-delay-1 font-serif text-4xl font-bold leading-[1.12] tracking-tight text-cream-50 sm:text-5xl md:text-[3.6rem]">
          {EVENT_TITLE}
          <span className="mt-2.5 block text-xl font-semibold tracking-normal text-gold-400 sm:text-2xl md:text-[1.85rem]">
            — {ORG_NAME}
          </span>
        </h1>

        {/* Event Date & Venue */}
        <div className="animate-fade-up animate-delay-2 mx-auto mt-6 flex max-w-2xl flex-col items-center justify-center gap-3 text-sm text-emerald-50/95 sm:flex-row sm:gap-6 sm:text-base">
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
        <div className="animate-fade-up animate-delay-2 mt-10">
          <CountdownTimer />
        </div>

        {/* CTA Buttons */}
        <div className="animate-fade-up animate-delay-3 mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row sm:gap-4">
          <Link
            to="/register"
            className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold sm:w-auto sm:text-base"
          >
            Register Your Family
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#programme"
            className="inline-flex w-full items-center justify-center rounded-full border border-cream-50/30 bg-emerald-950/35 px-7 py-3.5 text-sm font-semibold text-cream-50 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-gold-400/50 hover:bg-emerald-950/60 sm:w-auto sm:text-base"
          >
            View Programme
          </a>
        </div>

        {/* Zero-commission note */}
        <p className="animate-fade-up animate-delay-4 mt-7 inline-flex items-center gap-1.5 text-xs text-emerald-100/80">
          <ShieldCheck className="h-3.5 w-3.5 text-gold-400" />
          Direct zero-commission UPI &amp; bank transfer • Free bus transport available
        </p>
      </div>
    </section>
  )
}
