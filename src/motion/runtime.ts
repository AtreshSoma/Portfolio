import type { gsap as GSAP } from 'gsap'
import type { ScrollTrigger as ST } from 'gsap/ScrollTrigger'
import type { SplitText as Split } from 'gsap/SplitText'
import type Lenis from 'lenis'

export interface MotionRuntime {
  gsap: typeof GSAP
  ScrollTrigger: typeof ST
  SplitText: typeof Split
  lenis: Lenis | null
  reduced: boolean
}

let runtime: Promise<MotionRuntime> | null = null

/**
 * Loads the motion stack once, after first paint, and shares it. GSAP owns every scroll-driven
 * animation on the page; Lenis is the single smooth-scroll engine, driven from gsap.ticker so
 * ScrollTrigger and Lenis read the same frame. Reduced-motion visitors get no Lenis at all.
 */
export function loadMotion(): Promise<MotionRuntime> {
  runtime ??= (async () => {
    const [{ gsap }, { ScrollTrigger }, { SplitText }, { default: LenisCtor }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
      import('gsap/SplitText'),
      import('lenis'),
    ])
    gsap.registerPlugin(ScrollTrigger, SplitText)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let lenis: Lenis | null = null
    if (!reduced) {
      lenis = new LenisCtor({ lerp: 0.09, wheelMultiplier: 0.95, anchors: { offset: -72 }, autoRaf: false })
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add((time) => lenis!.raf(time * 1000))
      gsap.ticker.lagSmoothing(0)
    }

    // Positions depend on web fonts and images: re-measure once they settle.
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true })
    return { gsap, ScrollTrigger, SplitText, lenis, reduced }
  })()
  return runtime
}
