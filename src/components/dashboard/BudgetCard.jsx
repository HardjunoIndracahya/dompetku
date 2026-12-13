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
    bar: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
    safeBox: 'bg-emerald-50/80 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100',
    safeSub: 'text-emerald-700 dark:text-emerald-300',
    icon: ShieldCheck,
  },
  amber: {
    bar: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300',
    safeBox: 'bg-amber-50/80 text-amber-900 dark:bg-amber-950/40 dark:text-amber-100',
    safeSub: 'text-amber-700 dark:text-amber-300',
    icon: CalendarClock,
  },
  red: {
    bar: 'bg-red-500',
    badge: 'bg-red-50 text-red-600 dark:bg-red-950/70 dark:text-red-300',
    safeBox: 'bg-red-50/80 text-red-900 dark:bg-red-950/40 dark:text-red-100',
    safeSub: 'text-red-600 dark:text-red-300',
    icon: ShieldAlert,
  },
}

export default function BudgetCard({ monthlyBudget, currentExpense, loading, hidden, onEditBudget }) {
  if (!loading && monthlyBudget <= 0) return null

  const info = calculateBudgetStatus(monthlyBudget, currentExpense)
  const tone = TONES[info.status]
  const ToneIcon = tone.icon
  const barWidth = Math.min(Math.max(info.percent, 0), 100)
  const overBudget = info.remaining < 0

  return (
    <section className="mt-6">
      <SectionHeader
        title={`Anggaran ${currentMonthShort()}`}
        action={
          <button
            onClick={onEditBudget}
            className="text-xs font-semibold text-brand-600 hover:underline dark:text-emerald-400"
          >
            Atur
          </button>
        }
      />

      <motion.div
        whileHover={{ y: -2 }}
        transition={SPRING_SNAPPY}
        className="mx-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        {loading ? (
          <div className="space-y-3">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-5 w-12 rounded-full" />
            </div>
            <Skeleton className="h-2.5 w-full rounded-full" />
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
        ) : (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-xs text-gray-500 dark:text-slate-400">
                Terpakai{' '}
                <strong className="text-sm font-bold text-gray-900 dark:text-slate-100">
                  <PrivacyMask hidden={hidden}>{formatRupiah(info.spent)}</PrivacyMask>
                </strong>{' '}
                / <PrivacyMask hidden={hidden}>{formatRupiah(info.budget)}</PrivacyMask>
              </p>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${tone.badge}`}>
                {Math.round(info.percent)}%
              </span>
            </div>

            <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800">
              <motion.div
                className={`h-full rounded-full ${tone.bar}`}
                initial={{ width: '0%' }}
                animate={{ width: `${barWidth}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            <div className={`mt-3.5 flex items-center gap-3 rounded-xl px-3.5 py-2.5 ${tone.safeBox}`}>
              <ToneIcon className="h-5 w-5 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className={`text-[11px] font-medium ${tone.safeSub}`}>
                  {overBudget ? 'Anggaran terlampaui' : 'Sisa Aman Harian'}
                </p>
                <p className="text-sm font-extrabold">
                  {overBudget ? (
                    <PrivacyMask hidden={hidden}>{formatRupiah(Math.abs(info.remaining))}</PrivacyMask>
                  ) : (
                    <>
                      <PrivacyMask hidden={hidden}>{formatRupiah(info.safeDaily)}</PrivacyMask>
                      <span className="text-xs font-medium opacity-75"> / hari</span>
                    </>
                  )}
                </p>
              </div>
              <span className="shrink-0 text-right text-[11px] font-medium opacity-80">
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
