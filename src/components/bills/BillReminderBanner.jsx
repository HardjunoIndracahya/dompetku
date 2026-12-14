import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { BellRing } from 'lucide-react'
import { formatRupiah } from '../../utils/format'
import { getBillDueInfo } from '../../utils/finance'
import { SPRING_SNAPPY } from '../../lib/motion'
import { PrivacyMask } from '../ui/AnimatedAmount'

export default function BillReminderBanner({ bills, hidden, onPayBill, onOpenBills }) {
  const dueSoon = useMemo(() => {
    const now = new Date()
    return (bills ?? [])
      .map((bill) => ({ bill, info: getBillDueInfo(bill, now) }))
      .filter(({ info }) => info.isDueSoon)
      .sort((a, b) => a.info.daysUntilDue - b.info.daysUntilDue)
  }, [bills])

  if (dueSoon.length === 0) return null

  const first = dueSoon[0]
  const extraCount = dueSoon.length - 1

  return (
    <section className="mx-4 mt-4">
      <motion.div
        role="button"
        tabIndex={0}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        transition={SPRING_SNAPPY}
        onClick={onOpenBills}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpenBills()}
        className="flex cursor-pointer items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 p-3.5 shadow-sm dark:border-amber-900/70 dark:bg-amber-950/40"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-xs">
          <BellRing className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold text-amber-950 dark:text-amber-100">
            Tagihan {first.bill.name}
            {extraCount > 0 ? ` (+${extraCount} lainnya)` : ''}
          </p>
          <p className="mt-0.5 text-[11px] text-amber-800 dark:text-amber-300">
            {first.info.dueLabel} ·{' '}
            <strong className="font-bold">
              <PrivacyMask hidden={hidden}>{formatRupiah(first.bill.amount)}</PrivacyMask>
            </strong>
          </p>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={SPRING_SNAPPY}
          onClick={(e) => {
            e.stopPropagation()
            onPayBill(first.bill)
          }}
          className="shrink-0 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-amber-600"
        >
          Bayar
        </motion.button>
      </motion.div>
    </section>
  )
}
