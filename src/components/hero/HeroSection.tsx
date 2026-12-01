import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { hero, person } from '../../data/site'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useReducedMotionSafe } from '../../hooks/useReducedMotionSafe'
import { media } from '../../lib/media'
import { loadMotion } from '../../motion/runtime'
import { useTheme } from '../../theme/context'
import { MagneticButton } from '../ui/MagneticButton'
import type { HeroEngine } from './HeroEngine'
import { groups, nodes, type LabelSide } from './layout'

function canUseWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
function prefersLite(): boolean {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number }
  return !!nav.connection?.saveData || (nav.deviceMemory !== undefined && nav.deviceMemory < 2) || (navigator.hardwareConcurrency ?? 4) <= 2
}
let capability: boolean | null = null
const noop = () => () => {}
/** WebGL capability, once per session. False on the server and during hydration. */
function useCapable() {
  return useSyncExternalStore(noop, () => (capability ??= canUseWebGL() && !prefersLite()), () => false)
}

/** Offset of a label from its node centre: the node's ring radius plus breathing room. */
function labelTransform(side: LabelSide, r: number) {
  const off = `calc(min(1.7vw, 1.7svh) * ${r} + 0.8rem)`
  switch (side) {
    case 'below':
      return `translate(-50%, ${off})`
    case 'above':
      return `translate(-50%, calc(-100% - ${off}))`
    case 'left':
      return `translate(calc(-100% - ${off}), -50%)`
    case 'right':
      return `translate(${off}, -50%)`
  }
}
const tone = (along: number) => (along < 0.4 ? 'text-cobalt-ink' : along > 0.72 ? 'text-gold-ink' : 'text-ink-2')

const INTERACTIONS = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll'] as const
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))

/**
 * Hero: a sticky stage that turns the painted portrait into the data architecture as the visitor
 * scrolls. One scrubbed GSAP timeline drives the copy, the labels and the WebGL morph together.
 *
 * Without WebGL, under reduced motion or on data-saver devices the hero is a normal one-screen
 * section with the painted portrait, and the architecture is covered by its own section below.
 */
