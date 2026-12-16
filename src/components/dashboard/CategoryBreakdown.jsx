import { motion } from 'framer-motion'
import { PieChart } from 'lucide-react'
import { SectionHeader } from '../wallets/WalletSection'
import { PrivacyMask } from '../ui/AnimatedAmount'
import Skeleton from '../ui/Skeleton'
import EmptyState from '../ui/EmptyState'
import { getCategoryMeta } from '../../lib/categories'
import { formatMonthYear, formatRupiah } from '../../utils/format'
import { LIST_ITEM, LIST_STAGGER } from '../../lib/motion'
import { useAuth } from '../../context/AuthContext'

const pct = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })

export default function CategoryBreakdown({ breakdown, loading, hidden }) {
  const { customCategories } = useAuth()

  return (
    <section className="flex h-full flex-col">
      <SectionHeader title={`Pengeluaran ${formatMonthYear()}`} />
      <div className="flex-1 rounded-3xl border border-zinc-200/80 bg-white/80 p-4 shadow-xs backdrop-blur-xl transition-all lg:hover:border-white/20 lg:hover:shadow-md lg:hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-zinc-900/70">
        {loading ? (
          <ul className="space-y-4">
            {[0, 1, 2].map((i) => (
              <li key={i} className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-2xl" />
                <div className="flex-1 space-y-2">
                  <div className="flex justify-between">
                    <Skeleton className="h-3.5 w-28" />
                    <Skeleton className="h-3.5 w-16" />
                  </div>
                  <Skeleton className="h-2 w-full rounded-full" />
                </div>
              </li>
            ))}
          </ul>
        ) : breakdown.items.length === 0 ? (
          <EmptyState
            icon={PieChart}
            title="Belum ada pengeluaran bulan ini"
            description="Rincian per kategori akan muncul setelah kamu mencatat pengeluaran."
          />
        ) : (
          <motion.ul
            variants={LIST_STAGGER}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {breakdown.items.map(({ category, amount, percent }) => {
              const { icon: Icon, badge } = getCategoryMeta(category, customCategories)
              return (
                <motion.li key={category} variants={LIST_ITEM} className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${badge}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-200">
                        {category}{' '}
                        <span className="text-xs font-normal text-zinc-400 tabular-nums dark:text-zinc-500">
                          {pct.format(percent)}%
                        </span>
                      </p>
                      <p className="shrink-0 text-sm font-bold text-zinc-900 tabular-nums dark:text-zinc-100">
                        <PrivacyMask hidden={hidden}>{formatRupiah(amount)}</PrivacyMask>
                      </p>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-200/70 dark:bg-zinc-800">
                      <motion.div
                        className="h-full rounded-full bg-rose-500"
                        initial={{ width: '0%' }}
                        animate={{ width: `${Math.max(percent, 2)}%` }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                  </div>
                </motion.li>
              )
            })}
          </motion.ul>
        )}
      </div>
    </section>
  )
}
