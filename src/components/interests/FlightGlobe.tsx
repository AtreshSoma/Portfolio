import { media } from '../../lib/media'

// Delhi (DEL) and New York (JFK) on the Natural Earth map's orthographic view, centred at 54°N, 2°E.
const delhi = { x: 178.25, y: -20.62 }
const newYork = { x: -154.47, y: -48.72 }
const path = `M${delhi.x} ${delhi.y} Q28 -168 ${newYork.x} ${newYork.y}`

export function FlightGlobe({ still = false }: { still?: boolean }) {
  return (
    <g>
      <image href={media('interests/illustrated-globe.webp')} x="-210" y="-210" width="420" height="420" />
      <circle r="210" fill="none" stroke="#719bad" strokeWidth="1" />
      <path data-j="route" d={path} fill="none" stroke="#fff3bd" strokeWidth="2.6" strokeLinecap="round"
        pathLength="1" strokeDasharray="1" strokeDashoffset={still ? 0 : 1} />
      {[{ ...delhi, label: 'Delhi', anchor: 'end' }, { ...newYork, label: 'New York', anchor: 'start' }].map(({ x, y, label, anchor }) => (
        <g key={label} transform={`translate(${x} ${y})`}>
          <circle r="4.2" fill="#ffdf88" stroke="#27445a" strokeWidth="1.8" />
          <text y="21" textAnchor={anchor as 'start' | 'end'} fontSize="14" fontWeight="600"
            fill="#142f41" stroke="#d4e6cf" strokeWidth="3.5" strokeLinejoin="round" paintOrder="stroke">{label}</text>
        </g>
      ))}
      <g data-j="plane" transform={still ? 'translate(20 -101) rotate(183)' : `translate(${delhi.x} ${delhi.y}) rotate(-136)`}>
        <path d="M17 0Q16 -2 11 -2.4L3 -2.4 -6 -13 -9 -13 -5 -2.4 -12 -2 -16 -6 -18 -6 -16 0 -18 6 -16 6 -12 2 -5 2.4 -9 13 -6 13 3 2.4 11 2.4Q16 2 17 0Z"
          fill="#fffaeb" stroke="#2e5266" strokeWidth="1.1" strokeLinejoin="round" />
      </g>
    </g>
  )
}
