import { ArrowUpRight, Lock } from 'lucide-react'
import { useId, useState } from 'react'
import type { Project } from '../data/projects'
import { GitHubIcon } from './ui/BrandIcons'
import { Shot } from './ui/Img'

export function ProjectCard({ project }: { project: Project }) {
  const [view, setView] = useState(0)
  const id = useId()

  const current = project.media[view]

  return (
    <article aria-labelledby={`${id}-title`} className="grid h-full gap-8 rounded-[1.75rem] border border-line bg-bg-raised p-5 sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-11">
      <div className="flex min-h-0 flex-col lg:col-span-5">
        <p className="eyebrow flex items-center gap-3 text-ink-3">
          <span className="text-gold-ink">{project.number}</span>
          <span aria-hidden="true" className="h-px w-6 bg-line-strong" />
          {project.category}
        </p>
        <h3 id={`${id}-title`} translate="no" className="display mt-5 text-[clamp(3rem,5.6vw,5.25rem)] text-ink">
          {project.name}
        </h3>
        <p className="mt-3 text-lg leading-snug text-ink">{project.tagline}</p>

        <p className="mt-5 leading-relaxed text-ink-2">{project.overview}</p>
        <ul data-reveal className="mt-6 space-y-2.5" aria-label="Highlights">
          {project.results.slice(0, 3).map((r) => (
            <li key={r} className="flex gap-3 text-[0.95rem] text-ink">
              <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" />
              {r}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-8">
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5" aria-label="Technology stack">
            {project.stack.map((s) => (
              <li key={s} className="font-mono text-[0.72rem] text-ink-3">
                {s}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {project.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`group inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-medium transition-[background-color,border-color,color,translate] duration-300 hover:-translate-y-px ${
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
              <span className="inline-flex items-center gap-2 text-sm text-ink-3">
                <Lock className="size-4" aria-hidden="true" /> {project.availability}
              </span>
            )}
          </div>
          {project.disclaimer && <p className="mt-4 text-xs leading-relaxed text-ink-3">{project.disclaimer}</p>}
        </div>
      </div>

      {/* One product, one frame: the real interface, switchable by view name. */}
      <div className="flex min-h-0 flex-col justify-center gap-4 lg:col-span-7">
        <div className="group/frame overflow-hidden rounded-xl border border-line-strong bg-bg-sunken shadow-[0_40px_80px_-40px_rgb(0_0_0/0.55)]">
          <div className="flex h-9 items-center gap-3 border-b border-line px-4" aria-hidden="true">
            <span className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-ink-3/40" />
              <span className="size-2.5 rounded-full bg-ink-3/40" />
              <span className="size-2.5 rounded-full bg-ink-3/40" />
            </span>
            <span className="mx-auto font-mono text-[0.68rem] text-ink-3">
              {project.name} — {current.label}
            </span>
            <span className="w-[42px]" />
          </div>
          <div className="relative aspect-[16/10] overflow-hidden">
            <div data-parallax className="absolute inset-x-0 -inset-y-[5%]">
              <div key={current.src} className="panel-in h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/frame:scale-[1.025]">
                <Shot src={current.src} alt={current.alt} sizes="(max-width: 1024px) 92vw, 54vw" className="h-full w-full object-cover object-top" />
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={`${project.name} views`}>
          {project.media.map((m, i) => (
            <button
              key={m.src}
              type="button"
              onClick={() => setView(i)}
              aria-pressed={view === i}
              className={`min-h-11 rounded-full px-4 text-sm transition-[background-color,color,border-color] duration-200 ${
                view === i ? 'bg-ink text-bg' : 'border border-line text-ink-2 hover:border-line-strong hover:text-ink'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </article>
  )
}
