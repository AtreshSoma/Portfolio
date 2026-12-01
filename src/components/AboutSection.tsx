import { about, person } from '../data/site'
import { SectionHeading } from './ui/SectionHeading'

const facts: [string, string][] = [
  ['Current Role', `${person.role} · ${person.organization}`],
  ['Previously', 'Senior Data Engineer · Microsoft (Finance — Mercury Data Management)'],
  ['Experience', `${person.years} years across data platforms, BI & software engineering`],
  ['Cloud & BI', 'Azure · Microsoft Fabric · ADF · Synapse · ADLS Gen2 · Databricks · Power BI'],
  ['Languages', 'Python · PySpark · SQL · DAX · Delta Lake · TypeScript'],
  ['Core Focus', 'Enterprise Lakehouses · Semantic Models · Dynamic RLS · AI Workflows'],
]

export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="container-x py-16 sm:py-24">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <SectionHeading id="about-title" index="01" label="About">
            About <em>me</em>
          </SectionHeading>
        </div>
        <div className="lg:col-span-8">
          <p data-scrub-words className="display text-[clamp(1.75rem,3vw,2.85rem)] leading-[1.15] tracking-[-0.015em] text-ink">
            {about.lead}
          </p>
        </div>
      </div>

      {/* What I bring: three ideas a reader can keep after ten seconds. */}
      <ol data-reveal className="mt-12 grid gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line md:grid-cols-3">
        {about.pillars.map((p, i) => (
          <li key={p.title} className="flex flex-col bg-bg p-6 sm:p-8">
            <span className={`font-mono text-[0.7rem] tabular-nums ${i === 1 ? 'text-gold-ink' : 'text-cobalt-ink'}`}>{String(i + 1).padStart(2, '0')}</span>
            <h3 className="display mt-4 text-[clamp(1.75rem,2.4vw,2.3rem)] text-ink">{p.title}</h3>
            <p className="mt-2.5 leading-relaxed text-ink-2">{p.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-10">
        <dl className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {facts.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1 border-b border-line py-3.5">
              <dt className="eyebrow text-[0.65rem] text-ink-3">{k}</dt>
              <dd className="text-[0.94rem] leading-snug text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
