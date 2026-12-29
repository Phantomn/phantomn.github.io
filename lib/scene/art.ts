import type { Pen } from './pen.ts'

export interface Frame {
  w: number
  h: number
  /** Seconds. */
  t: number
  /** What the visitor sets, 0 to 1. */
  k: number
  /** Pointer position, -1 to 1 on both axes. */
  px: number
  py: number
  ink: string
  bg: string
  /** Font family of the page, for labels inside the picture. */
  font: string
  words: string[]
}

export type Draw = (g: Pen, f: Frame) => void

const TAU = Math.PI * 2
/** Stable noise: the same index always lands in the same place. */
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))

/** Greatest schema depth on the slider, and the depth where the server was seen to crash. */
export const NEST_MAX = 8000
export const NEST_CRASH = 7000
export const nestDepth = (k: number) => Math.round((k * NEST_MAX) / 100) * 100

/** llama.cpp: a schema nested inside itself until the stack runs out. */
const nest: Draw = (g, { w, h, t, k, px, py, ink }) => {
  const used = clamp(nestDepth(k) / NEST_CRASH)
  const crashed = used >= 1
  const broken = crashed ? 0.35 + 0.65 * clamp((k - NEST_CRASH / NEST_MAX) * 8) : 0
  const frames = Math.round(3 + used * 43)
  const size = Math.min(w * 0.84, h * 1.25)
  const phase = crashed ? 0 : (t * 0.55) % 1
  g.save()
  g.translate(w * 0.45, h / 2)
  for (let i = 0; i < frames; i++) {
    const depth = i - phase
    const zoom = Math.pow(0.885, depth)
    const r = size * zoom
    const lean = crashed ? 0 : Math.sin(t * 0.17) * 0.02 * depth
    g.save()
    g.translate(
      px * w * 0.0044 * depth * depth * zoom + broken * (rnd(i) - 0.5) * r * 0.5,
      py * h * 0.0044 * depth * depth * zoom + broken * (rnd(i + 60) - 0.5) * r * 0.42,
    )
    g.rotate(lean + px * 0.012 * depth + broken * (rnd(i + 20) - 0.5) * 0.9)
    g.globalAlpha = depth < 1 ? clamp(1 - phase + i) : 1
    g.lineWidth = Math.max(0.7, 2.2 * zoom)
    g.strokeRect(-r / 2, -r * 0.31, r, r * 0.62)
    g.restore()
  }
  g.restore()
  // The stack, filling from the bottom.
  const cells = 32
  const x = w - 30
  const top = h * 0.16
  const step = (h * 0.68) / cells
  g.fillStyle = ink
  for (let i = 0; i < cells; i++) {
    const y = top + (cells - 1 - i) * step
    const on = i < used * cells
    g.globalAlpha = on ? 1 : 0.35
    g.lineWidth = on ? Math.max(2, step * 0.6) : 1
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + 22, y)
    g.stroke()
  }
  g.globalAlpha = 1
}

/** Packets in the picture: a trickle at 0, a wall of them at 1. */
export const packets = (k: number) => Math.round(8 + k ** 1.6 * 900)

