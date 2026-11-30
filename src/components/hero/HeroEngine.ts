import { edges, nodes } from './layout'
import { fragmentShader, vertexShader } from './shaders'

export interface HeroEngineOptions {
  /** The resting smile and the wink-and-point: two approved expressions of the same painting. */
  images: [HTMLImageElement, HTMLImageElement]
  /** The element whose box the painted portrait occupies; particles start exactly on it. */
  portraitEl: HTMLElement
  grid: number
  theme: 'dark' | 'light'
  onReady?: (count: number) => void
  onFail?: () => void
}

interface Spring {
  x: number
  v: number
  target: number
}

const STEP = 1 / 120 // physics runs at 120 Hz whatever the display refresh
const MAX_STEPS = 8 // cap catch-up work after a long frame (no spiral of death)
const PALETTES = {
  dark: { cobalt: [0.486, 0.608, 1], mid: [0.62, 0.6, 0.66], gold: [0.914, 0.706, 0.298], ambient: [0.557, 0.525, 0.482] },
  light: { cobalt: [0.208, 0.341, 0.839], mid: [0.42, 0.4, 0.46], gold: [0.851, 0.604, 0.118], ambient: [0.408, 0.384, 0.353] },
} as const

function step(s: Spring, k: number) {
  const c = 2 * Math.sqrt(k) * 0.95 // just under critical damping: settles with no visible overshoot
  s.v += (-k * (s.x - s.target) - c * s.v) * STEP
  s.x += s.v * STEP
  // Integrity guard: a NaN or runaway value would corrupt every vertex. Reset it instead.
  if (!Number.isFinite(s.x) || Math.abs(s.x) > 1e5) {
    s.x = s.target
    s.v = 0
  }
}

function gauss() {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random())
}

/** Hilbert-curve index: neighbouring pixels get neighbouring indices, so paired lists keep locality. */
function hilbert(n: number, x: number, y: number) {
  let d = 0
  for (let s = n >> 1; s > 0; s >>= 1) {
    const rx = (x & s) > 0 ? 1 : 0
    const ry = (y & s) > 0 ? 1 : 0
    d += s * s * ((3 * rx) ^ ry)
    if (ry === 0) {
      if (rx === 1) {
        x = n - 1 - x
        y = n - 1 - y
      }
      ;[x, y] = [y, x]
    }
  }
  return d
}

/** Coarse colour class, so the morph pairs hair with hair, shirt with shirt, skin with skin. */
function colourClass(r: number, g: number, b: number) {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const v = max / 255
  const s = max ? (max - min) / max : 0
  if (v < 0.28) return 0 // hair, beard, ink outlines
  if (s < 0.12 && v > 0.85) return 1 // sticker outline, teeth, eye whites
  let h = 0
  if (max !== min) {
    if (max === r) h = ((g - b) / (max - min)) % 6
    else if (max === g) h = (b - r) / (max - min) + 2
    else h = (r - g) / (max - min) + 4
    h = (h * 60 + 360) % 360
  }
  if (h >= 195 && h <= 265 && s > 0.3) return 2 // shirt
  if (h >= 38 && h <= 64 && s > 0.45 && v > 0.6) return 3 // brush stroke, doodles
  if ((h < 38 || h > 340) && s > 0.12 && v > 0.3) return 4 // skin
  return 5
}

interface Sample {
  x: number
  y: number
  r: number
  g: number
  b: number
  h: number
}

/**
 * The hero's living portrait. Both paintings are sampled into one set of points; uExpr crosses
 * between them. Scroll progress then carries each point to a place in the data architecture.
 */
