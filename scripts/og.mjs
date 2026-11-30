// Renders public/og.jpg (1200×630) and public/apple-touch-icon.png (180×180) with the site's
// own font and portrait. Run: npm run og
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const b64 = async (p) => (await readFile(path.join(root, p))).toString('base64')
const font = await b64('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2')
const fontItalic = await b64('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2')
const font4 = await b64('node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2')
const portrait = await b64('public/media/portrait/atresh-800.webp')

const css = `
@font-face{font-family:D;src:url(data:font/woff2;base64,${font}) format('woff2');font-style:normal}
@font-face{font-family:D;src:url(data:font/woff2;base64,${fontItalic}) format('woff2');font-style:italic}
@font-face{font-family:S;src:url(data:font/woff2;base64,${font4}) format('woff2');font-weight:100 900}
*{margin:0;box-sizing:border-box}body{background:#0e0d0c;font-family:S;color:#f2ede4}
em{font-style:italic;color:#e9b44c}`

const og = `<!doctype html><style>${css}
.wrap{width:1200px;height:630px;position:relative;overflow:hidden;padding:76px}
h1{font-family:D;font-weight:400;font-size:150px;line-height:.9;letter-spacing:-.025em}
p{font-size:30px;margin-top:30px;max-width:560px;color:#b9b1a5;font-weight:450}
.m{font:500 17px ui-monospace,Menlo,monospace;letter-spacing:.12em;color:#b9b1a5;text-transform:uppercase;display:flex;gap:12px;align-items:center}
.dot{width:10px;height:10px;border-radius:50%;background:#e9b44c}
img{position:absolute;right:-30px;bottom:-40px;width:560px;-webkit-mask-image:linear-gradient(to bottom,#000 76%,transparent 99%)}
</style><div class="wrap"><img src="data:image/webp;base64,${portrait}">
<div class="m"><span class="dot"></span>Data &amp; AI Engineering Leader</div>
<h1 style="margin-top:56px">Hi, I’m<br><em>Atresh.</em></h1>
<p>Cloud data platforms, analytics &amp; AI</p></div>`

const icon = `<!doctype html><style>${css}
.i{width:180px;height:180px;background:#0e0d0c;display:grid;place-items:center;position:relative}
.i span{font-family:D;font-style:italic;font-size:150px;line-height:1;color:#f2ede4;margin-top:-10px}.d{position:absolute;width:20px;height:20px;border-radius:50%;background:#e9b44c;right:40px;bottom:44px}
</style><div class="i"><span>A</span><div class="d"></div></div>`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(og, { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: path.join(root, 'public/og.jpg'), type: 'jpeg', quality: 86 })
await page.setViewportSize({ width: 180, height: 180 })
await page.setContent(icon, { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: path.join(root, 'public/apple-touch-icon.png') })
await browser.close()
console.log('✓ og.jpg, apple-touch-icon.png')
