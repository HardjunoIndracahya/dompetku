import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ReceiptText } from 'lucide-react'
import TransactionItem from './TransactionItem'
import { SectionHeader } from '../wallets/WalletSection'
import Skeleton from '../ui/Skeleton'
import EmptyState from '../ui/EmptyState'
import { useTransactionDelete } from '../../hooks/useTransactionDelete'
import { LIST_STAGGER } from '../../lib/motion'

const FILTERS = [
  { value: 'all', label: 'Semua' },
  { value: 'expense', label: 'Keluar' },
  { value: 'income', label: 'Masuk' },
]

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
  const [filter, setFilter] = useState('all')

  const visible = useMemo(() => {
    if (filter === 'all') return transactions
    return transactions.filter((t) => t.type === filter)
  }, [transactions, filter])

  return (
    <section>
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

      {!loading && transactions.length > 0 && (
        <div className="mb-2.5 flex items-center gap-1.5">
          {FILTERS.map((f) => {
            const active = filter === f.value
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'border border-zinc-200/80 bg-white/70 text-zinc-500 hover:text-zinc-900 dark:border-white/10 dark:bg-zinc-900/70 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                {f.label}
              </button>
            )
          })}
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-zinc-200/80 bg-white/80 shadow-xs backdrop-blur-xl transition-all lg:hover:border-white/20 dark:border-white/10 dark:bg-zinc-900/70">
        {loading ? (
          <TransactionListSkeleton />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title={filter === 'all' ? 'Belum ada transaksi' : 'Tidak ada transaksi di filter ini'}
            description={
              filter === 'all'
                ? 'Catat pengeluaran atau pemasukan pertamamu lewat tombol +.'
                : 'Coba pilih filter Semua untuk melihat seluruh transaksi terbaru.'
            }
          />
        ) : (
          <motion.ul
            variants={LIST_STAGGER}
            initial="hidden"
            animate="visible"
            className="divide-y divide-zinc-200/60 dark:divide-white/5"
          >
            <AnimatePresence initial={false}>
              {visible.map((t) => (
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
