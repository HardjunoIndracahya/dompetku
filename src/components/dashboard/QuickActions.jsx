import { motion } from 'framer-motion'
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Camera, Sparkles } from 'lucide-react'
import { SPRING_SNAPPY } from '../../lib/motion'

function DockAction({ icon: Icon, label, iconCls, onClick }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      whileHover={{ y: -2 }}
      transition={SPRING_SNAPPY}
      onClick={onClick}
      className="group flex flex-col items-center gap-1.5"
    >
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200/80 bg-white/80 shadow-xs backdrop-blur-xl transition-all group-hover:border-indigo-500/40 group-hover:shadow-md group-hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-zinc-900/70 ${iconCls}`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">{label}</span>
    </motion.button>
  )
}

export default function QuickActions({ onExpense, onIncome, onTransfer, onScanAI, onAskAI }) {
  return (
    <section className="mx-4 mt-5">
      <div className="grid grid-cols-5 gap-2">
        <DockAction
          icon={ArrowUpRight}
          label="Keluar"
          iconCls="text-rose-600 dark:text-rose-400"
          onClick={onExpense}
        />
        <DockAction
          icon={ArrowDownLeft}
          label="Masuk"
          iconCls="text-teal-600 dark:text-teal-400"
          onClick={onIncome}
        />
        <DockAction
          icon={ArrowLeftRight}
          label="Pindah"
          iconCls="text-indigo-600 dark:text-indigo-400"
          onClick={onTransfer}
        />
        <DockAction
          icon={Camera}
          label="Scan AI"
          iconCls="text-indigo-600 dark:text-indigo-400"
          onClick={onScanAI}
        />
        <DockAction
          icon={Sparkles}
          label="Tanya AI"
          iconCls="text-indigo-600 dark:text-indigo-400"
          onClick={onAskAI}
        />
      </div>
    </section>
  )
}
