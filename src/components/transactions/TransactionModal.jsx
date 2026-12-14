import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeftRight,
  Camera,
  CheckCircle2,
  Handshake,
  Image as ImageIcon,
  Sparkles,
  Tag,
  Trash2,
  Wallet,
} from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import AmountInput from '../ui/AmountInput'
import EmptyState from '../ui/EmptyState'
import ConfirmDialog from '../ui/ConfirmDialog'
import { Field, Select, TextInput } from '../ui/Field'
import { mergeCategories } from '../../lib/categories'
import { formatRupiah, toDateInputValue } from '../../utils/format'
import { TRANSFER_CATEGORY } from '../../utils/finance'
import { compressReceiptImage } from '../../utils/image'
import { createTransaction, deleteTransaction, updateTransaction } from '../../services/transactions'
import { parseTransactionWithAI, scanReceiptWithAI } from '../../services/ai'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { SPRING_SNAPPY } from '../../lib/motion'

const DEFAULT_CATEGORY = { expense: 'Makan & minum', income: 'Gaji' }

const AI_EXAMPLES = [
  'Makan ayam geprek 18rb pakai BCA',
  'Dapat uang saku 200rb tunai',
  'Beli bensin pertalite 35rb',
]

function initialForm(type, wallets, transaction) {
  if (transaction) {
    const walletExists = wallets.some((w) => w.id === transaction.wallet_id)
    return {
      type: transaction.type || 'expense',
      amount: String(Math.round(Number(transaction.amount) || 0)),
      walletId: walletExists ? transaction.wallet_id : (wallets[0]?.id ?? ''),
      category: transaction.category || DEFAULT_CATEGORY[transaction.type || 'expense'],
      note: transaction.note ?? '',
      date: String(transaction.transaction_date ?? toDateInputValue()).slice(0, 10),
    }
  }
  return {
    type,
    amount: '',
    walletId: wallets[0]?.id ?? '',
    category: DEFAULT_CATEGORY[type],
    note: '',
    date: toDateInputValue(),
  }
}

