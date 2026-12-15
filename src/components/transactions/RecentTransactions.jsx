import { AnimatePresence, motion } from 'framer-motion'
import { ReceiptText } from 'lucide-react'
import TransactionItem from './TransactionItem'
import { SectionHeader } from '../wallets/WalletSection'
import Skeleton from '../ui/Skeleton'
import EmptyState from '../ui/EmptyState'
import { useTransactionDelete } from '../../hooks/useTransactionDelete'
import { LIST_STAGGER } from '../../lib/motion'

export function TransactionListSkeleton({ rows = 4 }) {
  return (
    <ul className="divide-y divide-zinc-200/60 dark:divide-white/5">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="flex items-center gap-3 px-4 py-3.5">
          <Skeleton className="h-10 w-10 rounded-2xl" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3 w-40" />
          </div>
          <Skeleton className="h-4 w-16" />
        </li>
      ))}
    </ul>
  )
}

export default function RecentTransactions({ transactions, loading, onEdit, onChanged, onSeeAll }) {
  const { requestDelete, dialog } = useTransactionDelete(onChanged)

  return (
    <section className="mt-6">
      <SectionHeader
        title="Transaksi terbaru"
        action={
          onSeeAll && (
            <button
              onClick={onSeeAll}
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Semua
            </button>
          )
        }
      />
      <div className="mx-4 overflow-hidden rounded-3xl border border-zinc-200/80 bg-white/80 shadow-xs backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70">
        {loading ? (
          <TransactionListSkeleton />
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="Belum ada transaksi"
            description="Catat pengeluaran atau pemasukan pertamamu lewat tombol + di bawah."
          />
        ) : (
          <motion.ul
            variants={LIST_STAGGER}
            initial="hidden"
            animate="visible"
            className="divide-y divide-zinc-200/60 dark:divide-white/5"
          >
            <AnimatePresence initial={false}>
              {transactions.map((t) => (
                <TransactionItem key={t.id} transaction={t} onEdit={onEdit} onDelete={requestDelete} />
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
      </div>
      {dialog}
    </section>
  )
}
