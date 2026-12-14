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
        checked ? 'bg-emerald-500 justify-end' : 'bg-gray-200 justify-start dark:bg-slate-700'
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
    <Modal open={open} onClose={onClose} title="Pengaturan & Profil">
      <div className="space-y-4">
        <div className="flex items-center gap-3.5 rounded-2xl border border-gray-100 bg-gray-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/70">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-lg font-bold text-white uppercase dark:bg-emerald-700">
            {name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-gray-900 dark:text-slate-100">{name}</p>
            <p className="truncate text-xs text-gray-500 dark:text-slate-400">{user?.email}</p>
          </div>
        </div>

        <div className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-100 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between gap-3 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-amber-400">
                {dark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">Mode Gelap</p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  {dark ? 'Tampilan gelap aktif' : 'Tampilan terang aktif'}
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
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-gray-50 dark:hover:bg-slate-800/60"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-emerald-950/70 dark:text-emerald-400">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                  Kunci PIN 4-Digit
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  {pinEnabled ? 'Aktif — ketuk untuk menonaktifkan' : 'Nonaktif — ketuk untuk membuat PIN'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  pinEnabled
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300'
                    : 'bg-gray-100 text-gray-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {pinEnabled ? 'Aktif' : 'Nonaktif'}
              </span>
              <ChevronRight className="h-4 w-4 text-gray-400 dark:text-slate-500" />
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
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-gray-50 dark:hover:bg-slate-800/60"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400">
                <Tag className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                  Kelola Kategori
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  {customCategories.length > 0
                    ? `${customCategories.length} kategori custom aktif`
                    : 'Tambah kategori dengan ikon & warna'}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-gray-400 dark:text-slate-500" />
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
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-gray-50 dark:hover:bg-slate-800/60"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                  Atur Anggaran Bulanan
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  {monthlyBudget > 0 ? `${formatRupiah(monthlyBudget)} / bulan` : 'Belum diatur'}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-gray-400 dark:text-slate-500" />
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
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-gray-50 dark:hover:bg-slate-800/60"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
                <Repeat className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                  Tagihan Rutin
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  {recurringBills.length > 0
                    ? `${recurringBills.length} tagihan terdaftar`
                    : 'Kelola tagihan & langganan bulanan'}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-gray-400 dark:text-slate-500" />
          </motion.button>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleLogout}
          className="w-full border-red-200 text-red-500 hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          <LogOut className="h-4 w-4" />
          Keluar akun
        </Button>
      </div>
    </Modal>
  )
}
