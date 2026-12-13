import { motion } from 'framer-motion'
import { ArrowUpRight, ArrowDownLeft, Sparkles } from 'lucide-react'
import { SPRING_SNAPPY } from '../../lib/motion'

function ActionButton({ icon: Icon, label, className, onClick, disabled, title }) {
  return (
    <motion.button
      type="button"
      whileTap={disabled ? undefined : { scale: 0.96 }}
      whileHover={disabled ? undefined : { y: -2 }}
      transition={SPRING_SNAPPY}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`flex flex-col items-center gap-1.5 rounded-2xl py-3.5 text-xs font-bold text-white shadow-[0_4px_0_rgba(0,0,0,0.12)] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20">
        <Icon className="h-4 w-4" />
      </span>
      {label}
    </motion.button>
  )
}

export default function QuickActions({ onExpense, onIncome, onAskAI }) {
  return (
    <div className="mx-4 mt-5 grid grid-cols-3 gap-2.5">
      <ActionButton icon={ArrowUpRight} label="Keluar" className="bg-[#f2675a]" onClick={onExpense} />
      <ActionButton icon={ArrowDownLeft} label="Masuk" className="bg-brand-600" onClick={onIncome} />
      <ActionButton icon={Sparkles} label="Tanya AI" className="bg-violet-500" onClick={onAskAI} />
    </div>
  )
}
