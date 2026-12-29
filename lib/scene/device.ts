import type { Pen } from './pen.ts'
import { clamp, mix, rnd, type Draw } from './art.ts'

type Point = [number, number, number]

const TAU = Math.PI * 2
const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k), 4)

/** Heights of base, board, heatsink and lid, closed and fully apart. */
const CLOSED = [-0.3, -0.12, 0, 0.02]
const APART = [-0.95, -0.2, 0.62, 1.45]

/**
 * The router on the front page. `k` pulls it apart; `turn` is how far the
 * visitor has spun it. Boxes are painted back to front so near faces hide far ones.
 */
export function drawDevice(g: Pen, frame: Parameters<Draw>[1], turn = 0) {
  const { w, h, t, k, px, py, ink, bg, font, words } = frame
  const yaw = -0.62 + Math.sin(t * 0.16) * 0.12 + px * 0.2 + turn
  const pitch = 0.5 + py * 0.08
  const unit = Math.min(w * 0.165, h * 0.168)
  const cx = w * 0.5
  const cy = h * 0.565
  const [sy, cyaw, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)]

  const depth = ([x, y, z]: Point) => y * sp + (x * sy + z * cyaw) * cp
  const project = (p: Point): [number, number] => {
    const [x, y, z] = p
    const flat = x * cyaw - z * sy
    const up = y * cp - (x * sy + z * cyaw) * sp
    const near = 7 / (7 - depth(p) * 0.55)
    return [cx + flat * unit * near, cy - up * unit * near]
  }
  const face = (points: Point[], fill: string | null, width: number) => {
    g.beginPath()
    points.forEach((p, i) => (i ? g.lineTo(...project(p)) : g.moveTo(...project(p))))
    g.closePath()
    if (fill) {
      g.fillStyle = fill
      g.fill()
    }
    g.lineWidth = width
    g.stroke()
  }
  const line = (a: Point, b: Point, width = 1) => {
    g.lineWidth = width
    g.beginPath()
    g.moveTo(...project(a))
    g.lineTo(...project(b))
    g.stroke()
  }
  const box = (at: Point, [a, b, c]: Point, width: number, fill = bg) => {
    const [x, y, z] = at
    const [x0, x1, y1, z0, z1] = [x - a / 2, x + a / 2, y + b, z - c / 2, z + c / 2]
    const nearZ = depth([x, y, z0]) < depth([x, y, z1]) ? z1 : z0
    const nearX = depth([x0, y, z]) < depth([x1, y, z]) ? x1 : x0
    const side: Point[] = [
      [x0, y, nearZ],
      [x1, y, nearZ],
      [x1, y1, nearZ],
      [x0, y1, nearZ],
    ]
    const end: Point[] = [
      [nearX, y, z0],
      [nearX, y, z1],
      [nearX, y1, z1],
      [nearX, y1, z0],
    ]
    const top: Point[] = [
      [x0, y1, z0],
      [x1, y1, z0],
      [x1, y1, z1],
      [x0, y1, z1],
    ]
    for (const points of [side, end, top]) face(points, fill, width)
  }
  /** Parts on one level overlap on screen, so the far ones go first whatever the angle. */
  const level = (parts: { at: Point; draw: () => void }[]) =>
    parts.sort((a, b) => depth(a.at) - depth(b.at)).forEach((part) => part.draw())
  const part = (at: Point, size: Point, width: number, fill?: string) => ({
    at,
    draw: () => box(at, size, width, fill),
  })

  const [base, board, sink, lid] = CLOSED.map((v, i) => mix(v, APART[i], easeOut(k)))

  box([0, base, 0], [4.4, 0.26, 2.7], 1.8)
  const floor = base + 0.26
  face(
    [
      [-1.95, floor, -1.1],
      [1.95, floor, -1.1],
      [1.95, floor, 1.1],
      [-1.95, floor, 1.1],
    ],
    bg,
    1,
  )
  const corners = [-1.7, 1.7].flatMap((x) => [-0.9, 0.9].map((z): Point => [x, floor, z]))
  level(corners.map((at) => part(at, [0.16, 0.1, 0.16], 1)))

  box([0, board, 0], [3.9, 0.07, 2.25], 1.8)
  const Y = board + 0.07
  for (let i = 0; i < 15; i++) {
    const x = -1.7 + i * 0.24
    const z = -0.85 + rnd(i) * 0.5
    line([x, Y, z], [x, Y, z + 0.45])
    line([x, Y, z + 0.45], [x + (rnd(i + 7) > 0.5 ? 0.22 : -0.22), Y, z + 0.68])
  }
  level([
    ...[0, 1, 2, 3].map((i) => part([-1.3 + i * 0.62, Y, -0.92], [0.46, 0.3, 0.36], 1.3)),
    part([1.45, Y, -0.9], [0.36, 0.24, 0.4], 1.3),
    part([-0.25, Y, 0.12], [0.95, 0.1, 0.8], 1.4),
    part([0.95, Y, -0.05], [0.42, 0.09, 0.62], 1.3),
    part([1.5, Y, -0.05], [0.42, 0.09, 0.62], 1.3),
    ...[0, 1, 2, 3].map((i) => {
      const at: Point = [-1.62, Y, 0.05 + i * 0.2]
      return {
        at,
        draw: () => {
          box(at, [0.09, 0.03, 0.09], 1)
          line(at, [at[0], Y + 0.24, at[2]], 1.6)
        },
      }
    }),
    ...Array.from({ length: 7 }, (_, i) =>
      part([-1.1 + i * 0.34, Y, 0.93], [0.13, 0.07, 0.13], 0.9),
    ),
    part([1.05, Y, 0.62], [0.6, 0.11, 0.4], 1.4, ink),
  ])
  level(
    Array.from({ length: 9 }, (_, i) =>
      part([-0.63 + i * 0.095, sink, 0.12], [0.035, 0.3, 0.8], 0.9),
    ),
  )

  const antennas = [-1.9, -0.65, 0.65, 1.9].map((x) =>
    part([x, lid + 0.32, -1.42], [0.17, 0.95, 0.09], 1.3),
  )
  const antennasBehind = depth([0, 0, -1.42]) < depth([0, 0, 0])
  if (antennasBehind) level(antennas)
  box([0, lid, 0], [4.4, 0.42, 2.7], 1.8)
  const roof = lid + 0.42
  for (let i = 0; i < 13; i++)
    line([-1.5 + i * 0.25, roof, -0.85], [-1.5 + i * 0.25, roof, 0.35], 1.6)
  face(
    [
      [-1.9, roof, 0.62],
      [1.9, roof, 0.62],
      [1.9, roof, 1.1],
      [-1.9, roof, 1.1],
    ],
    null,
    1,
  )
  g.fillStyle = ink
  for (let i = 0; i < 5; i++) {
    g.beginPath()
    g.arc(...project([-1.6 + i * 0.24, roof, 0.86]), 2.2, 0, TAU)
    g.fill()
  }
  if (!antennasBehind) level(antennas)

  // Part names appear once the lid is clear of them.
  const shown = clamp((k - 0.55) * 4)
  if (!shown || w < 520 || !words.length) return
  g.globalAlpha = shown
  g.fillStyle = ink
  g.font = `500 15px ${font}`
  const below = project([0, base, 0])[1] + unit * 1.75
  const labels: [Point, string][] = [
    [[-1.62, Y + 0.24, 0.65], words[0]],
    [[1.05, Y + 0.05, 0.82], words[1]],
  ]
  for (const [at, text] of labels) {
    const [x, y] = project(at)
    const side = x < cx ? -1 : 1
    g.lineWidth = 1
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + side * 16, below)
    g.lineTo(x + side * 34, below)
    g.stroke()
    g.textAlign = side < 0 ? 'right' : 'left'
    g.fillText(text ?? '', x + side * 42, below + 5)
  }
  g.textAlign = 'left'
  g.globalAlpha = 1
}
