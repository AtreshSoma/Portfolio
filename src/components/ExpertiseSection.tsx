import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { stages } from '../data/architecture'
import { caseStudies, type CaseStudy } from '../data/experience'
import { RECORD, steps, type Segment } from '../data/journey'
import { operations, platform, techIndex } from '../data/toolkit'
import { SectionHeading } from './ui/SectionHeading'

/** Position on the cobalt (raw data) → gold (decisions) ramp shared with the hero. */
const tone = (along: number) => `color-mix(in oklab, var(--gold-ink) ${Math.round(along * 100)}%, var(--cobalt-ink))`
const stageOf = new Map(stages.map((s) => [s.id, s]))
const columnOf = new Map(platform.map((c) => [c.id, c]))
const total = platform.reduce((n, c) => n + c.services.length, 0) + operations.length
const fieldOf = new Map(caseStudies.map((c) => [c.stage, c]))
const TONE_CLASS = { k: 'text-cobalt-ink', s: 'text-ink', g: 'text-gold-ink underline decoration-gold/70 decoration-1 underline-offset-[3px]', c: 'text-ink-3' } as const

function Line({ segs }: { segs: Segment[] }) {
  return (
    <>
      {segs.map((s, i) => (typeof s === 'string' ? <span key={i}>{s}</span> : <span key={i} className={TONE_CLASS[s[1]]}>{s[0]}</span>))}
    </>
  )
}

/** Where the stage meets real (anonymized) work: the outcome, in a line. */
function InPractice({ c }: { c: CaseStudy }) {
  return (
    <div className="mt-3 border-l-2 border-gold/70 pl-3">
      <p className="eyebrow text-[0.6rem] text-gold-ink">In practice · {c.title}</p>
      <p className="mt-1 text-[0.86rem] leading-snug text-ink">{c.result}</p>
    </div>
  )
}

/** The last stage is not code: the number a manager reads, and an assistant that explains it. */
function Decision() {
  return (
    <div className="grid h-full gap-3 font-sans sm:grid-cols-[1fr_1.15fr]">
      <div className="line-in flex flex-col rounded-xl border border-line bg-bg-raised p-4" style={{ '--i': 0 } as CSSProperties}>
        <p className="eyebrow text-[0.6rem] text-ink-3">Revenue · West · today</p>
        <p className="display mt-2 text-[2.4rem] leading-none text-ink">$184,620</p>
        <p className="mt-1 text-[0.78rem] text-gold-ink">▲ 4.1% vs last Monday</p>
        <svg viewBox="0 0 120 32" className="mt-auto h-8 w-full" aria-hidden="true">
          <path d="M0 26 L15 24 L30 25 L45 20 L60 21 L75 15 L90 16 L105 9 L120 6" fill="none" className="stroke-gold" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
        <p className="mt-1 font-mono text-[0.62rem] text-ink-3">
          includes order <span className="text-gold-ink">{RECORD}</span> · +$1,361.41
        </p>
      </div>
      <div className="flex flex-col gap-2 text-[0.8rem] leading-snug">
        <p className="line-in self-end rounded-2xl rounded-br-md bg-ink px-3 py-2 text-bg" style={{ '--i': 2 } as CSSProperties}>
          Why is West up today?
        </p>
        <div className="line-in rounded-2xl rounded-bl-md border border-line bg-bg-raised px-3 py-2.5 text-ink-2" style={{ '--i': 4 } as CSSProperties}>
          <p className="text-ink">Revenue is up 4.1% on last Monday, led by EUR orders converted at today’s rate.</p>
          <p className="mt-2 font-mono text-[0.62rem] text-ink-3">
            measure <span className="text-cobalt-ink">Revenue</span> · filtered to your region (RLS)
            <br />
            source gold.fact_orders v412 · refreshed 06:02
          </p>
        </div>
      </div>
    </div>
  )
}

