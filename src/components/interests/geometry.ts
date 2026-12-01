/**
 * Geometry for the finale scene. Everything is deterministic (no Math.random) so the prerendered
 * HTML and the hydrated client draw the same picture. Units are the scene's 1600 × 900 viewBox.
 */

export const VIEW = { w: 1600, h: 900, horizon: 610 }

/** How far each parallax layer travels across the whole road trip (u = 0 → 1). */
export const TRAVEL = { clouds: 260, far: 700, mid: 2200, near: 3000, fg: 4200 }

/** The car's resting x, and the ground line under its wheels. */
export const CAR = { x: 700, y: 820, wheel: 15.4 }

// ---------- Ridgelines ----------

type Pt = [number, number]

/** Catmull-Rom through the points, as cubic Béziers: soft hills without hand-tuned handles. */
function smooth(points: Pt[]) {
  let d = `M${points[0][0]} ${points[0][1]}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const [p1, p2] = [points[i], points[i + 1]]
    const p3 = points[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`
  }
  return d
}

const close = (d: string, x0: number, x1: number) => `${d} L${x1} ${VIEW.h} L${x0} ${VIEW.h}Z`

// Far range: crisp, angular peaks; the tallest sits where the first photograph is taken.
const FAR: Pt[] = [
  [-100, 560], [60, 470], [170, 520], [300, 420], [420, 500], [520, 452], [640, 528], [760, 440], [880, 392], [1000, 322], [1120, 430],
  [1220, 398], [1340, 500], [1460, 440], [1600, 520], [1720, 462], [1860, 540], [1980, 470], [2100, 522], [2240, 452], [2380, 512], [2500, 480],
]
export const farPath = close(`M${FAR.map(([x, y]) => `${x} ${y}`).join(' L')}`, -100, 2500)

// Mid hills: rounded, broken by a bay (the coastline frame) and then a city on the shore.
export const midWestPath = close(
  smooth([[-100, 590], [120, 548], [320, 584], [540, 530], [760, 572], [980, 540], [1180, 586], [1360, 556], [1470, 600], [1520, 690], [1540, 780]]),
  -100,
  1540,
)
export const midEastPath = close(
  smooth([[2220, 780], [2240, 690], [2290, 640], [2400, 652], [3120, 650], [3260, 600], [3460, 560], [3680, 590], [3900, 556]]),
  2220,
  3900,
)
export const SEA = { x: 1400, w: 1000, centre: 1863 }

export const nearPath = close(
  smooth([[-100, 716], [400, 698], [900, 724], [1400, 700], [1900, 728], [2400, 704], [2900, 726], [3400, 700], [3900, 722], [4400, 702], [4800, 716]]),
  -100,
  4800,
)
// Pine clusters on the near hills: [x, ground y, height].
export const PINES: [number, number, number][] = [
  [180, 712, 46], [214, 708, 34], [240, 710, 56], [980, 722, 40], [1012, 720, 58], [1600, 704, 44], [1636, 706, 30], [2620, 714, 52], [2650, 712, 38],
  [3300, 704, 48], [3336, 702, 62], [3372, 704, 36], [4100, 710, 50], [4130, 708, 34],
]

// City on the far shore: [x, top, width]. Windows are deterministic so the skyline never shimmers.
export const TOWERS: [number, number, number][] = [
  [2420, 560, 54], [2482, 512, 46], [2536, 590, 40], [2584, 470, 62], [2654, 540, 48], [2710, 430, 56], [2774, 500, 44], [2826, 560, 52], [2886, 488, 58],
  [2952, 546, 42], [3002, 520, 50], [3060, 586, 46],
]
export const WINDOWS = TOWERS.flatMap(([x, top, w]) => {
  const out: { x: number; y: number; o: number }[] = []
  const cols = Math.floor((w - 12) / 12)
  for (let r = 0; top + 12 + r * 18 < 640; r++)
    for (let c = 0; c < cols; c++) {
      const k = (r * 7 + c * 3 + x) % 9
      if (k < 3) continue
      out.push({ x: x + 8 + c * 12, y: top + 12 + r * 18, o: k > 6 ? 0.45 : 0.95 })
    }
  return out
})

// Telephone poles along the road, every 560 units.
export const POLES = Array.from({ length: 11 }, (_, i) => 240 + i * 560)

// Star field: three groups so they can twinkle out of phase.
export const STARS = Array.from({ length: 66 }, (_, i) => ({
  x: (i * 397 + 53) % 1600,
  y: 24 + ((i * 211) % 470),
  r: i % 7 === 0 ? 1.9 : i % 3 === 0 ? 1.3 : 0.9,
  g: i % 3,
}))
