import { supabase } from '../lib/supabase'

export async function fetchWallets() {
  const { data, error } = await supabase
    .from('wallets')
    .select('id, name, balance, icon, created_at')
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data ?? []).map((w) => ({ ...w, balance: Number(w.balance) || 0 }))
}

export async function createWallet({ userId, name, balance, icon = null }) {
  const { data, error } = await supabase
    .from('wallets')
    .insert({ user_id: userId, name, balance, icon })
    .select('id, name, balance, icon, created_at')
    .single()
  if (error) throw error
  return data
}

export async function setWalletBalance(walletId, balance) {
  const { error } = await supabase.from('wallets').update({ balance }).eq('id', walletId)
  if (error) throw error
}

export async function deleteWallet(walletId) {
  const { error } = await supabase.from('wallets').delete().eq('id', walletId)
  if (error) throw error
}

/**
 * Atomically-ish adjusts a wallet balance by `delta`.
 * Uses optimistic concurrency (compare-and-set on the old balance) and retries,
 * so two quick consecutive transactions can't overwrite each other.
 */
export async function adjustWalletBalance(walletId, delta, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const { data: wallet, error: readError } = await supabase
      .from('wallets')
      .select('balance')
      .eq('id', walletId)
      .single()
    if (readError) throw readError

    const current = wallet.balance
    const next = Number(current) + Number(delta)

    const { data: updated, error: writeError } = await supabase
      .from('wallets')
      .update({ balance: next })
      .eq('id', walletId)
      .eq('balance', current)
      .select('id')
    if (writeError) throw writeError
    if (updated && updated.length > 0) return next
  }
  throw new Error('Saldo dompet berubah bersamaan. Silakan coba lagi.')
}
