import { supabase } from '../lib/supabase'
import { getMonthRange } from '../utils/format'
import { TRANSFER_CATEGORY, isTransferTransaction } from '../utils/finance'
import { adjustWalletBalance } from './wallets'

const signedAmount = (type, amount) => (type === 'income' ? Number(amount) : -Number(amount))

const PAGE_SIZE = 1000
const LIST_COLUMNS =
  'id, wallet_id, type, amount, category, note, transaction_date, created_at, wallets(name)'

/**
 * Fetches every transaction with transaction_date in [start, end] (YYYY-MM-DD),
 * paging past Supabase's default 1000-row limit.
 */
export async function fetchTransactionsInRange(start, end, columns = LIST_COLUMNS) {
  const rows = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from('transactions')
      .select(columns)
      .gte('transaction_date', start)
      .lte('transaction_date', end)
      .order('transaction_date', { ascending: false })
      .order('created_at', { ascending: false })
      .range(from, from + PAGE_SIZE - 1)
    if (error) throw error
    rows.push(...(data ?? []))
    if (!data || data.length < PAGE_SIZE) break
  }
  return rows.map((t) => ({ ...t, amount: Number(t.amount) || 0 }))
}

export async function fetchRecentTransactions(limit = 10) {
  const { data, error } = await supabase
    .from('transactions')
    .select(LIST_COLUMNS)
    .order('transaction_date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return (data ?? []).map((t) => ({ ...t, amount: Number(t.amount) || 0 }))
}

export async function fetchMonthlyTotals(date = new Date()) {
  const { start, end } = getMonthRange(date)
  const { data, error } = await supabase
    .from('transactions')
    .select('type, amount, category')
    .gte('transaction_date', start)
    .lte('transaction_date', end)
  if (error) throw error
  return (data ?? []).reduce(
    (acc, t) => {
      if (isTransferTransaction(t)) return acc
      if (t.type === 'income') acc.income += Number(t.amount) || 0
      else if (t.type === 'expense') acc.expense += Number(t.amount) || 0
      return acc
    },
    { income: 0, expense: 0 },
  )
}

/**
 * Inserts a transaction and applies it to the wallet balance.
 * If the balance update fails, the inserted transaction is rolled back.
 */
export async function createTransaction({ userId, walletId, type, amount, category, note, date }) {
  const numericAmount = Number(amount)
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error('Nominal transaksi harus lebih dari 0.')
  }

  const { data: tx, error } = await supabase
    .from('transactions')
    .insert({
      user_id: userId,
      wallet_id: walletId,
      type,
      amount: numericAmount,
      category,
      note: note || null,
      transaction_date: date,
    })
    .select('id')
    .single()
  if (error) throw error

  try {
    await adjustWalletBalance(walletId, signedAmount(type, numericAmount))
  } catch (balanceError) {
    await supabase.from('transactions').delete().eq('id', tx.id)
    throw balanceError
  }
  return tx
}

/**
 * Updates an existing transaction and reconciles wallet balance(s) accurately across:
 * - amount changes
 * - income <-> expense type switches
 * - moving to a different wallet
 */
