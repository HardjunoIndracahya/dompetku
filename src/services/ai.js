import { formatMonthYear } from '../utils/format'
import { getBillDueInfo } from '../utils/finance'
import { getMergedCategoryNames } from '../lib/categories'

export function buildFinancialContext({
  wallets,
  totalBalance,
  monthly,
  categoryBreakdown,
  savingsGoals,
  totalSaved,
  monthlyBudget = 0,
  debts = [],
  recurringBills = [],
}) {
  const unpaidDebts = debts
    .filter((d) => !d.isPaid)
    .map((d) => ({ nama: d.personName, tipe: d.type, jumlah: d.amount }))
  const unpaidBills = recurringBills
    .filter((b) => !getBillDueInfo(b).isPaidThisMonth)
    .map((b) => ({ nama: b.name, jumlah: b.amount, jatuh_tempo_tgl: b.dueDay }))

  return {
    bulan: formatMonthYear(),
    total_saldo: totalBalance,
    total_ditabung: totalSaved,
    anggaran_bulanan: monthlyBudget,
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
    utang_piutang_aktif: unpaidDebts,
    tagihan_belum_dibayar: unpaidBills,
  }
}

async function postChatApi(payload) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  const contentType = res.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await res.json().catch(() => null) : null

  if (!res.ok) {
    if (res.status === 404 && !data) {
      throw new Error(
        'Endpoint /api/chat tidak ditemukan. Jalankan dengan Vercel CLI (vercel dev) atau deploy ke Vercel.',
      )
    }
    throw new Error(data?.error || `Gagal menghubungi AI (${res.status}).`)
  }
  return data
}

export async function sendChatMessage({ message, history, context }) {
  const data = await postChatApi({ mode: 'chat', message, history, context })
  if (!data?.reply) {
    throw new Error('Respons AI tidak valid.')
  }
  return data.reply
}

export async function parseTransactionWithAI({ text, wallets, customCategories = [] }) {
  const data = await postChatApi({
    mode: 'parse_transaction',
    message: text,
    wallets: wallets.map((w) => w.name),
    categories: getMergedCategoryNames(customCategories),
  })
  if (!data?.parsed) {
    throw new Error('Gagal memproses kalimat transaksi.')
  }
  return data.parsed
}

export async function scanReceiptWithAI({ imageBase64, customCategories = [] }) {
  const data = await postChatApi({
    mode: 'scan_receipt',
    imageBase64,
    categories: getMergedCategoryNames(customCategories),
  })
  if (!data?.scanned) {
    throw new Error('Gagal memindai struk belanja.')
  }
  return data.scanned
}
