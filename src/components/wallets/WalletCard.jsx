import { formatRupiah } from '../../lib/format'
import { getWalletIcon } from '../../lib/walletIcons'
import { HIDDEN_MASK } from '../dashboard/SummaryCard'

export default function WalletCard({ wallet, hidden, onSyncBalance }) {
  const { icon: Icon, cls } = getWalletIcon(wallet.icon)
  return (
    <div className="flex w-36 shrink-0 snap-start flex-col rounded-2xl border border-gray-100 bg-white p-3.5 shadow-sm">
      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${cls}`}>
        <Icon className="h-4 w-4" />
      </div>
      <p className="mt-3 truncate text-xs text-gray-500">{wallet.name}</p>
      <p
        className={`truncate text-sm font-bold ${wallet.balance < 0 ? 'text-red-500' : 'text-gray-900'}`}
      >
        {hidden ? HIDDEN_MASK : formatRupiah(wallet.balance)}
      </p>
      <button
        onClick={() => onSyncBalance(wallet)}
        className="mt-2 self-start text-[11px] font-semibold text-brand-600 hover:underline"
      >
        Samakan saldo
      </button>
    </div>
  )
}
