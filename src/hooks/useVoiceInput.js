import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Lightweight Indonesian voice-to-text hook using the browser's Web Speech API.
 */
export function useVoiceInput({ onResult, onError, lang = 'id-ID' } = {}) {
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef(null)
  const onResultRef = useRef(onResult)
  const onErrorRef = useRef(onError)
  onResultRef.current = onResult
  onErrorRef.current = onError

  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null

  const supported = Boolean(SpeechRecognition)

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop()
    } catch {
      // ignore
    }
    setListening(false)
  }, [])

  const toggle = useCallback(() => {
    if (!SpeechRecognition) {
      onErrorRef.current?.('Browser ini belum mendukung input suara.')
      return
    }
    if (listening) {
      stop()
      return
    }
    try {
      const rec = new SpeechRecognition()
      rec.lang = lang
      rec.interimResults = false
      rec.maxAlternatives = 1

      rec.onstart = () => setListening(true)
      rec.onend = () => setListening(false)
      rec.onerror = (event) => {
        setListening(false)
        if (event.error === 'not-allowed') {
          onErrorRef.current?.('Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.')
        } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
          onErrorRef.current?.('Gagal menangkap suara. Coba lagi.')
        }
      }
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim()
        if (transcript) onResultRef.current?.(transcript)
      }

      recognitionRef.current = rec
      rec.start()
    } catch {
      setListening(false)
      onErrorRef.current?.('Tidak dapat memulai mikrofon.')
    }
  }, [SpeechRecognition, listening, lang, stop])

  useEffect(() => stop, [stop])

  return { listening, supported, toggle, stop }
}
