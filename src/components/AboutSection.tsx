import { about, hero, person } from '../data/site'
import { SectionHeading } from './ui/SectionHeading'

const facts: [string, string][] = [
  ['Role', person.role],
  ['Organization', person.organization],
  ['Previously', 'Microsoft — Finance, Mercury Data Management'],
  ['Experience', `${person.years} years`],
  ['Focus', hero.credentials.slice(1).join(' · ')],
]

export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="container-x py-28 sm:py-40">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <SectionHeading id="about-title" index="01" label="About">
            About <em>me</em>
          </SectionHeading>
        </div>
        <div className="lg:col-span-8">
          <p data-scrub-words className="display text-[clamp(1.85rem,3.3vw,3.1rem)] leading-[1.12] tracking-[-0.015em] text-ink">
            {about.lead}
          </p>
        </div>
      </div>

      {/* What I bring: three ideas a reader can keep after ten seconds. */}
      <ol data-reveal className="mt-20 grid gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line md:grid-cols-3">
        {about.pillars.map((p, i) => (
          <li key={p.title} className="flex flex-col bg-bg p-7 sm:p-9">
            <span className={`font-mono text-[0.7rem] ${i === 1 ? 'text-gold-ink' : 'text-cobalt-ink'}`}>{String(i + 1).padStart(2, '0')}</span>
            <h3 className="display mt-6 text-[clamp(1.9rem,2.6vw,2.5rem)] text-ink">{p.title}</h3>
            <p className="mt-3 leading-relaxed text-ink-2">{p.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-10">
        <dl className="grid gap-x-10 sm:grid-cols-2 lg:col-span-12 xl:grid-cols-3">
          {facts.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-line py-3.5">
              <dt className="eyebrow pt-0.5 text-[0.66rem] text-ink-3">{k}</dt>
              <dd className="text-[0.95rem] text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
