// Visual QA: captures every section at a given viewport and theme.
// Usage: node scripts/shoot.mjs <outDir> [width] [height] [theme] [url]
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const [out = 'shots', w = '1440', h = '900', theme = 'dark', url = 'http://localhost:4173/'] = process.argv.slice(2)
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, colorScheme: theme === 'light' ? 'light' : 'dark', deviceScaleFactor: 1 })
const page = await ctx.newPage()
const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(3500)
await page.screenshot({ path: `${out}/00-hero.png` })
for (const id of ['about', 'experience', 'expertise', 'architecture', 'projects', 'contact']) {
  await page.evaluate((i) => document.getElementById(i)?.scrollIntoView({ behavior: 'instant', block: 'start' }), id)
  await page.waitForTimeout(1300)
  await page.screenshot({ path: `${out}/${id}.png` })
}
// Marquee + a mid-stack projects frame.
await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 0.7, behavior: 'instant' }))
await page.waitForTimeout(1200)
await page.screenshot({ path: `${out}/01-marquee.png` })
const p = await page.evaluate(() => document.getElementById('projects').offsetTop)
for (const k of [1.3, 2.4, 3.5]) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), p + +h * k)
  await page.waitForTimeout(1200)
  await page.screenshot({ path: `${out}/projects-${k}.png` })
}
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no console errors')
await browser.close()
