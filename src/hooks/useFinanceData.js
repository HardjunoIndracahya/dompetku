import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchWallets } from '../services/wallets'
import { fetchRecentTransactions, fetchTransactionsInRange } from '../services/transactions'
import { useToast } from '../context/ToastContext'
import { addMonths, getMonthRange } from '../lib/format'
import { buildCategoryBreakdown, buildMonthlySeries } from '../lib/stats'

const STATS_MONTHS = 6

export function useFinanceData(userId) {
  const toast = useToast()
  const [wallets, setWallets] = useState([])
  const [transactions, setTransactions] = useState([])
  const [statRows, setStatRows] = useState([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(
    async ({ silent = false } = {}) => {
      if (!userId) return
      if (!silent) setLoading(true)
      try {
        const now = new Date()
        const { start } = getMonthRange(addMonths(now, -(STATS_MONTHS - 1)))
        const { end } = getMonthRange(now)
        const [w, t, rows] = await Promise.all([
          fetchWallets(),
          fetchRecentTransactions(10),
          fetchTransactionsInRange(start, end, 'type, amount, category, transaction_date'),
        ])
        setWallets(w)
        setTransactions(t)
        setStatRows(rows)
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
  const monthlySeries = useMemo(() => buildMonthlySeries(statRows, STATS_MONTHS), [statRows])
  const categoryBreakdown = useMemo(() => buildCategoryBreakdown(statRows), [statRows])
  const monthly = useMemo(() => {
    const current = monthlySeries[monthlySeries.length - 1]
    return { income: current?.income ?? 0, expense: current?.expense ?? 0 }
  }, [monthlySeries])

  return {
    wallets,
    transactions,
    monthly,
    monthlySeries,
    categoryBreakdown,
    totalBalance,
    loading,
    refresh,
  }
}
