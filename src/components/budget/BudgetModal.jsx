import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import AmountInput from '../ui/AmountInput'
import { Field } from '../ui/Field'
import { formatRupiah } from '../../utils/format'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { SPRING_SNAPPY } from '../../lib/motion'

const PRESETS = [1_500_000, 3_000_000, 5_000_000]

export default function BudgetModal({ open, onClose }) {
  const { monthlyBudget, updateUserMetadata } = useAuth()
  const toast = useToast()
  const [amount, setAmount] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setAmount(monthlyBudget > 0 ? String(Math.round(monthlyBudget)) : '')
    }
  }, [open, monthlyBudget])

  async function saveBudget(nextValue) {
    if (saving) return
    setSaving(true)
    try {
      const { error } = await updateUserMetadata({ monthly_budget: nextValue })
      if (error) throw error
      toast.success(
        nextValue > 0
          ? `Anggaran bulanan diatur ke ${formatRupiah(nextValue)}.`
          : 'Anggaran bulanan dinonaktifkan.',
      )
      onClose()
    } catch (err) {
      toast.error(`Gagal menyimpan anggaran: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  function handleSubmit(e) {
    e?.preventDefault()
    const val = Number(amount) || 0
    if (val <= 0) return toast.error('Masukkan nominal anggaran lebih dari 0.')
    saveBudget(val)
  }

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title="Atur anggaran bulanan"
      footer={
        <div className="space-y-2">
          <Button className="w-full" loading={saving} onClick={handleSubmit}>
            Simpan anggaran
          </Button>
          {monthlyBudget > 0 && (
            <Button
              type="button"
              variant="ghost"
              disabled={saving}
              onClick={() => saveBudget(0)}
              className="w-full py-2 text-xs text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
            >
              Nonaktifkan anggaran
            </Button>
          )}
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          Tetapkan batas pengeluaran bulanan agar DompetKu dapat menghitung{' '}
          <strong className="text-zinc-900 dark:text-zinc-100">Sisa Aman Harian</strong> dan skor
          kesehatan keuanganmu.
        </p>

        <Field label="Target anggaran per bulan">
          <AmountInput value={amount} onChange={setAmount} large autoFocus />
        </Field>

        <div>
          <span className="mb-1.5 block text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
            Pilihan cepat:
          </span>
          <div className="grid grid-cols-3 gap-2">
            {PRESETS.map((p) => (
              <motion.button
                key={p}
                type="button"
                whileTap={{ scale: 0.95 }}
                transition={SPRING_SNAPPY}
                onClick={() => setAmount(String(p))}
                className="rounded-2xl border border-zinc-200/80 bg-zinc-100/80 py-2 text-xs font-semibold text-zinc-700 tabular-nums transition-colors hover:border-indigo-500 hover:bg-indigo-500/10 hover:text-indigo-600 dark:border-white/10 dark:bg-zinc-800/70 dark:text-zinc-200 dark:hover:text-indigo-400"
              >
                {formatRupiah(p)}
              </motion.button>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  )
}
