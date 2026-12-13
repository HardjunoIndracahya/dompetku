import { ArrowUpRight, ArrowDownLeft, Sparkles } from 'lucide-react'

function ActionButton({ icon: Icon, label, className, onClick, disabled, title }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`flex flex-col items-center gap-1.5 rounded-2xl py-3.5 text-xs font-bold text-white shadow-[0_4px_0_rgba(0,0,0,0.12)] transition active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20">
        <Icon className="h-4 w-4" />
      </span>
      {label}
    </button>
  )
}

export default function QuickActions({ onExpense, onIncome }) {
  return (
    <div className="mx-4 mt-5 grid grid-cols-3 gap-2.5">
      <ActionButton icon={ArrowUpRight} label="Keluar" className="bg-[#f2675a]" onClick={onExpense} />
      <ActionButton icon={ArrowDownLeft} label="Masuk" className="bg-brand-600" onClick={onIncome} />
      <ActionButton
        icon={Sparkles}
        label="Tanya AI"
        className="bg-violet-500"
        disabled
        title="Segera hadir"
      />
    </div>
  )
}
