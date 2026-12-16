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
    <div className="mx-auto flex min-h-[calc(100vh-6rem)] w-full max-w-4xl flex-col px-4 pt-5 pb-24 md:min-h-screen md:px-6 md:pt-6 md:pb-6 lg:px-8 lg:pt-8">
      <header className="pb-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-500/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg leading-tight font-bold tracking-tight text-zinc-900 md:text-2xl dark:text-zinc-100">
                DompetKu AI
              </h1>
              <p className="text-xs text-zinc-500 md:text-sm dark:text-zinc-400">
                Asisten keuangan pribadimu
              </p>
            </div>
          </div>
          {messages.length > 0 && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={SPRING_SNAPPY}
              onClick={handleClear}
              disabled={sending}
              className="inline-flex items-center gap-1 rounded-full border border-zinc-200/80 bg-white/80 px-3 py-1.5 text-xs font-semibold text-zinc-700 backdrop-blur-xl transition-colors hover:border-indigo-500/40 dark:border-white/10 dark:bg-zinc-900/70 dark:text-zinc-300 disabled:opacity-50"
              aria-label="Mulai percakapan baru"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Baru
            </motion.button>
          )}
        </div>
      </header>

      <div className="flex-1 pt-1">
        {messages.length === 0 ? (
          <motion.div
            whileHover={{ y: -2 }}
            transition={SPRING_SNAPPY}
            className="relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-white/80 p-5 shadow-xs backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-indigo-500/15 blur-2xl"
            />
            <div className="relative z-10 flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Sparkles className="h-4 w-4" />
              <span className="text-[11px] font-bold tracking-wider uppercase">Siap membantu</span>
            </div>
            <h2 className="relative z-10 mt-2 text-base font-bold text-zinc-900 dark:text-zinc-100">
              Halo! Mau cek kondisi keuanganmu hari ini?
            </h2>
            <p className="relative z-10 mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              Aku bisa membaca ringkasan dompet, pengeluaran bulan ini, anggaran, dan target
              tabunganmu untuk memberi saran yang relevan.
            </p>

            <div className="relative z-10 mt-4">
              <p className="mb-2 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">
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
                    className="rounded-2xl border border-indigo-500/20 bg-indigo-500/10 px-3 py-2 text-left text-xs font-medium text-indigo-700 transition-colors hover:border-indigo-500/50 hover:bg-indigo-500/15 disabled:opacity-50 dark:text-indigo-300"
                  >
                    {q}
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-3">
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
                          ? 'rounded-br-md bg-indigo-600 text-sm text-white shadow-sm shadow-indigo-500/20'
                          : 'rounded-bl-md border border-zinc-200/80 bg-white/85 shadow-xs backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/80'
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
                <div className="w-56 space-y-2 rounded-2xl rounded-bl-md border border-zinc-200/80 bg-white/85 px-4 py-3.5 shadow-xs backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/80">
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
                  className="rounded-full bg-rose-500/15 px-3.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-500/20 dark:text-rose-400"
                >
                  Gagal mengirim · Coba lagi
                </motion.button>
              </div>
            )}

            <div ref={endRef} />
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-[5.5rem] z-30 mx-auto max-w-md px-4 [margin-bottom:env(safe-area-inset-bottom)] md:sticky md:inset-x-auto md:bottom-4 md:mx-0 md:mt-4 md:max-w-none md:px-0">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="flex items-center gap-2 rounded-2xl border border-zinc-200/90 bg-white/90 p-1.5 pl-4 shadow-xl shadow-black/10 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/90 dark:shadow-black/50"
        >
          <input
            type="text"
            placeholder="Tanya soal keuanganmu..."
            value={input}
            disabled={sending}
            onChange={(e) => setInput(e.target.value)}
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 disabled:opacity-60 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
          <motion.button
            type="submit"
            whileTap={{ scale: 0.9 }}
            transition={SPRING_SNAPPY}
            disabled={sending || !input.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-500/30 transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400 disabled:shadow-none dark:disabled:bg-zinc-800 dark:disabled:text-zinc-600"
            aria-label="Kirim pesan"
          >
            <Send className="h-4 w-4" />
          </motion.button>
        </form>
      </div>
    </div>
  )
}