export default function TransactionModal({
  open,
  initialType = 'expense',
  initialTab = 'manual',
  transaction = null,
  wallets,
  onClose,
  onSaved,
  onCreateWallet,
}) {
  const { user, customCategories } = useAuth()
  const toast = useToast()

  const lastTxRef = useRef(transaction)
  if (open) lastTxRef.current = transaction
  const activeTx = open ? transaction : lastTxRef.current
  const isEdit = Boolean(activeTx)

  const cameraInputRef = useRef(null)
  const galleryInputRef = useRef(null)

  const [entryMode, setEntryMode] = useState('manual') // 'manual' | 'ai' | 'scan'
  const [form, setForm] = useState(() => initialForm(initialType, wallets, transaction))
  const [aiText, setAiText] = useState('')
  const [parsing, setParsing] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [scanPreview, setScanPreview] = useState(null)
  const [aiFilledBanner, setAiFilledBanner] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const allCategories = useMemo(() => mergeCategories(customCategories), [customCategories])

  useEffect(() => {
    if (open) {
      setForm(initialForm(initialType, wallets, transaction))
      setEntryMode(transaction ? 'manual' : initialTab)
      setAiText('')
      setScanPreview(null)
      setAiFilledBanner('')
      setConfirmDelete(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialType, initialTab, transaction])

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const isExpense = form.type === 'expense'
  const selectedWallet = wallets.find((w) => w.id === form.walletId)
  const isTransferEdit = isEdit && form.category === TRANSFER_CATEGORY
  const isDebtEdit = isEdit && form.category === 'Utang & Piutang'
  const isOrphanCategory =
    isEdit &&
    Boolean(form.category) &&
    !isTransferEdit &&
    !isDebtEdit &&
    !allCategories.some((c) => c.value === form.category)

  function switchType(type) {
    setForm((f) => ({
      ...f,
      type,
      category: f.category === DEFAULT_CATEGORY[f.type] ? DEFAULT_CATEGORY[type] : f.category,
    }))
  }

  async function handleAiParse(e) {
    e?.preventDefault()
    if (busy) return
    const prompt = aiText.trim()
    if (!prompt) return toast.error('Ketik kalimat transaksi terlebih dahulu.')
    setParsing(true)
    try {
      const parsed = await parseTransactionWithAI({
        text: prompt,
        wallets,
        customCategories,
      })
      const matchedWallet =
        wallets.find((w) => w.name.toLowerCase() === (parsed.walletName || '').toLowerCase()) ??
        wallets[0]

      setForm((f) => ({
        ...f,
        type: parsed.type,
        amount: parsed.amount > 0 ? String(parsed.amount) : f.amount,
        category: parsed.category || DEFAULT_CATEGORY[parsed.type],
        walletId: matchedWallet?.id ?? f.walletId,
        note: parsed.note || prompt,
      }))
      setAiFilledBanner('Diisi otomatis oleh AI — periksa lalu tekan Simpan.')
      setEntryMode('manual')
      toast.success('Berhasil dianalisis AI! Cek detail lalu tekan Simpan.')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setParsing(false)
    }
  }

  async function handleReceiptFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setScanning(true)
    try {
      const compressed = await compressReceiptImage(file, { maxWidth: 1024, quality: 0.7 })
      setScanPreview(compressed.dataUrl)

      const scanned = await scanReceiptWithAI({
        imageBase64: compressed.base64,
        customCategories,
      })

      setForm((f) => ({
        ...f,
        type: 'expense',
        amount: scanned.amount > 0 ? String(scanned.amount) : f.amount,
        category: scanned.category || 'Belanja',
        note: scanned.note || f.note,
        date: scanned.date || toDateInputValue(),
      }))
      setAiFilledBanner('Struk berhasil dipindai AI! Pilih dompet lalu tekan Simpan.')
      setEntryMode('manual')
      toast.success('Struk berhasil dipindai! Cek nominal & pilih dompet.')
    } catch (err) {
      toast.error(err.message)
      setScanPreview(null)
    } finally {
      setScanning(false)
    }
  }

  async function handleSubmit(e) {
    e?.preventDefault()
    if (busy) return
    const amount = Number(form.amount)
    if (!amount || amount <= 0) return toast.error('Nominal harus lebih dari 0.')
    if (!form.walletId) return toast.error('Pilih dompet terlebih dahulu.')
    if (!form.date) return toast.error('Tanggal wajib diisi.')

    setSaving(true)
    try {
      if (isEdit && activeTx) {
        await updateTransaction(activeTx.id, {
          walletId: form.walletId,
          type: form.type,
          amount,
          category: form.category,
          note: form.note.trim(),
          date: form.date,
        })
        toast.success('Transaksi diperbarui dan saldo dompet disesuaikan.')
      } else {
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
      }
      onSaved()
      onClose()
    } catch (err) {
      toast.error(`Gagal menyimpan transaksi: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!activeTx || deleting) return
    setDeleting(true)
    try {
      await deleteTransaction(activeTx.id)
      toast.success('Transaksi dihapus dan saldo dompet dikembalikan.')
      setConfirmDelete(false)
      onSaved()
      onClose()
    } catch (err) {
      toast.error(`Gagal menghapus transaksi: ${err.message}`)
    } finally {
      setDeleting(false)
    }
  }

  const busy = saving || parsing || scanning || deleting

  return (
    <>
      <Modal
        open={open && !confirmDelete}
        onClose={busy ? undefined : onClose}
        title={isEdit ? 'Edit transaksi' : 'Catat transaksi'}
        footer={
          wallets.length > 0 &&
          entryMode === 'manual' &&
          (isEdit ? (
            <div className="flex gap-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => setConfirmDelete(true)}
                className="border-red-200 text-red-500 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/50"
                aria-label="Hapus transaksi"
              >
                <Trash2 className="h-4 w-4" />
                Hapus
              </Button>
              <Button
                variant={isExpense ? 'expense' : 'primary'}
                className="flex-1"
                loading={saving}
                onClick={handleSubmit}
              >
                Simpan perubahan
              </Button>
            </div>
          ) : (
            <Button
              variant={isExpense ? 'expense' : 'primary'}
              className="w-full"
              loading={saving}
              onClick={handleSubmit}
            >
              Simpan {isExpense ? 'pengeluaran' : 'pemasukan'}
            </Button>
          ))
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
          <div className="space-y-4">
            {!isEdit && (
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-gray-100 p-1 dark:bg-slate-800">
                {[
                  { value: 'manual', label: 'Manual' },
                  { value: 'ai', label: 'Ketik AI', icon: Sparkles, iconCls: 'text-violet-500' },
                  { value: 'scan', label: 'Scan Struk', icon: Camera, iconCls: 'text-emerald-500' },
                ].map((m) => {
                  const active = entryMode === m.value
                  const Icon = m.icon
                  return (
                    <button
                      key={m.value}
                      type="button"
                      disabled={busy}
                      onClick={() => setEntryMode(m.value)}
                      className={`relative flex items-center justify-center gap-1 rounded-lg py-2 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'text-brand-700 dark:text-emerald-300'
                          : 'text-gray-500 dark:text-slate-400'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="txEntryModePill"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-lg bg-white shadow-xs dark:bg-slate-900"
                        />
                      )}
                      {Icon && <Icon className={`relative z-10 h-3.5 w-3.5 ${m.iconCls}`} />}
                      <span className="relative z-10">{m.label}</span>
                    </button>
                  )
                })}
              </div>
            )}

            <AnimatePresence mode="wait" initial={false}>
              {entryMode === 'ai' && !isEdit ? (
                <motion.form
                  key="ai-form"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  onSubmit={handleAiParse}
                  className="space-y-4"
                >
                  <div className="rounded-2xl border border-violet-100 bg-violet-50/70 p-3.5 text-xs leading-relaxed text-violet-900 dark:border-violet-900/50 dark:bg-violet-950/40 dark:text-violet-200">
                    Ketik transaksi seperti ngobrol biasa. AI otomatis mendeteksi nominal, kategori,
                    tipe, dan dompetnya.
                  </div>

                  <Field label="Ceritakan transaksimu">
                    <textarea
                      rows={3}
                      autoFocus
                      disabled={parsing}
                      placeholder="Contoh: Makan ayam geprek 18rb pakai BCA"
                      value={aiText}
                      onChange={(e) => setAiText(e.target.value)}
                      className="w-full resize-none rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-violet-900/50"
                    />
                  </Field>

                  <div>
                    <p className="mb-1.5 text-[11px] font-medium text-gray-400 dark:text-slate-500">
                      Contoh cepat:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {AI_EXAMPLES.map((ex) => (
                        <motion.button
                          key={ex}
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          transition={SPRING_SNAPPY}
                          disabled={parsing}
                          onClick={() => setAiText(ex)}
                          className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-[11px] font-medium text-gray-600 transition-colors hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-violet-700"
                        >
                          {ex}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <Button
                    type="submit"
                    loading={parsing}
                    className="w-full !bg-violet-600 hover:!bg-violet-700"
                  >
                    <Sparkles className="h-4 w-4" />
                    {parsing ? 'Menganalisis...' : 'Analisis dengan AI'}
                  </Button>
                </motion.form>
              ) : entryMode === 'scan' && !isEdit ? (
                <motion.div
                  key="scan-form"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3.5 text-xs leading-relaxed text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200">
                    Foto atau unggah struk belanjamu. Gambar dikompres otomatis di perangkatmu lalu
                    dipindai Gemini Vision untuk mengisi nominal, toko, kategori, dan tanggal.
                  </div>

                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleReceiptFile}
                    className="hidden"
                  />
                  <input
                    ref={galleryInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleReceiptFile}
                    className="hidden"
                  />

                  {scanning ? (
                    <div className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-slate-900 dark:border-emerald-800">
                      {scanPreview ? (
                        <img
                          src={scanPreview}
                          alt="Pratinjau struk sedang dipindai"
                          className="mx-auto max-h-60 w-full object-contain opacity-65"
                        />
                      ) : (
                        <div className="h-52 w-full bg-slate-800" />
                      )}
                      <motion.div
                        initial={{ top: '0%' }}
                        animate={{ top: ['0%', '92%', '0%'] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                        className="pointer-events-none absolute inset-x-0 h-1 bg-emerald-400 shadow-[0_0_18px_4px_rgba(52,211,153,0.9)]"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 py-3 text-center">
                        <p className="inline-flex items-center gap-2 text-xs font-bold text-white">
                          <Sparkles className="h-3.5 w-3.5 animate-pulse text-emerald-400" />
                          Memindai struk dengan AI...
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        whileHover={{ y: -2 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => cameraInputRef.current?.click()}
                        className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-7 text-center transition-colors hover:border-emerald-500 hover:bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30 dark:hover:border-emerald-600"
                      >
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
                          <Camera className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-xs font-bold text-gray-900 dark:text-slate-100">
                            Ambil Foto
                          </p>
                          <p className="mt-0.5 text-[11px] text-gray-500 dark:text-slate-400">
                            Buka kamera HP
                          </p>
                        </div>
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        whileHover={{ y: -2 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => galleryInputRef.current?.click()}
                        className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/80 px-4 py-7 text-center transition-colors hover:border-brand-500 hover:bg-brand-50/50 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-emerald-600"
                      >
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-xs dark:bg-slate-800 dark:text-emerald-400">
                          <ImageIcon className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-xs font-bold text-gray-900 dark:text-slate-100">
                            Pilih Galeri
                          </p>
                          <p className="mt-0.5 text-[11px] text-gray-500 dark:text-slate-400">
                            Unggah foto struk
                          </p>
                        </div>
                      </motion.button>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.form
                  key="manual-form"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  onSubmit={handleSubmit}
                  className="space-y-4"
                >
                  {aiFilledBanner && (
                    <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{aiFilledBanner}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1 dark:bg-slate-800">
                    {[
                      { value: 'expense', label: 'Keluar', active: 'bg-[#f2675a] text-white' },
                      { value: 'income', label: 'Masuk', active: 'bg-brand-600 text-white' },
                    ].map((t) => (
                      <button
                        key={t.value}
                        type="button"
                        onClick={() => switchType(t.value)}
                        className={`rounded-lg py-2 text-sm font-semibold transition ${
                          form.type === t.value
                            ? `${t.active} shadow-sm`
                            : 'text-gray-500 dark:text-slate-400'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <Field label="Nominal">
                    <AmountInput
                      value={form.amount}
                      onChange={(v) => set('amount', v)}
                      large
                      autoFocus={!isEdit && !aiFilledBanner}
                    />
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
                    <span className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-slate-300">
                      Kategori
                    </span>
                    <div className="grid grid-cols-4 gap-2">
                      {isTransferEdit && (
                        <button
                          type="button"
                          onClick={() => set('category', TRANSFER_CATEGORY)}
                          className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-center text-[10px] leading-tight font-medium transition ${
                            form.category === TRANSFER_CATEGORY
                              ? 'border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
                              : 'border-gray-200 text-gray-500 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
                          }`}
                        >
                          <ArrowLeftRight className="h-4 w-4" />
                          Transfer
                        </button>
                      )}
                      {isDebtEdit && (
                        <button
                          type="button"
                          onClick={() => set('category', 'Utang & Piutang')}
                          className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-center text-[10px] leading-tight font-medium transition ${
                            form.category === 'Utang & Piutang'
                              ? 'border-violet-500 bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300'
                              : 'border-gray-200 text-gray-500 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Handshake className="h-4 w-4" />
                          Utang & Piutang
                        </button>
                      )}
                      {isOrphanCategory && (
                        <button
                          type="button"
                          onClick={() => set('category', form.category)}
                          className="flex flex-col items-center gap-1 rounded-xl border border-brand-500 bg-brand-50 px-1 py-2 text-center text-[10px] leading-tight font-medium text-brand-700 transition dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300"
                        >
                          <Tag className="h-4 w-4" />
                          <span className="line-clamp-2 break-words">{form.category}</span>
                        </button>
                      )}
                      {allCategories.map(({ value, icon: Icon }) => {
                        const active = form.category === value
                        return (
                          <button
                            type="button"
                            key={value}
                            onClick={() => set('category', value)}
                            className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-center text-[10px] leading-tight font-medium transition ${
                              active
                                ? 'border-brand-500 bg-brand-50 text-brand-700 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'border-gray-200 text-gray-500 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                            <span className="line-clamp-2 break-words">{value}</span>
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
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        title="Hapus transaksi?"
        message={
          activeTx
            ? `${activeTx.category} ${activeTx.type === 'income' ? '+' : '-'}${formatRupiah(activeTx.amount)} akan dihapus dan saldo ${activeTx.wallets?.name ?? 'dompet'} akan ${activeTx.type === 'income' ? 'dikurangi' : 'dikembalikan'}.`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setConfirmDelete(false)}
      />
    </>
  )
}
