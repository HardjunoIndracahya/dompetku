import { useEffect, useRef, useState } from 'react'
import { LogOut, Wallet } from 'lucide-react'
import { useAuth, getDisplayName } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { getGreeting } from '../../lib/format'

function AvatarMenu() {
  const { user, signOut } = useAuth()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const name = getDisplayName(user)

  useEffect(() => {
    if (!open) return
    const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false)
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  async function handleLogout() {
    const { error } = await signOut()
    if (error) toast.error(`Gagal keluar: ${error.message}`)
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/15 text-sm font-bold uppercase"
        aria-label="Menu akun"
      >
        {name.charAt(0)}
      </button>
      {open && (
        <div className="animate-fade-in absolute right-0 z-30 mt-2 w-56 rounded-2xl bg-white p-2 text-gray-800 shadow-xl">
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold">{name}</p>
            <p className="truncate text-xs text-gray-500">{user?.email}</p>
          </div>
          <div className="my-1 h-px bg-gray-100" />
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            Keluar akun
          </button>
        </div>
      )}
    </div>
  )
}

export default function Header() {
  const { user } = useAuth()
  const name = getDisplayName(user)

  return (
    <header className="rounded-b-[2rem] bg-brand-600 px-5 pt-6 pb-20 text-white">
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold tracking-tight">
          Dompet<span className="text-brand-100">Ku</span>
        </span>
        <AvatarMenu />
      </div>
      <div className="mt-5 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-xs text-white/80">
            {getGreeting()}, {name}!
          </p>
          <h1 className="mt-1 text-2xl leading-tight font-bold">
            Udah catat
            <br />
            hari ini?
          </h1>
        </div>
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15">
          <Wallet className="h-7 w-7" />
        </div>
      </div>
    </header>
  )
}
