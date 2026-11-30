import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { stages } from '../src/data/architecture'
import { roles } from '../src/data/experience'
import { expertise } from '../src/data/expertise'
import { caseStudies, projects } from '../src/data/projects'
import { links, nav, person } from '../src/data/site'
import { operations, platform } from '../src/data/toolkit'

const root = path.resolve(__dirname, '..')
const mediaFile = (p: string) => path.join(root, 'public', 'media', p)
const SHOT_WIDTHS = [480, 960, 1440]

describe('media', () => {
  const all = projects.filter((p) => p.visible).flatMap((p) => p.media)

  it.each(all.map((m) => [m.src]))('%s exists at every width and format', (src) => {
    for (const w of SHOT_WIDTHS) for (const ext of ['webp', 'avif']) expect(existsSync(mediaFile(`${src}-${w}.${ext}`)), `${src}-${w}.${ext}`).toBe(true)
  })

  it('every image has meaningful alt text and a view label for the switcher', () => {
    for (const m of all) {
      expect(m.alt.trim().length, m.src).toBeGreaterThan(8)
      expect(m.label?.trim(), m.src).toBeTruthy()
    }
  })

  it('both portrait expressions exist at every size', () => {
    for (const name of ['atresh', 'atresh-wink'])
      for (const w of [480, 640, 800]) for (const ext of ['webp', 'avif']) expect(existsSync(mediaFile(`portrait/${name}-${w}.${ext}`)), `${name}-${w}.${ext}`).toBe(true)
  })
})

describe('projects', () => {
  it('visible projects are complete case studies', () => {
    for (const p of projects.filter((x) => x.visible)) {
      expect(p.overview, p.id).not.toBe('')
      expect(p.problem, p.id).not.toBe('')
      expect(p.approach.length, p.id).toBeGreaterThan(0)
      expect(p.results.length, p.id).toBeGreaterThan(0)
      expect(p.media.length, p.id).toBeGreaterThan(0)
      // Either a public link or an explicit availability note, never silence.
      expect(p.links.length > 0 || !!p.availability, p.id).toBe(true)
    }
  })

  it('unverified projects stay hidden', () => {
    const astra = projects.find((p) => p.id === 'astralens')
    expect(astra?.visible).toBe(false)
  })

  it('financial project carries its disclaimer', () => {
    expect(projects.find((p) => p.id === 'quanta')?.disclaimer).toMatch(/not financial advice/i)
  })

  it('case studies have problem, approach and result', () => {
    for (const c of caseStudies) for (const k of ['problem', 'approach', 'result'] as const) expect(c[k].length, `${c.id}.${k}`).toBeGreaterThan(10)
  })
})

describe('links and privacy', () => {
  it('profile links are https', () => {
    expect(links.github).toMatch(/^https:\/\/github\.com\//)
    expect(links.linkedin).toMatch(/^https:\/\/www\.linkedin\.com\/in\//)
    for (const p of projects) for (const l of p.links) expect(l.href).toMatch(/^https:\/\//)
  })

  it('no email address or phone number is hardcoded in content or components', () => {
    const files = [...readdirSync(path.join(root, 'src', 'data')).map((f) => path.join('src', 'data', f)), 'index.html']
    const text = files.map((f) => readFileSync(path.join(root, f), 'utf8')).join('\n')
    expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i)
    expect(text).not.toMatch(/\+?\d[\d\s().-]{9,}\d/)
  })

  it('identity matches the brief', () => {
    expect(person.fullName).toBe('Lakshman Atresh Somayajula')
    expect(person.role).toBe('Senior Manager, IT Engineer – BI')
    expect(roles.map((r) => r.organization)).toEqual(['Otsuka Pharmaceuticals', 'Microsoft'])
  })
})

describe('referential integrity', () => {
  it('every nav target is rendered by a component', () => {
    const src = readdirSync(path.join(root, 'src', 'components'))
      .filter((f) => f.endsWith('.tsx'))
      .map((f) => readFileSync(path.join(root, 'src', 'components', f), 'utf8'))
      .join('\n')
    for (const id of nav.flatMap((n) => [n.id, ...(n.also ?? [])])) expect(src, id).toContain(`id="${id}"`)
  })

  it('expertise only references real architecture stages', () => {
    const ids = new Set(stages.map((s) => s.id))
    for (const e of expertise) for (const s of e.stages) expect(ids.has(s), `${e.id} → ${s}`).toBe(true)
  })
})

describe('platform and interests', () => {
  it('every service has a unique symbol and a real explanation', () => {
    const all = [...platform.flatMap((c) => c.services), ...operations]
    const symbols = all.map((s) => s.symbol)
    expect(new Set(symbols).size).toBe(symbols.length)
    for (const s of all) expect(s.use.length, s.name).toBeGreaterThan(30)
  })

  it('platform stages match the hero architecture', () => {
    expect(platform.map((c) => c.stage)).toEqual(stages.map((s) => s.short))
  })
})

describe('overview wording', () => {
  it('the public copy carries no specific before/after timings', () => {
    const files = readdirSync(path.join(root, 'src', 'data')).map((f) => readFileSync(path.join(root, 'src', 'data', f), 'utf8'))
    const text = files.join('\n')
    expect(text).not.toMatch(/2\.5 ?h|18 ?min|10[–-]15 min|1[–-]3 min/)
  })
})

describe('hosting under a sub-path', () => {
  it('media URLs are page-relative, so the site works at /Portfolio/ on GitHub Pages', async () => {
    const { media } = await import('../src/lib/media')
    expect(media('portrait/atresh-480.webp')).toBe('./media/portrait/atresh-480.webp')
  })
})
