import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { day, finale, frames, kelvinCurve } from '../../data/interests'
import { useHydrated } from '../../hooks/useHydrated'
import { useReducedMotionSafe } from '../../hooks/useReducedMotionSafe'
import { loadMotion } from '../../motion/runtime'
import { Car, Globe, UsOutline } from './Atlas'
import { GLOBE_NYC, US_NYC_AT, WHEEL_R } from './geometry'
import { LightStudy } from './LightStudy'

/**
 * The finale as one scroll instrument. Every beat lives here, as a share of the timeline (0–1), so the
 * choreography can be tuned in one place. Held mode (tall screens with motion) keeps the stage sticky
 * for 50svh; short screens run a simpler version while the section scrolls in; reduced motion and the
 * prerendered HTML show the still (sunset on the road, the four prints out).
 */
const SEQ = {
  flight: [0.02, 0.2],
  zoom: [0.18, 0.27],
  us: [0.2, 0.29],
  descent: [0.33, 0.42],
  light: [0.45, 0.85],
  memories: [0.86, 0.95],
  out: [0.95, 1],
} as const
/** Keep in sync with .finale in index.css. */
const HELD = '(min-height: 700px)'
const WIDE = '(min-width: 1024px)'

const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
const START = toMin(day.start)
const SPAN = toMin(day.end) - START
/** Position of a clock time within the afternoon (0–1). */
const at = (t: string) => (toMin(t) - START) / SPAN
const clock = (min: number) => `${Math.floor(min / 60)}:${String(Math.floor(min % 60)).padStart(2, '0')}`
const kelvinAt = (m: number) => {
  for (let i = 1; i < kelvinCurve.length; i++) {
    const [m1, k1] = kelvinCurve[i]
    const [m0, k0] = kelvinCurve[i - 1]
    if (m <= m1) return k0 + ((k1 - k0) * (m - m0)) / (m1 - m0)
  }
  return kelvinCurve[kelvinCurve.length - 1][1]
}
const kelvinLabel = (t: number) => `${(Math.round(kelvinAt(t - START) / 100) * 100).toLocaleString('en-US')} K`
const phaseAt = (t: number) =>
  t < toMin(day.goldenFrom) ? 'Afternoon' : t < toMin(day.sunset) ? 'Golden hour' : t < toMin(day.sunset) + 6 ? 'Sunset' : t < toMin(day.dusk) ? 'Blue hour' : 'Night'
const exposureAt = (t: number) => [...frames].reverse().find((f) => toMin(f.time) <= t)?.exposure ?? 'f/8 · 1/500 · ISO 100'
const countAt = (t: number) => frames.filter((f) => toMin(f.time) <= t).length
const STILL = toMin(day.sunset)