/** Achilles: packets hit the controller from every side, the signal inside keeps its shape. */
const storm: Draw = (g, { w, h, t, k, ink, bg }) => {
  const bw = Math.min(w * 0.46, 460)
  const bh = Math.min(h * 0.34, 230)
  const x0 = (w - bw) / 2
  const y0 = (h - bh) / 2
  const count = packets(k)
  g.fillStyle = ink
  for (let i = 0; i < count; i++) {
    const side = i % 4
    const at = rnd(i + 3)
    const q = (rnd(i + 9) + t * (0.16 + rnd(i) * 0.3)) % 1
    const [ax, ay, bx, by] = [
      [-10, at * h, x0 - 6, y0 + at * bh],
      [w + 10, at * h, x0 + bw + 6, y0 + at * bh],
      [at * w, -10, x0 + at * bw, y0 - 6],
      [at * w, h + 10, x0 + at * bw, y0 + bh + 6],
    ][side]
    const hit = 0.72
    if (q < hit) {
      const s = q / hit
      const x = mix(ax, bx, s * s)
      const y = mix(ay, by, s * s)
      const d = Math.hypot(bx - ax, by - ay) || 1
      const l = (7 + 18 * s) * (0.8 + k * 0.7)
      g.lineWidth = 1.3
      g.globalAlpha = 0.25 + 0.75 * s
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x - ((bx - ax) / d) * l, y - ((by - ay) / d) * l)
      g.stroke()
    } else {
      const s = (q - hit) / (1 - hit)
      const spread = (rnd(i + 5) - 0.5) * 70 * s
      const back = 46 * s
      g.globalAlpha = 1 - s
      g.fillRect(
        bx + (side < 2 ? (side ? back : -back) : spread) - 1.3,
        by + (side < 2 ? spread : side === 2 ? -back : back) - 1.3,
        2.6,
        2.6,
      )
    }
  }
  g.globalAlpha = 1
  g.fillStyle = bg
  g.fillRect(x0, y0, bw, bh)
  g.lineWidth = 2.2
  g.strokeRect(x0, y0, bw, bh)
  g.save()
  g.beginPath()
  g.rect(x0, y0, bw, bh)
  g.clip()
  g.lineWidth = 3
  g.beginPath()
  const period = bw / 5
  const shift = (t * 46) % period
  const amp = bh * 0.2
  const mid = y0 + bh / 2
  g.moveTo(x0 - period - shift, mid + amp)
  for (let x = x0 - period - shift; x < x0 + bw + period; x += period) {
    g.lineTo(x, mid - amp)
    g.lineTo(x + period / 2, mid - amp)
    g.lineTo(x + period / 2, mid + amp)
    g.lineTo(x + period, mid + amp)
  }
  g.stroke()
  g.restore()
}

export const CAMERAS = 40

/** CCTV: forty cameras watch the pointer; the collected ones have a filled lens. */
const cams: Draw = (g, { w, h, k, px, py, ink, bg }) => {
  const columns = w > h * 1.1 ? 8 : 5
  const rows = CAMERAS / columns
  const cw = w / columns
  const ch = h / rows
  const z = Math.min(cw, ch) * 0.3
  const done = Math.round(k * CAMERAS)
  const tx = (px * 0.5 + 0.5) * w
  const ty = (py * 0.5 + 0.5) * h
  for (let i = 0; i < CAMERAS; i++) {
    const x = ((i % columns) + 0.5) * cw
    const y = (Math.floor(i / columns) + 0.5) * ch
    const flip = tx < x ? -1 : 1
    const angle = clamp(Math.atan2(ty - y, Math.abs(tx - x)), -0.6, 0.6)
    g.save()
    g.translate(x, y)
    g.scale(flip, 1)
    g.lineWidth = 1.6
    g.beginPath()
    g.moveTo(-z * 0.3, -z * 0.95)
    g.lineTo(-z * 0.3, -z * 0.1)
    g.moveTo(-z * 0.62, -z * 0.95)
    g.lineTo(z * 0.02, -z * 0.95)
    g.stroke()
    g.rotate(angle)
    g.fillStyle = bg
    g.beginPath()
    g.rect(-z, -z * 0.36, z * 1.75, z * 0.72)
    g.fill()
    g.stroke()
    g.beginPath()
    g.moveTo(z * 0.75, -z * 0.46)
    g.lineTo(-z * 1.08, -z * 0.46)
    g.stroke()
    g.beginPath()
    g.arc(z * 0.75, 0, z * 0.27, 0, TAU)
    g.fillStyle = i < done ? ink : bg
    g.fill()
    g.stroke()
    g.restore()
  }
}

/** The IEC 62443-4-2 groups the tool checks over the wire: FR2, FR3, FR4, FR7. */
const AUTOMATED = [false, true, true, true, false, false, true]

