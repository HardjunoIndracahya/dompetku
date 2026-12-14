const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'

const FETCH_TIMEOUT_MS = 25_000

const DEFAULT_CATEGORIES = [
  'Makan & minum',
  'Transportasi',
  'Tagihan & pulsa',
  'Hiburan',
  'Belanja',
  'Dokumen & Administrasi',
  'Gaji',
  'Lainnya',
]

async function fetchGemini(apiKey, payload) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  try {
    const res = await fetch(GEMINI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    const data = await res.json().catch(() => null)
    return { res, data }
  } catch (err) {
    if (err?.name === 'AbortError') {
      const timeoutErr = new Error('Permintaan ke AI terlalu lama (timeout). Silakan coba lagi.')
      timeoutErr.statusCode = 504
      throw timeoutErr
    }
    throw err
  } finally {
    clearTimeout(timer)
  }
}

function stripMarkdownFences(rawText) {
  let cleaned = String(rawText ?? '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()

  // Extract first JSON object block if Gemini wrapped it with stray text
  const firstBrace = cleaned.indexOf('{')
  const lastBrace = cleaned.lastIndexOf('}')
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1)
  }
  return cleaned
}

function extractReplyText(data) {
  return (
    data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? '')
      .join('')
      .trim() || ''
  )
}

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

function buildParseInstruction(wallets, categories) {
  const safeWallets = Array.isArray(wallets) && wallets.length > 0 ? wallets : []
  const safeCategories = Array.isArray(categories) && categories.length > 0 ? categories : DEFAULT_CATEGORIES

  return [
    'Kamu adalah parser transaksi keuangan bahasa Indonesia.',
    'Tugasmu: ubah kalimat singkat pengguna menjadi SATU objek JSON mentah (tanpa markdown, tanpa backtick, tanpa teks tambahan).',
    'Skema JSON WAJIB:',
    '{ "type": "expense" | "income", "amount": number, "category": string, "walletName": string, "note": string }',
    '',
    'Aturan ketat:',
    '- "type": "income" jika pemasukan (dapat, terima, gaji, bonus, transfer masuk, uang saku, jualan), selain itu "expense".',
    '- "amount": angka bulat Rupiah tanpa titik/mata uang (contoh: "18rb" -> 18000, "1,5jt" -> 1500000, "25k" -> 25000). Jika tidak ditemukan nominal, isi 0.',
    `- "category": HARUS salah satu persis dari daftar ini: ${JSON.stringify(safeCategories)}. Pilih yang paling cocok, default "Lainnya".`,
    `- "walletName": cocokkan dengan salah satu nama dompet yang tersedia: ${JSON.stringify(safeWallets)} (mis. "cash" -> "Tunai" jika ada). Jika tidak disebutkan atau tidak cocok, isi "".`,
    '- "note": ringkasan singkat transaksi yang rapi dalam bahasa Indonesia (contoh: "Ayam geprek", "Uang saku").',
  ].join('\n')
}

function buildScanReceiptInstruction(categories) {
  const safeCategories = Array.isArray(categories) && categories.length > 0 ? categories : DEFAULT_CATEGORIES

  return [
    'Kamu adalah pemindai struk belanja (receipt OCR) keuangan pribadi bahasa Indonesia.',
    'Tugasmu: baca foto struk lalu kembalikan SATU objek JSON mentah SAJA (tanpa markdown, tanpa backtick, tanpa teks tambahan).',
    'Skema JSON WAJIB:',
    '{ "amount": number, "category": string, "note": string, "date": "YYYY-MM-DD" }',
    '',
    'Aturan ketat:',
    '- "amount": total akhir pembayaran (Grand Total / Total Bayar / Total) sebagai angka bulat Rupiah tanpa titik atau koma. Jika tidak terbaca, isi 0.',
    `- "category": HARUS salah satu persis dari daftar ini: ${JSON.stringify(safeCategories)}. Pilih yang paling sesuai dengan toko/item, default "Lainnya".`,
    '- "note": gabungkan nama toko/merchant + item utama secara ringkas (maks 100 karakter, mis. "Indomaret - Aqua, Roti, Kopi").',
    '- "date": tanggal transaksi di struk berformat persis "YYYY-MM-DD". Jika tanggal tidak terbaca atau tidak jelas, isi "".',
  ].join('\n')
}

