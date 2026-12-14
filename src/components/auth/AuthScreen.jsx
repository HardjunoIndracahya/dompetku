import { useState } from 'react'
import { Wallet, Mail, Lock, User, ArrowLeft, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { isSupabaseConfigured } from '../../lib/supabase'
import { translateAuthError } from '../../lib/authErrors'
import Button from '../ui/Button'
import { Field, TextInput } from '../ui/Field'

const HEADERS = {
  login: {
    title: 'Selamat datang kembali!',
    subtitle: 'Masuk untuk melanjutkan.',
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
        <h1 className="mt-8 text-2xl leading-tight font-bold">{header.title}</h1>
        <p className="mt-1 text-sm text-white/80">{header.subtitle}</p>
      </div>

      {isForgot && resetSent ? (
        <div className="relative -mt-14 mx-4 space-y-4 rounded-3xl bg-white p-6 text-center shadow-lg shadow-gray-200/60 dark:border dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-emerald-950/70 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-base font-bold text-gray-900 dark:text-slate-100">Email terkirim</h2>
            <p className="text-sm leading-relaxed text-gray-600 dark:text-slate-400">
              Link reset kata sandi telah dikirim ke email kamu. Cek folder inbox atau spam.
            </p>
          </div>
          <Button type="button" onClick={() => switchMode('login')} className="w-full">
            Kembali ke halaman masuk
          </Button>
          <button
            type="button"
            onClick={() => setResetSent(false)}
            className="text-xs font-semibold text-brand-600 hover:underline dark:text-emerald-400"
          >
            Kirim ulang ke email lain
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="relative -mt-14 mx-4 space-y-4 rounded-3xl bg-white p-5 shadow-lg shadow-gray-200/60 dark:border dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
        >
          {isRegister && (
            <Field label="Nama">
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-400" />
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
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-400" />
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
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-400" />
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
                    className="text-xs font-semibold text-brand-600 hover:underline dark:text-emerald-400"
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
              className="mx-auto flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-brand-600 dark:text-slate-400 dark:hover:text-emerald-400"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke halaman masuk
            </button>
          ) : (
            <p className="text-center text-sm text-gray-500 dark:text-slate-400">
              {isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
              <button
                type="button"
                onClick={() => switchMode(isLogin ? 'register' : 'login')}
                className="font-semibold text-brand-600 hover:underline dark:text-emerald-400"
              >
                {isLogin ? 'Daftar' : 'Masuk'}
              </button>
            </p>
          )}
        </form>
      )}
    </div>
  )
}
