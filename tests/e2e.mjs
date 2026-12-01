// End-to-end checks against the production build. Start `npm run preview` first, then:
//   npm run e2e            (or: BASE_URL=https://… npm run e2e)
// Covers hydration, navigation, keyboard access, theming, reduced motion, layout overflow,
// WCAG 2.x A/AA rules via axe-core, and every external link.
import { chromium } from 'playwright'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const BASE = process.env.BASE_URL ?? 'http://localhost:4173/'
const axeSource = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')
const browser = await chromium.launch()
let failures = 0
const results = []

async function check(name, fn) {
  try {
    await fn()
    results.push(`  ✓ ${name}`)
  } catch (e) {
    failures++
    results.push(`  ✗ ${name}\n      ${String(e.message ?? e).split('\n').join('\n      ')}`)
  }
}
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg)
}

async function open({ width = 1440, height = 900, scheme = 'dark', reducedMotion = 'no-preference' } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, reducedMotion })
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(BASE, { waitUntil: 'networkidle' })
  return { ctx, page, errors }
}

async function axe(page, label) {
  await page.addScriptTag({ content: axeSource })
  // Settle every scroll-triggered entrance so axe sees final colours, not mid-fade frames.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 60))
    }
    window.scrollTo(0, 0)
    await new Promise((r) => setTimeout(r, 1200))
  })
  const res = await page.evaluate(async () =>
    window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } }),
  )
  const serious = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
  assert(!serious.length, `${label}: ${serious.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0].target.join(' ')}`).join('; ')}`)
  return res.violations.length
}

// ---------- Desktop, dark ----------
{
  const { ctx, page, errors } = await open()

  await check('prerendered HTML contains the hero before JavaScript', async () => {
    const html = await (await fetch(BASE)).text()
    assert(html.includes('Atresh.') && html.includes('Data &amp; AI Engineering Leader'), 'hero text missing from served HTML')
    // Approved public wording, checked in what is actually served (prerendered copy plus metadata).
    const banned = html.match(/ex-microsoft|former(ly)? (at )?microsoft|microsoft (employee|engineer)|\bat microsoft\b|2\.5 ?(h|hours)|18 ?min/i)
    assert(!banned, `served HTML contains "${banned?.[0]}"`)
    // The engaging firm is checked by hash (SHA-256, lowercased), so its name never appears in this repository.
    const words = new Set(html.toLowerCase().match(/[a-z]+/g))
    assert(![...words].some((w) => createHash('sha256').update(w).digest('hex') === 'f55a85b2f2eb0790b99de47ae3e845fb3132aa8a892354ef4acb332a9473eeb9'), 'served HTML names the engaging firm')
    assert(html.includes('Microsoft Finance') && html.includes('Client Engagement'), 'Microsoft Finance client engagement missing from served HTML')
  })

  await check('hydrates with zero console errors', async () => {
    await page.waitForTimeout(1500)
    assert(!errors.length, errors.join('\n'))
  })

  await check('every nav link targets an existing section', async () => {
    const hrefs = await page.$$eval('nav[aria-label="Primary"] a[href^="#"]', (as) => as.map((a) => a.getAttribute('href')))
    assert(hrefs.length >= 6, `expected ≥6 anchor links, got ${hrefs.length}`)
    for (const h of hrefs) assert(await page.$(h === '#top' ? '#top' : h), `missing target ${h}`)
  })

  await check('nav marks the active section while scrolling', async () => {
    await page.evaluate(() => document.getElementById('experience').scrollIntoView({ behavior: 'instant' }))
    await page.waitForTimeout(500)
    const current = await page.$eval('nav[aria-label="Primary"] [aria-current="location"]', (a) => a.textContent)
    assert(current === 'Experience', `active was ${current}`)
  })

  await check('all in-page anchors resolve', async () => {
    const missing = await page.$$eval('a[href^="#"]', (as) => as.map((a) => a.getAttribute('href')).filter((h) => h !== '#' && !document.querySelector(h)))
    assert(!missing.length, `unresolved: ${missing.join(', ')}`)
  })

  await check('external links open safely in a new tab', async () => {
    const bad = await page.$$eval('a[href^="http"]', (as) => as.filter((a) => a.target !== '_blank' || !/noopener/.test(a.rel)).map((a) => a.href))
    assert(!bad.length, bad.join(', '))
  })

  await check('first Tab focuses the skip link', async () => {
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.keyboard.press('Tab')
    const text = await page.evaluate(() => document.activeElement?.textContent)
    assert(text?.includes('Skip to content'), `focused: ${text}`)
  })

  await check('expertise journey: scrolling through the stages drives the lineage console', async () => {
    const stepTop = (i) => page.locator(`#expertise [data-step="${i}"]`).evaluate((el) => el.getBoundingClientRect().top + scrollY)
    const goTo = async (i) => {
      const y = await stepTop(i)
      await page.evaluate((y) => scrollTo({ top: y - innerHeight * 0.5, behavior: 'instant' }), y)
      await page.waitForTimeout(500)
    }
    await goTo(3)
    assert((await page.textContent('#expertise figure')).includes('dropDuplicates'), 'console did not show the Spark transform at stage 04')
    await goTo(4)
    assert((await page.textContent('#expertise figure')).includes('MERGE INTO'), 'console did not show the Delta MERGE at stage 05')
    await goTo(6)
    assert((await page.textContent('#expertise figure')).includes('Why is West up today?'), 'console did not reach the decision at stage 07')
    const notes = await page.locator('#expertise [data-step]').count()
    assert(notes === 7, `expected 7 stage notes, got ${notes}`)
    assert((await page.textContent('#expertise')).includes('In practice'), 'case studies missing from the journey')
  })

  await check('finale: flight, US arrival, the drive from golden hour to night, then the prints develop', async () => {
    const advance = (p) =>
      page.locator('#interests').evaluate((el, p) => {
        // Mirrors the finale's trigger: held on tall screens (wide: from 65% of the viewport), else from 80%.
        const held = matchMedia('(min-height: 700px)').matches
        const wide = matchMedia('(min-width: 1024px)').matches
        const top = el.getBoundingClientRect().top + scrollY
        const start = top - innerHeight * (held ? (wide ? 0.65 : 0.25) : 0.8)
        const end = top + el.offsetHeight - innerHeight
        scrollTo({ top: start + (end - start) * p, behavior: 'instant' })
      }, p)
    const opacity = (sel) => page.locator(sel).evaluate((e) => Number(getComputedStyle(e).opacity))
    await page.locator('#interests').scrollIntoViewIfNeeded()
    await page.waitForSelector('#interests [data-j="globe"]', { state: 'attached', timeout: 6000 })
    await advance(0.21)
    await page.waitForFunction(() => Number(document.querySelector('[data-j="route"]').getAttribute('stroke-dashoffset')) < 0.01, null, { timeout: 6000 })
    await advance(0.3)
    await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('[data-j="us"]')).opacity) > 0.9)
    await advance(0.55)
    await page.waitForFunction(() => document.querySelector('[data-r="phase"]').textContent === 'Golden hour')
    assert((await opacity('[data-j="vf"]')) > 0.9, 'viewfinder hidden during the drive')
    assert((await opacity('[data-j="keepers"]')) < 0.1, 'prints visible before the memories beat')
    await advance(0.84)
    await page.waitForFunction(() => document.querySelector('[data-r="phase"]').textContent === 'Night')
    await page.waitForFunction(() => document.querySelector('[data-r="count"]').textContent === '4/4', null, { timeout: 6000 })
    await advance(1)
    await page.waitForFunction(() => [...document.querySelectorAll('[data-dev]')].every((e) => Number(getComputedStyle(e).opacity) < 0.02))
    assert((await opacity('[data-j="keepers"]')) > 0.98, 'prints hidden at the end')
    assert((await page.textContent('#interests')).includes('not my photographs'), 'illustrations are not labelled')
  })

  await check('theme toggle switches and persists', async () => {
    await page.click('button[aria-label="Toggle light and dark theme"]')
    assert((await page.evaluate(() => document.documentElement.dataset.theme)) === 'light', 'theme not light')
    await page.reload({ waitUntil: 'networkidle' })
    assert((await page.evaluate(() => document.documentElement.dataset.theme)) === 'light', 'theme not persisted')
    await page.evaluate(() => localStorage.removeItem('theme'))
  })

  await check('portrait boots WebGL only on first interaction', async () => {
    // Fresh context: a reload would restore scroll position, and scrolling counts as interaction.
    const fresh = await open()
    await fresh.page.waitForTimeout(2500)
    const live = () => document.querySelector('#top canvas')?.classList.contains('opacity-100')
    assert(!(await fresh.page.evaluate(live)), 'engine started before interaction')
    await fresh.page.mouse.move(400, 300)
    await fresh.page.waitForFunction(live, null, { timeout: 8000 })
    assert(!fresh.errors.length, fresh.errors.join('\n'))
    await fresh.ctx.close()
  })

  await check('axe: no serious/critical violations (dark)', async () => {
    await page.reload({ waitUntil: 'networkidle' })
    await axe(page, 'dark')
  })
  await ctx.close()
}

