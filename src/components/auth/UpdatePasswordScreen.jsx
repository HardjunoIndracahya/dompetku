import { useState } from 'react'
import { motion } from 'framer-motion'
import { Wallet, Lock } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { translateAuthError } from '../../lib/authErrors'
import Button from '../ui/Button'
import { Field, TextInput } from '../ui/Field'

export default function UpdatePasswordScreen() {
  const { updatePassword, clearPasswordRecovery } = useAuth()
  const toast = useToast()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    if (newPassword.length < 6) {
      toast.error('Kata sandi minimal 6 karakter.')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Konfirmasi kata sandi tidak cocok.')
      return
    }

    setSubmitting(true)
    try {
      const { error } = await updatePassword(newPassword)
      if (error) throw error
      toast.success('Kata sandi berhasil diperbarui!')
      if (window.location.hash || window.location.search) {
        window.history.replaceState({}, '', window.location.pathname)
      }
      clearPasswordRecovery()
    } catch (err) {
      toast.error(translateAuthError(err.message))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#F4F4F5] px-4 py-10 dark:bg-[#09090B]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl dark:bg-indigo-600/25"
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="mb-7 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/30">
            <Wallet className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
            Buat Kata Sandi Baru
          </h1>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Masukkan kata sandi barumu untuk mengamankan akun.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-zinc-200/80 bg-white/85 p-5 shadow-2xl shadow-black/5 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/75 dark:shadow-black/40"
        >
          <Field label="Kata sandi baru">
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
              <TextInput
                style={{ paddingLeft: '2.5rem' }}
                type="password"
                required
                minLength={6}
                placeholder="Minimal 6 karakter"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                autoFocus
              />
            </div>
          </Field>

          <Field label="Konfirmasi kata sandi baru">
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
              <TextInput
                style={{ paddingLeft: '2.5rem' }}
                type="password"
                required
                minLength={6}
                placeholder="Ulangi kata sandi baru"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>
          </Field>

          <Button type="submit" loading={submitting} className="w-full">
            Simpan kata sandi baru
          </Button>
        </form>
      </motion.div>
    </div>
  )
}
