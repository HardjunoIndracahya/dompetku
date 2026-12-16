import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, Search, Sparkles } from 'lucide-react'
import { useAuth, getDisplayName } from '../../context/AuthContext'
import { getGreeting } from '../../utils/format'
import { SPRING_SNAPPY } from '../../lib/motion'

function formatLiveDateTime(date) {
  const dateStr = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
  const timeStr = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
  return `${dateStr} · ${timeStr}`
}

export default function Header({
  onOpenSettings,
  dueBillsCount = 0,
  onOpenBills,
  onQuickSearch,
  onOpenAiQuickAdd,
  onOpenAiDrawer,
}) {
  const { user } = useAuth()
  const name = getDisplayName(user)
  const [now, setNow] = useState(() => new Date())
  const [searchValue, setSearchValue] = useState('')

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(timer)
  }, [])

  function handleSearchSubmit(e) {
    e.preventDefault()
    const q = searchValue.trim()
    if (!q) return
    onQuickSearch?.(q)
    setSearchValue('')
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 pb-2">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="truncate text-lg font-bold tracking-tight text-zinc-900 md:text-xl lg:text-2xl dark:text-zinc-100">
            <span className="lg:hidden">Halo, {name}</span>
            <span className="hidden lg:inline">
              {getGreeting(now)}, {name}
            </span>
          </h1>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 lg:hidden dark:text-indigo-400">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            DompetKu
          </span>
        </div>
        <p className="mt-0.5 text-xs text-zinc-500 tabular-nums md:text-sm dark:text-zinc-400">
          <span className="lg:hidden">Pantau arus kasmu dengan tenang</span>
          <span className="hidden lg:inline">{formatLiveDateTime(now)}</span>
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        {/* Desktop Quick Search + Ctrl+K AI Command Trigger */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden items-center gap-2 rounded-2xl border border-zinc-200/80 bg-white/80 px-3 py-1.5 backdrop-blur-xl lg:flex dark:border-white/10 dark:bg-zinc-900/70"
        >
          <Search className="h-4 w-4 shrink-0 text-zinc-400 dark:text-zinc-500" />
          <input
            type="search"
            placeholder="Cari transaksi..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-40 bg-transparent text-xs text-zinc-900 outline-none placeholder:text-zinc-400 xl:w-52 dark:text-zinc-100 dark:placeholder:text-zinc-500 [&::-webkit-search-cancel-button]:hidden"
          />
          <button
            type="button"
            onClick={onOpenAiQuickAdd}
            title="Catat Cepat AI (Ctrl+K)"
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/10 px-2 py-1 text-[10px] font-bold text-indigo-600 transition-colors hover:bg-indigo-500/20 dark:text-indigo-400"
          >
            <Sparkles className="h-3 w-3" />
            Ctrl+K
          </button>
        </form>

        {/* Desktop Quick AI Slide-Over Drawer button */}
        {onOpenAiDrawer && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            onClick={onOpenAiDrawer}
            title="Buka Drawer Asisten AI"
            className="hidden h-10 items-center gap-1.5 rounded-2xl border border-indigo-500/25 bg-indigo-500/10 px-3 text-xs font-bold text-indigo-600 transition-colors hover:bg-indigo-500/20 lg:inline-flex dark:text-indigo-400"
          >
            <Sparkles className="h-4 w-4" />
            <span>Tanya AI</span>
          </motion.button>
        )}

        {dueBillsCount > 0 && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            transition={SPRING_SNAPPY}
            onClick={onOpenBills}
            aria-label={`${dueBillsCount} tagihan jatuh tempo`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-600 transition-colors hover:bg-amber-500/15 dark:text-amber-400"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-zinc-950 tabular-nums">
              {dueBillsCount}
            </span>
          </motion.button>
        )}

        {/* Mobile/Tablet Avatar (Desktop has profile card in Sidebar) */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          whileHover={{ scale: 1.04 }}
          transition={SPRING_SNAPPY}
          onClick={onOpenSettings}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-sm font-bold text-white uppercase ring-2 ring-indigo-500/50 ring-offset-2 ring-offset-[#F4F4F5] transition-shadow hover:ring-indigo-500 lg:hidden dark:bg-zinc-800 dark:ring-offset-[#09090B]"
          aria-label="Pengaturan & Profil"
        >
          {name.charAt(0)}
        </motion.button>
      </div>
    </header>
  )
}
