import { Banknote, Landmark, Smartphone, CreditCard, Wallet } from 'lucide-react'

export const WALLET_ICONS = [
  {
    value: 'cash',
    label: 'Tunai',
    icon: Banknote,
    cls: 'bg-teal-500/10 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400',
    accentBorder: 'border-t-teal-500/60',
    glow: 'from-teal-500/10 to-transparent',
  },
  {
    value: 'bank',
    label: 'Bank',
    icon: Landmark,
    cls: 'bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
    accentBorder: 'border-t-indigo-500/70',
    glow: 'from-indigo-500/12 to-transparent',
  },
  {
    value: 'ewallet',
    label: 'E-wallet',
    icon: Smartphone,
    cls: 'bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
    accentBorder: 'border-t-sky-500/60',
    glow: 'from-sky-500/10 to-transparent',
  },
  {
    value: 'card',
    label: 'Kartu',
    icon: CreditCard,
    cls: 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    accentBorder: 'border-t-amber-500/60',
    glow: 'from-amber-500/10 to-transparent',
  },
]

const FALLBACK = {
  value: 'other',
  label: 'Lainnya',
  icon: Wallet,
  cls: 'bg-zinc-500/10 text-zinc-600 dark:bg-zinc-500/20 dark:text-zinc-300',
  accentBorder: 'border-t-zinc-500/40',
  glow: 'from-zinc-500/10 to-transparent',
}

export function getWalletIcon(key) {
  return WALLET_ICONS.find((w) => w.value === key) ?? FALLBACK
}
