import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { SPRING_SHEET, SPRING_SNAPPY } from '../../lib/motion'

/** Spring bottom-sheet modal (mobile) that centers cleanly on wider screens. */
export default function Modal({ open, onClose, title, children, footer }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="absolute inset-0 bg-black/45 backdrop-blur-xs dark:bg-black/65"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.9 }}
            transition={SPRING_SHEET}
            className="relative flex max-h-[85vh] w-full max-w-md flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl dark:border dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-gray-200 sm:hidden dark:bg-slate-700" />
            <div className="flex items-center justify-between px-5 pt-4 pb-3 sm:pt-5">
              <h2 className="text-base font-bold text-gray-900 dark:text-slate-100">{title}</h2>
              <motion.button
                whileTap={{ scale: 0.9 }}
                transition={SPRING_SNAPPY}
                onClick={onClose}
                className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100 dark:text-slate-400 dark:hover:bg-slate-800"
                aria-label="Tutup"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>
            <div className="overflow-y-auto px-5 pb-4">{children}</div>
            {footer && (
              <div className="border-t border-gray-100 px-5 py-4 dark:border-slate-800">{footer}</div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
