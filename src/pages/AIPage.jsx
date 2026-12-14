import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw, Send, Sparkles } from 'lucide-react'
import MarkdownMessage from '../components/ai/MarkdownMessage'
import Skeleton from '../components/ui/Skeleton'
import { buildFinancialContext, sendChatMessage } from '../services/ai'
import { useToast } from '../context/ToastContext'
import { SPRING_SNAPPY } from '../lib/motion'

const QUICK_PROMPTS = [
  'Evaluasi pengeluaranku bulan ini',
  'Kategori paling boros?',
  'Tips nabung dari saldoku',
  'Cek progres target tabunganku',
]

export default function AIPage({
  wallets,
  totalBalance,
  monthly,
  categoryBreakdown,
  savingsGoals,
  totalSaved,
  monthlyBudget = 0,
  debts = [],
  recurringBills = [],
  messages,
  onMessagesChange,
}) {
  const toast = useToast()
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [failedPrompt, setFailedPrompt] = useState(null)
  const endRef = useRef(null)

  const financialContext = useMemo(
    () =>
      buildFinancialContext({
        wallets,
        totalBalance,
        monthly,
        categoryBreakdown,
        savingsGoals,
        totalSaved,
        monthlyBudget,
        debts,
        recurringBills,
      }),
    [
      wallets,
      totalBalance,
      monthly,
      categoryBreakdown,
      savingsGoals,
      totalSaved,
      monthlyBudget,
      debts,
      recurringBills,
    ],
  )

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  async function handleSend(text) {
    const prompt = (text ?? input).trim()
    if (!prompt || sending) return

    const historyForApi = messages.map((m) => ({ role: m.role, text: m.text }))
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: prompt }

    setInput('')
    setFailedPrompt(null)
    onMessagesChange((prev) => [...prev, userMsg])
    setSending(true)

    try {
      const reply = await sendChatMessage({
        message: prompt,
        history: historyForApi,
        context: financialContext,
      })
      onMessagesChange((prev) => [...prev, { id: `m-${Date.now()}`, role: 'model', text: reply }])
    } catch (err) {
      toast.error(err.message)
      onMessagesChange((prev) => prev.filter((m) => m.id !== userMsg.id))
      setFailedPrompt(prompt)
      setInput(prompt)
    } finally {
      setSending(false)
    }
  }

  function handleClear() {
    if (sending) return
    onMessagesChange([])
    setFailedPrompt(null)
  }

  return (
    <div className="flex min-h-[calc(100vh-6rem)] flex-col pb-20">
      <header className="rounded-b-[2rem] bg-brand-600 px-5 pt-6 pb-16 text-white dark:bg-emerald-900">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg leading-tight font-bold">DompetKu AI</h1>
              <p className="text-xs text-white/80">Asisten keuangan pribadimu</p>
            </div>
          </div>
          {messages.length > 0 && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={SPRING_SNAPPY}
              onClick={handleClear}
              disabled={sending}
              className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/25 disabled:opacity-50"
              aria-label="Mulai percakapan baru"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Baru
            </motion.button>
          )}
        </div>
      </header>

      <div className="relative z-10 -mt-10 flex-1 px-4">
        {messages.length === 0 ? (
          <motion.div
            whileHover={{ y: -2 }}
            transition={SPRING_SNAPPY}
            className="rounded-3xl bg-white p-5 shadow-lg shadow-gray-200/70 dark:border dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
          >
            <div className="flex items-center gap-2 text-brand-700 dark:text-emerald-400">
              <Sparkles className="h-4 w-4" />
              <span className="text-xs font-bold tracking-wide uppercase">Siap membantu</span>
            </div>
            <h2 className="mt-2 text-base font-bold text-gray-900 dark:text-slate-100">
              Halo! Mau cek kondisi keuanganmu hari ini?
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-slate-400">
              Aku bisa membaca ringkasan dompet, pengeluaran bulan ini, dan target tabunganmu untuk
              memberi saran yang sesuai.
            </p>

            <div className="mt-4">
              <p className="mb-2 text-[11px] font-semibold text-gray-400 dark:text-slate-500">
                Coba tanyakan:
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((q) => (
                  <motion.button
                    key={q}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    whileHover={{ y: -1 }}
                    transition={SPRING_SNAPPY}
                    disabled={sending}
                    onClick={() => handleSend(q)}
                    className="rounded-xl border border-brand-100 bg-brand-50/70 px-3 py-2 text-left text-xs font-medium text-brand-800 transition-colors hover:border-brand-500 hover:bg-brand-50 disabled:opacity-50 dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:border-emerald-600"
                  >
                    {q}
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-3 pt-2">
            <AnimatePresence initial={false}>
              {messages.map((msg) => {
                const isUser = msg.role === 'user'
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                        isUser
                          ? 'rounded-br-md bg-brand-600 text-sm text-white shadow-sm dark:bg-emerald-700'
                          : 'rounded-bl-md border border-gray-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900'
                      }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                      ) : (
                        <MarkdownMessage content={msg.text} />
                      )}
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>

            {sending && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className="flex justify-start"
              >
                <div className="w-56 space-y-2 rounded-2xl rounded-bl-md border border-gray-100 bg-white px-4 py-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <Skeleton className="h-3 w-40" />
                  <Skeleton className="h-3 w-48" />
                  <Skeleton className="h-3 w-28" />
                </div>
              </motion.div>
            )}

            {failedPrompt && !sending && (
              <div className="flex justify-center">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => handleSend(failedPrompt)}
                  className="rounded-xl bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                >
                  Gagal mengirim · Coba lagi
                </motion.button>
              </div>
            )}

            <div ref={endRef} />
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-[5.25rem] z-30 mx-auto max-w-md px-4 [margin-bottom:env(safe-area-inset-bottom)]">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-white/90 p-1.5 pl-4 shadow-lg shadow-gray-200/70 backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/90 dark:shadow-black/40"
        >
          <input
            type="text"
            placeholder="Tanya soal keuanganmu..."
            value={input}
            disabled={sending}
            onChange={(e) => setInput(e.target.value)}
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-gray-900 outline-none placeholder:text-gray-400 disabled:opacity-60 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <motion.button
            type="submit"
            whileTap={{ scale: 0.9 }}
            transition={SPRING_SNAPPY}
            disabled={sending || !input.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 dark:bg-emerald-600 dark:hover:bg-emerald-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-600"
            aria-label="Kirim pesan"
          >
            <Send className="h-4 w-4" />
          </motion.button>
        </form>
      </div>
    </div>
  )
}
