import { lazy, Suspense } from 'react'
import { BarChart3 } from 'lucide-react'
import { SectionHeader } from '../wallets/WalletSection'
import Skeleton from '../ui/Skeleton'
import EmptyState from '../ui/EmptyState'

// recharts is heavy: load it in a separate chunk.
const MonthlyBarChart = lazy(() => import('./MonthlyBarChart'))

function Legend() {
  return (
    <div className="flex items-center gap-3 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
      <span className="flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-teal-500" /> Masuk
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-rose-500" /> Keluar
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
    <section className="flex h-full flex-col">
      <SectionHeader title="6 bulan terakhir" action={<Legend />} />
      <div className="flex flex-1 flex-col justify-center rounded-3xl border border-zinc-200/80 bg-white/80 px-2 pt-3 pb-2 shadow-xs backdrop-blur-xl transition-all lg:hover:border-white/20 lg:hover:shadow-md lg:hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-zinc-900/70">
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
