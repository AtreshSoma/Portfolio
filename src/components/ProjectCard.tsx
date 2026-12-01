import { ArrowUpRight, Lock } from 'lucide-react'
import { useId, useState } from 'react'
import type { Project } from '../data/projects'
import { GitHubIcon } from './ui/BrandIcons'
import { Shot } from './ui/Img'

export function ProjectCard({ project }: { project: Project }) {
  const [view, setView] = useState(0)
  const [detail, setDetail] = useState<'overview' | 'engineering'>('overview')
  const id = useId()

  const current = project.media[view]

  return (
    <article aria-labelledby={`${id}-title`} className="grid h-full gap-5 rounded-[1.75rem] border border-line bg-bg-raised p-4 sm:p-6 md:grid-cols-12 md:gap-6 lg:gap-10 lg:p-8">
      <div className="flex min-h-0 flex-col md:col-span-6">
        <p className="eyebrow flex items-center gap-3 text-ink-3">
          <span className="text-gold-ink tabular-nums">{project.number}</span>
          <span aria-hidden="true" className="h-px w-6 bg-line-strong" />
          {project.category}
        </p>

        <h3 id={`${id}-title`} translate="no" className="display mt-3 text-[clamp(2.5rem,4.4vw,4rem)] text-ink">
          {project.name}
        </h3>
        <p className="mt-2 text-[1.05rem] leading-snug text-ink">{project.tagline}</p>

        {/* The differentiators, as verifiable facts. */}
        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4">
          {project.facts.map((f) => (
            <div key={f.label} className="flex flex-col bg-bg px-3 py-2.5">
              <dt className="order-2 mt-1 text-[0.72rem] leading-tight text-ink-2">{f.label}</dt>
              <dd className="display order-1 text-[1.9rem] leading-none text-gold-ink tabular-nums">{f.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 inline-flex self-start rounded-full border border-line bg-bg p-0.5" role="group" aria-label={`${project.name} details`}>
          {(['overview', 'engineering'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setDetail(tab)}
              aria-pressed={detail === tab}
              className={`min-h-8 rounded-full px-3.5 text-xs font-medium capitalize transition-[background-color,color] duration-200 active:scale-[0.97] ${
                detail === tab ? 'bg-ink text-bg' : 'text-ink-2 hover:text-ink'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {detail === 'overview' ? (
          <div key="overview" className="panel-in mt-4">
            <p className="text-[0.93rem] leading-relaxed text-ink-2">{project.overview}</p>
          </div>
        ) : (
          <div key="engineering" className="panel-in mt-4 space-y-3.5">
            <div>
              <p className="eyebrow text-[0.64rem] text-cobalt-ink">Problem</p>
              <p className="mt-1 text-[0.9rem] leading-relaxed text-ink-2">{project.problem}</p>
            </div>
            <div>
              <p className="eyebrow text-[0.64rem] text-gold-ink">How it is built</p>
              <ol className="mt-1.5 space-y-1.5">
                {project.approach.map((step, idx) => (
                  <li key={step} className="flex gap-2.5 text-[0.87rem] leading-snug text-ink">
                    <span className="font-mono text-[0.68rem] text-ink-3 tabular-nums">0{idx + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <ul className="flex flex-wrap gap-1.5" aria-label="Technology stack">
              {project.stack.map((s) => (
                <li key={s} className="rounded-md border border-line bg-bg px-2 py-0.5 font-mono text-[0.69rem] text-ink-2">
                  {s}
                </li>
              ))}
            </ul>
            <ul className="space-y-1.5 border-t border-line pt-3" aria-label="Proof points">
              {project.results.map((r) => (
                <li key={r} className="flex gap-2.5 text-[0.84rem] leading-snug text-ink-2">
                  <span aria-hidden="true" className="mt-1.5 size-1 shrink-0 rounded-full bg-gold" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-center gap-3">
            {project.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`group inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-medium transition-[background-color,border-color,color,translate,scale] duration-200 hover:-translate-y-px active:scale-[0.97] ${
                  l.kind === 'live' ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)] hover:bg-gold hover:text-[#0e0d0c]' : 'border border-line-strong text-ink hover:border-ink'
                }`}
              >
                {l.kind === 'code' && <GitHubIcon className="size-4" />}
                {l.label}
                {l.kind === 'live' && <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ))}
            {project.availability && (
              <span className="inline-flex items-center gap-2 text-xs text-ink-3 sm:text-sm">
                <Lock className="size-3.5 shrink-0" aria-hidden="true" /> {project.availability}
              </span>
            )}
          </div>
          {project.disclaimer && <p className="mt-3 text-xs leading-relaxed text-ink-3">{project.disclaimer}</p>}
        </div>
      </div>

      {/* One product, one frame: the real interface, switchable by view name. */}
      <div className="flex min-h-0 flex-col justify-center md:col-span-6">
        <div className="group/frame overflow-hidden rounded-xl border border-line-strong bg-bg-sunken shadow-[0_32px_64px_-32px_rgb(0_0_0/0.55)]">
          {/* Browser chrome: the view switcher lives in the title bar, like tabs. */}
          <div className="flex h-10 items-center gap-3 border-b border-line pr-1.5 pl-4">
            <span aria-hidden="true" className="flex shrink-0 gap-1.5">
              <span className="size-2.5 rounded-full bg-ink-3/40" />
              <span className="size-2.5 rounded-full bg-ink-3/40" />
              <span className="size-2.5 rounded-full bg-ink-3/40" />
            </span>
            <div className="ml-auto flex gap-0.5" role="group" aria-label={`${project.name} views`}>
              {project.media.map((m, i) => (
                <button
                  key={m.src}
                  type="button"
                  onClick={() => setView(i)}
                  aria-pressed={view === i}
                  className={`min-h-8 rounded-md px-2.5 font-mono text-[0.68rem] transition-[background-color,color] duration-200 active:scale-[0.97] sm:px-3 ${
                    view === i ? 'bg-ink/10 text-ink' : 'text-ink-3 hover:text-ink'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden">
            <div data-parallax className="absolute inset-x-0 -inset-y-[5%]">
              <div key={current.src} className="panel-in h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover/frame:scale-[1.02]">
                <Shot src={current.src} alt={current.alt} sizes="(max-width: 1024px) 92vw, 54vw" className="h-full w-full object-cover object-top" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
