const PIN_KEY = 'dompetku:pinHash'
const SALT = 'dompetku-pin-v1:'

async function hashPin(pin) {
  const input = `${SALT}${pin}`
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const bytes = new TextEncoder().encode(input)
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  // Fallback for non-secure local HTTP contexts where crypto.subtle is unavailable
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return `fnv-${(h >>> 0).toString(16)}`
}

export function hasPinEnabled() {
  try {
    return Boolean(localStorage.getItem(PIN_KEY))
  } catch {
    return false
  }
}

export async function savePin(pin) {
  const digest = await hashPin(pin)
  localStorage.setItem(PIN_KEY, digest)
}

export async function verifyPin(pin) {
  const stored = localStorage.getItem(PIN_KEY)
  if (!stored) return true
  const digest = await hashPin(pin)
  return digest === stored
}

export function clearPin() {
  localStorage.removeItem(PIN_KEY)
}
