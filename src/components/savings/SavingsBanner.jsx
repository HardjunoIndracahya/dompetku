import { motion } from 'framer-motion'
import { Target } from 'lucide-react'
import { formatRupiah } from '../../utils/format'
import { SPRING_SNAPPY } from '../../lib/motion'
import { PrivacyMask } from '../ui/AnimatedAmount'

export default function SavingsBanner({ goals, totalSaved, hidden, onOpenTab, onCreate }) {
  const hasGoals = goals.length > 0

  return (
    <section className="mx-4 mt-5">
      <motion.div
        role="button"
        tabIndex={0}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        transition={SPRING_SNAPPY}
        onClick={onOpenTab}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpenTab()}
        className="flex cursor-pointer items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3.5 shadow-sm transition-colors hover:border-brand-100 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-900"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
          <Target className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-gray-900 dark:text-slate-100">
            {hasGoals ? 'Target tabunganmu' : 'Punya impian?'}
          </p>
          <p className="mt-0.5 text-xs leading-snug text-gray-500 dark:text-slate-400">
            {hasGoals ? (
              <>
                {goals.length} target aktif · Total{' '}
                <PrivacyMask hidden={hidden}>{formatRupiah(totalSaved)}</PrivacyMask>
              </>
            ) : (
              'Buat target tabungan pertamamu: dana darurat, liburan, atau gadget baru.'
            )}
          </p>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={SPRING_SNAPPY}
          onClick={(e) => {
            e.stopPropagation()
            onCreate()
          }}
          className="shrink-0 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-brand-700 transition-colors hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-800 dark:text-emerald-400 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/50"
        >
          Buat
        </motion.button>
      </motion.div>
    </section>
  )
}
