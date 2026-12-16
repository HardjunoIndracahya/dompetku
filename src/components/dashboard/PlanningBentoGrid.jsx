import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Handshake, PiggyBank, Plus, Repeat } from 'lucide-react'
import { formatCompact, formatRupiah } from '../../utils/format'
import { getBillDueInfo } from '../../utils/finance'
import { PrivacyMask } from '../ui/AnimatedAmount'
import { SPRING_SNAPPY } from '../../lib/motion'

export default function PlanningBentoGrid({
  goals,
  debts,
  bills,
  hidden,
  onOpenSavingsSubTab,
  onCreateGoal,
  onPayBill,
  onSettleDebt,
}) {
  const topGoals = goals.slice(0, 2)

  const unpaidBills = useMemo(() => {
    const now = new Date()
    return bills
      .map((bill) => ({ bill, info: getBillDueInfo(bill, now) }))
      .filter(({ info }) => !info.isPaidThisMonth)
      .sort((a, b) => a.info.effectiveDueDay - b.info.effectiveDueDay)
      .slice(0, 2)
  }, [bills])

  const debtStats = useMemo(() => {
    const active = debts.filter((d) => !d.isPaid)
    return {
      piutang: active
        .filter((d) => d.type === 'piutang')
        .reduce((s, d) => s + (Number(d.amount) || 0), 0),
      utang: active
        .filter((d) => d.type === 'utang')
        .reduce((s, d) => s + (Number(d.amount) || 0), 0),
      top: active[0] ?? null,
    }
  }, [debts])

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      {/* Tabungan Goals Bento Card */}
      <div className="flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-white/80 p-4 shadow-xs backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-indigo-500/30 hover:shadow-md hover:shadow-indigo-500/5 dark:border-white/10 dark:bg-zinc-900/70 dark:hover:border-white/20">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-zinc-100">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                <PiggyBank className="h-4 w-4" />
              </span>
              Target Tabungan
            </span>
            <button
              type="button"
              onClick={() => onOpenSavingsSubTab('goals')}
              className="text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Semua
            </button>
          </div>

          {topGoals.length === 0 ? (
            <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-400">
              Belum ada target tabungan. Mulai sisihkan dana darurat atau impianmu.
            </p>
          ) : (
            <div className="mt-3.5 space-y-3">
              {topGoals.map((g) => {
                const pct =
                  g.target_amount > 0
                    ? Math.min(100, Math.round((g.current_amount / g.target_amount) * 100))
                    : 0
                return (
                  <div key={g.id}>
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="truncate font-semibold text-zinc-800 dark:text-zinc-200">
                        {g.name}
                      </span>
                      <span className="shrink-0 font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
                        {pct}%
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-200/70 dark:bg-zinc-800">
                      <div
                        className={`h-full rounded-full ${pct >= 100 ? 'bg-teal-500' : 'bg-indigo-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          transition={SPRING_SNAPPY}
          onClick={onCreateGoal}
          className="mt-4 flex w-full items-center justify-center gap-1 rounded-xl border border-indigo-500/25 bg-indigo-500/10 py-2 text-[11px] font-bold text-indigo-600 transition-colors hover:bg-indigo-500/20 dark:text-indigo-400"
        >
          <Plus className="h-3.5 w-3.5" />
          Buat Target
        </motion.button>
      </div>

      {/* Tagihan Rutin Tracker Bento Card */}
      <div className="flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-white/80 p-4 shadow-xs backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-amber-500/30 hover:shadow-md hover:shadow-indigo-500/5 dark:border-white/10 dark:bg-zinc-900/70 dark:hover:border-white/20">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-zinc-100">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Repeat className="h-4 w-4" />
              </span>
              Tagihan Rutin
            </span>
            <button
              type="button"
              onClick={() => onOpenSavingsSubTab('bills')}
              className="text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Kelola
            </button>
          </div>

          {unpaidBills.length === 0 ? (
            <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-400">
              Semua tagihan rutin bulan ini sudah beres atau belum ada tagihan terdaftar.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {unpaidBills.map(({ bill, info }) => (
                <div
                  key={bill.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-zinc-200/60 bg-zinc-100/60 px-3 py-2 dark:border-white/5 dark:bg-zinc-950/50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      {bill.name}
                    </p>
                    <p className="text-[10px] text-amber-600 tabular-nums dark:text-amber-400">
                      {info.dueLabel} ·{' '}
                      <PrivacyMask hidden={hidden}>{formatCompact(bill.amount)}</PrivacyMask>
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    transition={SPRING_SNAPPY}
                    onClick={() => onPayBill(bill)}
                    className="shrink-0 rounded-lg bg-indigo-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-indigo-500"
                  >
                    Bayar
                  </motion.button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenSavingsSubTab('bills')}
          className="mt-4 w-full rounded-xl border border-zinc-200/80 bg-zinc-100/70 py-2 text-[11px] font-semibold text-zinc-600 transition-colors hover:border-indigo-500/30 hover:text-indigo-600 dark:border-white/10 dark:bg-zinc-800/60 dark:text-zinc-300 dark:hover:text-indigo-400"
        >
          Lihat Daftar Tagihan
        </button>
      </div>

      {/* Utang & Piutang Bento Card */}
      <div className="flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-white/80 p-4 shadow-xs backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-indigo-500/30 hover:shadow-md hover:shadow-indigo-500/5 dark:border-white/10 dark:bg-zinc-900/70 dark:hover:border-white/20">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-zinc-100">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-400">
                <Handshake className="h-4 w-4" />
              </span>
              Utang & Piutang
            </span>
            <button
              type="button"
              onClick={() => onOpenSavingsSubTab('debts')}
              className="text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Semua
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-teal-500/10 px-2.5 py-2">
              <p className="text-[10px] font-semibold text-teal-600 dark:text-teal-400">Piutang</p>
              <p className="truncate text-xs font-extrabold text-zinc-900 tabular-nums dark:text-zinc-100">
                <PrivacyMask hidden={hidden}>{formatCompact(debtStats.piutang)}</PrivacyMask>
              </p>
            </div>
            <div className="rounded-xl bg-rose-500/10 px-2.5 py-2">
              <p className="text-[10px] font-semibold text-rose-600 dark:text-rose-400">Utang</p>
              <p className="truncate text-xs font-extrabold text-zinc-900 tabular-nums dark:text-zinc-100">
                <PrivacyMask hidden={hidden}>{formatCompact(debtStats.utang)}</PrivacyMask>
              </p>
            </div>
          </div>

          {debtStats.top && (
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-zinc-200/60 bg-zinc-100/60 px-2.5 py-1.5 dark:border-white/5 dark:bg-zinc-950/50">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold text-zinc-800 dark:text-zinc-200">
                  {debtStats.top.personName}
                </p>
                <p className="text-[10px] text-zinc-500 tabular-nums dark:text-zinc-400">
                  <PrivacyMask hidden={hidden}>{formatRupiah(debtStats.top.amount)}</PrivacyMask>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSettleDebt(debtStats.top)}
                className="inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-indigo-500/15 px-2 py-1 text-[10px] font-bold text-indigo-600 hover:bg-indigo-500/25 dark:text-indigo-400"
              >
                <CheckCircle2 className="h-3 w-3" />
                Lunas
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenSavingsSubTab('debts')}
          className="mt-4 w-full rounded-xl border border-zinc-200/80 bg-zinc-100/70 py-2 text-[11px] font-semibold text-zinc-600 transition-colors hover:border-indigo-500/30 hover:text-indigo-600 dark:border-white/10 dark:bg-zinc-800/60 dark:text-zinc-300 dark:hover:text-indigo-400"
        >
          Kelola Utang & Piutang
        </button>
      </div>
    </div>
  )
}
