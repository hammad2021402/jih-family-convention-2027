import html2canvas from 'html2canvas'
import type { RegistrationStatus } from './types'

export function normalizeTicketStatus(
  status: RegistrationStatus | string | null | undefined,
): 'VERIFIED' | 'MISMATCH' | 'PENDING' {
  const value = String(status ?? '').trim().toUpperCase()
  if (value === 'VERIFIED') return 'VERIFIED'
  if (value === 'MISMATCH') return 'MISMATCH'
  return 'PENDING'
}

export function getTicketStatusMeta(
  status: RegistrationStatus | string | null | undefined,
): {
  normalized: 'VERIFIED' | 'MISMATCH' | 'PENDING'
  label: string
  bgHex: string
  textHex: string
  borderHex: string
} {
  const normalized = normalizeTicketStatus(status)
  if (normalized === 'VERIFIED') {
    return {
      normalized,
      label: 'Verified',
      bgHex: '#d1fae5',
      textHex: '#065f46',
      borderHex: '#6ee7b7',
    }
  }
  if (normalized === 'MISMATCH') {
    return {
      normalized,
      label: 'Amount Mismatch',
      bgHex: '#ffe4e6',
      textHex: '#9f1239',
      borderHex: '#fda4af',
    }
  }
  return {
    normalized,
    label: 'Pending Verification — Not valid for entry until verified',
    bgHex: '#fef3c7',
    textHex: '#92400e',
    borderHex: '#fcd34d',
  }
}

export async function downloadTicketPass(element: HTMLElement, refId: string): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: '#fcfaf5',
    useCORS: true,
    logging: false,
  })
  const link = document.createElement('a')
  link.download = `FC2027-Pass-${refId}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}