/** 62443: the tool runs down the four groups it covers; the other three stay manual. */
const reqs: Draw = (g, { w, h, k, ink, font }) => {
  const gap = w * 0.02
  const x0 = w * 0.05
  const cw = (w - 2 * x0 - gap * 6) / 7
  const rows = Math.max(12, Math.round(h / 26))
  const y0 = h * 0.14
  const rh = (h * 0.74) / rows
  const scan = k * 1.001
  g.fillStyle = ink
  AUTOMATED.forEach((auto, c) => {
    const x = x0 + c * (cw + gap)
    for (let r = 0; r < rows; r++) {
      const y = y0 + (r + 0.5) * rh
      const checked = auto && scan > r / rows
      g.globalAlpha = auto ? 1 : 0.45
      g.lineWidth = checked ? rh * 0.42 : 1.2
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + cw * (0.45 + 0.55 * rnd(c * 31 + r)), y)
      g.stroke()
    }
    g.globalAlpha = auto ? 1 : 0.6
    g.font = `600 ${clamp(cw * 0.24, 12, 17)}px ${font}`
    g.fillText(`FR${c + 1}`, x, y0 - 14)
    if (auto && scan > 0 && scan < 1) {
      g.globalAlpha = 1
      g.lineWidth = 1.5
      g.beginPath()
      g.moveTo(x - 5, y0 + scan * rows * rh)
      g.lineTo(x + cw + 5, y0 + scan * rows * rh)
      g.stroke()
    }
  })
  g.globalAlpha = 1
}

export const TEAMS = 17
export const OUR_RANK = 6

/** Locked Shields: seventeen teams as rings. The sixth turns its guard toward the attack. */
const rings: Draw = (g, { w, h, t, k, ink }) => {
  const cx = w / 2
  const cy = h / 2
  const radius = Math.min(w * 0.46, h * 0.44)
  const step = radius / TEAMS
  const ours = step * OUR_RANK
  const attack = k * TAU - Math.PI / 2
  for (let i = 0; i < 150; i++) {
    const angle = attack + (rnd(i) - 0.5) * 1.15
    const q = (rnd(i + 4) + t * (0.12 + rnd(i + 2) * 0.22)) % 1
    const r = mix(Math.max(w, h) * 0.72, ours + step * 0.7, q * q)
    g.globalAlpha = q < 0.9 ? 0.2 + q * 0.8 : (1 - q) * 10
    g.lineWidth = 1.4
    g.beginPath()
    g.moveTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r)
    g.lineTo(cx + Math.cos(angle) * (r + 20), cy + Math.sin(angle) * (r + 20))
    g.stroke()
  }
  g.globalAlpha = 1
  for (let i = 1; i <= TEAMS; i++) {
    const turn = t * (0.03 + 0.008 * (TEAMS - i)) * (i % 2 ? 1 : -1) + i
    g.lineWidth = 1.2
    g.beginPath()
    g.arc(cx, cy, step * i, turn, turn + TAU * (i === OUR_RANK ? 1 : 0.86))
    g.stroke()
  }
  g.lineWidth = step * 0.72
  g.beginPath()
  g.arc(cx, cy, ours, attack - 0.85, attack + 0.85)
  g.stroke()
  g.fillStyle = ink
  g.beginPath()
  g.arc(cx, cy, step * 0.42, 0, TAU)
  g.fill()
}

const SHIP: [number, number][][] = [
  [
    [-250, -42],
    [250, -62],
    [205, 40],
    [-215, 40],
  ],
  ...[0, 1, 2, 3, 4].flatMap((i) =>
    Array.from({ length: i % 2 ? 2 : 3 }, (_, j): [number, number][] => [
      [-215 + i * 46, -46 - j * 24],
      [-173 + i * 46, -48 - j * 24],
      [-173 + i * 46, -72 - j * 24],
      [-215 + i * 46, -70 - j * 24],
    ]),
  ),
  [
    [50, -56],
    [140, -60],
    [140, -128],
    [50, -128],
  ],
  [
    [42, -128],
    [150, -128],
    [142, -148],
    [50, -148],
  ],
]

