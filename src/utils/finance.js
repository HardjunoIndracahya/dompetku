import { addMonths, monthKey } from './format.js'

export const TRANSFER_CATEGORY = 'Transfer'

export function isTransferTransaction(tx) {
  return tx?.category === TRANSFER_CATEGORY
}

/** Last `count` months (oldest first), each { key: '2026-12', label: 'Des', date } */
export function lastMonths(count = 6, now = new Date()) {
  const fmt = new Intl.DateTimeFormat('id-ID', { month: 'short' })
  return Array.from({ length: count }, (_, i) => {
    const date = addMonths(now, i - (count - 1))
    return { key: monthKey(date), label: fmt.format(date).replace('.', ''), date }
  })
}

/**
 * [{ key, label, income, expense }] for the last `count` months.
 * Excludes wallet-to-wallet Transfers so analytics remain accurate.
 */
export function buildMonthlySeries(rows, count = 6, now = new Date()) {
  const months = lastMonths(count, now).map((m) => ({ ...m, income: 0, expense: 0 }))
  const byKey = Object.fromEntries(months.map((m) => [m.key, m]))
  for (const t of rows) {
    if (isTransferTransaction(t)) continue
    const bucket = byKey[monthKey(t.transaction_date)]
    if (!bucket) continue
    if (t.type === 'income') bucket.income += t.amount
    else if (t.type === 'expense') bucket.expense += t.amount
  }
  return months
}

/**
 * Expense totals by category for the month containing `now`, sorted desc.
 * Excludes wallet-to-wallet Transfers.
 */
