import { useEffect, useMemo, useState } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import AmountInput from '../ui/AmountInput'
import { Field, Select, TextInput } from '../ui/Field'
import { mergeCategories } from '../../lib/categories'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

const EMPTY = {
  name: '',
  amount: '',
  category: 'Tagihan & pulsa',
  dueDay: '1',
}

export default function CreateBillModal({ open, onClose }) {
  const { recurringBills, customCategories, updateUserMetadata } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  const allCategories = useMemo(() => mergeCategories(customCategories), [customCategories])

  useEffect(() => {
    if (open) {
      setForm({ ...EMPTY, dueDay: String(new Date().getDate()) })
    }
  }, [open])

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  async function handleSubmit(e) {
    e?.preventDefault()
    if (saving) return
    const name = form.name.trim()
    const amount = Number(form.amount) || 0
    const dueDay = Math.min(31, Math.max(1, Math.round(Number(form.dueDay) || 1)))

    if (!name) return toast.error('Nama tagihan wajib diisi.')
    if (amount <= 0) return toast.error('Nominal tagihan harus lebih dari 0.')

    setSaving(true)
    try {
      const next = [
        ...recurringBills,
        {
          id: `bill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name,
          amount,
          category: form.category || 'Tagihan & pulsa',
          dueDay,
          lastPaidMonth: '',
        },
      ]
      const { error } = await updateUserMetadata({ recurring_bills: next })
      if (error) throw error
      toast.success(`Tagihan "${name}" berhasil ditambahkan.`)
      onClose()
    } catch (err) {
      toast.error(`Gagal menyimpan tagihan: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title="Tambah tagihan rutin"
      footer={
        <Button className="w-full" loading={saving} onClick={handleSubmit}>
          Simpan tagihan
        </Button>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Nama tagihan / langganan">
          <TextInput
            placeholder="mis. WiFi IndiHome, Kos, Listrik, Spotify"
            value={form.name}
            maxLength={60}
            autoFocus
            onChange={(e) => set('name', e.target.value)}
          />
        </Field>

        <Field label="Nominal per bulan">
          <AmountInput value={form.amount} onChange={(v) => set('amount', v)} large />
        </Field>

        <Field label="Kategori">
          <Select value={form.category} onChange={(e) => set('category', e.target.value)}>
            {allCategories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.value}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Tanggal jatuh tempo tiap bulan (1–31)">
          <Select value={form.dueDay} onChange={(e) => set('dueDay', e.target.value)}>
            {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
              <option key={day} value={String(day)}>
                Tanggal {day}
              </option>
            ))}
          </Select>
        </Field>
      </form>
    </Modal>
  )
}
