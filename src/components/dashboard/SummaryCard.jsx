import { Eye, EyeOff } from 'lucide-react'
import { formatCompact, formatRupiah, currentMonthShort } from '../../lib/format'
import Skeleton from '../ui/Skeleton'

export const HIDDEN_MASK = '••••••'

export default function SummaryCard({
  totalBalance,
  totalSaved = 0,
  monthly,
  loading,
  hidden,
  onToggleHidden,
}) {
  const show = (v) => (hidden ? HIDDEN_MASK : v)

  return (
    <section className="relative z-10 mx-4 -mt-14 rounded-3xl bg-white p-5 shadow-lg shadow-gray-200/70">
      <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
        Total saldo
        <button
          onClick={onToggleHidden}
          className="rounded-full p-1 hover:bg-gray-100"
          aria-label={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
        >
          {hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {loading ? (
        <Skeleton className="mt-2 h-9 w-48" />
      ) : (
        <p className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900">
          {show(formatRupiah(totalBalance))}
        </p>
      )}

      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-gray-50 px-3 py-2.5">
          <p className="truncate text-[11px] text-gray-500">Masuk {currentMonthShort()}</p>
          {loading ? (
            <Skeleton className="mt-1 h-4 w-14" />
          ) : (
            <p className="truncate text-sm font-bold text-brand-700">{show(formatCompact(monthly.income))}</p>
          )}
        </div>
        <div className="rounded-xl bg-gray-50 px-3 py-2.5">
          <p className="truncate text-[11px] text-gray-500">Keluar</p>
          {loading ? (
            <Skeleton className="mt-1 h-4 w-14" />
          ) : (
            <p className="truncate text-sm font-bold text-red-500">{show(formatCompact(monthly.expense))}</p>
          )}
        </div>
        <div className="rounded-xl bg-gray-50 px-3 py-2.5">
          <p className="truncate text-[11px] text-gray-500">Ditabung</p>
          {loading ? (
            <Skeleton className="mt-1 h-4 w-14" />
          ) : (
            <p className="truncate text-sm font-bold text-gray-900">{show(formatCompact(totalSaved))}</p>
          )}
        </div>
      </div>
    </section>
  )
}
