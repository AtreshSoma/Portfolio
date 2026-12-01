import { ArrowDownRight, BarChart3, Cloud, Code2, Sparkles, Workflow, type LucideIcon } from 'lucide-react'
import { stages } from '../data/architecture'
import { expertise } from '../data/expertise'
import { SectionHeading } from './ui/SectionHeading'

const icons: Record<string, LucideIcon> = {
  'data-engineering': Workflow,
  'cloud-architecture': Cloud,
  'bi-analytics': BarChart3,
  'ai-automation': Sparkles,
  'product-engineering': Code2,
}

const stageName = new Map(stages.map((s) => [s.id, s.short]))

/**
 * Five disciplines at a glance: every card visible, nothing behind a click. The inverse panel
 * rises into place as it enters (data-rise), then the cards settle in (data-cards).
 */
export function ExpertiseSection() {
  return (
    <section id="expertise" aria-labelledby="expertise-title" className="px-2 sm:px-4">
      <div data-rise className="origin-bottom rounded-[1.75rem] bg-bg-inverse py-16 text-ink-inverse sm:rounded-[2.5rem] sm:py-22">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading id="expertise-title" index="03" label="Capabilities" inverse reveal="words">
              Five disciplines, <em>one system</em>
            </SectionHeading>
            <p className="max-w-sm text-lg text-ink-inverse-2 lg:pb-2">From the first ingested record to the semantic model, dashboard, and AI assistant — each discipline owns a layer of the platform.</p>
          </div>

          <ul data-cards className="mt-11 grid gap-3 md:grid-cols-6">
            {expertise.map((e, i) => {
              const Icon = icons[e.id] ?? Workflow
              return (
                <li
                  key={e.id}
                  className={`group flex flex-col rounded-[1.25rem] border border-ink-inverse/12 p-6 transition-[background-color,border-color] duration-300 hover:border-ink-inverse/25 hover:bg-ink-inverse/[0.04] sm:p-7 ${
                    i < 3 ? 'md:col-span-2' : 'md:col-span-3'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="grid size-10 place-items-center rounded-full border border-ink-inverse/20 transition-colors duration-300 group-hover:border-ink-inverse/50">
                      <Icon className="size-4.5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[0.68rem] tracking-[0.08em] text-ink-inverse-2 uppercase tabular-nums">
                      {e.number} · {e.stages.map((s) => stageName.get(s) ?? s).join(' → ')}
                    </span>
                  </div>
                  <h3 className="display mt-6 text-[clamp(1.75rem,2.3vw,2.3rem)] text-ink-inverse">{e.title}</h3>
                  <p className="mt-2.5 text-[0.95rem] leading-relaxed text-ink-inverse-2">{e.summary}</p>
                  <ul className="mt-auto flex flex-wrap gap-1.5 pt-5" aria-label={`${e.title} technologies`}>
                    {e.tech.map((t) => (
                      <li key={t} className="rounded-md border border-ink-inverse/12 bg-ink-inverse/[0.05] px-2 py-0.5 font-mono text-[0.69rem] text-ink-inverse-2">
                        {t}
                      </li>
                    ))}
                  </ul>
                </li>
              )
            })}
          </ul>
          <a href="#platform" className="group mt-8 inline-flex min-h-11 items-center gap-1.5 text-sm text-ink-inverse underline decoration-ink-inverse/30 underline-offset-4 transition-colors hover:decoration-ink-inverse">
            See every service on the platform
            <ArrowDownRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
