import { ArrowUp } from 'lucide-react'
import { footer, person } from '../data/site'

export function Footer() {
  return (
    <footer className="container-x border-t border-line py-8">
      <div className="flex flex-col items-start justify-between gap-4 text-sm text-ink-3 sm:flex-row sm:items-center">
        {/* The year is computed at render; suppress the warning if a visit crosses a new year. */}
        <p suppressHydrationWarning>{footer}</p>
        <a href="#top" className="inline-flex min-h-11 items-center gap-2 rounded-full text-ink-2 transition-colors hover:text-ink">
          <ArrowUp className="size-4" aria-hidden="true" /> Back to Top
          <span className="sr-only">of {person.displayName}&apos;s portfolio</span>
        </a>
      </div>
    </footer>
  )
}
