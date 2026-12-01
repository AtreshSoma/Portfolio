import { FlightGlobe } from './FlightGlobe'
import { media } from '../../lib/media'
import {
  CAR,
  farPath,
  midEastPath,
  midWestPath,
  nearPath,
  PINES,
  POLES,
  SEA,
  STARS,
  TOWERS,
  TRAVEL,
  VIEW,
  WINDOWS,
} from './geometry'

/**
 * The finale's single SVG world. Layers are tagged with data-j so the journey timeline can find
 * them; the attributes written here are the still postcard (sunset on the coast) that the
 * prerender, no-JS and reduced-motion visitors see. Backlit silhouettes only: no outlines.
 */

// The still frame shows the bay: these are the layer offsets at the coastline photograph.
const STILL_U = 0.483
const tx = (k: keyof typeof TRAVEL) => `translate(${(-TRAVEL[k] * STILL_U).toFixed(0)} 0)`

const SKIES: [string, [number, string][]][] = [
  ['gold', [[0, '#6c79bf'], [0.5, '#e7ad8f'], [0.68, '#f6d39c']]],
  ['sunset', [[0, '#2c3778'], [0.42, '#bf6672'], [0.68, '#f1a15c']]],
  ['dusk', [[0, '#0f1840'], [0.45, '#353f80'], [0.68, '#c27986']]],
  ['night', [[0, '#05070f'], [0.5, '#0d1430'], [0.68, '#1d2752']]],
]

function Car() {
  return (
    <g transform="scale(0.35) translate(-276 -210)">
      <defs>
        {/* Side profile from the 2023 Acura RDX Mexico brochure, exterior colour plate. */}
        <image id="j-rdx" href={media('interests/2023-acura-rdx-white.webp')} width="552" height="220" />
        <clipPath id="j-rdx-rim">
          <circle r="30" />
        </clipPath>
      </defs>
      <use href="#j-rdx" />
      {[{ x: 118, y: 166 }, { x: 442, y: 166 }].map(({ x, y }) => (
        <g key={x} transform={`translate(${x} ${y})`} clipPath="url(#j-rdx-rim)">
          <g data-j="spoke">
            <use href="#j-rdx" x={-x} y={-y} />
          </g>
        </g>
      ))}
    </g>
  )
}

