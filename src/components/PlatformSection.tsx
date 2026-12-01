import { useState, type CSSProperties } from 'react'
import { stages } from '../data/architecture'
import { operations, platform, type Service } from '../data/toolkit'
import { SectionHeading } from './ui/SectionHeading'

/** The stage's position on the cobalt (raw data) → gold (decisions) ramp shared with the hero. */
// Uses the -ink variants so small labels and selected borders pass AA in both themes.
const tone = (along: number) => `color-mix(in oklab, var(--gold-ink) ${Math.round(along * 100)}%, var(--cobalt-ink))`

const total = platform.reduce((n, c) => n + c.services.length, 0) + operations.length
const stageById = new Map(stages.map((s) => [s.id, s]))

const serviceMeta = new Map<string, { service: Service; stageLabel: string; practice: string; along: number }>([
  ...platform.flatMap((c) => {
    const st = stageById.get(c.id)
    return c.services.map((s) => [
      s.symbol,
      {
        service: s,
        stageLabel: `${c.num} ${st?.label ?? c.stage}`,
        practice: st?.practice ?? '',
        along: c.along,
      },
    ] as const)
  }),
  ...operations.map((s) => [
    s.symbol,
    {
      service: s,
      stageLabel: '∞ Automate & Ship',
      practice: 'CI/CD, event-driven glue, and operational alerting keep every stage observable and repeatable.',
      along: 0.5,
    },
  ] as const),
])

export function PlatformSection() {
  // One tile at a time reveals how the service is used (hover, focus or tap).
  const [active, setActive] = useState<string | null>(null)
  const selected = active ? serviceMeta.get(active) : null

  const tile = (s: Service, along: number, col: number, row: number) => {
    const on = active === s.symbol
    return (
      <li key={s.symbol} data-tile data-col={col} data-row={row}>
        <button
          type="button"
          aria-expanded={on}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(s.symbol)}
          onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
          onFocus={(e) => {
            if (e.currentTarget.matches(':focus-visible')) setActive(s.symbol)
          }}
          onBlur={() => setActive(null)}
          // A mouse already opened the tile on hover, so its click keeps it open; touch and keyboard toggle.
          onClick={(e) => setActive((e.nativeEvent as PointerEvent).pointerType === 'mouse' || !on ? s.symbol : null)}
          style={{ '--tone': tone(along) } as CSSProperties}
          className={`group relative grid h-full min-h-[7.25rem] w-full rounded-xl border p-3.5 text-left transition-[translate,scale,border-color,background-color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 ${
            on ? 'border-[var(--tone)] bg-bg-raised' : 'border-line bg-bg hover:border-line-strong'
          }`}
        >
          <span aria-hidden="true" className="absolute top-3 right-3 size-1.5 rounded-full bg-[var(--tone)] transition-transform duration-200 group-hover:scale-125" />
          <span aria-hidden={on} className={`col-start-1 row-start-1 flex flex-col transition-[opacity,translate] duration-250 ${on ? '-translate-y-2 opacity-0' : 'opacity-100'}`}>
            <span translate="no" className="display text-[1.95rem] leading-none text-ink">
              {s.symbol}
            </span>
            <span className="mt-auto pt-3 text-[0.8rem] leading-tight font-medium text-ink-2">{s.name}</span>
          </span>
          <span aria-hidden={!on} className={`col-start-1 row-start-1 flex flex-col transition-[opacity,translate] duration-250 ${on ? 'opacity-100' : 'pointer-events-none translate-y-2 opacity-0'}`}>
            <span className="eyebrow text-[0.6rem]" style={{ color: 'var(--tone)' }}>
              {s.name}
            </span>
            <span id={`service-${s.symbol}`} className="mt-1.5 text-[0.74rem] leading-snug text-ink-2">
              {s.use}
            </span>
          </span>
        </button>
      </li>
    )
  }

  return (
    <section id="platform" aria-labelledby="platform-title" className="container-x py-16 sm:py-24">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHeading id="platform-title" index="04" label="Azure & Fabric">
          The platform, <em>service by service</em>
        </SectionHeading>
        <p className="max-w-sm text-lg text-ink-2 lg:pb-2">
          {total} services across ingestion, lakehouse, semantic modeling, and automation. Hover or select any tile to inspect how I apply it.
        </p>
      </div>

      {/* Stage columns. On phones each stage becomes a row. */}
      <div data-tiles className="mt-10">
        <div aria-hidden="true" className="relative mb-5 hidden h-px lg:block" style={{ background: 'linear-gradient(90deg, var(--cobalt), var(--gold))' }}>
          <span data-flow-pulse className="absolute -top-[3px] left-0 size-[7px] rounded-full bg-gold opacity-0 shadow-[0_0_12px_var(--gold)]" />
        </div>

        {/* Live architectural principle strip: surfaces the stage's engineering rule when a service is inspected. */}
        <div
          aria-live="polite"
          className="mb-6 flex min-h-14 flex-col justify-center gap-1 rounded-xl border border-line bg-bg-raised/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
        >
          {selected ? (
            <>
              <div className="flex items-center gap-2.5">
                <span className="eyebrow text-[0.66rem]" style={{ color: tone(selected.along) }}>
                  {selected.stageLabel}
                </span>
                <span aria-hidden="true" className="text-ink-3">·</span>
                <span className="text-sm font-medium text-ink">{selected.service.name}</span>
              </div>
              <p className="text-sm text-ink-2 sm:text-right">{selected.practice}</p>
            </>
          ) : (
            <>
              <span className="eyebrow text-[0.66rem] text-ink-3">Architectural principle</span>
              <p className="text-sm text-ink-2">Inspect any tile to view the service’s role and the engineering standard governing its stage.</p>
            </>
          )}
        </div>

        <div className="grid gap-x-3 gap-y-6 lg:grid-cols-7">
          {platform.map((c, col) => (
            <div key={c.id}>
              <h3 className="eyebrow mb-2.5 flex items-center gap-1.5 text-[0.72rem]">
                <span style={{ color: tone(c.along) }} className="tabular-nums">{c.num}</span>
                <span> </span>
                <span className="text-ink">{c.stage}</span>
              </h3>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-1">{c.services.map((s, row) => tile(s, c.along, col, row))}</ul>
            </div>
          ))}
        </div>

        <div className="mt-8 border-t border-line pt-6">
          <h3 className="eyebrow mb-2.5 text-[0.72rem] text-ink">
            <span className="text-ink-3">∞</span> Automate &amp; ship
          </h3>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">{operations.map((s, i) => tile(s, 0.5, i + 1, 9))}</ul>
        </div>
      </div>
    </section>
  )
}