/** For a quick scan: the whole stack, grouped by job. */
function TechIndex({ className }: { className: string }) {
  return (
    <div className={`border-t border-line pt-5 ${className}`}>
      <h3 className="eyebrow text-[0.66rem] text-ink-3">Technology index</h3>
      <dl className="mt-3 space-y-2 sm:grid sm:grid-cols-2 sm:gap-x-8 sm:gap-y-3 sm:space-y-0">
        {techIndex.map((g) => (
          <div key={g.group} className="text-[0.82rem] leading-relaxed">
            <dt className="inline font-medium text-ink sm:block">{g.group}</dt>
            <span aria-hidden="true" className="text-ink-3 sm:hidden"> · </span>
            <dd className="inline text-ink-2 sm:block">{g.items.join(' · ')}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/**
 * Expertise, told as one record's journey. Order 48213 travels the seven stages of the platform;
 * the stage notes scroll while a sticky lineage console shows what the record looks like at each
 * one: the payload, the pipeline run, the bronze file, the Spark transform, the Delta MERGE, the
 * DAX measure, and finally the number on a dashboard. No pinning: the notes provide the scroll.
 */
export function ExpertiseSection() {
  const [active, setActive] = useState(0)
  const items = useRef<(HTMLLIElement | null)[]>([])

  // The step crossing a line just below the middle of the screen is the active one.
  useEffect(() => {
    const els = items.current.filter((el): el is HTMLLIElement => !!el)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step))
      },
      { rootMargin: '-58% 0px -41% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const step = steps[active]
  const col = columnOf.get(step.id)!
  const stage = stageOf.get(step.id)!
  const n = steps.length

  return (
    <section id="expertise" aria-labelledby="expertise-title" className="container-x py-14 sm:py-16">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHeading id="expertise-title" index="03" label="Expertise · Azure & Fabric" reveal="words">
          Follow one order, <em>API to answer</em>
        </SectionHeading>
        <p className="max-w-sm text-lg text-ink-2 lg:pb-2">
          Seven stages, {total} services, one record. Scroll to watch order <span className="font-mono text-[0.95em] text-gold-ink">{RECORD}</span> become a number someone can trust.
        </p>
      </div>

      <div className="relative mt-8 grid gap-x-12 lg:mt-12 lg:grid-cols-12">
        {/* The lineage console: sticky under the nav on phones, centred beside the notes on wide screens. */}
        {/* Right column on wide screens: the sticky console, then the index once the stages run out. On
            phones both become grid items (display: contents), so the console sticks across the whole list. */}
        <div className="max-lg:contents lg:order-2 lg:col-span-7 lg:flex lg:flex-col">
        <div className="max-lg:contents lg:flex-1">
        <div className="sticky top-[4.25rem] z-10 order-1 -mx-1 bg-bg px-1 pt-2 pb-4 lg:top-[max(5.5rem,calc(50svh-15.5rem))] lg:p-0">
          <figure className="overflow-hidden rounded-2xl border border-line-strong bg-bg-sunken shadow-[0_40px_80px_-40px_rgb(0_0_0/0.6)]" style={{ '--tone': tone(col.along) } as CSSProperties}>
            <div aria-hidden="true">
              <div className="flex h-9 items-center gap-3 border-b border-line px-4">
                <span className="flex gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-2.5 rounded-full bg-ink-3/40" />
                  ))}
                </span>
                <span className="font-mono text-[0.68rem] text-ink-3">
                  lineage · order <span className="text-gold-ink">{RECORD}</span>
                </span>
                <span className="ml-auto flex items-center gap-1.5 font-mono text-[0.62rem] text-ink-3">
                  <span className="pulse-dot size-1.5 rounded-full bg-gold" /> freshness monitored
                </span>
              </div>

              {/* Progress through the seven stages. */}
              <div className="relative mx-4 mt-4 mb-1 sm:mx-5">
                <div className="absolute top-[0.6875rem] right-[calc(100%/14)] left-[calc(100%/14)] h-px bg-line-strong">
                  <div
                    className="h-full origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{ background: 'linear-gradient(90deg, var(--cobalt), var(--gold))', transform: `scaleX(${active / (n - 1)})` }}
                  />
                </div>
                <ol className="relative grid grid-cols-7">
                  {platform.map((c, i) => (
                    <li key={c.id} className="flex flex-col items-center gap-1.5">
                      <span
                        className={`grid size-[1.375rem] place-items-center rounded-full border font-mono text-[0.56rem] transition-[background-color,border-color,color,scale] duration-300 ${
                          i === active ? 'scale-125 border-transparent bg-[var(--tone)] text-bg' : i < active ? 'border-transparent bg-ink-3/30 text-ink-2' : 'border-line-strong bg-bg-sunken text-ink-3'
                        }`}
                      >
                        {c.num.slice(1)}
                      </span>
                      <span className={`hidden font-mono text-[0.56rem] tracking-[0.08em] uppercase sm:block ${i === active ? 'text-ink' : 'text-ink-3'}`}>{c.stage}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex items-baseline justify-between gap-3 border-b border-line px-4 pt-3 pb-2.5 sm:px-5">
                <p className="eyebrow text-[0.64rem] text-[var(--tone)]">
                  {col.num} · {stage.label}
                </p>
                <p className="truncate font-mono text-[0.64rem] text-ink-3">{step.source}</p>
              </div>
              {/* Phones reserve the longest description's height, so the console (and the list under it) never shifts. */}
              <p key={`b-${step.id}`} className="line-in min-h-[calc(4lh+1.25rem)] border-b border-line px-4 py-2.5 text-[0.82rem] leading-snug text-ink-2 max-[359px]:min-h-[calc(5lh+1.25rem)] sm:min-h-0 sm:px-5 sm:text-[0.9rem] max-lg:[@media(max-height:700px)]:hidden">
                {step.body}
              </p>

              {/* The artifact. Fixed height, so switching stages never shifts the layout. */}
              <div key={step.id} className="h-[14rem] overflow-hidden px-3.5 py-3 font-mono text-[0.62rem] leading-[1.6] text-ink-2 max-lg:[@media(max-height:700px)]:h-[12.25rem] sm:h-[14.5rem] sm:px-5 sm:py-3.5 sm:text-[0.76rem] sm:leading-[1.75]">
                {step.lines.length ? (
                  <ol>
                    {step.lines.map((segs, i) => (
                      <li key={i} className="line-in grid grid-cols-[1.25rem_1fr] whitespace-pre-wrap sm:grid-cols-[1.6rem_1fr]" style={{ '--i': i } as CSSProperties}>
                        <span className="text-ink-3/60 select-none">{i + 1}</span>
                        <span>
                          <Line segs={segs} />
                        </span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <Decision />
                )}
              </div>

              <div className="hidden border-t border-line px-5 py-3 sm:block">
                <p className="font-mono text-[0.6rem] tracking-[0.12em] text-ink-3 uppercase">The rule</p>
                <p key={step.id} className="line-in display mt-1 text-[1.12rem] leading-snug text-ink italic">
                  {stage.practice}
                </p>
              </div>
            </div>
          </figure>
          <p className="mt-2 hidden font-mono text-[0.62rem] text-ink-3 lg:block">Illustrative example. Not employer data, systems or architecture.</p>
        </div>

        </div>
        <TechIndex className="order-3 mt-10 hidden lg:block" />
        </div>

        {/* The stage notes: the scroll that drives the console. */}
        <ol className="relative order-2 lg:order-1 lg:col-span-5" aria-label="The seven stages">
          <span aria-hidden="true" className="absolute top-6 bottom-6 left-[0.3125rem] w-px bg-line" />
          {steps.map((s, i) => {
            const c = columnOf.get(s.id)!
            const on = i === active
            return (
              <li
                key={s.id}
                ref={(el) => {
                  items.current[i] = el
                }}
                data-step={i}
                className="relative py-3 pl-8 lg:py-4"
                style={{ '--tone': tone(c.along) } as CSSProperties}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-[1.15rem] left-0 size-[0.6875rem] rounded-full border-2 transition-[background-color,border-color,scale] duration-300 lg:top-[1.4rem] ${
                    on ? 'scale-125 border-[var(--tone)] bg-[var(--tone)]' : 'border-line-strong bg-bg'
                  }`}
                />
                <h3 className={`display flex items-baseline gap-3 text-[clamp(1.45rem,2vw,1.9rem)] transition-colors duration-300 ${on ? 'text-ink' : 'text-ink-3'}`}>
                  <span className="eyebrow shrink-0 text-[0.62rem] text-[var(--tone)]">
                    {c.num} <span className="sr-only">{c.stage}: </span>
                  </span>
                  {s.title}
                </h3>
                <p className="sr-only">{s.body}</p>
                <p className="mt-1.5 font-mono text-[0.66rem] tracking-[0.04em] text-ink-3">
                  {s.focus.map((f, k) => (
                    <span key={f}>
                      {k > 0 && <span aria-hidden="true"> · </span>}
                      <span className={on ? 'text-ink-2' : ''}>{f}</span>
                    </span>
                  ))}
                </p>
                {fieldOf.has(s.id as CaseStudy['stage']) && <InPractice c={fieldOf.get(s.id as CaseStudy['stage'])!} />}
              </li>
            )
          })}
          <li className="relative pt-3 pl-8 lg:pt-4">
            <p className="eyebrow text-[0.64rem] text-ink-3">∞ · Around every stage: freshness, alerts, releases</p>
            <p className="mt-1.5 font-mono text-[0.66rem] tracking-[0.04em] text-ink-3">Monitoring · Alerting · CI/CD</p>
            <InPractice c={fieldOf.get('ops')!} />
          </li>
        </ol>
      </div>

      {/* Phones: after the stages, so the sticky console has already let go. */}
      <TechIndex className="mt-8 lg:hidden" />
    </section>
  )
}
