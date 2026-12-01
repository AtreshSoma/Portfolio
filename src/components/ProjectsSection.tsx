import { Fragment, type ReactNode } from 'react'
import { projects } from '../data/projects'
import { ProjectCard } from './ProjectCard'
import { SectionHeading } from './ui/SectionHeading'

/**
 * Sticky-stacking cards. On large screens each card pins below the nav; MotionDirector scales
 * the covered card back and raises a veil in the page colour as the next card slides over it
 * (cards stay opaque, so nothing shows through). On small screens they simply stack, because a
 * card taller than the viewport cannot be pinned without hiding content.
 */
export function ProjectsSection() {
  const cards: ReactNode[] = projects.filter((p) => p.visible).map((p) => <ProjectCard key={p.id} project={p} />)

  return (
    <section id="projects" aria-labelledby="projects-title" className="container-x pt-14 pb-8 sm:pt-20">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHeading id="projects-title" index="04" label="Selected work" reveal="clip">
          Products I <em>build</em>
        </SectionHeading>
        <p className="max-w-sm text-lg text-ink-2 lg:pb-2">Three products I designed and engineered end to end: an AI job-search agent, an equity research workstation and a camera-controlled game hub. Each is honest about what it does, and what it will not do.</p>
      </div>
      <div data-project-stack className="mt-8">
        {cards.map((card, i) => (
          <Fragment key={i}>
            {/* Non-sticky marker at the card's natural position: the scroll trigger for the card above. */}
            <div data-stack-marker aria-hidden="true" />
            <div data-card-slot className="mb-5" style={{ top: `calc(5rem + ${i * 12}px)` }}>
              <div data-stack-card className="relative origin-top">
                {card}
                <div data-stack-veil aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[1.75rem] bg-bg opacity-0" />
              </div>
            </div>
          </Fragment>
        ))}
      </div>
    </section>
  )
}
