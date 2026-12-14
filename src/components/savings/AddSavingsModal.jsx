import { useEffect, useRef, useState } from 'react'
import { Wallet } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import AmountInput from '../ui/AmountInput'
import EmptyState from '../ui/EmptyState'
import { Field, Select } from '../ui/Field'
import { formatRupiah } from '../../lib/format'
import { addToSavingsGoal } from '../../services/savings'
import { useToast } from '../../context/ToastContext'

export default function AddSavingsModal({ goal, wallets, onClose, onSaved, onCreateWallet }) {
  const toast = useToast()
  const [amount, setAmount] = useState('')
  const [walletId, setWalletId] = useState('')
  const [saving, setSaving] = useState(false)
  const lastGoalRef = useRef(goal)
  if (goal) lastGoalRef.current = goal
  const displayGoal = goal ?? lastGoalRef.current

  useEffect(() => {
    if (goal) {
      setAmount('')
      setWalletId(wallets[0]?.id ?? '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal])

  const selectedWallet = wallets.find((w) => w.id === walletId)
  const numericAmount = Number(amount) || 0
  const remaining = displayGoal ? Math.max(displayGoal.target_amount - displayGoal.current_amount, 0) : 0
  const exceedsBalance = selectedWallet && numericAmount > selectedWallet.balance

  async function handleSubmit(e) {
    e?.preventDefault()
    if (saving || !goal) return
    if (!numericAmount || numericAmount <= 0) return toast.error('Nominal harus lebih dari 0.')
    if (!walletId) return toast.error('Pilih dompet sumber terlebih dahulu.')

    setSaving(true)
    try {
      await addToSavingsGoal({ goalId: goal.id, walletId, amount: numericAmount })
      toast.success(`${formatRupiah(numericAmount)} ditambahkan ke "${goal.name}".`)
      onSaved()
      onClose()
    } catch (err) {
      toast.error(`Gagal menambah tabungan: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={Boolean(goal)}
      onClose={saving ? undefined : onClose}
      title="Tambah tabungan"
      footer={
        wallets.length > 0 && (
          <Button className="w-full" loading={saving} onClick={handleSubmit}>
            Simpan ke tabungan
          </Button>
        )
      }
    >
      {wallets.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="Belum ada dompet"
          description="Buat dompet dulu sebagai sumber dana untuk menabung."
          action={<Button onClick={onCreateWallet}>Tambah dompet</Button>}
        />
      ) : (
        displayGoal && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="rounded-2xl bg-brand-50 px-4 py-3 dark:bg-emerald-950/60">
              <p className="text-xs text-brand-700 dark:text-emerald-300">Target: {displayGoal.name}</p>
              <p className="mt-0.5 text-sm font-bold text-brand-800 dark:text-emerald-200">
                {formatRupiah(displayGoal.current_amount)}{' '}
                <span className="font-normal text-brand-700 dark:text-emerald-300/80">
                  / {formatRupiah(displayGoal.target_amount)}
                </span>
              </p>
              {remaining > 0 && (
                <button
                  type="button"
                  onClick={() => setAmount(String(Math.round(remaining)))}
                  className="mt-1.5 text-[11px] font-semibold text-brand-700 underline decoration-brand-500/50 underline-offset-2 hover:text-brand-800 dark:text-emerald-300 dark:hover:text-emerald-200"
                >
                  Isi sisa target ({formatRupiah(remaining)})
                </button>
              )}
            </div>

            <Field label="Nominal tabungan">
              <AmountInput value={amount} onChange={setAmount} large autoFocus />
            </Field>

            <Field
              label="Sumber dompet"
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
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                Nominal melebihi saldo {selectedWallet.name}. Saldo dompet akan menjadi minus.
              </p>
            )}
          </form>
        )
      )}
    </Modal>
  )
}
