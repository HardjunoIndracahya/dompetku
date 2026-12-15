import { motion } from 'framer-motion'
import { Bell } from 'lucide-react'
import { useAuth, getDisplayName } from '../../context/AuthContext'
import { SPRING_SNAPPY } from '../../lib/motion'

export default function Header({ onOpenSettings, dueBillsCount = 0, onOpenBills }) {
  const { user } = useAuth()
  const name = getDisplayName(user)

  return (
    <header className="flex items-center justify-between gap-3 px-4 pt-5 pb-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="truncate text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Halo, {name}
          </h1>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            DompetKu
          </span>
        </div>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          Pantau arus kasmu dengan tenang
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        {dueBillsCount > 0 && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            transition={SPRING_SNAPPY}
            onClick={onOpenBills}
            aria-label={`${dueBillsCount} tagihan jatuh tempo`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-600 transition-colors hover:bg-amber-500/15 dark:text-amber-400"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-zinc-950 tabular-nums">
              {dueBillsCount}
            </span>
          </motion.button>
        )}

        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          whileHover={{ scale: 1.04 }}
          transition={SPRING_SNAPPY}
          onClick={onOpenSettings}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-sm font-bold text-white uppercase ring-2 ring-indigo-500/50 ring-offset-2 ring-offset-[#F4F4F5] transition-shadow hover:ring-indigo-500 dark:bg-zinc-800 dark:ring-offset-[#09090B]"
          aria-label="Pengaturan & Profil"
        >
          {name.charAt(0)}
        </motion.button>
      </div>
    </header>
  )
}
