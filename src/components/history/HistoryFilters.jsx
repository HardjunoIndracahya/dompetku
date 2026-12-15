import { useMemo } from 'react'
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { addMonths, formatMonthYear } from '../../utils/format'
import { getMergedCategoryNames } from '../../lib/categories'
import { useAuth } from '../../context/AuthContext'
import { inputClass } from '../ui/Field'

const TYPES = [
  { value: 'all', label: 'Semua' },
  { value: 'income', label: 'Masuk' },
  { value: 'expense', label: 'Keluar' },
]

export function MonthSwitcher({ month, onChange }) {
  const now = new Date()
  const isCurrentOrLater =
    month.getFullYear() > now.getFullYear() ||
    (month.getFullYear() === now.getFullYear() && month.getMonth() >= now.getMonth())

  return (
    <div className="flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white/80 p-1 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70">
      <button
        type="button"
        onClick={() => onChange(addMonths(month, -1))}
        className="rounded-xl p-2 text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/10"
        aria-label="Bulan sebelumnya"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <span className="text-sm font-bold text-zinc-900 capitalize dark:text-zinc-100">
        {formatMonthYear(month)}
      </span>
      <button
        type="button"
        onClick={() => onChange(addMonths(month, 1))}
        disabled={isCurrentOrLater}
        className="rounded-xl p-2 text-zinc-600 transition-colors hover:bg-zinc-100 disabled:opacity-30 disabled:hover:bg-transparent dark:text-zinc-300 dark:hover:bg-white/10"
        aria-label="Bulan berikutnya"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  )
}

export default function HistoryFilters({ filters, onChange, wallets }) {
  const { customCategories } = useAuth()
  const set = (key, value) => onChange({ ...filters, [key]: value })

  const categoryOptions = useMemo(() => {
    const merged = getMergedCategoryNames(customCategories)
    return [...merged, 'Utang & Piutang', 'Transfer']
  }, [customCategories])

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
        <input
          type="search"
          placeholder="Cari catatan…"
          value={filters.search}
          onChange={(e) => set('search', e.target.value)}
          className={`${inputClass} pr-9 pl-10 [&::-webkit-search-cancel-button]:hidden`}
        />
        {filters.search && (
          <button
            type="button"
            onClick={() => set('search', '')}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-zinc-400 hover:bg-zinc-100 dark:text-zinc-500 dark:hover:bg-zinc-800"
            aria-label="Hapus pencarian"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-zinc-100 p-1 dark:bg-zinc-950/70">
        {TYPES.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => set('type', t.value)}
            className={`rounded-xl py-1.5 text-xs font-semibold transition ${
              filters.type === t.value
                ? 'bg-white text-indigo-600 shadow-xs dark:bg-zinc-800 dark:text-indigo-400'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <select
          value={filters.walletId}
          onChange={(e) => set('walletId', e.target.value)}
          className="w-full rounded-2xl border border-zinc-200/90 bg-white px-3 py-2.5 text-xs font-medium text-zinc-700 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-zinc-950/70 dark:text-zinc-200"
          aria-label="Filter dompet"
        >
          <option value="all">Semua dompet</option>
          {wallets.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>

        <select
          value={filters.category}
          onChange={(e) => set('category', e.target.value)}
          className="w-full rounded-2xl border border-zinc-200/90 bg-white px-3 py-2.5 text-xs font-medium text-zinc-700 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-zinc-950/70 dark:text-zinc-200"
          aria-label="Filter kategori"
        >
          <option value="all">Semua kategori</option>
          {categoryOptions.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
