import { useState } from 'react'
import { Wallet, Mail, Lock, User } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { isSupabaseConfigured } from '../../lib/supabase'
import Button from '../ui/Button'
import { Field, TextInput } from '../ui/Field'

const AUTH_ERRORS = {
  'Invalid login credentials': 'Email atau kata sandi salah.',
  'Email not confirmed': 'Email belum dikonfirmasi. Cek kotak masuk kamu.',
  'User already registered': 'Email sudah terdaftar. Silakan masuk.',
}

function translateAuthError(message) {
  if (!message) return 'Terjadi kesalahan.'
  if (AUTH_ERRORS[message]) return AUTH_ERRORS[message]
  if (/at least 6 characters/i.test(message)) return 'Kata sandi minimal 6 karakter.'
  if (/Failed to fetch/i.test(message)) return 'Tidak dapat terhubung ke server.'
  return message
}

export default function AuthScreen() {
  const { signIn, signUp } = useAuth()
  const toast = useToast()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [submitting, setSubmitting] = useState(false)

  const isLogin = mode === 'login'
  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!isSupabaseConfigured) {
      toast.error('Supabase belum dikonfigurasi. Isi file .env terlebih dahulu.')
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
          setMode('login')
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

  return (
    <div className="mx-auto min-h-screen max-w-md bg-gray-50">
      <div className="rounded-b-[2rem] bg-brand-600 px-6 pt-14 pb-24 text-white">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
            <Wallet className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold">
            Dompet<span className="text-brand-100">Ku</span>
          </span>
        </div>
        <h1 className="mt-8 text-2xl leading-tight font-bold">
          {isLogin ? 'Selamat datang kembali!' : 'Mulai catat keuanganmu'}
        </h1>
        <p className="mt-1 text-sm text-white/80">
          {isLogin ? 'Masuk untuk melanjutkan.' : 'Buat akun gratis dalam hitungan detik.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="relative -mt-14 mx-4 space-y-4 rounded-3xl bg-white p-5 shadow-lg shadow-gray-200/60"
      >
        {!isLogin && (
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
            />
          </div>
        </Field>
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

        <Button type="submit" loading={submitting} className="w-full">
          {isLogin ? 'Masuk' : 'Daftar'}
        </Button>

        <p className="text-center text-sm text-gray-500">
          {isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
          <button
            type="button"
            onClick={() => setMode(isLogin ? 'register' : 'login')}
            className="font-semibold text-brand-600 hover:underline"
          >
            {isLogin ? 'Daftar' : 'Masuk'}
          </button>
        </p>
      </form>
    </div>
  )
}
