import { motion } from 'framer-motion'
import { CheckCircle2, PiggyBank, Plus, Trash2 } from 'lucide-react'
import { formatRupiah } from '../../utils/format'
import { LIST_ITEM, SPRING_SNAPPY } from '../../lib/motion'
import { PrivacyMask } from '../ui/AnimatedAmount'

const pctFmt = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })

export default function GoalCard({ goal, hidden, onAddFunds, onDelete }) {
  const rawPercent = goal.target_amount > 0 ? (goal.current_amount / goal.target_amount) * 100 : 0
  const barPercent = Math.min(Math.max(rawPercent, 0), 100)
  const reached = goal.target_amount > 0 && goal.current_amount >= goal.target_amount
  const remaining = Math.max(goal.target_amount - goal.current_amount, 0)

  return (
    <motion.div
      layout
      variants={LIST_ITEM}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, scale: 0.96, height: 0, overflow: 'hidden', transition: { duration: 0.2 } }}
      whileHover={{ y: -2 }}
      transition={SPRING_SNAPPY}
      className="rounded-3xl border border-zinc-200/80 bg-white/80 p-4 shadow-xs backdrop-blur-xl transition-shadow hover:shadow-md dark:border-white/10 dark:bg-zinc-900/70"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            <PiggyBank className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">{goal.name}</h3>
              {reached && (
                <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-teal-500/15 px-2 py-0.5 text-[10px] font-bold text-teal-600 dark:text-teal-400">
                  <CheckCircle2 className="h-3 w-3" />
                  Tercapai
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {reached ? (
                'Target sudah tercapai!'
              ) : (
                <>
                  Kurang <PrivacyMask hidden={hidden}>{formatRupiah(remaining)}</PrivacyMask>
                </>
              )}
            </p>
          </div>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          transition={SPRING_SNAPPY}
          onClick={() => onDelete(goal)}
          className="-mr-1 rounded-xl p-1.5 text-zinc-300 transition-colors hover:bg-rose-500/10 hover:text-rose-500 dark:text-zinc-600 dark:hover:text-rose-400"
          aria-label={`Hapus target ${goal.name}`}
        >
          <Trash2 className="h-4 w-4" />
        </motion.button>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-2 text-xs">
          <p className="font-bold text-zinc-900 tabular-nums dark:text-zinc-100">
            <PrivacyMask hidden={hidden}>{formatRupiah(goal.current_amount)}</PrivacyMask>{' '}
            <span className="font-normal text-zinc-400 dark:text-zinc-500">
              / <PrivacyMask hidden={hidden}>{formatRupiah(goal.target_amount)}</PrivacyMask>
            </span>
          </p>
          <span className="font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
            {pctFmt.format(rawPercent)}%
          </span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-200/70 dark:bg-zinc-800">
          <motion.div
            className={`h-full rounded-full ${reached ? 'bg-teal-500' : 'bg-indigo-500'}`}
            initial={{ width: '0%' }}
            animate={{ width: `${barPercent}%` }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        transition={SPRING_SNAPPY}
        onClick={() => onAddFunds(goal)}
        className="mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-indigo-500/10 py-2.5 text-xs font-bold text-indigo-600 transition-colors hover:bg-indigo-500/20 dark:bg-indigo-500/15 dark:text-indigo-400"
      >
        <Plus className="h-4 w-4" />
        Tambah Tabungan
      </motion.button>
    </motion.div>
  )
}
