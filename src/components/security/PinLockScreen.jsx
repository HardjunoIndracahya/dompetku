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
      className="mx-auto flex min-h-screen max-w-md flex-col justify-between overflow-x-hidden bg-gray-50 dark:bg-slate-950"
    >
      <div className="rounded-b-[2rem] bg-brand-600 px-6 pt-12 pb-16 text-center text-white dark:bg-emerald-900">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
          <Wallet className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold">DompetKu Terkunci</h1>
        <p className="mt-1 text-xs text-white/80">
          Halo {getDisplayName(user)}, masukkan PIN 4 digit kamu.
        </p>
      </div>

      <div className="relative z-10 mx-4 -mt-10 flex-1">
        <div className="rounded-3xl border border-gray-100 bg-white px-5 py-7 shadow-lg shadow-gray-200/70 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
          <div className="mb-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-slate-400">
            <Lock className="h-3.5 w-3.5 text-brand-600 dark:text-emerald-400" />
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
                className="flex flex-col items-center gap-0.5 text-[10px] font-semibold text-gray-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400"
              >
                <LogOut className="h-4 w-4" />
                <span>Keluar</span>
              </motion.button>
            }
          />
        </div>
      </div>

      <p className="px-6 py-6 text-center text-[11px] text-gray-400 dark:text-slate-500">
        Lupa PIN? Ketuk <strong>Keluar</strong> lalu masuk ulang dengan email & kata sandimu.
      </p>
    </motion.div>
  )
}
