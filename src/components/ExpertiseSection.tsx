import { BarChart3, Cloud, Code2, Sparkles, Workflow, type LucideIcon } from 'lucide-react'
import { expertise } from '../data/expertise'
import { SectionHeading } from './ui/SectionHeading'

const icons: Record<string, LucideIcon> = {
  'data-engineering': Workflow,
  'cloud-architecture': Cloud,
  'bi-analytics': BarChart3,
  'ai-automation': Sparkles,
  'product-engineering': Code2,
}

/**
 * Five disciplines at a glance: every card visible, nothing behind a click. The inverse panel
 * rises into place as it enters (data-rise), then the cards settle in (data-cards).
 */
export function ExpertiseSection() {
  return (
    <section id="expertise" aria-labelledby="expertise-title" className="px-2 sm:px-4">
      <div data-rise className="origin-bottom rounded-[1.75rem] bg-bg-inverse py-24 text-ink-inverse sm:rounded-[2.5rem] sm:py-32">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading id="expertise-title" index="03" label="Capabilities" inverse reveal="words">
              Five disciplines, <em>one system</em>
            </SectionHeading>
            <p className="max-w-sm text-lg text-ink-inverse-2 lg:pb-3">From the first ingested record to the dashboard and the assistant, each one owns a part of the platform.</p>
          </div>

          <ul data-cards className="mt-16 grid gap-3 md:grid-cols-6">
            {expertise.map((e, i) => {
              const Icon = icons[e.id] ?? Workflow
              return (
                <li
                  key={e.id}
                  className={`group flex flex-col rounded-[1.25rem] border border-ink-inverse/12 p-7 transition-[background-color,border-color] duration-300 hover:border-ink-inverse/25 hover:bg-ink-inverse/[0.04] ${
                    i < 3 ? 'md:col-span-2' : 'md:col-span-3'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="grid size-11 place-items-center rounded-full border border-ink-inverse/20 transition-colors duration-300 group-hover:border-ink-inverse/50">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-ink-inverse-2">{e.number}</span>
                  </div>
                  <h3 className="display mt-8 text-[clamp(1.8rem,2.4vw,2.4rem)] text-ink-inverse">{e.title}</h3>
                  <p className="mt-3 leading-relaxed text-ink-inverse-2">{e.summary}</p>
                  <p className="mt-auto pt-6 font-mono text-[0.72rem] leading-relaxed text-ink-inverse-2">{e.tech.slice(0, 4).join(' · ')}</p>
                </li>
              )
            })}
          </ul>
          <a href="#platform" className="mt-10 inline-flex min-h-11 items-center text-sm text-ink-inverse underline decoration-ink-inverse/30 underline-offset-4 transition-colors hover:decoration-ink-inverse">
            See every service on the platform
          </a>
        </div>
      </div>
    </section>
  )
}
