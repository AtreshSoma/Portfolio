import { Fragment, type ReactNode } from 'react'
import { projects } from '../data/projects'
import { CaseStudiesCard } from './CaseStudiesCard'
import { ProjectCard } from './ProjectCard'
import { SectionHeading } from './ui/SectionHeading'

/**
 * Sticky-stacking cards. On large screens each card pins below the nav; MotionDirector scales
 * the covered card back and raises a veil in the page colour as the next card slides over it
 * (cards stay opaque, so nothing shows through). On small screens they simply stack, because a
 * card taller than the viewport cannot be pinned without hiding content.
 */
export function ProjectsSection() {
  const cards: ReactNode[] = [...projects.filter((p) => p.visible).map((p) => <ProjectCard key={p.id} project={p} />), <CaseStudiesCard key="case-studies" />]

  return (
    <section id="projects" aria-labelledby="projects-title" className="container-x pt-28 pb-16 sm:pt-40">
      <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <SectionHeading id="projects-title" index="05" label="Selected work" reveal="clip">
          Products I <em>build</em>
        </SectionHeading>
        <p className="max-w-sm text-lg text-ink-2 lg:pb-3">Software I design and ship end to end, and the enterprise engineering behind my day job.</p>
      </div>
      <div className="mt-16">
        {cards.map((card, i) => (
          <Fragment key={i}>
            {/* Non-sticky marker at the card's natural position: the scroll trigger for the card above. */}
            <div data-stack-marker aria-hidden="true" />
            <div className="mb-6 stack:sticky stack:mb-0 stack:h-[calc(100svh-6rem)] stack:pb-10" style={{ top: `calc(5.5rem + ${i * 14}px)` }}>
              <div data-stack-card className="relative origin-top stack:h-full">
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
