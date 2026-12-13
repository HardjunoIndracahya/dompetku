import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { WifiOff } from 'lucide-react'
import { SPRING_SNAPPY } from '../../lib/motion'

export default function OfflineBanner() {
  const [offline, setOffline] = useState(() => (typeof navigator !== 'undefined' ? !navigator.onLine : false))

  useEffect(() => {
    const onOffline = () => setOffline(true)
    const onOnline = () => setOffline(false)
    window.addEventListener('offline', onOffline)
    window.addEventListener('online', onOnline)
    return () => {
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('online', onOnline)
    }
  }, [])

  return (
    <AnimatePresence>
      {offline && (
        <motion.div
          role="alert"
          initial={{ opacity: 0, y: -28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -28 }}
          transition={SPRING_SNAPPY}
          className="sticky top-0 z-50 mx-auto flex max-w-md items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-xs font-semibold text-white shadow-md dark:bg-amber-600"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" />
          <span>Kamu sedang offline. Periksa koneksi internetmu.</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
