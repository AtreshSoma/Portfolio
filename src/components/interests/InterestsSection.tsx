import { useEffect, useRef, type CSSProperties } from 'react'
import { useHydrated } from '../../hooks/useHydrated'
import { useReducedMotionSafe } from '../../hooks/useReducedMotionSafe'
import { loadMotion } from '../../motion/runtime'
import { Polaroid, type Snap } from './Polaroid'

// Ends with the banner fully in frame, so the last image of the page is the thank-you.
const PLANE_PATH = 'M-300 600 C 220 540, 640 548, 920 566 S 1240 540, 1330 530'
// Phones crop the scene's sides, so the flight ends nearer the centre there.
const PLANE_PATH_PORTRAIT = 'M200 640 C 420 590, 640 600, 820 590 S 960 560, 1010 548'
const ROAD_PATH = 'M-60 812 C 180 780, 300 736, 520 748 S 900 816, 1120 784 S 1420 730, 1680 752'
const SNAPS: { snap: Snap; caption: string; at: number; tilt: number }[] = [
  { snap: 'mountains', caption: 'Mountains', at: 0.2, tilt: -6 },
  { snap: 'coast', caption: 'Coastlines', at: 0.38, tilt: 4 },
  { snap: 'golden', caption: 'Golden hour', at: 0.56, tilt: -3 },
  { snap: 'city', caption: 'City lights', at: 0.74, tilt: 6 },
]
// Deterministic star field (no randomness: the prerender and the client must match).
const STARS = Array.from({ length: 44 }, (_, i) => ({ x: (i * 397) % 1600, y: 200 + ((i * 211) % 240), r: i % 5 === 0 ? 2.4 : 1.3 }))
const INK = '#1b1a17'

/**
 * The finale: one storybook scene that closes the page. Scroll drives the day: a bright morning
 * turns to golden hour and then dusk, the sun sets behind the mountains, a balloon rises, a car
 * winds along the road, the camera snaps four polaroids, the city lights up and a plane tows a
 * thank-you banner across the sky. Fully scroll-linked (nothing autoplays) and reversible.
 * Prerendered HTML, no-JS and reduced motion show a still golden-hour postcard.
 */
