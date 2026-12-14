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
  'bg-brand-50 text-brand-700 dark:bg-emerald-950/70 dark:text-emerald-400'

export const CATEGORIES = [
  { value: 'Makan & minum', icon: Utensils, badge: DEFAULT_BADGE },
  { value: 'Transportasi', icon: Car, badge: DEFAULT_BADGE },
  { value: 'Tagihan & pulsa', icon: Zap, badge: DEFAULT_BADGE },
  { value: 'Hiburan', icon: Film, badge: DEFAULT_BADGE },
  { value: 'Belanja', icon: ShoppingBag, badge: DEFAULT_BADGE },
  { value: 'Dokumen & Administrasi', icon: Mail, badge: DEFAULT_BADGE },
  { value: 'Gaji', icon: Briefcase, badge: DEFAULT_BADGE },
  { value: 'Lainnya', icon: CircleEllipsis, badge: DEFAULT_BADGE },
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
    key: 'emerald',
    label: 'Hijau',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400',
  },
  {
    key: 'sky',
    label: 'Biru',
    dot: 'bg-sky-500',
    badge: 'bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-400',
  },
  {
    key: 'violet',
    label: 'Ungu',
    dot: 'bg-violet-500',
    badge: 'bg-violet-50 text-violet-700 dark:bg-violet-950/70 dark:text-violet-400',
  },
  {
    key: 'amber',
    label: 'Kuning',
    dot: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400',
  },
  {
    key: 'rose',
    label: 'Merah',
    dot: 'bg-rose-500',
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-400',
  },
  {
    key: 'pink',
    label: 'Pink',
    dot: 'bg-pink-500',
    badge: 'bg-pink-50 text-pink-700 dark:bg-pink-950/70 dark:text-pink-400',
  },
  {
    key: 'teal',
    label: 'Teal',
    dot: 'bg-teal-500',
    badge: 'bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-400',
  },
  {
    key: 'indigo',
    label: 'Indigo',
    dot: 'bg-indigo-500',
    badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-400',
  },
]

export function getCustomIconComponent(iconKey) {
  return CUSTOM_CATEGORY_ICONS.find((i) => i.key === iconKey)?.icon ?? Tag
}

export function getCustomColorBadge(colorKey) {
  return CUSTOM_CATEGORY_COLORS.find((c) => c.key === colorKey)?.badge ?? DEFAULT_BADGE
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
      badge: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400',
    }
  }
  if (category === 'Utang & Piutang') {
    return {
      icon: Handshake,
      badge: 'bg-violet-50 text-violet-700 dark:bg-violet-950/70 dark:text-violet-400',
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
