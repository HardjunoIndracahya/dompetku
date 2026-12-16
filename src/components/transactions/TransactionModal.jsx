import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeftRight,
  Camera,
  CheckCircle2,
  Handshake,
  Image as ImageIcon,
  Mic,
  MicOff,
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
import { useVoiceInput } from '../../hooks/useVoiceInput'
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
  initialAiText = '',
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

  const voice = useVoiceInput({
    onResult: (transcript) => {
      setAiText((prev) => (prev ? `${prev} ${transcript}` : transcript))
      toast.info(`Suara terdeteksi: "${transcript}"`)
    },
    onError: (msg) => toast.error(msg),
  })

  useEffect(() => {
    if (open) {
      setForm(initialForm(initialType, wallets, transaction))
      setEntryMode(transaction ? 'manual' : initialTab)
      setAiText(transaction ? '' : initialAiText)
      setScanPreview(null)
      setAiFilledBanner('')
      setConfirmDelete(false)
    } else {
      voice.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialType, initialTab, initialAiText, transaction])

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
                className="border-rose-500/30 text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
                aria-label="Hapus transaksi"
              >
                <Trash2 className="h-4 w-4" />
                Hapus
              </Button>
              <Button
                variant={isExpense ? 'expense' : 'income'}
                className="flex-1"
                loading={saving}
                onClick={handleSubmit}
              >
                Simpan perubahan
              </Button>
            </div>
          ) : (
            <Button
              variant={isExpense ? 'expense' : 'income'}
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
              <div className="grid grid-cols-3 gap-1 rounded-2xl bg-zinc-100 p-1 dark:bg-zinc-950/70">
                {[
                  { value: 'manual', label: 'Manual' },
                  { value: 'ai', label: 'Ketik AI', icon: Sparkles },
                  { value: 'scan', label: 'Scan Struk', icon: Camera },
                ].map((m) => {
                  const active = entryMode === m.value
                  const Icon = m.icon
                  return (
                    <button
                      key={m.value}
                      type="button"
                      disabled={busy}
                      onClick={() => setEntryMode(m.value)}
                      className={`relative flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-colors ${
                        active ? 'text-white' : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="txEntryModePill"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-xl bg-indigo-600 shadow-xs"
                        />
                      )}
                      {Icon && (
                        <Icon
                          className={`relative z-10 h-3.5 w-3.5 ${active ? 'text-white' : 'text-indigo-500 dark:text-indigo-400'}`}
                        />
                      )}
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
                  <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/10 p-3.5 text-xs leading-relaxed text-indigo-700 dark:text-indigo-300">
                    Ketik transaksi seperti ngobrol biasa. AI otomatis mendeteksi nominal, kategori,
                    tipe, dan dompetnya.
                  </div>

                  <Field label="Ceritakan transaksimu (ketik atau pakai suara)">
                    <div className="relative">
                      <textarea
                        rows={3}
                        autoFocus
                        disabled={parsing}
                        placeholder={
                          voice.listening
                            ? 'Mendengarkan suaramu...'
                            : 'Contoh: Makan ayam geprek 18rb pakai BCA'
                        }
                        value={aiText}
                        onChange={(e) => setAiText(e.target.value)}
                        className="w-full resize-none rounded-2xl border border-zinc-200/90 bg-white px-3.5 py-3 pr-12 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-zinc-950/70 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                      />
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        transition={SPRING_SNAPPY}
                        disabled={parsing}
                        onClick={voice.toggle}
                        aria-label={voice.listening ? 'Berhenti rekam suara' : 'Rekam suara'}
                        className={`absolute right-2.5 bottom-2.5 flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                          voice.listening
                            ? 'animate-pulse border-rose-500 bg-rose-500/15 text-rose-500'
                            : 'border-zinc-200/80 bg-zinc-100 text-zinc-600 hover:border-indigo-500/40 hover:text-indigo-600 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:text-indigo-400'
                        }`}
                      >
                        {voice.listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                      </motion.button>
                    </div>
                  </Field>

                  <div>
                    <p className="mb-1.5 text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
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
                          className="rounded-xl border border-zinc-200/80 bg-zinc-100/80 px-2.5 py-1.5 text-[11px] font-medium text-zinc-600 transition-colors hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-indigo-600 dark:border-white/10 dark:bg-zinc-800/70 dark:text-zinc-300 dark:hover:text-indigo-400"
                        >
                          {ex}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <Button type="submit" loading={parsing} className="w-full">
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
                  <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/10 p-3.5 text-xs leading-relaxed text-indigo-700 dark:text-indigo-300">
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
                    <div className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-zinc-950">
                      {scanPreview ? (
                        <img
                          src={scanPreview}
                          alt="Pratinjau struk sedang dipindai"
                          className="mx-auto max-h-60 w-full object-contain opacity-65"
                        />
                      ) : (
                        <div className="h-52 w-full bg-zinc-900" />
                      )}
                      <motion.div
                        initial={{ top: '0%' }}
                        animate={{ top: ['0%', '92%', '0%'] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                        className="pointer-events-none absolute inset-x-0 h-1 bg-indigo-400 shadow-[0_0_18px_4px_rgba(99,102,241,0.9)]"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-4 py-3 text-center">
                        <p className="inline-flex items-center gap-2 text-xs font-bold text-white">
                          <Sparkles className="h-3.5 w-3.5 animate-pulse text-indigo-400" />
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
                        className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-indigo-500/40 bg-indigo-500/10 px-4 py-7 text-center transition-colors hover:border-indigo-500 hover:bg-indigo-500/15"
                      >
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm shadow-indigo-500/30">
                          <Camera className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                            Ambil Foto
                          </p>
                          <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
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
                        className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-zinc-300 bg-zinc-100/70 px-4 py-7 text-center transition-colors hover:border-indigo-500/50 hover:bg-indigo-500/10 dark:border-white/15 dark:bg-zinc-800/50"
                      >
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-xs dark:bg-zinc-800 dark:text-indigo-400">
                          <ImageIcon className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                            Pilih Galeri
                          </p>
                          <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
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
                    <div className="flex items-center gap-2 rounded-2xl border border-teal-500/20 bg-teal-500/10 px-3 py-2 text-xs font-medium text-teal-700 dark:text-teal-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{aiFilledBanner}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-1 rounded-2xl bg-zinc-100 p-1 dark:bg-zinc-950/70">
                    {[
                      { value: 'expense', label: 'Keluar', active: 'bg-rose-600 text-white' },
                      { value: 'income', label: 'Masuk', active: 'bg-teal-600 text-white' },
                    ].map((t) => (
                      <button
                        key={t.value}
                        type="button"
                        onClick={() => switchType(t.value)}
                        className={`rounded-xl py-2 text-sm font-semibold transition ${
                          form.type === t.value
                            ? `${t.active} shadow-sm`
                            : 'text-zinc-500 dark:text-zinc-400'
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
                    <span className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Kategori
                    </span>
                    <div className="grid grid-cols-4 gap-2">
                      {isTransferEdit && (
                        <button
                          type="button"
                          onClick={() => set('category', TRANSFER_CATEGORY)}
                          className={`flex flex-col items-center gap-1 rounded-2xl border px-1 py-2 text-center text-[10px] leading-tight font-medium transition ${
                            form.category === TRANSFER_CATEGORY
                              ? 'border-sky-500 bg-sky-500/15 text-sky-600 dark:text-sky-400'
                              : 'border-zinc-200/80 text-zinc-500 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-400 dark:hover:bg-zinc-800'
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
                          className={`flex flex-col items-center gap-1 rounded-2xl border px-1 py-2 text-center text-[10px] leading-tight font-medium transition ${
                            form.category === 'Utang & Piutang'
                              ? 'border-violet-500 bg-violet-500/15 text-violet-600 dark:text-violet-400'
                              : 'border-zinc-200/80 text-zinc-500 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-400 dark:hover:bg-zinc-800'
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
                          className="flex flex-col items-center gap-1 rounded-2xl border border-indigo-500 bg-indigo-500/15 px-1 py-2 text-center text-[10px] leading-tight font-medium text-indigo-600 transition dark:text-indigo-400"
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
                            className={`flex flex-col items-center gap-1 rounded-2xl border px-1 py-2 text-center text-[10px] leading-tight font-medium transition ${
                              active
                                ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
                                : 'border-zinc-200/80 text-zinc-500 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-400 dark:hover:bg-zinc-800'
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
