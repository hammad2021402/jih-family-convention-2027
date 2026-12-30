import { AlertCircle, Baby, Bus, RefreshCw, UserCheck, Users } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { TRANSPORT_OPTIONS } from '../lib/constants'
import { getSupabaseConfigError, supabase } from '../lib/supabase'
import type { PublicStatRow } from '../lib/types'

interface LiveTrackerProps {
  refreshTrigger?: number
}

export function LiveTracker({ refreshTrigger = 0 }: LiveTrackerProps) {
  const [rows, setRows] = useState<PublicStatRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const fetchStats = useCallback(async () => {
    setLoading(true)
    setError('')

    if (!supabase) {
      setError(getSupabaseConfigError())
      setLoading(false)
      return
    }

    const { data, error: fetchError } = await supabase
      .from('public_stats')
      .select('transport, total_families, total_adults, total_children')

    if (fetchError) {
      setError(`Could not load live stats: ${fetchError.message}`)
      setLoading(false)
      return
    }

    setRows((data ?? []) as PublicStatRow[])
    setLastUpdated(new Date())
    setLoading(false)
  }, [])

  useEffect(() => {
    let active = true
    const run = async () => {
      if (!supabase) {
        if (active) {
          setError(getSupabaseConfigError())
          setLoading(false)
        }
        return
      }
      const { data, error: fetchError } = await supabase
        .from('public_stats')
        .select('transport, total_families, total_adults, total_children')

      if (!active) return
      if (fetchError) {
        setError(`Could not load live stats: ${fetchError.message}`)
        setLoading(false)
        return
      }

      setError('')
      setRows((data ?? []) as PublicStatRow[])
      setLastUpdated(new Date())
      setLoading(false)
    }

    void run()
    return () => {
      active = false
    }
  }, [refreshTrigger])

  const normalizedRows = useMemo(() => {
    const byTransport = new Map<string, PublicStatRow>()
    for (const row of rows) {
      byTransport.set(row.transport, {
        transport: row.transport,
        total_families: Number(row.total_families) || 0,
        total_adults: Number(row.total_adults) || 0,
        total_children: Number(row.total_children) || 0,
      })
    }

    return TRANSPORT_OPTIONS.map(
      (transport) =>
        byTransport.get(transport) ?? {
          transport,
          total_families: 0,
          total_adults: 0,
          total_children: 0,
        },
    )
  }, [rows])

  const totals = useMemo(
    () =>
      normalizedRows.reduce(
        (acc, r) => ({
          families: acc.families + r.total_families,
          adults: acc.adults + r.total_adults,
          children: acc.children + r.total_children,
        }),
        { families: 0, adults: 0, children: 0 },
      ),
    [normalizedRows],
  )

  return (
    <section id="tracker" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-600" />
            Live Registration Tracker
          </span>
          <h2 className="mt-2 font-serif text-2xl font-bold text-emerald-950 sm:text-3xl">
            Community Participation So Far
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Real-time counts updated from Supabase by transport pick-up point.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchStats()}
          disabled={loading}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-900/15 bg-white px-4 py-2 text-xs font-semibold text-emerald-900 shadow-sm transition-colors hover:bg-emerald-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {lastUpdated
            ? `Refresh (${lastUpdated.toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
              })})`
            : 'Refresh Counts'}
        </button>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>{error}</p>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="editorial-card editorial-card-hover rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Families
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 ring-1 ring-emerald-700/10">
              <Users className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 font-serif text-3xl font-bold tabular-nums text-emerald-950 sm:text-4xl">
            {loading ? '—' : totals.families.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-slate-500">Registered family entries</p>
        </div>

        <div className="editorial-card editorial-card-hover rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Aged 10 and above
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-100 text-gold-600 ring-1 ring-gold-500/20">
              <UserCheck className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 font-serif text-3xl font-bold tabular-nums text-emerald-950 sm:text-4xl">
            {loading ? '—' : totals.adults.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-slate-500">₹100 per person</p>
        </div>

        <div className="editorial-card editorial-card-hover rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Children below 10
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-700/10">
              <Baby className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 font-serif text-3xl font-bold tabular-nums text-emerald-950 sm:text-4xl">
            {loading ? '—' : totals.children.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-slate-500">Complimentary entry</p>
        </div>
      </div>

      {/* Area-wise Table */}
      <div className="editorial-card mt-6 overflow-hidden rounded-3xl">
        <div className="flex items-center gap-2 border-b border-emerald-900/10 bg-cream-100/70 px-4 py-3.5 sm:px-5">
          <Bus className="h-4 w-4 shrink-0 text-emerald-800" />
          <h3 className="text-xs font-semibold text-emerald-950 sm:text-sm">
            Area-wise Breakdown by Bus Pick-up Point
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] uppercase tracking-normal text-slate-500 sm:text-xs sm:tracking-wider">
                <th className="px-2 py-2.5 font-semibold sm:px-4 sm:py-3">Pick-up Point</th>
                <th className="px-2 py-2.5 text-right font-semibold sm:px-4 sm:py-3">Families</th>
                <th className="px-2 py-2.5 text-right font-semibold sm:px-4 sm:py-3">Aged 10+</th>
                <th className="px-2 py-2.5 text-right font-semibold sm:px-4 sm:py-3">Below 10</th>
                <th className="px-2 py-2.5 text-right font-semibold sm:px-4 sm:py-3">
                  Total<span className="hidden sm:inline"> Heads</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {normalizedRows.map((row) => {
                const heads = row.total_adults + row.total_children
                return (
                  <tr
                    key={row.transport}
                    className="transition-colors hover:bg-emerald-50/40"
                  >
                    <td className="px-2 py-2.5 font-medium text-slate-800 sm:px-4 sm:py-3.5">
                      {row.transport}
                    </td>
                    <td className="px-2 py-2.5 text-right tabular-nums text-slate-700 sm:px-4 sm:py-3.5">
                      {loading ? '—' : row.total_families}
                    </td>
                    <td className="px-2 py-2.5 text-right tabular-nums text-slate-700 sm:px-4 sm:py-3.5">
                      {loading ? '—' : row.total_adults}
                    </td>
                    <td className="px-2 py-2.5 text-right tabular-nums text-slate-700 sm:px-4 sm:py-3.5">
                      {loading ? '—' : row.total_children}
                    </td>
                    <td className="px-2 py-2.5 text-right font-semibold tabular-nums text-emerald-900 sm:px-4 sm:py-3.5">
                      {loading ? '—' : heads}
                    </td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-emerald-900/10 bg-emerald-50/60 font-semibold text-emerald-950">
                <td className="px-2 py-2.5 sm:px-4 sm:py-3.5">Grand Total</td>
                <td className="px-2 py-2.5 text-right tabular-nums sm:px-4 sm:py-3.5">
                  {loading ? '—' : totals.families}
                </td>
                <td className="px-2 py-2.5 text-right tabular-nums sm:px-4 sm:py-3.5">
                  {loading ? '—' : totals.adults}
                </td>
                <td className="px-2 py-2.5 text-right tabular-nums sm:px-4 sm:py-3.5">
                  {loading ? '—' : totals.children}
                </td>
                <td className="px-2 py-2.5 text-right tabular-nums sm:px-4 sm:py-3.5">
                  {loading ? '—' : totals.adults + totals.children}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  )
}