// ---------- Light theme ----------
{
  const { ctx, page } = await open({ scheme: 'light' })
  await check('follows the OS light preference on first visit', async () => {
    assert((await page.evaluate(() => document.documentElement.dataset.theme)) === 'light', 'not light')
  })
  await check('axe: no serious/critical violations (light)', async () => axe(page, 'light'))
  await ctx.close()
}

// ---------- Reduced motion ----------
{
  const { ctx, page, errors } = await open({ reducedMotion: 'reduce' })
  await check('reduced motion keeps the static portrait and never loads WebGL', async () => {
    await page.mouse.move(300, 300)
    await page.waitForTimeout(1500)
    assert(!(await page.$('#top canvas')), 'canvas rendered under reduced motion')
    assert(await page.$eval('#top img', (i) => getComputedStyle(i).opacity === '1'), 'static image hidden')
    const h = await page.$eval('#top', (el) => el.offsetHeight / innerHeight)
    assert(h < 1.5, `hero should be one screen under reduced motion, is ${h.toFixed(2)} screens`)
    assert(!errors.length, errors.join('\n'))
  })
  await ctx.close()
}

// ---------- Responsive ----------
for (const [w, h] of [[360, 740], [390, 844], [768, 1024], [1024, 768], [1440, 900], [2560, 1440]]) {
  const { ctx, page, errors } = await open({ width: w, height: h })
  await check(`no horizontal overflow at ${w}×${h}`, async () => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    assert(overflow <= 0, `overflows by ${overflow}px`)
    assert(!errors.length, errors.join('\n'))
  })
  if (w === 1024 || w === 1440) {
    await check(`project cards contain their text and controls at ${w}px`, async () => {
      const overflows = await page.locator('[data-stack-card] article').evaluateAll(cards =>
        cards.filter(card => card.scrollHeight > card.clientHeight + 2).map(card => card.querySelector('h3').textContent))
      assert(!overflows.length, `content extends beyond ${overflows.join(', ')}`)
    })
  }
  if (w < 768) {
    await check(`mobile menu opens, traps scroll and closes on Escape at ${w}px`, async () => {
      await page.click('button[aria-controls="mobile-menu"]')
      await page.waitForSelector('#mobile-menu')
      assert((await page.evaluate(() => document.body.style.overflow)) === 'hidden', 'body scroll not locked')
      await page.keyboard.press('Escape')
      await page.waitForSelector('#mobile-menu', { state: 'detached' })
    })
  }
  if (w === 390) {
    await check('mobile navigation contains keyboard focus and releases scroll on resize', async () => {
      await page.getByRole('button', { name: 'Open menu' }).click()
      await page.locator('#mobile-menu a').last().focus()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Tab')
      assert(await page.evaluate(() => !!document.activeElement.closest('#mobile-menu')), 'focus escaped the menu')
      await page.setViewportSize({ width: 1024, height: 768 })
      await page.waitForSelector('#mobile-menu', { state: 'detached' })
      assert(await page.evaluate(() => !document.body.style.overflow), 'page is still locked')
    })
  }
  await ctx.close()
}

