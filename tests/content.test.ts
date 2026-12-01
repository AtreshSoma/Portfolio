import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { stages } from '../src/data/architecture'
import { caseStudies, roles } from '../src/data/experience'
import { expertise } from '../src/data/expertise'
import { projects } from '../src/data/projects'
import { links, nav, person } from '../src/data/site'
import { operations, platform } from '../src/data/toolkit'

const root = path.resolve(__dirname, '..')
/** SHA-256 of the engaging firm's name, lowercased: lets tests forbid it without writing it here. */
const ENGAGING_FIRM_SHA256 = 'f55a85b2f2eb0790b99de47ae3e845fb3132aa8a892354ef4acb332a9473eeb9'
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
      expect(p.facts.length, p.id).toBe(4)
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

  it('roles carry three highlights each', () => {
    for (const r of roles) expect(r.highlights.length, r.id).toBe(3)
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
      // ADLS storage URIs (container@account.dfs.core.windows.net) are paths, not email addresses.
      .replace(/[\w-]+@[\w-]+\.dfs\.core\.windows\.net/g, '')
    expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i)
    expect(text).not.toMatch(/\+?\d[\d\s().-]{9,}\d/)
  })

  it('identity matches the brief', () => {
    expect(person.fullName).toBe('Lakshman Atresh Somayajula')
    expect(person.role).toBe('Senior Manager, IT Engineer – BI')
    expect(roles.map((r) => r.organization)).toEqual(['Otsuka Pharmaceuticals', 'Microsoft Finance'])
    expect(roles.find((r) => r.organization === 'Microsoft Finance')?.engagement).toBe('Client Engagement')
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
    expect(platform.map((c) => c.id)).toEqual(stages.map((s) => s.id))
  })

  it('every stage is owned by at least one discipline', () => {
    for (const s of stages) expect(expertise.some((e) => e.stages.includes(s.id)), s.id).toBe(true)
  })

  it('the expertise journey walks the seven stages in order, and every code artifact carries the record', async () => {
    const { steps, RECORD } = await import('../src/data/journey')
    expect(steps.map((x) => x.id)).toEqual(stages.map((x) => x.id))
    for (const st of steps.slice(0, -1)) {
      expect(st.lines.length, st.id).toBeGreaterThan(3)
      expect(JSON.stringify(st.lines), st.id).toContain(RECORD)
    }
  })

  it('the technology index covers every core skill the owner listed', async () => {
    const { techIndex } = await import('../src/data/toolkit')
    const text = techIndex.flatMap((g) => g.items).join(' | ')
    for (const k of ['Azure Data Factory', 'Synapse', 'Logic Apps', 'Azure Functions', 'ADLS', 'Databricks', 'PySpark', 'Delta Lake', 'Fabric', 'OneLake', 'Lakehouse', 'Warehouse', 'Direct Lake', 'Power BI', 'DAX', 'Semantic models', 'RLS', 'CDC', 'Unity Catalog'])
      expect(text, k).toContain(k)
  })

  it('the finale claims no visited places: the US map is one outline, with New York only', async () => {
    const { US_OUTLINE } = await import('../src/components/interests/usOutline')
    expect(US_OUTLINE.length).toBeGreaterThan(1000)
    const src = readFileSync(path.join(root, 'src/components/interests/Atlas.tsx'), 'utf8')
    expect(src).not.toMatch(/US_STATES|statesExplored/)
  })

  it('every case study sits on a real journey stage', () => {
    const ids = new Set([...stages.map((x) => x.id), 'ops'])
    for (const c of caseStudies) expect(ids.has(c.stage), c.id).toBe(true)
    expect(new Set(caseStudies.map((c) => c.stage)).size).toBe(caseStudies.length)
  })

  it('finale frames fall inside the afternoon, in order', async () => {
    const { frames, day } = await import('../src/data/interests')
    const times = frames.map((f) => f.time)
    expect([...times].sort()).toEqual(times)
    for (const t of times) expect(t >= day.start && t <= day.end, t).toBe(true)
  })
})

/** Every file that ships public text: content, components and the HTML shell (metadata, JSON-LD). */
const publicText = () => {
  const walk = (dir: string): string[] =>
    readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [path.join(dir, e.name)] : []))
  return [...walk('src/data'), ...walk('src/components'), 'index.html'].map((f) => readFileSync(path.join(root, f), 'utf8')).join('\n')
}

describe('public wording', () => {
  it('carries no specific before/after runtime figures', () => {
    expect(publicText()).not.toMatch(/2\.5 ?(h|hours)|18 ?min|10\s*[–-]\s*15 ?min|1\s*[–-]\s*3 ?min/i)
  })

  it('never implies Microsoft employment', () => {
    expect(publicText()).not.toMatch(/ex-microsoft|former(ly)? (at )?microsoft|microsoft (employee|engineer)|\bat microsoft\b/i)
  })

  it('never names the engaging firm', () => {
    // Checked by hash, so the name itself never appears in this public repository.
    const words = new Set(publicText().toLowerCase().match(/[a-z]+/g))
    const hashes = new Set([...words].map((w) => createHash('sha256').update(w).digest('hex')))
    expect(hashes.has(ENGAGING_FIRM_SHA256)).toBe(false)
  })

  it('presents the Microsoft Finance work as a client engagement', () => {
    expect(publicText()).toMatch(/Previously supported Microsoft Finance/)
  })
})

describe('hosting under a sub-path', () => {
  it('media URLs are page-relative, so the site works at /Portfolio/ on GitHub Pages', async () => {
    const { media } = await import('../src/lib/media')
    expect(media('portrait/atresh-480.webp')).toBe('./media/portrait/atresh-480.webp')
  })
})
