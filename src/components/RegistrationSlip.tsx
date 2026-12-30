import html2canvas from 'html2canvas'
import { CheckCircle2, Download, Loader2, MessageCircle, Plus, Users } from 'lucide-react'
import { useRef, useState } from 'react'
import {
  EVENT_DATE_LABEL,
  EVENT_TITLE,
  ORG_NAME,
  VENUE_NAME,
  WHATSAPP_GROUP_URL,
} from '../lib/constants'
import type { Registration } from '../lib/types'
import { buildSlipWhatsAppUrl, formatINR } from '../lib/utils'

interface RegistrationSlipProps {
  registration: Registration
  onRegisterAnother: () => void
}

export function RegistrationSlip({
  registration,
  onRegisterAnother,
}: RegistrationSlipProps) {
  const slipRef = useRef<HTMLDivElement | null>(null)
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')

  const totalAttendees = registration.adults_count + registration.children_count

  const handleDownloadPass = async () => {
    if (!slipRef.current) return
    setDownloading(true)
    setDownloadError('')
    try {
      const canvas = await html2canvas(slipRef.current, {
        scale: 2,
        backgroundColor: '#fcfaf5',
        useCORS: true,
        logging: false,
      })
      const link = document.createElement('a')
      link.download = `FC2027-Pass-${registration.ref_id}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? `Could not generate pass image: ${err.message}`
          : 'Could not generate pass image.',
      )
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-950">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
        <div>
          <p className="font-semibold">JazakAllah Khair! Your registration is submitted.</p>
          <p className="mt-0.5 text-xs text-emerald-800/90">
            Save your pass below and share it on WhatsApp. Our team will verify your UTR shortly.
          </p>
        </div>
      </div>

      {/* Captured Pass Card — uses explicit hex inline styles so html2canvas never hits Tailwind v4 oklch() */}
      <div
        ref={slipRef}
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid #d1d5db',
          borderRadius: '24px',
          overflow: 'hidden',
          boxShadow: '0 8px 28px rgba(6, 64, 49, 0.08)',
          color: '#0f172a',
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        }}
      >
        <div
          style={{
            backgroundColor: '#064031',
            padding: '24px 24px 20px',
            color: '#fcfaf5',
            borderBottom: '3px solid #c4962c',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <p
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: '#d8b24f',
                  margin: 0,
                }}
              >
                {ORG_NAME}
              </p>
              <h3
                style={{
                  fontSize: '24px',
                  fontWeight: 700,
                  fontFamily: '"Playfair Display", Georgia, serif',
                  margin: '4px 0 0',
                  color: '#fcfaf5',
                }}
              >
                {EVENT_TITLE}
              </h3>
            </div>

            <span
              style={{
                display: 'inline-block',
                backgroundColor: '#fef3c7',
                color: '#92400e',
                border: '1px solid #fcd34d',
                borderRadius: '9999px',
                padding: '5px 12px',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.03em',
                whiteSpace: 'nowrap',
              }}
            >
              Pending Verification
            </span>
          </div>

          <p style={{ fontSize: '12px', color: '#d1fae5', margin: '10px 0 0' }}>
            {EVENT_DATE_LABEL} • {VENUE_NAME}
          </p>
        </div>

        <div style={{ padding: '24px', backgroundColor: '#fcfaf5' }}>
          {/* Ref ID Strip */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#edf9f5',
              border: '1px dashed #158a6c',
              borderRadius: '14px',
              padding: '12px 16px',
              marginBottom: '20px',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#0f6f56',
              }}
            >
              Entry Reference ID
            </span>
            <span
              style={{
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: '22px',
                fontWeight: 800,
                color: '#042b21',
                letterSpacing: '0.08em',
              }}
            >
              {registration.ref_id}
            </span>
          </div>

          {/* Details Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '16px',
              fontSize: '14px',
            }}
          >
            <div>
              <p style={{ margin: 0, fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
                Name
              </p>
              <p style={{ margin: '3px 0 0', fontWeight: 700, color: '#0f172a' }}>
                {registration.full_name}
              </p>
            </div>

            <div>
              <p style={{ margin: 0, fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
                WhatsApp
              </p>
              <p style={{ margin: '3px 0 0', fontWeight: 600, color: '#0f172a' }}>
                +91 {registration.whatsapp}
              </p>
            </div>

            <div>
              <p style={{ margin: 0, fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
                Attendees
              </p>
              <p style={{ margin: '3px 0 0', fontWeight: 700, color: '#0f172a' }}>
                {totalAttendees} Total ({registration.adults_count} aged 10+,{' '}
                {registration.children_count} below 10)
              </p>
            </div>

            <div>
              <p style={{ margin: 0, fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
                Transport Pick-up
              </p>
              <p style={{ margin: '3px 0 0', fontWeight: 700, color: '#0f172a' }}>
                {registration.transport}
              </p>
            </div>

            <div>
              <p style={{ margin: 0, fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
                Amount Paid
              </p>
              <p style={{ margin: '3px 0 0', fontSize: '18px', fontWeight: 800, color: '#064031' }}>
                {formatINR(registration.amount)}
              </p>
            </div>

            <div>
              <p style={{ margin: 0, fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
                UTR Number
              </p>
              <p
                style={{
                  margin: '3px 0 0',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                  fontWeight: 700,
                  color: '#0f172a',
                  letterSpacing: '0.04em',
                }}
              >
                {registration.utr_number}
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: '18px',
              paddingTop: '14px',
              borderTop: '1px solid #e2e8f0',
              fontSize: '12px',
              color: '#475569',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <span>Payer App Name: {registration.payer_app_name}</span>
            <span>Please show this slip at the gate</span>
          </div>
        </div>
      </div>

      {downloadError && (
        <p className="text-center text-xs font-medium text-rose-600">{downloadError}</p>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => void handleDownloadPass()}
          disabled={downloading}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-800 px-5 py-3 text-sm font-semibold text-cream-50 shadow-sm transition-colors hover:bg-emerald-900 disabled:opacity-70"
        >
          {downloading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Download Pass Image
        </button>

        <a
          href={buildSlipWhatsAppUrl(registration)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1f8a4c] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#19733f]"
        >
          <MessageCircle className="h-4 w-4" />
          Save my slip on WhatsApp
        </a>

        <a
          href={WHATSAPP_GROUP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-900/20 bg-white px-5 py-3 text-sm font-semibold text-emerald-950 shadow-sm transition-colors hover:bg-emerald-50"
        >
          <Users className="h-4 w-4 text-emerald-700" />
          Join the WhatsApp Group
        </a>
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={onRegisterAnother}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 underline-offset-4 hover:underline"
        >
          <Plus className="h-4 w-4" />
          Register another family
        </button>
      </div>
    </div>
  )
}
