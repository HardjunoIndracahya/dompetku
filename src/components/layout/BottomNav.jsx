import { motion } from 'framer-motion'
import { Home, List, Plus, PiggyBank, Sparkles } from 'lucide-react'
import { SPRING_SNAPPY } from '../../lib/motion'

function NavItem({ icon: Icon, label, active = false, onClick }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      transition={SPRING_SNAPPY}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`relative flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-[10px] font-semibold transition-colors ${
        active
          ? 'text-brand-700 dark:text-emerald-300'
          : 'text-gray-500 hover:text-brand-700 dark:text-slate-400 dark:hover:text-emerald-300'
      }`}
    >
      {active && (
        <motion.span
          layoutId="activeTabPill"
          transition={SPRING_SNAPPY}
          className="absolute inset-0 rounded-2xl bg-brand-50 dark:bg-emerald-950/80"
        />
      )}
      <Icon className="relative z-10 h-5 w-5" />
      <span className="relative z-10">{label}</span>
    </motion.button>
  )
}

export default function BottomNav({ activeTab, onTabChange, onAdd, isAddOpen = false }) {
  return (
    <nav className="fixed inset-x-0 bottom-4 z-40 mx-auto flex w-fit items-center gap-1 rounded-full border border-gray-100 bg-white/85 px-2 py-1.5 shadow-lg shadow-gray-300/50 backdrop-blur-md [margin-bottom:env(safe-area-inset-bottom)] dark:border-slate-800 dark:bg-slate-900/85 dark:shadow-black/50">
      <NavItem icon={Home} label="Beranda" active={activeTab === 'home'} onClick={() => onTabChange('home')} />
      <NavItem
        icon={List}
        label="Riwayat"
        active={activeTab === 'history'}
        onClick={() => onTabChange('history')}
      />
      <motion.button
        type="button"
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.04 }}
        transition={SPRING_SNAPPY}
        onClick={onAdd}
        className="mx-1 flex h-12 w-12 items-center justify-center rounded-full bg-amber-400 text-gray-900 shadow-md shadow-amber-300/60 transition-colors hover:bg-amber-500 dark:shadow-amber-900/40"
        aria-label="Tambah transaksi"
      >
        <motion.span
          animate={{ rotate: isAddOpen ? 45 : 0 }}
          transition={SPRING_SNAPPY}
          className="flex items-center justify-center"
        >
          <Plus className="h-6 w-6" strokeWidth={2.5} />
        </motion.span>
      </motion.button>
      <NavItem
        icon={PiggyBank}
        label="Tabungan"
        active={activeTab === 'savings'}
        onClick={() => onTabChange('savings')}
      />
      <NavItem icon={Sparkles} label="AI" active={activeTab === 'ai'} onClick={() => onTabChange('ai')} />
    </nav>
  )
}
