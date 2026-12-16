import { motion } from 'framer-motion'
import {
  Handshake,
  Home,
  List,
  PiggyBank,
  Plus,
  Repeat,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { useAuth, getDisplayName } from '../../context/AuthContext'
import { calculateBudgetStatus } from '../../utils/finance'
import { formatCompact, currentMonthShort } from '../../utils/format'
import { PrivacyMask } from '../ui/AnimatedAmount'
import { SPRING_SNAPPY } from '../../lib/motion'

const NAV_ITEMS = [
  { id: 'home', label: 'Beranda', icon: Home },
  { id: 'history', label: 'Riwayat', icon: List },
  { id: 'savings', label: 'Tabungan', icon: PiggyBank },
  { id: 'ai', label: 'Asisten AI', icon: Sparkles },
]

const GAUGE_BAR = {
  emerald: 'bg-teal-500',
  amber: 'bg-amber-500',
  red: 'bg-rose-500',
}

export default function DesktopSidebar({
  activeTab,
  savingsSubTab,
  onTabChange,
  onOpenSavingsSubTab,
  onAdd,
  onOpenSettings,
  onOpenBudget,
  monthlyBudget,
  currentExpense,
  unpaidDebtsCount = 0,
  unpaidBillsCount = 0,
  hidden = false,
}) {
  const { user } = useAuth()
  const name = getDisplayName(user)
  const budgetInfo = calculateBudgetStatus(monthlyBudget, currentExpense)
  const barWidth = Math.min(Math.max(budgetInfo.percent, 0), 100)

  return (
    <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col justify-between border-r border-zinc-200/80 bg-white/75 p-4 backdrop-blur-xl lg:flex dark:border-white/10 dark:bg-zinc-900/60">
      <div className="space-y-5 overflow-y-auto no-scrollbar">
        {/* Brand Logo */}
        <div className="flex items-center justify-between px-2 pt-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/30">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base leading-none font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
                DompetKu
              </p>
              <p className="mt-0.5 text-[10px] font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
                Obsidian Fintech
              </p>
            </div>
          </div>
          <span className="rounded-full border border-zinc-200/80 bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-500 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-400">
            IDR
          </span>
        </div>

        {/* Prominent Primary CTA */}
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          transition={SPRING_SNAPPY}
          onClick={onAdd}
          className="flex w-full items-center justify-between rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-colors hover:bg-indigo-500"
        >
          <span className="flex items-center gap-2">
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Catat Transaksi
          </span>
          <kbd className="rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-100">
            N
          </kbd>
        </motion.button>

        {/* Main Navigation */}
        <nav aria-label="Navigasi utama" className="space-y-1">
          <p className="px-2 pb-1 text-[10px] font-bold tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
            Menu Utama
          </p>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active =
              id === 'savings' ? activeTab === 'savings' && savingsSubTab === 'goals' : activeTab === id
            return (
              <motion.button
                key={id}
                type="button"
                whileTap={{ scale: 0.98 }}
                transition={SPRING_SNAPPY}
                onClick={() => (id === 'savings' ? onOpenSavingsSubTab('goals') : onTabChange(id))}
                aria-current={active ? 'page' : undefined}
                className={`relative flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'text-indigo-600 dark:text-indigo-300'
                    : 'text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.04] dark:hover:text-zinc-100'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="desktopNavPill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-2xl border border-indigo-500/20 bg-indigo-500/10 dark:bg-indigo-500/15"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" />
                <span className="relative z-10 flex-1 text-left">{label}</span>
              </motion.button>
            )
          })}
        </nav>

        {/* Secondary Planning Shortcuts */}
        <div className="space-y-1">
          <p className="px-2 pb-1 text-[10px] font-bold tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
            Perencanaan
          </p>
          <button
            type="button"
            onClick={() => onOpenSavingsSubTab('debts')}
            className={`relative flex w-full items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === 'savings' && savingsSubTab === 'debts'
                ? 'border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300'
                : 'text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.04] dark:hover:text-zinc-100'
            }`}
          >
            <span className="flex items-center gap-3">
              <Handshake className="h-4 w-4 shrink-0" />
              Utang & Piutang
            </span>
            {unpaidDebtsCount > 0 && (
              <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
                {unpaidDebtsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenSavingsSubTab('bills')}
            className={`relative flex w-full items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === 'savings' && savingsSubTab === 'bills'
                ? 'border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300'
                : 'text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.04] dark:hover:text-zinc-100'
            }`}
          >
            <span className="flex items-center gap-3">
              <Repeat className="h-4 w-4 shrink-0" />
              Tagihan Rutin
            </span>
            {unpaidBillsCount > 0 && (
              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-600 tabular-nums dark:text-amber-400">
                {unpaidBillsCount}
              </span>
            )}
          </button>
        </div>

        {/* Monthly Budget Quick-Gauge */}
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          transition={SPRING_SNAPPY}
          onClick={onOpenBudget}
          className="w-full rounded-2xl border border-zinc-200/80 bg-zinc-100/70 p-3.5 text-left transition-colors hover:border-indigo-500/30 dark:border-white/10 dark:bg-zinc-950/60"
        >
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 font-semibold text-zinc-600 dark:text-zinc-300">
              <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-500" />
              Anggaran {currentMonthShort()}
            </span>
            {monthlyBudget > 0 && (
              <span className="font-bold text-zinc-900 tabular-nums dark:text-zinc-100">
                {Math.round(budgetInfo.percent)}%
              </span>
            )}
          </div>
          {monthlyBudget > 0 ? (
            <>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${GAUGE_BAR[budgetInfo.status] ?? 'bg-teal-500'}`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
              <p className="mt-2 truncate text-[11px] text-zinc-500 tabular-nums dark:text-zinc-400">
                <PrivacyMask hidden={hidden}>{formatCompact(budgetInfo.spent)}</PrivacyMask> /{' '}
                <PrivacyMask hidden={hidden}>{formatCompact(monthlyBudget)}</PrivacyMask>
              </p>
            </>
          ) : (
            <p className="mt-1.5 text-[11px] text-indigo-600 dark:text-indigo-400">
              + Atur batas bulanan
            </p>
          )}
        </motion.button>
      </div>

      {/* Bottom Profile Card */}
      <div className="mt-4 space-y-2.5 border-t border-zinc-200/70 pt-3.5 dark:border-white/10">
        <div className="flex items-center justify-between px-2 text-[10px] text-zinc-400 dark:text-zinc-500">
          <span>Pintasan cepat</span>
          <span className="flex items-center gap-1.5 font-mono">
            <kbd className="rounded bg-zinc-200/70 px-1.5 py-0.5 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              Ctrl+K
            </kbd>
            AI
          </span>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          transition={SPRING_SNAPPY}
          onClick={onOpenSettings}
          className="flex w-full items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white/80 p-2.5 text-left transition-colors hover:border-indigo-500/30 dark:border-white/10 dark:bg-zinc-900/70"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white uppercase ring-2 ring-indigo-500/50 dark:bg-zinc-800">
            {name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-zinc-900 dark:text-zinc-100">{name}</p>
            <p className="truncate text-[10px] text-zinc-500 dark:text-zinc-400">{user?.email}</p>
          </div>
          <Settings className="h-4 w-4 shrink-0 text-zinc-400 dark:text-zinc-500" />
        </motion.button>
      </div>
    </aside>
  )
}