export function Scene() {
  return (
    <svg
      viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 block size-full"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {SKIES.map(([id, stops]) => (
          <linearGradient key={id} id={`j-${id}`} x1="0" y1="0" x2="0" y2="1">
            {stops.map(([o, c]) => (
              <stop key={o} offset={o} stopColor={c} />
            ))}
          </linearGradient>
        ))}
        <radialGradient id="j-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff3cf" stopOpacity="0.85" />
          <stop offset="0.35" stopColor="#ffd9a0" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="j-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d08a73" />
          <stop offset="0.5" stopColor="#5d4f86" />
          <stop offset="1" stopColor="#262b5e" />
        </linearGradient>
        <linearGradient id="j-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffe2a0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffe2a0" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Sky: golden hour is the base, later light layers over it. Hidden while the globe turns. */}
      <g data-j="sky">
        {SKIES.map(([id], i) => (
          <rect key={id} data-j={`sky-${id}`} width={VIEW.w} height={VIEW.h} fill={`url(#j-${id})`} opacity={i < 2 ? 1 : 0} />
        ))}
        <g data-j="stars" opacity="0" fill="#fff">
          {[0, 1, 2].map((g) => (
            <g key={g} className="twinkle" style={{ animationDelay: `${g * -1.6}s` }}>
              {STARS.filter((s) => s.g === g).map((s) => (
                <circle key={`${s.x}-${s.y}`} cx={s.x} cy={s.y} r={s.r} />
              ))}
            </g>
          ))}
        </g>
        <path data-j="moon" d="M1250 144 A26 26 0 1 0 1250 196 A19 26 0 1 1 1250 144Z" fill="#fff1c8" opacity="0" />
        <g data-j="sun" transform="translate(0 270)">
          <circle cx="820" cy="300" r="170" fill="url(#j-sun)" />
          <circle cx="820" cy="300" r="34" fill="#fff1cf" />
        </g>
        <g data-j="clouds" fill="#fff" opacity="0.2" transform={tx('clouds')}>
          {[[140, 250, 380, 12], [520, 300, 220, 9], [980, 210, 420, 14], [1420, 330, 260, 10], [1760, 240, 340, 12]].map(([x, y, w, h]) => (
            <rect key={x} x={x} y={y} width={w} height={h} rx={h / 2} />
          ))}
        </g>
      </g>

      <g className="globe-fit">
        <g data-j="globe" opacity="0">
          <g transform="translate(800 450)"><FlightGlobe /></g>
        </g>
      </g>

      {/* The road trip: four parallax layers. Each layer's wrapper rises in; the inner group travels. */}
      <g data-j="land">
        <g data-j="rise-far">
          <g data-j="far" transform={tx('far')}>
            <path d={farPath} fill="#9a89bb" />
          </g>
        </g>
        <g data-j="rise-mid">
          <g data-j="mid" transform={tx('mid')}>
            <rect x={SEA.x} y={VIEW.horizon - 4} width={SEA.w} height="200" fill="url(#j-sea)" />
            {[[0, 40], [16, 30], [34, 22], [56, 14], [82, 8]].map(([dy, w]) => (
              <rect key={dy} x={SEA.centre - w} y={VIEW.horizon + 8 + dy} width={w * 2} height="3" rx="1.5" fill="#ffd79a" opacity="0.7" />
            ))}
            {TOWERS.map(([x, top, w]) => (
              <rect key={x} x={x} y={top} width={w} height={660 - top} fill="#3a3670" />
            ))}
            <path d={midWestPath} fill="#5c5492" />
            <path d={midEastPath} fill="#5c5492" />
          </g>
        </g>
        <g data-j="rise-near">
          <g data-j="near" transform={tx('near')} fill="#2d2952">
            <path d={nearPath} />
            {PINES.map(([x, y, h]) => (
              <path key={x} d={`M${x} ${y - h} L${x + h * 0.32} ${y + 4} L${x - h * 0.32} ${y + 4}Z`} />
            ))}
          </g>
        </g>
        <g data-j="rise-fg">
          <rect y="768" width={VIEW.w} height="132" fill="#11111d" />
          <rect y="768" width={VIEW.w} height="2" fill="#26263a" />
          <g data-j="fg" transform="translate(0 0)">
            <path d="M-200 846 H6200" stroke="#e9b44c" strokeWidth="4" strokeDasharray="46 58" opacity="0.9" />
            {POLES.map((x) => (
              <g key={x} fill="#0d0d18">
                <rect x={x - 3.5} y="474" width="7" height="296" />
                <rect x={x - 30} y="486" width="60" height="5" />
              </g>
            ))}
            <path d={POLES.slice(0, -1).map((x) => `M${x - 24} 486 Q${x + 256} 530 ${x + 536} 486 M${x + 24} 486 Q${x + 304} 524 ${x + 584} 486`).join(' ')} stroke="#0d0d18" strokeWidth="1.5" fill="none" />
          </g>
          <g data-j="car" transform={`translate(${CAR.x} ${CAR.y})`}>
            <Car />
          </g>
        </g>

        {/* Night falls over the land; lights sit above the tint so they glow through it. */}
        <rect data-j="tint" width={VIEW.w} height={VIEW.h} fill="#0a0e26" opacity="0.12" />
        <g data-j="mid-lights" transform={tx('mid')}>
          <g data-j="windows" fill="#ffd38a" opacity="0.35">
            {WINDOWS.map((w) => (
              <rect key={`${w.x}-${w.y}`} x={w.x} y={w.y} width="6" height="8" opacity={w.o} />
            ))}
          </g>
        </g>
        <g data-j="beam" opacity="0" transform={`translate(${CAR.x} ${CAR.y})`}>
          <path d="M85 -38 L460 -78 L460 14Z" fill="url(#j-beam)" />
          <ellipse cx="84" cy="-38" rx="3.5" ry="1.4" fill="#fff1c8" />
        </g>
      </g>
    </svg>
  )
}
