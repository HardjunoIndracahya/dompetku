import { formatMonthYear } from '../lib/format'

export function buildFinancialContext({
  wallets,
  totalBalance,
  monthly,
  categoryBreakdown,
  savingsGoals,
  totalSaved,
}) {
  return {
    bulan: formatMonthYear(),
    total_saldo: totalBalance,
    total_ditabung: totalSaved,
    bulan_ini: {
      masuk: monthly.income,
      keluar: monthly.expense,
    },
    dompet: wallets.map((w) => ({
      nama: w.name,
      saldo: w.balance,
    })),
    pengeluaran_per_kategori: categoryBreakdown.items.map((c) => ({
      kategori: c.category,
      jumlah: c.amount,
      persen: Math.round(c.percent),
    })),
    target_tabungan: savingsGoals.map((g) => ({
      nama: g.name,
      terkumpul: g.current_amount,
      target: g.target_amount,
    })),
  }
}

export async function sendChatMessage({ message, history, context }) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history, context }),
  })

  const contentType = res.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await res.json().catch(() => null) : null

  if (!res.ok) {
    if (res.status === 404 && !data) {
      throw new Error(
        'Endpoint /api/chat tidak ditemukan. Jalankan dengan Vercel CLI (vercel dev) atau deploy ke Vercel.',
      )
    }
    throw new Error(data?.error || `Gagal mengirim pesan (${res.status}).`)
  }

  if (!data?.reply) {
    throw new Error('Respons AI tidak valid.')
  }

  return data.reply
}
