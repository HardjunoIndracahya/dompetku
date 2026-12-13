import { motion } from 'framer-motion'
import { Eye, EyeOff } from 'lucide-react'
import { formatCompact, currentMonthShort } from '../../utils/format'
import { SPRING_SNAPPY } from '../../lib/motion'
import { AnimatedAmount, HIDDEN_MASK, PrivacyMask } from '../ui/AnimatedAmount'
import Skeleton from '../ui/Skeleton'

export { HIDDEN_MASK }

export default function SummaryCard({
  totalBalance,
  totalSaved = 0,
  monthly,
  loading,
  hidden,
  onToggleHidden,
}) {
  return (
    <motion.section
      whileHover={{ y: -2 }}
      transition={SPRING_SNAPPY}
      className="relative z-10 mx-4 -mt-14 rounded-3xl bg-white p-5 shadow-lg shadow-gray-200/70 dark:border dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
    >
      <div className="flex items-center gap-2 text-xs font-medium text-gray-500 dark:text-slate-400">
        Total saldo
        <motion.button
          type="button"
          whileTap={{ scale: 0.86 }}
          transition={SPRING_SNAPPY}
          onClick={onToggleHidden}
          className="rounded-full p-1 hover:bg-gray-100 dark:hover:bg-slate-800"
          aria-label={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
        >
          {hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </motion.button>
      </div>

      {loading ? (
        <Skeleton className="mt-2 h-9 w-48" />
      ) : (
        <p className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-slate-100">
          <PrivacyMask hidden={hidden}>
            <AnimatedAmount value={totalBalance} />
          </PrivacyMask>
        </p>
      )}

      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-gray-50 px-3 py-2.5 dark:bg-slate-800/80">
          <p className="truncate text-[11px] text-gray-500 dark:text-slate-400">
            Masuk {currentMonthShort()}
          </p>
          {loading ? (
            <Skeleton className="mt-1 h-4 w-14" />
          ) : (
            <p className="truncate text-sm font-bold text-brand-700 dark:text-emerald-400">
              <PrivacyMask hidden={hidden}>
                <AnimatedAmount value={monthly.income} formatter={formatCompact} />
              </PrivacyMask>
            </p>
          )}
        </div>
        <div className="rounded-xl bg-gray-50 px-3 py-2.5 dark:bg-slate-800/80">
          <p className="truncate text-[11px] text-gray-500 dark:text-slate-400">Keluar</p>
          {loading ? (
            <Skeleton className="mt-1 h-4 w-14" />
          ) : (
            <p className="truncate text-sm font-bold text-red-500 dark:text-red-400">
              <PrivacyMask hidden={hidden}>
                <AnimatedAmount value={monthly.expense} formatter={formatCompact} />
              </PrivacyMask>
            </p>
          )}
        </div>
        <div className="rounded-xl bg-gray-50 px-3 py-2.5 dark:bg-slate-800/80">
          <p className="truncate text-[11px] text-gray-500 dark:text-slate-400">Ditabung</p>
          {loading ? (
            <Skeleton className="mt-1 h-4 w-14" />
          ) : (
            <p className="truncate text-sm font-bold text-gray-900 dark:text-slate-100">
              <PrivacyMask hidden={hidden}>
                <AnimatedAmount value={totalSaved} formatter={formatCompact} />
              </PrivacyMask>
            </p>
          )}
        </div>
      </div>
    </motion.section>
  )
}