export class HeroEngine {
  private gl: WebGLRenderingContext
  private program: WebGLProgram
  private buffers: Record<string, WebGLBuffer> = {}
  private loc: Record<string, WebGLUniformLocation | null> = {}
  private count = 0
  private uvA!: Float32Array
  private uvB!: Float32Array
  private meta!: Float32Array
  private ref!: Int16Array // node or edge index per point
  private offset!: Float32Array
  private homeA!: Float32Array
  private homeB!: Float32Array
  private a!: Float32Array
  private b!: Float32Array
  private box = { x: 0, y: 0, size: 1 }
  private dpr = Math.min(window.devicePixelRatio || 1, 2)
  private size = { w: 1, h: 1 }
  private vertical = false
  private morph = 0
  private flow = 0
  private exprWanted = false
  private theme: 'dark' | 'light'
  private raf = 0
  private last = 0
  private acc = 0
  private running = false
  private visible = true
  private disposed = false
  private start = performance.now()
  private lastPointer = -Infinity
  private client = { x: -1e4, y: -1e4, dirty: false }
  private frames: number[] = []
  private tiltY: Spring = { x: 0, v: 0, target: 0 }
  private tiltX: Spring = { x: 0, v: 0, target: 0 }
  private px: Spring = { x: -1e4, v: 0, target: -1e4 }
  private py: Spring = { x: -1e4, v: 0, target: -1e4 }
  private pon: Spring = { x: 0, v: 0, target: 0 }
  private expr: Spring = { x: 0, v: 0, target: 0 }
  private io: IntersectionObserver
  private ro: ResizeObserver
  private readonly canvas: HTMLCanvasElement
  private readonly opts: HeroEngineOptions

