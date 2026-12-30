import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Loader2,
  QrCode,
  ShieldCheck,
  UploadCloud,
  X,
} from 'lucide-react'
import { QRCodeCanvas } from 'qrcode.react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { PAYMENT_CONFIG } from '../lib/constants'
import { getSupabaseConfigError, supabase } from '../lib/supabase'
import type { NewRegistrationInput, Registration, RegistrationFormDraft } from '../lib/types'
import {
  buildUpiLink,
  copyTextToClipboard,
  formatINR,
  generateRefId,
  isValidUtr,
} from '../lib/utils'

interface PaymentModalProps {
  draft: RegistrationFormDraft
  totalAmount: number
  onClose: () => void
  onSuccess: (record: Registration) => void
}

type PaymentTab = 'upi' | 'bank'
type ModalStep = 'pay' | 'confirm'
type OcrStatus = 'idle' | 'scanning' | 'found' | 'not_found'

const KEYWORD_UTR_REGEX =
  /(?:UTR|UPI\s*Ref(?:\s*No\.?)?|Ref(?:\s*No\.?)?|Transaction\s*ID)[:\s#-]*(\d{12})/i
const STANDALONE_UTR_REGEX = /\b\d{12}\b/

function extractUtrFromOcrText(text: string): string | null {
  const keywordMatch = text.match(KEYWORD_UTR_REGEX)
  if (keywordMatch?.[1]) return keywordMatch[1]

  const standaloneMatch = text.match(STANDALONE_UTR_REGEX)
  return standaloneMatch?.[0] ?? null
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(value)
    if (ok) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-900/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-50"
      aria-label={`Copy ${label}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-600" />
          Copied
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          Copy
        </>
      )}
    </button>
  )
}

export function PaymentModal({ draft, totalAmount, onClose, onSuccess }: PaymentModalProps) {
  const [refId, setRefId] = useState<string>(() => generateRefId())
  const [tab, setTab] = useState<PaymentTab>('upi')
  const [step, setStep] = useState<ModalStep>('pay')
  const [payerAppName, setPayerAppName] = useState(draft.fullName)
  const [utrNumber, setUtrNumber] = useState('')
  const [screenshotName, setScreenshotName] = useState('')
  const [screenshotPreviewUrl, setScreenshotPreviewUrl] = useState<string | null>(null)
  const [draggingShot, setDraggingShot] = useState(false)
  const [ocrStatus, setOcrStatus] = useState<OcrStatus>('idle')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const qrWrapperRef = useRef<HTMLDivElement | null>(null)
  const shotInputRef = useRef<HTMLInputElement | null>(null)
  const ocrRunRef = useRef(0)

  const upiLink = useMemo(() => buildUpiLink(totalAmount, refId), [totalAmount, refId])

  useEffect(() => {
    return () => {
      if (screenshotPreviewUrl) {
        URL.revokeObjectURL(screenshotPreviewUrl)
      }
    }
  }, [screenshotPreviewUrl])

  const handleClearScreenshot = () => {
    ocrRunRef.current += 1
    setScreenshotName('')
    setScreenshotPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
    setOcrStatus('idle')
    if (shotInputRef.current) shotInputRef.current.value = ''
  }

  const handleScreenshotFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setOcrStatus('not_found')
      return
    }

    const runId = ++ocrRunRef.current
    const objectUrl = URL.createObjectURL(file)
    setScreenshotName(file.name)
    setScreenshotPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return objectUrl
    })
    setOcrStatus('scanning')
    setErrorMsg('')

    try {
      const { recognize } = await import('tesseract.js')
      const result = await recognize(file, 'eng')
      if (ocrRunRef.current !== runId) return

      const extractedUtr = extractUtrFromOcrText(result.data.text ?? '')
      if (extractedUtr) {
        setUtrNumber(extractedUtr)
        setOcrStatus('found')
      } else {
        setOcrStatus('not_found')
      }
    } catch {
      if (ocrRunRef.current !== runId) return
      setOcrStatus('not_found')
    }
  }

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose, submitting])

  const handleSaveQrImage = () => {
    const qrCanvas = qrWrapperRef.current?.querySelector('canvas')
    if (!qrCanvas) return

    const exportCanvas = document.createElement('canvas')
    const width = 560
    const height = 700
    exportCanvas.width = width
    exportCanvas.height = height
    const ctx = exportCanvas.getContext('2d')
    if (!ctx) return

    // Cream card background
    ctx.fillStyle = '#fcfaf5'
    ctx.fillRect(0, 0, width, height)

    // Emerald top banner
    ctx.fillStyle = '#064031'
    ctx.fillRect(0, 0, width, 118)

    ctx.fillStyle = '#d8b24f'
    ctx.font = 'bold 16px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('JIH KHAMMAM NORTH', width / 2, 46)

    ctx.fillStyle = '#fcfaf5'
    ctx.font = 'bold 26px Georgia, serif'
    ctx.fillText('Family Convention 2027', width / 2, 82)

    // White QR frame
    ctx.fillStyle = '#ffffff'
    ctx.strokeStyle = '#d1fae5'
    ctx.lineWidth = 3
    ctx.fillRect(105, 150, 350, 350)
    ctx.strokeRect(105, 150, 350, 350)
    ctx.drawImage(qrCanvas, 130, 175, 300, 300)

    // Details
    ctx.fillStyle = '#064031'
    ctx.font = 'bold 34px sans-serif'
    ctx.fillText(`₹${totalAmount}`, width / 2, 548)

    ctx.fillStyle = '#0f172a'
    ctx.font = 'bold 18px sans-serif'
    ctx.fillText(PAYMENT_CONFIG.recipientName, width / 2, 586)

    ctx.fillStyle = '#334155'
    ctx.font = '16px monospace'
    ctx.fillText(`UPI: ${PAYMENT_CONFIG.upiId}`, width / 2, 616)

    ctx.fillStyle = '#0f6f56'
    ctx.font = 'bold 16px monospace'
    ctx.fillText(`Ref ID: ${refId}`, width / 2, 650)

    ctx.fillStyle = '#64748b'
    ctx.font = '13px sans-serif'
    ctx.fillText('Scan with GPay, PhonePe, Paytm or any UPI app', width / 2, 678)

    const link = document.createElement('a')
    link.download = `JIH-FC2027-QR-${refId}.png`
    link.href = exportCanvas.toDataURL('image/png')
    link.click()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    const cleanName = payerAppName.trim()
    const cleanUtr = utrNumber.trim()

    if (cleanName.length < 2) {
      setErrorMsg('Please enter the name shown in your payment app.')
      return
    }
    if (!isValidUtr(cleanUtr)) {
      setErrorMsg('Please enter a valid 12-digit numeric UTR number from your payment receipt.')
      return
    }

    if (!supabase) {
      setErrorMsg(getSupabaseConfigError())
      return
    }

    setSubmitting(true)

    const DUPLICATE_UTR_MSG =
      'This UTR number has already been used for another registration. Please check your UTR or use Find My Ticket.'

    try {
      // 1. Check whether this UTR is already used (safe SECURITY DEFINER RPC)
      const cleanedUtr = cleanUtr.replace(/\D/g, '')
      const { data: isUsed, error: checkError } = await supabase.rpc('is_utr_already_used', {
        p_utr: cleanedUtr,
      })

      if (checkError) {
        setErrorMsg(`Could not verify UTR number: ${checkError.message}`)
        return
      }

      if (isUsed === true) {
        setErrorMsg(DUPLICATE_UTR_MSG)
        return
      }

      // 2. Insert without .select()/.single() so anon users don't hit SELECT RLS restrictions
      let currentRefId = refId
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const payload: NewRegistrationInput = {
          ref_id: currentRefId,
          full_name: draft.fullName.trim(),
          whatsapp: draft.whatsapp.trim(),
          role: draft.role,
          adults_count: draft.adultsCount,
          children_count: draft.childrenCount,
          attendee_names: draft.attendeeNames.trim(),
          transport: draft.transport,
          amount: totalAmount,
          payer_app_name: cleanName,
          utr_number: cleanedUtr,
          status: 'PENDING',
        }

        const { error: insertError } = await supabase.from('registrations').insert(payload)

        if (!insertError) {
          const confirmationRecord: Registration = {
            id: currentRefId,
            ref_id: payload.ref_id,
            full_name: payload.full_name,
            whatsapp: payload.whatsapp,
            role: payload.role,
            adults_count: payload.adults_count,
            children_count: payload.children_count,
            attendee_names: payload.attendee_names || null,
            transport: payload.transport,
            amount: payload.amount,
            payer_app_name: payload.payer_app_name,
            utr_number: payload.utr_number,
            status: payload.status,
            verified_at: null,
            created_at: new Date().toISOString(),
          }
          onSuccess(confirmationRecord)
          return
        }

        if (insertError.code === '23505') {
          const msg = `${insertError.message ?? ''} ${insertError.details ?? ''}`.toLowerCase()
          if (msg.includes('ref_id') && attempt === 0) {
            currentRefId = generateRefId()
            setRefId(currentRefId)
            continue
          }
          setErrorMsg(DUPLICATE_UTR_MSG)
          return
        }

        setErrorMsg(insertError.message || 'Unable to save registration. Please try again.')
        return
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unexpected network error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-emerald-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <div className="animate-modal-in flex max-h-[94vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-cream-50 shadow-2xl sm:rounded-3xl">
        {/* Modal Header */}
        <div className="flex items-start justify-between bg-emerald-900 px-5 py-4 text-cream-50 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-gold-500/25 px-2 py-0.5 font-mono text-xs font-bold text-gold-100">
                {refId}
              </span>
              <span className="text-xs text-emerald-200">
                {step === 'pay' ? 'Step 1 of 2: Pay' : 'Step 2 of 2: Submit UTR'}
              </span>
            </div>
            <h3 id="payment-modal-title" className="mt-1 font-serif text-xl font-bold">
              {step === 'pay'
                ? `Pay ${formatINR(totalAmount)} (Zero Commission)`
                : 'Confirm Your Payment'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-full p-1.5 text-emerald-100 transition-colors hover:bg-emerald-800 hover:text-white disabled:opacity-50"
            aria-label="Close payment modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto px-5 py-5 sm:px-6">
          {step === 'pay' ? (
            <>
              {/* Payment Method Tabs */}
              <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl bg-cream-200/75 p-1">
                <button
                  type="button"
                  onClick={() => setTab('upi')}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                    tab === 'upi'
                      ? 'bg-white text-emerald-950 shadow-sm'
                      : 'text-slate-600 hover:text-emerald-900'
                  }`}
                >
                  <QrCode className="h-4 w-4" />
                  UPI / QR Code
                </button>
                <button
                  type="button"
                  onClick={() => setTab('bank')}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                    tab === 'bank'
                      ? 'bg-white text-emerald-950 shadow-sm'
                      : 'text-slate-600 hover:text-emerald-900'
                  }`}
                >
                  <Building2 className="h-4 w-4" />
                  Bank Transfer
                </button>
              </div>

              {tab === 'upi' ? (
                <div className="space-y-4">
                  <div className="flex flex-col items-center rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm">
                    <div
                      ref={qrWrapperRef}
                      className="rounded-2xl border border-emerald-100 bg-white p-3 shadow-inner"
                    >
                      <QRCodeCanvas
                        value={upiLink}
                        size={196}
                        level="M"
                        includeMargin={false}
                        bgColor="#ffffff"
                        fgColor="#064031"
                      />
                    </div>

                    <p className="mt-3 text-center text-xs text-slate-500">
                      Scan with PhonePe, Google Pay, Paytm, or any UPI app
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={handleSaveQrImage}
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-800 px-5 py-2.5 text-xs font-bold text-cream-50 shadow-sm transition-colors hover:bg-emerald-900"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Save QR Image
                      </button>
                      <CopyButton value={PAYMENT_CONFIG.upiId} label="UPI ID" />
                    </div>
                  </div>

                  {/* Clear 3-Step Payment Guide */}
                  <ol className="space-y-2 rounded-2xl border border-emerald-900/10 bg-emerald-50/60 p-4 text-xs leading-relaxed text-emerald-950">
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-[10px] font-bold text-cream-50">
                        1
                      </span>
                      <span>
                        Tap <strong className="font-semibold">Save QR Image</strong> → Open PhonePe / GPay / Paytm →{' '}
                        <strong className="font-semibold">Scan QR → Upload from Gallery</strong>.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-[10px] font-bold text-cream-50">
                        2
                      </span>
                      <span>
                        Or tap <strong className="font-semibold">Copy UPI ID</strong> (
                        <code className="rounded bg-white px-1 py-0.5 font-mono font-semibold text-emerald-900">
                          {PAYMENT_CONFIG.upiId}
                        </code>
                        ) and pay <strong className="font-semibold">{formatINR(totalAmount)}</strong> inside your UPI app.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-[10px] font-bold text-cream-50">
                        3
                      </span>
                      <span>
                        Return here, upload the screenshot (for auto-UTR fill) or enter the 12-digit UTR, and submit.
                      </span>
                    </li>
                  </ol>

                  {/* Recipient Details */}
                  <div className="divide-y divide-slate-100 rounded-2xl border border-emerald-900/10 bg-white px-4">
                    <div className="py-3">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Recipient Name
                      </p>
                      <p className="text-sm font-semibold text-slate-900">
                        {PAYMENT_CONFIG.recipientName}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-emerald-800/85">
                        Official collection account: City Light House (for JIH Khammam North Family Convention 2027)
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 py-3">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                          UPI ID
                        </p>
                        <p className="font-mono text-sm font-semibold text-emerald-900">
                          {PAYMENT_CONFIG.upiId}
                        </p>
                      </div>
                      <CopyButton value={PAYMENT_CONFIG.upiId} label="UPI ID" />
                    </div>

                    <div className="flex items-center justify-between gap-2 py-3">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                          Phone Number
                        </p>
                        <p className="font-mono text-sm font-semibold text-slate-900">
                          {PAYMENT_CONFIG.phoneDisplay}
                        </p>
                      </div>
                      <CopyButton
                        value={PAYMENT_CONFIG.phoneDisplay.replace(/\s+/g, '')}
                        label="phone number"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="divide-y divide-slate-100 rounded-2xl border border-emerald-900/10 bg-white px-4 shadow-sm">
                    <div className="py-3.5">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Account Holder
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">
                        {PAYMENT_CONFIG.recipientName}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 py-3.5">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                          Account Number
                        </p>
                        <p className="mt-0.5 font-mono text-sm font-semibold text-emerald-950">
                          {PAYMENT_CONFIG.bankAccountNumber}
                        </p>
                      </div>
                      <CopyButton
                        value={PAYMENT_CONFIG.bankAccountNumber}
                        label="account number"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 py-3.5">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                          IFSC Code
                        </p>
                        <p className="mt-0.5 font-mono text-sm font-semibold text-emerald-950">
                          {PAYMENT_CONFIG.bankIfscCode}
                        </p>
                      </div>
                      <CopyButton value={PAYMENT_CONFIG.bankIfscCode} label="IFSC code" />
                    </div>

                    <div className="flex items-center justify-between gap-2 py-3.5">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                          Amount to Transfer (NEFT / IMPS)
                        </p>
                        <p className="mt-0.5 font-serif text-xl font-bold text-emerald-900">
                          {formatINR(totalAmount)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-2xl border border-gold-400/50 bg-gold-100/70 p-4 text-xs leading-relaxed text-slate-800">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                    <p>
                      <strong className="font-semibold text-emerald-950">Important:</strong> Please include your reference ID{' '}
                      <span className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-emerald-900">
                        {refId}
                      </span>{' '}
                      in the transfer remarks/narration so our team can verify your payment faster.
                    </p>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setErrorMsg('')
                  setStep('confirm')
                }}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-800 px-6 py-3.5 text-sm font-bold text-cream-50 shadow-md transition-colors hover:bg-emerald-900"
              >
                <CheckCircle2 className="h-4 w-4" />
                I have paid {formatINR(totalAmount)}
              </button>
            </>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
              <div className="rounded-2xl border border-emerald-900/10 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-950">
                <p>
                  Submitting for <strong className="font-semibold">{draft.fullName}</strong> •{' '}
                  {draft.adultsCount} aged 10+
                  {draft.childrenCount > 0 ? `, ${draft.childrenCount} below 10` : ''} •{' '}
                  <strong>{formatINR(totalAmount)}</strong> • Ref:{' '}
                  <span className="font-mono font-bold">{refId}</span>
                </p>
              </div>

              <div>
                <label
                  htmlFor="payer-app-name"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Name shown in the payment app <span className="text-rose-600">*</span>
                </label>
                <input
                  id="payer-app-name"
                  type="text"
                  required
                  value={payerAppName}
                  onChange={(e) => {
                    setPayerAppName(e.target.value)
                    if (errorMsg) setErrorMsg('')
                  }}
                  placeholder="Account holder name on PhonePe / GPay / Bank"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-700 focus:ring-2 focus:ring-emerald-200"
                />
              </div>

              {/* Optional Payment Screenshot Upload (Local OCR only) */}
              <div className="space-y-2.5">
                {!screenshotPreviewUrl ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDraggingShot(true)
                    }}
                    onDragLeave={() => setDraggingShot(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setDraggingShot(false)
                      const file = e.dataTransfer.files?.[0]
                      if (file) void handleScreenshotFile(file)
                    }}
                    onClick={() => shotInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        shotInputRef.current?.click()
                      }
                    }}
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed px-4 py-3.5 transition-all ${
                      draggingShot
                        ? 'border-emerald-600 bg-emerald-50'
                        : 'border-emerald-900/20 bg-cream-50/70 hover:border-emerald-600 hover:bg-emerald-50/50'
                    }`}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                      <UploadCloud className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1 text-left">
                      <p className="text-xs font-semibold leading-snug text-emerald-950 sm:text-[13px]">
                        Upload payment screenshot to auto-fill UTR (PhonePe, GPay, Paytm)
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Optional • Scanned locally in your browser, never uploaded
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 rounded-2xl border border-emerald-900/12 bg-cream-50/80 p-3">
                    <img
                      src={screenshotPreviewUrl}
                      alt="Uploaded payment screenshot preview"
                      className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 bg-white object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        {screenshotName}
                      </p>
                      {ocrStatus === 'scanning' && (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Scanning screenshot for UTR...
                        </p>
                      )}
                      {ocrStatus === 'found' && (
                        <p className="mt-1 inline-flex items-start gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-800">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>UTR detected &amp; filled! Please double-check before submitting.</span>
                        </p>
                      )}
                      {ocrStatus === 'not_found' && (
                        <p className="mt-1 inline-flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-900">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                          <span>Couldn&apos;t read UTR automatically—please type the 12-digit UTR below.</span>
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleClearScreenshot}
                      className="shrink-0 rounded-full p-1.5 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-800"
                      aria-label="Remove uploaded screenshot"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <input
                  ref={shotInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) void handleScreenshotFile(file)
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="utr-number"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  12-digit UTR number <span className="text-rose-600">*</span>
                </label>
                <input
                  id="utr-number"
                  type="text"
                  inputMode="numeric"
                  maxLength={12}
                  required
                  value={utrNumber}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 12)
                    setUtrNumber(digits)
                    if (errorMsg) setErrorMsg('')
                  }}
                  placeholder="e.g. 601234567890"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-mono text-base font-semibold tracking-widest text-slate-900 outline-none transition-colors placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal focus:border-emerald-700 focus:ring-2 focus:ring-emerald-200"
                />
                <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                  <span>Found as &ldquo;UPI Ref. No.&rdquo; or &ldquo;UTR&rdquo; in payment details</span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      utrNumber.length === 12 ? 'text-emerald-700' : 'text-slate-400'
                    }`}
                  >
                    {utrNumber.length}/12
                  </span>
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium leading-relaxed text-rose-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <p>{errorMsg}</p>
                </div>
              )}

              <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('')
                    setStep('pay')
                  }}
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-emerald-900/15 bg-white px-5 py-3 text-sm font-semibold text-emerald-900 transition-colors hover:bg-cream-100 disabled:opacity-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to QR
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-800 px-6 py-3 text-sm font-bold text-cream-50 shadow-md transition-colors hover:bg-emerald-900 disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Registration'
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
