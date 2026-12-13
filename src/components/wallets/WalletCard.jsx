import { motion } from 'framer-motion'
import { formatRupiah } from '../../utils/format'
import { getWalletIcon } from '../../lib/walletIcons'
import { SPRING_SNAPPY } from '../../lib/motion'
import { PrivacyMask } from '../ui/AnimatedAmount'

export default function WalletCard({ wallet, hidden, onSyncBalance }) {
  const { icon: Icon, cls } = getWalletIcon(wallet.icon)
  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.96 }}
      transition={SPRING_SNAPPY}
      className="flex w-36 shrink-0 snap-start flex-col rounded-2xl border border-gray-100 bg-white p-3.5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${cls}`}>
        <Icon className="h-4 w-4" />
      </div>
      <p className="mt-3 truncate text-xs text-gray-500 dark:text-slate-400">{wallet.name}</p>
      <p
        className={`truncate text-sm font-bold ${
          wallet.balance < 0
            ? 'text-red-500 dark:text-red-400'
            : 'text-gray-900 dark:text-slate-100'
        }`}
      >
        <PrivacyMask hidden={hidden}>{formatRupiah(wallet.balance)}</PrivacyMask>
      </p>
      <button
        type="button"
        onClick={() => onSyncBalance(wallet)}
        className="mt-2 self-start text-[11px] font-semibold text-brand-600 hover:underline dark:text-emerald-400"
      >
        Samakan saldo
      </button>
    </motion.div>
  )
}
