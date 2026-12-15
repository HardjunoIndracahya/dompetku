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
      <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-[#F4F4F5] px-4 pt-6 dark:bg-[#09090B]">
        <div className="flex items-center justify-between pb-4">
          <div className="space-y-1.5">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-3 w-40" />
          </div>
          <Skeleton className="h-10 w-10 rounded-full" />
        </div>
        <div className="space-y-3 rounded-3xl border border-white/10 bg-zinc-900 p-5">
          <Skeleton className="h-3 w-20 !bg-white/10" />
          <Skeleton className="h-9 w-48 !bg-white/10" />
          <Skeleton className="mt-4 h-3 w-full !bg-white/10" />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          <Skeleton className="h-16 rounded-2xl" />
          <Skeleton className="h-16 rounded-2xl" />
          <Skeleton className="h-16 rounded-2xl" />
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
