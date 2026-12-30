import { ArrowRight, Bus, Minus, Plus, ShieldCheck, Users } from 'lucide-react'
import { useState } from 'react'
import { ADULT_FEE, ROLE_OPTIONS, TRANSPORT_OPTIONS } from '../lib/constants'
import type { Registration, RegistrationFormDraft, TransportOption } from '../lib/types'
import { formatINR, isValidIndianMobile } from '../lib/utils'
import { PaymentModal } from './PaymentModal'
import { RegistrationSlip } from './RegistrationSlip'

interface RegistrationFormProps {
  onRegistered?: () => void
  variant?: 'section' | 'page'
}

const INITIAL_DRAFT: RegistrationFormDraft = {
  fullName: '',
  whatsapp: '',
  role: ROLE_OPTIONS[0],
  adultsCount: 1,
  childrenCount: 0,
  attendeeNames: '',
  transport: TRANSPORT_OPTIONS[0],
}

export function RegistrationForm({
  onRegistered,
  variant = 'section',
}: RegistrationFormProps) {
  const [draft, setDraft] = useState<RegistrationFormDraft>(INITIAL_DRAFT)
  const [errors, setErrors] = useState<{ fullName?: string; whatsapp?: string; role?: string }>({})
  const [modalOpen, setModalOpen] = useState(false)
  const [completedRegistration, setCompletedRegistration] = useState<Registration | null>(null)

  const totalAmount = draft.adultsCount * ADULT_FEE

  const validateAndOpenPayment = (e: React.FormEvent) => {
    e.preventDefault()
    const nextErrors: { fullName?: string; whatsapp?: string; role?: string } = {}

    if (draft.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.'
    }
    if (!isValidIndianMobile(draft.whatsapp)) {
      nextErrors.whatsapp = 'Please enter a valid 10-digit WhatsApp mobile number.'
    }
    if (!draft.role) {
      nextErrors.role = 'Please select your role / affiliation.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) {
      setModalOpen(true)
    }
  }

  const handleRegistrationSuccess = (record: Registration) => {
    setModalOpen(false)
    setCompletedRegistration(record)
    onRegistered?.()
    // Scroll smoothly to top of slip
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleReset = () => {
    setCompletedRegistration(null)
    setDraft(INITIAL_DRAFT)
    setErrors({})
  }

  const isPage = variant === 'page'

  return (
    <section
      id="register"
      className={
        isPage
          ? ''
          : 'border-t border-emerald-900/10 bg-cream-100/60 py-14 sm:py-20'
      }
    >
      <div className={isPage ? 'mx-auto max-w-3xl' : 'mx-auto max-w-3xl px-4 sm:px-6'}>
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/15 bg-emerald-100/80 px-3.5 py-1 text-xs font-semibold text-emerald-900 shadow-2xs">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
            Zero-Commission Direct Registration
          </span>
          <h1 className="mt-3.5 font-serif text-3xl font-bold tracking-tight text-emerald-950 sm:text-4xl">
            Register Your Family
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Complete your details below and pay directly via UPI or Bank Transfer. Children below 10 attend free.
          </p>
        </div>

        {completedRegistration ? (
          <RegistrationSlip
            registration={completedRegistration}
            onRegisterAnother={handleReset}
          />
        ) : (
          <form
            onSubmit={validateAndOpenPayment}
            noValidate
            className="editorial-card overflow-hidden rounded-3xl"
          >
            <div className="space-y-6 p-5 sm:p-8">
              {/* Personal Info */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-full-name"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    Full name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="reg-full-name"
                    type="text"
                    required
                    value={draft.fullName}
                    onChange={(e) => {
                      setDraft((d) => ({ ...d, fullName: e.target.value }))
                      if (errors.fullName) setErrors((err) => ({ ...err, fullName: undefined }))
                    }}
                    placeholder="e.g. Mohammed Ibrahim"
                    className={`w-full rounded-xl border bg-cream-50/40 px-4 py-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:bg-white focus:ring-2 ${
                      errors.fullName
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                        : 'border-slate-200 focus:border-emerald-700 focus:ring-emerald-200'
                    }`}
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-whatsapp"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    WhatsApp mobile number <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
                      +91
                    </span>
                    <input
                      id="reg-whatsapp"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      required
                      value={draft.whatsapp}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '').slice(0, 10)
                        setDraft((d) => ({ ...d, whatsapp: digits }))
                        if (errors.whatsapp) setErrors((err) => ({ ...err, whatsapp: undefined }))
                      }}
                      placeholder="10-digit number"
                      className={`w-full rounded-xl border bg-cream-50/40 py-3 pl-12 pr-4 text-sm font-medium tracking-wide text-slate-900 outline-none transition-colors placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:bg-white focus:ring-2 ${
                        errors.whatsapp
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                          : 'border-slate-200 focus:border-emerald-700 focus:ring-emerald-200'
                      }`}
                    />
                  </div>
                  {errors.whatsapp && (
                    <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.whatsapp}</p>
                  )}
                </div>
              </div>

              {/* Role dropdown */}
              <div>
                <label
                  htmlFor="reg-role"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Role / Affiliation <span className="text-rose-600">*</span>
                </label>
                <select
                  id="reg-role"
                  value={draft.role}
                  onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-cream-50/40 px-4 py-3 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-700 focus:bg-white focus:ring-2 focus:ring-emerald-200"
                >
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
                {errors.role && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.role}</p>
                )}
              </div>

              {/* Attendee Counters */}
              <div>
                <div className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <Users className="h-4 w-4 text-emerald-800" />
                  <span>Number of Attendees</span>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Aged 10+ */}
                  <div className="flex items-center justify-between rounded-2xl border border-emerald-900/12 bg-emerald-50/40 px-4 py-3.5">
                    <div>
                      <p className="text-sm font-semibold text-emerald-950">Aged 10 and above</p>
                      <p className="text-xs font-medium text-emerald-800">₹{ADULT_FEE} each</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            adultsCount: Math.max(1, d.adultsCount - 1),
                          }))
                        }
                        disabled={draft.adultsCount <= 1}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-900/15 bg-white text-emerald-900 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Decrease count of attendees aged 10 and above"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-7 text-center font-mono text-lg font-bold tabular-nums text-emerald-950">
                        {draft.adultsCount}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            adultsCount: Math.min(30, d.adultsCount + 1),
                          }))
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-900/15 bg-emerald-800 text-cream-50 transition-colors hover:bg-emerald-900"
                        aria-label="Increase count of attendees aged 10 and above"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Children below 10 */}
                  <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-cream-50/70 px-4 py-3.5">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Children below 10</p>
                      <p className="text-xs font-medium text-emerald-700">Free</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            childrenCount: Math.max(0, d.childrenCount - 1),
                          }))
                        }
                        disabled={draft.childrenCount <= 0}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Decrease count of children below 10"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-7 text-center font-mono text-lg font-bold tabular-nums text-slate-900">
                        {draft.childrenCount}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            childrenCount: Math.min(20, d.childrenCount + 1),
                          }))
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-900/15 bg-emerald-800 text-cream-50 transition-colors hover:bg-emerald-900"
                        aria-label="Increase count of children below 10"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Attendee Names */}
              <div>
                <label
                  htmlFor="reg-names"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Names of everyone coming{' '}
                  <span className="font-normal text-slate-500">(optional, with age for children)</span>
                </label>
                <textarea
                  id="reg-names"
                  rows={3}
                  value={draft.attendeeNames}
                  onChange={(e) => setDraft((d) => ({ ...d, attendeeNames: e.target.value }))}
                  placeholder="e.g. Ayesha Begum, Hamza (7 yrs), Zainab (4 yrs)"
                  className="w-full rounded-xl border border-slate-200 bg-cream-50/40 px-4 py-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-emerald-700 focus:bg-white focus:ring-2 focus:ring-emerald-200"
                />
              </div>

              {/* Transport Radio Buttons */}
              <div>
                <div className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <Bus className="h-4 w-4 text-emerald-800" />
                  <span>Free Transport Pick-up Point</span>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {TRANSPORT_OPTIONS.map((option: TransportOption) => {
                    const selected = draft.transport === option
                    return (
                      <label
                        key={option}
                        className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-all ${
                          selected
                            ? 'border-emerald-700 bg-emerald-50 ring-1 ring-emerald-700/20'
                            : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-cream-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="transport"
                          value={option}
                          checked={selected}
                          onChange={() => setDraft((d) => ({ ...d, transport: option }))}
                          className="h-4 w-4 accent-emerald-800"
                        />
                        <span className="flex flex-col">
                          <span className="text-sm font-semibold text-slate-900">{option}</span>
                          <span className="text-xs text-slate-500">
                            {option === 'Own transport'
                              ? 'Self arrival at Velugumatla Urban Park'
                              : 'Complimentary bus service'}
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Live Total Footer Bar */}
            <div className="flex flex-col items-stretch justify-between gap-4 border-t border-emerald-900/10 bg-emerald-950 px-5 py-5 text-cream-50 sm:flex-row sm:items-center sm:px-8">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-emerald-200/80">
                  Total Registration Contribution
                </p>
                <div className="mt-0.5 flex items-baseline gap-2.5">
                  <span className="font-serif text-3xl font-bold tabular-nums text-gold-400">
                    {formatINR(totalAmount)}
                  </span>
                  <span className="text-xs text-emerald-100/80">
                    {draft.adultsCount} × ₹{ADULT_FEE}
                    {draft.childrenCount > 0 ? ` + ${draft.childrenCount} child (Free)` : ''}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold sm:text-base"
              >
                Continue to pay {formatINR(totalAmount)}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}
      </div>

      {modalOpen && (
        <PaymentModal
          draft={draft}
          totalAmount={totalAmount}
          onClose={() => setModalOpen(false)}
          onSuccess={handleRegistrationSuccess}
        />
      )}
    </section>
  )
}
