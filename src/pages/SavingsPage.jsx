import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PiggyBank, Plus } from 'lucide-react'
import GoalCard from '../components/savings/GoalCard'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { AnimatedAmount, PrivacyMask } from '../components/ui/AnimatedAmount'
import { formatRupiah } from '../lib/format'
import { LIST_STAGGER, SPRING_SNAPPY } from '../lib/motion'
import { deleteSavingsGoal } from '../services/savings'
import { useToast } from '../context/ToastContext'

export default function SavingsPage({
  goals,
  totalSaved,
  loading,
  hidden,
  onCreateGoal,
  onAddFunds,
  onChanged,
}) {
  const toast = useToast()
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const totalTarget = goals.reduce((sum, g) => sum + g.target_amount, 0)
  const overallPercent = totalTarget > 0 ? Math.min((totalSaved / totalTarget) * 100, 100) : 0

  async function handleDelete() {
    setDeleting(true)
    try {
      await deleteSavingsGoal(toDelete.id)
      toast.success(`Target "${toDelete.name}" dihapus.`)
      setToDelete(null)
      onChanged()
    } catch (err) {
      toast.error(`Gagal menghapus target: ${err.message}`)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <header className="rounded-b-[2rem] bg-brand-600 px-5 pt-6 pb-20 text-white dark:bg-emerald-900">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold">Tabungan</h1>
            <p className="text-xs text-white/80">Wujudkan impianmu selangkah demi selangkah</p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={SPRING_SNAPPY}
            onClick={onCreateGoal}
            className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/25"
          >
            <Plus className="h-4 w-4" />
            Buat
          </motion.button>
        </div>
      </header>

      <motion.section
        whileHover={{ y: -2 }}
        transition={SPRING_SNAPPY}
        className="relative z-10 mx-4 -mt-14 rounded-3xl bg-white p-5 shadow-lg shadow-gray-200/70 dark:border dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
      >
        <p className="text-xs font-medium text-gray-500 dark:text-slate-400">Total ditabung</p>
        {loading ? (
          <Skeleton className="mt-2 h-8 w-44" />
        ) : (
          <p className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-slate-100">
            <PrivacyMask hidden={hidden}>
              <AnimatedAmount value={totalSaved} />
            </PrivacyMask>
          </p>
        )}
        {!loading && goals.length > 0 && (
          <div className="mt-3">
            <div className="flex justify-between text-xs text-gray-500 dark:text-slate-400">
              <span>
                {goals.length} target · Total sasaran{' '}
                <strong className="text-gray-700 dark:text-slate-200">
                  <PrivacyMask hidden={hidden}>{formatRupiah(totalTarget)}</PrivacyMask>
                </strong>
              </span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {Math.round(overallPercent)}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800">
              <motion.div
                className="h-full rounded-full bg-emerald-500"
                initial={{ width: '0%' }}
                animate={{ width: `${overallPercent}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        )}
      </motion.section>

      <section className="mx-4 mt-5">
        {loading ? (
          <div className="space-y-3">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-gray-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-xl" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <Skeleton className="mt-4 h-2 w-full rounded-full" />
                <Skeleton className="mt-3.5 h-9 w-full rounded-xl" />
              </div>
            ))}
          </div>
        ) : goals.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white dark:border-slate-800 dark:bg-slate-900">
            <EmptyState
              icon={PiggyBank}
              title="Belum ada target tabungan"
              description="Buat target seperti dana darurat, liburan, atau gadget baru."
              action={
                <Button onClick={onCreateGoal} className="py-2.5">
                  <Plus className="h-4 w-4" /> Buat target
                </Button>
              }
            />
          </div>
        ) : (
          <motion.div
            variants={LIST_STAGGER}
            initial="hidden"
            animate="visible"
            className="space-y-3"
          >
            <AnimatePresence initial={false}>
              {goals.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  hidden={hidden}
                  onAddFunds={onAddFunds}
                  onDelete={setToDelete}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Hapus target tabungan?"
        message={
          toDelete
            ? `Target "${toDelete.name}" (terkumpul ${formatRupiah(toDelete.current_amount)}) akan dihapus permanen. Saldo dompet tidak akan berubah.`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  )
}
