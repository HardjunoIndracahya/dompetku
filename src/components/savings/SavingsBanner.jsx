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
        className="flex cursor-pointer items-center gap-3 rounded-3xl border border-zinc-200/80 bg-white/80 p-4 shadow-xs backdrop-blur-xl transition-colors hover:border-indigo-500/30 dark:border-white/10 dark:bg-zinc-900/70"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
          <Target className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            {hasGoals ? 'Target tabunganmu' : 'Punya impian?'}
          </p>
          <p className="mt-0.5 text-xs leading-snug text-zinc-500 dark:text-zinc-400">
            {hasGoals ? (
              <>
                <span className="tabular-nums">{goals.length}</span> target aktif · Total{' '}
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
          className="shrink-0 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-bold text-indigo-600 transition-colors hover:bg-indigo-500/20 dark:text-indigo-400"
        >
          Buat
        </motion.button>
      </motion.div>
    </section>
  )
}
