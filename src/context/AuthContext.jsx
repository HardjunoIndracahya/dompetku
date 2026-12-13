import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false)

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next)
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true)
      } else if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false)
      }
    })

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    return () => sub.subscription.unsubscribe()
  }, [])

  const clearPasswordRecovery = useCallback(() => setIsPasswordRecovery(false), [])

  const updateUserMetadata = useCallback(async (data) => {
    const result = await supabase.auth.updateUser({ data })
    if (!result.error && result.data?.user) {
      setSession((prev) => (prev ? { ...prev, user: result.data.user } : prev))
    }
    return result
  }, [])

  const user = session?.user ?? null
  const monthlyBudget = Math.max(0, Number(user?.user_metadata?.monthly_budget) || 0)

  const value = useMemo(
    () => ({
      session,
      user,
      monthlyBudget,
      loading,
      isPasswordRecovery,
      clearPasswordRecovery,
      updateUserMetadata,
      signIn: (email, password) => supabase.auth.signInWithPassword({ email, password }),
      signUp: (email, password, fullName) =>
        supabase.auth.signUp({
          email,
          password,
          options: { data: fullName ? { full_name: fullName } : undefined },
        }),
      resetPassword: (email) =>
        supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        }),
      updatePassword: (password) => supabase.auth.updateUser({ password }),
      signOut: () => supabase.auth.signOut(),
    }),
    [session, user, monthlyBudget, loading, isPasswordRecovery, clearPasswordRecovery, updateUserMetadata],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

export function getDisplayName(user) {
  if (!user) return ''
  const meta = user.user_metadata ?? {}
  return meta.full_name || meta.name || user.email?.split('@')[0] || 'Kamu'
}
