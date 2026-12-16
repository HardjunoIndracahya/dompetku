import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw, Send, Sparkles } from 'lucide-react'
import Modal from '../ui/Modal'
import MarkdownMessage from './MarkdownMessage'
import Skeleton from '../ui/Skeleton'
import { buildFinancialContext, sendChatMessage } from '../../services/ai'
import { useToast } from '../../context/ToastContext'
import { SPRING_SNAPPY } from '../../lib/motion'

const QUICK_PROMPTS = [
  'Evaluasi pengeluaranku bulan ini',
  'Kategori paling boros?',
  'Tips nabung dari saldoku',
]

export default function AiChatDrawer({
  open,
  onClose,
  wallets,
  totalBalance,
  monthly,
  categoryBreakdown,
  savingsGoals,
  totalSaved,
  monthlyBudget,
  debts,
  recurringBills,
  messages,
  onMessagesChange,
}) {
  const toast = useToast()
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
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
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [open, messages, sending])

  async function handleSend(text) {
    const prompt = (text ?? input).trim()
    if (!prompt || sending) return

    const historyForApi = messages.map((m) => ({ role: m.role, text: m.text }))
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: prompt }
    setInput('')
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
      setInput(prompt)
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      variant="drawer"
      title="DompetKu AI"
      footer={
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            disabled={sending}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tanya soal keuanganmu..."
            className="min-w-0 flex-1 rounded-2xl border border-zinc-200/90 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-indigo-500 dark:border-white/10 dark:bg-zinc-950/70 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
          <motion.button
            type="submit"
            whileTap={{ scale: 0.9 }}
            transition={SPRING_SNAPPY}
            disabled={sending || !input.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-500/30 hover:bg-indigo-500 disabled:bg-zinc-200 disabled:text-zinc-400 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-600"
            aria-label="Kirim pesan"
          >
            <Send className="h-4 w-4" />
          </motion.button>
        </form>
      }
    >
      <div className="space-y-3">
        {messages.length > 0 && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={sending}
              onClick={() => onMessagesChange([])}
              className="inline-flex items-center gap-1 rounded-full border border-zinc-200/80 px-2.5 py-1 text-[11px] font-semibold text-zinc-500 hover:text-indigo-600 dark:border-white/10 dark:text-zinc-400 dark:hover:text-indigo-400"
            >
              <RotateCcw className="h-3 w-3" />
              Mulai baru
            </button>
          </div>
        )}

        {messages.length === 0 ? (
          <div className="space-y-3 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-4">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Sparkles className="h-4 w-4" />
              <span className="text-xs font-bold">Asisten Keuangan Pribadi</span>
            </div>
            <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              Tanya analisis arus kas, kategori terboros, anggaran, atau target tabunganmu.
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => handleSend(q)}
                  className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-3 py-1.5 text-left text-xs font-medium text-indigo-700 hover:bg-indigo-500/20 dark:text-indigo-300"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((msg) => {
              const isUser = msg.role === 'user'
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 ${
                      isUser
                        ? 'rounded-br-md bg-indigo-600 text-sm text-white'
                        : 'rounded-bl-md border border-zinc-200/80 bg-zinc-50 dark:border-white/10 dark:bg-zinc-950/70'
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
        )}

        {sending && (
          <div className="w-52 space-y-2 rounded-2xl border border-zinc-200/80 bg-zinc-50 px-3.5 py-3 dark:border-white/10 dark:bg-zinc-950/70">
            <Skeleton className="h-3 w-36" />
            <Skeleton className="h-3 w-44" />
            <Skeleton className="h-3 w-24" />
          </div>
        )}
        <div ref={endRef} />
      </div>
    </Modal>
  )
}
