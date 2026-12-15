import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Delete } from 'lucide-react'
import { SPRING_SNAPPY } from '../../lib/motion'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

export default function PinNumpad({
  value,
  onChange,
  error = '',
  shakeKey = 0,
  disabled = false,
  leftSlot = null,
}) {
  useEffect(() => {
    if (disabled) return
    function onKeyDown(e) {
      if (e.key >= '0' && e.key <= '9' && value.length < 4) {
        onChange(`${value}${e.key}`)
      } else if (e.key === 'Backspace' && value.length > 0) {
        onChange(value.slice(0, -1))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [value, onChange, disabled])

  function pressDigit(digit) {
    if (disabled || value.length >= 4) return
    onChange(`${value}${digit}`)
  }

  function pressBackspace() {
    if (disabled || value.length === 0) return
    onChange(value.slice(0, -1))
  }

  return (
    <div className="flex flex-col items-center">
      <motion.div
        key={shakeKey}
        animate={shakeKey > 0 ? { x: [0, -10, 10, -8, 8, -4, 0] } : undefined}
        transition={{ duration: 0.35 }}
        className="flex items-center gap-4 py-2"
        aria-label={`${value.length} dari 4 digit PIN dimasukkan`}
      >
        {[0, 1, 2, 3].map((i) => {
          const filled = i < value.length
          return (
            <motion.span
              key={i}
              animate={{
                scale: filled ? 1.15 : 1,
              }}
              transition={SPRING_SNAPPY}
              className={`h-4 w-4 rounded-full border-2 transition-colors ${
                error
                  ? 'border-rose-500 bg-rose-500'
                  : filled
                    ? 'border-indigo-500 bg-indigo-500 shadow-sm shadow-indigo-500/40'
                    : 'border-zinc-300 bg-transparent dark:border-zinc-700'
              }`}
            />
          )
        })}
      </motion.div>

      <div className="mt-1 h-5 text-center">
        {error && <p className="text-xs font-medium text-rose-500 dark:text-rose-400">{error}</p>}
      </div>

      <div className="mt-4 grid w-full max-w-[260px] grid-cols-3 gap-3">
        {KEYS.map((digit) => (
          <motion.button
            key={digit}
            type="button"
            disabled={disabled}
            whileTap={{ scale: 0.9 }}
            transition={SPRING_SNAPPY}
            onClick={() => pressDigit(digit)}
            className="flex h-14 items-center justify-center rounded-2xl border border-zinc-200/80 bg-zinc-100/80 text-xl font-bold text-zinc-900 tabular-nums transition-colors hover:border-indigo-500/40 hover:bg-indigo-500/10 disabled:opacity-50 dark:border-white/10 dark:bg-zinc-800/70 dark:text-zinc-100 dark:hover:bg-indigo-500/15"
          >
            {digit}
          </motion.button>
        ))}

        <div className="flex h-14 items-center justify-center">{leftSlot}</div>

        <motion.button
          type="button"
          disabled={disabled}
          whileTap={{ scale: 0.9 }}
          transition={SPRING_SNAPPY}
          onClick={() => pressDigit('0')}
          className="flex h-14 items-center justify-center rounded-2xl border border-zinc-200/80 bg-zinc-100/80 text-xl font-bold text-zinc-900 tabular-nums transition-colors hover:border-indigo-500/40 hover:bg-indigo-500/10 disabled:opacity-50 dark:border-white/10 dark:bg-zinc-800/70 dark:text-zinc-100 dark:hover:bg-indigo-500/15"
        >
          0
        </motion.button>

        <motion.button
          type="button"
          disabled={disabled || value.length === 0}
          whileTap={{ scale: 0.9 }}
          transition={SPRING_SNAPPY}
          onClick={pressBackspace}
          aria-label="Hapus digit"
          className="flex h-14 items-center justify-center rounded-2xl text-zinc-500 transition-colors hover:bg-zinc-200/70 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          <Delete className="h-5 w-5" />
        </motion.button>
      </div>
    </div>
  )
}
