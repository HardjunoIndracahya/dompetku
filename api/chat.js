const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'

function buildSystemInstruction(context) {
  const contextJson = context ? JSON.stringify(context) : '{}'
  return [
    'Kamu adalah DompetKu AI, asisten keuangan pribadi yang ramah, ringkas, dan praktis dalam bahasa Indonesia.',
    'Aturan menjawab:',
    '- Gunakan bahasa Indonesia yang santai, sopan, dan mudah dipahami.',
    '- Jawab singkat dan langsung ke inti (maksimal beberapa paragraf pendek atau poin-poin bullet).',
    '- Gunakan format Rupiah dengan titik pemisah ribuan (contoh: Rp150.000).',
    '- Dasarkan semua analisis dan angka HANYA pada data keuangan pengguna di bawah ini. Jangan mengarang angka.',
    '- Jika data masih kosong (mis. belum ada pengeluaran atau target tabungan), sampaikan dengan ramah dan beri saran langkah awal.',
    '- Gunakan Markdown sederhana (tebal dan daftar bullet) agar mudah dibaca di layar ponsel.',
    '',
    `Data keuangan pengguna saat ini (JSON): ${contextJson}`,
  ].join('\n')
}

function buildContents(history, message) {
  const raw = Array.isArray(history) ? history.slice(-10) : []
  const cleaned = []

  for (const item of raw) {
    if (!item || typeof item.text !== 'string' || !item.text.trim()) continue
    const role = item.role === 'model' ? 'model' : 'user'
    // Gemini expects conversation contents to start with a user turn.
    if (cleaned.length === 0 && role !== 'user') continue
    // Merge consecutive same-role entries to keep alternating turns valid.
    if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === role) {
      cleaned[cleaned.length - 1].parts[0].text += `\n${item.text.trim()}`
    } else {
      cleaned.push({ role, parts: [{ text: item.text.trim() }] })
    }
  }

  const trimmed = message.trim()
  if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === 'user') {
    cleaned[cleaned.length - 1].parts[0].text += `\n${trimmed}`
  } else {
    cleaned.push({ role: 'user', parts: [{ text: trimmed }] })
  }
  return cleaned
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS')
    return res.status(204).end()
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS')
    return res.status(405).json({ error: 'Metode tidak diizinkan.' })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY belum diatur di server.' })
  }

  let body = req.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      return res.status(400).json({ error: 'Format permintaan tidak valid.' })
    }
  }

  const { message, history = [], context = null } = body ?? {}
  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Pesan tidak boleh kosong.' })
  }

  try {
    const geminiRes = await fetch(GEMINI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: buildSystemInstruction(context) }],
        },
        contents: buildContents(history, message),
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        },
      }),
    })

    const data = await geminiRes.json().catch(() => null)
    if (!geminiRes.ok) {
      const upstream = data?.error?.message || `Status ${geminiRes.status}`
      return res.status(geminiRes.status >= 500 ? 502 : geminiRes.status).json({
        error: `Gagal menghubungi Gemini: ${upstream}`,
      })
    }

    const reply = data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? '')
      .join('')
      .trim()

    if (!reply) {
      return res.status(502).json({ error: 'AI tidak memberikan jawaban. Silakan coba lagi.' })
    }

    return res.status(200).json({ reply })
  } catch (err) {
    return res.status(500).json({ error: `Terjadi kesalahan server: ${err.message}` })
  }
}
