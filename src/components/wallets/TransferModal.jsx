import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeftRight, ArrowUpDown, Wallet } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import AmountInput from '../ui/AmountInput'
import EmptyState from '../ui/EmptyState'
import { Field, Select, TextInput } from '../ui/Field'
import { formatRupiah, toDateInputValue } from '../../utils/format'
import { transferBetweenWallets } from '../../services/transactions'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { SPRING_SNAPPY } from '../../lib/motion'

function initialTransfer(wallets) {
  return {
    fromWalletId: wallets[0]?.id ?? '',
    toWalletId: wallets[1]?.id ?? '',
    amount: '',
    note: '',
    date: toDateInputValue(),
  }
}

export default function TransferModal({ open, wallets, onClose, onSaved, onCreateWallet }) {
  const { user } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState(() => initialTransfer(wallets))
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) setForm(initialTransfer(wallets))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const fromWallet = wallets.find((w) => w.id === form.fromWalletId)
  const toWallet = wallets.find((w) => w.id === form.toWalletId)
  const numericAmount = Number(form.amount) || 0
  const sameWallet = Boolean(form.fromWalletId && form.fromWalletId === form.toWalletId)
  const exceedsBalance = fromWallet && numericAmount > fromWallet.balance

  function handleSwap() {
    setForm((f) => ({ ...f, fromWalletId: f.toWalletId, toWalletId: f.fromWalletId }))
  }

  async function handleSubmit(e) {
    e?.preventDefault()
    if (saving) return
    if (!numericAmount || numericAmount <= 0) return toast.error('Nominal transfer harus lebih dari 0.')
    if (!form.fromWalletId || !form.toWalletId) return toast.error('Pilih dompet asal dan tujuan.')
    if (sameWallet) return toast.error('Dompet asal dan tujuan tidak boleh sama.')
    if (!form.date) return toast.error('Tanggal wajib diisi.')

    setSaving(true)
    try {
      await transferBetweenWallets({
        userId: user.id,
        fromWalletId: form.fromWalletId,
        toWalletId: form.toWalletId,
        fromWalletName: fromWallet?.name ?? 'Dompet asal',
        toWalletName: toWallet?.name ?? 'Dompet tujuan',
        amount: numericAmount,
        note: form.note.trim(),
        date: form.date,
      })
      toast.success(
        `Transfer ${formatRupiah(numericAmount)} dari ${fromWallet?.name} ke ${toWallet?.name} berhasil.`,
      )
      onSaved()
      onClose()
    } catch (err) {
      toast.error(`Gagal pindah saldo: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title="Pindah saldo"
      footer={
        wallets.length >= 2 && (
          <Button className="w-full" loading={saving} disabled={sameWallet} onClick={handleSubmit}>
            <ArrowLeftRight className="h-4 w-4" />
            Pindahkan saldo
          </Button>
        )
      }
    >
      {wallets.length < 2 ? (
        <EmptyState
          icon={Wallet}
          title="Butuh minimal 2 dompet"
          description="Tambahkan dompet lain dulu agar bisa memindahkan saldo antar dompet."
          action={<Button onClick={onCreateWallet}>Tambah dompet</Button>}
        />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2.5">
            <Field
              label="Dari dompet"
              hint={fromWallet ? `Saldo saat ini: ${formatRupiah(fromWallet.balance)}` : undefined}
            >
              <Select
                value={form.fromWalletId}
                onChange={(e) => set('fromWalletId', e.target.value)}
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({formatRupiah(w.balance)})
                  </option>
                ))}
              </Select>
            </Field>

            <div className="flex justify-center">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9, rotate: 180 }}
                transition={SPRING_SNAPPY}
                onClick={handleSwap}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200/80 bg-zinc-100 text-zinc-600 transition-colors hover:border-indigo-500 hover:text-indigo-600 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:text-indigo-400"
                aria-label="Tukar dompet asal dan tujuan"
              >
                <ArrowUpDown className="h-4 w-4" />
              </motion.button>
            </div>

            <Field
              label="Ke dompet"
              hint={toWallet ? `Saldo saat ini: ${formatRupiah(toWallet.balance)}` : undefined}
            >
              <Select value={form.toWalletId} onChange={(e) => set('toWalletId', e.target.value)}>
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({formatRupiah(w.balance)})
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          {sameWallet && (
            <p className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400">
              Dompet asal dan tujuan tidak boleh sama.
            </p>
          )}

          <Field label="Nominal transfer">
            <AmountInput value={form.amount} onChange={(v) => set('amount', v)} large autoFocus />
          </Field>

          {exceedsBalance && !sameWallet && (
            <p className="rounded-2xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
              Nominal melebihi saldo {fromWallet.name}. Saldo dompet asal akan menjadi minus.
            </p>
          )}

          <Field label="Catatan (opsional)">
            <TextInput
              placeholder="mis. Top up e-wallet, tarik tunai"
              value={form.note}
              maxLength={100}
              onChange={(e) => set('note', e.target.value)}
            />
          </Field>

          <Field label="Tanggal">
            <TextInput type="date" value={form.date} onChange={(e) => set('date', e.target.value)} />
          </Field>
        </form>
      )}
    </Modal>
  )
}
