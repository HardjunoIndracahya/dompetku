import { useEffect, useState } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import AmountInput from '../ui/AmountInput'
import { Field, TextInput } from '../ui/Field'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

const EMPTY = {
  type: 'piutang',
  personName: '',
  amount: '',
  note: '',
  dueDate: '',
}

export default function CreateDebtModal({ open, onClose }) {
  const { debts, updateUserMetadata } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) setForm(EMPTY)
  }, [open])

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const isPiutang = form.type === 'piutang'

  async function handleSubmit(e) {
    e?.preventDefault()
    if (saving) return
    const personName = form.personName.trim()
    const amount = Number(form.amount) || 0
    if (!personName) return toast.error('Nama orang wajib diisi.')
    if (amount <= 0) return toast.error('Nominal harus lebih dari 0.')

    setSaving(true)
    try {
      const next = [
        {
          id: `debt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          personName,
          type: form.type,
          amount,
          note: form.note.trim(),
          dueDate: form.dueDate || '',
          isPaid: false,
          createdAt: new Date().toISOString(),
        },
        ...debts,
      ]
      const { error } = await updateUserMetadata({ debts: next })
      if (error) throw error
      toast.success(
        `${isPiutang ? 'Piutang' : 'Utang'} atas nama ${personName} berhasil dicatat.`,
      )
      onClose()
    } catch (err) {
      toast.error(`Gagal mencatat: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title="Catat utang / piutang"
      footer={
        <Button
          variant={isPiutang ? 'primary' : 'expense'}
          className="w-full"
          loading={saving}
          onClick={handleSubmit}
        >
          Simpan {isPiutang ? 'piutang' : 'utang'}
        </Button>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1 dark:bg-slate-800">
          {[
            { value: 'piutang', label: 'Piutang (Dipinjam)', active: 'bg-brand-600 text-white' },
            { value: 'utang', label: 'Utang (Harus Bayar)', active: 'bg-[#f2675a] text-white' },
          ].map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => set('type', t.value)}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                form.type === t.value
                  ? `${t.active} shadow-sm`
                  : 'text-gray-500 dark:text-slate-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <Field label={isPiutang ? 'Nama peminjam' : 'Nama pemberi pinjaman'}>
          <TextInput
            placeholder="mis. Budi, Rina"
            value={form.personName}
            maxLength={50}
            autoFocus
            onChange={(e) => set('personName', e.target.value)}
          />
        </Field>

        <Field label="Nominal">
          <AmountInput value={form.amount} onChange={(v) => set('amount', v)} large />
        </Field>

        <Field label="Catatan / keperluan (opsional)">
          <TextInput
            placeholder="mis. Split bill makan malam, talangan tiket"
            value={form.note}
            maxLength={120}
            onChange={(e) => set('note', e.target.value)}
          />
        </Field>

        <Field label="Jatuh tempo (opsional)">
          <TextInput
            type="date"
            value={form.dueDate}
            onChange={(e) => set('dueDate', e.target.value)}
          />
        </Field>
      </form>
    </Modal>
  )
}
