import { motion } from 'framer-motion'
import { Handshake, Repeat } from 'lucide-react'
import { SPRING_SNAPPY } from '../../lib/motion'

export default function MoreShortcutsBar({
  unpaidDebtsCount,
  unpaidBillsCount,
  onOpenDebts,
  onOpenBills,
}) {
  return (
    <section className="mx-4 mt-3 grid grid-cols-2 gap-2.5">
      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={SPRING_SNAPPY}
        onClick={onOpenDebts}
        className="flex items-center justify-between gap-2 rounded-2xl border border-zinc-200/80 bg-white/80 px-3.5 py-2.5 text-left backdrop-blur-xl transition-colors hover:border-indigo-500/30 dark:border-white/10 dark:bg-zinc-900/70"
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            <Handshake className="h-3.5 w-3.5" />
          </span>
          <span className="truncate text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            Utang & Piutang
          </span>
        </div>
        {unpaidDebtsCount > 0 && (
          <span className="shrink-0 rounded-full bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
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
        className="flex items-center justify-between gap-2 rounded-2xl border border-zinc-200/80 bg-white/80 px-3.5 py-2.5 text-left backdrop-blur-xl transition-colors hover:border-amber-500/30 dark:border-white/10 dark:bg-zinc-900/70"
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
            <Repeat className="h-3.5 w-3.5" />
          </span>
          <span className="truncate text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            Tagihan Rutin
          </span>
        </div>
        {unpaidBillsCount > 0 && (
          <span className="shrink-0 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-600 tabular-nums dark:text-amber-400">
            {unpaidBillsCount}
          </span>
        )}
      </motion.button>
    </section>
  )
}
