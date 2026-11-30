import type { ReactNode } from 'react'

interface SectionHeadingProps {
  id: string
  index: string
  label: string
  children: ReactNode
  inverse?: boolean
  className?: string
  /** Entrance: line rise (default), word cascade, or a clip wipe. */
  reveal?: 'lines' | 'words' | 'clip'
}

/**
 * Section opener: a mono chapter label over an editorial serif heading whose lines rise out of a
 * mask on first view (MotionDirector, data-split). Italic words inside `children` carry emphasis.
 */
export function SectionHeading({ id, index, label, children, inverse, className = '', reveal = 'lines' }: SectionHeadingProps) {
  return (
    <div className={className}>
      <p className={`eyebrow mb-5 flex items-center gap-3 ${inverse ? 'text-ink-inverse-2' : 'text-ink-3'}`}>
        <span className={inverse ? 'text-ink-inverse' : 'text-gold-ink'}>{index}</span>
        <span aria-hidden="true" className={`h-px w-8 ${inverse ? 'bg-ink-inverse-2/40' : 'bg-line-strong'}`} />
        {label}
      </p>
      <h2 id={id} data-split={reveal} className={`display text-[clamp(3rem,7.4vw,7.25rem)] ${inverse ? 'text-ink-inverse' : 'text-ink'}`}>
        {children}
      </h2>
    </div>
  )
}
