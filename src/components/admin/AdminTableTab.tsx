import { AlertTriangle, CheckCircle2, Loader2, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Registration, RegistrationStatus } from '../../lib/types'
import { formatDateTime, formatINR } from '../../lib/utils'

interface AdminTableTabProps {
  registrations: Registration[]
  onUpdateStatus: (id: string, status: RegistrationStatus) => Promise<void>
}

type FilterValue = 'ALL' | RegistrationStatus

const FILTER_PILLS: { value: FilterValue; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'VERIFIED', label: 'Verified' },
  { value: 'MISMATCH', label: 'Mismatch' },
]

function StatusBadge({ status }: { status: RegistrationStatus }) {
  if (status === 'VERIFIED') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
        Verified
      </span>
    )
  }
  if (status === 'MISMATCH') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-800">
        Mismatch
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
      Pending
    </span>
  )
}

export function AdminTableTab({ registrations, onUpdateStatus }: AdminTableTabProps) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<FilterValue>('ALL')
  const [busyId, setBusyId] = useState<string | null>(null)

  const counts = useMemo(() => {
    const map: Record<FilterValue, number> = {
      ALL: registrations.length,
      PENDING: 0,
      VERIFIED: 0,
      MISMATCH: 0,
    }
    for (const r of registrations) {
      map[r.status] += 1
    }
    return map
  }, [registrations])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return registrations.filter((r) => {
      if (filter !== 'ALL' && r.status !== filter) return false
      if (!q) return true
      return (
        r.full_name.toLowerCase().includes(q) ||
        r.ref_id.toLowerCase().includes(q) ||
        r.whatsapp.toLowerCase().includes(q) ||
        r.utr_number.toLowerCase().includes(q) ||
        r.payer_app_name.toLowerCase().includes(q)
      )
    })
  }, [registrations, query, filter])

  const handleAction = async (id: string, status: RegistrationStatus) => {
    setBusyId(id)
    try {
      await onUpdateStatus(id, status)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-4">
      {/* Search + Filter Pills */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by Name, Ref ID, WhatsApp, or UTR..."
            className="w-full rounded-full border border-emerald-900/15 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 shadow-sm outline-none transition-colors focus:border-emerald-700 focus:ring-2 focus:ring-emerald-200"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FILTER_PILLS.map((pill) => {
            const active = filter === pill.value
            return (
              <button
                key={pill.value}
                type="button"
                onClick={() => setFilter(pill.value)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-emerald-900 text-cream-50 shadow-sm'
                    : 'border border-emerald-900/15 bg-white text-slate-700 hover:bg-emerald-50'
                }`}
              >
                {pill.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active ? 'bg-cream-50/20 text-cream-50' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {counts[pill.value]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-cream-100/70 text-[11px] uppercase tracking-wider text-slate-600">
                <th className="px-4 py-3 font-semibold">Ref ID</th>
                <th className="px-4 py-3 font-semibold">Registrant</th>
                <th className="px-4 py-3 font-semibold">Attendees &amp; Transport</th>
                <th className="px-4 py-3 font-semibold">Payment / UTR</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-500">
                    No registrations match the current search or filter.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => {
                  const isBusy = busyId === r.id
                  return (
                    <tr key={r.id} className="align-top transition-colors hover:bg-emerald-50/30">
                      <td className="px-4 py-3.5">
                        <span className="font-mono text-xs font-bold text-emerald-900">
                          {r.ref_id}
                        </span>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {formatDateTime(r.created_at)}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">{r.full_name}</p>
                        <p className="font-mono text-xs text-slate-600">{r.whatsapp}</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">{r.role}</p>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800">
                          {r.adults_count + r.children_count} total{' '}
                          <span className="text-xs text-slate-500">
                            ({r.adults_count} 10+ / {r.children_count} &lt;10)
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-emerald-800">
                          {r.transport}
                        </p>
                        {r.attendee_names && (
                          <p className="mt-1 max-w-[220px] truncate text-[11px] text-slate-500" title={r.attendee_names}>
                            {r.attendee_names}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-bold tabular-nums text-emerald-950">
                          {formatINR(r.amount)}
                        </p>
                        <p className="font-mono text-xs font-semibold text-slate-700">
                          {r.utr_number}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          App: {r.payer_app_name}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <StatusBadge status={r.status} />
                        {r.verified_at && r.status === 'VERIFIED' && (
                          <p className="mt-1 text-[10px] text-slate-400">
                            {formatDateTime(r.verified_at)}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            disabled={isBusy || r.status === 'VERIFIED'}
                            onClick={() => void handleAction(r.id, 'VERIFIED')}
                            className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            Mark Verified
                          </button>
                          <button
                            type="button"
                            disabled={isBusy || r.status === 'MISMATCH'}
                            onClick={() => void handleAction(r.id, 'MISMATCH')}
                            className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Flag Mismatch
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Showing {filtered.length} of {registrations.length} registrations.
      </p>
    </div>
  )
}
