import { useState } from 'react'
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
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-gray-50 dark:bg-slate-950">
      <div className="rounded-b-[2rem] bg-brand-600 px-6 pt-14 pb-24 text-white dark:bg-emerald-900">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
            <Wallet className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold">
            Dompet<span className="text-brand-100">Ku</span>
          </span>
        </div>
        <h1 className="mt-8 text-2xl leading-tight font-bold">Buat Kata Sandi Baru</h1>
        <p className="mt-1 text-sm text-white/80">Masukkan kata sandi barumu untuk mengamankan akun.</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="relative -mt-14 mx-4 space-y-4 rounded-3xl bg-white p-5 shadow-lg shadow-gray-200/60 dark:border dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
      >
        <Field label="Kata sandi baru">
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-400" />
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
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-400" />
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
    </div>
  )
}
