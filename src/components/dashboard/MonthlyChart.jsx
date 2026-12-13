import { lazy, Suspense } from 'react'
import { BarChart3 } from 'lucide-react'
import { SectionHeader } from '../wallets/WalletSection'
import Skeleton from '../ui/Skeleton'
import EmptyState from '../ui/EmptyState'

// recharts is heavy: load it in a separate chunk.
const MonthlyBarChart = lazy(() => import('./MonthlyBarChart'))

function Legend() {
  return (
    <div className="flex items-center gap-3 text-[11px] text-gray-500 dark:text-slate-400">
      <span className="flex items-center gap-1">
        <span className="h-2 w-2 rounded-sm bg-[#10b981]" /> Masuk
      </span>
      <span className="flex items-center gap-1">
        <span className="h-2 w-2 rounded-sm bg-[#ef6461]" /> Keluar
      </span>
    </div>
  )
}

function ChartSkeleton() {
  return (
    <div className="flex h-[200px] items-end justify-around px-4 pb-6">
      {[40, 70, 30, 90, 55, 75].map((h, i) => (
        <Skeleton key={i} className="w-6" style={{ height: `${h}%` }} />
      ))}
    </div>
  )
}

export default function MonthlyChart({ series, loading, hidden }) {
  const isEmpty = series.every((m) => m.income === 0 && m.expense === 0)

  return (
    <section className="mt-6">
      <SectionHeader title="6 bulan terakhir" action={<Legend />} />
      <div className="mx-4 rounded-2xl border border-gray-100 bg-white px-2 pt-3 pb-2 dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <ChartSkeleton />
        ) : isEmpty ? (
          <EmptyState
            icon={BarChart3}
            title="Belum ada data"
            description="Grafik pemasukan & pengeluaran akan muncul di sini."
          />
        ) : (
          <Suspense fallback={<ChartSkeleton />}>
            <MonthlyBarChart data={series} hidden={hidden} />
          </Suspense>
        )}
      </div>
    </section>
  )
}
