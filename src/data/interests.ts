/**
 * Off the clock: the flight from Visakhapatnam (Vizag) to New York, then one late-November afternoon on the road
 * there, from golden hour to city lights. No visited places, distances or trips are claimed beyond
 * that route.
 * Times follow that date and place (sunset ≈ 16:28, civil dusk ≈ 16:58); colour temperatures
 * are the usual photographic references (golden hour ≈ 3,000–3,500 K, sunset ≈ 2,500 K, blue
 * hour ≈ 9,000 K+, sodium and LED street light ≈ 3,000 K). Exposures are illustrative settings.
 *
 * `src` is an optional real photograph (page-relative media path, 3:2). While it is null the
 * frame shows a colour study of that light, so swapping in your own shot is a one-line change.
 */
export type FrameId = 'golden' | 'sunset' | 'blue' | 'city'

export interface Frame {
  id: FrameId
  title: string
  /** Clock time, HH:MM, on the scroll's timeline. */
  time: string
  kelvin: number
  exposure: string
  src: string | null
}

export const frames: Frame[] = [
  { id: 'golden', title: 'Golden hour', time: '15:52', kelvin: 3300, exposure: 'f/8 · 1/250 · ISO 100', src: null },
  { id: 'sunset', title: 'Sunset', time: '16:28', kelvin: 2500, exposure: 'f/11 · 1/500 · ISO 100', src: null },
  { id: 'blue', title: 'Blue hour', time: '16:46', kelvin: 9500, exposure: 'f/4 · 1/60 · ISO 400', src: null },
  { id: 'city', title: 'City lights', time: '17:18', kelvin: 3000, exposure: 'f/2 · 1/30 · ISO 1600', src: null },
]

/** The afternoon the scroll spans, and the light's milestones within it. */
export const day = {
  place: 'New York · late November',
  start: '15:40',
  end: '17:25',
  goldenFrom: '15:50',
  sunset: '16:28',
  dusk: '16:58',
}

/** Scene colour temperature through the afternoon: [minutes after start, kelvin]. */
export const kelvinCurve: [number, number][] = [
  [0, 4800],
  [14, 3400],
  [44, 2700],
  [48, 2500],
  [55, 6500],
  [64, 9500],
  [80, 9500],
  [92, 3200],
  [105, 3000],
]

export const finale = {
  heading: 'When I log off, I go',
  emphasis: 'looking for the light.',
  body: 'Travel and photography: new places, good light, and the patience to wait for the right frame.',
  route: { from: 'Vizag 17.69° N, 83.22° E', to: 'New York 40.71° N, 74.01° W' },
  flight: 'VTZ → JFK',
  closing: 'The road goes on.',
  closingEmphasis: 'Thanks for coming along.',
  /** Shown while any frame is still an illustration, so studies are never mistaken for photographs. */
  illustrationNote: 'Illustrated light studies, not my photographs.',
}
