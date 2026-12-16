import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Download, ReceiptText, SearchX } from 'lucide-react'
import HistoryFilters, { MonthSwitcher } from '../components/history/HistoryFilters'
import TransactionItem from '../components/transactions/TransactionItem'
import { TransactionListSkeleton } from '../components/transactions/RecentTransactions'
import EmptyState from '../components/ui/EmptyState'
import { AnimatedAmount } from '../components/ui/AnimatedAmount'
import { useMonthTransactions } from '../hooks/useMonthTransactions'
import { useTransactionDelete } from '../hooks/useTransactionDelete'
import { useToast } from '../context/ToastContext'
import { formatCompact, formatLongDate, formatRupiah, monthKey } from '../utils/format'
import { isTransferTransaction } from '../utils/finance'
import { exportTransactionsToCsv } from '../utils/csv'
import { LIST_STAGGER, SPRING_SNAPPY } from '../lib/motion'

const DEFAULT_FILTERS = { type: 'all', walletId: 'all', category: 'all', search: '' }

function groupByDate(rows) {
  const groups = []
  const index = new Map()
  for (const t of rows) {
    const key = String(t.transaction_date).slice(0, 10)
    if (!index.has(key)) {
      const g = { date: key, items: [], net: 0 }
      index.set(key, g)
      groups.push(g)
    }
    const g = index.get(key)
    g.items.push(t)
    if (!isTransferTransaction(t)) {
      g.net += t.type === 'income' ? t.amount : -t.amount
    }
  }
  return groups
}

export default function HistoryPage({
  wallets,
  version,
  initialSearch = '',
  onClearInitialSearch,
  onEdit,
  onChanged,
}) {
  const toast = useToast()
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    search: initialSearch || '',
  }))
  const { rows, loading, reload } = useMonthTransactions(month, version)
  const { requestDelete, dialog } = useTransactionDelete(() => {
    reload()
    onChanged()
  })

  useEffect(() => {
    if (initialSearch) {
      setFilters((f) => ({ ...f, search: initialSearch }))
      onClearInitialSearch?.()
    }
  }, [initialSearch, onClearInitialSearch])

  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase()
    return rows.filter(
      (t) =>
        (filters.type === 'all' || t.type === filters.type) &&
        (filters.walletId === 'all' || t.wallet_id === filters.walletId) &&
        (filters.category === 'all' || t.category === filters.category) &&
        (!q || (t.note ?? '').toLowerCase().includes(q)),
    )
  }, [rows, filters])

  const groups = useMemo(() => groupByDate(filtered), [filtered])
  const totals = useMemo(
    () =>
      filtered.reduce(
        (acc, t) => {
          if (isTransferTransaction(t)) return acc
          acc[t.type] += t.amount
          return acc
        },
        { income: 0, expense: 0 },
      ),
    [filtered],
  )

  const hasActiveFilters =
    filters.type !== 'all' ||
    filters.walletId !== 'all' ||
    filters.category !== 'all' ||
    filters.search.trim() !== ''

  function handleExportCsv() {
    if (filtered.length === 0) {
      toast.info('Tidak ada transaksi untuk diekspor.')
      return
    }
    const filename = `dompetku-riwayat-${monthKey(month)}.csv`
    exportTransactionsToCsv(filtered, filename)
    toast.success(`${filtered.length} transaksi diekspor ke CSV.`)
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 md:text-2xl dark:text-zinc-100">
            Riwayat Transaksi
          </h1>
          <p className="text-xs text-zinc-500 md:text-sm dark:text-zinc-400">
            Ketuk transaksi untuk edit atau hapus
          </p>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={SPRING_SNAPPY}
          onClick={handleExportCsv}
          disabled={loading || filtered.length === 0}
          className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-xs font-bold text-indigo-600 transition-colors hover:bg-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-40 dark:text-indigo-400"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </motion.button>
      </header>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[330px_minmax(0,1fr)] lg:items-start lg:gap-6">
        {/* Left Filter & Summary Panel (sticky on desktop) */}
        <div className="space-y-4 lg:sticky lg:top-8">
          <MonthSwitcher month={month} onChange={setMonth} />

          <motion.section
            whileHover={{ y: -2 }}
            transition={SPRING_SNAPPY}
            className="rounded-3xl border border-zinc-200/80 bg-white/80 p-4 shadow-xs backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70"
          >
            <HistoryFilters filters={filters} onChange={setFilters} wallets={wallets} />
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-zinc-200/60 bg-zinc-100/70 px-3.5 py-2.5 dark:border-white/5 dark:bg-zinc-950/60">
                <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Masuk</p>
                <p className="mt-0.5 text-sm font-bold text-teal-600 tabular-nums dark:text-teal-400">
                  <AnimatedAmount value={totals.income} formatter={formatCompact} animateOnMount={false} />
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-200/60 bg-zinc-100/70 px-3.5 py-2.5 dark:border-white/5 dark:bg-zinc-950/60">
                <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Keluar</p>
                <p className="mt-0.5 text-sm font-bold text-rose-600 tabular-nums dark:text-rose-400">
                  <AnimatedAmount value={totals.expense} formatter={formatCompact} animateOnMount={false} />
                </p>
              </div>
            </div>
          </motion.section>
        </div>

        {/* Right Transaction Groups Feed */}
        <div className="min-w-0 space-y-4">
          {loading ? (
            <div className="overflow-hidden rounded-3xl border border-zinc-200/80 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70">
              <TransactionListSkeleton rows={6} />
            </div>
          ) : groups.length === 0 ? (
            <div className="rounded-3xl border border-zinc-200/80 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70">
              {hasActiveFilters ? (
                <EmptyState
                  icon={SearchX}
                  title="Tidak ada transaksi yang cocok"
                  description="Coba ubah filter atau kata kunci pencarian."
                  action={
                    <button
                      onClick={() => setFilters(DEFAULT_FILTERS)}
                      className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Reset filter
                    </button>
                  }
                />
              ) : (
                <EmptyState
                  icon={ReceiptText}
                  title="Belum ada transaksi di bulan ini"
                  description="Transaksi yang kamu catat akan muncul di sini."
                />
              )}
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {groups.map((g) => (
                <motion.section
                  key={g.date}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                  <div className="mb-1.5 flex items-center justify-between px-1">
                    <h2 className="text-xs font-semibold text-zinc-500 md:text-sm dark:text-zinc-400">
                      {formatLongDate(g.date)}
                    </h2>
                    <span
                      className={`text-xs font-bold tabular-nums md:text-sm ${
                        g.net >= 0
                          ? 'text-teal-600 dark:text-teal-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {g.net >= 0 ? '+' : ''}
                      {formatRupiah(g.net)}
                    </span>
                  </div>
                  <motion.ul
                    variants={LIST_STAGGER}
                    initial="hidden"
                    animate="visible"
                    className="divide-y divide-zinc-200/60 overflow-hidden rounded-3xl border border-zinc-200/80 bg-white/80 shadow-xs backdrop-blur-xl dark:divide-white/5 dark:border-white/10 dark:bg-zinc-900/70"
                  >
                    <AnimatePresence initial={false}>
                      {g.items.map((t) => (
                        <TransactionItem
                          key={t.id}
                          transaction={t}
                          onEdit={onEdit}
                          onDelete={requestDelete}
                          showDate={false}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.ul>
                </motion.section>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>

      {dialog}
    </div>
  )
}
