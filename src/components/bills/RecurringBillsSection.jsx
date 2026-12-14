import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarClock, CheckCircle2, Plus, Repeat, Trash2 } from 'lucide-react'
import EmptyState from '../ui/EmptyState'
import Button from '../ui/Button'
import ConfirmDialog from '../ui/ConfirmDialog'
import { AnimatedAmount, PrivacyMask } from '../ui/AnimatedAmount'
import { getCategoryMeta } from '../../lib/categories'
import { formatMonthYear, formatRupiah } from '../../utils/format'
import { getBillDueInfo } from '../../utils/finance'
import { LIST_ITEM, LIST_STAGGER, SPRING_SNAPPY } from '../../lib/motion'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

export default function RecurringBillsSection({ hidden, onCreateBill, onPayBill }) {
  const { recurringBills, customCategories, updateUserMetadata } = useAuth()
  const toast = useToast()
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const enriched = useMemo(() => {
    const now = new Date()
    return recurringBills
      .map((bill) => ({ bill, info: getBillDueInfo(bill, now) }))
      .sort((a, b) => {
        if (a.info.isPaidThisMonth !== b.info.isPaidThisMonth) {
          return a.info.isPaidThisMonth ? 1 : -1
        }
        return a.info.effectiveDueDay - b.info.effectiveDueDay
      })
  }, [recurringBills])

  const summary = useMemo(() => {
    return enriched.reduce(
      (acc, { bill, info }) => {
        if (info.isPaidThisMonth) {
          acc.paidCount += 1
        } else {
          acc.unpaidCount += 1
          acc.unpaidTotal += Number(bill.amount) || 0
        }
        return acc
      },
      { unpaidTotal: 0, unpaidCount: 0, paidCount: 0 },
    )
  }, [enriched])

  async function handleDelete() {
    if (!toDelete) return
    setDeleting(true)
    try {
      const next = recurringBills.filter((b) => b.id !== toDelete.id)
      const { error } = await updateUserMetadata({ recurring_bills: next })
      if (error) throw error
      toast.success(`Tagihan "${toDelete.name}" dihapus.`)
      setToDelete(null)
    } catch (err) {
      toast.error(`Gagal menghapus tagihan: ${err.message}`)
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
        <p className="text-xs font-medium text-gray-500 dark:text-slate-400">
          Belum dibayar · {formatMonthYear()}
        </p>
        <p className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-slate-100">
          <PrivacyMask hidden={hidden}>
            <AnimatedAmount value={summary.unpaidTotal} />
          </PrivacyMask>
        </p>
        <div className="mt-3 flex items-center gap-2 text-xs">
          <span className="rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-700 dark:bg-amber-950/70 dark:text-amber-300">
            {summary.unpaidCount} belum dibayar
          </span>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
            {summary.paidCount} lunas
          </span>
        </div>
      </motion.section>

      <section className="mx-4 mt-5">
        {enriched.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white dark:border-slate-800 dark:bg-slate-900">
            <EmptyState
              icon={Repeat}
              title="Belum ada tagihan rutin"
              description="Catat tagihan bulanan seperti WiFi, kos, listrik, atau langganan streaming."
              action={
                <Button onClick={onCreateBill} className="py-2.5">
                  <Plus className="h-4 w-4" /> Tambah tagihan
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
              {enriched.map(({ bill, info }) => {
                const { icon: CatIcon, badge } = getCategoryMeta(bill.category, customCategories)
                return (
                  <motion.div
                    key={bill.id}
                    layout
                    variants={LIST_ITEM}
                    initial="hidden"
                    animate="visible"
                    exit={{ opacity: 0, height: 0, overflow: 'hidden', transition: { duration: 0.2 } }}
                    className={`rounded-2xl border p-4 shadow-sm transition-colors ${
                      info.isPaidThisMonth
                        ? 'border-gray-100 bg-white/80 dark:border-slate-800 dark:bg-slate-900/70'
                        : info.isDueSoon
                          ? 'border-amber-200 bg-white dark:border-amber-900/60 dark:bg-slate-900'
                          : 'border-gray-100 bg-white dark:border-slate-800 dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${badge}`}>
                        <CatIcon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="truncate text-sm font-bold text-gray-900 dark:text-slate-100">
                            {bill.name}
                          </h3>
                          {info.isPaidThisMonth ? (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                              <CheckCircle2 className="h-3 w-3" />
                              Lunas
                            </span>
                          ) : (
                            <span
                              className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                info.isOverdue
                                  ? 'bg-red-50 text-red-600 dark:bg-red-950/70 dark:text-red-300'
                                  : info.isDueSoon
                                    ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
                                    : 'bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-300'
                              }`}
                            >
                              <CalendarClock className="h-3 w-3" />
                              {info.dueLabel}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">
                          {bill.category} · Tiap tgl {bill.dueDay}
                        </p>
                      </div>

                      <div className="flex items-start gap-1">
                        <p
                          className={`text-sm font-extrabold whitespace-nowrap ${
                            info.isPaidThisMonth
                              ? 'text-gray-400 dark:text-slate-500'
                              : 'text-gray-900 dark:text-slate-100'
                          }`}
                        >
                          <PrivacyMask hidden={hidden}>{formatRupiah(bill.amount)}</PrivacyMask>
                        </p>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.88 }}
                          transition={SPRING_SNAPPY}
                          onClick={() => setToDelete(bill)}
                          className="-mr-1 rounded-lg p-1 text-gray-300 transition-colors hover:bg-red-50 hover:text-red-500 dark:text-slate-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                          aria-label={`Hapus tagihan ${bill.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </motion.button>
                      </div>
                    </div>

                    {!info.isPaidThisMonth && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => onPayBill(bill)}
                        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2.5 text-xs font-bold text-white transition-colors hover:bg-brand-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Bayar Bulan Ini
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
        title="Hapus tagihan rutin?"
        message={
          toDelete
            ? `Tagihan rutin "${toDelete.name}" (${formatRupiah(toDelete.amount)}/bulan) akan dihapus dari daftar.`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  )
}
