// Regenerates every site icon from assets/icon-source/portrait.png:
// a face-centred circular crop on navy (#0b1120). Run: npm run icons
// Uses sharp, which Next.js already installs (no extra dependency).
import fs from "node:fs"
import sharp from "sharp"

const SRC = "assets/icon-source/portrait.png" // 1024×1536 portrait
const NAVY = "#0b1120"
// Face (hair to chin) sits around x 320–700, y 100–650 in the source; 512px square around it.
const CROP = { left: 253, top: 118, width: 512, height: 512 }
const FULL = 0.96 // circle diameter / icon size
const MASKABLE = 0.78 // keeps the face inside the maskable 80% safe zone
const PNG = { compressionLevel: 9, palette: true, quality: 90, effort: 10 }

async function icon(size, circleRatio, png = PNG) {
  const d = Math.round(size * circleRatio)
  const face = await sharp(SRC).extract(CROP).resize(d, d, { kernel: "lanczos3" }).png().toBuffer()
  const mask = Buffer.from(`<svg width="${d}" height="${d}"><circle cx="${d / 2}" cy="${d / 2}" r="${d / 2}" fill="#fff"/></svg>`)
  const photo = await sharp(face).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer()
  const offset = Math.round((size - d) / 2)
  return sharp({ create: { width: size, height: size, channels: 4, background: NAVY } })
    .composite([{ input: photo, left: offset, top: offset }])
    .png(png)
    .toBuffer()
}

// ICO with PNG entries. Next.js needs them as plain RGBA PNGs (no palette).
function ico(entries) {
  const head = Buffer.alloc(6 + 16 * entries.length)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(entries.length, 4)
  let offset = head.length
  entries.forEach(({ size, buf }, i) => {
    const o = 6 + 16 * i
    head.writeUInt8(size, o)
    head.writeUInt8(size, o + 1)
    head.writeUInt16LE(1, o + 4)
    head.writeUInt16LE(32, o + 6)
    head.writeUInt32LE(buf.length, o + 8)
    head.writeUInt32LE(offset, o + 12)
    offset += buf.length
  })
  return Buffer.concat([head, ...entries.map((e) => e.buf)])
}

const RGBA = { compressionLevel: 9, palette: false }
const files = {
  "src/app/icon.png": await icon(192, FULL), // 192: a multiple of 48, as Google asks for favicons
  "src/app/apple-icon.png": await icon(180, 1), // iOS rounds the corners itself
  "public/icons/icon-192.png": await icon(192, FULL),
  "public/icons/icon-512.png": await icon(512, FULL),
  "public/icons/icon-maskable-512.png": await icon(512, MASKABLE),
  "src/app/favicon.ico": ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, buf: await icon(size, 1, RGBA) })))),
}
for (const [path, buf] of Object.entries(files)) {
  fs.writeFileSync(path, buf)
  console.log(`${path}  ${(buf.length / 1024).toFixed(1)} KB`)
}
