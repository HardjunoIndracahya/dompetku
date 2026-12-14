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
    <div className="flex items-center justify-between rounded-2xl bg-white/15 p-1">
      <button
        onClick={() => onChange(addMonths(month, -1))}
        className="rounded-xl p-2 hover:bg-white/15"
        aria-label="Bulan sebelumnya"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <span className="text-sm font-semibold capitalize">{formatMonthYear(month)}</span>
      <button
        onClick={() => onChange(addMonths(month, 1))}
        disabled={isCurrentOrLater}
        className="rounded-xl p-2 hover:bg-white/15 disabled:opacity-30 disabled:hover:bg-transparent"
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
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
        <input
          type="search"
          placeholder="Cari catatan…"
          value={filters.search}
          onChange={(e) => set('search', e.target.value)}
          className={`${inputClass} pr-9 pl-10 [&::-webkit-search-cancel-button]:hidden`}
        />
        {filters.search && (
          <button
            onClick={() => set('search', '')}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-gray-400 hover:bg-gray-100 dark:text-slate-500 dark:hover:bg-slate-700"
            aria-label="Hapus pencarian"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-1 rounded-xl bg-gray-100 p-1 dark:bg-slate-800">
        {TYPES.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => set('type', t.value)}
            className={`rounded-lg py-1.5 text-xs font-semibold transition ${
              filters.type === t.value
                ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-900 dark:text-emerald-300'
                : 'text-gray-500 dark:text-slate-400'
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
          className="w-full rounded-xl border border-gray-200 bg-white px-2.5 py-2 text-xs font-medium text-gray-700 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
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
          className="w-full rounded-xl border border-gray-200 bg-white px-2.5 py-2 text-xs font-medium text-gray-700 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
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
