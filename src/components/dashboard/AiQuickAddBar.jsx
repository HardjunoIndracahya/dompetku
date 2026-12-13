import { motion } from 'framer-motion'
import { Sparkles, ArrowRight } from 'lucide-react'
import { SPRING_SNAPPY } from '../../lib/motion'

export default function AiQuickAddBar({ onOpen }) {
  return (
    <section className="mx-4 mt-4">
      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        transition={SPRING_SNAPPY}
        onClick={onOpen}
        className="flex w-full items-center gap-3 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 via-white to-emerald-50/70 px-3.5 py-3 text-left shadow-sm transition-shadow hover:shadow-md dark:border-violet-900/50 dark:from-violet-950/50 dark:via-slate-900 dark:to-emerald-950/40"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500 text-white shadow-sm shadow-violet-300/50 dark:shadow-none">
          <Sparkles className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold text-gray-900 dark:text-slate-100">
            Catat Cepat pakai AI
          </span>
          <span className="block truncate text-[11px] text-gray-500 dark:text-slate-400">
            Ketik “Makan geprek 18rb pakai BCA”...
          </span>
        </span>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-violet-600 shadow-xs dark:bg-slate-800 dark:text-violet-400">
          <ArrowRight className="h-4 w-4" />
        </span>
      </motion.button>
    </section>
  )
}
