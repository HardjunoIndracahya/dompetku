import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Calendar, CheckCircle2, Handshake, Plus, Trash2 } from 'lucide-react'
import EmptyState from '../ui/EmptyState'
import Button from '../ui/Button'
import ConfirmDialog from '../ui/ConfirmDialog'
import { AnimatedAmount, PrivacyMask } from '../ui/AnimatedAmount'
import { formatCompact, formatRupiah, formatShortDate, toDateInputValue } from '../../utils/format'
import { LIST_ITEM, LIST_STAGGER, SPRING_SNAPPY } from '../../lib/motion'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

const FILTERS = [
  { value: 'unpaid', label: 'Belum Lunas' },
  { value: 'paid', label: 'Lunas' },
  { value: 'all', label: 'Semua' },
]

export default function DebtsSection({ hidden, onCreateDebt, onSettleDebt }) {
  const { debts, updateUserMetadata } = useAuth()
  const toast = useToast()
  const [filter, setFilter] = useState('unpaid')
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const today = toDateInputValue()

  const totals = useMemo(() => {
    return debts.reduce(
      (acc, d) => {
        if (d.isPaid) return acc
        if (d.type === 'piutang') acc.piutang += Number(d.amount) || 0
        else acc.utang += Number(d.amount) || 0
        return acc
      },
      { piutang: 0, utang: 0 },
    )
  }, [debts])

  const visibleDebts = useMemo(() => {
    return debts.filter((d) => {
      if (filter === 'unpaid') return !d.isPaid
      if (filter === 'paid') return d.isPaid
      return true
    })
  }, [debts, filter])

  async function handleDelete() {
    if (!toDelete || deleting) return
    setDeleting(true)
    try {
      const next = debts.filter((d) => d.id !== toDelete.id)
      const { error } = await updateUserMetadata({ debts: next })
      if (error) throw error
      toast.success(`Catatan ${toDelete.personName} dihapus.`)
      setToDelete(null)
    } catch (err) {
      toast.error(`Gagal menghapus: ${err.message}`)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-4">
      <motion.section
        whileHover={{ y: -2 }}
        transition={SPRING_SNAPPY}
        className="rounded-3xl border border-zinc-200/80 bg-white/80 p-4 shadow-xs backdrop-blur-xl md:p-5 dark:border-white/10 dark:bg-zinc-900/70"
      >
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Ringkasan belum lunas</p>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-teal-500/20 bg-teal-500/10 px-3.5 py-3">
            <p className="text-[11px] font-semibold text-teal-600 dark:text-teal-400">Total Piutang</p>
            <p className="mt-0.5 truncate text-base font-extrabold text-zinc-900 tabular-nums dark:text-zinc-100">
              <PrivacyMask hidden={hidden}>
                <AnimatedAmount value={totals.piutang} formatter={formatCompact} />
              </PrivacyMask>
            </p>
            <p className="mt-0.5 text-[10px] text-zinc-500 dark:text-zinc-400">Dipinjam teman</p>
          </div>
          <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-3.5 py-3">
            <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">Total Utang</p>
            <p className="mt-0.5 truncate text-base font-extrabold text-zinc-900 tabular-nums dark:text-zinc-100">
              <PrivacyMask hidden={hidden}>
                <AnimatedAmount value={totals.utang} formatter={formatCompact} />
              </PrivacyMask>
            </p>
            <p className="mt-0.5 text-[10px] text-zinc-500 dark:text-zinc-400">Harus dibayar</p>
          </div>
        </div>
      </motion.section>

      <div className="grid max-w-md grid-cols-3 gap-1 rounded-2xl border border-zinc-200/80 bg-white/70 p-1 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={`rounded-xl py-1.5 text-xs font-semibold transition ${
              filter === f.value
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <section>
        {visibleDebts.length === 0 ? (
          <div className="rounded-3xl border border-zinc-200/80 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70">
            <EmptyState
              icon={Handshake}
              title={
                filter === 'paid'
                  ? 'Belum ada catatan yang lunas'
                  : 'Tidak ada utang atau piutang aktif'
              }
              description="Catat split bill atau pinjaman teman agar tidak lupa ditagih atau dibayar."
              action={
                <Button onClick={onCreateDebt} className="py-2.5">
                  <Plus className="h-4 w-4" /> Catat baru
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
              {visibleDebts.map((debt) => {
                const isPiutang = debt.type === 'piutang'
                const isOverdue = !debt.isPaid && Boolean(debt.dueDate) && debt.dueDate < today
                return (
                  <motion.div
                    key={debt.id}
                    layout
                    variants={LIST_ITEM}
                    initial="hidden"
                    animate="visible"
                    exit={{ opacity: 0, height: 0, overflow: 'hidden', transition: { duration: 0.2 } }}
                    className="rounded-3xl border border-zinc-200/80 bg-white/80 p-4 shadow-xs backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            {debt.personName}
                          </h3>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isPiutang
                                ? 'bg-teal-500/15 text-teal-600 dark:text-teal-400'
                                : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {isPiutang ? 'Piutang' : 'Utang'}
                          </span>
                          {debt.isPaid && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-zinc-200/70 px-2 py-0.5 text-[10px] font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                              <CheckCircle2 className="h-3 w-3 text-teal-500" />
                              Lunas
                            </span>
                          )}
                        </div>
                        {debt.note && (
                          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{debt.note}</p>
                        )}
                        {debt.dueDate && (
                          <p
                            className={`mt-1 inline-flex items-center gap-1 text-[11px] font-medium tabular-nums ${
                              isOverdue
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-zinc-400 dark:text-zinc-500'
                            }`}
                          >
                            <Calendar className="h-3 w-3" />
                            {isOverdue ? 'Lewat jatuh tempo: ' : 'Jatuh tempo: '}
                            {formatShortDate(debt.dueDate)}
                          </p>
                        )}
                      </div>

                      <div className="flex items-start gap-1">
                        <p
                          className={`text-sm font-extrabold whitespace-nowrap tabular-nums ${
                            debt.isPaid
                              ? 'text-zinc-400 line-through dark:text-zinc-500'
                              : isPiutang
                                ? 'text-teal-600 dark:text-teal-400'
                                : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          <PrivacyMask hidden={hidden}>{formatRupiah(debt.amount)}</PrivacyMask>
                        </p>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.88 }}
                          transition={SPRING_SNAPPY}
                          onClick={() => setToDelete(debt)}
                          className="-mr-1 rounded-xl p-1 text-zinc-300 transition-colors hover:bg-rose-500/10 hover:text-rose-500 dark:text-zinc-600 dark:hover:text-rose-400"
                          aria-label={`Hapus catatan ${debt.personName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </motion.button>
                      </div>
                    </div>

                    {!debt.isPaid && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => onSettleDebt(debt)}
                        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-indigo-500/10 py-2.5 text-xs font-bold text-indigo-600 transition-colors hover:bg-indigo-500/20 dark:bg-indigo-500/15 dark:text-indigo-400"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Tandai Lunas
                      </motion.button>
                    )}
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Hapus catatan utang/piutang?"
        message={
          toDelete
            ? `Catatan ${toDelete.type} atas nama "${toDelete.personName}" (${formatRupiah(toDelete.amount)}) akan dihapus.`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </div>
  )
}
