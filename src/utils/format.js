const idNumber = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })

/** Rp150.000 (negatives as -Rp150.000) */
export function formatRupiah(value) {
  const n = Math.round(Number(value) || 0)
  const sign = n < 0 ? '-' : ''
  return `${sign}Rp${idNumber.format(Math.abs(n))}`
}

/** Compact form for small summary chips: 104rb, 1,2jt */
export function formatCompact(value) {
  const n = Math.round(Number(value) || 0)
  const abs = Math.abs(n)
  const sign = n < 0 ? '-' : ''
  const fmt = (v) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(v)
  if (abs >= 1_000_000_000) return `${sign}${fmt(abs / 1_000_000_000)}M`
  if (abs >= 1_000_000) return `${sign}${fmt(abs / 1_000_000)}jt`
  if (abs >= 1_000) return `${sign}${fmt(Math.floor(abs / 100) / 10)}rb`
  return `${sign}${idNumber.format(abs)}`
}

/** Digits-only string -> "150.000" for input display */
export function formatInputNumber(digits) {
  if (digits === '' || digits == null) return ''
  return idNumber.format(Number(digits))
}

/** "Rp150.000" / "150.000" -> "150000" */
export function parseInputNumber(text) {
  const digits = String(text ?? '').replace(/\D/g, '')
  return digits === '' ? '' : String(Number(digits))
}

/** Local date as YYYY-MM-DD (avoids UTC shift from toISOString) */
export function toDateInputValue(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getMonthRange(date = new Date()) {
  const start = new Date(date.getFullYear(), date.getMonth(), 1)
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0)
  return { start: toDateInputValue(start), end: toDateInputValue(end) }
}

export function formatShortDate(value) {
  if (!value) return ''
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number)
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(
    new Date(y, m - 1, d),
  )
}

export function currentMonthShort(date = new Date()) {
  return new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(date)
}

/** "Desember 2026" */
export function formatMonthYear(date = new Date()) {
  return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(date)
}

/** "2026-12" key for grouping by month */
export function monthKey(value) {
  if (value instanceof Date) {
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}`
  }
  return String(value).slice(0, 7)
}

/** Parses YYYY-MM-DD as a local date */
export function parseLocalDate(value) {
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** "Minggu, 13 Desember 2026" */
export function formatLongDate(value) {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parseLocalDate(value))
}

export function addMonths(date, n) {
  return new Date(date.getFullYear(), date.getMonth() + n, 1)
}

export function getGreeting(date = new Date()) {
  const h = date.getHours()
  if (h < 11) return 'Selamat pagi'
  if (h < 15) return 'Selamat siang'
  if (h < 19) return 'Selamat sore'
  return 'Selamat malam'
}
