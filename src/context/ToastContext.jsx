import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import { SPRING_SNAPPY } from '../lib/motion'

const ToastContext = createContext(null)

const STYLES = {
  success: {
    icon: CheckCircle2,
    cls: 'border border-teal-500/30 bg-zinc-900/95 text-zinc-100 backdrop-blur-xl',
    iconCls: 'text-teal-400',
  },
  error: {
    icon: AlertCircle,
    cls: 'border border-rose-500/30 bg-zinc-900/95 text-zinc-100 backdrop-blur-xl',
    iconCls: 'text-rose-400',
  },
  info: {
    icon: Info,
    cls: 'border border-indigo-500/30 bg-zinc-900/95 text-zinc-100 backdrop-blur-xl',
    iconCls: 'text-indigo-400',
  },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  const push = useCallback(
    (type, message, duration = 3500) => {
      const id = ++idRef.current
      setToasts((t) => [...t.slice(-2), { id, type, message }])
      setTimeout(() => dismiss(id), duration)
    },
    [dismiss],
  )

  const api = useMemo(
    () => ({
      success: (m) => push('success', m),
      error: (m) => push('error', typeof m === 'string' ? m : m?.message || 'Terjadi kesalahan', 5000),
      info: (m) => push('info', m),
    }),
    [push],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-3 z-[100] mx-auto flex max-w-md flex-col gap-2 px-4 md:left-auto md:right-4 md:mx-0 md:w-96">
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const { icon: Icon, cls, iconCls } = STYLES[t.type]
            return (
              <motion.div
                key={t.id}
                layout
                role="status"
                initial={{ opacity: 0, y: -24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.96, transition: { duration: 0.16 } }}
                transition={SPRING_SNAPPY}
                className={`pointer-events-auto flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm shadow-2xl ${cls}`}
              >
                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconCls}`} />
                <p className="flex-1 text-xs leading-relaxed font-medium">{t.message}</p>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.85 }}
                  onClick={() => dismiss(t.id)}
                  aria-label="Tutup"
                  className="text-zinc-400 hover:text-zinc-200"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}
