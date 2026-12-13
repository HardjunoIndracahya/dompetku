import { motion } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import { getCategoryIcon } from '../../lib/categories'
import { formatRupiah, formatShortDate } from '../../lib/format'
import { LIST_ITEM, SPRING_SNAPPY } from '../../lib/motion'

export default function TransactionItem({ transaction, onDelete, showDate = true }) {
  const Icon = getCategoryIcon(transaction.category)
  const isIncome = transaction.type === 'income'
  const walletName = transaction.wallets?.name ?? 'Dompet terhapus'
  const subtitle = [transaction.note, walletName].filter(Boolean).join(' · ')

  return (
    <motion.li
      layout
      variants={LIST_ITEM}
      initial="hidden"
      animate="visible"
      exit={{
        opacity: 0,
        height: 0,
        transition: { duration: 0.2, ease: 'easeInOut' },
      }}
      className="group overflow-hidden"
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-gray-900">{transaction.category}</p>
          <p className="truncate text-xs text-gray-500">{subtitle}</p>
        </div>
        <div className="text-right">
          <p className={`text-sm font-bold whitespace-nowrap ${isIncome ? 'text-brand-600' : 'text-red-500'}`}>
            {isIncome ? '+' : '-'}
            {formatRupiah(transaction.amount)}
          </p>
          {showDate && (
            <p className="text-[11px] text-gray-400">{formatShortDate(transaction.transaction_date)}</p>
          )}
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          transition={SPRING_SNAPPY}
          onClick={() => onDelete(transaction)}
          className="-mr-1 rounded-lg p-1.5 text-gray-300 transition-colors hover:bg-red-50 hover:text-red-500"
          aria-label="Hapus transaksi"
        >
          <Trash2 className="h-4 w-4" />
        </motion.button>
      </div>
    </motion.li>
  )
}
