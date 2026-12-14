import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

function normalizeDebts(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((d) => d && d.id && d.personName)
    .map((d) => ({
      id: String(d.id),
      personName: String(d.personName),
      type: d.type === 'utang' ? 'utang' : 'piutang',
      amount: Math.max(0, Number(d.amount) || 0),
      note: String(d.note ?? ''),
      dueDate: String(d.dueDate ?? ''),
      isPaid: Boolean(d.isPaid),
      createdAt: String(d.createdAt ?? ''),
    }))
}

function normalizeRecurringBills(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((b) => b && b.id && b.name)
    .map((b) => ({
      id: String(b.id),
      name: String(b.name),
      amount: Math.max(0, Number(b.amount) || 0),
      category: String(b.category || 'Tagihan & pulsa'),
      dueDay: Math.min(31, Math.max(1, Math.round(Number(b.dueDay) || 1))),
      lastPaidMonth: String(b.lastPaidMonth ?? ''),
    }))
}

function normalizeCustomCategories(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((c) => c && c.id && c.name)
    .map((c) => ({
      id: String(c.id),
      name: String(c.name),
      icon: String(c.icon || 'tag'),
      color: String(c.color || 'emerald'),
    }))
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false)
  const userRef = useRef(null)
  userRef.current = session?.user ?? null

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

  /**
   * Explicitly merges partial updates with existing user_metadata so updating one key
   * (e.g. `debts`) never overwrites `monthly_budget`, `recurring_bills`, or `custom_categories`.
   */
  const updateUserMetadata = useCallback(async (partialData) => {
    const existing = userRef.current?.user_metadata ?? {}
    const merged = { ...existing, ...partialData }
    const result = await supabase.auth.updateUser({ data: merged })
    if (!result.error && result.data?.user) {
      userRef.current = result.data.user
      setSession((prev) => (prev ? { ...prev, user: result.data.user } : prev))
    }
    return result
  }, [])

  const user = session?.user ?? null
  const meta = user?.user_metadata
  const monthlyBudget = Math.max(0, Number(meta?.monthly_budget) || 0)
  const debts = useMemo(() => normalizeDebts(meta?.debts), [meta?.debts])
  const recurringBills = useMemo(() => normalizeRecurringBills(meta?.recurring_bills), [meta?.recurring_bills])
  const customCategories = useMemo(
    () => normalizeCustomCategories(meta?.custom_categories),
    [meta?.custom_categories],
  )

  const value = useMemo(
    () => ({
      session,
      user,
      monthlyBudget,
      debts,
      recurringBills,
      customCategories,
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
    [
      session,
      user,
      monthlyBudget,
      debts,
      recurringBills,
      customCategories,
      loading,
      isPasswordRecovery,
      clearPasswordRecovery,
      updateUserMetadata,
    ],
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
