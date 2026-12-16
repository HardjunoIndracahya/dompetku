import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Tag, Trash2 } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import ConfirmDialog from '../ui/ConfirmDialog'
import { Field, TextInput } from '../ui/Field'
import {
  CATEGORIES,
  CUSTOM_CATEGORY_COLORS,
  CUSTOM_CATEGORY_ICONS,
  getCustomColorBadge,
  getCustomIconComponent,
} from '../../lib/categories'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { SPRING_SNAPPY } from '../../lib/motion'

const EMPTY_FORM = { name: '', icon: 'coffee', color: 'indigo' }

export default function ManageCategoriesModal({ open, onClose }) {
  const { customCategories, updateUserMetadata } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(EMPTY_FORM)
      setToDelete(null)
    }
  }, [open])

  const PreviewIcon = getCustomIconComponent(form.icon)
  const previewBadge = getCustomColorBadge(form.color)

  async function handleCreate(e) {
    e?.preventDefault()
    if (saving) return
    const name = form.name.trim()
    if (!name) return toast.error('Nama kategori wajib diisi.')

    const lower = name.toLowerCase()
    const reserved = ['transfer', 'utang & piutang']
    const existsDefault = CATEGORIES.some((c) => c.value.toLowerCase() === lower)
    const existsCustom = customCategories.some((c) => c.name.toLowerCase() === lower)
    if (existsDefault || existsCustom || reserved.includes(lower)) {
      return toast.error('Nama kategori sudah ada.')
    }

    setSaving(true)
    try {
      const next = [
        ...customCategories,
        {
          id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name,
          icon: form.icon,
          color: form.color,
        },
      ]
      const { error } = await updateUserMetadata({ custom_categories: next })
      if (error) throw error
      toast.success(`Kategori "${name}" ditambahkan.`)
      setForm(EMPTY_FORM)
    } catch (err) {
      toast.error(`Gagal menambah kategori: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!toDelete || deleting) return
    setDeleting(true)
    try {
      const next = customCategories.filter((c) => c.id !== toDelete.id)
      const { error } = await updateUserMetadata({ custom_categories: next })
      if (error) throw error
      toast.success(`Kategori "${toDelete.name}" dihapus.`)
      setToDelete(null)
    } catch (err) {
      toast.error(`Gagal menghapus kategori: ${err.message}`)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <Modal
        open={open && !toDelete}
        onClose={saving ? undefined : onClose}
        variant="drawer"
        title="Kelola kategori"
      >
        <div className="space-y-5">
          {/* Custom Categories List */}
          <div>
            <p className="mb-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Kategori custom ({customCategories.length})
            </p>
            {customCategories.length === 0 ? (
              <div className="flex items-center gap-3 rounded-2xl border border-dashed border-zinc-300 px-3.5 py-3 text-xs text-zinc-500 dark:border-white/15 dark:text-zinc-400">
                <Tag className="h-4 w-4 shrink-0 text-zinc-400 dark:text-zinc-500" />
                <span>Belum ada kategori custom. Tambahkan di bawah sesuai kebutuhanmu.</span>
              </div>
            ) : (
              <ul className="divide-y divide-zinc-200/60 rounded-2xl border border-zinc-200/80 dark:divide-white/5 dark:border-white/10">
                {customCategories.map((cat) => {
                  const Icon = getCustomIconComponent(cat.icon)
                  const badge = getCustomColorBadge(cat.color)
                  return (
                    <li key={cat.id} className="flex items-center gap-3 px-3 py-2.5">
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${badge}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {cat.name}
                      </span>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => setToDelete(cat)}
                        className="rounded-xl p-1.5 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500 dark:text-zinc-500 dark:hover:text-rose-400"
                        aria-label={`Hapus kategori ${cat.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </motion.button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {/* Create Form */}
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Tambah kategori baru</p>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-zinc-100/80 px-2.5 py-1 text-[11px] font-semibold text-zinc-700 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-200">
                <span className={`flex h-5 w-5 items-center justify-center rounded-md ${previewBadge}`}>
                  <PreviewIcon className="h-3 w-3" />
                </span>
                {form.name.trim() || 'Pratinjau'}
              </span>
            </div>

            <Field label="Nama kategori">
              <TextInput
                placeholder="mis. Kopi & Nongkrong, Skincare, Kos"
                value={form.name}
                maxLength={28}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </Field>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Pilih warna
              </span>
              <div className="flex flex-wrap gap-2">
                {CUSTOM_CATEGORY_COLORS.map((c) => {
                  const active = form.color === c.key
                  return (
                    <motion.button
                      key={c.key}
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => setForm((f) => ({ ...f, color: c.key }))}
                      aria-label={`Warna ${c.label}`}
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition ${
                        active
                          ? 'border-zinc-900 scale-110 dark:border-white'
                          : 'border-transparent hover:scale-105'
                      }`}
                    >
                      <span className={`h-6 w-6 rounded-full ${c.dot}`} />
                    </motion.button>
                  )
                })}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Pilih ikon
              </span>
              <div className="grid grid-cols-4 gap-2">
                {CUSTOM_CATEGORY_ICONS.map(({ key, label, icon: Icon }) => {
                  const active = form.icon === key
                  return (
                    <motion.button
                      key={key}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => setForm((f) => ({ ...f, icon: key }))}
                      className={`flex flex-col items-center gap-1 rounded-2xl border py-2 text-[10px] font-medium transition ${
                        active
                          ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
                          : 'border-zinc-200/80 text-zinc-500 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-400 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </motion.button>
                  )
                })}
              </div>
            </div>

            <Button type="submit" loading={saving} className="w-full">
              <Plus className="h-4 w-4" />
              Tambah kategori
            </Button>
          </form>

          {/* Default categories reference */}
          <div>
            <p className="mb-2 text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
              Kategori bawaan
            </p>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <span
                  key={c.value}
                  className="rounded-lg bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                >
                  {c.value}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Hapus kategori custom?"
        message={
          toDelete
            ? `Kategori "${toDelete.name}" akan dihapus dari daftar pilihan. Transaksi lama dengan kategori ini tetap aman.`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  )
}