export async function updateTransaction(
  transactionId,
  { walletId, type, amount, category, note, date },
) {
  const numericAmount = Number(amount)
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error('Nominal transaksi harus lebih dari 0.')
  }

  const { data: oldTx, error: readError } = await supabase
    .from('transactions')
    .select('id, wallet_id, type, amount, category, note, transaction_date')
    .eq('id', transactionId)
    .single()
  if (readError) throw readError

  const oldDelta = signedAmount(oldTx.type, Number(oldTx.amount) || 0)
  const newDelta = signedAmount(type, numericAmount)
  const sameWallet = oldTx.wallet_id === walletId

  // Reconcile balances first, rolling back cleanly if any step fails.
  if (sameWallet) {
    const netDiff = newDelta - oldDelta
    if (netDiff !== 0 && walletId) {
      await adjustWalletBalance(walletId, netDiff)
    }
  } else {
    if (oldTx.wallet_id) {
      await adjustWalletBalance(oldTx.wallet_id, -oldDelta)
    }
    try {
      if (walletId) {
        await adjustWalletBalance(walletId, newDelta)
      }
    } catch (newWalletErr) {
      if (oldTx.wallet_id) {
        await adjustWalletBalance(oldTx.wallet_id, oldDelta).catch(() => {})
      }
      throw newWalletErr
    }
  }

  const { error: updateError } = await supabase
    .from('transactions')
    .update({
      wallet_id: walletId,
      type,
      amount: numericAmount,
      category,
      note: note || null,
      transaction_date: date,
    })
    .eq('id', transactionId)

  if (updateError) {
    // Roll back balance changes if the transaction update failed
    if (sameWallet) {
      const netDiff = newDelta - oldDelta
      if (netDiff !== 0 && walletId) {
        await adjustWalletBalance(walletId, -netDiff).catch(() => {})
      }
    } else {
      if (walletId) await adjustWalletBalance(walletId, -newDelta).catch(() => {})
      if (oldTx.wallet_id) await adjustWalletBalance(oldTx.wallet_id, oldDelta).catch(() => {})
    }
    throw updateError
  }
}

/**
 * Wallet-to-wallet transfer ("Pindah Saldo"):
 * Deducts `amount` from source wallet, adds `amount` to destination wallet,
 * and inserts 2 Transfer records into `transactions`.
 */
export async function transferBetweenWallets({
  userId,
  fromWalletId,
  toWalletId,
  fromWalletName,
  toWalletName,
  amount,
  note,
  date,
}) {
  const value = Number(amount)
  if (!value || value <= 0) throw new Error('Nominal transfer harus lebih dari 0.')
  if (!fromWalletId || !toWalletId) throw new Error('Pilih dompet asal dan tujuan.')
  if (fromWalletId === toWalletId) throw new Error('Dompet asal dan tujuan tidak boleh sama.')

  await adjustWalletBalance(fromWalletId, -value)
  try {
    await adjustWalletBalance(toWalletId, value)
  } catch (destErr) {
    await adjustWalletBalance(fromWalletId, value).catch(() => {})
    throw destErr
  }

  const trimmedNote = (note ?? '').trim()
  const outNote = trimmedNote ? `${trimmedNote} (ke ${toWalletName})` : `Transfer ke ${toWalletName}`
  const inNote = trimmedNote ? `${trimmedNote} (dari ${fromWalletName})` : `Transfer dari ${fromWalletName}`

  const { error: insertError } = await supabase.from('transactions').insert([
    {
      user_id: userId,
      wallet_id: fromWalletId,
      type: 'expense',
      amount: value,
      category: TRANSFER_CATEGORY,
      note: outNote,
      transaction_date: date,
    },
    {
      user_id: userId,
      wallet_id: toWalletId,
      type: 'income',
      amount: value,
      category: TRANSFER_CATEGORY,
      note: inNote,
      transaction_date: date,
    },
  ])

  if (insertError) {
    await adjustWalletBalance(toWalletId, -value).catch(() => {})
    await adjustWalletBalance(fromWalletId, value).catch(() => {})
    throw insertError
  }
}

/**
 * Reverts the transaction's effect on its wallet, then deletes it.
 * If the delete fails, the wallet adjustment is reverted.
 */
export async function deleteTransaction(transactionId) {
  const { data: tx, error: readError } = await supabase
    .from('transactions')
    .select('id, wallet_id, type, amount')
    .eq('id', transactionId)
    .single()
  if (readError) throw readError

  const revertDelta = -signedAmount(tx.type, tx.amount)
  if (tx.wallet_id) await adjustWalletBalance(tx.wallet_id, revertDelta)

  const { error: deleteError } = await supabase.from('transactions').delete().eq('id', transactionId)
  if (deleteError) {
    if (tx.wallet_id) await adjustWalletBalance(tx.wallet_id, -revertDelta).catch(() => {})
    throw deleteError
  }
}
