import { useEffect, useState } from 'react'
import { Trash2, Wallet } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import AmountInput from '../ui/AmountInput'
import ConfirmDialog from '../ui/ConfirmDialog'
import EmptyState from '../ui/EmptyState'
import { Field, TextInput } from '../ui/Field'
import { formatRupiah } from '../../lib/format'
import { WALLET_ICONS, getWalletIcon } from '../../lib/walletIcons'
import { createWallet, deleteWallet } from '../../services/wallets'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

const EMPTY_FORM = { name: '', balance: '', icon: 'cash' }

/**
 * mode: 'create' -> only the creation form
 *       'manage' -> wallet list (with delete) + creation form
 */
export default function ManageWalletsModal({ open, mode = 'manage', wallets, onClose, onChanged }) {
  const { user } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (open) setForm(EMPTY_FORM)
  }, [open])

  async function handleCreate(e) {
    e?.preventDefault()
    if (saving) return
    const name = form.name.trim()
    if (!name) return toast.error('Nama dompet wajib diisi.')
    if (wallets.some((w) => w.name.toLowerCase() === name.toLowerCase()))
      return toast.error('Nama dompet sudah dipakai.')
    setSaving(true)
    try {
      await createWallet({
        userId: user.id,
        name,
        balance: Number(form.balance || 0),
        icon: form.icon,
      })
      toast.success(`Dompet "${name}" ditambahkan.`)
      setForm(EMPTY_FORM)
      onChanged()
      if (mode === 'create') onClose()
    } catch (err) {
      toast.error(`Gagal menambah dompet: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (deleting || !toDelete) return
    setDeleting(true)
    try {
      await deleteWallet(toDelete.id)
      toast.success(`Dompet "${toDelete.name}" dihapus.`)
      setToDelete(null)
      onChanged()
    } catch (err) {
      const fk = err.code === '23503' || /foreign key/i.test(err.message)
      toast.error(
        fk
          ? 'Dompet masih memiliki transaksi. Hapus transaksinya terlebih dahulu.'
          : `Gagal menghapus dompet: ${err.message}`,
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <Modal
        open={open && !toDelete}
        onClose={saving ? undefined : onClose}
        title={mode === 'create' ? 'Tambah dompet' : 'Atur dompet'}
      >
        {mode === 'manage' && (
          <div className="mb-5">
            <p className="mb-2 text-xs font-medium text-gray-600 dark:text-slate-300">Dompet kamu</p>
            {wallets.length === 0 ? (
              <div className="rounded-2xl border border-gray-100 dark:border-slate-800">
                <EmptyState icon={Wallet} title="Belum ada dompet" />
              </div>
            ) : (
              <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-100 dark:divide-slate-800 dark:border-slate-800">
                {wallets.map((w) => {
                  const { icon: Icon, cls } = getWalletIcon(w.icon)
                  return (
                    <li key={w.id} className="flex items-center gap-3 px-3 py-2.5">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${cls}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-800 dark:text-slate-100">
                          {w.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-slate-400">
                          {formatRupiah(w.balance)}
                        </p>
                      </div>
                      <button
                        onClick={() => setToDelete(w)}
                        className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500 dark:text-slate-500 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                        aria-label={`Hapus ${w.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )}

        <form onSubmit={handleCreate} className="space-y-4">
          {mode === 'manage' && (
            <p className="text-xs font-medium text-gray-600 dark:text-slate-300">Tambah dompet baru</p>
          )}
          <Field label="Nama dompet">
            <TextInput
              placeholder="mis. Tunai, BCA, GoPay"
              value={form.name}
              maxLength={40}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </Field>
          <Field label="Saldo awal">
            <AmountInput value={form.balance} onChange={(v) => setForm((f) => ({ ...f, balance: v }))} />
          </Field>
          <div>
            <span className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-slate-300">Jenis</span>
            <div className="grid grid-cols-4 gap-2">
              {WALLET_ICONS.map(({ value, label, icon: Icon, cls }) => (
                <button
                  type="button"
                  key={value}
                  onClick={() => setForm((f) => ({ ...f, icon: value }))}
                  className={`flex flex-col items-center gap-1 rounded-xl border py-2 text-[11px] font-medium transition ${
                    form.icon === value
                      ? 'border-brand-500 bg-brand-50 text-brand-700 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'border-gray-200 text-gray-500 dark:border-slate-700 dark:text-slate-400'
                  }`}
                >
                  <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${cls}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <Button type="submit" className="w-full" loading={saving}>
            Simpan dompet
          </Button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Hapus dompet?"
        message={
          toDelete
            ? `Dompet "${toDelete.name}" (${formatRupiah(toDelete.balance)}) akan dihapus permanen.`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  )
}
