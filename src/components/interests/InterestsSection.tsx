import { useEffect, useRef, type CSSProperties } from 'react'
import { finale, frames } from '../../data/interests'
import { useHydrated } from '../../hooks/useHydrated'
import { useReducedMotionSafe } from '../../hooks/useReducedMotionSafe'
import { loadMotion } from '../../motion/runtime'
import { FlightGlobe } from './FlightGlobe'
import { CAR, TRAVEL } from './geometry'
import { Print } from './Print'
import { Scene } from './Scene'

/** Resting tilt of each print in the final spread, and its tilt on the pile while travelling. */
const TILTS = [-5, 3, -2.5, 4.5]
const PILE_TILTS = [-9, 6, -4, 10]
/** Shutter positions along the scroll timeline. */
const SHOTS = [0.43, 0.55, 0.67, 0.79]
const LIGHT = '#f2ede4'
const GOLD = '#e9b44c'

/**
 * The finale, "the long way round". One sticky scene, scrubbed by scroll and fully reversible:
 *
 *   exploration   a small plane crosses an illustrated globe from Delhi to New York
 *   descent       the globe fades into the golden-hour road scene
 *   road trip     parallax layers carry a car from golden hour, through sunset and blue hour, into night
 *   photography   a viewfinder frames four moments; each shutter press leaves a print on the pile
 *   memories      the car drives on, the prints spread out, and the page closes on a gold dot
 *
 * The scene starts and ends on the page's own background, so it reads as the page's last scene, not
 * a widget. Prerendered HTML, no-JS and reduced motion get a still postcard with the same prints.
 */
