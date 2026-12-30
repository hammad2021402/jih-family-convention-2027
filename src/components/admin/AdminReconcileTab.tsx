import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  Loader2,
  Lock,
  Play,
  UploadCloud,
  X,
} from 'lucide-react'
import Papa from 'papaparse'
import * as pdfjsLib from 'pdfjs-dist'
import type { TextItem } from 'pdfjs-dist/types/src/display/api'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import type { Registration, RegistrationStatus } from '../../lib/types'
import { formatINR, parseCsvAmount } from '../../lib/utils'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

interface AdminReconcileTabProps {
  onReconciled: () => Promise<void>
  onUpdateStatus: (id: string, status: RegistrationStatus) => Promise<void>
}

type CsvRow = Record<string, string>
type SourceType = 'csv' | 'pdf'

interface MismatchEntry {
  reg: Registration
  foundAmount: number
  matchedBy: 'UTR' | 'Ref ID'
  description: string
}

interface MatchedEntry {
  reg: Registration
  foundAmount: number
  matchedBy: 'UTR' | 'Ref ID'
}

interface ReconcileReport {
  sourceType: SourceType
  checkedRowsCount: number
  checkedPendingCount: number
  matched: MatchedEntry[]
  mismatched: MismatchEntry[]
  stillPending: Registration[]
  updateErrors: string[]
}

interface ExtractedPdfData {
  lines: string[]
  pageCount: number
}

interface AmountCandidate {
  value: number
  hasCreditMarker: boolean
}

const DESC_CANDIDATES = [
  'narration',
  'description',
  'particulars',
  'transaction remarks',
  'remarks',
  'utr',
  'ref',
  'reference',
  'chq',
  'details',
]

const CREDIT_CANDIDATES = [
  'credit',
  'deposit',
  'cr amount',
  'deposit amt',
  'credit amount',
  'amount',
]

function detectColumn(headers: string[], candidates: string[]): string {
  const lower = headers.map((h) => ({ raw: h, norm: h.toLowerCase().trim() }))
  for (const cand of candidates) {
    const exact = lower.find((h) => h.norm === cand)
    if (exact) return exact.raw
  }
  for (const cand of candidates) {
    const partial = lower.find((h) => h.norm.includes(cand))
    if (partial) return partial.raw
  }
  return headers[0] ?? ''
}

function isTextItem(item: unknown): item is TextItem {
  return typeof item === 'object' && item !== null && 'str' in item && 'transform' in item
}

/**
 * Extracts text lines from every page of a PDF, grouping items that share
 * the same horizontal baseline (y-coordinate) so each transaction stays on one row.
 */
