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
    <section className="mt-6">
      <SectionHeader title={`Pengeluaran ${formatMonthYear()}`} />
      <div className="mx-4 rounded-2xl border border-gray-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <ul className="space-y-4">
            {[0, 1, 2].map((i) => (
              <li key={i} className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="flex justify-between">
                    <Skeleton className="h-3.5 w-28" />
                    <Skeleton className="h-3.5 w-16" />
                  </div>
                  <Skeleton className="h-1.5 w-full rounded-full" />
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
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${badge}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm text-gray-800 dark:text-slate-200">
                        {category}{' '}
                        <span className="text-xs text-gray-400 dark:text-slate-500">
                          {pct.format(percent)}%
                        </span>
                      </p>
                      <p className="shrink-0 text-sm font-bold text-gray-900 dark:text-slate-100">
                        <PrivacyMask hidden={hidden}>{formatRupiah(amount)}</PrivacyMask>
                      </p>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800">
                      <motion.div
                        className="h-full rounded-full bg-[#d9645a]"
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
