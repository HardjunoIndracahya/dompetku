function escapeCsvCell(value) {
  const str = String(value ?? '')
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

/**
 * Exports filtered transactions to a UTF-8 BOM CSV file that opens cleanly in Excel.
 */
export function exportTransactionsToCsv(transactions, filename = 'dompetku-riwayat.csv') {
  const headers = ['Tanggal', 'Tipe', 'Kategori', 'Dompet', 'Catatan', 'Nominal']
  const lines = [headers.map(escapeCsvCell).join(',')]

  for (const tx of transactions) {
    const row = [
      String(tx.transaction_date ?? '').slice(0, 10),
      tx.type === 'income' ? 'Masuk' : 'Keluar',
      tx.category ?? '',
      tx.wallets?.name ?? 'Dompet terhapus',
      tx.note ?? '',
      Math.round(Number(tx.amount) || 0),
    ]
    lines.push(row.map(escapeCsvCell).join(','))
  }

  const csvContent = `\uFEFF${lines.join('\r\n')}`
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
