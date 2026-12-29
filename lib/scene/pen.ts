/*
 * Scenes draw with plain Canvas 2D calls. The same draw function can also run
 * against a Recorder, which keeps the strokes as point lists instead of pixels.
 * That is what lets one picture turn into the next: record both, pair the
 * strokes, move the points. No scene needs its own transition code.
 */
export type Pen = Pick<
  CanvasRenderingContext2D,
  | 'save'
  | 'restore'
  | 'translate'
  | 'rotate'
  | 'scale'
  | 'beginPath'
  | 'closePath'
  | 'moveTo'
  | 'lineTo'
  | 'arc'
  | 'rect'
  | 'stroke'
  | 'fill'
  | 'clip'
  | 'strokeRect'
  | 'fillRect'
  | 'fillText'
  | 'setLineDash'
  | 'strokeStyle'
  | 'fillStyle'
  | 'lineWidth'
  | 'globalAlpha'
  | 'font'
  | 'textAlign'
>

/** Points per stroke. Every stroke has the same count so any two can be paired. */
const POINTS = 29
const TAU = Math.PI * 2

export interface Stroke {
  /** x0, y0, x1, y1, ... evenly spaced along the stroke. */
  points: Float32Array
  width: number
  alpha: number
  length: number
}

type Matrix = [number, number, number, number, number, number]

export function resample(path: number[]): Stroke['points'] {
  const lengths = [0]
  for (let i = 2; i < path.length; i += 2)
    lengths.push(
      lengths[lengths.length - 1] + Math.hypot(path[i] - path[i - 2], path[i + 1] - path[i - 1]),
    )
  const total = lengths[lengths.length - 1]
  const out = new Float32Array(POINTS * 2)
  let seg = 1
  for (let i = 0; i < POINTS; i++) {
    const at = (total * i) / (POINTS - 1)
    while (seg < lengths.length - 1 && lengths[seg] < at) seg++
    const span = lengths[seg] - lengths[seg - 1] || 1
    const k = Math.min(1, Math.max(0, (at - lengths[seg - 1]) / span))
    for (const axis of [0, 1]) {
      const from = path[(seg - 1) * 2 + axis]
      out[i * 2 + axis] = from + ((path[seg * 2 + axis] ?? from) - from) * k
    }
  }
  return out
}

export class Recorder implements Pen {
  strokes: Stroke[] = []
  strokeStyle: Pen['strokeStyle'] = ''
  fillStyle: Pen['fillStyle'] = ''
  lineWidth = 1
  globalAlpha = 1
  font = ''
  textAlign: CanvasTextAlign = 'left'
  private matrix: Matrix
  private stack: { matrix: Matrix; lineWidth: number; globalAlpha: number }[] = []
  private paths: number[][] = []

  constructor(x = 0, y = 0) {
    this.matrix = [1, 0, 0, 1, x, y]
  }
  save() {
    this.stack.push({
      matrix: [...this.matrix],
      lineWidth: this.lineWidth,
      globalAlpha: this.globalAlpha,
    })
  }
  restore() {
    Object.assign(this, this.stack.pop())
  }
  private multiply([a, b, c, d, e, f]: Matrix) {
    const [A, B, C, D, E, F] = this.matrix
    this.matrix = [
      A * a + C * b,
      B * a + D * b,
      A * c + C * d,
      B * c + D * d,
      A * e + C * f + E,
      B * e + D * f + F,
    ]
  }
  translate(x: number, y: number) {
    this.multiply([1, 0, 0, 1, x, y])
  }
  scale(x: number, y: number) {
    this.multiply([x, 0, 0, y, 0, 0])
  }
  rotate(angle: number) {
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    this.multiply([c, s, -s, c, 0, 0])
  }
  private point(x: number, y: number) {
    const [a, b, c, d, e, f] = this.matrix
    this.paths[this.paths.length - 1].push(a * x + c * y + e, b * x + d * y + f)
  }
  beginPath() {
    this.paths = []
  }
  moveTo(x: number, y: number) {
    this.paths.push([])
    this.point(x, y)
  }
  lineTo(x: number, y: number) {
    if (!this.paths.length) this.paths.push([])
    this.point(x, y)
  }
  closePath() {
    const path = this.paths[this.paths.length - 1]
    if (path) path.push(path[0], path[1])
  }
  arc(x: number, y: number, r: number, from: number, to: number) {
    this.paths.push([])
    const steps = Math.max(6, Math.ceil((Math.abs(to - from) / TAU) * 28))
    for (let i = 0; i <= steps; i++) {
      const angle = from + ((to - from) * i) / steps
      this.point(x + Math.cos(angle) * r, y + Math.sin(angle) * r)
    }
  }
  rect(x: number, y: number, w: number, h: number) {
    this.moveTo(x, y)
    this.lineTo(x + w, y)
    this.lineTo(x + w, y + h)
    this.lineTo(x, y + h)
    this.closePath()
  }
  strokeRect(x: number, y: number, w: number, h: number) {
    const open = this.paths
    this.paths = []
    this.rect(x, y, w, h)
    this.stroke()
    this.paths = open
  }
  stroke() {
    if (this.globalAlpha < 0.04) return
    for (const path of this.paths) {
      if (path.length < 4) continue
      let length = 0
      for (let i = 2; i < path.length; i += 2)
        length += Math.hypot(path[i] - path[i - 2], path[i + 1] - path[i - 1])
      if (length < 2) continue
      this.strokes.push({
        points: resample(path),
        width: this.lineWidth,
        alpha: this.globalAlpha,
        length,
      })
    }
  }
  // Fills, text and dashes have no strokes to move; they come back with the real picture.
  fill() {}
  clip() {}
  fillRect() {}
  fillText() {}
  setLineDash() {}
}

