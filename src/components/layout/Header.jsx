import { motion } from 'framer-motion'
import { Wallet } from 'lucide-react'
import { useAuth, getDisplayName } from '../../context/AuthContext'
import { getGreeting } from '../../utils/format'
import { SPRING_SNAPPY } from '../../lib/motion'

export default function Header({ onOpenSettings }) {
  const { user } = useAuth()
  const name = getDisplayName(user)

  return (
    <header className="rounded-b-[2rem] bg-brand-600 px-5 pt-6 pb-20 text-white dark:bg-emerald-900">
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold tracking-tight">
          Dompet<span className="text-brand-100">Ku</span>
        </span>
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
          transition={SPRING_SNAPPY}
          onClick={onOpenSettings}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/15 text-sm font-bold uppercase transition-colors hover:bg-white/25"
          aria-label="Pengaturan & Profil"
        >
          {name.charAt(0)}
        </motion.button>
      </div>
      <div className="mt-5 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-xs text-white/80">
            {getGreeting()}, {name}!
          </p>
          <h1 className="mt-1 text-2xl leading-tight font-bold">
            Udah catat
            <br />
            hari ini?
          </h1>
        </div>
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15">
          <Wallet className="h-7 w-7" />
        </div>
      </div>
    </header>
  )
}
