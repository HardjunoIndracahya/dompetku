import { useState } from 'react'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { formatRupiah } from '../lib/format'
import { deleteTransaction } from '../services/transactions'
import { useToast } from '../context/ToastContext'

/**
 * Shared delete flow (confirmation + wallet balance revert).
 * Returns `requestDelete(tx)` and a `dialog` element to render.
 */
export function useTransactionDelete(onDeleted) {
  const toast = useToast()
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!toDelete || deleting) return
    setDeleting(true)
    try {
      await deleteTransaction(toDelete.id)
      toast.success('Transaksi dihapus dan saldo dompet dikembalikan.')
      setToDelete(null)
      onDeleted?.()
    } catch (err) {
      toast.error(`Gagal menghapus transaksi: ${err.message}`)
    } finally {
      setDeleting(false)
    }
  }

  const dialog = (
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
  )

  return { requestDelete: setToDelete, dialog }
}
