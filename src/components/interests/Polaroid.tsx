import type { ReactNode } from 'react'

/** Four little illustrated "photos" for the finale. Drawings, not photographs, by design. */
export type Snap = 'mountains' | 'coast' | 'city' | 'golden'

const scenes: Record<Snap, ReactNode> = {
  mountains: (
    <>
      <rect width="160" height="120" fill="#8fd0ff" />
      <circle cx="122" cy="34" r="14" fill="#ffd34d" />
      <path d="M0 96 L44 44 L70 74 L98 36 L160 96 V120 H0Z" fill="#5b7bd6" />
      <path d="M36 54 L44 44 L52 54 L46 52 L44 56Z M90 46 L98 36 L106 46 L100 44 L98 48Z" fill="#fff" />
      <path d="M0 104 C40 94 90 100 160 92 V120 H0Z" fill="#4bb877" />
    </>
  ),
  coast: (
    <>
      <rect width="160" height="120" fill="#ffe1a8" />
      <circle cx="40" cy="38" r="15" fill="#ff8a5c" />
      <path d="M0 70 H160 V120 H0Z" fill="#3b8fd9" />
      <path d="M0 78 Q20 74 40 78 T80 78 T120 78 T160 78" stroke="#bfe3ff" strokeWidth="2" fill="none" />
      <path d="M0 98 C50 90 110 96 160 104 V120 H0Z" fill="#f5cf7a" />
      <path d="M118 98 L118 66" stroke="#7a5230" strokeWidth="3" />
      <path d="M118 66 C104 60 98 64 94 70 M118 66 C132 58 140 62 144 70 M118 66 C112 54 104 52 98 54 M118 66 C126 54 134 52 140 56" stroke="#3fa66a" strokeWidth="4" strokeLinecap="round" fill="none" />
    </>
  ),
  city: (
    <>
      <rect width="160" height="120" fill="#1b2a63" />
      <circle cx="128" cy="26" r="10" fill="#fff3c4" />
      <circle cx="132" cy="23" r="9" fill="#1b2a63" />
      {[[14, 20], [40, 12], [70, 30], [100, 16], [150, 40]].map(([x, y]) => (
        <circle key={`${x}`} cx={x} cy={y} r="1.4" fill="#fff" />
      ))}
      {[[8, 58, 26], [36, 40, 22], [60, 66, 20], [82, 48, 28], [112, 62, 22], [134, 52, 26]].map(([x, y, w]) => (
        <g key={`b${x}`}>
          <rect x={x} y={y} width={w} height={120 - y} fill="#2c3e7a" />
          {Array.from({ length: Math.floor((120 - y) / 12) }, (_, r) => (
            <rect key={r} x={x + 5} y={y + 6 + r * 12} width="5" height="5" fill={r % 2 ? '#ffd36b' : '#3a4f92'} />
          ))}
        </g>
      ))}
    </>
  ),
  golden: (
    <>
      <defs>
        <linearGradient id="pg-golden" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff8a5c" />
          <stop offset="1" stopColor="#ffd98c" />
        </linearGradient>
      </defs>
      <rect width="160" height="120" fill="url(#pg-golden)" />
      <circle cx="80" cy="78" r="22" fill="#fff1b8" />
      <path d="M0 86 C40 80 120 82 160 88 V120 H0Z" fill="#e0703a" />
      <path d="M0 100 C50 92 110 98 160 102 V120 H0Z" fill="#8a3f2a" />
      <path d="M30 100 V72 M30 72 C18 70 16 60 24 56 C26 46 38 46 40 54 C48 56 46 70 30 72" stroke="#3a1e18" strokeWidth="3" fill="#3a1e18" />
    </>
  ),
}

export function Polaroid({ snap, caption }: { snap: Snap; caption: string }) {
  return (
    <figure className="rounded-[6px] bg-[#fffaf0] p-[6%] pb-[4%] shadow-[0_18px_40px_-14px_rgb(0_0_0/0.45)]">
      <svg viewBox="0 0 160 120" className="block w-full rounded-[2px]" aria-hidden="true">
        {scenes[snap]}
      </svg>
      <figcaption className="display mt-[5%] text-center text-[clamp(0.7rem,1.15vw,1.05rem)] text-[#3a2f24] italic">{caption}</figcaption>
    </figure>
  )
}
