import { about, hero } from '../data/site'
import { SectionHeading } from './ui/SectionHeading'

export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="container-x py-12 sm:py-16">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <SectionHeading id="about-title" index="01" label="About">
            About <em>me</em>
          </SectionHeading>
        </div>
        <div className="lg:col-span-8">
          <p data-scrub-words className="display text-[clamp(1.7rem,2.9vw,2.75rem)] leading-[1.15] tracking-[-0.015em] text-ink">
            {about.lead}
          </p>
        </div>
      </div>

      {/* The hero carries these on wide screens; phones see them here instead. */}
      <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:hidden">
        {hero.proof.map((p) => (
          <div key={p.label} className="flex flex-col bg-bg px-4 py-3">
            <dt className="order-2 mt-1.5 text-[0.8rem] leading-snug text-ink-2">{p.label}</dt>
            <dd className="display order-1 text-[1.75rem] leading-none text-ink">{p.value}</dd>
          </div>
        ))}
      </dl>

    </section>
  )
}