/** APEX: the position the ship reports drifts away from the ship. */
const sea: Draw = (g, { w, h, t, k, ink, bg, font, words }) => {
  const horizon = h * 0.62
  const wave = (x: number, row: number) =>
    Math.sin(x * 0.006 + t * 0.7 + row * 0.9) * (4 + row * 2.1) +
    Math.sin(x * 0.013 - t * 0.5 + row) * (2 + row)
  const u = Math.min(w, h * 1.4) * 0.00085
  const shipX = w * 0.28
  const ghostX = shipX + k * w * 0.46
  const ship = (x: number, reported: boolean) => {
    g.save()
    g.translate(x, horizon + wave(x, 2) + 6)
    g.rotate((wave(x + 50, 2) - wave(x - 50, 2)) / 130)
    g.lineWidth = reported ? 1.2 : 2
    g.setLineDash(reported ? [5, 6] : [])
    g.fillStyle = bg
    for (const part of SHIP) {
      g.beginPath()
      part.forEach(([px, py], i) => (i ? g.lineTo(px * u, py * u) : g.moveTo(px * u, py * u)))
      g.closePath()
      if (!reported) g.fill()
      g.stroke()
    }
    g.beginPath()
    g.moveTo(94 * u, -148 * u)
    g.lineTo(94 * u, -190 * u)
    g.stroke()
    g.setLineDash([])
    g.restore()
  }
  // On a phone the pause button sits in the corner.
  const satX = w * (w < 600 ? 0.74 : 0.82)
  const satY = h * 0.17 + Math.sin(t * 0.4) * 8
  const z = u * 52
  g.save()
  g.translate(satX, satY)
  g.rotate(-0.5)
  g.lineWidth = 1.7
  g.strokeRect(-z * 0.4, -z * 0.4, z * 0.8, z * 0.8)
  for (const side of [-1, 1]) {
    const x = side > 0 ? z * 0.6 : -z * 2.2
    g.strokeRect(x, -z * 0.34, z * 1.6, z * 0.68)
    g.beginPath()
    for (let i = 1; i < 4; i++) {
      g.moveTo(x + z * 0.4 * i, -z * 0.34)
      g.lineTo(x + z * 0.4 * i, z * 0.34)
    }
    g.moveTo(side * z * 0.4, 0)
    g.lineTo(side * z * 0.6, 0)
    g.stroke()
  }
  g.restore()
  // The signal goes to where the ship says it is.
  const mastX = ghostX + 94 * u
  const mastY = horizon - 185 * u
  const toward = Math.atan2(mastY - satY, mastX - satX)
  for (let i = 0; i < 4; i++) {
    const q = (t * 0.3 + i / 4) % 1
    const x = mix(satX, mastX, q)
    const y = mix(satY, mastY, q)
    g.globalAlpha = Math.sin(q * Math.PI)
    g.lineWidth = 2
    g.beginPath()
    g.arc(x - Math.cos(toward) * 26, y - Math.sin(toward) * 26, 26, toward - 0.6, toward + 0.6)
    g.stroke()
  }
  g.globalAlpha = 1
  ship(shipX, false)
  if (k > 0.02) ship(ghostX, true)
  for (let row = 0; row < 13; row++) {
    const y = horizon + row * row * 1.25 * (h / 700) + row * 7
    if (row >= 2) {
      g.fillStyle = bg
      g.beginPath()
      g.moveTo(-10, y + wave(-10, row))
      for (let x = 0; x <= w + 10; x += 10) g.lineTo(x, y + wave(x, row))
      g.lineTo(w + 10, h + 40)
      g.lineTo(-10, h + 40)
      g.fill()
    }
    g.lineWidth = 1 + row * 0.09
    g.beginPath()
    g.moveTo(-10, y + wave(-10, row))
    for (let x = 0; x <= w + 10; x += 10) g.lineTo(x, y + wave(x, row))
    g.stroke()
  }
  if (k > 0.12) {
    g.fillStyle = ink
    g.font = `600 ${clamp(w * 0.024, 13, 17)}px ${font}`
    g.textAlign = 'center'
    g.fillText(words[0] ?? '', shipX, horizon - 215 * u)
    // One line up, or the two names run into each other while the ships are close.
    g.fillText(words[1] ?? '', ghostX, horizon - 215 * u - 26)
    g.textAlign = 'left'
  }
}

export const FINAL_HOURS = 6

