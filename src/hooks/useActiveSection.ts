import { useEffect, useState } from 'react'

/** Returns the id of the section currently occupying the reading line (40% from the top). */
export function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null)
  const key = ids.join('|')

  useEffect(() => {
    const els = key
      .split('|')
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el)
    if (!els.length) return
    const visible = new Map<string, boolean>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting)
        // Document order wins, so the earliest section crossing the line is active.
        const current = els.find((el) => visible.get(el.id))
        setActive(current ? current.id : null)
      },
      { rootMargin: '-40% 0px -59% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [key])

  return active
}
