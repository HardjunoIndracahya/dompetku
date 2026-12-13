import { useEffect, useState } from 'react'
import Modal from '../ui/Modal'
import PinNumpad from './PinNumpad'
import { clearPin, savePin, verifyPin } from '../../utils/pin'
import { useToast } from '../../context/ToastContext'

/**
 * mode: 'enable' (create -> confirm) | 'disable' (verify current -> clear)
 */
export default function PinSetupModal({ open, mode = 'enable', onClose, onChanged }) {
  const toast = useToast()
  const [step, setStep] = useState('enter') // 'enter' | 'confirm'
  const [firstPin, setFirstPin] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [shakeKey, setShakeKey] = useState(0)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setStep('enter')
      setFirstPin('')
      setPin('')
      setError('')
      setShakeKey(0)
      setBusy(false)
    }
  }, [open, mode])

  useEffect(() => {
    if (!open || pin.length !== 4) return
    let active = true

    async function processPin() {
      setBusy(true)
      try {
        if (mode === 'disable') {
          const ok = await verifyPin(pin)
          if (!active) return
          if (ok) {
            clearPin()
            toast.success('Kunci PIN 4-digit dinonaktifkan.')
            onChanged?.(false)
            onClose()
          } else {
            setError('PIN salah. Coba lagi.')
            setShakeKey((k) => k + 1)
            setPin('')
          }
          return
        }

        // Enable mode
        if (step === 'enter') {
          setFirstPin(pin)
          setPin('')
          setStep('confirm')
        } else if (pin === firstPin) {
          await savePin(pin)
          if (!active) return
          toast.success('Kunci PIN 4-digit berhasil diaktifkan.')
          onChanged?.(true)
          onClose()
        } else {
          setError('PIN tidak cocok. Ulangi dari awal.')
          setShakeKey((k) => k + 1)
          setFirstPin('')
          setPin('')
          setStep('enter')
        }
      } finally {
        if (active) setBusy(false)
      }
    }

    processPin()
    return () => {
      active = false
    }
  }, [open, pin, mode, step, firstPin, toast, onChanged, onClose])

  const title =
    mode === 'disable'
      ? 'Nonaktifkan Kunci PIN'
      : step === 'confirm'
        ? 'Konfirmasi PIN Baru'
        : 'Buat PIN 4-Digit'

  const subtitle =
    mode === 'disable'
      ? 'Masukkan PIN saat ini untuk menonaktifkan kunci aplikasi.'
      : step === 'confirm'
        ? 'Masukkan kembali 4 digit PIN yang sama.'
        : 'PIN akan diminta setiap kali kamu membuka DompetKu.'

  return (
    <Modal open={open} onClose={busy ? undefined : onClose} title={title}>
      <div className="pb-2">
        <p className="mb-4 text-center text-xs text-gray-500 dark:text-slate-400">{subtitle}</p>
        <PinNumpad
          value={pin}
          onChange={(next) => {
            setError('')
            setPin(next)
          }}
          error={error}
          shakeKey={shakeKey}
          disabled={busy}
        />
      </div>
    </Modal>
  )
}