  constructor(canvas: HTMLCanvasElement, opts: HeroEngineOptions) {
    this.canvas = canvas
    this.opts = opts
    this.theme = opts.theme
    const attrs: WebGLContextAttributes = { alpha: true, antialias: false, premultipliedAlpha: false, powerPreference: 'high-performance' }
    const gl = (canvas.getContext('webgl2', attrs) || canvas.getContext('webgl', attrs)) as WebGLRenderingContext | null
    if (!gl) throw new Error('WebGL unavailable')
    this.gl = gl
    this.program = this.link()
    this.sample()

    canvas.addEventListener('webglcontextlost', this.onLost, false)
    window.addEventListener('pointermove', this.onPointer, { passive: true })
    window.addEventListener('pointerdown', this.onPointer, { passive: true })
    document.documentElement.addEventListener('pointerleave', this.onLeave)
    document.addEventListener('visibilitychange', this.onVisibility)
    this.ro = new ResizeObserver(() => this.layout())
    this.ro.observe(canvas)
    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting
      this.loop()
    })
    this.io.observe(canvas)
    this.layout()
    opts.onReady?.(this.count)
    this.loop()
  }

  setProgress(morph: number, flow: number) {
    this.morph = Math.min(1, Math.max(0, morph))
    this.flow = Math.min(1, Math.max(0, flow))
  }

  /** Ask for the wink-and-point (e.g. while "Let's Connect" is hovered). */
  setExpression(wink: boolean) {
    this.exprWanted = wink
  }

  setTheme(theme: 'dark' | 'light') {
    this.theme = theme
  }

  // ---------- Setup ----------
  private link(): WebGLProgram {
    const { gl } = this
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
      return s
    }
    const p = gl.createProgram()!
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vertexShader))
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fragmentShader))
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link')
    gl.useProgram(p)
    for (const u of ['uRes', 'uCenter', 'uBox', 'uTilt', 'uTime', 'uMorph', 'uFlow', 'uIntro', 'uExpr', 'uVertical', 'uPointer', 'uPointerOn', 'uDotHome', 'uDpr', 'uCobalt', 'uGold', 'uMid', 'uAmbient'])
      this.loc[u] = gl.getUniformLocation(p, u)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    return p
  }

  private read(image: HTMLImageElement): Sample[][] {
    const { grid } = this.opts
    const c = document.createElement('canvas')
    c.width = c.height = grid
    const ctx = c.getContext('2d', { willReadFrequently: true })!
    ctx.drawImage(image, 0, 0, grid, grid)
    const px = ctx.getImageData(0, 0, grid, grid).data
    let n = 1
    while (n < grid) n <<= 1
    const classes: Sample[][] = [[], [], [], [], [], []]
    for (let y = 0; y < grid; y++)
      for (let x = 0; x < grid; x++) {
        const i = (y * grid + x) * 4
        if (px[i + 3] < 140) continue
        classes[colourClass(px[i], px[i + 1], px[i + 2])].push({ x, y, r: px[i], g: px[i + 1], b: px[i + 2], h: hilbert(n, x, y) })
      }
    classes.forEach((list) => list.sort((p, q) => p.h - q.h))
    return classes
  }

  /**
   * Pairs the two paintings point for point. Within each colour class both lists are walked in
   * Hilbert order and matched proportionally, so the class with more pixels in either painting
   * sets the count and neither painting loses density (the hand in the wink gets its own points).
   */
  private sample() {
    const { grid } = this.opts
    const A = this.read(this.opts.images[0])
    const B = this.read(this.opts.images[1])
    const pairs: [Sample, Sample][] = []
    for (let c = 0; c < A.length; c++) {
      const la = A[c]
      const lb = B[c]
      const n = Math.max(la.length, lb.length)
      for (let j = 0; j < n; j++) {
        const sa = la.length ? la[Math.floor((j * la.length) / n)] : lb[Math.floor((j * lb.length) / n)]
        const sb = lb.length ? lb[Math.floor((j * lb.length) / n)] : sa
        pairs.push([sa, sb])
      }
    }
    const n = pairs.length
    this.count = n
    this.uvA = new Float32Array(n * 3)
    this.uvB = new Float32Array(n * 3)
    this.meta = new Float32Array(n * 4)
    this.ref = new Int16Array(n)
    this.offset = new Float32Array(n * 2)
    const colA = new Float32Array(n * 3)
    const colB = new Float32Array(n * 3)

    // Allocation weights: node points by size, wire points by landscape length.
    const nodeW = nodes.map((nd) => nd.r)
    const nodeTotal = nodeW.reduce((s, w) => s + w, 0)
    const edgeW = edges.map(([i, j]) => Math.hypot((nodes[j].land.x - nodes[i].land.x) * 1.6, nodes[j].land.y - nodes[i].land.y))
    const edgeTotal = edgeW.reduce((s, w) => s + w, 0)
    const pick = (weights: number[], total: number) => {
      let r = Math.random() * total
      let i = 0
      while (r > weights[i] && i < weights.length - 1) r -= weights[i++]
      return i
    }
    const dome = (u: number, v: number) => Math.max(0, 1 - ((u - 0.51) ** 2 + ((v - 0.36) * 0.85) ** 2) / 0.28)

    pairs.forEach(([sa, sb], k) => {
      const jit = () => (Math.random() - 0.5) * 0.12
      const ua = (sa.x + 0.5 + jit()) / grid
      const va = (sa.y + 0.5 + jit()) / grid
      const ub = (sb.x + 0.5 + jit()) / grid
      const vb = (sb.y + 0.5 + jit()) / grid
      this.uvA.set([ua, va, dome(ua, va)], k * 3)
      this.uvB.set([ub, vb, dome(ub, vb)], k * 3)
      colA.set([sa.r / 255, sa.g / 255, sa.b / 255], k * 3)
      colB.set([sb.r / 255, sb.g / 255, sb.b / 255], k * 3)
      const seed = Math.random()
      const roll = Math.random()
      if (roll < 0.34) {
        const ni = pick(nodeW, nodeTotal)
        this.ref[k] = ni
        if (Math.random() < 0.58) {
          // On the ring.
          const ang = Math.random() * Math.PI * 2
          const rad = 1 + (Math.random() - 0.5) * 0.12
          this.offset[k * 2] = Math.cos(ang) * rad
          this.offset[k * 2 + 1] = Math.sin(ang) * rad
        } else {
          // In the core.
          this.offset[k * 2] = gauss() * 0.3
          this.offset[k * 2 + 1] = gauss() * 0.3
        }
        this.meta.set([seed, 0, nodes[ni].along, nodes[ni].along], k * 4)
      } else if (roll < 0.93) {
        const ei = pick(edgeW, edgeTotal)
        this.ref[k] = ei
        this.meta.set([seed, 1, nodes[edges[ei][0]].along, nodes[edges[ei][1]].along], k * 4)
      } else {
        this.offset[k * 2] = Math.random()
        this.offset[k * 2 + 1] = Math.random()
        this.meta.set([seed, 2, 0.5, 0.5], k * 4)
      }
    })
    this.homeA = new Float32Array(n * 3)
    this.homeB = new Float32Array(n * 3)
    this.a = new Float32Array(n * 2)
    this.b = new Float32Array(n * 2)
    this.buffer('aColorA', colA, 3)
    this.buffer('aColorB', colB, 3)
    this.buffer('aMeta', this.meta, 4)
  }

  private buffer(name: string, data: Float32Array, size: number) {
    const { gl } = this
    const buf = this.buffers[name] ?? gl.createBuffer()!
    this.buffers[name] = buf
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    const at = gl.getAttribLocation(this.program, name)
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0)
  }

  /** Recomputes every pixel position from the portrait box and the stage size. */
  private layout() {
    const cr = this.canvas.getBoundingClientRect()
    const pr = this.opts.portraitEl.getBoundingClientRect()
    const w = Math.max(1, cr.width)
    const h = Math.max(1, cr.height)
    this.size = { w, h }
    this.vertical = h > w
    this.canvas.width = Math.round(w * this.dpr)
    this.canvas.height = Math.round(h * this.dpr)
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    const size = Math.min(pr.width, pr.height)
    this.box = { x: pr.left - cr.left + (pr.width - size) / 2, y: pr.top - cr.top + (pr.height - size) / 2, size }

    const pts = nodes.map((nd) => {
      const p = this.vertical ? nd.port : nd.land
      return [(p.x / 100) * w, (p.y / 100) * h]
    })
    const unit = Math.min(w, h) * 0.017
    for (let k = 0; k < this.count; k++) {
      for (const [uv, home] of [[this.uvA, this.homeA], [this.uvB, this.homeB]] as const) {
        home[k * 3] = this.box.x + uv[k * 3] * size
        home[k * 3 + 1] = this.box.y + uv[k * 3 + 1] * size
        home[k * 3 + 2] = uv[k * 3 + 2] * size * 0.16
      }
      const kind = this.meta[k * 4 + 1]
      const ref = this.ref[k]
      if (kind === 0) {
        const R = unit * nodes[ref].r
        this.a[k * 2] = this.b[k * 2] = pts[ref][0] + this.offset[k * 2] * R
        this.a[k * 2 + 1] = this.b[k * 2 + 1] = pts[ref][1] + this.offset[k * 2 + 1] * R
      } else if (kind === 1) {
        const [i, j] = edges[ref]
        this.a[k * 2] = pts[i][0]
        this.a[k * 2 + 1] = pts[i][1]
        this.b[k * 2] = pts[j][0]
        this.b[k * 2 + 1] = pts[j][1]
      } else {
        this.a[k * 2] = this.b[k * 2] = this.offset[k * 2] * w
        this.a[k * 2 + 1] = this.b[k * 2 + 1] = this.offset[k * 2 + 1] * h
      }
    }
    this.buffer('aHomeA', this.homeA, 3)
    this.buffer('aHomeB', this.homeB, 3)
    this.buffer('aA', this.a, 2)
    this.buffer('aB', this.b, 2)
  }

  // ---------- Input ----------
  // Pointer events only record coordinates; the frame resolves them with one batched layout read.
  private onPointer = (e: PointerEvent) => {
    this.client.x = e.clientX
    this.client.y = e.clientY
    this.client.dirty = true
    this.lastPointer = performance.now()
  }
  private onLeave = () => {
    this.pon.target = 0
  }
  private onVisibility = () => this.loop()
  private onLost = (e: Event) => {
    e.preventDefault()
    this.stop()
    this.opts.onFail?.()
  }

  // ---------- Loop ----------
  private loop() {
    const go = this.visible && document.visibilityState === 'visible' && !this.disposed
    if (go && !this.running) {
      this.running = true
      this.last = performance.now()
      this.raf = requestAnimationFrame(this.frame)
    } else if (!go) this.stop()
  }

  private stop() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  private frame = (now: number) => {
    if (!this.running) return
    const dt = Math.min(0.1, (now - this.last) / 1000)
    this.last = now
    this.acc += dt
    const t = (now - this.start) / 1000

    if (this.client.dirty) {
      this.client.dirty = false
      const cr = this.canvas.getBoundingClientRect()
      this.px.target = this.client.x - cr.left
      this.py.target = this.client.y - cr.top
      this.pon.target = 1
      this.tiltY.target = ((this.client.x / window.innerWidth) * 2 - 1) * 0.3
      this.tiltX.target = ((this.client.y / window.innerHeight) * 2 - 1) * -0.16
    }
    // Intelligent idle: after 3.5 s without input the portrait drifts on a slow Lissajous path.
    if (now - this.lastPointer > 3500) {
      this.tiltY.target = Math.sin(t * 0.23) * 0.13
      this.tiltX.target = Math.sin(t * 0.17 + 1.2) * 0.06
      this.pon.target = 0
    }

    // Expression: a one-time greeting shortly after the portrait appears, then on intent
    // (pointer resting on the portrait, or "Let's Connect" hovered). Only while it is a portrait.
    const { box } = this
    const onPortrait =
      this.pon.target > 0.5 && this.px.target > box.x && this.px.target < box.x + box.size && this.py.target > box.y && this.py.target < box.y + box.size
    const greeting = t > 1.7 && t < 3.6
    this.expr.target = this.morph < 0.12 && (greeting || onPortrait || this.exprWanted) ? 1 : 0

    let n = 0
    while (this.acc >= STEP && n < MAX_STEPS) {
      step(this.tiltY, 30)
      step(this.tiltX, 30)
      step(this.px, 160)
      step(this.py, 160)
      step(this.pon, 50)
      step(this.expr, 34)
      this.acc -= STEP
      n++
    }
    if (n === MAX_STEPS) this.acc = 0

    const { gl, loc, size } = this
    const pal = PALETTES[this.theme]
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(loc.uRes, size.w, size.h)
    gl.uniform2f(loc.uCenter, box.x + box.size / 2, box.y + box.size / 2)
    gl.uniform3f(loc.uBox, box.x, box.y, box.size)
    gl.uniform2f(loc.uTilt, this.tiltY.x, this.tiltX.x)
    gl.uniform1f(loc.uTime, t)
    gl.uniform1f(loc.uMorph, this.morph)
    gl.uniform1f(loc.uFlow, this.flow)
    gl.uniform1f(loc.uIntro, Math.min(1, t / 1.6))
    gl.uniform1f(loc.uExpr, Math.min(1, Math.max(0, this.expr.x)))
    gl.uniform1f(loc.uVertical, this.vertical ? 1 : 0)
    gl.uniform2f(loc.uPointer, this.px.x, this.py.x)
    gl.uniform1f(loc.uPointerOn, Math.max(0, Math.min(1, this.pon.x)))
    gl.uniform1f(loc.uDotHome, (box.size / this.opts.grid) * 1.34 * this.dpr)
    gl.uniform1f(loc.uDpr, this.dpr)
    gl.uniform3fv(loc.uCobalt, pal.cobalt)
    gl.uniform3fv(loc.uMid, pal.mid)
    gl.uniform3fv(loc.uGold, pal.gold)
    gl.uniform3fv(loc.uAmbient, pal.ambient)
    gl.drawArrays(gl.POINTS, 0, this.count)

    this.adapt(dt)
    this.raf = requestAnimationFrame(this.frame)
  }

  /** Adaptive quality: if the first frames run slowly, lower the render resolution once. */
  private adapt(dt: number) {
    if (this.frames.length >= 90) return
    this.frames.push(dt)
    if (this.frames.length === 90) {
      const median = [...this.frames].sort((x, y) => x - y)[45]
      if (median > 1 / 40 && this.dpr > 1) {
        this.dpr = 1
        this.layout()
      }
    }
  }

  dispose() {
    this.disposed = true
    this.stop()
    this.io.disconnect()
    this.ro.disconnect()
    window.removeEventListener('pointermove', this.onPointer)
    window.removeEventListener('pointerdown', this.onPointer)
    document.documentElement.removeEventListener('pointerleave', this.onLeave)
    document.removeEventListener('visibilitychange', this.onVisibility)
    this.canvas.removeEventListener('webglcontextlost', this.onLost)
    const { gl } = this
    Object.values(this.buffers).forEach((b) => gl.deleteBuffer(b))
    gl.deleteProgram(this.program)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
