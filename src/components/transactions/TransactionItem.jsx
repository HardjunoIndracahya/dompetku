import { motion } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import { getCategoryIcon } from '../../lib/categories'
import { formatRupiah, formatShortDate } from '../../utils/format'
import { isTransferTransaction } from '../../utils/finance'
import { LIST_ITEM, SPRING_SNAPPY } from '../../lib/motion'

export default function TransactionItem({ transaction, onEdit, onDelete, showDate = true }) {
  const Icon = getCategoryIcon(transaction.category)
  const isIncome = transaction.type === 'income'
  const isTransfer = isTransferTransaction(transaction)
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
      <div
        role={onEdit ? 'button' : undefined}
        tabIndex={onEdit ? 0 : undefined}
        onClick={() => onEdit?.(transaction)}
        onKeyDown={(e) => {
          if (onEdit && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            onEdit(transaction)
          }
        }}
        className={`flex items-center gap-3 px-4 py-3 transition-colors ${
          onEdit ? 'cursor-pointer hover:bg-gray-50 active:bg-gray-100/80 dark:hover:bg-slate-800/60' : ''
        }`}
      >
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            isTransfer
              ? 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400'
              : 'bg-brand-50 text-brand-700 dark:bg-emerald-950/70 dark:text-emerald-400'
          }`}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-gray-900 dark:text-slate-100">
            {transaction.category}
          </p>
          <p className="truncate text-xs text-gray-500 dark:text-slate-400">{subtitle}</p>
        </div>
        <div className="text-right">
          <p
            className={`text-sm font-bold whitespace-nowrap ${
              isTransfer
                ? 'text-sky-600 dark:text-sky-400'
                : isIncome
                  ? 'text-brand-600 dark:text-emerald-400'
                  : 'text-red-500 dark:text-red-400'
            }`}
          >
            {isIncome ? '+' : '-'}
            {formatRupiah(transaction.amount)}
          </p>
          {showDate && (
            <p className="text-[11px] text-gray-400 dark:text-slate-500">
              {formatShortDate(transaction.transaction_date)}
            </p>
          )}
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          transition={SPRING_SNAPPY}
          onClick={(e) => {
            e.stopPropagation()
            onDelete(transaction)
          }}
          className="-mr-1 rounded-lg p-1.5 text-gray-300 transition-colors hover:bg-red-50 hover:text-red-500 dark:text-slate-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
          aria-label="Hapus transaksi"
        >
          <Trash2 className="h-4 w-4" />
        </motion.button>
      </div>
    </motion.li>
  )
}
