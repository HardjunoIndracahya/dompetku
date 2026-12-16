import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Camera, MessageSquare, Mic, MicOff, Sparkles } from 'lucide-react'
import { useVoiceInput } from '../../hooks/useVoiceInput'
import { useToast } from '../../context/ToastContext'
import { SPRING_SNAPPY } from '../../lib/motion'

export default function AiMiniDock({ onSubmitAiText, onOpenScan, onOpenChatDrawer }) {
  const toast = useToast()
  const [text, setText] = useState('')

  const voice = useVoiceInput({
    onResult: (transcript) => {
      setText(transcript)
      toast.info(`Suara terdeteksi: "${transcript}"`)
    },
    onError: (msg) => toast.error(msg),
  })

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) {
      onSubmitAiText('')
      return
    }
    onSubmitAiText(trimmed)
    setText('')
  }

  return (
    <section className="rounded-3xl border border-indigo-500/25 bg-white/80 p-4 shadow-xs backdrop-blur-xl transition-all hover:border-indigo-500/40 hover:shadow-md hover:shadow-indigo-500/10 dark:bg-zinc-900/70">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-500/30">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">AI Assistant Dock</h3>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
              Ketik, ucapkan, atau scan struk
            </p>
          </div>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={SPRING_SNAPPY}
          onClick={onOpenChatDrawer}
          className="inline-flex items-center gap-1 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1 text-[10px] font-bold text-indigo-600 transition-colors hover:bg-indigo-500/20 dark:text-indigo-400"
        >
          <MessageSquare className="h-3 w-3" />
          Chat AI
        </motion.button>
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-1.5">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={voice.listening ? 'Mendengarkan suara...' : '“Kopi 25rb pakai BCA”'}
          className="min-w-0 flex-1 rounded-xl border border-zinc-200/90 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-indigo-500 dark:border-white/10 dark:bg-zinc-950/70 dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          transition={SPRING_SNAPPY}
          onClick={voice.toggle}
          aria-label={voice.listening ? 'Hentikan rekam suara' : 'Input suara'}
          title={voice.listening ? 'Berhenti mendengarkan' : 'Catat pakai suara (ID)'}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
            voice.listening
              ? 'animate-pulse border-rose-500 bg-rose-500/15 text-rose-500'
              : 'border-zinc-200/80 bg-zinc-100 text-zinc-600 hover:border-indigo-500/40 hover:text-indigo-600 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:text-indigo-400'
          }`}
        >
          {voice.listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </motion.button>
        <motion.button
          type="submit"
          whileTap={{ scale: 0.9 }}
          transition={SPRING_SNAPPY}
          aria-label="Proses dengan AI"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-500/25 transition-colors hover:bg-indigo-500"
        >
          <ArrowRight className="h-4 w-4" />
        </motion.button>
      </form>

      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          transition={SPRING_SNAPPY}
          onClick={onOpenScan}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200/80 bg-zinc-100/70 py-2 text-[11px] font-semibold text-zinc-700 transition-colors hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-indigo-600 dark:border-white/10 dark:bg-zinc-800/60 dark:text-zinc-300 dark:hover:text-indigo-400"
        >
          <Camera className="h-3.5 w-3.5" />
          Scan Struk
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          transition={SPRING_SNAPPY}
          onClick={() => onSubmitAiText('')}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200/80 bg-zinc-100/70 py-2 text-[11px] font-semibold text-zinc-700 transition-colors hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-indigo-600 dark:border-white/10 dark:bg-zinc-800/60 dark:text-zinc-300 dark:hover:text-indigo-400"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Catat Cepat
        </motion.button>
      </div>
    </section>
  )
}
