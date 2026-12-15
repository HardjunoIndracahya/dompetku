import { Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { SPRING_SNAPPY } from '../../lib/motion'

const VARIANTS = {
  primary:
    'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20 hover:bg-indigo-500 disabled:bg-indigo-600/50',
  income:
    'bg-teal-600 text-white shadow-sm shadow-teal-500/20 hover:bg-teal-500 disabled:bg-teal-600/50',
  expense:
    'bg-rose-600 text-white shadow-sm shadow-rose-500/20 hover:bg-rose-500 disabled:bg-rose-600/50',
  danger:
    'bg-rose-600 text-white shadow-sm shadow-rose-500/20 hover:bg-rose-500 disabled:bg-rose-600/50',
  outline:
    'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-800/70 dark:text-zinc-200 dark:hover:bg-zinc-800',
  ghost: 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800',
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
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${VARIANTS[variant] ?? VARIANTS.primary} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </motion.button>
  )
}