const middle = (s: Stroke, axis: 0 | 1) => {
  let sum = 0
  for (let i = axis; i < s.points.length; i += 2) sum += s.points[i]
  return sum / POINTS
}

export type Pair = [from: Stroke, to: Stroke]

/** Longest strokes win when a scene has more than `max`; neighbours pair with neighbours. */
export function pairStrokes(from: Stroke[], to: Stroke[], max = 260): Pair[] {
  const pick = (strokes: Stroke[]) =>
    [...strokes]
      .sort((a, b) => b.length - a.length)
      .slice(0, max)
      .sort((a, b) => middle(a, 0) + middle(a, 1) * 0.4 - middle(b, 0) - middle(b, 1) * 0.4)
  const a = pick(from)
  const b = pick(to)
  const count = Math.max(a.length, b.length)
  if (!a.length || !b.length) return []
  return Array.from({ length: count }, (_, i) => {
    const source = a[Math.floor((i * a.length) / count)]
    const target = b[Math.floor((i * b.length) / count)]
    return [source, untwist(source, target)]
  })
}

/** Runs the target backwards when that keeps the endpoints closer, so lines do not flip over. */
function untwist(source: Stroke, target: Stroke): Stroke {
  const s = source.points
  const t = target.points
  const end = t.length - 2
  const straight =
    Math.hypot(s[0] - t[0], s[1] - t[1]) + Math.hypot(s[end] - t[end], s[end + 1] - t[end + 1])
  const crossed =
    Math.hypot(s[0] - t[end], s[1] - t[end + 1]) + Math.hypot(s[end] - t[0], s[end + 1] - t[1])
  if (straight <= crossed) return target
  const points = new Float32Array(t.length)
  for (let i = 0; i <= end; i += 2) {
    points[i] = t[end - i]
    points[i + 1] = t[end - i + 1]
  }
  return { ...target, points }
}

const smooth = (k: number) => k * k * (3 - 2 * k)

/** Draws the lines on their way from one picture to the other. `k` runs 0 to 1. */
export function drawBetween(g: Pen, pairs: Pair[], k: number, opacity = 1) {
  pairs.forEach(([from, to], i) => {
    // Strokes leave one after another, so the picture unravels instead of melting.
    const own = smooth(Math.min(1, Math.max(0, k * 1.5 - (i / pairs.length) * 0.5)))
    g.globalAlpha = opacity * (from.alpha + (to.alpha - from.alpha) * own)
    g.lineWidth = from.width + (to.width - from.width) * own
    g.beginPath()
    for (let p = 0; p < from.points.length; p += 2) {
      const x = from.points[p] + (to.points[p] - from.points[p]) * own
      const y = from.points[p + 1] + (to.points[p + 1] - from.points[p + 1]) * own
      if (p) g.lineTo(x, y)
      else g.moveTo(x, y)
    }
    g.stroke()
  })
  g.globalAlpha = 1
}
