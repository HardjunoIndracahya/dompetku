import { motion } from 'framer-motion'
import {
  Handshake,
  Home,
  List,
  PiggyBank,
  Plus,
  Sparkles,
  User,
  Wallet,
} from 'lucide-react'
import { SPRING_SNAPPY } from '../../lib/motion'

function RailItem({ icon: Icon, label, active = false, badge = 0, onClick }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      transition={SPRING_SNAPPY}
      onClick={onClick}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      title={label}
      className={`group relative flex h-11 w-11 items-center justify-center rounded-2xl transition-colors ${
        active
          ? 'text-indigo-600 dark:text-indigo-300'
          : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100'
      }`}
    >
      {active && (
        <motion.span
          layoutId="tabletNavPill"
          transition={SPRING_SNAPPY}
          className="absolute inset-0 rounded-2xl border border-indigo-500/20 bg-indigo-500/15"
        />
      )}
      <Icon className="relative z-10 h-5 w-5" />
      {badge > 0 && (
        <span className="absolute -top-0.5 -right-0.5 z-20 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-bold text-zinc-950 tabular-nums">
          {badge}
        </span>
      )}
      {/* Tooltip for Tablet & Smart TV focus/hover */}
      <span className="pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-xl border border-white/10 bg-zinc-900/95 px-2.5 py-1 text-xs font-semibold text-white opacity-0 shadow-xl transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        {label}
      </span>
    </motion.button>
  )
}

export default function TabletNavRail({
  activeTab,
  savingsSubTab,
  onTabChange,
  onOpenSavingsSubTab,
  onAdd,
  onOpenSettings,
  moreBadgeCount = 0,
}) {
  return (
    <aside className="sticky top-0 hidden h-screen w-[76px] shrink-0 flex-col items-center justify-between border-r border-zinc-200/80 bg-white/80 py-5 backdrop-blur-xl md:flex lg:hidden dark:border-white/10 dark:bg-zinc-900/70">
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-500/30">
          <Wallet className="h-5 w-5" />
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          transition={SPRING_SNAPPY}
          onClick={onAdd}
          aria-label="Catat transaksi baru"
          title="Catat Transaksi (N)"
          className="mt-1 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 transition-colors hover:bg-indigo-500"
        >
          <Plus className="h-5 w-5" strokeWidth={2.5} />
        </motion.button>

        <nav aria-label="Navigasi tablet" className="mt-2 flex flex-col items-center gap-2">
          <RailItem
            icon={Home}
            label="Beranda"
            active={activeTab === 'home'}
            onClick={() => onTabChange('home')}
          />
          <RailItem
            icon={List}
            label="Riwayat"
            active={activeTab === 'history'}
            onClick={() => onTabChange('history')}
          />
          <RailItem
            icon={PiggyBank}
            label="Tabungan"
            active={activeTab === 'savings' && savingsSubTab === 'goals'}
            onClick={() => onOpenSavingsSubTab('goals')}
          />
          <RailItem
            icon={Sparkles}
            label="AI"
            active={activeTab === 'ai'}
            onClick={() => onTabChange('ai')}
          />
          <RailItem
            icon={Handshake}
            label="Utang & Tagihan"
            active={activeTab === 'savings' && savingsSubTab !== 'goals'}
            badge={moreBadgeCount}
            onClick={() => onOpenSavingsSubTab('debts')}
          />
        </nav>
      </div>

      <RailItem icon={User} label="Profil & Pengaturan" onClick={onOpenSettings} />
    </aside>
  )
}
