/**
 * Off the clock: the finale's four frames, in the order the journey captures them.
 * `src` is an optional real photograph (a page-relative media path, 3:2). While it is null the
 * print shows its illustrated scene, so swapping in your own shot is a one-line change.
 * The exposure readouts are illustrative viewfinder values, not EXIF from a real photograph.
 */
export type FrameId = 'mountains' | 'coast' | 'road' | 'city'

export interface Frame {
  id: FrameId
  title: string
  light: string
  exposure: string
  src: string | null
}

export const frames: Frame[] = [
  { id: 'mountains', title: 'Mountains', light: 'Golden hour', exposure: 'f/8 · 1/250 · ISO 100', src: null },
  { id: 'coast', title: 'Coastline', light: 'Sunset', exposure: 'f/11 · 1/500 · ISO 100', src: null },
  { id: 'road', title: 'Open road', light: 'Blue hour', exposure: 'f/4 · 1/60 · ISO 400', src: null },
  { id: 'city', title: 'City lights', light: 'Night', exposure: 'f/2 · 1/30 · ISO 1600', src: null },
]

export const finale = {
  heading: 'When I log off, I go',
  emphasis: 'looking for the light.',
  body: 'Travel and photography: new places, good light, and the patience to wait for the right frame.',
  /** One quiet line per chapter of the journey. */
  beats: ['India to the United States.', 'The long way round.', 'Wait for the light.'],
  closing: 'The road goes on.',
  closingEmphasis: 'Thanks for coming along.',
}