export function buildCategoryBreakdown(rows, now = new Date()) {
  const key = monthKey(now)
  const totals = new Map()
  let grand = 0
  for (const t of rows) {
    if (t.type !== 'expense' || isTransferTransaction(t) || monthKey(t.transaction_date) !== key) {
      continue
    }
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

/**
 * Monthly budget progress and Safe-to-Spend daily calculation.
 * remainingDays includes today (at least 1 day).
 */
export function calculateBudgetStatus(monthlyBudget, currentMonthExpense, now = new Date()) {
  const budget = Math.max(0, Number(monthlyBudget) || 0)
  const spent = Math.max(0, Number(currentMonthExpense) || 0)
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const remainingDays = Math.max(1, daysInMonth - now.getDate() + 1)

  if (budget <= 0) {
    return {
      budget: 0,
      spent,
      remaining: 0,
      percent: 0,
      remainingDays,
      safeDaily: 0,
      status: 'emerald',
    }
  }

  const remaining = budget - spent
  const percent = (spent / budget) * 100
  const safeDaily = remaining > 0 ? Math.floor(remaining / remainingDays) : 0
  const status = percent > 90 ? 'red' : percent >= 75 ? 'amber' : 'emerald'

  return {
    budget,
    spent,
    remaining,
    percent,
    remainingDays,
    safeDaily,
    status,
  }
}

/**
 * Computes a 0-100 Financial Health Score from income/expense ratio,
 * savings rate & reserve, and monthly budget adherence.
 */
export function calculateFinancialHealth({
  monthlyIncome = 0,
  monthlyExpense = 0,
  totalBalance = 0,
  totalSaved = 0,
  monthlyBudget = 0,
}) {
  const income = Math.max(0, Number(monthlyIncome) || 0)
  const expense = Math.max(0, Number(monthlyExpense) || 0)
  const balance = Number(totalBalance) || 0
  const saved = Math.max(0, Number(totalSaved) || 0)
  const budget = Math.max(0, Number(monthlyBudget) || 0)

  // 1. Rasio Pengeluaran vs Pemasukan (max 40)
  let ratioScore = 20
  let ratioNote = 'Catat pemasukan bulan ini untuk analisis akurat'
  if (income > 0) {
    const ratio = expense / income
    if (ratio <= 0.5) {
      ratioScore = 40
      ratioNote = `Pengeluaran hanya ${Math.round(ratio * 100)}% dari pemasukan`
    } else if (ratio <= 0.8) {
      ratioScore = Math.round(40 - ((ratio - 0.5) / 0.3) * 14)
      ratioNote = `Pengeluaran ${Math.round(ratio * 100)}% dari pemasukan`
    } else if (ratio <= 1.0) {
      ratioScore = Math.round(26 - ((ratio - 0.8) / 0.2) * 16)
      ratioNote = `Pengeluaran mendekati pemasukan (${Math.round(ratio * 100)}%)`
    } else {
      ratioScore = Math.max(0, Math.round(10 - (ratio - 1.0) * 25))
      ratioNote = 'Pengeluaran melebihi pemasukan bulan ini'
    }
  } else if (expense > 0) {
    ratioScore = balance > expense ? 18 : 8
    ratioNote = 'Belum ada pemasukan tercatat bulan ini'
  }

  // 2. Tabungan & Cadangan (max 30)
  let savingsRatePts = 10
  if (income > 0) {
    const savingsRate = Math.max(0, (income - expense) / income)
    savingsRatePts = Math.min(20, Math.round((savingsRate / 0.25) * 20))
  }
  const reservePts = (saved > 0 ? 6 : 0) + (balance > 0 ? 4 : 0)
  const savingsScore = Math.min(30, savingsRatePts + reservePts)
  const savingsNote =
    saved > 0
      ? 'Kamu sudah punya dana tabungan aktif'
      : income > expense && income > 0
        ? 'Surplus bulan ini siap dialokasikan ke tabungan'
        : 'Mulai sisihkan sebagian saldo ke Tabungan'

  // 3. Kepatuhan Anggaran (max 30)
  let budgetScore = 15
  let budgetNote = 'Atur anggaran bulanan agar skor lebih akurat'
  if (budget > 0) {
    const usage = expense / budget
    if (usage <= 0.75) {
      budgetScore = 30
      budgetNote = `Baru terpakai ${Math.round(usage * 100)}% dari anggaran`
    } else if (usage <= 0.9) {
      budgetScore = 22
      budgetNote = `Terpakai ${Math.round(usage * 100)}%, mulai jaga ritme`
    } else if (usage <= 1.0) {
      budgetScore = 12
      budgetNote = `Hampir menyentuh batas (${Math.round(usage * 100)}%)`
    } else {
      budgetScore = Math.max(0, Math.round(10 - (usage - 1.0) * 30))
      budgetNote = `Melebihi anggaran (${Math.round(usage * 100)}%)`
    }
  }

  const score = Math.max(0, Math.min(100, ratioScore + savingsScore + budgetScore))

  let status = 'Perlu Rem Pengeluaran'
  let tone = 'red'
  if (score >= 80) {
    status = 'Sangat Sehat'
    tone = 'emerald'
  } else if (score >= 60) {
    status = 'Cukup Aman'
    tone = 'brand'
  } else if (score >= 40) {
    status = 'Perlu Waspada'
    tone = 'amber'
  }

  return {
    score,
    status,
    tone,
    breakdown: [
      { label: 'Rasio Arus Kas', score: ratioScore, max: 40, note: ratioNote },
      { label: 'Tabungan & Cadangan', score: savingsScore, max: 30, note: savingsNote },
      { label: 'Kepatuhan Anggaran', score: budgetScore, max: 30, note: budgetNote },
    ],
  }
}

/**
 * Evaluates a recurring bill's status for the current month.
 * Clamps `dueDay` (e.g. 31) to the actual last day of the month (28/29/30/31).
 */
export function getBillDueInfo(bill, now = new Date()) {
  const currentMonth = monthKey(now)
  const isPaidThisMonth = bill?.lastPaidMonth === currentMonth
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const rawDay = Math.min(31, Math.max(1, Math.round(Number(bill?.dueDay) || 1)))
  const effectiveDueDay = Math.min(rawDay, daysInMonth)
  const daysUntilDue = effectiveDueDay - now.getDate()
  const isOverdue = !isPaidThisMonth && daysUntilDue < 0
  const isDueSoon = !isPaidThisMonth && daysUntilDue <= 3

  let dueLabel = `Tgl ${effectiveDueDay}`
  if (isPaidThisMonth) {
    dueLabel = 'Sudah dibayar bulan ini'
  } else if (daysUntilDue < 0) {
    dueLabel = `Terlewat ${Math.abs(daysUntilDue)} hari (Tgl ${effectiveDueDay})`
  } else if (daysUntilDue === 0) {
    dueLabel = 'Jatuh tempo hari ini'
  } else if (daysUntilDue <= 3) {
    dueLabel = `Jatuh tempo ${daysUntilDue} hari lagi`
  }

  return {
    currentMonth,
    effectiveDueDay,
    daysUntilDue,
    isPaidThisMonth,
    isOverdue,
    isDueSoon,
    dueLabel,
  }
}

