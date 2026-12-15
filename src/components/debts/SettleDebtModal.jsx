import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Wallet } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'
import { Field, Select, TextInput } from '../ui/Field'
import { formatRupiah, toDateInputValue } from '../../utils/format'
import { createTransaction, deleteTransaction } from '../../services/transactions'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

export default function SettleDebtModal({ debt, wallets, onClose, onSettled, onCreateWallet }) {
  const { user, debts, updateUserMetadata } = useAuth()
  const toast = useToast()
  const lastDebtRef = useRef(debt)
  if (debt) lastDebtRef.current = debt
  const displayDebt = debt ?? lastDebtRef.current

  const [walletId, setWalletId] = useState('')
  const [date, setDate] = useState(() => toDateInputValue())
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (debt) {
      setWalletId(wallets[0]?.id ?? '')
      setDate(toDateInputValue())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debt])

  const isPiutang = displayDebt?.type === 'piutang'
  const selectedWallet = wallets.find((w) => w.id === walletId)
  const amount = Number(displayDebt?.amount) || 0
  const exceedsBalance = !isPiutang && selectedWallet && amount > selectedWallet.balance

  async function handleConfirm(e) {
    e?.preventDefault()
    if (!debt || saving) return
    if (!walletId) return toast.error('Pilih dompet terlebih dahulu.')
    if (!date) return toast.error('Tanggal wajib diisi.')

    setSaving(true)
    let createdTx = null
    try {
      const txType = debt.type === 'piutang' ? 'income' : 'expense'
      const baseNote =
        debt.type === 'piutang'
          ? `Pelunasan piutang dari ${debt.personName}`
          : `Bayar utang ke ${debt.personName}`
      const fullNote = debt.note ? `${baseNote} (${debt.note})` : baseNote

      createdTx = await createTransaction({
        userId: user.id,
        walletId,
        type: txType,
        amount: Number(debt.amount),
        category: 'Utang & Piutang',
        note: fullNote.slice(0, 120),
        date,
      })

      const nextDebts = debts.map((d) => (d.id === debt.id ? { ...d, isPaid: true } : d))
      const { error } = await updateUserMetadata({ debts: nextDebts })
      if (error) {
        if (createdTx?.id) {
          await deleteTransaction(createdTx.id).catch(() => {})
        }
        throw error
      }

      toast.success(
        `${debt.type === 'piutang' ? 'Piutang' : 'Utang'} ${debt.personName} ditandai lunas & saldo diperbarui.`,
      )
      onSettled()
      onClose()
    } catch (err) {
      toast.error(`Gagal menyelesaikan: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={Boolean(debt)}
      onClose={saving ? undefined : onClose}
      title="Tandai lunas"
      footer={
        wallets.length > 0 && (
          <Button
            variant={isPiutang ? 'income' : 'expense'}
            className="w-full"
            loading={saving}
            onClick={handleConfirm}
          >
            <CheckCircle2 className="h-4 w-4" />
            Konfirmasi lunas
          </Button>
        )
      }
    >
      {wallets.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="Belum ada dompet"
          description="Buat dompet dulu agar pelunasan bisa tercatat otomatis ke saldomu."
          action={<Button onClick={onCreateWallet}>Tambah dompet</Button>}
        />
      ) : (
        displayDebt && (
          <form onSubmit={handleConfirm} className="space-y-4">
            <div
              className={`rounded-2xl border px-4 py-3 ${
                isPiutang
                  ? 'border-teal-500/20 bg-teal-500/10 text-zinc-900 dark:text-teal-100'
                  : 'border-rose-500/20 bg-rose-500/10 text-zinc-900 dark:text-rose-100'
              }`}
            >
              <p className="text-xs opacity-80">
                {isPiutang
                  ? `Terima pelunasan dari ${displayDebt.personName}`
                  : `Bayar utang ke ${displayDebt.personName}`}
              </p>
              <p
                className={`mt-0.5 text-lg font-extrabold tabular-nums ${
                  isPiutang
                    ? 'text-teal-600 dark:text-teal-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {isPiutang ? '+' : '-'}
                {formatRupiah(amount)}
              </p>
              {displayDebt.note && <p className="mt-0.5 text-xs opacity-75">{displayDebt.note}</p>}
            </div>

            <Field
              label={isPiutang ? 'Masuk ke dompet' : 'Bayar pakai dompet'}
              hint={
                selectedWallet
                  ? `Saldo saat ini: ${formatRupiah(selectedWallet.balance)} (akan ${isPiutang ? 'bertambah' : 'berkurang'} otomatis)`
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

            <Field label="Tanggal pelunasan">
              <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
          </form>
        )
      )}
    </Modal>
  )
}
