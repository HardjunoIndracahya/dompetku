import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { SPRING_SHEET, SPRING_SNAPPY } from '../../lib/motion'
import { useMediaQuery } from '../../hooks/useMediaQuery'

/**
 * Multi-device adaptive overlay:
 * - Mobile (< 768px): Bottom-sheet sliding up (y: 100% -> 0) with drag pill.
 * - Tablet & Desktop (>= 768px):
 *   - variant="adaptive" (default): Centered glassmorphic dialog card.
 *   - variant="drawer": Right-side slide-over drawer (x: 100% -> 0).
 */
export default function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  variant = 'adaptive',
  maxWidthClass = 'md:max-w-lg',
}) {
  const isDesktopOrTablet = useMediaQuery('(min-width: 768px)')
  const isDrawer = isDesktopOrTablet && variant === 'drawer'
  const isCenteredDialog = isDesktopOrTablet && variant !== 'drawer'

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

  const containerCls = isDrawer
    ? 'fixed inset-0 z-50 flex justify-end'
    : isCenteredDialog
      ? 'fixed inset-0 z-50 flex items-center justify-center p-4'
      : 'fixed inset-0 z-50 flex items-end justify-center'

  const panelMotion = isDrawer
    ? {
        initial: { x: '100%', opacity: 0.95 },
        animate: { x: 0, opacity: 1 },
        exit: { x: '100%', opacity: 0.95 },
      }
    : isCenteredDialog
      ? {
          initial: { opacity: 0, scale: 0.95, y: 12 },
          animate: { opacity: 1, scale: 1, y: 0 },
          exit: { opacity: 0, scale: 0.96, y: 8 },
        }
      : {
          initial: { y: '100%', opacity: 0.92 },
          animate: { y: 0, opacity: 1 },
          exit: { y: '100%', opacity: 0.92 },
        }

  const panelCls = isDrawer
    ? 'relative flex h-full w-full max-w-md flex-col border-l border-zinc-200/80 bg-white/95 shadow-2xl backdrop-blur-xl sm:rounded-l-3xl dark:border-white/10 dark:bg-zinc-900/95'
    : isCenteredDialog
      ? `relative flex max-h-[85vh] w-full ${maxWidthClass} flex-col rounded-3xl border border-zinc-200/80 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/95`
      : 'relative flex max-h-[85vh] w-full max-w-md flex-col rounded-t-3xl border border-zinc-200/80 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/95'

  return (
    <AnimatePresence>
      {open && (
        <div className={containerCls} role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm dark:bg-black/75"
            onClick={onClose}
          />
          <motion.div {...panelMotion} transition={SPRING_SHEET} className={panelCls}>
            {!isDesktopOrTablet && (
              <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            )}
            <div className="flex items-center justify-between px-5 pt-4 pb-3 md:px-6 md:pt-5">
              <h2 className="text-base font-bold tracking-tight text-zinc-900 md:text-lg dark:text-zinc-100">
                {title}
              </h2>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                transition={SPRING_SNAPPY}
                onClick={onClose}
                className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                aria-label="Tutup"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 pb-4 md:px-6">{children}</div>
            {footer && (
              <div className="border-t border-zinc-200/70 px-5 py-4 md:px-6 dark:border-white/10">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
