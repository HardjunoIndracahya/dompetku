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
    if (!toDelete) return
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
    <>
      <motion.section
        whileHover={{ y: -2 }}
        transition={SPRING_SNAPPY}
        className="relative z-10 mx-4 -mt-14 rounded-3xl bg-white p-5 shadow-lg shadow-gray-200/70 dark:border dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
      >
        <p className="text-xs font-medium text-gray-500 dark:text-slate-400">Ringkasan belum lunas</p>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-emerald-50/80 px-3.5 py-3 dark:bg-emerald-950/50">
            <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              Total Piutang
            </p>
            <p className="mt-0.5 truncate text-base font-extrabold text-emerald-800 dark:text-emerald-200">
              <PrivacyMask hidden={hidden}>
                <AnimatedAmount value={totals.piutang} formatter={formatCompact} />
              </PrivacyMask>
            </p>
            <p className="mt-0.5 text-[10px] text-emerald-700/80 dark:text-emerald-300/70">
              Dipinjam teman
            </p>
          </div>
          <div className="rounded-2xl bg-red-50/80 px-3.5 py-3 dark:bg-red-950/40">
            <p className="text-[11px] font-medium text-red-600 dark:text-red-300">Total Utang</p>
            <p className="mt-0.5 truncate text-base font-extrabold text-red-600 dark:text-red-200">
              <PrivacyMask hidden={hidden}>
                <AnimatedAmount value={totals.utang} formatter={formatCompact} />
              </PrivacyMask>
            </p>
            <p className="mt-0.5 text-[10px] text-red-600/80 dark:text-red-300/70">Harus dibayar</p>
          </div>
        </div>
      </motion.section>

      <div className="mx-4 mt-4 grid grid-cols-3 gap-1 rounded-xl bg-gray-100 p-1 dark:bg-slate-800">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={`rounded-lg py-1.5 text-xs font-semibold transition ${
              filter === f.value
                ? 'bg-white text-brand-700 shadow-xs dark:bg-slate-900 dark:text-emerald-300'
                : 'text-gray-500 dark:text-slate-400'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <section className="mx-4 mt-4">
        {visibleDebts.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white dark:border-slate-800 dark:bg-slate-900">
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
            className="space-y-3"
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
                    className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="truncate text-sm font-bold text-gray-900 dark:text-slate-100">
                            {debt.personName}
                          </h3>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isPiutang
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                                : 'bg-red-50 text-red-600 dark:bg-red-950/70 dark:text-red-300'
                            }`}
                          >
                            {isPiutang ? 'Piutang' : 'Utang'}
                          </span>
                          {debt.isPaid && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-600 dark:bg-slate-800 dark:text-slate-300">
                              <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                              Lunas
                            </span>
                          )}
                        </div>
                        {debt.note && (
                          <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">{debt.note}</p>
                        )}
                        {debt.dueDate && (
                          <p
                            className={`mt-1 inline-flex items-center gap-1 text-[11px] font-medium ${
                              isOverdue
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-gray-400 dark:text-slate-500'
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
                          className={`text-sm font-extrabold whitespace-nowrap ${
                            debt.isPaid
                              ? 'text-gray-400 line-through dark:text-slate-500'
                              : isPiutang
                                ? 'text-brand-600 dark:text-emerald-400'
                                : 'text-red-500 dark:text-red-400'
                          }`}
                        >
                          <PrivacyMask hidden={hidden}>{formatRupiah(debt.amount)}</PrivacyMask>
                        </p>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.88 }}
                          transition={SPRING_SNAPPY}
                          onClick={() => setToDelete(debt)}
                          className="-mr-1 rounded-lg p-1 text-gray-300 transition-colors hover:bg-red-50 hover:text-red-500 dark:text-slate-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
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
                        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-50 py-2.5 text-xs font-bold text-brand-700 transition-colors hover:bg-brand-100 dark:bg-emerald-950/70 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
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
    </>
  )
}
