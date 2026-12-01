import { useEffect } from 'react'
import { loadMotion } from './runtime'

/**
 * Wires the page's scroll choreography from data attributes, so section components stay
 * declarative and prerendered HTML is complete and readable before any of this runs.
 *
 *   data-split          heading: lines rise out of a mask, once
 *   data-scrub-words    statement: words brighten with scroll (floor keeps WCAG AA contrast)
 *   data-reveal         group: children rise in once, staggered (used sparingly)
 *   data-parallax       media: drifts a few percent inside its frame while in view
 *   data-stack-card     project card: recedes as the next card slides over it
 *
 * Everything lives in one gsap.matchMedia context: under reduced motion none of it is created,
 * and on unmount every tween, ScrollTrigger and SplitText is reverted.
 */
export function MotionDirector() {
  useEffect(() => {
    let revert: (() => void) | undefined
    let cancelled = false

    loadMotion().then(({ gsap, ScrollTrigger, SplitText }) => {
      if (cancelled) return
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const q = <T extends Element>(sel: string) => gsap.utils.toArray<T>(sel)

        document.documentElement.classList.add('motion-ok')

        // Headings vary by section so the page does not repeat one entrance: line rise (default),
        // a word cascade, or a left-to-right clip wipe. Once a masked reveal finishes, release
        // overflow clipping so Instrument Serif descenders and italics stay razor-sharp.
        const releaseMasks = (masks: Element[]) => {
          masks.forEach((m) => {
            ;(m as HTMLElement).style.overflow = 'visible'
          })
        }
        q<HTMLElement>('[data-split="words"]').forEach((el) => {
          SplitText.create(el, {
            type: 'words',
            mask: 'words',
            wordsClass: 'split-word',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.words, {
                yPercent: 100,
                rotate: 3,
                duration: 0.85,
                ease: 'power4.out',
                stagger: 0.045,
                onComplete: () => releaseMasks(self.masks),
                scrollTrigger: { trigger: el, start: 'top 88%', once: true },
              }),
          })
        })
        q<HTMLElement>('[data-split="clip"]').forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'inset(0 100% 0 0)' },
            { clipPath: 'inset(0 0% 0 0)', duration: 1.15, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 88%', once: true } },
          )
        })
        q<HTMLElement>('[data-split=""], [data-split="lines"]').forEach((el) => {
          SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            linesClass: 'split-line',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 108,
                duration: 0.95,
                ease: 'power4.out',
                stagger: 0.08,
                onComplete: () => releaseMasks(self.masks),
                scrollTrigger: { trigger: el, start: 'top 88%', once: true },
              }),
          })
        })

        q<HTMLElement>('[data-scrub-words]').forEach((el) => {
          // Words stay real text in the paragraph, so no aria-label is needed (ARIA forbids it on <p>).
          const split = SplitText.create(el, { type: 'words', aria: 'none' })
          gsap.fromTo(
            split.words,
            { opacity: 0.5 },
            { opacity: 1, ease: 'none', stagger: 0.04, scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 50%', scrub: 0.6 } },
          )
        })

        // Reading progress: a hairline under the nav (compositor-only scaleX).
        const bar = document.querySelector('[data-progress]')
        if (bar)
          gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.3 } })

        q<HTMLElement>('[data-reveal]').forEach((group) => {
          const items = group.children.length ? Array.from(group.children) : [group]
          gsap.from(items, {
            y: 32,
            opacity: 0,
            duration: 1,
            ease: 'power3.out',
            stagger: 0.08,
            scrollTrigger: { trigger: group, start: 'top 85%', once: true },
          })
        })

        q<HTMLElement>('[data-parallax]').forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -4 },
            { yPercent: 4, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
          )
        })

        ScrollTrigger.refresh()
        return () => document.documentElement.classList.remove('motion-ok')
      })

      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => {
        const stack = document.querySelector<HTMLElement>('[data-project-stack]')
        if (!stack) return
        const cards = Array.from(stack.querySelectorAll<HTMLElement>('[data-stack-card]'))
        const markers = stack.querySelectorAll<HTMLElement>('[data-stack-marker]')
        let animation: ReturnType<typeof gsap.context> | undefined
        const measure = () => {
          const fits = cards.every(card => {
            const inset = parseFloat(getComputedStyle(card.parentElement!).top)
            return card.offsetHeight + inset + 16 <= window.innerHeight
          })
          if (fits === Boolean(animation)) return
          stack.classList.toggle('is-stacked', fits)
          if (fits) {
            animation = gsap.context(() => {
              cards.slice(0, -1).forEach((card, i) => {
                const tl = gsap.timeline({
                  scrollTrigger: { trigger: markers[i + 1], start: 'top bottom', end: 'top 15%', scrub: true, invalidateOnRefresh: true },
                })
                tl.to(card, { scale: 0.94, ease: 'none' }, 0)
                tl.to(card.querySelector('[data-stack-veil]'), { opacity: 0.62, ease: 'none' }, 0.3)
              })
            }, stack)
          } else {
            animation?.revert()
            animation = undefined
          }
          ScrollTrigger.refresh()
        }
        const observer = new ResizeObserver(measure)
        cards.forEach(card => observer.observe(card))
        window.addEventListener('resize', measure)
        return () => {
          observer.disconnect()
          window.removeEventListener('resize', measure)
          animation?.revert()
          stack.classList.remove('is-stacked')
        }
      })
      revert = () => {
        mm.revert()
        document.documentElement.classList.remove('motion-ok')
      }
    })

    return () => {
      cancelled = true
      revert?.()
    }
  }, [])

  return null
}