// Deterministic scenery (the prerender and the client must draw the same picture).
const TOWERS: [number, number, number][] = Array.from({ length: 22 }, (_, i) => {
  const w = 22 + ((i * 37) % 24)
  const h = 24 + ((i * 53) % 70) + (i > 6 && i < 14 ? 40 : 0)
  return [i * 36 + ((i * 13) % 9), 150 - h, w]
})
const WINDOWS = TOWERS.flatMap(([x, top, w]) => {
  const out: [number, number][] = []
  for (let r = 0; top + 9 + r * 13 < 144; r++) for (let c = 0; c < Math.floor((w - 8) / 10); c++) if ((r * 7 + c * 3 + x) % 5 > 2) out.push([x + 5 + c * 10, top + 9 + r * 13])
  return out
})
const STARS = Array.from({ length: 64 }, (_, i) => ({ x: (i * 397 + 53) % 1600, y: 10 + ((i * 211) % 330), r: i % 7 === 0 ? 1.6 : i % 3 === 0 ? 1.1 : 0.8 }))
/** A ridge that repeats every 1600 units, so translating its 3200-wide strip by 50% loops seamlessly. */
const ridge = (base: number, amp: number, seed: number) => {
  const pts = Array.from({ length: 9 }, (_, i) => [i * 200, base - amp * (0.5 + 0.5 * Math.sin(i * 1.7 + seed) * Math.cos(i * 0.6 + seed))])
  pts[8][1] = pts[0][1]
  const first = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y.toFixed(1)}`).join('')
  const second = pts.slice(1).map(([x, y]) => `L${x + 1600} ${y.toFixed(1)}`).join('')
  return `${first}${second}L3200 140L0 140Z`
}
const FAR_RIDGE = ridge(96, 70, 0.4)
const NEAR_RIDGE = ridge(124, 40, 2.1)
const ROAD_DASH = 84

const sky = (stops: [string, number][]) => ({ background: `linear-gradient(180deg, ${stops.map(([c, k]) => `${c} calc(var(--horizon) * ${k})`).join(', ')})` })
const SKIES = {
  golden: sky([['#1d1838', 0], ['#4a2e4c', 0.52], ['#a4554a', 0.81], ['#e39352', 0.95], ['#f2b768', 1]]),
  sunset: sky([['#141633', 0], ['#3d2550', 0.45], ['#92385a', 0.74], ['#e0603f', 0.91], ['#f39a45', 1]]),
  blue: sky([['#070d24', 0], ['#132258', 0.52], ['#2f3f86', 0.78], ['#6a5c96', 0.92], ['#b07a8c', 1]]),
  night: sky([['#04060d', 0], ['#080d22', 0.69], ['#121a3d', 0.9], ['#1a2147', 1]]),
}

export function InterestsSection() {
  const root = useRef<HTMLElement>(null)
  const reduce = useReducedMotionSafe()
  const scrub = useHydrated() && !reduce
  // The globe image and the atlas load only as the finale approaches.
  const [near, setNear] = useState(false)

  useEffect(() => {
    if (!scrub || near || !root.current) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '150% 0px' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [scrub, near])

  useEffect(() => {
    if (!scrub || !near || !root.current) return
    let revert: (() => void) | undefined
    let cancelled = false
    loadMotion().then(({ gsap }) => {
      const el = root.current
      if (cancelled || !el) return
      const one = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(`[data-j="${s}"]`)!
      const all = (s: string) => el.querySelectorAll<HTMLElement>(`[data-j="${s}"]`)
      const read = (s: string) => el.querySelector<HTMLElement>(`[data-r="${s}"]`)!
      const out = { time: read('time'), phase: read('phase'), kelvin: read('kelvin'), exposure: read('exposure'), count: read('count') }
      const route = one<SVGPathElement>('route')
      const plane = one<SVGGElement>('plane')
      const routeLength = route.getTotalLength()
      const farRidge = one('far')
      const nearRidge = one('near')
      const dashes = one('dashes')
      const bob = one('car-bob')
      const spokes = all('spoke')

      // Progress of each strand: the flight (f), the afternoon's light (l) and the road travelled (u).
      const state = { f: 0, l: 0, u: 0 }
      const last = { f: -1, minute: -1, u: -1 }
      const render = () => {
        if (state.f !== last.f) {
          last.f = state.f
          const d = state.f * routeLength
          const head = route.getPointAtLength(d)
          const a = route.getPointAtLength(Math.max(0, d - 1))
          const b = route.getPointAtLength(Math.min(routeLength, d + 1))
          route.setAttribute('stroke-dashoffset', String(1 - state.f))
          plane.setAttribute('transform', `translate(${head.x.toFixed(1)} ${head.y.toFixed(1)}) rotate(${((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI).toFixed(1)})`)
        }
        const t = START + state.l * SPAN
        const minute = Math.floor(t)
        if (minute !== last.minute) {
          last.minute = minute
          out.time.textContent = clock(t)
          out.phase.textContent = phaseAt(t)
          out.kelvin.textContent = kelvinLabel(t)
          out.exposure.textContent = exposureAt(t)
          out.count.textContent = `${countAt(t)}/${frames.length}`
        }
        if (state.u !== last.u) {
          last.u = state.u
          // Compositor-only: the ridges loop on half their width, the dashes on their own period.
          farRidge.style.transform = `translate3d(${(-(state.u * 30) % 50).toFixed(2)}%, 0, 0)`
          nearRidge.style.transform = `translate3d(${(-(state.u * 90) % 50).toFixed(2)}%, 0, 0)`
          const travelled = state.u * 5200
          dashes.style.transform = `translate3d(${(-(travelled % ROAD_DASH)).toFixed(1)}px, 0, 0)`
          bob.style.transform = `translate3d(0, ${(Math.sin(state.u * 260) * 0.6).toFixed(2)}px, 0)`
          const turn = ((travelled / (2 * Math.PI * WHEEL_R)) * 360) % 360
          spokes.forEach((s) => s.setAttribute('transform', `rotate(${turn.toFixed(1)})`))
        }
      }

      const mm = gsap.matchMedia(el)
      revert = () => mm.revert()
      mm.add({ held: HELD, free: `not all and ${HELD}`, wide: WIDE }, (c) => {
        const held = Boolean(c.conditions?.held)
        const wide = Boolean(c.conditions?.wide)
        // The road and the car belong to the held journey; elsewhere the prints have the ground to themselves.
        el.dataset.mode = held ? 'held' : 'free'
        last.f = last.minute = last.u = -1
        const sel = (s: string) => all(s)
        const [L0, L1] = held ? SEQ.light : [0, 1]
        const L = (t: string) => L0 + at(t) * (L1 - L0)
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          onUpdate: render,
          scrollTrigger: { trigger: el, start: held ? (wide ? 'top 65%' : 'top 25%') : 'top 80%', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true },
        })

        // The afternoon: sky, sun, city and the light meter, shared by both modes.
        tl.fromTo(state, { l: 0 }, { l: 1, duration: L1 - L0 }, L0)
          .fromTo(sel('sky-sunset'), { opacity: 0 }, { opacity: 1, duration: L('16:28') - L('16:04') }, L('16:04'))
          .fromTo(sel('sky-blue'), { opacity: 0 }, { opacity: 1, duration: L('16:50') - L('16:34') }, L('16:34'))
          .fromTo(sel('sky-night'), { opacity: 0 }, { opacity: 1, duration: L('17:12') - L('16:58') }, L('16:58'))
          .fromTo(sel('sun'), { y: () => -innerHeight * (wide ? 0.3 : 0.16) }, { y: () => innerHeight * 0.05, duration: L('16:31') - L0 }, L0)
          .fromTo(sel('sun-warm'), { opacity: 0 }, { opacity: 1, duration: L('16:24') - L('15:52') }, L('15:52'))
          .fromTo(sel('stars'), { opacity: 0 }, { opacity: 1, duration: L('17:10') - L('16:48') }, L('16:48'))
          .fromTo(sel('windows'), { opacity: 0.06 }, { opacity: 1, duration: L('17:04') - L('16:38') }, L('16:38'))
          .fromTo(sel('beam'), { opacity: 0 }, { opacity: 1, duration: L('16:52') - L('16:40') }, L('16:40'))
          .fromTo(sel('marker'), { xPercent: 0, x: 0 }, { xPercent: 100, x: 0, duration: L1 - L0 }, L0)

        if (!held) {
          // Short screens: the road and the light run as the section scrolls in; the prints are already out.
          tl.fromTo(state, { u: 0 }, { u: 1, duration: 1 }, 0).set(sel('atlas'), { autoAlpha: 0 }, 0)
          render()
          return () => delete el.dataset.mode
        }

        const d = (r: readonly [number, number]) => r[1] - r[0]
        const globe = one('globe')
        const us = one('us')
        gsap.set(us, { transformOrigin: `${US_NYC_AT.x * 100}% ${US_NYC_AT.y * 100}%`, transformPerspective: 1100 })
        gsap.set(globe, { transformOrigin: `${GLOBE_NYC.x * 100}% ${GLOBE_NYC.y * 100}%` })
        // The US outline starts where New York sits on the diving globe, at the globe's scale.
        const fromGlobe = () => {
          const gx = globe.offsetLeft + globe.offsetWidth * GLOBE_NYC.x
          const gy = globe.offsetTop + globe.offsetHeight * GLOBE_NYC.y
          const ux = us.offsetLeft + us.offsetWidth * US_NYC_AT.x
          const uy = us.offsetTop + us.offsetHeight * US_NYC_AT.y
          return { x: gx - ux, y: gy - uy, scale: ((60 / 440) * globe.offsetWidth * 2.4) / (us.offsetWidth * 0.9) }
        }

        // 1 · Flight: Vizag to New York.
        tl.fromTo(state, { f: 0 }, { f: 1, duration: d(SEQ.flight), ease: 'sine.inOut' }, SEQ.flight[0])
          .fromTo(sel('atlas'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.08 }, SEQ.descent[0] + 0.01)
          .fromTo(sel('flight-label'), { opacity: 1 }, { opacity: 0, duration: 0.03 }, SEQ.zoom[0])
          // 2 · Arrival: the globe dives toward New York and hands over to the United States.
          .fromTo(globe, { scale: 1 }, { scale: 4, duration: d(SEQ.zoom), ease: 'power2.in' }, SEQ.zoom[0])
          .fromTo(globe, { opacity: 1 }, { opacity: 0, duration: 0.04 }, SEQ.zoom[0] + 0.045)
          .fromTo(
            us,
            { x: () => fromGlobe().x, y: () => fromGlobe().y, scale: () => fromGlobe().scale, opacity: 0 },
            { x: 0, y: 0, scale: 1, opacity: 1, duration: d(SEQ.us), ease: 'power2.out' },
            SEQ.us[0],
          )
          .fromTo(sel('arrive'), { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 0.05, ease: 'power2.out' }, SEQ.us[0] + 0.03)
          .fromTo(sel('pin'), { scale: 0.4, opacity: 1, svgOrigin: '0 0' }, { scale: 3, opacity: 0, duration: 0.04, ease: 'power2.out' }, SEQ.us[1])
          // 3 · Descent: the map tips back into the horizon; the road and the city rise into golden hour.
          .to(us, { rotationX: 68, yPercent: 32, scale: 1.15, opacity: 0, duration: d(SEQ.descent), ease: 'power2.in' }, SEQ.descent[0])
          .fromTo(sel('land'), { y: () => innerHeight * 0.18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.08, ease: 'power2.out' }, SEQ.descent[0] + 0.03)
          .fromTo(state, { u: 0 }, { u: 1, duration: SEQ.memories[1] - SEQ.descent[1] }, SEQ.descent[1] - 0.02)
          .fromTo(sel('car'), { x: () => -innerWidth * 0.4 }, { x: 0, duration: 0.06, ease: 'power2.out' }, SEQ.descent[1] - 0.01)
          .to(sel('car'), { x: () => innerWidth * 1.1, duration: 0.07, ease: 'power2.in' }, SEQ.memories[0])
          // 4 · Light: the viewfinder frames the drive; each frame is a shutter press.
          .fromTo(sel('vf'), { autoAlpha: 0, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: 0.03, ease: 'power2.out' }, L0 - 0.02)
          .to(sel('vf'), { autoAlpha: 0, scale: 1.02, duration: 0.025 }, L1 + 0.005)
        frames.forEach((f) => {
          const c = L(f.time)
          tl.fromTo(sel('vf-focus'), { opacity: 0 }, { opacity: 1, duration: 0.006, immediateRender: false }, c - 0.012)
            .to(sel('vf-focus'), { opacity: 0, duration: 0.012 }, c + 0.01)
            .fromTo(sel('vf-blink'), { opacity: 0 }, { opacity: 0.8, duration: 0.004, ease: 'power2.in', immediateRender: false }, c - 0.004)
            .to(sel('vf-blink'), { opacity: 0, duration: 0.014, ease: 'power2.out' }, c)
        })
        // 5 · Memories: night settles, the captured prints rise and develop, and the page closes.
        tl.fromTo(sel('veil'), { opacity: 0 }, { opacity: 1, duration: 0.05 }, SEQ.memories[0])
          .fromTo(sel('keepers'), { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.045, ease: 'power3.out' }, SEQ.memories[0] + 0.01)
        frames.forEach((_, i) => {
          tl.fromTo(el.querySelector(`[data-dev="${i}"]`), { opacity: 0.86 }, { opacity: 0, duration: 0.03, ease: 'power1.out' }, SEQ.memories[0] + 0.035 + i * 0.012)
        })
        tl.fromTo(sel('fade'), { opacity: 0.35 }, { opacity: 1, duration: d(SEQ.out) }, SEQ.out[0])
        render()
        return () => delete el.dataset.mode
      })
    })
    return () => {
      cancelled = true
      revert?.()
    }
  }, [scrub, near])

  const ticks = Array.from({ length: SPAN / 5 + 1 }, (_, i) => i * 5)
  const band = (a: string, b: string) => ({ left: `${at(a) * 100}%`, width: `${(at(b) - at(a)) * 100}%` })
  const illustrated = frames.some((f) => !f.src)
  const meta = 'font-mono text-[0.56rem] tracking-[0.14em] text-[#e6ddd0] uppercase'

  return (
    <section ref={root} id="interests" aria-labelledby="interests-title" className="finale relative isolate text-[#f2ede4]">
      <div className="sr-only">
        <p>A journey closes the page: a flight from Visakhapatnam (Vizag), India, to New York, then one late-November afternoon on the road, from golden hour to city lights. Four moments along the way:</p>
        <ul>
          {frames.map((f) => (
            <li key={f.id}>
              {f.title} at {f.time}
            </li>
          ))}
        </ul>
      </div>

      <div className="finale-stage relative isolate overflow-hidden">
        {/* The scene. Layers only fade or move; nothing re-lays out while scrolling. The composition per
            breakpoint lives in these custom properties. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 [--carw:clamp(6.5rem,26vw,9rem)] [--carx:5%] [--gs:min(64vw,30svh)] [--gx:50%] [--gy:61%] [--horizon:64%] [--road:90%] [--uw:86vw] lg:[--carw:clamp(9rem,13vw,13rem)] lg:[--carx:12%] lg:[--gs:min(42svh,30vw)] lg:[--gx:77%] lg:[--gy:33%] lg:[--horizon:47%] lg:[--road:67%] lg:[--uw:min(38vw,64svh)]"
        >
          <div className="absolute inset-0" style={SKIES.golden} />
          <div data-j="sky-sunset" className="absolute inset-0" style={SKIES.sunset} />
          <div data-j="sky-blue" className="absolute inset-0 opacity-0" style={SKIES.blue} />
          <div data-j="sky-night" className="absolute inset-0 opacity-0" style={SKIES.night} />
          <svg data-j="stars" viewBox="0 0 1600 360" preserveAspectRatio="xMidYMin slice" className="absolute inset-x-0 top-0 h-[var(--horizon)] w-full opacity-0">
            {STARS.map((s) => (
              <circle key={`${s.x}-${s.y}`} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity="0.8" />
            ))}
          </svg>
          <div data-j="sun" className="absolute top-[var(--horizon)] left-[74%] size-0">
            <span className="absolute -top-[8rem] -left-[8rem] size-[16rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_236_190/0.55),rgb(255_196_120/0.18)_55%,transparent)]" />
            <span className="absolute -top-[1.4rem] -left-[1.4rem] size-[2.8rem] rounded-full bg-[#fff1cf]" />
            <span data-j="sun-warm" className="absolute -top-[1.4rem] -left-[1.4rem] size-[2.8rem] rounded-full bg-[#ffb36b]" />
          </div>

          {/* The land: ridges, the city ahead, the ground, the road and the car. */}
          <div data-j="land" className="absolute inset-0">
            <div className="absolute inset-x-0 bottom-[calc(100%-var(--horizon))] h-[clamp(3rem,9vw,7.5rem)] overflow-hidden">
              <svg data-j="far" viewBox="0 0 3200 140" preserveAspectRatio="none" className="absolute inset-y-0 left-0 h-full w-[200%]">
                <path d={FAR_RIDGE} fill="#3a2a4f" />
              </svg>
            </div>
            <svg viewBox="0 0 800 150" preserveAspectRatio="xMaxYMax meet" className="absolute right-0 bottom-[calc(100%-var(--horizon)-1px)] h-[clamp(3.5rem,8vw,7rem)] w-[min(62%,52rem)]">
              <g fill="#0d0c1c">
                {TOWERS.map(([x, top, w]) => (
                  <rect key={x} x={x} y={top} width={w} height={150 - top} />
                ))}
              </g>
              <g data-j="windows" fill="#ffd38a" opacity="0.06">
                {WINDOWS.map(([x, y]) => (
                  <rect key={`${x}-${y}`} x={x} y={y} width="3" height="4" opacity="0.85" />
                ))}
              </g>
            </svg>
            <div className="absolute inset-x-0 top-[var(--horizon)] bottom-0 bg-[linear-gradient(180deg,#22182f,#0d0b16_70%)]" />
            <div className="absolute inset-x-0 top-[calc(var(--horizon)-1px)] h-[clamp(1.5rem,4vw,3.25rem)] overflow-hidden">
              <svg data-j="near" viewBox="0 0 3200 140" preserveAspectRatio="none" className="absolute inset-y-0 left-0 h-full w-[200%] -scale-y-100 opacity-70">
                <path d={NEAR_RIDGE} fill="#2a1f3c" />
              </svg>
            </div>
            <div data-j="road" className="absolute inset-x-0 top-[var(--road)] h-[clamp(1.6rem,3.2vw,2.6rem)] -translate-y-1/2 overflow-hidden border-y border-[#2f2a40] bg-[#14131f]">
              <div
                data-j="dashes"
                className="absolute top-1/2 left-0 h-[3px] w-[calc(100%+84px)] -translate-y-1/2"
                style={{ background: `repeating-linear-gradient(90deg, #e9b44c 0 34px, transparent 34px ${ROAD_DASH}px)` }}
              />
            </div>
            <div data-j="car" className="absolute top-[var(--road)] left-[var(--carx)] w-[var(--carw)]">
              <div data-j="beam" className="absolute top-[-34%] left-[86%] h-[58%] w-[180%] bg-[linear-gradient(90deg,rgb(255_226_160/0.5),transparent)] opacity-0 [clip-path:polygon(0_40%,100%_0,100%_100%,0_60%)]" />
              <div className="-translate-y-[84%]">
                <div data-j="car-bob">
                  <Car />
                </div>
              </div>
            </div>
          </div>

          {/* The atlas: the flight and the arrival, over a night-blue sky. Held mode only. */}
          {scrub && near && (
            <div data-j="atlas" className="invisible absolute inset-0 bg-[radial-gradient(120%_90%_at_70%_30%,#16205a,#0a0f2c_60%,#070a1d)] opacity-0">
              <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
                {STARS.map((s) => (
                  <circle key={`a${s.x}-${s.y}`} cx={s.x} cy={s.y * 2.4} r={s.r} fill="#fff" opacity="0.55" />
                ))}
              </svg>
              <div data-j="globe" className="absolute top-[calc(var(--gy)-var(--gs)/2)] left-[calc(var(--gx)-var(--gs)/2)] size-[var(--gs)]">
                <Globe />
              </div>
              <p data-j="flight-label" className={`absolute top-[calc(var(--gy)+var(--gs)/2+0.75rem)] left-[var(--gx)] -translate-x-1/2 ${meta}`}>
                {finale.flight}
              </p>
              <div data-j="us" className="absolute top-[calc(var(--gy)-var(--uw)*0.3128)] left-[calc(var(--gx)-var(--uw)/2)] w-[var(--uw)] opacity-0">
                <UsOutline />
              </div>
            </div>
          )}

          <div data-j="veil" className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgb(6_6_16/0.7)_70%)] opacity-0" />
          <div className="absolute inset-x-0 top-0 h-[12%] bg-linear-to-b from-bg to-transparent" />
          <div data-j="fade" className="absolute inset-x-0 bottom-0 h-[16%] bg-linear-to-t from-bg to-transparent" />
        </div>

        <div className="container-x grid min-h-[100svh] grid-rows-[auto_1fr] gap-x-10 gap-y-6 pt-[max(6rem,14svh)] pb-[max(3rem,6svh)] lg:grid-cols-12">
          <header className="lg:col-span-6">
            <p className="eyebrow mb-4 flex items-center gap-3 text-[#e6ddd0]">
              <span className="text-[#e9b44c]">06</span>
              <span aria-hidden="true" className="h-px w-8 bg-[#f2ede4]/30" />
              Off the clock
            </p>
            <h2 id="interests-title" data-split="words" className="display max-w-[15ch] text-[clamp(2.4rem,5.2vw,5rem)] text-[#f2ede4]">
              {finale.heading} <em className="text-[#f2b768]">{finale.emphasis}</em>
            </h2>
            <p className="mt-4 max-w-[36ch] text-[1.05rem] leading-relaxed text-[#ece4d8] sm:text-lg">{finale.body}</p>
            <p className="mt-3 font-mono text-[0.66rem] tracking-[0.06em] text-[#e6ddd0]">
              {finale.route.from} <span className="text-[#e9b44c]">→</span> {finale.route.to}
            </p>
          </header>

          {/* The viewfinder: the light meter lives inside the camera. Held mode only. */}
          <div data-j="vf" aria-hidden="true" className="invisible col-start-1 row-start-2 self-start opacity-0 lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:self-center">
            <div className="relative aspect-[16/10] w-full">
              {['top-0 left-0 border-t border-l', 'top-0 right-0 border-t border-r', 'bottom-0 left-0 border-b border-l', 'bottom-0 right-0 border-r border-b'].map((c) => (
                <span key={c} className={`absolute size-6 border-[#fffaf0]/90 ${c}`} />
              ))}
              <span className="absolute top-1/2 left-1/2 h-7 w-11 -translate-x-1/2 -translate-y-1/2 border border-[#fffaf0]/60" />
              <span data-j="vf-focus" className="absolute top-1/2 left-1/2 h-7 w-11 -translate-x-1/2 -translate-y-1/2 border-2 border-[#e9b44c] opacity-0" />
              <span data-j="vf-blink" className="absolute inset-0 bg-[radial-gradient(closest-side,rgb(7_7_12/0.5),rgb(7_7_12/0.95))] opacity-0" />
              <div className="absolute top-3 left-3.5 [text-shadow:0_1px_8px_rgb(0_0_0/0.6)]">
                <p data-r="time" className="display text-[clamp(1.8rem,3vw,2.5rem)] leading-none tabular-nums">
                  {clock(STILL)}
                </p>
                <p data-r="phase" className="display mt-1 text-[1.15rem] leading-none text-[#f6c47a] italic">
                  {phaseAt(STILL)}
                </p>
              </div>
              <p className={`absolute top-3.5 right-4 ${meta}`}>
                <span data-r="count">{countAt(STILL)}/4</span>
              </p>
              <div className={`absolute inset-x-0 bottom-0 flex justify-between gap-3 bg-linear-to-t from-[#070612]/75 to-transparent px-3.5 pt-6 pb-2.5 ${meta}`}>
                <span data-r="kelvin">{kelvinLabel(STILL)}</span>
                <span data-r="exposure" className="text-right">
                  {exposureAt(STILL)}
                </span>
              </div>
            </div>
            {/* The afternoon as a ruler: golden and blue hour, each frame's moment, and now. */}
            <div className="relative mt-3 h-4">
              <div className="absolute inset-x-0 top-1.5 h-1 rounded-full bg-[#f2ede4]/15" />
              <div className="absolute top-1.5 h-1 rounded-full bg-[#e9b44c]/80" style={band(day.goldenFrom, day.sunset)} />
              <div className="absolute top-1.5 h-1 rounded-full bg-[#7c9bff]/80" style={band(day.sunset, day.dusk)} />
              {ticks.map((m) => (
                <span key={m} className={`absolute top-3 w-px bg-[#f2ede4]/30 ${m % 30 === 0 ? 'h-1.5' : 'h-1'}`} style={{ left: `${(m / SPAN) * 100}%` }} />
              ))}
              {frames.map((f) => (
                <span key={f.id} className="absolute top-[0.2rem] -ml-[0.22rem] size-[0.45rem] rotate-45 border border-[#f2ede4] bg-[#e9b44c]" style={{ left: `${at(f.time) * 100}%` }} />
              ))}
              <div data-j="marker" className="absolute inset-0" style={{ transform: `translateX(${at(day.sunset) * 100}%)` }}>
                <span className="absolute -top-1 -ml-px h-5 w-0.5 rounded-full bg-[#fffaf0] shadow-[0_0_8px_#f2b768]" />
              </div>
            </div>
          </div>

          {/* Memories: what the camera kept, and the sign-off. */}
          <div data-j="keepers" className="col-start-1 row-start-2 self-end lg:col-span-12">
            <p className="display text-center text-[clamp(1.5rem,2.6vw,2.4rem)] leading-tight text-[#f2ede4]">
              {finale.closing} <em className="text-[#f2b768]">{finale.closingEmphasis}</em>
            </p>
            <ol className="mx-auto mt-5 grid w-full max-w-[min(100%,110svh)] grid-cols-4 gap-2.5 sm:gap-5">
              {frames.map((f, i) => (
                <li key={f.id} style={{ '--tilt': `${[-2, 1.5, -1, 2][i]}deg` } as CSSProperties} className="[transform:rotate(var(--tilt))]">
                  <LightStudy frame={f} index={i} />
                </li>
              ))}
            </ol>
            {illustrated && <p className="mt-4 text-center font-mono text-[0.6rem] tracking-[0.08em] text-[#d8cfc2]">{finale.illustrationNote}</p>}
          </div>
        </div>
      </div>
    </section>
  )
}
