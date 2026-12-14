import { supabase } from '../lib/supabase'
import { adjustWalletBalance } from './wallets'

export async function fetchSavingsGoals() {
  const { data, error } = await supabase
    .from('savings_goals')
    .select('id, name, target_amount, current_amount, created_at')
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data ?? []).map((g) => ({
    ...g,
    target_amount: Number(g.target_amount) || 0,
    current_amount: Number(g.current_amount) || 0,
  }))
}

export async function createSavingsGoal({ userId, name, targetAmount }) {
  const numericTarget = Number(targetAmount)
  if (!Number.isFinite(numericTarget) || numericTarget <= 0) {
    throw new Error('Target nominal tidak valid.')
  }
  const { data, error } = await supabase
    .from('savings_goals')
    .insert({
      user_id: userId,
      name,
      target_amount: numericTarget,
      current_amount: 0,
    })
    .select('id, name, target_amount, current_amount, created_at')
    .single()
  if (error) throw error
  return {
    ...data,
    target_amount: Number(data.target_amount) || 0,
    current_amount: Number(data.current_amount) || 0,
  }
}

export async function deleteSavingsGoal(goalId) {
  const { error } = await supabase.from('savings_goals').delete().eq('id', goalId)
  if (error) throw error
}

/**
 * Atomically-ish adjusts a savings goal's current_amount by `delta`
 * using optimistic concurrency (compare-and-set on the previous value).
 */
async function adjustGoalAmount(goalId, delta, maxRetries = 3) {
  const numericDelta = Number(delta)
  if (!Number.isFinite(numericDelta)) throw new Error('Nominal tabungan tidak valid.')

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const { data: goal, error: readError } = await supabase
      .from('savings_goals')
      .select('current_amount')
      .eq('id', goalId)
      .single()
    if (readError) throw readError

    const current = goal.current_amount
    const next = (Number(current) || 0) + numericDelta

    const { data: updated, error: writeError } = await supabase
      .from('savings_goals')
      .update({ current_amount: next })
      .eq('id', goalId)
      .eq('current_amount', current)
      .select('id')
    if (writeError) throw writeError
    if (updated && updated.length > 0) return next
  }
  throw new Error('Target tabungan berubah bersamaan. Silakan coba lagi.')
}

/**
 * Adds funds to a savings goal by deducting from the chosen wallet first,
 * then incrementing the goal's current_amount. Rolls back the wallet
 * deduction if updating the goal fails.
 */
export async function addToSavingsGoal({ goalId, walletId, amount }) {
  const value = Number(amount)
  if (!value || value <= 0) throw new Error('Nominal harus lebih dari 0.')

  await adjustWalletBalance(walletId, -value)
  try {
    return await adjustGoalAmount(goalId, value)
  } catch (goalError) {
    await adjustWalletBalance(walletId, value).catch(() => {})
    throw goalError
  }
}
