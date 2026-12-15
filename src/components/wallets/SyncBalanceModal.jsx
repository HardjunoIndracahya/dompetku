import { useEffect, useRef, useState } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import AmountInput from '../ui/AmountInput'
import { Field } from '../ui/Field'
import { formatRupiah } from '../../lib/format'
import { setWalletBalance } from '../../services/wallets'
import { useToast } from '../../context/ToastContext'

export default function SyncBalanceModal({ wallet, onClose, onSaved }) {
  const toast = useToast()
  const [amount, setAmount] = useState('')
  const [negative, setNegative] = useState(false)
  const [saving, setSaving] = useState(false)
  const lastWalletRef = useRef(wallet)
  if (wallet) lastWalletRef.current = wallet
  const displayWallet = wallet ?? lastWalletRef.current

  useEffect(() => {
    if (wallet) {
      setAmount(String(Math.abs(Math.round(wallet.balance))))
      setNegative(wallet.balance < 0)
    }
  }, [wallet])

  async function handleSave(e) {
    e?.preventDefault()
    if (saving || !wallet) return
    if (amount === '') return toast.error('Masukkan saldo aktual.')
    const next = Number(amount) * (negative ? -1 : 1)
    setSaving(true)
    try {
      await setWalletBalance(wallet.id, next)
      toast.success(`Saldo ${wallet.name} disamakan.`)
      onSaved()
      onClose()
    } catch (err) {
      toast.error(`Gagal memperbarui saldo: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={Boolean(wallet)}
      onClose={saving ? undefined : onClose}
      title="Samakan saldo"
      footer={
        <Button className="w-full" loading={saving} onClick={handleSave}>
          Simpan saldo
        </Button>
      }
    >
      {displayWallet && (
        <form onSubmit={handleSave} className="space-y-4">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Sesuaikan saldo{' '}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">{displayWallet.name}</span>{' '}
            dengan saldo sebenarnya. Saldo tercatat saat ini:{' '}
            <span className="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {formatRupiah(displayWallet.balance)}
            </span>
            .
          </p>
          <Field label="Saldo aktual">
            <AmountInput value={amount} onChange={setAmount} large autoFocus />
          </Field>
          <label className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <input
              type="checkbox"
              checked={negative}
              onChange={(e) => setNegative(e.target.checked)}
              className="accent-rose-500"
            />
            Saldo minus (mis. kartu kredit / utang)
          </label>
        </form>
      )}
    </Modal>
  )
}
