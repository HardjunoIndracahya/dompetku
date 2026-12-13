import { useAuth } from './context/AuthContext'
import AuthScreen from './components/auth/AuthScreen'
import UpdatePasswordScreen from './components/auth/UpdatePasswordScreen'
import Dashboard from './pages/Dashboard'
import Skeleton from './components/ui/Skeleton'

export default function App() {
  const { user, loading, isPasswordRecovery } = useAuth()

  if (loading) {
    return (
      <div className="mx-auto min-h-screen max-w-md bg-gray-50">
        <div className="rounded-b-[2rem] bg-brand-600 px-5 pt-6 pb-20">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-24 !bg-white/20" />
            <Skeleton className="h-9 w-9 rounded-full !bg-white/20" />
          </div>
          <Skeleton className="mt-6 h-3 w-32 !bg-white/20" />
          <Skeleton className="mt-2 h-7 w-44 !bg-white/20" />
        </div>
        <div className="relative z-10 mx-4 -mt-14 space-y-4 rounded-3xl bg-white p-5 shadow-lg shadow-gray-200/70">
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
  }

  if (isPasswordRecovery) {
    return <UpdatePasswordScreen />
  }

  return user ? <Dashboard key={user.id} /> : <AuthScreen />
}