async function extractTextLinesFromPdf(
  pdfBytes: Uint8Array,
  password?: string,
): Promise<ExtractedPdfData> {
  // Pass a copy because pdf.js transfers TypedArray ownership to the worker.
  const loadingTask = pdfjsLib.getDocument({
    data: pdfBytes.slice(),
    ...(password !== undefined ? { password } : {}),
  })

  try {
    const pdfDoc = await loadingTask.promise
    const allLines: string[] = []
    const yTolerance = 3

    for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
      const page = await pdfDoc.getPage(pageNum)
      const textContent = await page.getTextContent()

      const rows: Array<{ y: number; items: Array<{ x: number; str: string }> }> = []

      for (const rawItem of textContent.items) {
        if (!isTextItem(rawItem)) continue
        const str = rawItem.str
        if (!str || str.trim().length === 0) continue

        const x = Number(rawItem.transform[4] ?? 0)
        const y = Number(rawItem.transform[5] ?? 0)

        let row = rows.find((r) => Math.abs(r.y - y) <= yTolerance)
        if (!row) {
          row = { y, items: [] }
          rows.push(row)
        }
        row.items.push({ x, str })
      }

      // PDF coordinate origin is bottom-left: sort lines top-to-bottom, items left-to-right.
      rows.sort((a, b) => b.y - a.y)

      for (const row of rows) {
        row.items.sort((a, b) => a.x - b.x)
        const lineText = row.items
          .map((item) => item.str.trim())
          .filter(Boolean)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim()

        if (lineText) {
          allLines.push(lineText)
        }
      }
    }

    return { lines: allLines, pageCount: pdfDoc.numPages }
  } finally {
    await loadingTask.destroy()
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function hasCreditKeyword(line: string): boolean {
  return /\bcredit\b/i.test(line)
}

function isDebitOnlyLine(line: string): boolean {
  return /\bdebit\b/i.test(line) && !hasCreditKeyword(line)
}

function sanitizeLineForAmountParsing(line: string, tokensToStrip: string[]): string {
  let cleaned = line

  // Strip matched identifiers (UTR, Ref ID) first so their digits aren't read as amounts
  for (const token of tokensToStrip) {
    if (token) {
      cleaned = cleaned.replace(new RegExp(escapeRegExp(token), 'gi'), ' ')
    }
  }

  // Strip dates (numeric & named-month like "Dec 30, 2026" / "30 Dec 2026") and times (e.g., "03:36 PM")
  cleaned = cleaned
    .replace(/\b\d{1,4}[/-]\d{1,2}[/-]\d{1,4}\b/g, ' ')
    .replace(
      /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{2,4}\b/gi,
      ' ',
    )
    .replace(
      /\b\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*,?\s+\d{2,4}\b/gi,
      ' ',
    )
    .replace(/\b\d{1,2}:\d{2}(?::\d{2})?(?:\s*(?:AM|PM))?\b/gi, ' ')
    // Strip long unbroken digit sequences (account numbers, phone numbers, cheque/UTR numbers)
    .replace(/\b\d{9,}\b/g, ' ')

  return cleaned
}

function extractAmountCandidates(line: string, tokensToStrip: string[]): AmountCandidate[] {
  const cleaned = sanitizeLineForAmountParsing(line, tokensToStrip)
  const candidates: AmountCandidate[] = []
  const lineHasCredit = hasCreditKeyword(line)

  // Primary:
  // 1) Decimal amounts (e.g., 1,200.00, 1,00,000.00, 100.00), optionally prefixed by CREDIT / + / currency
  // 2) Currency-prefixed integers (e.g., CREDIT ₹100, ₹ 1,200, Rs. 100, INR 500)
  // 3) CREDIT followed directly by an integer (e.g., CREDIT 100)
  const primaryRegex =
    /(?<c1>\bCREDIT\b\s*)?(?<p1>\+\s*)?(?:(?:₹|INR|Rs\.?)\s*)?(?<n1>\d{1,3}(?:,\d{2,3})*\.\d{1,2}|\d+\.\d{1,2})(?:\s*(?<s1>Cr|Dr)\b)?|(?<c2>\bCREDIT\b\s*)?(?<p2>\+\s*)?(?:₹|INR|Rs\.?)\s*(?<n2>\d{1,3}(?:,\d{2,3})*|\d+)(?:\s*(?<s2>Cr|Dr)\b)?|\b(?<c3>CREDIT)\b\s*(?<p3>\+\s*)?(?<n3>\d{1,3}(?:,\d{2,3})*|\d+)/gi

  let match: RegExpExecArray | null
  while ((match = primaryRegex.exec(cleaned)) !== null) {
    const groups = match.groups ?? {}
    const rawNum = (groups.n1 ?? groups.n2 ?? groups.n3 ?? '').replace(/,/g, '')
    const suffix = (groups.s1 ?? groups.s2 ?? '').toUpperCase()
    const hasCreditPrefix = Boolean(groups.c1 ?? groups.c2 ?? groups.c3)
    const hasPlus = Boolean(groups.p1 ?? groups.p2 ?? groups.p3)

    // Skip explicit debit-suffixed amounts (e.g., "100.00 Dr") unless line is explicitly CREDIT
    if (suffix === 'DR' && !lineHasCredit) continue

    const value = Number.parseFloat(rawNum)
    if (!Number.isFinite(value) || value <= 0) continue

    candidates.push({
      value,
      hasCreditMarker: hasCreditPrefix || hasPlus || suffix === 'CR' || lineHasCredit,
    })
  }

  if (candidates.length > 0) return candidates

  // Fallback: comma-grouped or standalone reasonable integers when no decimals/currency symbol exist
  const fallbackRegex =
    /(\+\s*)?(?<![A-Za-z0-9/-])(\d{1,3}(?:,\d{2,3})+|\d{2,7})(?![A-Za-z0-9/:-])(?:\s*(Cr|CR|Dr|DR)\b)?/g
  while ((match = fallbackRegex.exec(cleaned)) !== null) {
    const plus = match[1] ?? ''
    const rawNum = match[2].replace(/,/g, '')
    const suffix = (match[3] ?? '').toUpperCase()
    if (suffix === 'DR' && !lineHasCredit) continue

    const value = Number.parseFloat(rawNum)
    if (!Number.isFinite(value) || value <= 0) continue

    candidates.push({
      value,
      hasCreditMarker: Boolean(plus) || suffix === 'CR' || lineHasCredit,
    })
  }

  return candidates
}

function selectCreditAmount(candidates: AmountCandidate[], expectedAmount: number): number {
  if (candidates.length === 0) return 0
  if (candidates.length === 1) return candidates[0].value

  // When a bank statement includes a trailing running balance column, exclude the last value
  // unless an earlier entry isn't available.
  const withoutTrailingBalance = candidates.slice(0, -1)
  const crTagged = withoutTrailingBalance.filter((c) => c.hasCreditMarker)
  const pool = crTagged.length > 0 ? crTagged : withoutTrailingBalance

  // If multiple transaction amounts remain (e.g., Debit + Credit on the same line),
  // prefer an exact match to the expected registration amount.
  const exact = pool.find((c) => Math.abs(c.value - expectedAmount) < 0.01)
  if (exact) return exact.value

  return pool[0].value
}

function isBoundaryLine(line: string): { isUtr: boolean; isTxnId: boolean } {
  return {
    isUtr: /\butr\s*(?:no\.?|number)?\b/i.test(line),
    isTxnId: /\btransaction\s*id\b/i.test(line),
  }
}

function extractCreditAmountNearLine(
  lines: string[],
  matchedIndex: number,
  expectedAmount: number,
  tokensToStrip: string[],
): number {
  const matchedLine = lines[matchedIndex] ?? ''
  if (isDebitOnlyLine(matchedLine)) return 0

  const sameLineCandidates = extractAmountCandidates(matchedLine, tokensToStrip)
  if (sameLineCandidates.length > 0) {
    return selectCreditAmount(sameLineCandidates, expectedAmount)
  }

  // Multi-line statement window (e.g. PhonePe PDFs):
  //   i-2: "Dec 30, 2026 Received from My Number CREDIT ₹100"
  //   i-1: "03:36 PM Transaction ID T2612301536060101312355"
  //   i:   "UTR No. 419885799383"
  //   i+1: "Credited to XXXXXX6581"
  // Allow crossing THIS transaction's own Transaction ID line once when walking upward,
  // but stop immediately at another UTR No. or a second Transaction ID line so we never
  // borrow an amount from a previous transaction.
  let seenTransactionId = isBoundaryLine(matchedLine).isTxnId
  let fallbackCandidates: AmountCandidate[] | null = null

  for (let offset = 1; offset <= 3; offset++) {
    const idx = matchedIndex - offset
    if (idx < 0) break

    const line = lines[idx]
    const boundary = isBoundaryLine(line)

    if (boundary.isUtr) break
    if (boundary.isTxnId) {
      if (seenTransactionId) break
      seenTransactionId = true
    }

    if (isDebitOnlyLine(line)) break

    const candidates = extractAmountCandidates(line, tokensToStrip)
    if (candidates.length > 0) {
      if (hasCreditKeyword(line)) {
        return selectCreditAmount(candidates, expectedAmount)
      }
      if (!fallbackCandidates) {
        fallbackCandidates = candidates
      }
    }
  }

  // Check i+1 only if it doesn't belong to a debit or another transaction header/identifier.
  const nextIdx = matchedIndex + 1
  if (nextIdx < lines.length) {
    const nextLine = lines[nextIdx]
    const nextBoundary = isBoundaryLine(nextLine)
    if (!nextBoundary.isUtr && !nextBoundary.isTxnId && !isDebitOnlyLine(nextLine)) {
      const nextCandidates = extractAmountCandidates(nextLine, tokensToStrip)
      if (nextCandidates.length > 0) {
        if (hasCreditKeyword(nextLine)) {
          return selectCreditAmount(nextCandidates, expectedAmount)
        }
        if (!fallbackCandidates) {
          fallbackCandidates = nextCandidates
        }
      }
    }
  }

  return fallbackCandidates ? selectCreditAmount(fallbackCandidates, expectedAmount) : 0
}

function isPasswordError(err: unknown): { isPassword: boolean; incorrect: boolean } {
  if (typeof err !== 'object' || err === null) {
    return { isPassword: false, incorrect: false }
  }
  const maybeErr = err as { name?: string; code?: number }
  if (maybeErr.name === 'PasswordException') {
    return {
      isPassword: true,
      incorrect: maybeErr.code === pdfjsLib.PasswordResponses.INCORRECT_PASSWORD,
    }
  }
  return { isPassword: false, incorrect: false }
}

export function AdminReconcileTab({ onReconciled, onUpdateStatus }: AdminReconcileTabProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [dragging, setDragging] = useState(false)
  const [fileName, setFileName] = useState('')
  const [fileType, setFileType] = useState<SourceType | null>(null)
  const [headers, setHeaders] = useState<string[]>([])
  const [csvRows, setCsvRows] = useState<CsvRow[]>([])
  const [descCol, setDescCol] = useState('')
  const [creditCol, setCreditCol] = useState('')
  const [scanFullRow, setScanFullRow] = useState(true)
  const [pdfLines, setPdfLines] = useState<string[]>([])
  const [pdfPageCount, setPdfPageCount] = useState(0)
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null)
  const [pdfPasswordRequired, setPdfPasswordRequired] = useState(false)
  const [pdfPassword, setPdfPassword] = useState('')
  const [showPdfPassword, setShowPdfPassword] = useState(false)
  const [pdfPasswordError, setPdfPasswordError] = useState('')
  const [pdfParsing, setPdfParsing] = useState(false)
  const [parseError, setParseError] = useState('')
  const [running, setRunning] = useState(false)
  const [report, setReport] = useState<ReconcileReport | null>(null)
  const [flaggingId, setFlaggingId] = useState<string | null>(null)

  const resetParsedState = () => {
    setFileName('')
    setFileType(null)
    setHeaders([])
    setCsvRows([])
    setDescCol('')
    setCreditCol('')
    setPdfLines([])
    setPdfPageCount(0)
    setPdfBytes(null)
    setPdfPasswordRequired(false)
    setPdfPassword('')
    setShowPdfPassword(false)
    setPdfPasswordError('')
    setParseError('')
    setReport(null)
  }

  const parsePdfBytes = async (bytes: Uint8Array, name: string, password?: string) => {
    setPdfParsing(true)
    setParseError('')
    setPdfPasswordError('')

    try {
      const { lines, pageCount } = await extractTextLinesFromPdf(bytes, password)
      if (lines.length === 0) {
        setPdfPasswordRequired(false)
        setPdfPassword('')
        setPdfBytes(null)
        setFileName('')
        setFileType(null)
        setParseError(
          'No selectable text was found in this PDF. Scanned image-only bank statements require a digital PDF or CSV export.',
        )
        return
      }

      setFileName(name)
      setFileType('pdf')
      setPdfLines(lines)
      setPdfPageCount(pageCount)
      setPdfPasswordRequired(false)
      setPdfPassword('')
      setPdfPasswordError('')
      setPdfBytes(null)
    } catch (err) {
      const pwInfo = isPasswordError(err)
      if (pwInfo.isPassword) {
        setFileName(name)
        setFileType('pdf')
        setPdfBytes(bytes)
        setPdfLines([])
        setPdfPageCount(0)
        setPdfPasswordRequired(true)
        setPdfPasswordError(
          pwInfo.incorrect ? 'Incorrect PDF password. Please try again.' : '',
        )
        return
      }

      setPdfPasswordRequired(false)
      setPdfPassword('')
      setPdfBytes(null)
      setFileName('')
      setFileType(null)
      setParseError(
        `Failed to parse PDF: ${err instanceof Error ? err.message : 'Invalid or unreadable PDF file.'}`,
      )
    } finally {
      setPdfParsing(false)
    }
  }

  const processFile = (file: File) => {
    resetParsedState()

    const lowerName = file.name.toLowerCase()
    const isCsv = lowerName.endsWith('.csv') || file.type === 'text/csv'
    const isPdf = lowerName.endsWith('.pdf') || file.type === 'application/pdf'

    if (!isCsv && !isPdf) {
      setParseError('Please upload a valid .csv or .pdf bank statement file.')
      return
    }

    if (isPdf) {
      setPdfParsing(true)
      file
        .arrayBuffer()
        .then((buffer) => parsePdfBytes(new Uint8Array(buffer), file.name))
        .catch((err: unknown) => {
          setPdfParsing(false)
          setParseError(
            `Could not read PDF file: ${err instanceof Error ? err.message : 'Unknown error.'}`,
          )
        })
      return
    }

    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (h) => h.trim(),
      complete: (results) => {
        const cols = (results.meta.fields ?? []).filter((f) => f && f.trim().length > 0)
        if (cols.length === 0 || results.data.length === 0) {
          setParseError(
            'Could not detect columns or transaction rows in this CSV. Remove extra header banners above the table row and try again.',
          )
          return
        }

        setFileName(file.name)
        setFileType('csv')
        setHeaders(cols)
        setCsvRows(results.data)
        setDescCol(detectColumn(cols, DESC_CANDIDATES))
        setCreditCol(detectColumn(cols, CREDIT_CANDIDATES))
      },
      error: (err) => {
        setParseError(`Failed to parse CSV: ${err.message}`)
      },
    })
  }

  const handleUnlockPdf = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pdfBytes || !fileName) return
    if (!pdfPassword) {
      setPdfPasswordError('Please enter the PDF password.')
      return
    }
    await parsePdfBytes(pdfBytes, fileName, pdfPassword)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
  }

  const handleClearFile = () => {
    resetParsedState()
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleRunAutoMatch = async () => {
    if (!supabase) {
      setParseError('Supabase client is not configured.')
      return
    }

    if (fileType === 'csv' && (!descCol || !creditCol)) {
      setParseError('Please map both the Description/Narration/UTR and Credit/Deposit columns.')
      return
    }

    if (fileType === 'pdf' && pdfLines.length === 0) {
      setParseError('No extracted PDF lines available to reconcile.')
      return
    }

    if (!fileType) {
      setParseError('Please upload a bank statement file first.')
      return
    }

    setRunning(true)
    setParseError('')
    setReport(null)

    try {
      // 1. Fetch all PENDING rows fresh from Supabase
      const { data, error } = await supabase
        .from('registrations')
        .select('*')
        .eq('status', 'PENDING')
        .order('created_at', { ascending: true })

      if (error) {
        setParseError(`Could not fetch pending registrations: ${error.message}`)
        return
      }

      const pendingRows = (data ?? []) as Registration[]
      const matched: MatchedEntry[] = []
      const mismatched: MismatchEntry[] = []
      const stillPending: Registration[] = []
      const updateErrors: string[] = []
      const verifiedAtIso = new Date().toISOString()

      if (fileType === 'csv') {
        // 2a. Pre-index CSV rows for clean matching
        const indexedCsv = csvRows.map((row) => {
          const primaryText = String(row[descCol] ?? '')
          const searchable = scanFullRow
            ? `${primaryText} ${Object.values(row).join(' ')}`.toUpperCase()
            : primaryText.toUpperCase()
          const creditAmount = parseCsvAmount(row[creditCol])
          return {
            primaryText,
            searchable,
            creditAmount,
          }
        })

        for (const reg of pendingRows) {
          const utr = reg.utr_number.trim().toUpperCase()
          const refId = reg.ref_id.trim().toUpperCase()

          // Prefer matching by 12-digit UTR, fallback to ref_id
          let hit = indexedCsv.find((r) => utr.length === 12 && r.searchable.includes(utr))
          let matchedBy: 'UTR' | 'Ref ID' = 'UTR'

          if (!hit && refId) {
            hit = indexedCsv.find((r) => r.searchable.includes(refId))
            matchedBy = 'Ref ID'
          }

          if (!hit) {
            stillPending.push(reg)
            continue
          }

          if (hit.creditAmount >= reg.amount) {
            const { error: updateErr } = await supabase
              .from('registrations')
              .update({ status: 'VERIFIED', verified_at: verifiedAtIso })
              .eq('id', reg.id)

            if (updateErr) {
              updateErrors.push(`${reg.ref_id}: ${updateErr.message}`)
              stillPending.push(reg)
            } else {
              matched.push({ reg, foundAmount: hit.creditAmount, matchedBy })
            }
          } else {
            mismatched.push({
              reg,
              foundAmount: hit.creditAmount,
              matchedBy,
              description: hit.primaryText,
            })
          }
        }
      } else {
        // 2b. Match against extracted PDF transaction lines
        const upperPdfLines = pdfLines.map((line) => line.toUpperCase())

        for (const reg of pendingRows) {
          const utr = reg.utr_number.trim().toUpperCase()
          const refId = reg.ref_id.trim().toUpperCase()

          let hitIndex =
            utr.length === 12 ? upperPdfLines.findIndex((line) => line.includes(utr)) : -1
          let matchedBy: 'UTR' | 'Ref ID' = 'UTR'

          if (hitIndex === -1 && refId) {
            hitIndex = upperPdfLines.findIndex((line) => line.includes(refId))
            matchedBy = 'Ref ID'
          }

          if (hitIndex === -1) {
            stillPending.push(reg)
            continue
          }

          const creditAmount = extractCreditAmountNearLine(
            pdfLines,
            hitIndex,
            reg.amount,
            [reg.utr_number.trim(), reg.ref_id.trim()],
          )

          if (creditAmount >= reg.amount) {
            const { error: updateErr } = await supabase
              .from('registrations')
              .update({ status: 'VERIFIED', verified_at: verifiedAtIso })
              .eq('id', reg.id)

            if (updateErr) {
              updateErrors.push(`${reg.ref_id}: ${updateErr.message}`)
              stillPending.push(reg)
            } else {
              matched.push({ reg, foundAmount: creditAmount, matchedBy })
            }
          } else {
            mismatched.push({
              reg,
              foundAmount: creditAmount,
              matchedBy,
              description: pdfLines[hitIndex],
            })
          }
        }
      }

      setReport({
        sourceType: fileType,
        checkedRowsCount: fileType === 'csv' ? csvRows.length : pdfLines.length,
        checkedPendingCount: pendingRows.length,
        matched,
        mismatched,
        stillPending,
        updateErrors,
      })

      await onReconciled()
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Unexpected error during reconciliation.')
    } finally {
      setRunning(false)
    }
  }

  const handleFlagMismatch = async (id: string) => {
    setFlaggingId(id)
    try {
      await onUpdateStatus(id, 'MISMATCH')
    } finally {
      setFlaggingId(null)
    }
  }

  const sourceLabel = report?.sourceType === 'pdf' ? 'PDF' : 'CSV'

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5">
          <h2 className="font-serif text-xl font-bold text-emerald-950">
            Auto-Verify Payments (Bank Statement CSV / PDF)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Upload your bank statement CSV or PDF export. Each{' '}
            <code className="rounded bg-amber-50 px-1.5 py-0.5 text-xs font-semibold text-amber-800">
              PENDING
            </code>{' '}
            registration is matched by its 12-digit UTR (or Ref ID) and verified automatically when the credit amount is greater than or equal to the expected fee.
          </p>
        </div>

        {/* Upload Dropzone / PDF Password Prompt / Loaded File */}
        {pdfParsing && !fileName ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/40 px-6 py-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-800" />
            <p className="mt-3 text-sm font-semibold text-emerald-950">
              Extracting text from PDF statement...
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Reading transaction rows across all pages
            </p>
          </div>
        ) : !fileName ? (
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                fileInputRef.current?.click()
              }
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-all ${
              dragging
                ? 'border-emerald-600 bg-emerald-50'
                : 'border-emerald-900/20 bg-cream-50 hover:border-emerald-600 hover:bg-emerald-50/40'
            }`}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
              <UploadCloud className="h-6 w-6" />
            </span>
            <p className="mt-3 text-sm font-semibold text-emerald-950">
              Drag and drop your bank statement CSV or PDF here
            </p>
            <p className="mt-1 text-xs text-slate-500">
              or click to browse from your device (.csv, .pdf)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.pdf,text/csv,application/pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) processFile(file)
              }}
            />
          </div>
        ) : fileType === 'pdf' && pdfPasswordRequired ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3">
              <div className="flex items-center gap-3 overflow-hidden">
                <Lock className="h-5 w-5 shrink-0 text-amber-700" />
                <div className="truncate">
                  <p className="truncate text-sm font-semibold text-amber-950">{fileName}</p>
                  <p className="text-xs text-amber-800/80">
                    Password-protected PDF — enter the password to unlock and parse
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClearFile}
                className="rounded-full p-1.5 text-amber-900 transition-colors hover:bg-amber-100"
                aria-label="Remove uploaded PDF"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleUnlockPdf(e)}
              className="rounded-2xl border border-slate-200 bg-cream-50/70 p-4 sm:p-5"
            >
              <label
                htmlFor="pdf-password-input"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                PDF Password
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <input
                    id="pdf-password-input"
                    type={showPdfPassword ? 'text' : 'password'}
                    value={pdfPassword}
                    onChange={(e) => {
                      setPdfPassword(e.target.value)
                      if (pdfPasswordError) setPdfPasswordError('')
                    }}
                    placeholder="Enter bank statement PDF password"
                    autoFocus
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPdfPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:text-slate-800"
                    aria-label={showPdfPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPdfPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={pdfParsing}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-800 px-6 py-2.5 text-sm font-bold text-cream-50 shadow-sm transition-colors hover:bg-emerald-900 disabled:opacity-70"
                >
                  {pdfParsing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Unlocking...
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      Unlock &amp; Extract
                    </>
                  )}
                </button>
              </div>
              {pdfPasswordError && (
                <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {pdfPasswordError}
                </p>
              )}
              <p className="mt-2 text-xs text-slate-500">
                Decrypted locally in your browser. The password is never stored or sent to any server.
              </p>
            </form>
          </div>
        ) : fileType === 'pdf' ? (
          <div className="space-y-5">
            {/* Uploaded PDF Badge */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
              <div className="flex items-center gap-3 overflow-hidden">
                <FileText className="h-5 w-5 shrink-0 text-emerald-800" />
                <div className="truncate">
                  <p className="truncate text-sm font-semibold text-emerald-950">{fileName}</p>
                  <p className="text-xs text-emerald-800/80">
                    {pdfPageCount} {pdfPageCount === 1 ? 'page' : 'pages'} • {pdfLines.length}{' '}
                    lines extracted
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClearFile}
                className="rounded-full p-1.5 text-emerald-900 transition-colors hover:bg-emerald-100"
                aria-label="Remove uploaded PDF"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Preview of first 5 extracted lines */}
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="border-b border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-600">
                Extracted PDF text preview (first {Math.min(5, pdfLines.length)} lines)
              </div>
              <div className="divide-y divide-slate-100 bg-white">
                {pdfLines.slice(0, 5).map((line, idx) => (
                  <p
                    key={idx}
                    className="truncate px-3.5 py-2 font-mono text-xs text-slate-700"
                    title={line}
                  >
                    {line}
                  </p>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleRunAutoMatch()}
              disabled={running}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-800 px-6 py-3.5 text-sm font-bold text-cream-50 shadow-md transition-colors hover:bg-emerald-900 disabled:opacity-70 sm:w-auto"
            >
              {running ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Matching Pending Registrations...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  Run Auto-Match
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Uploaded File Badge */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
              <div className="flex items-center gap-3 overflow-hidden">
                <FileSpreadsheet className="h-5 w-5 shrink-0 text-emerald-800" />
                <div className="truncate">
                  <p className="truncate text-sm font-semibold text-emerald-950">{fileName}</p>
                  <p className="text-xs text-emerald-800/80">
                    {csvRows.length} rows detected • {headers.length} columns
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClearFile}
                className="rounded-full p-1.5 text-emerald-900 transition-colors hover:bg-emerald-100"
                aria-label="Remove uploaded CSV"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Column Mapper */}
            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-cream-50/70 p-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="csv-desc-col"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Description / Narration / UTR column
                </label>
                <select
                  id="csv-desc-col"
                  value={descCol}
                  onChange={(e) => setDescCol(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-200"
                >
                  {headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="csv-credit-col"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Credit / Deposit Amount column
                </label>
                <select
                  id="csv-credit-col"
                  value={creditCol}
                  onChange={(e) => setCreditCol(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-200"
                >
                  {headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={scanFullRow}
                  onChange={(e) => setScanFullRow(e.target.checked)}
                  className="h-4 w-4 rounded accent-emerald-800"
                />
                <span>
                  Also check other columns in each row for UTR/Ref ID (helpful when banks put UTR in a separate Ref No. column)
                </span>
              </label>
            </div>

            {/* Preview of first 3 rows */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="px-3 py-2 font-semibold">Sample: {descCol}</th>
                    <th className="px-3 py-2 text-right font-semibold">
                      Sample: {creditCol} (Parsed)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {csvRows.slice(0, 3).map((row, idx) => (
                    <tr key={idx}>
                      <td className="max-w-md truncate px-3 py-2 font-mono text-slate-700">
                        {row[descCol] || '—'}
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-semibold text-emerald-900">
                        {row[creditCol] || '—'}{' '}
                        <span className="text-slate-400">
                          ({formatINR(parseCsvAmount(row[creditCol]))})
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              onClick={() => void handleRunAutoMatch()}
              disabled={running}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-800 px-6 py-3.5 text-sm font-bold text-cream-50 shadow-md transition-colors hover:bg-emerald-900 disabled:opacity-70 sm:w-auto"
            >
              {running ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Matching Pending Registrations...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  Run Auto-Match
                </>
              )}
            </button>
          </div>
        )}

        {parseError && (
          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <p>{parseError}</p>
          </div>
        )}
      </div>

      {/* Reconciliation Summary Report */}
      {report && (
        <div className="space-y-5 rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-sm sm:p-7">
          <div>
            <h3 className="font-serif text-xl font-bold text-emerald-950">
              Reconciliation Report
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Checked {report.checkedPendingCount} pending registration(s) against{' '}
              {report.checkedRowsCount} {sourceLabel === 'PDF' ? 'PDF line(s)' : 'CSV row(s)'}.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                Matched &amp; Verified
              </div>
              <p className="mt-2 font-serif text-3xl font-bold tabular-nums text-emerald-950">
                {report.matched.length}
              </p>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-800">
                <AlertTriangle className="h-4 w-4" />
                Mismatched Amount
              </div>
              <p className="mt-2 font-serif text-3xl font-bold tabular-nums text-rose-950">
                {report.mismatched.length}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800">
                <Clock className="h-4 w-4" />
                Still Pending
              </div>
              <p className="mt-2 font-serif text-3xl font-bold tabular-nums text-amber-950">
                {report.stillPending.length}
              </p>
            </div>
          </div>

          {report.updateErrors.length > 0 && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
              <p className="font-semibold">Some updates failed:</p>
              <ul className="mt-1 list-inside list-disc space-y-0.5">
                {report.updateErrors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          )}

          {report.matched.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold text-emerald-900">
                Matched &amp; Verified ({report.matched.length})
              </h4>
              <div className="overflow-x-auto rounded-xl border border-emerald-200">
                <table className="w-full min-w-[540px] text-left text-xs">
                  <thead className="bg-emerald-50 text-emerald-900">
                    <tr>
                      <th className="px-3.5 py-2.5 font-semibold">Ref ID</th>
                      <th className="px-3.5 py-2.5 font-semibold">Name</th>
                      <th className="px-3.5 py-2.5 font-semibold">UTR</th>
                      <th className="px-3.5 py-2.5 font-semibold">Matched By</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Expected</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">{sourceLabel} Credit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-100 bg-white">
                    {report.matched.map(({ reg, foundAmount, matchedBy }) => (
                      <tr key={reg.id}>
                        <td className="px-3.5 py-2.5 font-mono font-bold text-emerald-900">
                          {reg.ref_id}
                        </td>
                        <td className="px-3.5 py-2.5 font-medium text-slate-900">
                          {reg.full_name}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-slate-600">{reg.utr_number}</td>
                        <td className="px-3.5 py-2.5 text-slate-600">{matchedBy}</td>
                        <td className="px-3.5 py-2.5 text-right tabular-nums text-slate-700">
                          {formatINR(reg.amount)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-semibold tabular-nums text-emerald-700">
                          {formatINR(foundAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {report.mismatched.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold text-rose-900">
                Mismatched Amount — Needs Manual Check ({report.mismatched.length})
              </h4>
              <div className="overflow-x-auto rounded-xl border border-rose-200">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className="bg-rose-50 text-rose-900">
                    <tr>
                      <th className="px-3.5 py-2.5 font-semibold">Ref ID</th>
                      <th className="px-3.5 py-2.5 font-semibold">Name</th>
                      <th className="px-3.5 py-2.5 font-semibold">UTR</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Expected</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">{sourceLabel} Credit</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rose-100 bg-white">
                    {report.mismatched.map(({ reg, foundAmount }) => (
                      <tr key={reg.id}>
                        <td className="px-3.5 py-2.5 font-mono font-bold text-slate-900">
                          {reg.ref_id}
                        </td>
                        <td className="px-3.5 py-2.5 font-medium text-slate-900">
                          {reg.full_name}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-slate-600">{reg.utr_number}</td>
                        <td className="px-3.5 py-2.5 text-right tabular-nums text-slate-700">
                          {formatINR(reg.amount)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-semibold tabular-nums text-rose-700">
                          {formatINR(foundAmount)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right">
                          <button
                            type="button"
                            disabled={flaggingId === reg.id}
                            onClick={() => void handleFlagMismatch(reg.id)}
                            className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50"
                          >
                            Flag Mismatch
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {report.stillPending.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold text-amber-900">
                Still Pending — Not Found in Uploaded {sourceLabel} ({report.stillPending.length})
              </h4>
              <div className="overflow-x-auto rounded-xl border border-amber-200">
                <table className="w-full min-w-[480px] text-left text-xs">
                  <thead className="bg-amber-50 text-amber-900">
                    <tr>
                      <th className="px-3.5 py-2.5 font-semibold">Ref ID</th>
                      <th className="px-3.5 py-2.5 font-semibold">Name</th>
                      <th className="px-3.5 py-2.5 font-semibold">UTR</th>
                      <th className="px-3.5 py-2.5 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-100 bg-white">
                    {report.stillPending.map((reg) => (
                      <tr key={reg.id}>
                        <td className="px-3.5 py-2.5 font-mono font-bold text-slate-900">
                          {reg.ref_id}
                        </td>
                        <td className="px-3.5 py-2.5 font-medium text-slate-900">
                          {reg.full_name}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-slate-600">{reg.utr_number}</td>
                        <td className="px-3.5 py-2.5 text-right font-semibold tabular-nums text-slate-800">
                          {formatINR(reg.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
