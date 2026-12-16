import { motion } from 'framer-motion'
import { ArrowDownLeft, ArrowUpRight, Eye, EyeOff, PiggyBank } from 'lucide-react'
import { formatCompact, currentMonthShort } from '../../utils/format'
import { SPRING_SNAPPY } from '../../lib/motion'
import { AnimatedAmount, HIDDEN_MASK, PrivacyMask } from '../ui/AnimatedAmount'
import Skeleton from '../ui/Skeleton'

export { HIDDEN_MASK }

export default function SummaryCard({
  totalBalance,
  totalSaved = 0,
  monthly,
  loading,
  hidden,
  onToggleHidden,
}) {
  return (
    <section className="space-y-3 md:space-y-4">
      {/* Glassmorphic Virtual Obsidian Hero Card */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={SPRING_SNAPPY}
        className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900 via-zinc-900 to-indigo-950/80 p-5 text-white shadow-2xl shadow-indigo-950/20 transition-all hover:border-white/20 hover:shadow-indigo-500/10 md:p-6 dark:shadow-black/50"
      >
        {/* Subtle radial indigo glow behind balance */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-10 h-44 w-44 rounded-full bg-indigo-500/25 blur-3xl md:h-56 md:w-56"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-indigo-600/15 blur-3xl"
        />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-zinc-400 md:text-sm">Total Saldo</span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.86 }}
              transition={SPRING_SNAPPY}
              onClick={onToggleHidden}
              className="rounded-full p-1 text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-200"
              aria-label={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
            >
              {hidden ? <EyeOff className="h-3.5 w-3.5 md:h-4 md:w-4" /> : <Eye className="h-3.5 w-3.5 md:h-4 md:w-4" />}
            </motion.button>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-indigo-300 uppercase">
            IDR
          </span>
        </div>

        <div className="relative z-10 mt-2">
          {loading ? (
            <div className="h-10 w-52 animate-pulse rounded-xl bg-white/10" />
          ) : (
            <p className="text-3xl font-extrabold tracking-tight text-white tabular-nums md:text-4xl tv:text-5xl">
              <PrivacyMask hidden={hidden}>
                <AnimatedAmount value={totalBalance} />
              </PrivacyMask>
            </p>
          )}
        </div>

        <div className="relative z-10 mt-5 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-zinc-400 md:text-xs">
          <span>Ringkasan {currentMonthShort()}</span>
          <span className="font-mono tracking-widest text-zinc-500">•••• 2026</span>
        </div>
      </motion.div>

      {/* 3-Column Bento Strip: Masuk, Keluar, Ditabung */}
      <div className="grid grid-cols-3 gap-2.5 md:gap-4">
        <div className="rounded-2xl border border-zinc-200/80 bg-white/80 p-3 backdrop-blur-xl transition-all md:p-4 lg:hover:-translate-y-1 lg:hover:border-white/20 lg:hover:shadow-md lg:hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-zinc-900/70">
          <div className="flex items-center gap-1.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-teal-500/15 text-teal-600 md:h-6 md:w-6 dark:text-teal-400">
              <ArrowDownLeft className="h-3 w-3 md:h-3.5 md:w-3.5" />
            </span>
            <p className="truncate text-[11px] font-medium text-zinc-500 md:text-xs dark:text-zinc-400">
              Masuk
            </p>
          </div>
          {loading ? (
            <Skeleton className="mt-2 h-4 w-14" />
          ) : (
            <p className="mt-1.5 truncate text-sm font-bold text-teal-600 tabular-nums md:text-base lg:text-lg dark:text-teal-400">
              <PrivacyMask hidden={hidden}>
                <AnimatedAmount value={monthly.income} formatter={formatCompact} />
              </PrivacyMask>
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white/80 p-3 backdrop-blur-xl transition-all md:p-4 lg:hover:-translate-y-1 lg:hover:border-white/20 lg:hover:shadow-md lg:hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-zinc-900/70">
          <div className="flex items-center gap-1.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-rose-500/15 text-rose-600 md:h-6 md:w-6 dark:text-rose-400">
              <ArrowUpRight className="h-3 w-3 md:h-3.5 md:w-3.5" />
            </span>
            <p className="truncate text-[11px] font-medium text-zinc-500 md:text-xs dark:text-zinc-400">
              Keluar
            </p>
          </div>
          {loading ? (
            <Skeleton className="mt-2 h-4 w-14" />
          ) : (
            <p className="mt-1.5 truncate text-sm font-bold text-rose-600 tabular-nums md:text-base lg:text-lg dark:text-rose-400">
              <PrivacyMask hidden={hidden}>
                <AnimatedAmount value={monthly.expense} formatter={formatCompact} />
              </PrivacyMask>
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white/80 p-3 backdrop-blur-xl transition-all md:p-4 lg:hover:-translate-y-1 lg:hover:border-white/20 lg:hover:shadow-md lg:hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-zinc-900/70">
          <div className="flex items-center gap-1.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-600 md:h-6 md:w-6 dark:text-indigo-400">
              <PiggyBank className="h-3 w-3 md:h-3.5 md:w-3.5" />
            </span>
            <p className="truncate text-[11px] font-medium text-zinc-500 md:text-xs dark:text-zinc-400">
              Ditabung
            </p>
          </div>
          {loading ? (
            <Skeleton className="mt-2 h-4 w-14" />
          ) : (
            <p className="mt-1.5 truncate text-sm font-bold text-zinc-900 tabular-nums md:text-base lg:text-lg dark:text-zinc-100">
              <PrivacyMask hidden={hidden}>
                <AnimatedAmount value={totalSaved} formatter={formatCompact} />
              </PrivacyMask>
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
