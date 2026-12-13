import { Loader2 } from 'lucide-react'
import { useAuth } from './context/AuthContext'
import AuthScreen from './components/auth/AuthScreen'
import UpdatePasswordScreen from './components/auth/UpdatePasswordScreen'
import Dashboard from './pages/Dashboard'

export default function App() {
  const { user, loading, isPasswordRecovery } = useAuth()

  if (loading) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md items-center justify-center bg-gray-50">
        <Loader2 className="h-7 w-7 animate-spin text-brand-600" />
      </div>
    )
  }

  if (isPasswordRecovery) {
    return <UpdatePasswordScreen />
  }

  return user ? <Dashboard key={user.id} /> : <AuthScreen />
}
