import { useState } from 'react'
import { ReceiptText } from 'lucide-react'
import TransactionItem from './TransactionItem'
import { SectionHeader } from '../wallets/WalletSection'
import Skeleton from '../ui/Skeleton'
import EmptyState from '../ui/EmptyState'
import ConfirmDialog from '../ui/ConfirmDialog'
import { formatRupiah } from '../../lib/format'
import { deleteTransaction } from '../../services/transactions'
import { useToast } from '../../context/ToastContext'

export default function RecentTransactions({ transactions, loading, onChanged }) {
  const toast = useToast()
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    try {
      await deleteTransaction(toDelete.id)
      toast.success('Transaksi dihapus dan saldo dompet dikembalikan.')
      setToDelete(null)
      onChanged()
    } catch (err) {
      toast.error(`Gagal menghapus transaksi: ${err.message}`)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section className="mt-6">
      <SectionHeader title="Transaksi terbaru" />
      <div className="mx-4 overflow-hidden rounded-2xl border border-gray-100 bg-white">
        {loading ? (
          <ul className="divide-y divide-gray-100">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="flex items-center gap-3 px-4 py-3">
                <Skeleton className="h-9 w-9 rounded-xl" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-3 w-40" />
                </div>
                <Skeleton className="h-4 w-16" />
              </li>
            ))}
          </ul>
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="Belum ada transaksi"
            description="Catat pengeluaran atau pemasukan pertamamu lewat tombol + di bawah."
          />
        ) : (
          <ul className="divide-y divide-gray-100">
            {transactions.map((t) => (
              <TransactionItem key={t.id} transaction={t} onDelete={setToDelete} />
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Hapus transaksi?"
        message={
          toDelete
            ? `${toDelete.category} ${toDelete.type === 'income' ? '+' : '-'}${formatRupiah(toDelete.amount)} akan dihapus dan saldo ${toDelete.wallets?.name ?? 'dompet'} akan ${toDelete.type === 'income' ? 'dikurangi' : 'dikembalikan'}.`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </section>
  )
}
