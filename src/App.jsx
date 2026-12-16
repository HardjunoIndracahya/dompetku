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
      <div className="min-h-screen w-full overflow-x-hidden bg-[#F4F4F5] dark:bg-[#09090B]">
        <div className="mx-auto max-w-[1600px] p-4 md:p-6 lg:p-8">
          <div className="flex items-center justify-between pb-5">
            <div className="space-y-1.5">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-3.5 w-48" />
            </div>
            <Skeleton className="h-10 w-10 rounded-full" />
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-4">
              <div className="space-y-3 rounded-3xl border border-white/10 bg-zinc-900 p-6">
                <Skeleton className="h-3 w-24 !bg-white/10" />
                <Skeleton className="h-10 w-56 !bg-white/10" />
                <Skeleton className="mt-4 h-3 w-full !bg-white/10" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Skeleton className="h-20 rounded-2xl" />
                <Skeleton className="h-20 rounded-2xl" />
                <Skeleton className="h-20 rounded-2xl" />
              </div>
            </div>
            <div className="space-y-4">
              <Skeleton className="h-44 rounded-3xl" />
              <Skeleton className="h-64 rounded-3xl" />
            </div>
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
