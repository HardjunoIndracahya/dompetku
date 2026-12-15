import { motion } from 'framer-motion'
import { formatRupiah } from '../../utils/format'
import { getWalletIcon } from '../../lib/walletIcons'
import { SPRING_SNAPPY } from '../../lib/motion'
import { PrivacyMask } from '../ui/AnimatedAmount'

export default function WalletCard({ wallet, hidden, onSyncBalance }) {
  const { icon: Icon, cls, accentBorder, glow, label } = getWalletIcon(wallet.icon)

  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.96 }}
      transition={SPRING_SNAPPY}
      className={`relative flex w-44 shrink-0 snap-start flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200/80 border-t-2 bg-white/80 p-3.5 shadow-sm backdrop-blur-xl transition-shadow hover:shadow-md dark:border-white/10 dark:bg-zinc-900/70 ${accentBorder}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b ${glow}`}
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${cls}`}>
          <Icon className="h-4 w-4" />
        </div>
        <span className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
          {label}
        </span>
      </div>

      <div className="relative z-10 mt-4">
        <p className="truncate text-xs font-medium text-zinc-500 dark:text-zinc-400">{wallet.name}</p>
        <p
          className={`mt-0.5 truncate text-base font-extrabold tracking-tight tabular-nums ${
            wallet.balance < 0
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-zinc-900 dark:text-zinc-100'
          }`}
        >
          <PrivacyMask hidden={hidden}>{formatRupiah(wallet.balance)}</PrivacyMask>
        </p>
      </div>

      <div className="relative z-10 mt-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onSyncBalance(wallet)}
          className="rounded-full border border-zinc-200/80 bg-zinc-100/80 px-2.5 py-1 text-[10px] font-semibold text-indigo-600 transition-colors hover:border-indigo-500/40 hover:bg-indigo-500/10 dark:border-white/10 dark:bg-zinc-800/80 dark:text-indigo-400 dark:hover:bg-indigo-500/15"
        >
          Samakan
        </button>
        <span className="h-2.5 w-4 rounded-xs border border-zinc-300/80 bg-zinc-200/50 dark:border-white/15 dark:bg-white/5" />
      </div>
    </motion.div>
  )
}
