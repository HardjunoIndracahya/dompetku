import { motion } from 'framer-motion'
import { Camera, Sparkles } from 'lucide-react'
import { SPRING_SNAPPY } from '../../lib/motion'

export default function AiQuickAddBar({ onOpenAiText, onOpenScanReceipt }) {
  return (
    <section className="mx-4 mt-4 flex gap-2">
      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        transition={SPRING_SNAPPY}
        onClick={onOpenAiText}
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 via-white to-emerald-50/70 px-3.5 py-2.5 text-left shadow-sm transition-shadow hover:shadow-md dark:border-violet-900/50 dark:from-violet-950/50 dark:via-slate-900 dark:to-emerald-950/40"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-500 text-white shadow-sm shadow-violet-300/50 dark:shadow-none">
          <Sparkles className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold text-gray-900 dark:text-slate-100">
            Catat Cepat AI
          </span>
          <span className="block truncate text-[11px] text-gray-500 dark:text-slate-400">
            “Ayam geprek 18rb BCA”...
          </span>
        </span>
      </motion.button>

      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.95 }}
        transition={SPRING_SNAPPY}
        onClick={onOpenScanReceipt}
        className="flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl border border-emerald-100 bg-emerald-50/90 px-3.5 py-2 text-[11px] font-bold text-emerald-700 shadow-sm transition-shadow hover:shadow-md dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300"
        aria-label="Scan Struk AI"
      >
        <Camera className="h-4 w-4" />
        <span>Scan Struk</span>
      </motion.button>
    </section>
  )
}
