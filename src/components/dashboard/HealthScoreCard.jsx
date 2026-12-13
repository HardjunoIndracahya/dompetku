import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Activity, ChevronDown, SlidersHorizontal } from 'lucide-react'
import Skeleton from '../ui/Skeleton'
import { calculateFinancialHealth } from '../../utils/finance'
import { SPRING_SNAPPY } from '../../lib/motion'

const TONES = {
  emerald: {
    pill: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
    ring: 'text-emerald-600 dark:text-emerald-400',
    bar: 'bg-emerald-500',
  },
  brand: {
    pill: 'bg-brand-50 text-brand-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    ring: 'text-brand-600 dark:text-emerald-400',
    bar: 'bg-brand-500',
  },
  amber: {
    pill: 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300',
    ring: 'text-amber-600 dark:text-amber-400',
    bar: 'bg-amber-500',
  },
  red: {
    pill: 'bg-red-50 text-red-600 dark:bg-red-950/70 dark:text-red-300',
    ring: 'text-red-500 dark:text-red-400',
    bar: 'bg-red-500',
  },
}

export default function HealthScoreCard({
  monthly,
  totalBalance,
  totalSaved,
  monthlyBudget,
  loading,
  onOpenBudget,
}) {
  const [expanded, setExpanded] = useState(false)

  const health = useMemo(
    () =>
      calculateFinancialHealth({
        monthlyIncome: monthly.income,
        monthlyExpense: monthly.expense,
        totalBalance,
        totalSaved,
        monthlyBudget,
      }),
    [monthly.income, monthly.expense, totalBalance, totalSaved, monthlyBudget],
  )

  const tone = TONES[health.tone]

  if (loading) {
    return (
      <section className="mx-4 mt-5">
        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="h-6 w-12 rounded-full" />
        </div>
      </section>
    )
  }

  return (
    <section className="mx-4 mt-5">
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          className="flex w-full items-center gap-3 p-3.5 text-left transition-colors hover:bg-gray-50/70 dark:hover:bg-slate-800/40"
        >
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone.pill}`}>
            <Activity className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-xs font-semibold text-gray-500 dark:text-slate-400">Skor Keuangan</p>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${tone.pill}`}>
                {health.status}
              </span>
            </div>
            <p className="mt-0.5 text-sm font-extrabold text-gray-900 dark:text-slate-100">
              <span className={tone.ring}>{health.score}</span>
              <span className="text-xs font-medium text-gray-400 dark:text-slate-500"> / 100</span>
            </p>
          </div>
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={SPRING_SNAPPY}
            className="rounded-lg p-1 text-gray-400 dark:text-slate-500"
          >
            <ChevronDown className="h-4 w-4" />
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="details"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="space-y-3 border-t border-gray-100 px-4 pt-3 pb-4 dark:border-slate-800">
                {health.breakdown.map((item) => {
                  const pct = Math.round((item.score / item.max) * 100)
                  return (
                    <div key={item.label}>
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-semibold text-gray-800 dark:text-slate-200">
                          {item.label}
                        </span>
                        <span className="font-bold text-gray-700 dark:text-slate-300">
                          {item.score}/{item.max}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800">
                        <motion.div
                          className={`h-full rounded-full ${tone.bar}`}
                          initial={{ width: '0%' }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-gray-500 dark:text-slate-400">{item.note}</p>
                    </div>
                  )
                })}

                {monthlyBudget <= 0 && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    transition={SPRING_SNAPPY}
                    onClick={onOpenBudget}
                    className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-50 py-2 text-xs font-bold text-brand-700 transition-colors hover:bg-brand-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Atur Anggaran Bulanan
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