export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const portraitRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<HeroEngine | null>(null)
  const progressRef = useRef(0)
  const reduce = useReducedMotionSafe()
  const capable = useCapable()
  const { theme } = useTheme()
  const [failed, setFailed] = useState(false)
  const [live, setLive] = useState(false)
  const [wink, setWink] = useState(false)
  // The fallback's second painting is fetched on first intent, never on load (keeps LCP lean).
  const [winkWanted, setWinkWanted] = useState(false)
  if (wink && !winkWanted) setWinkWanted(true)
  const shortScreen = useMediaQuery('(max-aspect-ratio: 1/1) and (max-height: 760px), (max-height: 540px)')
  const sequence = capable && !reduce && !failed && !shortScreen

  // Scroll choreography: one timeline, scrubbed across the tall section.
  useEffect(() => {
    if (!sequence || !sectionRef.current) return
    let ctx: { revert: () => void } | undefined
    let cancelled = false
    loadMotion().then(({ gsap }) => {
      if (cancelled || !sectionRef.current) return
      ctx = gsap.context(() => {
        const proxy = { p: 0 }
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom bottom', scrub: 0.7 },
        })
        tl.to(proxy, {
          p: 1,
          duration: 1,
          onUpdate: () => {
            progressRef.current = proxy.p
            engineRef.current?.setProgress(range(proxy.p, 0.1, 0.62), range(proxy.p, 0.5, 0.72))
          },
        }, 0)
          .to('[data-hero-cue]', { opacity: 0, duration: 0.06 }, 0)
          .to('[data-hero-copy]', { y: -64, opacity: 0, duration: 0.2, stagger: 0.015 }, 0.05)
          .to('[data-hero-still]', { opacity: 0, scale: 0.96, duration: 0.22 }, 0.1)
          .fromTo('[data-hero-statement]', { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.14 }, 0.56)
        // Labels resolve in pipeline order, each as its stage finishes assembling.
        gsap.utils.toArray<HTMLElement>('[data-hero-label]').forEach((el) => {
          tl.fromTo(el, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.08 }, 0.42 + Number(el.dataset.along) * 0.22)
        })
        tl
          .to({}, { duration: 0.1 }, 1) // hold the finished architecture before the stage releases
      }, sectionRef)
    })
    return () => {
      cancelled = true
      ctx?.revert()
    }
  }, [sequence])

  // The ~10 KB WebGL engine loads on the first interaction, so it never competes with first paint.
  useEffect(() => {
    if (!sequence) return
    let cancelled = false
    let started = false
    const boot = async () => {
      if (started) return
      started = true
      INTERACTIONS.forEach((e) => window.removeEventListener(e, onFirst))
      try {
        const load = (src: string) => {
          const img = new Image()
          img.src = media(src)
          return img.decode().then(() => img)
        }
        const [{ HeroEngine }, smile, winkImg] = await Promise.all([import('./HeroEngine'), load('portrait/atresh-480.webp'), load('portrait/atresh-wink-480.webp')])
        if (cancelled || !canvasRef.current || !portraitRef.current) return
        engineRef.current = new HeroEngine(canvasRef.current, {
          images: [smile, winkImg],
          portraitEl: portraitRef.current,
          grid: window.matchMedia('(max-width: 640px)').matches ? 132 : 150,
          theme: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
          onReady: () => setLive(true),
          onFail: () => setFailed(true),
        })
        const p = progressRef.current
        engineRef.current.setProgress(range(p, 0.1, 0.62), range(p, 0.5, 0.72))
      } catch {
        if (!cancelled) setFailed(true)
      }
    }
    const onFirst = () => {
      const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
      if (w.requestIdleCallback) w.requestIdleCallback(boot, { timeout: 500 })
      else window.setTimeout(boot, 50)
    }
    INTERACTIONS.forEach((e) => window.addEventListener(e, onFirst, { passive: true, once: true }))
    return () => {
      cancelled = true
      INTERACTIONS.forEach((e) => window.removeEventListener(e, onFirst))
      engineRef.current?.dispose()
      engineRef.current = null
      setLive(false)
    }
  }, [sequence])

  useEffect(() => {
    engineRef.current?.setTheme(theme)
  }, [theme])

  useEffect(() => {
    engineRef.current?.setExpression(wink)
  }, [wink])

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-labelledby="hero-title"
      className={`relative ${sequence ? 'h-[140svh] [@media(max-aspect-ratio:1/1)]:h-[130svh]' : ''}`}
    >
      <div data-hero-stage className={`${sequence ? 'sticky top-0' : 'relative'} h-svh min-h-[34rem] overflow-clip`}>
        {sequence && <canvas ref={canvasRef} aria-hidden="true" className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${live ? 'opacity-100' : 'opacity-0'}`} />}

        {/* Portrait box. Landscape: the right column. Portrait screens: centred above the copy. */}
        <div
          data-hero-portrait
          ref={portraitRef}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setWink(true)}
          onPointerLeave={() => setWink(false)}
          className="absolute top-1/2 right-[max(clamp(1.25rem,4vw,3.5rem),calc((100vw-90rem)/2+3.5rem))] aspect-square w-[min(76svh,40vw)] -translate-y-[46%] [@media(max-aspect-ratio:1/1)]:top-[4.75rem] [@media(max-aspect-ratio:1/1)]:right-1/2 [@media(max-aspect-ratio:1/1)]:w-[min(66vw,36svh)] [@media(max-aspect-ratio:1/1)]:translate-x-1/2 [@media(max-aspect-ratio:1/1)]:translate-y-0"
        >
          <div data-hero-still className="rise relative h-full w-full" style={{ '--d': '0.15s' } as CSSProperties}>
            <picture>
              <source type="image/avif" srcSet={`${media('portrait/atresh-480.avif')} 480w, ${media('portrait/atresh-640.avif')} 640w, ${media('portrait/atresh-800.avif')} 800w`} sizes="(max-aspect-ratio: 1/1) 66vw, 40vw" />
              <img
                src={media('portrait/atresh-480.webp')}
                srcSet={`${media('portrait/atresh-480.webp')} 480w, ${media('portrait/atresh-640.webp')} 640w, ${media('portrait/atresh-800.webp')} 800w`}
                sizes="(max-aspect-ratio: 1/1) 66vw, 40vw"
                width={800}
                height={800}
                fetchPriority="high"
                alt="Painted portrait of Atresh smiling, in a navy shirt, against a yellow brush stroke"
                className={`h-full w-full object-contain transition-opacity duration-500 [mask-image:linear-gradient(to_bottom,#000_76%,transparent_99%)] ${live ? 'opacity-0' : 'opacity-100'}`}
              />
            </picture>
            {/* Without WebGL the second expression crossfades in on intent; with it, the engine morphs. */}
            {winkWanted && !live && (
            <img
              src={media('portrait/atresh-wink-480.webp')}
              srcSet={`${media('portrait/atresh-wink-480.webp')} 480w, ${media('portrait/atresh-wink-800.webp')} 800w`}
              sizes="(max-aspect-ratio: 1/1) 66vw, 40vw"
              width={800}
              height={800}
              alt=""
              aria-hidden="true"
              className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 [mask-image:linear-gradient(to_bottom,#000_76%,transparent_99%)] ${wink ? 'opacity-100' : 'opacity-0'}`}
            />
            )}
          </div>
        </div>

        {/* Copy. */}
        <div data-hero-intro className="container-x pointer-events-none relative flex h-full flex-col justify-center pt-16 [&>*]:pointer-events-auto [@media(max-aspect-ratio:1/1)]:justify-end [@media(max-aspect-ratio:1/1)]:pb-10">
          <div className="max-w-[min(46rem,52%)] [@media(max-aspect-ratio:1/1)]:max-w-none">
            <p data-hero-copy className="rise eyebrow flex items-center gap-3 text-ink-2" style={{ '--d': '0s' } as CSSProperties}>
              <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
              {hero.eyebrow}
            </p>
            <h1 id="hero-title" data-hero-copy className="display mt-5 text-[clamp(3.5rem,9.6vw,9.75rem)] text-ink">
              Hi, I’m <em className="text-gold-ink">Atresh.</em>
            </h1>
            <div data-hero-copy className="rise mt-6" style={{ '--d': '0.3s' } as CSSProperties}>
              <p className="text-[clamp(1.15rem,1.7vw,1.5rem)] font-medium tracking-tight text-ink">
                {person.role} <span className="text-ink-3">·</span> <span className="text-ink-2">{person.organization}</span>
              </p>
              <p className="mt-2 font-mono text-[0.68rem] leading-relaxed tracking-[0.04em] text-ink-3">{hero.focus.join(' · ')}</p>
              <p className="mt-3 max-w-[34rem] text-base leading-relaxed text-ink-2 sm:text-lg">{hero.body}</p>
            </div>
            <div data-hero-copy className="rise mt-8 flex flex-wrap gap-3" style={{ '--d': '0.42s' } as CSSProperties}>
              <MagneticButton href="#projects">
                Explore My Work <ArrowDown className="size-4" aria-hidden="true" />
              </MagneticButton>
              <MagneticButton href="#contact" variant="ghost" onHoverChange={setWink}>
                Let’s Connect <ArrowUpRight className="size-4" aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>

          <dl
            data-hero-copy
            className="rise mt-8 hidden max-w-[min(40rem,52%)] grid-cols-2 gap-x-8 gap-y-3.5 border-t border-line pt-5 lg:grid [@media(max-height:680px)]:hidden"
            style={{ '--d': '0.55s' } as CSSProperties}
          >
            {hero.proof.map((p, i) => (
              <div key={p.area} className="flex flex-col">
                <dt className="flex flex-col text-[0.88rem] leading-snug font-medium text-ink">
                  <span aria-hidden="true" className="mb-1 font-mono text-[0.62rem] font-normal text-gold-ink tabular-nums">
                    0{i + 1}
                  </span>
                  {p.area}
                </dt>
                <dd className="mt-0.5 hidden text-[0.74rem] leading-snug text-ink-3 [@media(min-height:860px)]:block">{p.detail}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Sequence overlay: the statement and the architecture labels resolve as the morph lands. */}
        {sequence && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div data-hero-statement className="container-x absolute top-[13%] right-0 left-0 opacity-0 [@media(max-aspect-ratio:1/1)]:top-[10%]">
              <p className="display max-w-[16ch] text-[clamp(2.4rem,5.4vw,5.25rem)] text-ink">
                {hero.sequence.lead} <em className="text-gold-ink">{hero.sequence.emphasis}</em> {hero.sequence.tail}
              </p>
              <p className="mt-4 max-w-md text-sm text-ink-2 sm:text-base">{hero.sequence.note}</p>
            </div>
            <ol>
              {nodes.map((n) => (
                <li
                  key={n.id}
                  className="absolute top-[var(--ly)] left-[var(--lx)] [transform:var(--tl)] [@media(max-aspect-ratio:1/1)]:top-[var(--py)] [@media(max-aspect-ratio:1/1)]:left-[var(--px)] [@media(max-aspect-ratio:1/1)]:[transform:var(--tp)]"
                  style={
                    {
                      '--lx': `${n.land.x}%`,
                      '--ly': `${n.land.y}%`,
                      '--px': `${n.port.x}%`,
                      '--py': `${n.port.y}%`,
                      '--tl': labelTransform(n.land.side, n.r),
                      '--tp': labelTransform(n.port.side, n.r),
                    } as CSSProperties
                  }
                >
                  <span data-hero-label data-along={n.along} className="eyebrow block text-[0.66rem] whitespace-nowrap opacity-0">
                    {n.num && <span className={tone(n.along)}>{n.num} </span>}
                    <span className="text-ink-2">{n.label}</span>
                  </span>
                </li>
              ))}
              {groups.map((g) => (
                <li
                  key={g.id}
                  className="absolute -translate-x-1/2 -translate-y-full [@media(max-aspect-ratio:1/1)]:hidden"
                  style={{ left: `${g.land.x}%`, top: `${g.land.y}%` }}
                >
                  <span data-hero-label data-along={g.along} className="eyebrow block text-[0.66rem] whitespace-nowrap opacity-0">
                    <span className={tone(g.along)}>{g.num}</span> <span className="text-ink">{g.label}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {sequence && (
          <div data-hero-cue aria-hidden="true" className="eyebrow absolute bottom-5 left-1/2 hidden -translate-x-1/2 items-center gap-3 text-[0.62rem] text-ink-3 sm:flex">
            <span>Scroll to explore</span>
            <span className="relative block h-px w-12 overflow-hidden bg-line-strong">
              <span className="scroll-cue-bar absolute inset-y-0 left-0 w-5 bg-gold" />
            </span>
          </div>
        )}
      </div>
    </section>
  )
}