export function InterestsSection() {
  const outer = useRef<HTMLDivElement>(null)
  const plane = useRef<SVGGElement>(null)
  const car = useRef<SVGGElement>(null)
  const planePath = useRef<SVGPathElement>(null)
  const roadPath = useRef<SVGPathElement>(null)
  const reduce = useReducedMotionSafe()
  const hydrated = useHydrated()
  const scrub = hydrated && !reduce

  useEffect(() => {
    if (!scrub || !outer.current) return
    let ctx: { revert: () => void } | undefined
    let cancelled = false
    loadMotion().then(({ gsap }) => {
      if (cancelled || !outer.current) return
      const pp = planePath.current!
      const rp = roadPath.current!
      const box = pp.ownerSVGElement?.getBoundingClientRect()
      if (box && box.height > box.width) pp.setAttribute('d', PLANE_PATH_PORTRAIT)
      const pLen = pp.getTotalLength()
      const rLen = rp.getTotalLength()
      const follow = (el: SVGGElement | null, path: SVGPathElement, len: number, t: number) => {
        const a = path.getPointAtLength(t * len)
        const b = path.getPointAtLength(Math.min(len, t * len + 2))
        el?.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI).toFixed(1)})`)
      }
      ctx = gsap.context(() => {
        const s = { plane: 0, car: 0 }
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: outer.current, start: 'top top', end: 'bottom bottom', scrub: 1 },
        })
        tl.fromTo('[data-f="gold"]', { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.2)
          .fromTo('[data-f="dusk"]', { opacity: 0 }, { opacity: 1, duration: 0.32 }, 0.58)
          .fromTo('[data-f="sun"]', { y: -40 }, { y: 400, duration: 0.85 }, 0)
          .fromTo('[data-f="stars"]', { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.75)
          .fromTo('[data-f="moon"]', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.25 }, 0.72)
          .fromTo('[data-f="lights"]', { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.68)
          .fromTo('[data-f="cloud-a"]', { x: 120 }, { x: -260, duration: 1 }, 0)
          .fromTo('[data-f="cloud-b"]', { x: 60 }, { x: -140, duration: 1 }, 0)
          .fromTo('[data-f="far"]', { x: 20 }, { x: -30, duration: 1 }, 0)
          .fromTo('[data-f="near"]', { x: 40 }, { x: -60, duration: 1 }, 0)
          .fromTo('[data-f="balloon"]', { x: 0, y: 200 }, { x: 70, y: -110, duration: 1 }, 0)
          .fromTo('[data-f="birds"]', { x: -200, y: 30 }, { x: 260, y: -20, duration: 1 }, 0)
          .fromTo(s, { car: 0.02 }, { car: 0.96, duration: 1, onUpdate: () => follow(car.current, rp, rLen, s.car) }, 0)
          .fromTo(s, { plane: 0 }, { plane: 1, duration: 0.38, ease: 'power1.out', onUpdate: () => follow(plane.current, pp, pLen, s.plane) }, 0.56)
        SNAPS.forEach((sn, i) => {
          tl.fromTo(`[data-snap="${i}"]`, { opacity: 0, y: -30, scale: 0.85, rotate: sn.tilt * -3 }, { opacity: 1, y: 0, scale: 1, rotate: sn.tilt, duration: 0.07, ease: 'back.out(1.8)' }, sn.at)
            .to('[data-f="flash"]', { opacity: 1, duration: 0.01 }, sn.at - 0.012)
            .to('[data-f="flash"]', { opacity: 0, duration: 0.02 }, sn.at)
        })
        tl.to({}, { duration: 0.05 }, 1)
        // Start positions (onUpdate has not run yet before each tween begins).
        follow(plane.current, pp, pLen, 0)
        follow(car.current, rp, rLen, 0.02)
      }, outer)
    })
    return () => {
      cancelled = true
      ctx?.revert()
    }
  }, [scrub])

  return (
    <section id="interests" aria-labelledby="interests-title" className="pt-10">
      <div ref={outer} className={scrub ? 'relative h-[280svh] [@media(max-aspect-ratio:1/1)]:h-[220svh]' : 'relative'}>
        <div className={`${scrub ? 'sticky top-0 h-svh' : ''} flex flex-col pt-24 pb-6`}>
          <div className="container-x">
            <p className="eyebrow text-ink-3">Off the clock</p>
            <h2 id="interests-title" className="display mt-3 max-w-[24ch] text-[clamp(2rem,4vw,3.6rem)] text-ink">
              When I log off, I go <em className="text-gold-ink">looking for the light.</em>
            </h2>
            <p className="mt-3 max-w-xl text-ink-2">Travel and photography: new places, good light, and the patience to wait for the right frame.</p>
          </div>

          <div className="container-x mt-6 min-h-0 flex-1">
            <div className="relative h-full min-h-[22rem] overflow-hidden rounded-[1.75rem] border border-line">
              <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" role="img" aria-label="Illustrated landscape: a day turning to dusk over mountains, hills and a city, with a balloon, a car on a winding road and a plane towing a thank-you banner">
                <defs>
                  <linearGradient id="f-day" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#6fbfff" />
                    <stop offset="1" stopColor="#d6efff" />
                  </linearGradient>
                  <linearGradient id="f-gold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#ff8f63" />
                    <stop offset="0.6" stopColor="#ffc075" />
                    <stop offset="1" stopColor="#ffe3a3" />
                  </linearGradient>
                  <linearGradient id="f-dusk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#131c45" />
                    <stop offset="0.55" stopColor="#2c3c7c" />
                    <stop offset="1" stopColor="#e06f58" />
                  </linearGradient>
                  <radialGradient id="f-sun" cx="50%" cy="50%" r="50%">
                    <stop offset="0" stopColor="#fff4c2" />
                    <stop offset="0.5" stopColor="#ffd34d" />
                    <stop offset="1" stopColor="#ffd34d" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Sky: day, golden hour, dusk. Golden hour is the static default. */}
                <rect width="1600" height="900" fill="url(#f-day)" />
                <rect data-f="gold" width="1600" height="900" fill="url(#f-gold)" />
                <rect data-f="dusk" width="1600" height="900" fill="url(#f-dusk)" opacity="0" />
                <g data-f="stars" opacity="0" fill="#fff">
                  {STARS.map((st, i) => (
                    <circle key={i} cx={st.x} cy={st.y} r={st.r} />
                  ))}
                </g>
                <g data-f="moon" opacity="0">
                  <circle cx="250" cy="330" r="30" fill="#fff3c4" />
                  <circle cx="264" cy="321" r="26" fill="#22306a" />
                </g>

                <g data-f="sun" style={{ transform: 'translateY(180px)' }}>
                  <circle cx="1010" cy="300" r="150" fill="url(#f-sun)" />
                  <circle cx="1010" cy="300" r="66" fill="#ffd34d" stroke="#ffb72e" strokeWidth="4" />
                </g>

                <g data-f="cloud-b" fill="#fff" opacity="0.9">
                  <g transform="translate(1180 330)">
                    <circle cx="0" cy="0" r="30" /><circle cx="36" cy="-12" r="38" /><circle cx="78" cy="2" r="28" /><rect x="-10" y="0" width="100" height="28" rx="14" />
                  </g>
                  <g transform="translate(80 400) scale(0.8)">
                    <circle cx="0" cy="0" r="30" /><circle cx="36" cy="-12" r="38" /><circle cx="78" cy="2" r="28" /><rect x="-10" y="0" width="100" height="28" rx="14" />
                  </g>
                </g>

                <g data-f="birds" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" style={{ transform: 'translate(60px, 0px)' }}>
                  <path d="M640 380 q12 -12 24 0 q12 -12 24 0" />
                  <path d="M700 410 q9 -9 18 0 q9 -9 18 0" />
                  <path d="M610 425 q8 -8 16 0 q8 -8 16 0" />
                </g>

                {/* Far mountains with snow caps */}
                <g data-f="far">
                  <path d="M-60 560 L170 360 L300 470 L470 290 L630 470 L770 350 L920 500 L1060 330 L1220 480 L1360 370 L1520 470 L1700 400 V900 H-60Z" fill="#5b7bd6" />
                  <path d="M436 326 L470 290 L504 326 L486 320 L470 334 L454 320Z M1026 366 L1060 330 L1094 366 L1076 360 L1060 374 L1044 360Z M138 388 L170 360 L202 388 L186 384 L170 396 L154 384Z M1330 396 L1360 370 L1390 396 L1374 392 L1360 404 L1346 392Z" fill="#fff" />
                </g>

                {/* Hot-air balloon */}
                <g data-f="balloon" style={{ transform: 'translate(40px, 30px)' }}>
                  <g transform="translate(400 470)" stroke={INK} strokeWidth="2.5">
                    <path d="M0 -70 C46 -70 62 -30 46 4 C34 26 14 34 10 46 H-10 C-14 34 -34 26 -46 4 C-62 -30 -46 -70 0 -70Z" fill="#ff7a59" />
                    <path d="M0 -70 C18 -60 20 10 10 46 H-10 C-20 10 -18 -60 0 -70Z" fill="#ffd34d" />
                    <line x1="-10" y1="46" x2="-8" y2="62" /><line x1="10" y1="46" x2="8" y2="62" />
                    <rect x="-12" y="62" width="24" height="16" rx="3" fill="#a36a35" />
                  </g>
                </g>

                {/* Near mountains */}
                <g data-f="near">
                  <path d="M-80 650 L200 480 L380 600 L570 460 L780 620 L960 510 L1140 630 L1320 530 L1480 620 L1700 560 V900 H-80Z" fill="#2f9e8f" />
                </g>

                {/* City on the right; its windows light up at dusk */}
                <g>
                  {[[960, 572, 46], [1012, 532, 40], [1058, 600, 34], [1098, 512, 52], [1156, 572, 40], [1202, 542, 46], [1254, 600, 50]].map(([x, y, w]) => (
                    <g key={x}>
                      <rect x={x} y={y} width={w} height={720 - y} fill="#2c3e7a" stroke={INK} strokeWidth="2" />
                      <g data-f="lights" opacity="0" fill="#ffd36b">
                        {Array.from({ length: Math.floor((700 - y) / 22) }, (_, r) =>
                          [0, 1].map((c) => <rect key={`${r}-${c}`} x={x + 8 + c * (w / 2 - 4)} y={y + 12 + r * 22} width="8" height="9" opacity={(r + c + x) % 3 ? 1 : 0.35} />),
                        )}
                      </g>
                    </g>
                  ))}
                </g>

                {/* Hills, trees and the road */}
                <path d="M-40 704 C200 640 420 652 620 690 S1000 660 1220 690 S1500 650 1660 672 V900 H-40Z" fill="#7fd39a" />
                {[[120, 690], [228, 674], [560, 682], [690, 690], [1420, 676], [1520, 668]].map(([x, y]) => (
                  <g key={x} stroke={INK} strokeWidth="2.5">
                    <rect x={x - 4} y={y - 6} width="8" height="26" fill="#8a5a2b" />
                    <circle cx={x} cy={y - 24} r="24" fill="#3fa66a" />
                  </g>
                ))}
                <path d="M-40 790 C250 736 520 762 780 792 S1220 744 1660 772 V900 H-40Z" fill="#4bb877" />
                <path ref={roadPath} d={ROAD_PATH} fill="none" stroke="#3b3d4a" strokeWidth="38" strokeLinecap="round" />
                <path d={ROAD_PATH} fill="none" stroke="#fff6dc" strokeWidth="3" strokeDasharray="20 16" />
                {[[300, 860], [690, 870], [1020, 856], [1400, 866]].map(([x, y], i) => (
                  <g key={x}>
                    <circle cx={x} cy={y} r="7" fill={['#ff7a59', '#ffd34d', '#fff', '#ff9ec2'][i]} stroke={INK} strokeWidth="2" />
                    <circle cx={x + 18} cy={y + 6} r="5" fill={['#ffd34d', '#ff7a59', '#ff9ec2', '#fff'][i]} stroke={INK} strokeWidth="2" />
                  </g>
                ))}

                {/* Car on the road */}
                <g ref={car} transform="translate(780 790) rotate(4)">
                  <g transform="translate(-34 -40)" stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
                    <path d="M4 26 C4 18 10 16 16 16 L22 4 H48 L58 16 C66 16 68 20 68 26 V32 H4Z" fill="#ffd34d" />
                    <path d="M26 8 H44 L51 16 H22Z" fill="#9cc8ff" />
                    <circle cx="18" cy="33" r="7" fill="#3b3d4a" /><circle cx="54" cy="33" r="7" fill="#3b3d4a" />
                  </g>
                </g>

                {/* Plane with its thank-you banner (path shown nowhere; it is only the route) */}
                <path ref={planePath} d={PLANE_PATH} fill="none" stroke="none" />
                <g ref={plane} transform="translate(1330 530) rotate(-4)">
                  <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
                    <line x1="-58" y1="0" x2="-96" y2="0" />
                    <rect x="-406" y="-24" width="312" height="48" rx="8" fill="#fff6dc" />
                    <text x="-250" y="9" textAnchor="middle" stroke="none" fill={INK} style={{ font: 'italic 30px "Instrument Serif", Georgia, serif' }}>
                      Thanks for scrolling!
                    </text>
                    <path d="M-52 -4 C-52 -16 -40 -18 -26 -18 H30 C50 -18 60 -8 60 0 C60 8 50 14 30 14 H-26 C-40 14 -52 10 -52 -4Z" fill="#fffaf0" />
                    <path d="M-48 -12 L-60 -36 H-44 L-26 -14Z" fill="#ff7a59" />
                    <path d="M-4 2 L-22 30 H-6 L16 4Z" fill="#ff7a59" />
                    <circle cx="8" cy="-6" r="4.5" fill="#5b7bd6" /><circle cx="24" cy="-6" r="4.5" fill="#5b7bd6" /><circle cx="40" cy="-6" r="4.5" fill="#5b7bd6" />
                  </g>
                </g>
              </svg>

              {/* Polaroids hang from a garland across the sky; the camera sits on the roadside. */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[42%]">
                <svg viewBox="0 0 1000 120" preserveAspectRatio="none" className="absolute inset-x-0 top-[4%] h-[18%] w-full">
                  <path d="M-10 18 Q 250 70 500 40 T 1010 22" fill="none" stroke="#fff6dc" strokeWidth="2" vectorEffect="non-scaling-stroke" opacity="0.9" />
                </svg>
                {SNAPS.map((sn, i) => (
                  <div
                    key={sn.snap}
                    data-snap={i}
                    className="absolute top-[11%] w-[11%] min-w-[4.75rem] max-w-44 origin-top"
                    style={{ left: `${16 + i * 19}%`, transform: `rotate(${sn.tilt}deg)` } as CSSProperties}
                  >
                    <span className="absolute -top-2 left-1/2 z-10 h-4 w-2 -translate-x-1/2 rounded-sm border border-[#1b1a17] bg-[#e9b44c]" />
                    <Polaroid snap={sn.snap} caption={sn.caption} />
                  </div>
                ))}
              </div>
              <div aria-hidden="true" className="pointer-events-none absolute bottom-[6%] left-[4%] w-[8%] min-w-12">
                <svg viewBox="0 0 72 56" className="w-full drop-shadow-[0_8px_14px_rgb(0_0_0/0.35)]">
                  <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
                    <rect x="4" y="14" width="64" height="38" rx="8" fill="#fff3df" />
                    <path d="M22 14 L28 6 H44 L50 14Z" fill="#fff3df" />
                    <circle cx="36" cy="33" r="13" fill="#3b3d4a" />
                    <circle cx="36" cy="33" r="7" fill="#5b7bd6" />
                    <circle cx="58" cy="22" r="3" fill="#ff7a59" />
                  </g>
                  <circle cx="33" cy="30" r="2" fill="#fff" />
                </svg>
                <span data-f="flash" className="absolute -inset-[70%] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95),transparent_60%)] opacity-0" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
