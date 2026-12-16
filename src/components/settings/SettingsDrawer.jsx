import { motion } from 'framer-motion'
import { ChevronRight, Lock, LogOut, Moon, Repeat, SlidersHorizontal, Sun, Tag } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { useAuth, getDisplayName } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { useToast } from '../../context/ToastContext'
import { formatRupiah } from '../../utils/format'
import { SPRING_SNAPPY } from '../../lib/motion'

function SpringSwitch({ checked, onToggle, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
        checked ? 'bg-indigo-600 justify-end' : 'bg-zinc-200 justify-start dark:bg-zinc-700'
      }`}
    >
      <motion.span
        layout
        transition={SPRING_SNAPPY}
        className="h-5 w-5 rounded-full bg-white shadow-sm"
      />
    </button>
  )
}

export default function SettingsDrawer({
  open,
  onClose,
  pinEnabled,
  onOpenPinSetup,
  onOpenBudget,
  onOpenCategories,
  onOpenBills,
}) {
  const { user, monthlyBudget, customCategories, recurringBills, signOut } = useAuth()
  const { dark, toggleDark } = useTheme()
  const toast = useToast()
  const name = getDisplayName(user)

  async function handleLogout() {
    const { error } = await signOut()
    if (error) {
      toast.error(`Gagal keluar: ${error.message}`)
    } else {
      onClose()
    }
  }

  return (
    <Modal open={open} onClose={onClose} variant="drawer" title="Pengaturan & Profil">
      <div className="space-y-4">
        <div className="flex items-center gap-3.5 rounded-2xl border border-zinc-200/80 bg-zinc-100/70 p-3.5 dark:border-white/10 dark:bg-zinc-800/60">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-bold text-white uppercase shadow-sm shadow-indigo-500/30">
            {name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">{name}</p>
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{user?.email}</p>
          </div>
        </div>

        <div className="divide-y divide-zinc-200/60 overflow-hidden rounded-2xl border border-zinc-200/80 bg-white dark:divide-white/5 dark:border-white/10 dark:bg-zinc-950/60">
          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between gap-3 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-amber-400">
                {dark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Mode Gelap</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {dark ? 'Tema Obsidian aktif' : 'Tema Terang aktif'}
                </p>
              </div>
            </div>
            <SpringSwitch checked={dark} onToggle={toggleDark} label="Aktifkan Mode Gelap" />
          </div>

          {/* 4-Digit PIN Lock */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            transition={SPRING_SNAPPY}
            onClick={() => {
              onClose()
              onOpenPinSetup(pinEnabled ? 'disable' : 'enable')
            }}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.03]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Kunci PIN 4-Digit
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {pinEnabled ? 'Aktif — ketuk untuk menonaktifkan' : 'Nonaktif — ketuk untuk membuat PIN'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  pinEnabled
                    ? 'bg-teal-500/15 text-teal-600 dark:text-teal-400'
                    : 'bg-zinc-200/70 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                }`}
              >
                {pinEnabled ? 'Aktif' : 'Nonaktif'}
              </span>
              <ChevronRight className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
            </div>
          </motion.button>

          {/* Kelola Kategori */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            transition={SPRING_SNAPPY}
            onClick={() => {
              onClose()
              onOpenCategories()
            }}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.03]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                <Tag className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Kelola Kategori
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {customCategories.length > 0
                    ? `${customCategories.length} kategori custom aktif`
                    : 'Tambah kategori dengan ikon & warna'}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
          </motion.button>

          {/* Monthly Budget Shortcut */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            transition={SPRING_SNAPPY}
            onClick={() => {
              onClose()
              onOpenBudget()
            }}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.03]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Atur Anggaran Bulanan
                </p>
                <p className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                  {monthlyBudget > 0 ? `${formatRupiah(monthlyBudget)} / bulan` : 'Belum diatur'}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
          </motion.button>

          {/* Tagihan Rutin Shortcut */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            transition={SPRING_SNAPPY}
            onClick={() => {
              onClose()
              onOpenBills()
            }}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.03]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
                <Repeat className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Tagihan Rutin
                </p>
                <p className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                  {recurringBills.length > 0
                    ? `${recurringBills.length} tagihan terdaftar`
                    : 'Kelola tagihan & langganan bulanan'}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
          </motion.button>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleLogout}
          className="w-full border-rose-500/30 text-rose-600 hover:bg-rose-500/10 dark:border-rose-500/30 dark:bg-zinc-900/70 dark:text-rose-400 dark:hover:bg-rose-500/15"
        >
          <LogOut className="h-4 w-4" />
          Keluar akun
        </Button>
      </div>
    </Modal>
  )
}
