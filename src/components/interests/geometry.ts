import { US_NYC, US_VIEW } from './usOutline'

// Visakhapatnam (VTZ) and New York (JFK) on the illustrated globe's orthographic view (centred 54°N, 2°E,
// radius 210): x = R·cosφ·sin(λ−λ0), y = −R·(cosφ0·sinφ − sinφ0·cosφ·cos(λ−λ0)).
export const VTZ = { x: 197.69, y: -12.88 }
export const JFK = { x: -154.47, y: -48.72 }
export const ROUTE = `M${VTZ.x} ${VTZ.y} Q32 -172 ${JFK.x} ${JFK.y}`

/** New York's position inside each element (0–1), so zooms and hand-overs pivot on the arrival. */
export const GLOBE_NYC = { x: (220 + JFK.x) / 440, y: (220 + JFK.y) / 440 }
export const US_NYC_AT = { x: US_NYC.x / US_VIEW.w, y: US_NYC.y / US_VIEW.h }

/** Car side profile (552 × 220 image): wheel radius in image units, for wheel spin per unit of road. */
export const WHEEL_R = 30
