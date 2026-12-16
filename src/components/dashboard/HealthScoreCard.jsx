import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Activity, ChevronDown, SlidersHorizontal } from 'lucide-react'
import Skeleton from '../ui/Skeleton'
import { calculateFinancialHealth } from '../../utils/finance'
import { SPRING_SNAPPY } from '../../lib/motion'

const TONES = {
  emerald: {
    pill: 'bg-teal-500/15 text-teal-600 dark:text-teal-400',
    ring: 'text-teal-600 dark:text-teal-400',
    bar: 'bg-teal-500',
  },
  brand: {
    pill: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
    ring: 'text-indigo-600 dark:text-indigo-400',
    bar: 'bg-indigo-500',
  },
  amber: {
    pill: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    ring: 'text-amber-600 dark:text-amber-400',
    bar: 'bg-amber-500',
  },
  red: {
    pill: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
    ring: 'text-rose-600 dark:text-rose-400',
    bar: 'bg-rose-500',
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

  const tone = TONES[health.tone] ?? TONES.brand

  if (loading) {
    return (
      <section>
        <div className="flex items-center gap-3 rounded-3xl border border-zinc-200/80 bg-white/80 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70">
          <Skeleton className="h-10 w-10 rounded-2xl" />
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
    <section>
      <div className="overflow-hidden rounded-3xl border border-zinc-200/80 bg-white/80 shadow-xs backdrop-blur-xl transition-all lg:hover:-translate-y-0.5 lg:hover:border-white/20 lg:hover:shadow-md lg:hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-zinc-900/70">
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-zinc-100/60 dark:hover:bg-white/[0.03]"
        >
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${tone.pill}`}>
            <Activity className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Skor Keuangan</p>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${tone.pill}`}>
                {health.status}
              </span>
            </div>
            <p className="mt-0.5 text-sm font-extrabold text-zinc-900 tabular-nums dark:text-zinc-100">
              <span className={tone.ring}>{health.score}</span>
              <span className="text-xs font-medium text-zinc-400 dark:text-zinc-500"> / 100</span>
            </p>
          </div>
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={SPRING_SNAPPY}
            className="rounded-lg p-1 text-zinc-400 dark:text-zinc-500"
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
              <div className="space-y-3 border-t border-zinc-200/70 px-4 pt-3 pb-4 dark:border-white/5">
                {health.breakdown.map((item) => {
                  const pct = Math.round((item.score / item.max) * 100)
                  return (
                    <div key={item.label}>
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                          {item.label}
                        </span>
                        <span className="font-bold text-zinc-700 tabular-nums dark:text-zinc-300">
                          {item.score}/{item.max}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-200/70 dark:bg-zinc-800">
                        <motion.div
                          className={`h-full rounded-full ${tone.bar}`}
                          initial={{ width: '0%' }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">{item.note}</p>
                    </div>
                  )
                })}

                {monthlyBudget <= 0 && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    transition={SPRING_SNAPPY}
                    onClick={onOpenBudget}
                    className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-indigo-500/10 py-2.5 text-xs font-bold text-indigo-600 transition-colors hover:bg-indigo-500/20 dark:text-indigo-400"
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
