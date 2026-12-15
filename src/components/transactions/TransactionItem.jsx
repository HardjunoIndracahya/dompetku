import { motion } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import { getCategoryMeta } from '../../lib/categories'
import { formatRupiah, formatShortDate } from '../../utils/format'
import { isTransferTransaction } from '../../utils/finance'
import { LIST_ITEM, SPRING_SNAPPY } from '../../lib/motion'
import { useAuth } from '../../context/AuthContext'

export default function TransactionItem({ transaction, onEdit, onDelete, showDate = true }) {
  const { customCategories } = useAuth()
  const { icon: Icon, badge } = getCategoryMeta(transaction.category, customCategories)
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
        className={`flex items-center gap-3 px-4 py-3.5 transition-colors ${
          onEdit ? 'cursor-pointer hover:bg-zinc-100/70 active:bg-zinc-200/50 dark:hover:bg-white/[0.03]' : ''
        }`}
      >
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${badge}`}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {transaction.category}
          </p>
          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
        </div>
        <div className="text-right">
          <p
            className={`text-sm font-bold whitespace-nowrap tabular-nums ${
              isTransfer
                ? 'text-sky-600 dark:text-sky-400'
                : isIncome
                  ? 'text-teal-600 dark:text-teal-400'
                  : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {isIncome ? '+' : '-'}
            {formatRupiah(transaction.amount)}
          </p>
          {showDate && (
            <p className="text-[11px] text-zinc-400 tabular-nums dark:text-zinc-500">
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
          className="-mr-1 rounded-xl p-1.5 text-zinc-300 transition-colors hover:bg-rose-500/10 hover:text-rose-500 dark:text-zinc-600 dark:hover:text-rose-400"
          aria-label="Hapus transaksi"
        >
          <Trash2 className="h-4 w-4" />
        </motion.button>
      </div>
    </motion.li>
  )
}
