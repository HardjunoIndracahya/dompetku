import { Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { SPRING_SNAPPY } from '../../lib/motion'

const VARIANTS = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 disabled:bg-brand-600/60 dark:bg-emerald-600 dark:hover:bg-emerald-500',
  expense: 'bg-[#f2675a] text-white hover:bg-[#e05547] disabled:bg-[#f2675a]/60',
  danger: 'bg-red-500 text-white hover:bg-red-600 disabled:bg-red-500/60',
  outline:
    'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
  ghost: 'text-gray-600 hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-800',
}

export default function Button({
  variant = 'primary',
  loading = false,
  className = '',
  children,
  disabled,
  ...props
}) {
  const isDisabled = disabled || loading
  return (
    <motion.button
      whileTap={isDisabled ? undefined : { scale: 0.96 }}
      transition={SPRING_SNAPPY}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </motion.button>
  )
}
