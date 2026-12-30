import { Bus, CheckCircle2, Clock, Download, IndianRupee, Users } from 'lucide-react'
import { useMemo } from 'react'
import { TRANSPORT_OPTIONS } from '../../lib/constants'
import type { Registration } from '../../lib/types'
import { csvEscape, formatDateTime, formatINR } from '../../lib/utils'

interface AdminOverviewTabProps {
  registrations: Registration[]
}

export function AdminOverviewTab({ registrations }: AdminOverviewTabProps) {
  const stats = useMemo(() => {
    let verified = 0
    let pending = 0
    let mismatch = 0
    let totalExpected = 0
    let verifiedAmount = 0
    let totalAdults = 0
    let totalChildren = 0

    for (const r of registrations) {
      totalExpected += r.amount
      totalAdults += r.adults_count
      totalChildren += r.children_count
      if (r.status === 'VERIFIED') {
        verified += 1
        verifiedAmount += r.amount
      } else if (r.status === 'PENDING') {
        pending += 1
      } else if (r.status === 'MISMATCH') {
        mismatch += 1
      }
    }

    return {
      totalFamilies: registrations.length,
      verified,
      pending,
      mismatch,
      totalExpected,
      verifiedAmount,
      totalAdults,
      totalChildren,
    }
  }, [registrations])

  const areaRows = useMemo(() => {
    const map = new Map<
      string,
      { families: number; verified: number; adults: number; children: number }
    >()
    for (const opt of TRANSPORT_OPTIONS) {
      map.set(opt, { families: 0, verified: 0, adults: 0, children: 0 })
    }
    for (const r of registrations) {
      const existing = map.get(r.transport) ?? {
        families: 0,
        verified: 0,
        adults: 0,
        children: 0,
      }
      existing.families += 1
      if (r.status === 'VERIFIED') existing.verified += 1
      existing.adults += r.adults_count
      existing.children += r.children_count
      map.set(r.transport, existing)
    }

    return TRANSPORT_OPTIONS.map((transport) => ({
      transport,
      ...(map.get(transport) ?? { families: 0, verified: 0, adults: 0, children: 0 }),
    }))
  }, [registrations])

  const handleExportCsv = () => {
    const headers = [
      'Ref ID',
      'Status',
      'Full Name',
      'WhatsApp',
      'Role',
      'Aged 10+',
      'Below 10',
      'Total Heads',
      'Attendee Names',
      'Transport',
      'Amount (INR)',
      'Payer App Name',
      'UTR Number',
      'Registered At',
      'Verified At',
      'Gate Check-in',
    ]

    const lines = [
      headers.map(csvEscape).join(','),
      ...registrations.map((r) =>
        [
          r.ref_id,
          r.status,
          r.full_name,
          r.whatsapp,
          r.role,
          r.adults_count,
          r.children_count,
          r.adults_count + r.children_count,
          r.attendee_names ?? '',
          r.transport,
          r.amount,
          r.payer_app_name,
          `'${r.utr_number}`, // prefix with apostrophe so Excel preserves 12 digits
          formatDateTime(r.created_at),
          formatDateTime(r.verified_at),
          '',
        ]
          .map(csvEscape)
          .join(','),
      ),
    ]

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const dateStamp = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = `FC2027-Gate-Checkin-${dateStamp}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-xl font-bold text-emerald-950">Convention Snapshot</h2>
          <p className="text-xs text-slate-500">
            Total headcount: <strong className="text-slate-700">{stats.totalAdults + stats.totalChildren}</strong>{' '}
            ({stats.totalAdults} aged 10+, {stats.totalChildren} children below 10)
            {stats.mismatch > 0 ? ` • ${stats.mismatch} mismatch flagged` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={registrations.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-cream-50 shadow-sm transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Export CSV for Gate Check-in
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Total Families</span>
            <Users className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold tabular-nums text-emerald-950 sm:text-3xl">
            {stats.totalFamilies}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm">
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Verified</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold tabular-nums text-emerald-950 sm:text-3xl">
            {stats.verified}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-sm">
          <div className="flex items-center justify-between text-amber-800">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Pending</span>
            <Clock className="h-4 w-4 text-amber-700" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold tabular-nums text-amber-950 sm:text-3xl">
            {stats.pending}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Total Expected</span>
            <IndianRupee className="h-4 w-4 text-slate-600" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold tabular-nums text-slate-900 sm:text-3xl">
            {formatINR(stats.totalExpected)}
          </p>
        </div>

        <div className="col-span-2 rounded-2xl border border-gold-400/50 bg-gold-100/60 p-4 shadow-sm sm:col-span-1">
          <div className="flex items-center justify-between text-emerald-950">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Verified ₹</span>
            <IndianRupee className="h-4 w-4 text-gold-600" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold tabular-nums text-emerald-950 sm:text-3xl">
            {formatINR(stats.verifiedAmount)}
          </p>
        </div>
      </div>

      {/* Area-wise Headcount Table */}
      <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-emerald-900/10 bg-cream-100/70 px-5 py-3.5">
          <Bus className="h-4 w-4 text-emerald-800" />
          <h3 className="text-sm font-semibold text-emerald-950">
            Area-wise Headcount Table
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3 font-semibold">Pick-up Point</th>
                <th className="px-5 py-3 text-right font-semibold">Families</th>
                <th className="px-5 py-3 text-right font-semibold">Verified</th>
                <th className="px-5 py-3 text-right font-semibold">Aged 10+</th>
                <th className="px-5 py-3 text-right font-semibold">Below 10</th>
                <th className="px-5 py-3 text-right font-semibold">Total Heads</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {areaRows.map((row) => (
                <tr key={row.transport} className="hover:bg-emerald-50/35">
                  <td className="px-5 py-3 font-medium text-slate-800">{row.transport}</td>
                  <td className="px-5 py-3 text-right tabular-nums text-slate-700">
                    {row.families}
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums text-emerald-700">
                    {row.verified}
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums text-slate-700">
                    {row.adults}
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums text-slate-700">
                    {row.children}
                  </td>
                  <td className="px-5 py-3 text-right font-semibold tabular-nums text-emerald-950">
                    {row.adults + row.children}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-emerald-900/10 bg-emerald-50/60 font-semibold text-emerald-950">
                <td className="px-5 py-3">Grand Total</td>
                <td className="px-5 py-3 text-right tabular-nums">{stats.totalFamilies}</td>
                <td className="px-5 py-3 text-right tabular-nums text-emerald-800">
                  {stats.verified}
                </td>
                <td className="px-5 py-3 text-right tabular-nums">{stats.totalAdults}</td>
                <td className="px-5 py-3 text-right tabular-nums">{stats.totalChildren}</td>
                <td className="px-5 py-3 text-right tabular-nums">
                  {stats.totalAdults + stats.totalChildren}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  )
}
