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
  Handshake,
  Coffee,
  HeartPulse,
  GraduationCap,
  Gamepad2,
  Home,
  Shirt,
  Gift,
  Plane,
  Dumbbell,
  Music,
  PawPrint,
  Wrench,
  BookOpen,
  Smartphone,
  Sparkles,
  Tag,
} from 'lucide-react'

export const DEFAULT_BADGE =
  'bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400'

export const CATEGORIES = [
  {
    value: 'Makan & minum',
    icon: Utensils,
    badge: 'bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
  },
  {
    value: 'Transportasi',
    icon: Car,
    badge: 'bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
  },
  {
    value: 'Tagihan & pulsa',
    icon: Zap,
    badge: 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  },
  {
    value: 'Hiburan',
    icon: Film,
    badge: 'bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
  },
  {
    value: 'Belanja',
    icon: ShoppingBag,
    badge: 'bg-pink-500/10 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400',
  },
  {
    value: 'Dokumen & Administrasi',
    icon: Mail,
    badge: 'bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
  },
  {
    value: 'Gaji',
    icon: Briefcase,
    badge: 'bg-teal-500/10 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400',
  },
  {
    value: 'Lainnya',
    icon: CircleEllipsis,
    badge: 'bg-zinc-500/10 text-zinc-600 dark:bg-zinc-500/20 dark:text-zinc-300',
  },
]

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.value)

export const CUSTOM_CATEGORY_ICONS = [
  { key: 'coffee', label: 'Kopi', icon: Coffee },
  { key: 'health', label: 'Kesehatan', icon: HeartPulse },
  { key: 'education', label: 'Pendidikan', icon: GraduationCap },
  { key: 'gaming', label: 'Game', icon: Gamepad2 },
  { key: 'home', label: 'Rumah', icon: Home },
  { key: 'fashion', label: 'Pakaian', icon: Shirt },
  { key: 'gift', label: 'Hadiah', icon: Gift },
  { key: 'travel', label: 'Liburan', icon: Plane },
  { key: 'fitness', label: 'Olahraga', icon: Dumbbell },
  { key: 'music', label: 'Musik', icon: Music },
  { key: 'pet', label: 'Hewan', icon: PawPrint },
  { key: 'tools', label: 'Servis', icon: Wrench },
  { key: 'book', label: 'Buku', icon: BookOpen },
  { key: 'gadget', label: 'Gadget', icon: Smartphone },
  { key: 'beauty', label: 'Perawatan', icon: Sparkles },
  { key: 'tag', label: 'Umum', icon: Tag },
]

export const CUSTOM_CATEGORY_COLORS = [
  {
    key: 'indigo',
    label: 'Indigo',
    dot: 'bg-indigo-500',
    badge: 'bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
  },
  {
    key: 'teal',
    label: 'Teal',
    dot: 'bg-teal-500',
    badge: 'bg-teal-500/10 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400',
  },
  {
    key: 'sky',
    label: 'Biru',
    dot: 'bg-sky-500',
    badge: 'bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
  },
  {
    key: 'violet',
    label: 'Ungu',
    dot: 'bg-violet-500',
    badge: 'bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
  },
  {
    key: 'amber',
    label: 'Amber',
    dot: 'bg-amber-500',
    badge: 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  },
  {
    key: 'rose',
    label: 'Rose',
    dot: 'bg-rose-500',
    badge: 'bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
  },
  {
    key: 'pink',
    label: 'Pink',
    dot: 'bg-pink-500',
    badge: 'bg-pink-500/10 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400',
  },
  {
    key: 'cyan',
    label: 'Cyan',
    dot: 'bg-cyan-500',
    badge: 'bg-cyan-500/10 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-400',
  },
]

export function getCustomIconComponent(iconKey) {
  return CUSTOM_CATEGORY_ICONS.find((i) => i.key === iconKey)?.icon ?? Tag
}

export function getCustomColorBadge(colorKey) {
  // Backward compatibility if a user previously saved color: 'emerald' in user_metadata
  const normalized = colorKey === 'emerald' ? 'teal' : colorKey
  return CUSTOM_CATEGORY_COLORS.find((c) => c.key === normalized)?.badge ?? DEFAULT_BADGE
}

export function mergeCategories(customCategories = []) {
  const customItems = (customCategories ?? []).map((c) => ({
    id: c.id,
    value: c.name,
    icon: getCustomIconComponent(c.icon),
    badge: getCustomColorBadge(c.color),
    color: c.color,
    isCustom: true,
  }))
  return [...CATEGORIES.map((c) => ({ ...c, isCustom: false })), ...customItems]
}

export function getMergedCategoryNames(customCategories = []) {
  return mergeCategories(customCategories).map((c) => c.value)
}

export function getCategoryMeta(category, customCategories = []) {
  if (category === 'Transfer') {
    return {
      icon: ArrowLeftRight,
      badge: 'bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
    }
  }
  if (category === 'Utang & Piutang') {
    return {
      icon: Handshake,
      badge: 'bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
    }
  }
  const foundCustom = (customCategories ?? []).find(
    (c) => c.name.toLowerCase() === String(category ?? '').toLowerCase(),
  )
  if (foundCustom) {
    return {
      icon: getCustomIconComponent(foundCustom.icon),
      badge: getCustomColorBadge(foundCustom.color),
    }
  }
  const foundDefault = CATEGORIES.find((c) => c.value === category)
  return {
    icon: foundDefault?.icon ?? CircleEllipsis,
    badge: foundDefault?.badge ?? DEFAULT_BADGE,
  }
}

export function getCategoryIcon(category, customCategories = []) {
  return getCategoryMeta(category, customCategories).icon
}
