import { useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useAuth } from './context/AuthContext'
import AuthScreen from './components/auth/AuthScreen'
import UpdatePasswordScreen from './components/auth/UpdatePasswordScreen'
import PinLockScreen from './components/security/PinLockScreen'
import OfflineBanner from './components/ui/OfflineBanner'
import Skeleton from './components/ui/Skeleton'
import Dashboard from './pages/Dashboard'
import { hasPinEnabled } from './utils/pin'

export default function App() {
  const { user, loading, isPasswordRecovery } = useAuth()
  const [pinEnabled, setPinEnabled] = useState(() => hasPinEnabled())
  const [pinUnlocked, setPinUnlocked] = useState(() => !hasPinEnabled())

  useEffect(() => {
    if (!user) {
      const enabled = hasPinEnabled()
      setPinEnabled(enabled)
      setPinUnlocked(!enabled)
    }
  }, [user])

  let content

  if (loading) {
    content = (
      <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-gray-50 dark:bg-slate-950">
        <div className="rounded-b-[2rem] bg-brand-600 px-5 pt-6 pb-20 dark:bg-emerald-900">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-24 !bg-white/20 !bg-none" />
            <Skeleton className="h-9 w-9 rounded-full !bg-white/20 !bg-none" />
          </div>
          <Skeleton className="mt-6 h-3 w-32 !bg-white/20 !bg-none" />
          <Skeleton className="mt-2 h-7 w-44 !bg-white/20 !bg-none" />
        </div>
        <div className="relative z-10 mx-4 -mt-14 space-y-4 rounded-3xl bg-white p-5 shadow-lg shadow-gray-200/70 dark:border dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-9 w-48" />
          <div className="grid grid-cols-3 gap-2">
            <Skeleton className="h-14 rounded-xl" />
            <Skeleton className="h-14 rounded-xl" />
            <Skeleton className="h-14 rounded-xl" />
          </div>
        </div>
      </div>
    )
  } else if (isPasswordRecovery) {
    content = <UpdatePasswordScreen />
  } else if (!user) {
    content = <AuthScreen />
  } else if (pinEnabled && !pinUnlocked) {
    content = <PinLockScreen key="pin-lock" onUnlock={() => setPinUnlocked(true)} />
  } else {
    content = (
      <Dashboard
        key={user.id}
        pinEnabled={pinEnabled}
        onPinStatusChange={(enabled) => {
          setPinEnabled(enabled)
          setPinUnlocked(true)
        }}
      />
    )
  }

  return (
    <>
      <OfflineBanner />
      <AnimatePresence mode="wait" initial={false}>
        {content}
      </AnimatePresence>
    </>
  )
}
