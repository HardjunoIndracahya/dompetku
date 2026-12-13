import { useCallback, useEffect, useState } from 'react'
import { fetchTransactionsInRange } from '../services/transactions'
import { getMonthRange } from '../lib/format'
import { useToast } from '../context/ToastContext'

/** All transactions in the month of `month` (a Date). Re-fetches when `version` changes. */
export function useMonthTransactions(month, version = 0) {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)

  const monthTime = month.getTime()

  useEffect(() => {
    let cancelled = false
    const { start, end } = getMonthRange(new Date(monthTime))
    setLoading(true)
    fetchTransactionsInRange(start, end)
      .then((data) => !cancelled && setRows(data))
      .catch((err) => !cancelled && toast.error(`Gagal memuat riwayat: ${err.message}`))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [monthTime, version, reloadKey, toast])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  return { rows, loading, reload }
}
