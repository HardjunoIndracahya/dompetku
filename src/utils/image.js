/**
 * Compresses and resizes a receipt image client-side using HTML5 Canvas
 * (max width 1024px, JPEG quality 0.7) so payloads stay well under Vercel's 4.5MB body limit.
 */
export async function compressReceiptImage(file, { maxWidth = 1024, quality = 0.7 } = {}) {
  if (!file || !file.type?.startsWith('image/')) {
    throw new Error('Pilih file gambar struk (JPG, PNG, atau WebP).')
  }

  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Gagal membaca gambar. Coba foto atau file lain.'))
      el.src = objectUrl
    })

    const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1
    const width = Math.max(1, Math.round(img.naturalWidth * scale))
    const height = Math.max(1, Math.round(img.naturalHeight * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Browser tidak mendukung kompresi gambar.')

    // Fill white background so transparent PNGs convert cleanly to JPEG
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(img, 0, 0, width, height)

    let dataUrl = canvas.toDataURL('image/jpeg', quality)
    let base64 = dataUrl.split(',')[1] || ''

    // Extra safety pass if a huge tall receipt is still above ~3MB base64
    if (base64.length > 3_000_000) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.5)
      base64 = dataUrl.split(',')[1] || ''
    }

    if (!base64) throw new Error('Gagal mengompres gambar struk.')

    return {
      base64,
      dataUrl,
      width,
      height,
      approxBytes: Math.round((base64.length * 3) / 4),
    }
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}
