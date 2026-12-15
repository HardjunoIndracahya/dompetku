import { useEffect } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { formatRupiah } from '../../utils/format'

export const HIDDEN_MASK = '••••••'

/**
 * Smoothly rolls a numeric amount from its previous value to `value`
 * without triggering React re-renders on each frame. Always tabular-nums.
 */
export function AnimatedAmount({
  value,
  formatter = formatRupiah,
  animateOnMount = true,
  className = '',
}) {
  const numeric = Number(value) || 0
  const mv = useMotionValue(animateOnMount ? 0 : numeric)
  const display = useTransform(mv, (latest) => formatter(Math.round(latest)))

  useEffect(() => {
    const controls = animate(mv, numeric, {
      duration: 0.35,
      ease: [0.22, 1, 0.36, 1],
    })
    return () => controls.stop()
  }, [mv, numeric])

  return <motion.span className={`tabular-nums ${className}`}>{display}</motion.span>
}

/**
 * Smooth blur + opacity transition when hiding or revealing sensitive amounts.
 */
export function PrivacyMask({ hidden, mask = HIDDEN_MASK, children, className = '' }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {hidden ? (
        <motion.span
          key="hidden"
          initial={{ opacity: 0, filter: 'blur(6px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, filter: 'blur(6px)' }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className={`inline-block tabular-nums ${className}`}
        >
          {mask}
        </motion.span>
      ) : (
        <motion.span
          key="visible"
          initial={{ opacity: 0, filter: 'blur(6px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, filter: 'blur(6px)' }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className={`inline-block tabular-nums ${className}`}
        >
          {children}
        </motion.span>
      )}
    </AnimatePresence>
  )
}
