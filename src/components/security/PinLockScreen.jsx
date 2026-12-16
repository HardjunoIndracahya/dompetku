import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Lock, LogOut, Wallet } from 'lucide-react'
import PinNumpad from './PinNumpad'
import { clearPin, verifyPin } from '../../utils/pin'
import { useAuth, getDisplayName } from '../../context/AuthContext'
import { SPRING_SNAPPY } from '../../lib/motion'

export default function PinLockScreen({ onUnlock }) {
  const { user, signOut } = useAuth()
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [shakeKey, setShakeKey] = useState(0)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    if (pin.length !== 4) return
    let active = true
    setChecking(true)
    verifyPin(pin)
      .then((ok) => {
        if (!active) return
        if (ok) {
          onUnlock()
        } else {
          setError('PIN salah. Coba lagi.')
          setShakeKey((k) => k + 1)
          setPin('')
        }
      })
      .finally(() => {
        if (active) setChecking(false)
      })
    return () => {
      active = false
    }
  }, [pin, onUnlock])

  async function handleForgotPinLogout() {
    clearPin()
    await signOut()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.2 }}
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#F4F4F5] px-4 py-8 dark:bg-[#09090B]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl dark:bg-indigo-600/25"
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/30">
            <Wallet className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
            DompetKu Terkunci
          </h1>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Halo {getDisplayName(user)}, masukkan PIN 4 digit kamu.
          </p>
        </div>

        <div className="rounded-3xl border border-zinc-200/80 bg-white/85 px-5 py-7 shadow-2xl shadow-black/5 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/75 dark:shadow-black/40">
          <div className="mb-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            <Lock className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Masukkan PIN 4 Digit</span>
          </div>

          <PinNumpad
            value={pin}
            onChange={(next) => {
              setError('')
              setPin(next)
            }}
            error={error}
            shakeKey={shakeKey}
            disabled={checking}
            leftSlot={
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                transition={SPRING_SNAPPY}
                onClick={handleForgotPinLogout}
                title="Keluar akun & hapus kunci PIN"
                className="flex flex-col items-center gap-0.5 text-[10px] font-semibold text-zinc-400 hover:text-rose-500 dark:text-zinc-500 dark:hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
                <span>Keluar</span>
              </motion.button>
            }
          />
        </div>

        <p className="mt-5 px-4 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
          Lupa PIN? Ketuk <strong>Keluar</strong> lalu masuk ulang dengan email & kata sandimu.
        </p>
      </div>
    </motion.div>
  )
}
