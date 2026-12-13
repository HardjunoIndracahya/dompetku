import { addMonths, monthKey } from './format'

/** Last `count` months (oldest first), each { key: '2026-12', label: 'Des', date } */
export function lastMonths(count = 6, now = new Date()) {
  const fmt = new Intl.DateTimeFormat('id-ID', { month: 'short' })
  return Array.from({ length: count }, (_, i) => {
    const date = addMonths(now, i - (count - 1))
    return { key: monthKey(date), label: fmt.format(date).replace('.', ''), date }
  })
}

/** [{ key, label, income, expense }] for the last `count` months */
export function buildMonthlySeries(rows, count = 6, now = new Date()) {
  const months = lastMonths(count, now).map((m) => ({ ...m, income: 0, expense: 0 }))
  const byKey = Object.fromEntries(months.map((m) => [m.key, m]))
  for (const t of rows) {
    const bucket = byKey[monthKey(t.transaction_date)]
    if (!bucket) continue
    if (t.type === 'income') bucket.income += t.amount
    else if (t.type === 'expense') bucket.expense += t.amount
  }
  return months
}

/** Expense totals by category for the month containing `now`, sorted desc. */
export function buildCategoryBreakdown(rows, now = new Date()) {
  const key = monthKey(now)
  const totals = new Map()
  let grand = 0
  for (const t of rows) {
    if (t.type !== 'expense' || monthKey(t.transaction_date) !== key) continue
    const cat = t.category || 'Lainnya'
    totals.set(cat, (totals.get(cat) ?? 0) + t.amount)
    grand += t.amount
  }
  return {
    total: grand,
    items: [...totals.entries()]
      .map(([category, amount]) => ({
        category,
        amount,
        percent: grand > 0 ? (amount / grand) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount),
  }
}
