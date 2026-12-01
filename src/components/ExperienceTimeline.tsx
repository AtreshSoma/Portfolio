import { roles } from '../data/experience'
import { SectionHeading } from './ui/SectionHeading'

/**
 * Two roles side by side on wide screens, the current one first. The engineering outcomes live
 * beside the stage of the platform they belong to, in the Expertise journey.
 */
export function ExperienceTimeline() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="container-x py-12 sm:py-16">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHeading id="experience-title" index="02" label="Career" reveal="clip">
          Two enterprises, <em>one craft</em>
        </SectionHeading>
        <p className="max-w-sm text-lg text-ink-2 lg:pb-2">Azure data platforms for Microsoft Finance through a client engagement, then enterprise BI engineering leadership at Otsuka. The outcomes appear beside each stage of the platform below.</p>
      </div>

      <ol data-reveal className="mt-10 grid gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line lg:grid-cols-2" aria-label="Roles, most recent first">
        {roles.map((role) => {
          const current = role.status === 'Current'
          return (
            <li key={role.id} className="flex flex-col bg-bg p-6 sm:p-8">
              <p className="eyebrow flex items-center gap-2.5 text-ink-3">
                <span aria-hidden="true" className={`size-1.5 rounded-full ${current ? 'bg-gold' : 'bg-cobalt'}`} />
                <span className={current ? 'text-gold-ink' : 'text-cobalt-ink'}>{role.status}</span>
                <span aria-hidden="true" className="h-px w-5 bg-line-strong" />
                <span>
                  {role.organization}
                  {role.engagement && <span className="text-ink-2"> · {role.engagement}</span>}
                </span>
              </p>
              <h3 className="display mt-4 text-[clamp(2rem,3vw,2.75rem)] text-ink">{role.title}</h3>
              <p className="mt-2 text-ink-2">{role.summary}</p>
              <ul className="mt-5 space-y-2.5 border-t border-line pt-5">
                {role.highlights.map((h) => (
                  <li key={h} className="flex gap-3 text-[0.95rem] leading-snug text-ink">
                    <span aria-hidden="true" className={`mt-[0.45rem] h-px w-3 shrink-0 ${current ? 'bg-gold' : 'bg-cobalt'}`} />
                    {h}
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
