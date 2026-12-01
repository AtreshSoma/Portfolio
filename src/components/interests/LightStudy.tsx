import type { Frame, FrameId } from '../../data/interests'
import { media } from '../../lib/media'

/**
 * A colour study of one kind of light, 3:2. Deliberately abstract (sky, sun, horizon) so it reads
 * as a study of light rather than a drawing of a place. A frame with a `src` shows that photograph.
 */
const W = 300
const H = 200

const SKY: Record<FrameId, [number, string][]> = {
  golden: [[0, '#2a2246'], [0.42, '#7a4552'], [0.72, '#df8a50'], [1, '#f6c47a']],
  sunset: [[0, '#1b1d47'], [0.4, '#7b3a5e'], [0.66, '#e0694a'], [0.8, '#f6a24e']],
  blue: [[0, '#0a1433'], [0.45, '#1f3170'], [0.72, '#4f5f9e'], [0.9, '#c38a93']],
  city: [[0, '#05070f'], [0.6, '#0e1634'], [1, '#1d2a5c']],
}

// Deterministic skyline for the night study (prerender and client must match).
const TOWERS: [number, number, number][] = [
  [0, 120, 22], [24, 96, 18], [44, 128, 16], [62, 84, 26], [90, 110, 20], [112, 64, 22], [136, 100, 26], [164, 118, 18],
  [184, 78, 28], [214, 104, 20], [236, 90, 24], [262, 116, 18], [282, 98, 18],
]

function Study({ id }: { id: FrameId }) {
  const grad = `ls-${id}`
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 block size-full" aria-hidden="true">
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="0" y2="1">
          {SKY[id].map(([o, c]) => (
            <stop key={o} offset={o} stopColor={c} />
          ))}
        </linearGradient>
        <radialGradient id={`${grad}-sun`}>
          <stop offset="0" stopColor="#fff3d1" stopOpacity="0.9" />
          <stop offset="0.3" stopColor="#ffd28f" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffb86b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${grad})`} />
      {id === 'golden' && (
        <>
          <circle cx="196" cy="118" r="62" fill={`url(#${grad}-sun)`} />
          <circle cx="196" cy="118" r="11" fill="#fff4d8" />
          <path d="M0 150 L40 132 L76 142 L120 120 L160 138 L210 126 L252 140 L300 128 V200 H0Z" fill="#3a2440" opacity="0.85" />
          <path d="M0 166 C70 154 150 160 220 156 S280 150 300 154 V200 H0Z" fill="#1b1222" />
        </>
      )}
      {id === 'sunset' && (
        <>
          <circle cx="150" cy="138" r="70" fill={`url(#${grad}-sun)`} />
          <path d="M132 138 A18 18 0 0 1 168 138Z" fill="#ffe2a8" />
          <rect y="138" width={W} height="62" fill="#241a3d" />
          {[[150, 144, 30], [150, 152, 22], [150, 162, 15], [150, 174, 9], [150, 188, 5]].map(([x, y, w]) => (
            <rect key={y} x={x - w} y={y} width={w * 2} height="2" rx="1" fill="#ffc77a" opacity="0.8" />
          ))}
        </>
      )}
      {id === 'blue' && (
        <>
          {[[30, 24], [82, 46], [126, 18], [210, 34], [262, 58], [176, 62]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="1.1" fill="#fff" opacity="0.75" />
          ))}
          <path d="M0 142 L48 124 L96 136 L150 116 L204 134 L250 120 L300 132 V200 H0Z" fill="#1a2350" />
          <path d="M0 160 C80 150 210 152 300 158 V200 H0Z" fill="#0d1230" />
        </>
      )}
      {id === 'city' && (
        <>
          <circle cx="238" cy="36" r="10" fill="#fff1c8" />
          <circle cx="243" cy="32" r="9" fill="#09102a" />
          {TOWERS.map(([x, top, w]) => (
            <g key={x}>
              <rect x={x} y={top} width={w} height={H - top} fill="#0b1027" />
              {Array.from({ length: Math.floor((150 - top) / 9) }, (_, r) =>
                [0, 1].map((c) => (r * 3 + c + x) % 4 !== 0 && <rect key={`${r}${c}`} x={x + 3 + c * (w / 2 - 1)} y={top + 5 + r * 9} width="3.5" height="3.5" fill="#ffd38a" opacity={(r + c) % 3 ? 0.9 : 0.45} />),
              )}
            </g>
          ))}
          <rect y="160" width={W} height="40" fill="#070b1d" />
          {TOWERS.filter((_, i) => i % 2 === 0).map(([x, , w]) => (
            <rect key={x} x={x + w / 2 - 3} y={166 + (x % 3) * 5} width="6" height="1.5" rx="0.75" fill="#ffd38a" opacity="0.45" />
          ))}
        </>
      )}
    </svg>
  )
}

export function LightStudy({ frame, index }: { frame: Frame; index: number }) {
  return (
    <figure>
      <div className="rounded-[2px] bg-[#f1ebe0] p-[4%] shadow-[0_24px_48px_-20px_rgb(0_0_0/0.7)]">
        <div className="relative aspect-[3/2] overflow-hidden rounded-[1px] bg-[#1d1a30]">
          {frame.src ? <img src={media(frame.src)} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" /> : <Study id={frame.id} />}
          {/* Lens vignette, then the undeveloped print: scroll develops it as its light arrives. */}
          <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_55%,rgb(10_8_20/0.4))]" />
          <span aria-hidden="true" data-dev={index} className="absolute inset-0 bg-[#e9e2d4] opacity-0" />
        </div>
      </div>
      <figcaption className="mt-2 flex items-baseline justify-between gap-2 sm:mt-3">
        <span className="display text-[0.82rem] leading-none text-[#f2ede4] italic sm:text-[clamp(1.05rem,1.4vw,1.35rem)]">{frame.title}</span>
        <span className="hidden font-mono text-[0.6rem] tracking-[0.06em] whitespace-nowrap text-[#d8cfc2] tabular-nums md:inline">
          {frame.time} · {frame.kelvin.toLocaleString('en-US')} K
        </span>
      </figcaption>
      <p className="mt-1 hidden font-mono text-[0.6rem] tracking-[0.04em] text-[#c9c0b3] tabular-nums md:block">{frame.exposure}</p>
    </figure>
  )
}
