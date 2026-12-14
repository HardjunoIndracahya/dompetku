import { useEffect, useState } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import AmountInput from '../ui/AmountInput'
import { Field, TextInput } from '../ui/Field'
import { createSavingsGoal } from '../../services/savings'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

const EMPTY = { name: '', targetAmount: '' }

export default function CreateGoalModal({ open, onClose, onSaved }) {
  const { user } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) setForm(EMPTY)
  }, [open])

  async function handleSubmit(e) {
    e?.preventDefault()
    if (saving) return
    const name = form.name.trim()
    const target = Number(form.targetAmount)
    if (!name) return toast.error('Nama target wajib diisi.')
    if (!target || target <= 0) return toast.error('Target nominal harus lebih dari 0.')

    setSaving(true)
    try {
      await createSavingsGoal({ userId: user.id, name, targetAmount: target })
      toast.success(`Target "${name}" berhasil dibuat.`)
      onSaved()
      onClose()
    } catch (err) {
      toast.error(`Gagal membuat target: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title="Buat target tabungan"
      footer={
        <Button className="w-full" loading={saving} onClick={handleSubmit}>
          Simpan target
        </Button>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Nama target">
          <TextInput
            placeholder="mis. Dana darurat, Liburan Bali, Laptop baru"
            value={form.name}
            maxLength={60}
            autoFocus
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </Field>
        <Field label="Target nominal">
          <AmountInput
            value={form.targetAmount}
            onChange={(v) => setForm((f) => ({ ...f, targetAmount: v }))}
            large
          />
        </Field>
      </form>
    </Modal>
  )
}
