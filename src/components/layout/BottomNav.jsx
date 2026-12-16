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
      className={`relative flex flex-col items-center gap-0.5 rounded-full px-3.5 py-2 text-[10px] font-semibold transition-colors ${
        active ? 'text-indigo-400' : 'text-zinc-400 hover:text-zinc-200'
      }`}
    >
      {active && (
        <motion.span
          layoutId="activeTabPill"
          transition={SPRING_SNAPPY}
          className="absolute inset-0 rounded-full bg-indigo-500/20"
        />
      )}
      <Icon className="relative z-10 h-[18px] w-[18px]" />
      <span className="relative z-10">{label}</span>
    </motion.button>
  )
}

export default function BottomNav({ activeTab, onTabChange, onAdd, isAddOpen = false }) {
  return (
    <nav className="fixed inset-x-0 bottom-4 z-40 mx-auto flex max-w-md px-4 [margin-bottom:env(safe-area-inset-bottom)] md:hidden">
      <div className="mx-auto flex w-full items-center justify-between rounded-full border border-white/10 bg-zinc-900/90 px-2.5 py-1.5 shadow-2xl shadow-black/40 backdrop-blur-xl dark:bg-zinc-900/85">
        <NavItem
          icon={Home}
          label="Beranda"
          active={activeTab === 'home'}
          onClick={() => onTabChange('home')}
        />
        <NavItem
          icon={List}
          label="Riwayat"
          active={activeTab === 'history'}
          onClick={() => onTabChange('history')}
        />
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
          transition={SPRING_SNAPPY}
          onClick={onAdd}
          className="mx-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 transition-colors hover:bg-indigo-500"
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
        <NavItem
          icon={Sparkles}
          label="AI"
          active={activeTab === 'ai'}
          onClick={() => onTabChange('ai')}
        />
      </div>
    </nav>
  )
}
