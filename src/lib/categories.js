import {
  Utensils,
  Car,
  Zap,
  Film,
  ShoppingBag,
  Mail,
  Briefcase,
  CircleEllipsis,
  ArrowLeftRight,
} from 'lucide-react'

export const CATEGORIES = [
  { value: 'Makan & minum', icon: Utensils },
  { value: 'Transportasi', icon: Car },
  { value: 'Tagihan & pulsa', icon: Zap },
  { value: 'Hiburan', icon: Film },
  { value: 'Belanja', icon: ShoppingBag },
  { value: 'Dokumen & Administrasi', icon: Mail },
  { value: 'Gaji', icon: Briefcase },
  { value: 'Lainnya', icon: CircleEllipsis },
]

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.value)

export function getCategoryIcon(category) {
  if (category === 'Transfer') return ArrowLeftRight
  return CATEGORIES.find((c) => c.value === category)?.icon ?? CircleEllipsis
}
