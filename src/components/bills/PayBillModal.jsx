import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Wallet } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'
import { Field, Select, TextInput } from '../ui/Field'
import { formatMonthYear, formatRupiah, monthKey, toDateInputValue } from '../../utils/format'
import { createTransaction, deleteTransaction } from '../../services/transactions'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

export default function PayBillModal({ bill, wallets, onClose, onPaid, onCreateWallet }) {
  const { user, recurringBills, updateUserMetadata } = useAuth()
  const toast = useToast()
  const lastBillRef = useRef(bill)
  if (bill) lastBillRef.current = bill
  const displayBill = bill ?? lastBillRef.current

  const [walletId, setWalletId] = useState('')
  const [date, setDate] = useState(() => toDateInputValue())
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (bill) {
      setWalletId(wallets[0]?.id ?? '')
      setDate(toDateInputValue())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bill])

  const selectedWallet = wallets.find((w) => w.id === walletId)
  const amount = Number(displayBill?.amount) || 0
  const exceedsBalance = selectedWallet && amount > selectedWallet.balance

  async function handleConfirm(e) {
    e?.preventDefault()
    if (!bill || saving) return
    if (!walletId) return toast.error('Pilih dompet terlebih dahulu.')
    if (!date) return toast.error('Tanggal wajib diisi.')

    setSaving(true)
    let createdTx = null
    try {
      const now = new Date()
      const currentMonth = monthKey(now)

      createdTx = await createTransaction({
        userId: user.id,
        walletId,
        type: 'expense',
        amount: Number(bill.amount),
        category: bill.category || 'Tagihan & pulsa',
        note: `Tagihan rutin: ${bill.name} (${formatMonthYear(now)})`.slice(0, 120),
        date,
      })

      const nextBills = recurringBills.map((b) =>
        b.id === bill.id ? { ...b, lastPaidMonth: currentMonth } : b,
      )
      const { error } = await updateUserMetadata({ recurring_bills: nextBills })
      if (error) {
        if (createdTx?.id) {
          await deleteTransaction(createdTx.id).catch(() => {})
        }
        throw error
      }

      toast.success(`Tagihan "${bill.name}" lunas & tercatat di pengeluaran.`)
      onPaid()
      onClose()
    } catch (err) {
      toast.error(`Gagal membayar tagihan: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={Boolean(bill)}
      onClose={saving ? undefined : onClose}
      title="Bayar tagihan bulan ini"
      footer={
        wallets.length > 0 && (
          <Button variant="expense" className="w-full" loading={saving} onClick={handleConfirm}>
            <CheckCircle2 className="h-4 w-4" />
            Bayar sekarang
          </Button>
        )
      }
    >
      {wallets.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="Belum ada dompet"
          description="Buat dompet dulu sebagai sumber dana pembayaran tagihan."
          action={<Button onClick={onCreateWallet}>Tambah dompet</Button>}
        />
      ) : (
        displayBill && (
          <form onSubmit={handleConfirm} className="space-y-4">
            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-zinc-900 dark:text-amber-100">
              <p className="text-xs opacity-80">
                {displayBill.name} · {displayBill.category}
              </p>
              <p className="mt-0.5 text-lg font-extrabold text-rose-600 tabular-nums dark:text-rose-400">
                -{formatRupiah(amount)}
              </p>
              <p className="mt-0.5 text-[11px] opacity-75">Periode {formatMonthYear()}</p>
            </div>

            <Field
              label="Bayar menggunakan dompet"
              hint={
                selectedWallet
                  ? `Saldo saat ini: ${formatRupiah(selectedWallet.balance)} (akan berkurang otomatis)`
                  : undefined
              }
            >
              <Select value={walletId} onChange={(e) => setWalletId(e.target.value)}>
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({formatRupiah(w.balance)})
                  </option>
                ))}
              </Select>
            </Field>

            {exceedsBalance && (
              <p className="rounded-2xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
                Nominal melebihi saldo {selectedWallet.name}. Saldo dompet akan menjadi minus.
              </p>
            )}

            <Field label="Tanggal pembayaran">
              <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
          </form>
        )
      )}
    </Modal>
  )
}
