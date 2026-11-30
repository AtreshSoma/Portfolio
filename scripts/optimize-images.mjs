// Builds optimized, responsive media from the authentic sources in assets-src/.
// Run: npm run images   (outputs to public/media, committed so CI never needs sharp)
import sharp from 'sharp'
import { mkdir, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const SRC = path.join(root, 'assets-src')
const OUT = path.join(root, 'public', 'media')
const WIDTHS = [480, 960, 1440]

async function screenshots(group) {
  const dir = path.join(SRC, group)
  await mkdir(path.join(OUT, group), { recursive: true })
  for (const file of await readdir(dir)) {
    if (!/\.(png|jpe?g)$/i.test(file)) continue
    const name = file.replace(/\.(png|jpe?g)$/i, '')
    for (const w of WIDTHS) {
      // Crop every screenshot to 16:10 from the top so cards share one aspect ratio (no CLS).
      const base = sharp(path.join(dir, file)).resize({ width: w, height: Math.round(w / 1.6), fit: 'cover', position: 'top' })
      await base.clone().webp({ quality: 74, effort: 5 }).toFile(path.join(OUT, group, `${name}-${w}.webp`))
      await base.clone().avif({ quality: 52, effort: 5 }).toFile(path.join(OUT, group, `${name}-${w}.avif`))
    }
    console.log('✓', group, name)
  }
}

// The painted portrait sits on a cream paper background. Flood-fill from the image border and
// clear every connected pixel that is close to the paper colour. The white sticker outline
// (255,255,255) is far from the paper's blue channel (~226) so it acts as a barrier and the
// subject, doodles and yellow brush strokes are kept intact.
async function portrait(source, prefix) {
  const file = path.join(SRC, 'portrait', source)
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  const paper = [251, 241, 226]
  const isPaper = (i) =>
    Math.abs(data[i] - paper[0]) < 14 && Math.abs(data[i + 1] - paper[1]) < 16 && Math.abs(data[i + 2] - paper[2]) < 18
  const alpha = new Uint8Array(W * H).fill(255)
  const stack = []
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x)
  for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1)
  while (stack.length) {
    const p = stack.pop()
    if (alpha[p] === 0 || !isPaper(p * 3)) continue
    alpha[p] = 0
    const x = p % W
    if (x > 0) stack.push(p - 1)
    if (x < W - 1) stack.push(p + 1)
    if (p >= W) stack.push(p - W)
    if (p < W * (H - 1)) stack.push(p + W)
  }
  const rgba = Buffer.alloc(W * H * 4)
  for (let p = 0; p < W * H; p++) {
    rgba[p * 4] = data[p * 3]
    rgba[p * 4 + 1] = data[p * 3 + 1]
    rgba[p * 4 + 2] = data[p * 3 + 2]
    rgba[p * 4 + 3] = alpha[p]
  }
  // Soften the mask edge by one pixel so the cutout is not aliased.
  const mask = await sharp(Buffer.from(alpha), { raw: { width: W, height: H, channels: 1 } }).blur(0.8).extractChannel(0).raw().toBuffer()
  for (let p = 0; p < W * H; p++) rgba[p * 4 + 3] = mask[p]
  await mkdir(path.join(OUT, 'portrait'), { recursive: true })
  const cut = sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
  for (const w of [480, 640, 800]) {
    const r = cut.clone().resize(w, w)
    await r.clone().webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(path.join(OUT, 'portrait', `${prefix}-${w}.webp`))
    await r.clone().avif({ quality: 60, effort: 5 }).toFile(path.join(OUT, 'portrait', `${prefix}-${w}.avif`))
  }
  console.log('✓ portrait cutout', prefix)
}

// Two approved expressions of the same painting: the resting smile and the wink-and-point.
await portrait('atresh-portrait.png', 'atresh')
await portrait('atresh-wink.png', 'atresh-wink')
if (!process.argv.includes('--portraits-only')) for (const g of ['jobagent', 'quanta', 'playmagic']) await screenshots(g)
