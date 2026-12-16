import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PiggyBank, Plus } from 'lucide-react'
import GoalCard from '../components/savings/GoalCard'
import DebtsSection from '../components/debts/DebtsSection'
import RecurringBillsSection from '../components/bills/RecurringBillsSection'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { AnimatedAmount, PrivacyMask } from '../components/ui/AnimatedAmount'
import { formatRupiah } from '../utils/format'
import { LIST_STAGGER, SPRING_SNAPPY, TAB_TRANSITION } from '../lib/motion'
import { deleteSavingsGoal } from '../services/savings'
import { useToast } from '../context/ToastContext'

const SUB_TABS = [
  { id: 'goals', label: 'Target', title: 'Tabungan', subtitle: 'Wujudkan impianmu selangkah demi selangkah' },
  { id: 'debts', label: 'Utang & Piutang', title: 'Utang & Piutang', subtitle: 'Catat pinjaman & split bill dengan rapi' },
  { id: 'bills', label: 'Tagihan', title: 'Tagihan Rutin', subtitle: 'Pantau langganan & tagihan bulananmu' },
]

export default function SavingsPage({
  subTab = 'goals',
  onSubTabChange,
  goals,
  totalSaved,
  loading,
  hidden,
  onCreateGoal,
  onAddFunds,
  onCreateDebt,
  onSettleDebt,
  onCreateBill,
  onPayBill,
  onChanged,
}) {
  const toast = useToast()
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const totalTarget = goals.reduce((sum, g) => sum + g.target_amount, 0)
  const overallPercent = totalTarget > 0 ? Math.min((totalSaved / totalTarget) * 100, 100) : 0
  const activeMeta = SUB_TABS.find((t) => t.id === subTab) ?? SUB_TABS[0]

  async function handleDelete() {
    if (!toDelete || deleting) return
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

  function handlePrimaryAction() {
    if (subTab === 'debts') onCreateDebt()
    else if (subTab === 'bills') onCreateBill()
    else onCreateGoal()
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold tracking-tight text-zinc-900 md:text-2xl dark:text-zinc-100">
            {activeMeta.title}
          </h1>
          <p className="truncate text-xs text-zinc-500 md:text-sm dark:text-zinc-400">
            {activeMeta.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="grid flex-1 grid-cols-3 gap-1 rounded-2xl border border-zinc-200/80 bg-white/70 p-1 backdrop-blur-xl md:w-80 md:flex-none dark:border-white/10 dark:bg-zinc-900/70">
            {SUB_TABS.map((t) => {
              const active = subTab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSubTabChange(t.id)}
                  className={`relative rounded-xl py-2 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'text-white'
                      : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="savingsSubTabPill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-xl bg-indigo-600 shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{t.label}</span>
                </button>
              )
            })}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={SPRING_SNAPPY}
            onClick={handlePrimaryAction}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-indigo-500/25 transition-colors hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            {subTab === 'debts' ? 'Catat' : subTab === 'bills' ? 'Tambah' : 'Buat'}
          </motion.button>
        </div>
      </header>

      <div className="mt-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={subTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={TAB_TRANSITION}
          >
            {subTab === 'goals' && (
              <div className="space-y-5">
                <motion.section
                  whileHover={{ y: -2 }}
                  transition={SPRING_SNAPPY}
                  className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900 via-zinc-900 to-indigo-950/80 p-5 text-white shadow-xl md:p-6"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-indigo-500/25 blur-3xl"
                  />
                  <p className="relative z-10 text-xs font-medium text-zinc-400 md:text-sm">
                    Total ditabung
                  </p>
                  {loading ? (
                    <div className="relative z-10 mt-2 h-9 w-44 animate-pulse rounded-xl bg-white/10" />
                  ) : (
                    <p className="relative z-10 mt-1 text-3xl font-extrabold tracking-tight text-white tabular-nums md:text-4xl">
                      <PrivacyMask hidden={hidden}>
                        <AnimatedAmount value={totalSaved} />
                      </PrivacyMask>
                    </p>
                  )}
                  {!loading && goals.length > 0 && (
                    <div className="relative z-10 mt-3.5 max-w-xl">
                      <div className="flex justify-between text-xs text-zinc-400">
                        <span>
                          <span className="tabular-nums">{goals.length}</span> target · Sasaran{' '}
                          <strong className="text-zinc-200 tabular-nums">
                            <PrivacyMask hidden={hidden}>{formatRupiah(totalTarget)}</PrivacyMask>
                          </strong>
                        </span>
                        <span className="font-bold text-indigo-400 tabular-nums">
                          {Math.round(overallPercent)}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          className="h-full rounded-full bg-indigo-500"
                          initial={{ width: '0%' }}
                          animate={{ width: `${overallPercent}%` }}
                          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                    </div>
                  )}
                </motion.section>

                <section>
                  {loading ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {[0, 1, 2].map((i) => (
                        <div
                          key={i}
                          className="rounded-3xl border border-zinc-200/80 bg-white/80 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70"
                        >
                          <div className="flex items-center gap-3">
                            <Skeleton className="h-10 w-10 rounded-2xl" />
                            <div className="flex-1 space-y-1.5">
                              <Skeleton className="h-4 w-32" />
                              <Skeleton className="h-3 w-24" />
                            </div>
                          </div>
                          <Skeleton className="mt-4 h-2 w-full rounded-full" />
                          <Skeleton className="mt-3.5 h-9 w-full rounded-2xl" />
                        </div>
                      ))}
                    </div>
                  ) : goals.length === 0 ? (
                    <div className="rounded-3xl border border-zinc-200/80 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70">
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
                      className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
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
              </div>
            )}

            {subTab === 'debts' && (
              <DebtsSection
                hidden={hidden}
                onCreateDebt={onCreateDebt}
                onSettleDebt={onSettleDebt}
              />
            )}

            {subTab === 'bills' && (
              <RecurringBillsSection
                hidden={hidden}
                onCreateBill={onCreateBill}
                onPayBill={onPayBill}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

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
    </div>
  )
}
