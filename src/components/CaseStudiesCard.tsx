import { caseStudies, type CaseStudy } from '../data/projects'

/** Abstract diagrams. Deliberately generic: no employer screens, names or architecture. */
function Diagram({ kind }: { kind: CaseStudy['diagram'] }) {
  const common = 'h-12 w-full'
  if (kind === 'perf')
    return (
      <svg viewBox="0 0 200 64" className={common} aria-hidden="true">
        <rect x="0" y="14" width="200" height="10" rx="5" className="fill-ink-3/40" />
        <rect x="0" y="40" width="24" height="10" rx="5" className="fill-gold" />
      </svg>
    )
  if (kind === 'fabric')
    return (
      <svg viewBox="0 0 200 64" className={common} aria-hidden="true">
        {[8, 28, 48].map((y) => (
          <g key={y}>
            <rect x="0" y={y} width="44" height="10" rx="3" className="fill-none stroke-ink-3" />
            <path d={`M46 ${y + 5} C 90 ${y + 5}, 100 32, 140 32`} className="fill-none stroke-ink-3" strokeDasharray="3 3" />
          </g>
        ))}
        <rect x="140" y="18" width="60" height="28" rx="8" className="fill-cobalt/15 stroke-cobalt" />
        <text x="152" y="36" className="fill-ink font-mono text-[9px]">Fabric</text>
      </svg>
    )
  if (kind === 'freshness')
    return (
      <svg viewBox="0 0 200 64" className={common} aria-hidden="true">
        <line x1="0" x2="200" y1="18" y2="18" className="stroke-gold" strokeDasharray="4 4" />
        <text x="152" y="12" className="fill-ink-3 font-mono text-[9px]">SLA</text>
        <path d="M0 50 L30 46 L55 52 L80 44 L105 48 L130 26 L140 14 L150 48 L175 45 L200 47" className="fill-none stroke-ink-2" strokeWidth="1.5" />
        <circle cx="140" cy="14" r="4" className="fill-gold" />
      </svg>
    )
  return (
    <svg viewBox="0 0 200 64" className={common} aria-hidden="true">
      <rect x="0" y="20" width="44" height="24" rx="6" className="fill-none stroke-ink-2" />
      <text x="8" y="36" className="fill-ink-2 font-mono text-[9px]">model</text>
      {[6, 26, 46].map((y, i) => (
        <g key={y}>
          <path d={`M44 32 C 70 32, 70 ${y + 6}, 96 ${y + 6}`} className="fill-none stroke-ink-3" />
          {[0, 1, 2, 3, 4].map((c) => (
            <rect key={c} x={100 + c * 20} y={y} width="16" height="12" rx="2" className={c === i + 1 ? 'fill-cobalt' : 'fill-ink-3/25'} />
          ))}
        </g>
      ))}
    </svg>
  )
}

export function CaseStudiesCard() {
  return (
    <article aria-labelledby="case-studies-title" className="flex h-full flex-col rounded-[1.75rem] border border-line bg-bg-raised p-5 sm:p-7 lg:p-9">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="eyebrow flex items-center gap-3 text-ink-3">
            <span className="text-gold-ink tabular-nums">04</span>
            <span aria-hidden="true" className="h-px w-6 bg-line-strong" />
            Enterprise engineering
          </p>
          <h3 id="case-studies-title" className="display mt-4 text-[clamp(2.4rem,4.4vw,4rem)] text-ink">
            Enterprise <em>case studies</em>
          </h3>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-ink-3">
          Anonymized enterprise work. Diagrams are illustrative; no proprietary screens, data or internal architecture are shown.
        </p>
      </div>
      <ul className="mt-6 grid flex-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {caseStudies.map((c) => (
          <li key={c.id} className="flex flex-col bg-bg-raised p-5">
            <Diagram kind={c.diagram} />
            <h4 className="mt-4 text-[1.02rem] leading-snug font-medium text-ink">{c.title}</h4>
            <dl className="mt-3 space-y-2.5 text-[0.84rem] leading-relaxed">
              <div>
                <dt className="eyebrow text-[0.6rem] text-ink-3">Challenge</dt>
                <dd className="mt-0.5 text-ink-2">{c.problem}</dd>
              </div>
              <div>
                <dt className="eyebrow text-[0.6rem] text-cobalt-ink">Approach</dt>
                <dd className="mt-0.5 text-ink-2">{c.approach}</dd>
              </div>
              <div>
                <dt className="eyebrow text-[0.6rem] text-gold-ink">Outcome</dt>
                <dd className="mt-0.5 text-ink">{c.result}</dd>
              </div>
            </dl>
            <ul className="mt-auto flex flex-wrap gap-1.5 pt-4" aria-label="Technology">
              {c.stack.map((s) => (
                <li key={s} className="rounded-md border border-line bg-bg px-2 py-0.5 font-mono text-[0.68rem] text-ink-2">
                  {s}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </article>
  )
}
