import { PAYMENT_CONFIG } from './constants'
import type { Registration } from './types'

export function generateRefId(): string {
  const digits = Math.floor(100000 + Math.random() * 900000)
  return `FC${digits}`
}

export function buildUpiLink(amount: number, refId: string): string {
  const pa = encodeURIComponent(PAYMENT_CONFIG.upiId)
  const pn = encodeURIComponent(PAYMENT_CONFIG.recipientName)
  const am = encodeURIComponent(String(amount))
  const tn = encodeURIComponent(refId)
  return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=INR&tn=${tn}`
}

export function formatINR(amount: number | string | null | undefined): string {
  const num = Number(amount)
  return `₹${(Number.isFinite(num) ? num : 0).toLocaleString('en-IN')}`
}

export function formatDateTime(iso: string | null): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function isValidIndianMobile(value: string): boolean {
  return /^\d{10}$/.test(value.trim())
}

export function isValidUtr(value: string): boolean {
  return /^\d{12}$/.test(value.trim())
}

export function buildSlipWhatsAppUrl(reg: Pick<
  Registration,
  'ref_id' | 'full_name' | 'adults_count' | 'children_count' | 'transport' | 'amount' | 'utr_number' | 'payer_app_name'
>): string {
  const totalAttendees = reg.adults_count + reg.children_count
  const lines = [
    '*JIH Khammam North — Family Convention 2027*',
    'Registration Slip (Pending Verification)',
    '',
    `Ref ID: ${reg.ref_id}`,
    `Name: ${reg.full_name}`,
    `Attendees: ${totalAttendees} (10+ yrs: ${reg.adults_count}, Below 10: ${reg.children_count})`,
    `Transport: ${reg.transport}`,
    `Amount Paid: ₹${reg.amount}`,
    `Paid By (App Name): ${reg.payer_app_name}`,
    `UTR Number: ${reg.utr_number}`,
    '',
    'Venue: Velugumatla Urban Park, Khammam',
    'Date: Sunday, 3 January 2027, 9:00 AM',
  ]
  const text = encodeURIComponent(lines.join('\n'))
  return `https://wa.me/${PAYMENT_CONFIG.phoneDigits}?text=${text}`
}

export function parseCsvAmount(raw: string | undefined | null): number {
  if (!raw) return 0
  // Remove currency symbols, commas, CR/DR suffixes, and whitespace
  const cleaned = String(raw)
    .replace(/[₹$,]/g, '')
    .replace(/\b(cr|dr|inr)\b/gi, '')
    .trim()
  const match = cleaned.match(/-?\d+(?:\.\d+)?/)
  if (!match) return 0
  const num = Number.parseFloat(match[0])
  return Number.isFinite(num) ? num : 0
}

export function csvEscape(value: string | number | null | undefined): string {
  const str = String(value ?? '')
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}
