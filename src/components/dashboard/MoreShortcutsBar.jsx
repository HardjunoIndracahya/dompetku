import { motion } from 'framer-motion'
import { Handshake, Repeat } from 'lucide-react'
import { SPRING_SNAPPY } from '../../lib/motion'

export default function MoreShortcutsBar({ unpaidDebtsCount, unpaidBillsCount, onOpenDebts, onOpenBills }) {
  return (
    <section className="mx-4 mt-3 grid grid-cols-2 gap-2.5">
      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={SPRING_SNAPPY}
        onClick={onOpenDebts}
        className="flex items-center justify-between gap-2 rounded-2xl border border-gray-100 bg-white px-3.5 py-2.5 text-left shadow-xs transition-shadow hover:shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400">
            <Handshake className="h-3.5 w-3.5" />
          </span>
          <span className="truncate text-xs font-semibold text-gray-800 dark:text-slate-200">
            Utang & Piutang
          </span>
        </div>
        {unpaidDebtsCount > 0 && (
          <span className="shrink-0 rounded-full bg-violet-100 px-1.5 py-0.5 text-[10px] font-bold text-violet-700 dark:bg-violet-950 dark:text-violet-300">
            {unpaidDebtsCount}
          </span>
        )}
      </motion.button>

      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={SPRING_SNAPPY}
        onClick={onOpenBills}
        className="flex items-center justify-between gap-2 rounded-2xl border border-gray-100 bg-white px-3.5 py-2.5 text-left shadow-xs transition-shadow hover:shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
            <Repeat className="h-3.5 w-3.5" />
          </span>
          <span className="truncate text-xs font-semibold text-gray-800 dark:text-slate-200">
            Tagihan Rutin
          </span>
        </div>
        {unpaidBillsCount > 0 && (
          <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
            {unpaidBillsCount}
          </span>
        )}
      </motion.button>
    </section>
  )
}