/** HACKSIUM: four zones that come under attack as the six hours pass. */
const zones: Draw = (g, { w, h, t, k, px, ink, bg, font, words }) => {
  const u = Math.min(w * 0.3, h * 0.4)
  const cx = w * 0.45 + px * 14
  const gap = Math.min(h * 0.19, u * 0.5)
  const at = (x: number, y: number, i: number): [number, number] => [
    cx + (x - y) * u * 0.72,
    h * 0.76 - i * gap + Math.sin(t * 0.8 + i * 0.7) * 4 + (x + y) * u * 0.27,
  ]
  const line = (a: [number, number], b: [number, number]) => {
    g.beginPath()
    g.moveTo(...a)
    g.lineTo(...b)
    g.stroke()
  }
  for (let i = 0; i < 4; i++) {
    const hit = clamp(k * 4 - (3 - i))
    g.beginPath()
    g.moveTo(...at(-0.8, -0.8, i))
    g.lineTo(...at(0.8, -0.8, i))
    g.lineTo(...at(0.8, 0.8, i))
    g.lineTo(...at(-0.8, 0.8, i))
    g.closePath()
    g.fillStyle = bg
    g.fill()
    g.lineWidth = hit > 0 ? 3 : 1.6
    g.stroke()
    g.lineWidth = 0.9
    g.globalAlpha = 0.5
    for (let j = 1; j < 6; j++) {
      const v = -0.8 + (1.6 * j) / 6
      line(at(v, -0.8, i), at(v, 0.8, i))
      line(at(-0.8, v, i), at(0.8, v, i))
    }
    g.globalAlpha = 1
    for (let j = 0; j < 4; j++) {
      const [x, y] = at(
        (j % 2 ? 0.4 : -0.4) + (rnd(i * 4 + j) - 0.5) * 0.3,
        (j > 1 ? 0.4 : -0.4) + (rnd(i * 4 + j + 40) - 0.5) * 0.3,
        i,
      )
      g.lineWidth = 1.5
      line([x, y], [x, y - u * 0.13])
      g.beginPath()
      g.arc(x, y - u * 0.13 - 6, 6.5, 0, TAU)
      g.fillStyle = hit * 4 > j ? ink : bg
      g.fill()
      g.stroke()
    }
    const [lx, ly] = at(0.8, -0.8, i)
    g.fillStyle = ink
    g.globalAlpha = hit > 0 ? 1 : 0.65
    g.font = `600 ${clamp(w * 0.024, 13, 17)}px ${font}`
    g.fillText(words[3 - i] ?? '', lx + 14, ly + 6)
    g.globalAlpha = 1
  }
}

/** Keyed by the project id in data/source/projects.json. */
export const ART = {
  'iot-cctv-forensics': cams,
  'achilles-l2': storm,
  'ls-62443-tool': reqs,
  'llama-cpp-cve': nest,
  'locked-shields': rings,
  'apex-2026': sea,
  hacksium: zones,
} satisfies Record<string, Draw>

export type SceneId = keyof typeof ART

/** Where each slider rests before anyone touches it: far enough to show what it does. */
export const REST: Record<SceneId, number> = {
  'iot-cctv-forensics': 0.45,
  'achilles-l2': 0.55,
  'ls-62443-tool': 0.4,
  'llama-cpp-cve': 0.6,
  'locked-shields': 0.12,
  'apex-2026': 0.7,
  hacksium: 0.5,
}

/** What the slider reads out: which sentence applies and the number inside it. */
export function readout(id: SceneId, k: number): { state: 'low' | 'high'; value: number } {
  switch (id) {
    case 'iot-cctv-forensics': {
      const value = Math.round(k * CAMERAS)
      return { state: value < CAMERAS ? 'low' : 'high', value }
    }
    case 'llama-cpp-cve': {
      const value = nestDepth(k)
      return { state: value < NEST_CRASH ? 'low' : 'high', value }
    }
    case 'locked-shields':
      return { state: 'low', value: Math.round(k * 360) % 360 }
    case 'hacksium': {
      const value = Math.round(k * FINAL_HOURS * 2) / 2
      return { state: value < FINAL_HOURS ? 'low' : 'high', value }
    }
    case 'ls-62443-tool':
      return { state: k < 1 ? 'low' : 'high', value: Math.round(k * 100) }
    case 'apex-2026':
      return { state: k < 0.05 ? 'low' : 'high', value: Math.round(k * 100) }
    case 'achilles-l2':
      return { state: k < 0.4 ? 'low' : 'high', value: packets(k) }
  }
}