// Touch focus precedes click on a phone. A first tap must reveal the tile and a second tap must close it.
{
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true })
  const page = await ctx.newPage()
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await check('short phone layouts separate the portrait and introduction', async () => {
    const portrait = await page.locator('[data-hero-portrait]').boundingBox()
    const heading = await page.locator('[data-hero-copy]').first().boundingBox()
    assert(portrait.y + portrait.height <= heading.y, 'portrait overlaps the hero introduction')
  })
  await check('the lineage console stays readable under the nav on a narrow phone', async () => {
    await page.locator('#expertise [data-step="3"]').scrollIntoViewIfNeeded()
    await page.waitForTimeout(400)
    const box = await page.locator('#expertise figure').boundingBox()
    assert(box.y >= 60 && box.height < 568 * 0.75, `console box ${JSON.stringify(box)}`)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    assert(overflow <= 0, `overflows by ${overflow}px`)
  })
  await ctx.close()
}

// ---------- External links ----------
{
  const { ctx, page } = await open()
  const urls = [...new Set(await page.$$eval('a[href^="http"]', (as) => as.map((a) => a.href)))]
  for (const url of urls) {
    await check(`link responds: ${url}`, async () => {
      const res = await fetch(url, { method: 'GET', redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 portfolio-link-check' } })
      // LinkedIn answers automated clients with 999; it still proves the URL is live and routed.
      const ok = res.ok || (url.includes('linkedin.com') && res.status === 999)
      assert(ok, `HTTP ${res.status}`)
    })
  }
  await ctx.close()
}

await browser.close()
console.log(results.join('\n'))
console.log(failures ? `\n${failures} check(s) failed` : `\nAll ${results.length} checks passed`)
process.exit(failures ? 1 : 0)
