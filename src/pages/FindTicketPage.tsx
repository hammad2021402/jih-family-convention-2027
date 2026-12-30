import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bus,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Loader2,
  Search,
  Ticket,
  Users,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { TicketPassCard } from '../components/RegistrationSlip'
import { EVENT_DATE_LABEL, EVENT_TITLE, ORG_SHORT, VENUE_NAME } from '../lib/constants'
import { getSupabaseConfigError, isSupabaseConfigured, supabase } from '../lib/supabase'
import { downloadTicketPass, getTicketStatusMeta } from '../lib/ticketPass'
import type { TicketRecord } from '../lib/types'
import { formatINR, isValidIndianMobile } from '../lib/utils'

function TicketResultCard({ ticket }: { ticket: TicketRecord }) {
  const captureRef = useRef<HTMLDivElement | null>(null)
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')
  const [showPreview, setShowPreview] = useState(false)

  const adults = Number(ticket.adults_count) || 0
  const children = Number(ticket.children_count) || 0
  const totalAttendees = adults + children
  const statusMeta = getTicketStatusMeta(ticket.status)
  const areaLabel = ticket.area || ticket.role || ''
  const displayAmount = ticket.amount ?? ticket.total_amount ?? 0
  const displayPhone = ticket.whatsapp || ticket.phone || ''

  const handleDownload = async () => {
    if (!captureRef.current) return
    setDownloading(true)
    setDownloadError('')
    try {
      await downloadTicketPass(captureRef.current, ticket.ref_id)
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? `Could not download pass: ${err.message}`
          : 'Could not download pass.',
      )
    } finally {
      setDownloading(false)
    }
  }

  return (
    <article className="editorial-card overflow-hidden rounded-3xl">
      <div className="p-5 sm:p-6">
        {/* Header Row: Ref ID + Status Badge */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Reference ID
            </p>
            <p className="mt-0.5 font-mono text-xl font-extrabold tracking-wider text-emerald-950 sm:text-2xl">
              {ticket.ref_id}
            </p>
          </div>

          <span
            className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold leading-snug ${
              statusMeta.normalized === 'VERIFIED'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : statusMeta.normalized === 'MISMATCH'
                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            {statusMeta.normalized === 'VERIFIED' ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Clock className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{statusMeta.label}</span>
          </span>
        </div>

        {/* Details Grid */}
        <div className="mt-5 grid grid-cols-1 gap-3.5 rounded-2xl border border-emerald-900/8 bg-cream-50/80 p-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Name
            </p>
            <p className="mt-0.5 font-semibold text-slate-900">{ticket.full_name}</p>
          </div>

          {areaLabel && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Area / Role
              </p>
              <p className="mt-0.5 font-medium text-slate-800">{areaLabel}</p>
            </div>
          )}

          <div>
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <Users className="h-3 w-3 text-emerald-700" />
              Attendees
            </p>
            <p className="mt-0.5 font-medium text-slate-800">
              {totalAttendees} total ({adults} 10+, {children} child)
            </p>
          </div>

          <div>
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <Bus className="h-3 w-3 text-emerald-700" />
              Transport
            </p>
            <p className="mt-0.5 font-medium text-slate-800">{ticket.transport}</p>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Total Amount
            </p>
            <p className="mt-0.5 font-serif text-lg font-bold tabular-nums text-emerald-900">
              {formatINR(displayAmount)}
            </p>
          </div>

          {displayPhone && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Mobile
              </p>
              <p className="mt-0.5 font-mono text-xs font-semibold text-slate-700">
                +91 {displayPhone}
              </p>
            </div>
          )}

          {ticket.utr_number && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                UTR Number
              </p>
              <p className="mt-0.5 font-mono text-xs font-semibold text-slate-700">
                {ticket.utr_number}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={downloading}
            className="btn-emerald inline-flex items-center justify-center gap-2 rounded-full bg-emerald-800 px-6 py-2.5 text-sm font-semibold text-cream-50 hover:bg-emerald-900 disabled:opacity-70"
          >
            {downloading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Preparing Pass...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Download Pass
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-emerald-900/15 bg-white px-5 py-2.5 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-50"
          >
            {showPreview ? (
              <>
                <ChevronUp className="h-4 w-4" />
                Hide Pass Preview
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" />
                Preview Pass
              </>
            )}
          </button>
        </div>

        {downloadError && (
          <p className="mt-2.5 text-xs font-medium text-rose-600">{downloadError}</p>
        )}

        {showPreview && (
          <div className="mt-5 border-t border-emerald-900/10 pt-5">
            <TicketPassCard ticket={ticket} />
          </div>
        )}
      </div>

      {/* Off-screen fixed-width pass container for crisp html2canvas PNG export */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-9999px',
          top: 0,
          width: '640px',
          pointerEvents: 'none',
          zIndex: -1,
        }}
      >
        <TicketPassCard ticket={ticket} cardRef={captureRef} />
      </div>
    </article>
  )
}

export function FindTicketPage() {
  const [phone, setPhone] = useState('')
  const [searchedPhone, setSearchedPhone] = useState('')
  const [validationError, setValidationError] = useState('')
  const [lookupError, setLookupError] = useState('')
  const [loading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [tickets, setTickets] = useState<TicketRecord[]>([])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError('')
    setLookupError('')

    const cleanedPhone = phone.replace(/\D/g, '').slice(0, 10)
    if (!isValidIndianMobile(cleanedPhone)) {
      setValidationError('Please enter a valid 10-digit mobile number.')
      return
    }

    if (!supabase) {
      setLookupError(getSupabaseConfigError())
      return
    }

    setLoading(true)
    try {
      const { data, error } = await supabase.rpc('get_tickets_by_phone', {
        p_phone: cleanedPhone,
      })

      if (error) {
        setLookupError(`Could not look up tickets: ${error.message}`)
        setTickets([])
        setHasSearched(false)
        return
      }

      const rows = Array.isArray(data) ? (data as TicketRecord[]) : []
      setTickets(rows)
      setSearchedPhone(cleanedPhone)
      setHasSearched(true)
    } catch (err) {
      setLookupError(
        err instanceof Error ? err.message : 'Unexpected error while searching for tickets.',
      )
      setHasSearched(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-backdrop min-h-screen text-slate-800">
      {/* Top Header */}
      <header className="glass-nav sticky top-0 z-40 border-b border-emerald-900/10">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            to="/"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-900/15 bg-white/80 px-3.5 py-2 text-xs font-semibold text-emerald-900 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-700/40 hover:bg-emerald-50 sm:px-4 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>

          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/jih-logo.png"
              alt="Jamaat-e-Islami Hind Logo"
              className="h-8 w-8 shrink-0 rounded-lg bg-white object-contain p-1 shadow-xs ring-1 ring-emerald-900/10 sm:h-9 sm:w-9"
            />
            <div className="min-w-0 text-left">
              <p className="truncate font-serif text-base font-bold text-emerald-950 sm:text-lg">
                {EVENT_TITLE}
              </p>
              <p className="hidden truncate text-[11px] font-medium text-emerald-800/75 sm:block">
                {ORG_SHORT}
              </p>
            </div>
          </div>

          <Link
            to="/register"
            className="hidden shrink-0 items-center gap-1.5 rounded-full border border-emerald-800 bg-emerald-800 px-4 py-1.5 text-xs font-semibold text-cream-50 transition-colors hover:bg-emerald-900 sm:inline-flex"
          >
            Register
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-6 sm:pb-24 sm:pt-12">
        <div className="animate-fade-up mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/15 bg-emerald-100/80 px-3.5 py-1 text-xs font-semibold text-emerald-900 shadow-2xs">
            <Ticket className="h-3.5 w-3.5 text-emerald-700" />
            Retrieve Your Entry Pass
          </span>
          <h1 className="mt-3.5 font-serif text-3xl font-bold tracking-tight text-emerald-950 sm:text-4xl">
            Find My Ticket
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Enter the 10-digit WhatsApp mobile number used during registration to view your verification status and re-download your pass.
          </p>
        </div>

        {/* Search Card */}
        <form
          onSubmit={(e) => void handleSearch(e)}
          noValidate
          className="editorial-card animate-fade-up animate-delay-1 rounded-3xl p-5 sm:p-7"
        >
          {!isSupabaseConfigured && (
            <div className="mb-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p>{getSupabaseConfigError()}</p>
            </div>
          )}

          <label
            htmlFor="find-ticket-phone"
            className="mb-2 block text-sm font-semibold text-slate-800"
          >
            10-digit Mobile Number
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
                +91
              </span>
              <input
                id="find-ticket-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 10)
                  setPhone(digits)
                  if (validationError) setValidationError('')
                  if (lookupError) setLookupError('')
                }}
                placeholder="Enter 10-digit WhatsApp number"
                autoFocus
                className={`w-full rounded-xl border bg-cream-50/50 py-3 pl-12 pr-4 text-sm font-medium tracking-wide text-slate-900 outline-none transition-colors placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:bg-white focus:ring-2 ${
                  validationError
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-emerald-700 focus:ring-emerald-200'
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !isSupabaseConfigured}
              className="btn-gold inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-bold disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Find My Tickets
                </>
              )}
            </button>
          </div>

          {validationError && (
            <p className="mt-2 text-xs font-medium text-rose-600">{validationError}</p>
          )}

          {lookupError && (
            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 sm:text-sm">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <p>{lookupError}</p>
            </div>
          )}
        </form>

        {/* Results Area */}
        {hasSearched && (
          <div className="animate-fade-up mt-7 space-y-5">
            {tickets.length > 0 ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <p className="text-sm font-semibold text-emerald-950">
                    Found {tickets.length} {tickets.length === 1 ? 'pass' : 'passes'} for{' '}
                    <span className="font-mono">+91 {searchedPhone}</span>
                  </p>
                  <span className="text-xs text-slate-500">
                    Show your pass at the venue gate
                  </span>
                </div>

                {tickets.map((ticket) => (
                  <TicketResultCard key={ticket.id ?? ticket.ref_id} ticket={ticket} />
                ))}
              </>
            ) : (
              <div className="editorial-card rounded-3xl p-8 text-center sm:p-10">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-100 text-emerald-800 ring-1 ring-emerald-900/10">
                  <Ticket className="h-6 w-6" />
                </span>
                <h2 className="mt-4 font-serif text-2xl font-bold text-emerald-950">
                  No tickets found
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                  We couldn&apos;t find any registration under{' '}
                  <span className="font-mono font-semibold text-slate-800">
                    +91 {searchedPhone}
                  </span>
                  . Please double-check the mobile number used during registration, or register your family now.
                </p>
                <div className="mt-6">
                  <Link
                    to="/register"
                    className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-bold"
                  >
                    Register Now
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        <p className="mt-8 text-center text-xs text-slate-500">
          {EVENT_DATE_LABEL} • {VENUE_NAME}
        </p>
      </main>
    </div>
  )
}
