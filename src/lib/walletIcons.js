import { Banknote, Landmark, Smartphone, CreditCard, Wallet } from 'lucide-react'

export const WALLET_ICONS = [
  { value: 'cash', label: 'Tunai', icon: Banknote, cls: 'bg-emerald-50 text-emerald-600' },
  { value: 'bank', label: 'Bank', icon: Landmark, cls: 'bg-blue-50 text-blue-600' },
  { value: 'ewallet', label: 'E-wallet', icon: Smartphone, cls: 'bg-sky-50 text-sky-600' },
  { value: 'card', label: 'Kartu', icon: CreditCard, cls: 'bg-amber-50 text-amber-600' },
]

const FALLBACK = { value: 'other', label: 'Lainnya', icon: Wallet, cls: 'bg-gray-100 text-gray-600' }

export function getWalletIcon(key) {
  return WALLET_ICONS.find((w) => w.value === key) ?? FALLBACK
}
