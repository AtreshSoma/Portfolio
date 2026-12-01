import { media } from '../../lib/media'
import { DEL, JFK, ROUTE } from './geometry'
import { US_NYC, US_OUTLINE, US_VIEW } from './usOutline'

/** The illustrated globe with the Delhi → New York arc. The plane and the arc are drawn by scroll. */
export function Globe() {
  return (
    <svg viewBox="-220 -220 440 440" className="block size-full overflow-visible" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="atlas-glow">
          <stop offset="0.7" stopColor="#7c9bff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#7c9bff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="236" fill="url(#atlas-glow)" />
      <image href={media('interests/illustrated-globe.webp')} x="-210" y="-210" width="420" height="420" />
      <circle r="210" fill="none" stroke="#9cb3ff" strokeOpacity="0.5" strokeWidth="1" />
      <path data-j="route" d={ROUTE} fill="none" stroke="#ffe3a3" strokeWidth="2.6" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset="1" />
      {[
        { ...DEL, label: 'Delhi', anchor: 'end' as const },
        { ...JFK, label: 'New York', anchor: 'start' as const },
      ].map(({ x, y, label, anchor }) => (
        <g key={label} transform={`translate(${x} ${y})`}>
          <circle r="4.2" fill="#ffdf88" stroke="#27445a" strokeWidth="1.8" />
          <text y="21" textAnchor={anchor} fontSize="14" fontWeight="600" fill="#142f41" stroke="#d4e6cf" strokeWidth="3.5" strokeLinejoin="round" paintOrder="stroke">
            {label}
          </text>
        </g>
      ))}
      <g data-j="plane" transform={`translate(${DEL.x} ${DEL.y}) rotate(-136)`}>
        <path
          d="M17 0Q16 -2 11 -2.4L3 -2.4 -6 -13 -9 -13 -5 -2.4 -12 -2 -16 -6 -18 -6 -16 0 -18 6 -16 6 -12 2 -5 2.4 -9 13 -6 13 3 2.4 11 2.4Q16 2 17 0Z"
          fill="#fffaeb"
          stroke="#2e5266"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}

/** The contiguous United States as one outline: no state borders, so it claims no places visited. */
export function UsOutline() {
  const { x, y } = US_NYC
  return (
    <svg viewBox={`0 0 ${US_VIEW.w} ${US_VIEW.h}`} className="block h-auto w-full overflow-visible" aria-hidden="true" focusable="false">
      <path d={US_OUTLINE} fill="#7c9bff" fillOpacity="0.14" stroke="#f2ede4" strokeOpacity="0.85" strokeWidth="1.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      {/* The flight's last leg, continuing the arc from the globe. */}
      <path data-j="arrive" d={`M${x + 150} ${y - 130} Q${x + 70} ${y - 80} ${x} ${y}`} fill="none" stroke="#ffe3a3" strokeWidth="2.4" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset="1" />
      <g transform={`translate(${x} ${y})`}>
        <circle data-j="pin" r="9" fill="none" stroke="#e9b44c" strokeWidth="1.6" opacity="0" />
        <circle r="5.5" fill="#e9b44c" />
        <text x="-14" y="5" textAnchor="end" fill="#f2ede4" fontSize="16" fontFamily="var(--font-mono)" letterSpacing="1.5">
          NEW YORK
        </text>
      </g>
      <text x={US_VIEW.w / 2} y={US_VIEW.h - 8} textAnchor="middle" fill="#cfc6b8" fontSize="15" fontFamily="var(--font-mono)" letterSpacing="4">
        UNITED STATES
      </text>
    </svg>
  )
}

/** The car: a side profile whose wheels turn with the road. */
export function Car() {
  const wheels = [
    { x: 118, y: 166 },
    { x: 442, y: 166 },
  ]
  return (
    <svg viewBox="0 0 552 220" className="block h-auto w-full overflow-visible" aria-hidden="true" focusable="false">
      <defs>
        <image id="trip-car" href={media('interests/2023-acura-rdx-white.webp')} width="552" height="220" />
        <clipPath id="trip-rim">
          <circle r="30" />
        </clipPath>
      </defs>
      <ellipse cx="280" cy="198" rx="250" ry="10" fill="#000" opacity="0.35" />
      <use href="#trip-car" />
      {wheels.map(({ x, y }) => (
        <g key={x} transform={`translate(${x} ${y})`} clipPath="url(#trip-rim)">
          <g data-j="spoke">
            <use href="#trip-car" x={-x} y={-y} />
          </g>
        </g>
      ))}
    </svg>
  )
}
