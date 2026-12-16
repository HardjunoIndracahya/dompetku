import { motion } from 'framer-motion'
import { CalendarClock, ShieldAlert, ShieldCheck } from 'lucide-react'
import { SectionHeader } from '../wallets/WalletSection'
import { PrivacyMask } from '../ui/AnimatedAmount'
import Skeleton from '../ui/Skeleton'
import { currentMonthShort, formatRupiah } from '../../utils/format'
import { calculateBudgetStatus } from '../../utils/finance'
import { SPRING_SNAPPY } from '../../lib/motion'

const TONES = {
  emerald: {
    bar: 'bg-teal-500',
    badge: 'bg-teal-500/15 text-teal-600 dark:text-teal-400',
    safeBox: 'border-teal-500/20 bg-teal-500/10 text-zinc-900 dark:text-zinc-100',
    safeSub: 'text-teal-600 dark:text-teal-400',
    icon: ShieldCheck,
  },
  amber: {
    bar: 'bg-amber-500',
    badge: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    safeBox: 'border-amber-500/20 bg-amber-500/10 text-zinc-900 dark:text-zinc-100',
    safeSub: 'text-amber-600 dark:text-amber-400',
    icon: CalendarClock,
  },
  red: {
    bar: 'bg-rose-500',
    badge: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
    safeBox: 'border-rose-500/20 bg-rose-500/10 text-zinc-900 dark:text-zinc-100',
    safeSub: 'text-rose-600 dark:text-rose-400',
    icon: ShieldAlert,
  },
}

export default function BudgetCard({ monthlyBudget, currentExpense, loading, hidden, onEditBudget }) {
  if (!loading && monthlyBudget <= 0) return null

  const info = calculateBudgetStatus(monthlyBudget, currentExpense)
  const tone = TONES[info.status] ?? TONES.emerald
  const ToneIcon = tone.icon
  const barWidth = Math.min(Math.max(info.percent, 0), 100)
  const overBudget = info.remaining < 0

  return (
    <section>
      <SectionHeader
        title={`Anggaran ${currentMonthShort()}`}
        action={
          <button
            onClick={onEditBudget}
            className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Atur
          </button>
        }
      />

      <motion.div
        whileHover={{ y: -2 }}
        transition={SPRING_SNAPPY}
        className="rounded-3xl border border-zinc-200/80 bg-white/80 p-4 shadow-xs backdrop-blur-xl transition-all hover:border-white/20 hover:shadow-md hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-zinc-900/70"
      >
        {loading ? (
          <div className="space-y-3">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-5 w-12 rounded-full" />
            </div>
            <Skeleton className="h-2 w-full rounded-full" />
            <Skeleton className="h-14 w-full rounded-2xl" />
          </div>
        ) : (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Terpakai{' '}
                <strong className="text-sm font-bold text-zinc-900 tabular-nums dark:text-zinc-100">
                  <PrivacyMask hidden={hidden}>{formatRupiah(info.spent)}</PrivacyMask>
                </strong>{' '}
                / <PrivacyMask hidden={hidden}>{formatRupiah(info.budget)}</PrivacyMask>
              </p>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${tone.badge}`}
              >
                {Math.round(info.percent)}%
              </span>
            </div>

            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-zinc-200/70 dark:bg-zinc-800">
              <motion.div
                className={`h-full rounded-full ${tone.bar}`}
                initial={{ width: '0%' }}
                animate={{ width: `${barWidth}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            <div className={`mt-3.5 flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 ${tone.safeBox}`}>
              <ToneIcon className={`h-5 w-5 shrink-0 ${tone.safeSub}`} />
              <div className="min-w-0 flex-1">
                <p className={`text-[11px] font-semibold ${tone.safeSub}`}>
                  {overBudget ? 'Anggaran terlampaui' : 'Sisa Aman Harian'}
                </p>
                <p className="text-sm font-extrabold tabular-nums">
                  {overBudget ? (
                    <PrivacyMask hidden={hidden}>{formatRupiah(Math.abs(info.remaining))}</PrivacyMask>
                  ) : (
                    <>
                      <PrivacyMask hidden={hidden}>{formatRupiah(info.safeDaily)}</PrivacyMask>
                      <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400"> / hari</span>
                    </>
                  )}
                </p>
              </div>
              <span className="shrink-0 text-right text-[11px] font-medium text-zinc-500 tabular-nums dark:text-zinc-400">
                {info.remainingDays} hari
                <br />
                tersisa
              </span>
            </div>
          </>
        )}
      </motion.div>
    </section>
  )
}
