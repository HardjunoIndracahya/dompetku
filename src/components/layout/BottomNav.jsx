import { Home, List, Plus, PiggyBank, Sparkles } from 'lucide-react'

function NavItem({ icon: Icon, label, active = false }) {
  return (
    <button
      disabled={!active}
      title={active ? label : `${label} (segera hadir)`}
      className={`flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-[10px] font-semibold transition ${
        active ? 'bg-brand-50 text-brand-700' : 'cursor-not-allowed text-gray-400'
      }`}
    >
      <Icon className="h-5 w-5" />
      {label}
    </button>
  )
}

export default function BottomNav({ onAdd }) {
  return (
    <nav className="fixed inset-x-0 bottom-4 z-40 mx-auto flex w-fit items-center gap-1 rounded-full border border-gray-100 bg-white px-2 py-1.5 shadow-lg shadow-gray-300/50">
      <NavItem icon={Home} label="Beranda" active />
      <NavItem icon={List} label="Riwayat" />
      <button
        onClick={onAdd}
        className="mx-1 flex h-12 w-12 items-center justify-center rounded-full bg-amber-400 text-gray-900 shadow-md shadow-amber-300/60 transition hover:bg-amber-500 active:scale-95"
        aria-label="Tambah transaksi"
      >
        <Plus className="h-6 w-6" strokeWidth={2.5} />
      </button>
      <NavItem icon={PiggyBank} label="Tabungan" />
      <NavItem icon={Sparkles} label="AI" />
    </nav>
  )
}
