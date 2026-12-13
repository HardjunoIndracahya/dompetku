import { Home, List, Plus, PiggyBank, Sparkles } from 'lucide-react'

function NavItem({ icon: Icon, label, active = false, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-[10px] font-semibold transition ${
        active ? 'bg-brand-50 text-brand-700' : 'text-gray-500 hover:text-brand-700'
      }`}
    >
      <Icon className="h-5 w-5" />
      {label}
    </button>
  )
}

export default function BottomNav({ activeTab, onTabChange, onAdd }) {
  return (
    <nav className="fixed inset-x-0 bottom-4 z-40 mx-auto flex w-fit items-center gap-1 rounded-full border border-gray-100 bg-white px-2 py-1.5 shadow-lg shadow-gray-300/50 [margin-bottom:env(safe-area-inset-bottom)]">
      <NavItem icon={Home} label="Beranda" active={activeTab === 'home'} onClick={() => onTabChange('home')} />
      <NavItem
        icon={List}
        label="Riwayat"
        active={activeTab === 'history'}
        onClick={() => onTabChange('history')}
      />
      <button
        onClick={onAdd}
        className="mx-1 flex h-12 w-12 items-center justify-center rounded-full bg-amber-400 text-gray-900 shadow-md shadow-amber-300/60 transition hover:bg-amber-500 active:scale-95"
        aria-label="Tambah transaksi"
      >
        <Plus className="h-6 w-6" strokeWidth={2.5} />
      </button>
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
