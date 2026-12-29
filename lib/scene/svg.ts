import type { Pen } from './pen.ts'

/** Draws a scene as SVG, for the share images that are made at build time. */
export class SvgPen implements Pen {
  strokeStyle: Pen['strokeStyle']
  fillStyle: Pen['fillStyle']
  lineWidth = 1
  globalAlpha = 1
  font = ''
  textAlign: CanvasTextAlign = 'left'
  private body: string[] = []
  private path = ''
  private dash = ''
  /** Open <g> elements to close at each restore(). */
  private open: number[] = [0]
  private saved: { lineWidth: number; globalAlpha: number }[] = []

  private width: number
  private height: number

  // Fields spelled out: the tests load this file through Node's type stripping,
  // which has no parameter properties.
  constructor(width: number, height: number, ink: string) {
    this.width = width
    this.height = height
    this.strokeStyle = ink
    this.fillStyle = ink
  }
  private group(transform: string) {
    this.body.push(`<g transform="${transform}">`)
    this.open[this.open.length - 1]++
  }
  save() {
    this.open.push(0)
    this.saved.push({ lineWidth: this.lineWidth, globalAlpha: this.globalAlpha })
  }
  restore() {
    this.body.push('</g>'.repeat(this.open.pop() ?? 0))
    Object.assign(this, this.saved.pop())
  }
  translate(x: number, y: number) {
    this.group(`translate(${x.toFixed(2)} ${y.toFixed(2)})`)
  }
  rotate(angle: number) {
    this.group(`rotate(${((angle * 180) / Math.PI).toFixed(3)})`)
  }
  scale(x: number, y: number) {
    this.group(`scale(${x} ${y})`)
  }
  beginPath() {
    this.path = ''
  }
  closePath() {
    this.path += 'Z'
  }
  moveTo(x: number, y: number) {
    this.path += `M${x.toFixed(1)} ${y.toFixed(1)}`
  }
  lineTo(x: number, y: number) {
    this.path += `L${x.toFixed(1)} ${y.toFixed(1)}`
  }
  arc(x: number, y: number, r: number, from: number, to: number) {
    const steps = 96
    for (let i = 0; i <= steps; i++) {
      const angle = from + ((to - from) * i) / steps
      const [px, py] = [x + Math.cos(angle) * r, y + Math.sin(angle) * r]
      if (i) this.lineTo(px, py)
      else this.moveTo(px, py)
    }
  }
  rect(x: number, y: number, w: number, h: number) {
    this.moveTo(x, y)
    this.lineTo(x + w, y)
    this.lineTo(x + w, y + h)
    this.lineTo(x, y + h)
    this.closePath()
  }
  stroke() {
    this.body.push(
      `<path d="${this.path}" fill="none" stroke="${this.strokeStyle}" stroke-width="${this.lineWidth.toFixed(2)}" opacity="${this.globalAlpha.toFixed(2)}"${this.dash}/>`,
    )
  }
  fill() {
    this.body.push(
      `<path d="${this.path}" fill="${this.fillStyle}" opacity="${this.globalAlpha.toFixed(2)}"/>`,
    )
  }
  strokeRect(x: number, y: number, w: number, h: number) {
    const open = this.path
    this.path = ''
    this.rect(x, y, w, h)
    this.stroke()
    this.path = open
  }
  fillRect(x: number, y: number, w: number, h: number) {
    const open = this.path
    this.path = ''
    this.rect(x, y, w, h)
    this.fill()
    this.path = open
  }
  setLineDash(segments: number[]) {
    this.dash = segments.length ? ` stroke-dasharray="${segments.join(' ')}"` : ''
  }
  // The image renderer has no fonts inside SVG, and a clip only trims the signal's ends.
  fillText() {}
  clip() {}

  toString() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}" stroke-linecap="round" stroke-linejoin="round">${this.body.join('')}</svg>`
  }
}
