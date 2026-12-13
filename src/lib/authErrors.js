const AUTH_ERRORS = {
  'Invalid login credentials': 'Email atau kata sandi salah.',
  'Email not confirmed': 'Email belum dikonfirmasi. Cek kotak masuk kamu.',
  'User already registered': 'Email sudah terdaftar. Silakan masuk.',
  'New password should be different from the old password.':
    'Kata sandi baru harus berbeda dari kata sandi sebelumnya.',
  'Auth session missing!': 'Sesi pemulihan sudah kedaluwarsa. Minta link reset baru.',
}

export function translateAuthError(message) {
  if (!message) return 'Terjadi kesalahan.'
  if (AUTH_ERRORS[message]) return AUTH_ERRORS[message]
  if (/at least 6 characters/i.test(message)) return 'Kata sandi minimal 6 karakter.'
  if (/Failed to fetch/i.test(message)) return 'Tidak dapat terhubung ke server.'
  if (/rate limit|only request this after/i.test(message)) {
    return 'Terlalu banyak permintaan. Coba lagi beberapa saat lagi.'
  }
  return message
}