export function InterestsSection() {
  const outer = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotionSafe()
  const hydrated = useHydrated()
  const scrub = hydrated && !reduce

  useEffect(() => {
    if (!scrub || !outer.current) return
    let ctx: { revert: () => void } | undefined
    let cancelled = false

    loadMotion().then(({ gsap, ScrollTrigger }) => {
      const root = outer.current
      if (cancelled || !root) return
      const one = <T extends Element>(sel: string) => root.querySelector<T>(`[data-j="${sel}"]`)!
      const all = <T extends Element>(sel: string) => Array.from(root.querySelectorAll<T>(`[data-j="${sel}"]`))

      const el = {
        route: one<SVGPathElement>('route'),
        plane: one('plane'),
        clouds: one('clouds'),
        far: one('far'),
        mid: one('mid'),
        midLights: one('mid-lights'),
        near: one('near'),
        fg: one('fg'),
        car: one('car'),
        beam: one('beam'),
        spokes: all('spoke'),
      }
      const flightLength = el.route.getTotalLength()
      const stage = one<HTMLElement>('stage')
      const vfBox = one<HTMLElement>('vf-box')
      const slots = Array.from(root.querySelectorAll<HTMLElement>('[data-slot]'))
      const prints = Array.from(root.querySelectorAll<HTMLElement>('[data-print]'))
      const portrait = () => window.matchMedia('(max-aspect-ratio: 1/1)').matches

      // ---- Per-frame drawing: globe projection and parallax, written straight to attributes ----
      const s = { t: 0, u: 0, carX: -220 }
      const last = { t: NaN, u: NaN, carX: NaN }
      const render = () => {
        if (s.t !== last.t) {
          const distance = s.t * flightLength
          const head = el.route.getPointAtLength(distance)
          const a = el.route.getPointAtLength(Math.max(0, distance - 1))
          const b = el.route.getPointAtLength(Math.min(flightLength, distance + 1))
          const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI
          el.route.setAttribute('stroke-dashoffset', String(1 - s.t))
          el.plane.setAttribute('transform', `translate(${head.x} ${head.y}) rotate(${angle})`)
          last.t = s.t
        }
        if (s.u !== last.u) {
          const shift = (k: keyof typeof TRAVEL) => `translate(${(-TRAVEL[k] * s.u).toFixed(1)} 0)`
          el.clouds.setAttribute('transform', shift('clouds'))
          el.far.setAttribute('transform', shift('far'))
          el.mid.setAttribute('transform', shift('mid'))
          el.midLights.setAttribute('transform', shift('mid'))
          el.near.setAttribute('transform', shift('near'))
          el.fg.setAttribute('transform', shift('fg'))
          const turn = ((TRAVEL.fg * s.u) / (2 * Math.PI * CAR.wheel)) * 360
          el.spokes.forEach((sp) => sp.setAttribute('transform', `rotate(${turn.toFixed(1)})`))
        }
        if (s.u !== last.u || s.carX !== last.carX) {
          const car = `translate(${s.carX.toFixed(1)} ${(CAR.y + Math.sin(s.u * 140) * 0.9).toFixed(2)})`
          el.car.setAttribute('transform', car)
          el.beam.setAttribute('transform', car)
          last.u = s.u
          last.carX = s.carX
        }
      }

      // ---- Measured positions for the prints (re-read on every refresh, so resizes stay true) ----
      const centre = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
      const toViewfinder = (i: number) => {
        const slot = slots[i].getBoundingClientRect()
        const vf = vfBox.getBoundingClientRect()
        const [a, b] = [centre(slot), centre(vf)]
        // The photo is ~89% of the card's width: scale the card so the photo fills the frame.
        return { x: b.x - a.x, y: b.y - a.y, scale: vf.width / (slot.width * 0.89) }
      }
      const toPile = (i: number) => {
        const slot = slots[i].getBoundingClientRect()
        const st = stage.getBoundingClientRect()
        const w = Math.min(132, Math.max(78, st.width * 0.085))
        const x = st.right - w * 0.62 - Math.max(20, st.width * 0.045) + i * 4
        // Wide screens: bottom right, clear of the left-hand captions. Tall screens: top right, above
        // the viewfinder, since the captions move to the right of the road there.
        const y = portrait() ? st.top + st.height * 0.17 + i * 3 : st.bottom - w * 0.8 - Math.max(30, st.height * 0.09) - i * 3
        const a = centre(slot)
        return { x: x - a.x, y: y - a.y, scale: w / slot.width }
      }

      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          onUpdate: render,
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.9, invalidateOnRefresh: true },
        })
        // Pause the idle loops (twinkle, sway) whenever the scene is off screen.
        ScrollTrigger.create({ trigger: root, start: 'top bottom', end: 'bottom top', toggleClass: { targets: root, className: 'is-live' } })

        const sel = (k: string) => `[data-j="${k}"]`

        // 1 · Exploration ------------------------------------------------------------------------
        tl.to(sel('intro'), { opacity: 0, y: -32, duration: 0.07 }, 0.15)
          .set(sel('beat-0'), { opacity: 1 }, 0)
          .to(sel('beat-0'), { opacity: 0, y: -10, duration: 0.03 }, 0.165)

        // Hold the arrival briefly, then dissolve into the road scene.
        tl.fromTo(sel('globe'), { opacity: 1 }, { opacity: 0, duration: 0.055 }, 0.185)
          .fromTo(sel('sky'), { opacity: 0 }, { opacity: 1, duration: 0.09 }, 0.195)
          .fromTo(sel('land'), { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0.215)
          .fromTo(sel('rise-far'), { y: 280 }, { y: 0, duration: 0.09, ease: 'power2.out' }, 0.215)
          .fromTo(sel('rise-mid'), { y: 360 }, { y: 0, duration: 0.09, ease: 'power2.out' }, 0.225)
          .fromTo(sel('rise-near'), { y: 400 }, { y: 0, duration: 0.085, ease: 'power2.out' }, 0.235)
          .fromTo(sel('rise-fg'), { y: 320 }, { y: 0, duration: 0.075, ease: 'power2.out' }, 0.245)

        // 3 · Road trip: one day's light, golden hour to night -----------------------------------
        tl.fromTo(s, { u: 0 }, { u: 1, duration: 0.6 }, 0.26)
          .fromTo(s, { carX: -220 }, { carX: CAR.x, duration: 0.07, ease: 'power2.out' }, 0.25)
          .to(s, { carX: 1900, duration: 0.08, ease: 'power2.in' }, 0.8)
          .fromTo(sel('sun'), { y: -10 }, { y: 380, duration: 0.42 }, 0.22)
          .fromTo(sel('sky-sunset'), { opacity: 0 }, { opacity: 1, duration: 0.09 }, 0.47)
          .fromTo(sel('sky-dusk'), { opacity: 0 }, { opacity: 1, duration: 0.09 }, 0.6)
          .fromTo(sel('sky-night'), { opacity: 0 }, { opacity: 1, duration: 0.09 }, 0.71)
          .fromTo(sel('tint'), { opacity: 0 }, { opacity: 0.58, duration: 0.28 }, 0.54)
          .fromTo(sel('beam'), { opacity: 0 }, { opacity: 1, duration: 0.06 }, 0.62)
          .fromTo(sel('windows'), { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.66)
          .fromTo(sel('stars'), { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.72)
          .fromTo(sel('moon'), { opacity: 0 }, { opacity: 1, duration: 0.08 }, 0.76)
          .fromTo(sel('clouds'), { opacity: 0.2 }, { opacity: 0.06, duration: 0.1 }, 0.7)
          .fromTo(sel('beat-1'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.03 }, 0.3)
          .to(sel('beat-1'), { opacity: 0, y: -10, duration: 0.025 }, 0.375)
          .fromTo(sel('beat-2'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.03 }, 0.405)
          .to(sel('beat-2'), { opacity: 0, y: -10, duration: 0.03 }, 0.79)

        // 4 · Photography: focus, shutter, flash, and the print drops onto the pile ---------------
        tl.fromTo(sel('vf'), { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.03, ease: 'power2.out' }, 0.37).to(sel('vf'), { opacity: 0, scale: 1.02, duration: 0.03 }, 0.81)
        const reads = all<HTMLElement>('vf-read')
        const counts = all<HTMLElement>('vf-count')
        SHOTS.forEach((c, i) => {
          const first = i === 0
          tl.fromTo([reads[i], counts[i]], { opacity: 0 }, { opacity: 1, duration: 0.012, immediateRender: first }, c - 0.055)
          if (i < SHOTS.length - 1) tl.to([reads[i], counts[i]], { opacity: 0, duration: 0.01 }, SHOTS[i + 1] - 0.062)
          tl.fromTo(sel('vf-frame'), { scale: 1.07 }, { scale: 1, duration: 0.04, ease: 'power3.out', immediateRender: first }, c - 0.05)
            .fromTo(sel('vf-focus-gold'), { opacity: 0 }, { opacity: 1, duration: 0.006, immediateRender: first }, c - 0.012)
            .to(sel('vf-focus-gold'), { opacity: 0, duration: 0.015 }, c + 0.014)
            .to([sel('vf-shut-t'), sel('vf-shut-b')], { scaleY: 1, duration: 0.005, ease: 'power2.in' }, c - 0.004)
            .to([sel('vf-shut-t'), sel('vf-shut-b')], { scaleY: 0, duration: 0.012, ease: 'power2.out' }, c + 0.002)
            .to(sel('vf-flash'), { opacity: 0.85, duration: 0.003 }, c + 0.001)
            .to(sel('vf-flash'), { opacity: 0, duration: 0.025, ease: 'power2.out' }, c + 0.004)
            .fromTo(
              prints[i],
              { x: () => toViewfinder(i).x, y: () => toViewfinder(i).y, scale: () => toViewfinder(i).scale, rotate: 0, opacity: 0, filter: 'brightness(1.8) saturate(0.2)' },
              { x: () => toViewfinder(i).x, y: () => toViewfinder(i).y, scale: () => toViewfinder(i).scale, rotate: 0, opacity: 1, duration: 0.008 },
              c + 0.004,
            )
            .to(prints[i], { filter: 'brightness(1) saturate(1)', duration: 0.03 }, c + 0.012)
            .to(prints[i], { x: () => toPile(i).x, y: () => toPile(i).y, scale: () => toPile(i).scale, rotate: PILE_TILTS[i], duration: 0.045, ease: 'power2.inOut' }, c + 0.03)
        })

        // 5 · Memories and the close ---------------------------------------------------------------
        tl.fromTo(sel('veil'), { opacity: 0 }, { opacity: 1, duration: 0.07 }, 0.83)
        prints.forEach((p, i) => tl.to(p, { x: 0, y: 0, scale: 1, rotate: TILTS[i], duration: 0.06, ease: 'power3.out' }, 0.845 + i * 0.012))
        tl.fromTo(sel('close-a'), { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.04, ease: 'power3.out' }, 0.9)
          .fromTo(sel('close-b'), { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.04, ease: 'power3.out' }, 0.92)
          .fromTo(sel('close-line'), { scaleX: 0 }, { scaleX: 1, duration: 0.035, ease: 'power2.inOut' }, 0.935)
          .fromTo(sel('close-dot'), { scale: 0 }, { scale: 1, duration: 0.02, ease: 'power3.out' }, 0.965)
          .fromTo(sel('fade'), { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0.96)

        tl.fromTo(s, { t: 0 }, { t: 1, duration: 0.15, ease: 'sine.inOut' }, 0.01)
        render()
      }, root)
    })

    return () => {
      cancelled = true
      ctx?.revert()
    }
  }, [scrub])

  const intro = (
    <div className={scrub ? 'container-x absolute inset-x-0 top-0 z-10 pt-[max(6.5rem,15svh)]' : 'container-x pt-20 pb-10'} data-j="intro">
      <p className="eyebrow mb-4 flex items-center gap-3 text-ink-3 [@media(max-aspect-ratio:1/1)_and_(max-height:760px)]:hidden">
        <span className="text-gold-ink">07</span>
        <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
        Off the clock
      </p>
      <h2 id="interests-title" className="display max-w-[16ch] text-[clamp(2.4rem,5vw,4.5rem)] text-ink">
        {finale.heading} <em className="text-gold-ink">{finale.emphasis}</em>
      </h2>
      <p className="mt-4 max-w-[34ch] text-lg leading-relaxed text-ink-2">{finale.body}</p>
    </div>
  )

  return (
    <section id="interests" aria-labelledby="interests-title">
      <p className="sr-only">
        An illustrated journey closes the page: a flight travels from Delhi, India, to New York in the United States, a white 2023 Acura RDX drives from golden hour into night, and a camera captures four scenes of
        mountains, a coastline, an open road and city lights.
      </p>
      <div ref={outer} className={scrub ? 'relative h-[280svh] [@media(max-aspect-ratio:1/1)]:h-[230svh]' : 'relative'}>
        {!scrub && <>
          {intro}
          <figure className="mx-auto mb-12 w-[min(82vw,26rem)] text-center">
            <svg viewBox="-220 -220 440 440" role="img" aria-label="Illustrated globe with a flight from Delhi, India, to New York, USA">
              <FlightGlobe still />
            </svg>
            <figcaption className="mt-3 text-sm text-ink-2">Delhi, India → New York, USA</figcaption>
          </figure>
        </>}
        <div
          data-j="stage"
          className={scrub ? 'sticky top-0 h-svh overflow-hidden' : 'relative h-[min(92svh,56rem)] min-h-[38rem] overflow-hidden'}
        >
          <Scene />
          {!scrub && <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[24%] bg-linear-to-b from-bg to-transparent" />}
          {scrub && intro}

          {scrub && (
            <>
              {/* One quiet line per chapter, low in the frame. On tall screens the car holds the left of
                  the road, so the line moves to the right. */}
              <div aria-hidden="true" className="container-x pointer-events-none absolute inset-x-0 bottom-[7svh] z-10 h-12">
                <div className="relative h-full">
                  {finale.beats.map((b, i) => (
                    <p
                      key={b}
                      data-j={`beat-${i}`}
                      className="display absolute inset-x-0 flex items-center gap-4 text-[clamp(1.4rem,2.4vw,2.2rem)] italic opacity-0 [@media(max-aspect-ratio:1/1)]:justify-end"
                      style={{ color: i === 0 ? 'var(--ink)' : LIGHT }}
                    >
                      <span className="h-px w-8 bg-current opacity-60" />
                      {b}
                    </p>
                  ))}
                </div>
              </div>

              {/* The viewfinder: focus brackets, a focus point, the exposure readout, shutter and flash. */}
              <div
                data-j="vf-box"
                aria-hidden="true"
                className="pointer-events-none absolute top-[44%] left-1/2 aspect-[3/2] w-[min(58vw,84svh)] -translate-x-1/2 -translate-y-1/2 [@media(max-aspect-ratio:1/1)]:w-[86vw]"
              >
                <div data-j="vf" className="absolute inset-0 opacity-0">
                  <div data-j="vf-frame" className="absolute inset-0">
                    {[
                      'top-0 left-0 border-t-[1.5px] border-l-[1.5px]',
                      'top-0 right-0 border-t-[1.5px] border-r-[1.5px]',
                      'bottom-0 left-0 border-b-[1.5px] border-l-[1.5px]',
                      'bottom-0 right-0 border-b-[1.5px] border-r-[1.5px]',
                    ].map((c) => (
                      <span key={c} className={`absolute size-7 border-[rgb(255_250_240/0.92)] ${c}`} />
                    ))}
                  </div>
                  <span className="absolute top-1/2 left-1/2 h-8 w-12 -translate-x-1/2 -translate-y-1/2 border border-[rgb(255_250_240/0.7)]" />
                  <span data-j="vf-focus-gold" className="absolute top-1/2 left-1/2 h-8 w-12 -translate-x-1/2 -translate-y-1/2 border-2 opacity-0" style={{ borderColor: GOLD }} />
                  <div className="absolute inset-0 overflow-hidden">
                    <span data-j="vf-shut-t" className="absolute inset-x-0 top-0 h-1/2 origin-top bg-[#07070c]" style={{ transform: 'scaleY(0)' }} />
                    <span data-j="vf-shut-b" className="absolute inset-x-0 bottom-0 h-1/2 origin-bottom bg-[#07070c]" style={{ transform: 'scaleY(0)' }} />
                    <span data-j="vf-flash" className="absolute inset-0 bg-white opacity-0" />
                  </div>
                  <div className="absolute inset-x-0 top-full mt-3 flex justify-between font-mono text-[0.68rem] tracking-[0.08em] text-[rgb(255_250_240/0.92)] tabular-nums">
                    <span className="relative h-6 min-w-[13rem] rounded-sm bg-[rgb(8_8_18/0.5)]">
                      {frames.map((f) => (
                        <span key={f.id} data-j="vf-read" className="absolute inset-0 flex items-center px-2 whitespace-nowrap opacity-0">
                          {f.exposure}
                        </span>
                      ))}
                    </span>
                    <span className="relative h-6 w-14 rounded-sm bg-[rgb(8_8_18/0.5)]">
                      {frames.map((f, i) => (
                        <span key={f.id} data-j="vf-count" className="absolute inset-0 flex items-center justify-center opacity-0">
                          {i + 1}/{frames.length}
                        </span>
                      ))}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Memories: the veil settles the scene, the prints spread out, and the page signs off. */}
          <div
            data-j="veil"
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_8_20/0.25),rgb(6_8_20/0.62)_45%,rgb(6_8_20/0.82))]"
          />
          <div className={`absolute inset-0 flex flex-col items-center justify-center ${scrub ? 'pt-[9svh]' : 'pt-[14%]'}`}>
            <div className="grid w-[min(72vw,64rem)] grid-cols-4 gap-[clamp(1rem,2.4vw,2.5rem)] [@media(max-aspect-ratio:1/1)]:w-[min(80vw,24rem)] [@media(max-aspect-ratio:1/1)]:grid-cols-2 [@media(max-aspect-ratio:1/1)]:gap-x-5 [@media(max-aspect-ratio:1/1)]:gap-y-7">
              {frames.map((f, i) => (
                <div key={f.id} data-slot={i}>
                  <div data-print={i} style={{ transform: `rotate(${TILTS[i]}deg)` }}>
                    <div className="sway origin-top" style={{ animationDelay: `${i * -1.3}s`, animationDuration: `${5.5 + i * 0.7}s` } as CSSProperties}>
                      <Print frame={f} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-[clamp(2rem,6svh,4.5rem)] text-center">
              <p className="display text-[clamp(2.1rem,4.6vw,4.2rem)]" style={{ color: LIGHT }}>
                <span data-j="close-a" className="block">
                  {finale.closing}
                </span>
                <em data-j="close-b" className="mt-1 block" style={{ color: GOLD }}>
                  {finale.closingEmphasis}
                </em>
              </p>
              <div aria-hidden="true" className="mt-6 flex items-center justify-center gap-2">
                <span data-j="close-line" className="h-px w-20 origin-left" style={{ background: `${GOLD}b3` }} />
                <span data-j="close-dot" className="size-2 rounded-full" style={{ background: GOLD }} />
              </div>
            </div>
          </div>
          <div data-j="fade" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[11%] bg-linear-to-t from-bg to-transparent" />
        </div>
      </div>
    </section>
  )
}
