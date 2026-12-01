import type { ReactNode } from 'react'
import type { Frame, FrameId } from '../../data/interests'
import { media } from '../../lib/media'

/**
 * A photographic print: paper border, a 3:2 image and a caption. Each frame has an illustrated
 * scene in the finale's backlit-silhouette style; a frame with a `src` shows that photograph.
 */
const W = 300
const H = 200

function Sky({ id, stops }: { id: string; stops: [number, string][] }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          {stops.map(([o, c]) => (
            <stop key={o} offset={o} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id})`} />
    </>
  )
}

// Deterministic window grid for the night skyline (the prerender and the client must match).
const TOWERS: [number, number, number][] = [
  [8, 96, 26], [38, 70, 22], [64, 112, 18], [86, 58, 30], [120, 88, 20], [144, 44, 24], [172, 80, 28], [204, 102, 18], [226, 66, 26], [256, 92, 36],
]

const scenes: Record<FrameId, ReactNode> = {
  mountains: (
    <>
      <Sky id="pr-m-sky" stops={[[0, '#6f7cc0'], [0.55, '#eeb48c'], [0.8, '#f7d9a2']]} />
      <circle cx="206" cy="104" r="34" fill="#fff2cc" opacity="0.35" />
      <circle cx="206" cy="104" r="15" fill="#fff4d6" />
      <path d="M0 132 L38 104 L62 118 L104 82 L138 112 L170 94 L214 126 L252 98 L300 124 V200 H0Z" fill="#a990b8" />
      <path d="M0 150 L50 116 L84 138 L128 104 L176 142 L222 116 L300 148 V200 H0Z" fill="#6c5f9b" />
      <path d="M0 170 C60 150 120 156 170 164 S260 150 300 158 V200 H0Z" fill="#3b3466" />
      <path d="M0 188 C80 178 190 182 300 176 V200 H0Z" fill="#1d1a30" />
    </>
  ),
  coast: (
    <>
      <Sky id="pr-c-sky" stops={[[0, '#2f3a7a'], [0.42, '#c56c70'], [0.6, '#f3a55f']]} />
      <circle cx="160" cy="120" r="40" fill="#ffd9a0" opacity="0.3" />
      <circle cx="160" cy="120" r="17" fill="#ffe4b0" />
      <defs>
        <linearGradient id="pr-c-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d48a6c" />
          <stop offset="1" stopColor="#2a3068" />
        </linearGradient>
      </defs>
      <rect y="120" width={W} height="80" fill="url(#pr-c-sea)" />
      {[[160, 128, 34], [160, 138, 24], [160, 150, 16], [160, 164, 10], [160, 180, 6]].map(([x, y, w]) => (
        <rect key={y} x={x - w} y={y} width={w * 2} height="2" rx="1" fill="#ffd79a" opacity="0.85" />
      ))}
      <path d="M220 120 C236 112 262 108 300 110 V120Z" fill="#4b3f70" />
      <path d="M0 96 C28 94 46 104 60 120 C74 138 82 160 96 200 H0Z" fill="#191730" />
    </>
  ),
  road: (
    <>
      <Sky id="pr-r-sky" stops={[[0, '#101a44'], [0.45, '#3b4588'], [0.62, '#c47b86']]} />
      {[[28, 22], [74, 40], [118, 16], [236, 30], [276, 52]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="1.2" fill="#fff" opacity="0.8" />
      ))}
      <path d="M0 126 L44 108 L90 120 L150 102 L206 118 L258 104 L300 116 V200 H0Z" fill="#2c2d5e" />
      <path d="M0 140 C70 128 220 128 300 138 V200 H0Z" fill="#1b1c3c" />
      <path d="M36 200 L146 124 H154 L264 200Z" fill="#0f101e" />
      {[[150, 196, 3.4, 14], [150, 172, 2.4, 9], [150, 156, 1.7, 6], [150, 145, 1.2, 4], [150, 137, 0.8, 2.5]].map(([x, y, w, h]) => (
        <rect key={y} x={x - w / 2} y={y - h} width={w} height={h} fill="#e9b44c" />
      ))}
      {[[250, 186, 70], [212, 152, 34], [190, 138, 18]].map(([x, y, h]) => (
        <g key={x} fill="#0b0c18">
          <rect x={x - 1.5} y={y - h} width="3" height={h} />
          <rect x={x - h * 0.14} y={y - h} width={h * 0.28} height="2" />
        </g>
      ))}
      <path d="M250 118 Q 230 128 212 119 Q 200 124 190 120" stroke="#0b0c18" strokeWidth="0.8" fill="none" />
    </>
  ),
  city: (
    <>
      <Sky id="pr-y-sky" stops={[[0, '#060918'], [0.5, '#111a3c'], [0.8, '#28336a']]} />
      {[[20, 18], [60, 34], [102, 12], [134, 28], [190, 16], [282, 24], [250, 44]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="1.1" fill="#fff" opacity="0.75" />
      ))}
      <circle cx="232" cy="34" r="11" fill="#fff1c8" />
      <circle cx="238" cy="30" r="10" fill="#0b1029" />
      {TOWERS.map(([x, top, w]) => (
        <g key={x}>
          <rect x={x} y={top} width={w} height={160 - top} fill="#141a38" />
          {Array.from({ length: Math.floor((150 - top) / 10) }, (_, r) =>
            [0, 1].map((c) => (r * 3 + c + x) % 4 !== 0 && <rect key={`${r}${c}`} x={x + 4 + c * (w / 2 - 2)} y={top + 6 + r * 10} width="4" height="4" fill="#ffd38a" opacity={(r + c) % 3 ? 0.9 : 0.45} />),
          )}
        </g>
      ))}
      <rect y="160" width={W} height="40" fill="#0b1029" />
      {TOWERS.filter((_, i) => i % 2 === 0).map(([x, , w]) => (
        <rect key={x} x={x + w / 2 - 3} y={166 + (x % 3) * 4} width="6" height="1.6" rx="0.8" fill="#ffd38a" opacity="0.5" />
      ))}
    </>
  ),
}

export function Print({ frame }: { frame: Frame }) {
  return (
    <figure className="rounded-[3px] bg-[#f4efe6] p-[5.5%] pb-[4.5%] shadow-[0_26px_44px_-20px_rgb(0_0_0/0.6),0_3px_8px_rgb(0_0_0/0.18)]">
      <div className="relative aspect-[3/2] overflow-hidden rounded-[1px] bg-[#1d1a30]">
        {frame.src ? (
          <img src={media(frame.src)} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
        ) : (
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 block size-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
            {scenes[frame.id]}
          </svg>
        )}
        {/* Lens vignette: the frame reads as a photograph, not a flat drawing. */}
        <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_55%,rgb(10_8_20/0.38))]" />
      </div>
      <figcaption className="mt-[6%] flex items-baseline justify-between gap-2">
        <span className="display text-[clamp(0.95rem,1.35vw,1.35rem)] leading-none text-[#2a241d] italic">{frame.title}</span>
        <span className="font-mono text-[clamp(0.5rem,0.62vw,0.62rem)] tracking-[0.1em] whitespace-nowrap text-[#6b6257] uppercase">{frame.light}</span>
      </figcaption>
    </figure>
  )
}
