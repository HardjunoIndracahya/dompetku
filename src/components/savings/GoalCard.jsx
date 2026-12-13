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
      className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-emerald-950/70 dark:text-emerald-400">
            <PiggyBank className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-sm font-bold text-gray-900 dark:text-slate-100">{goal.name}</h3>
              {reached && (
                <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  Tercapai
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">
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
          className="-mr-1 rounded-lg p-1.5 text-gray-300 transition-colors hover:bg-red-50 hover:text-red-500 dark:text-slate-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
          aria-label={`Hapus target ${goal.name}`}
        >
          <Trash2 className="h-4 w-4" />
        </motion.button>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-2 text-xs">
          <p className="font-bold text-gray-900 dark:text-slate-100">
            <PrivacyMask hidden={hidden}>{formatRupiah(goal.current_amount)}</PrivacyMask>{' '}
            <span className="font-normal text-gray-400 dark:text-slate-500">
              / <PrivacyMask hidden={hidden}>{formatRupiah(goal.target_amount)}</PrivacyMask>
            </span>
          </p>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">{pctFmt.format(rawPercent)}%</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800">
          <motion.div
            className="h-full rounded-full bg-emerald-500"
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
        className="mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-50 py-2.5 text-xs font-bold text-brand-700 transition-colors hover:bg-brand-100 dark:bg-emerald-950/70 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
      >
        <Plus className="h-4 w-4" />
        Tambah Tabungan
      </motion.button>
    </motion.div>
  )
}
