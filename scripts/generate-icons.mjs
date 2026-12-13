// Generates PWA PNG icons without external deps: node scripts/generate-icons.mjs
import { writeFileSync, mkdirSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const BG = [16, 185, 129] // #10b981
const FG = [255, 255, 255]
const ACCENT = [5, 150, 105] // #059669

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, crc])
}
function encodePNG(size, pixels) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 6 // RGBA
  const raw = Buffer.alloc(size * (size * 4 + 1))
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4)
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

// Signed distance to a rounded rectangle (normalized coords)
function sdRoundRect(px, py, cx, cy, hw, hh, r) {
  const qx = Math.abs(px - cx) - hw + r
  const qy = Math.abs(py - cy) - hh + r
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r
}
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const cover = (d, aa) => Math.min(1, Math.max(0, 0.5 - d / aa))

/** scale: wallet size relative to canvas (smaller for maskable safe zone) */
function render(size, { scale = 1, rounded = false } = {}) {
  const px = Buffer.alloc(size * size * 4)
  const aa = 1.5 / size
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size
      const v = (y + 0.5) / size
      let color = BG
      // wallet body
      const body = sdRoundRect(u, v, 0.5, 0.53, 0.28 * scale, 0.2 * scale, 0.06 * scale)
      // top flap
      const flap = sdRoundRect(u, v, 0.47, 0.33, 0.22 * scale, 0.05 * scale, 0.04 * scale)
      color = mix(color, mix(FG, BG, 0.25), cover(flap, aa))
      color = mix(color, FG, cover(body, aa))
      // clasp
      const clasp = sdRoundRect(u, v, 0.5 + 0.2 * scale, 0.53, 0.1 * scale, 0.065 * scale, 0.05 * scale)
      color = mix(color, ACCENT, cover(clasp, aa))
      const dot = Math.hypot(u - (0.5 + 0.17 * scale), v - 0.53) - 0.025 * scale
      color = mix(color, FG, cover(dot, aa))

      let alpha = 255
      if (rounded) {
        const outer = sdRoundRect(u, v, 0.5, 0.5, 0.5, 0.5, 0.22)
        alpha = Math.round(255 * cover(outer, aa))
      }
      const i = (y * size + x) * 4
      px[i] = color[0]
      px[i + 1] = color[1]
      px[i + 2] = color[2]
      px[i + 3] = alpha
    }
  }
  return encodePNG(size, px)
}

mkdirSync('public', { recursive: true })
writeFileSync('public/pwa-192x192.png', render(192, { rounded: true }))
writeFileSync('public/pwa-512x512.png', render(512, { rounded: true }))
writeFileSync('public/maskable-icon-512x512.png', render(512, { scale: 0.75 }))
writeFileSync('public/apple-touch-icon.png', render(180))
console.log('Icons written to public/')
