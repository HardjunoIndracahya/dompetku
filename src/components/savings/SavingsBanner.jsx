import { Target } from 'lucide-react'
import { formatRupiah } from '../../lib/format'
import { HIDDEN_MASK } from '../dashboard/SummaryCard'

export default function SavingsBanner({ goals, totalSaved, hidden, onOpenTab, onCreate }) {
  const hasGoals = goals.length > 0

  return (
    <section className="mx-4 mt-5">
      <div
        role="button"
        tabIndex={0}
        onClick={onOpenTab}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpenTab()}
        className="flex cursor-pointer items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3.5 shadow-sm transition hover:border-brand-100"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <Target className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-gray-900">
            {hasGoals ? 'Target tabunganmu' : 'Punya impian?'}
          </p>
          <p className="mt-0.5 text-xs leading-snug text-gray-500">
            {hasGoals
              ? `${goals.length} target aktif · Total ${hidden ? HIDDEN_MASK : formatRupiah(totalSaved)}`
              : 'Buat target tabungan pertamamu: dana darurat, liburan, atau gadget baru.'}
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onCreate()
          }}
          className="shrink-0 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-brand-700 transition hover:border-brand-500 hover:bg-brand-50"
        >
          Buat
        </button>
      </div>
    </section>
  )
}
