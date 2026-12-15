import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import { SPRING_SNAPPY } from '../../lib/motion'

export default function AiQuickAddBar({ onOpenAiText }) {
  return (
    <section className="mx-4 mt-4">
      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        transition={SPRING_SNAPPY}
        onClick={onOpenAiText}
        className="flex w-full items-center gap-3 rounded-2xl border border-indigo-500/20 bg-white/80 px-3.5 py-3 text-left shadow-xs backdrop-blur-xl transition-all hover:border-indigo-500/40 hover:shadow-md hover:shadow-indigo-500/10 dark:bg-zinc-900/70"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-500/30">
          <Sparkles className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold text-zinc-900 dark:text-zinc-100">
            Catat Cepat pakai AI
          </span>
          <span className="block truncate text-[11px] text-zinc-500 dark:text-zinc-400">
            Ketik “Makan ayam geprek 18rb pakai BCA”...
          </span>
        </span>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
          <ArrowRight className="h-4 w-4" />
        </span>
      </motion.button>
    </section>
  )
}
