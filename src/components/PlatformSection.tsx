import { useState, type CSSProperties } from 'react'
import { operations, platform, type Service } from '../data/toolkit'
import { SectionHeading } from './ui/SectionHeading'

/** The stage's position on the cobalt (raw data) → gold (decisions) ramp shared with the hero. */
// Uses the -ink variants so small labels and selected borders pass AA in both themes.
const tone = (along: number) => `color-mix(in oklab, var(--gold-ink) ${Math.round(along * 100)}%, var(--cobalt-ink))`

const total = platform.reduce((n, c) => n + c.services.length, 0) + operations.length

export function PlatformSection() {
  // One tile at a time reveals how the service is used (hover, focus or tap).
  const [active, setActive] = useState<string | null>(null)

  const tile = (s: Service, along: number, col: number, row: number) => {
    const on = active === s.symbol
    return (
      <li key={s.symbol} data-tile data-col={col} data-row={row}>
        <button
          type="button"
          aria-expanded={on}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(s.symbol)}
          onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
          onFocus={() => setActive(s.symbol)}
          onBlur={() => setActive(null)}
          // A mouse already opened the tile on hover, so its click keeps it open; touch and keyboard toggle.
          onClick={(e) => setActive((e.nativeEvent as PointerEvent).pointerType === 'mouse' || !on ? s.symbol : null)}
          style={{ '--tone': tone(along) } as CSSProperties}
          className={`group relative flex aspect-[5/4] w-full flex-col overflow-hidden rounded-xl border p-3.5 text-left transition-[translate,border-color,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 ${
            on ? 'border-[var(--tone)] bg-bg-raised' : 'border-line bg-bg hover:border-line-strong'
          }`}
        >
          <span aria-hidden="true" className="absolute top-3.5 right-3.5 size-1.5 rounded-full bg-[var(--tone)]" />
          <span className={`flex h-full flex-col transition-[opacity,translate] duration-300 ${on ? '-translate-y-2 opacity-0' : 'opacity-100'}`}>
            <span translate="no" className="display text-[2.1rem] leading-none text-ink">
              {s.symbol}
            </span>
            <span className="mt-auto pt-4 text-[0.8rem] leading-tight font-medium text-ink-2">{s.name}</span>
          </span>
          <span className={`absolute inset-0 flex flex-col p-3.5 transition-[opacity,translate] duration-300 ${on ? 'opacity-100' : 'pointer-events-none translate-y-2 opacity-0'}`}>
            <span className="eyebrow text-[0.6rem]" style={{ color: 'var(--tone)' }}>
              {s.name}
            </span>
            <span className="mt-1.5 text-[0.74rem] leading-snug text-ink-2">{s.use}</span>
          </span>
        </button>
      </li>
    )
  }

  return (
    <section id="platform" aria-labelledby="platform-title" className="container-x py-28 sm:py-40">
      <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <SectionHeading id="platform-title" index="04" label="Azure & Fabric">
          The platform, <em>service by service</em>
        </SectionHeading>
        <p className="max-w-sm text-lg text-ink-2 lg:pb-3">
          {total} services across the same seven stages as the top of the page. Hover or tap a tile to see how I use it.
        </p>
      </div>

      {/* Stage columns. On phones each stage becomes a row. */}
      <div data-tiles className="mt-16">
        <div aria-hidden="true" className="relative mb-6 hidden h-px lg:block" style={{ background: 'linear-gradient(90deg, var(--cobalt), var(--gold))' }}>
          <span data-flow-pulse className="absolute -top-[3px] left-0 size-[7px] rounded-full bg-gold opacity-0 shadow-[0_0_12px_var(--gold)]" />
        </div>
        <div className="grid gap-x-3 gap-y-8 lg:grid-cols-7">
          {platform.map((c, col) => (
            <div key={c.id}>
              <h3 className="eyebrow mb-3 flex items-center gap-2 text-[0.66rem]">
                <span style={{ color: tone(c.along) }}>{c.num}</span>
                <span className="text-ink">{c.stage}</span>
              </h3>
              <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-1">{c.services.map((s, row) => tile(s, c.along, col, row))}</ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-line pt-8">
          <h3 className="eyebrow mb-3 text-[0.66rem] text-ink">
            <span className="text-ink-3">∞</span> Automate &amp; ship
          </h3>
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 lg:w-[calc(5/7*100%)]">{operations.map((s, i) => tile(s, 0.5, i + 1, 9))}</ul>
        </div>
      </div>
    </section>
  )
}
