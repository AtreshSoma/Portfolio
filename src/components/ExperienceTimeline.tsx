import { impact, roles, type Impact } from '../data/experience'
import { SectionHeading } from './ui/SectionHeading'

/** Small line drawings that draw themselves once when the impact row enters (CSS, class-driven). */
function Glyph({ id }: { id: Impact['id'] }) {
  const common = 'h-14 w-full'
  if (id === 'performance')
    return (
      <svg viewBox="0 0 120 64" className={common} aria-hidden="true">
        <path pathLength={1} d="M14 58 A46 46 0 0 1 106 58" fill="none" className="draw stroke-ink-3/50" strokeWidth="6" strokeLinecap="round" />
        <path pathLength={1} d="M14 58 A46 46 0 0 1 106 58" fill="none" className="draw draw-late stroke-gold" strokeWidth="6" strokeLinecap="round" />
        <g className="needle" style={{ transformOrigin: '60px 58px' }}>
          <line x1="60" y1="58" x2="60" y2="22" className="stroke-ink" strokeWidth="3" strokeLinecap="round" />
        </g>
        <circle cx="60" cy="58" r="5" className="fill-ink" />
      </svg>
    )
  if (id === 'fabric')
    return (
      <svg viewBox="0 0 120 64" className={common} aria-hidden="true">
        {[10, 28, 46].map((y, i) => (
          <g key={y}>
            <rect x="6" y={y} width="26" height="10" rx="3" className="fill-cobalt/25 stroke-cobalt" strokeWidth="1.2" />
            <path pathLength={1} d={`M34 ${y + 5} C 60 ${y + 5}, 62 32, 84 32`} fill="none" className={`draw stroke-cobalt ${['', 'draw-mid', 'draw-late'][i]}`} strokeWidth="1.6" />
          </g>
        ))}
        <rect x="84" y="18" width="30" height="28" rx="7" className="merge fill-gold/25 stroke-gold" strokeWidth="1.6" />
      </svg>
    )
  if (id === 'security')
    return (
      <svg viewBox="0 0 120 64" className={common} aria-hidden="true">
        <path pathLength={1} d="M60 4 L88 14 V32 C88 46 76 56 60 61 C44 56 32 46 32 32 V14 Z" fill="none" className="draw stroke-cobalt" strokeWidth="2" strokeLinejoin="round" />
        <path pathLength={1} d="M48 33 L57 42 L74 24" fill="none" className="draw draw-late stroke-gold" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  return (
    <svg viewBox="0 0 120 64" className={common} aria-hidden="true">
      <path pathLength={1} d="M4 40 H34 L42 22 L52 54 L60 14 L68 46 L76 40 H116" fill="none" className="draw stroke-cobalt" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="116" cy="40" r="4" className="pulse fill-gold" />
    </svg>
  )
}

export function ExperienceTimeline() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="container-x py-16 sm:py-24">
      <SectionHeading id="experience-title" index="02" label="Career" reveal="clip">
        Experience <em>&amp; impact</em>
      </SectionHeading>

      <ol className="mt-12 border-t border-line" aria-label="Roles, most recent first">
        {roles.map((role) => (
          <li key={role.id} data-wipe className="grid gap-5 border-b border-line py-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-3">
              <p className="eyebrow flex items-center gap-2.5 text-ink-3">
                <span aria-hidden="true" className={`size-1.5 rounded-full ${role.status === 'Current' ? 'bg-gold' : 'bg-ink-3'}`} />
                <span className={role.status === 'Current' ? 'text-gold-ink' : ''}>{role.status}</span>
              </p>
              <p className="mt-2.5 text-lg font-medium text-ink">{role.organization}</p>
              {role.client && <p className="mt-0.5 text-sm text-ink-2">{role.client}</p>}
            </div>
            <div className="lg:col-span-9">
              <h3 className="display text-[clamp(1.9rem,3.3vw,3rem)] text-ink">{role.title}</h3>
              <p className="mt-3 max-w-3xl text-[0.98rem] leading-relaxed text-ink-2">{role.summary}</p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label={`Focus at ${role.organization}`}>
                {role.focus.map((f) => (
                  <li key={f} className="inline-flex items-center gap-2 rounded-full border border-line bg-bg-raised px-3 py-1 text-[0.82rem] text-ink-2">
                    <span aria-hidden="true" className="size-1 rounded-full bg-cobalt" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-14">
        <p className="eyebrow text-ink-3">What changed because of the work</p>
        <ul data-impact className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {impact.map((it) => (
            <li key={it.id} className="group flex flex-col rounded-[1.25rem] border border-line bg-bg-raised p-6 transition-[translate,border-color] duration-300 [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:border-line-strong">
              <Glyph id={it.id} />
              <h3 className="mt-5 text-lg font-medium text-ink">{it.label}</h3>
              <p className="mt-2 text-[0.92rem] leading-relaxed text-ink-2">{it.detail}</p>
              <p className="mt-auto pt-4 font-mono text-[0.7rem] text-ink-3">{it.tech}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
