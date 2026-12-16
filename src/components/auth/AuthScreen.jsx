import { useState } from 'react'
import { motion } from 'framer-motion'
import { Wallet, Mail, Lock, User, ArrowLeft, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { isSupabaseConfigured } from '../../lib/supabase'
import { translateAuthError } from '../../lib/authErrors'
import Button from '../ui/Button'
import { Field, TextInput } from '../ui/Field'

const HEADERS = {
  login: {
    title: 'Selamat datang kembali',
    subtitle: 'Masuk untuk melanjutkan pengelolaan keuanganmu.',
  },
  register: {
    title: 'Mulai catat keuanganmu',
    subtitle: 'Buat akun gratis dalam hitungan detik.',
  },
  forgot: {
    title: 'Lupa kata sandi?',
    subtitle: 'Masukkan emailmu untuk menerima link reset kata sandi.',
  },
}

export default function AuthScreen() {
  const { signIn, signUp, resetPassword } = useAuth()
  const toast = useToast()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [submitting, setSubmitting] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  const isLogin = mode === 'login'
  const isRegister = mode === 'register'
  const isForgot = mode === 'forgot'
  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  function switchMode(next) {
    setMode(next)
    setResetSent(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    if (!isSupabaseConfigured) {
      toast.error('Supabase belum dikonfigurasi. Isi file .env terlebih dahulu.')
      return
    }

    if (isForgot) {
      const email = form.email.trim()
      if (!email) {
        toast.error('Email wajib diisi.')
        return
      }
      setSubmitting(true)
      try {
        const { error } = await resetPassword(email)
        if (error) throw error
        setResetSent(true)
      } catch (err) {
        toast.error(translateAuthError(err.message))
      } finally {
        setSubmitting(false)
      }
      return
    }

    if (form.password.length < 6) {
      toast.error('Kata sandi minimal 6 karakter.')
      return
    }
    setSubmitting(true)
    try {
      if (isLogin) {
        const { error } = await signIn(form.email.trim(), form.password)
        if (error) throw error
      } else {
        const { data, error } = await signUp(form.email.trim(), form.password, form.name.trim())
        if (error) throw error
        if (!data.session) {
          toast.success('Pendaftaran berhasil! Cek email untuk konfirmasi akun.')
          switchMode('login')
        } else {
          toast.success('Akun berhasil dibuat. Selamat datang!')
        }
      }
    } catch (err) {
      toast.error(translateAuthError(err.message))
    } finally {
      setSubmitting(false)
    }
  }

  const header = HEADERS[mode]

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#F4F4F5] px-4 py-10 dark:bg-[#09090B]">
      {/* Subtle radial Indigo glow backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl dark:bg-indigo-600/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-1/4 bottom-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/15"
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
          <p className="mt-3 text-xs font-bold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
            DompetKu
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
            {header.title}
          </h1>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{header.subtitle}</p>
        </div>

        {isForgot && resetSent ? (
          <div className="space-y-4 rounded-3xl border border-zinc-200/80 bg-white/85 p-6 text-center shadow-2xl shadow-black/5 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/75 dark:shadow-black/40">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500/15 text-teal-600 dark:text-teal-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">Email terkirim</h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Link reset kata sandi telah dikirim ke email kamu. Cek folder inbox atau spam.
              </p>
            </div>
            <Button type="button" onClick={() => switchMode('login')} className="w-full">
              Kembali ke halaman masuk
            </Button>
            <button
              type="button"
              onClick={() => setResetSent(false)}
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Kirim ulang ke email lain
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-3xl border border-zinc-200/80 bg-white/85 p-5 shadow-2xl shadow-black/5 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/75 dark:shadow-black/40"
          >
            {isRegister && (
              <Field label="Nama">
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                  <TextInput
                    style={{ paddingLeft: '2.5rem' }}
                    placeholder="Nama panggilan"
                    value={form.name}
                    onChange={update('name')}
                    autoComplete="name"
                  />
                </div>
              </Field>
            )}

            <Field label="Email">
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                <TextInput
                  style={{ paddingLeft: '2.5rem' }}
                  type="email"
                  required
                  placeholder="nama@email.com"
                  value={form.email}
                  onChange={update('email')}
                  autoComplete="email"
                  autoFocus={isForgot}
                />
              </div>
            </Field>

            {!isForgot && (
              <div>
                <Field label="Kata sandi">
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                    <TextInput
                      style={{ paddingLeft: '2.5rem' }}
                      type="password"
                      required
                      minLength={6}
                      placeholder="Minimal 6 karakter"
                      value={form.password}
                      onChange={update('password')}
                      autoComplete={isLogin ? 'current-password' : 'new-password'}
                    />
                  </div>
                </Field>
                {isLogin && (
                  <div className="mt-2 text-right">
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Lupa kata sandi?
                    </button>
                  </div>
                )}
              </div>
            )}

            <Button type="submit" loading={submitting} className="w-full">
              {isForgot ? 'Kirim link reset' : isLogin ? 'Masuk' : 'Daftar'}
            </Button>

            {isForgot ? (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="mx-auto flex items-center gap-1.5 text-sm font-semibold text-zinc-500 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali ke halaman masuk
              </button>
            ) : (
              <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
                {isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
                <button
                  type="button"
                  onClick={() => switchMode(isLogin ? 'register' : 'login')}
                  className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  {isLogin ? 'Daftar' : 'Masuk'}
                </button>
              </p>
            )}
          </form>
        )}
      </motion.div>
    </div>
  )
}
