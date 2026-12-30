import { useEffect, useState } from 'react'
import { REGISTRATION_DEADLINE_ISO } from '../lib/constants'

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
  closed: boolean
}

function getTimeLeft(targetMs: number): TimeLeft {
  const diff = targetMs - Date.now()
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, closed: true }
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)
  return { days, hours, minutes, seconds, closed: false }
}

export function CountdownTimer() {
  const targetMs = new Date(REGISTRATION_DEADLINE_ISO).getTime()
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getTimeLeft(targetMs))

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeLeft(getTimeLeft(targetMs))
    }, 1000)
    return () => window.clearInterval(id)
  }, [targetMs])

  if (timeLeft.closed) {
    return (
      <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-300/40 bg-amber-500/20 px-5 py-3 text-sm font-semibold text-amber-100 backdrop-blur-sm">
        Registration window has closed. Please contact the organisers for enquiries.
      </div>
    )
  }

  const units = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Seconds', value: timeLeft.seconds },
  ]

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-400/90 sm:text-[11px]">
        Countdown to Registration Deadline (IST)
      </p>
      <div
        className="grid w-full max-w-[340px] grid-cols-4 gap-2.5 sm:w-auto sm:max-w-none sm:gap-3.5"
        role="timer"
        aria-live="off"
        aria-label="Countdown to registration deadline"
      >
        {units.map((unit) => (
          <div
            key={unit.label}
            className="glass-dark flex min-w-0 flex-col items-center rounded-2xl border border-gold-400/20 px-2 py-2.5 sm:min-w-[82px] sm:px-4 sm:py-2.5"
          >
            <span className="font-mono text-xl font-bold tabular-nums tracking-tight text-cream-50 sm:text-2xl md:text-[1.75rem]">
              {String(unit.value).padStart(2, '0')}
            </span>
            <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-gold-300/85 sm:text-[10px] sm:tracking-[0.16em]">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
