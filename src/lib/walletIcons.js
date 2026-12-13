import { Banknote, Landmark, Smartphone, CreditCard, Wallet } from 'lucide-react'

export const WALLET_ICONS = [
  {
    value: 'cash',
    label: 'Tunai',
    icon: Banknote,
    cls: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400',
  },
  {
    value: 'bank',
    label: 'Bank',
    icon: Landmark,
    cls: 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400',
  },
  {
    value: 'ewallet',
    label: 'E-wallet',
    icon: Smartphone,
    cls: 'bg-sky-50 text-sky-600 dark:bg-sky-950/70 dark:text-sky-400',
  },
  {
    value: 'card',
    label: 'Kartu',
    icon: CreditCard,
    cls: 'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400',
  },
]

const FALLBACK = {
  value: 'other',
  label: 'Lainnya',
  icon: Wallet,
  cls: 'bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-300',
}

export function getWalletIcon(key) {
  return WALLET_ICONS.find((w) => w.value === key) ?? FALLBACK
}
