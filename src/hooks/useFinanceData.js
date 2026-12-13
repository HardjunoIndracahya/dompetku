import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchWallets } from '../services/wallets'
import { fetchMonthlyTotals, fetchRecentTransactions } from '../services/transactions'
import { useToast } from '../context/ToastContext'

export function useFinanceData(userId) {
  const toast = useToast()
  const [wallets, setWallets] = useState([])
  const [transactions, setTransactions] = useState([])
  const [monthly, setMonthly] = useState({ income: 0, expense: 0 })
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(
    async ({ silent = false } = {}) => {
      if (!userId) return
      if (!silent) setLoading(true)
      try {
        const [w, t, m] = await Promise.all([
          fetchWallets(),
          fetchRecentTransactions(10),
          fetchMonthlyTotals(),
        ])
        setWallets(w)
        setTransactions(t)
        setMonthly(m)
      } catch (err) {
        toast.error(`Gagal memuat data: ${err.message}`)
      } finally {
        setLoading(false)
      }
    },
    [userId, toast],
  )

  useEffect(() => {
    refresh()
  }, [refresh])

  const totalBalance = useMemo(() => wallets.reduce((sum, w) => sum + w.balance, 0), [wallets])

  return { wallets, transactions, monthly, totalBalance, loading, refresh }
}