function buildContents(history, message) {
  const raw = Array.isArray(history) ? history.slice(-10) : []
  const cleaned = []

  for (const item of raw) {
    if (!item || typeof item.text !== 'string' || !item.text.trim()) continue
    const role = item.role === 'model' ? 'model' : 'user'
    if (cleaned.length === 0 && role !== 'user') continue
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

function matchCategory(rawCat, safeCategories, fallback = 'Lainnya') {
  const clean = String(rawCat ?? '').trim()
  if (!clean) return fallback
  return (
    safeCategories.find((c) => c.toLowerCase() === clean.toLowerCase()) ??
    safeCategories.find((c) => c.toLowerCase().includes(clean.toLowerCase())) ??
    fallback
  )
}

function normalizeParsedTransaction(raw, wallets, categories) {
  const safeCategories = Array.isArray(categories) && categories.length > 0 ? categories : DEFAULT_CATEGORIES
  const safeWallets = Array.isArray(wallets) ? wallets : []

  const type = raw?.type === 'income' ? 'income' : 'expense'
  const amount = Math.max(0, Math.round(Number(raw?.amount) || 0))
  const category = matchCategory(raw?.category, safeCategories, 'Lainnya')

  const rawWallet = String(raw?.walletName ?? '').trim()
  const walletName =
    safeWallets.find((w) => w.toLowerCase() === rawWallet.toLowerCase()) ??
    safeWallets.find((w) => rawWallet && w.toLowerCase().includes(rawWallet.toLowerCase())) ??
    ''

  const note = String(raw?.note ?? '').trim().slice(0, 120)

  return { type, amount, category, walletName, note }
}

function normalizeScannedReceipt(raw, categories) {
  const safeCategories = Array.isArray(categories) && categories.length > 0 ? categories : DEFAULT_CATEGORIES
  const amount = Math.max(0, Math.round(Number(raw?.amount) || 0))
  const category = matchCategory(raw?.category, safeCategories, 'Lainnya')
  const note = String(raw?.note ?? '').trim().slice(0, 120)

  const rawDate = String(raw?.date ?? '').trim()
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : ''

  return { amount, category, note, date: validDate }
}

async function handleParseTransaction({ apiKey, message, wallets, categories }, res) {
  const { res: geminiRes, data } = await fetchGemini(apiKey, {
    systemInstruction: {
      parts: [{ text: buildParseInstruction(wallets, categories) }],
    },
    contents: [{ role: 'user', parts: [{ text: message.trim() }] }],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 256,
      responseMimeType: 'application/json',
    },
  })

  if (!geminiRes.ok) {
    const upstream = data?.error?.message || `Status ${geminiRes.status}`
    return res.status(geminiRes.status >= 500 ? 502 : geminiRes.status).json({
      error: `Gagal menghubungi Gemini: ${upstream}`,
    })
  }

  const rawText = extractReplyText(data)
  if (!rawText) {
    return res.status(502).json({ error: 'AI tidak dapat membaca kalimat transaksi.' })
  }

  let parsedObj
  try {
    parsedObj = JSON.parse(stripMarkdownFences(rawText))
  } catch {
    return res.status(502).json({ error: 'Format hasil AI tidak valid. Coba kalimat yang lebih jelas.' })
  }

  return res.status(200).json({
    parsed: normalizeParsedTransaction(parsedObj, wallets, categories),
  })
}

async function handleScanReceipt({ apiKey, imageBase64, categories }, res) {
  if (typeof imageBase64 !== 'string' || !imageBase64.trim()) {
    return res.status(400).json({ error: 'Gambar struk tidak boleh kosong.' })
  }
  const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '').trim()
  if (cleanBase64.length > 5_500_000) {
    return res.status(413).json({ error: 'Ukuran gambar terlalu besar. Coba foto ulang strukmu.' })
  }

  const { res: geminiRes, data } = await fetchGemini(apiKey, {
    systemInstruction: {
      parts: [{ text: buildScanReceiptInstruction(categories) }],
    },
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64,
            },
          },
          { text: 'Ekstrak data struk belanja ini menjadi JSON sesuai skema.' },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 320,
      responseMimeType: 'application/json',
    },
  })

  if (!geminiRes.ok) {
    const upstream = data?.error?.message || `Status ${geminiRes.status}`
    return res.status(geminiRes.status >= 500 ? 502 : geminiRes.status).json({
      error: `Gagal memindai struk: ${upstream}`,
    })
  }

  const rawText = extractReplyText(data)
  if (!rawText) {
    return res.status(502).json({ error: 'Struk tidak terbaca. Pastikan foto jelas dan tidak buram.' })
  }

  let parsedObj
  try {
    parsedObj = JSON.parse(stripMarkdownFences(rawText))
  } catch {
    return res.status(502).json({ error: 'Gagal membaca hasil struk dari AI. Coba foto ulang.' })
  }

  return res.status(200).json({
    scanned: normalizeScannedReceipt(parsedObj, categories),
  })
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

  const {
    mode = 'chat',
    message,
    history = [],
    context = null,
    wallets = [],
    categories = [],
    imageBase64 = '',
  } = body ?? {}

  try {
    if (mode === 'scan_receipt') {
      return await handleScanReceipt({ apiKey, imageBase64, categories }, res)
    }

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Pesan tidak boleh kosong.' })
    }

    if (mode === 'parse_transaction') {
      return await handleParseTransaction({ apiKey, message, wallets, categories }, res)
    }

    const { res: geminiRes, data } = await fetchGemini(apiKey, {
      systemInstruction: {
        parts: [{ text: buildSystemInstruction(context) }],
      },
      contents: buildContents(history, message),
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1024,
      },
    })

    if (!geminiRes.ok) {
      const upstream = data?.error?.message || `Status ${geminiRes.status}`
      return res.status(geminiRes.status >= 500 ? 502 : geminiRes.status).json({
        error: `Gagal menghubungi Gemini: ${upstream}`,
      })
    }

    const reply = extractReplyText(data)
    if (!reply) {
      return res.status(502).json({ error: 'AI tidak memberikan jawaban. Silakan coba lagi.' })
    }

    return res.status(200).json({ reply })
  } catch (err) {
    const status = err?.statusCode || 500
    return res.status(status).json({
      error: err?.message || 'Terjadi kesalahan pada server AI.',
    })
  }
}
