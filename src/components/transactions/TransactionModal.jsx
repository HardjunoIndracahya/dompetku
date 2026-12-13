import { useEffect, useState } from 'react'
import { Wallet } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import AmountInput from '../ui/AmountInput'
import EmptyState from '../ui/EmptyState'
import { Field, Select, TextInput } from '../ui/Field'
import { CATEGORIES } from '../../lib/categories'
import { formatRupiah, toDateInputValue } from '../../lib/format'
import { createTransaction } from '../../services/transactions'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

const DEFAULT_CATEGORY = { expense: 'Makan & minum', income: 'Gaji' }

function initialForm(type, wallets) {
  return {
    type,
    amount: '',
    walletId: wallets[0]?.id ?? '',
    category: DEFAULT_CATEGORY[type],
    note: '',
    date: toDateInputValue(),
  }
}

export default function TransactionModal({ open, initialType = 'expense', wallets, onClose, onSaved, onCreateWallet }) {
  const { user } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState(() => initialForm(initialType, wallets))
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) setForm(initialForm(initialType, wallets))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialType])

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const isExpense = form.type === 'expense'
  const selectedWallet = wallets.find((w) => w.id === form.walletId)

  function switchType(type) {
    setForm((f) => ({
      ...f,
      type,
      category: f.category === DEFAULT_CATEGORY[f.type] ? DEFAULT_CATEGORY[type] : f.category,
    }))
  }

  async function handleSubmit(e) {
    e?.preventDefault()
    const amount = Number(form.amount)
    if (!amount || amount <= 0) return toast.error('Nominal harus lebih dari 0.')
    if (!form.walletId) return toast.error('Pilih dompet terlebih dahulu.')
    if (!form.date) return toast.error('Tanggal wajib diisi.')

    setSaving(true)
    try {
      await createTransaction({
        userId: user.id,
        walletId: form.walletId,
        type: form.type,
        amount,
        category: form.category,
        note: form.note.trim(),
        date: form.date,
      })
      toast.success(`${isExpense ? 'Pengeluaran' : 'Pemasukan'} ${formatRupiah(amount)} tercatat.`)
      onSaved()
      onClose()
    } catch (err) {
      toast.error(`Gagal menyimpan transaksi: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title="Catat transaksi"
      footer={
        wallets.length > 0 && (
          <Button
            variant={isExpense ? 'expense' : 'primary'}
            className="w-full"
            loading={saving}
            onClick={handleSubmit}
          >
            Simpan {isExpense ? 'pengeluaran' : 'pemasukan'}
          </Button>
        )
      }
    >
      {wallets.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="Belum ada dompet"
          description="Buat dompet dulu sebelum mencatat transaksi."
          action={<Button onClick={onCreateWallet}>Tambah dompet</Button>}
        />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1">
            {[
              { value: 'expense', label: 'Keluar', active: 'bg-[#f2675a] text-white' },
              { value: 'income', label: 'Masuk', active: 'bg-brand-600 text-white' },
            ].map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => switchType(t.value)}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  form.type === t.value ? `${t.active} shadow-sm` : 'text-gray-500'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <Field label="Nominal">
            <AmountInput value={form.amount} onChange={(v) => set('amount', v)} large autoFocus />
          </Field>

          <Field
            label="Dompet"
            hint={selectedWallet ? `Saldo saat ini: ${formatRupiah(selectedWallet.balance)}` : undefined}
          >
            <Select value={form.walletId} onChange={(e) => set('walletId', e.target.value)}>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </Select>
          </Field>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-gray-600">Kategori</span>
            <div className="grid grid-cols-4 gap-2">
              {CATEGORIES.map(({ value, icon: Icon }) => {
                const active = form.category === value
                return (
                  <button
                    type="button"
                    key={value}
                    onClick={() => set('category', value)}
                    className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-center text-[10px] leading-tight font-medium transition ${
                      active
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {value}
                  </button>
                )
              })}
            </div>
          </div>

          <Field label="Catatan (opsional)">
            <TextInput
              placeholder="mis. Makan siang di warteg"
              value={form.note}
              maxLength={120}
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
