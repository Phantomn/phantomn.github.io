import { isPaused } from './controls.ts'

export interface View {
  w: number
  h: number
  /** Seconds since the last frame, 0 while motion is paused or reduced. */
  dt: number
  /** The visitor asked the system for less motion: show finished pictures only. */
  still: boolean
  px: number
  py: number
  ink: string
  bg: string
  font: string
}

/**
 * Keeps a canvas sharp and painted while it is on screen. Colours and font come
 * from the canvas's own CSS, so switching the theme needs no extra wiring.
 */
export function runCanvas(
  canvas: HTMLCanvasElement,
  paint: (g: CanvasRenderingContext2D, view: View) => void,
) {
  const g = canvas.getContext('2d')
  if (!g) return () => {}
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let style = { ink: '', bg: '', font: '' }
  const readStyle = () => {
    const css = getComputedStyle(canvas)
    style = { ink: css.color, bg: css.backgroundColor, font: css.fontFamily }
  }
  readStyle()
  const themes = new MutationObserver(readStyle)
  themes.observe(document.documentElement, { attributeFilter: ['class'] })

  const aim = { x: 0, y: 0 }
  const pointer = { x: 0, y: 0 }
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    aim.x = (event.clientX / innerWidth) * 2 - 1
    aim.y = (event.clientY / innerHeight) * 2 - 1
  }
  addEventListener('pointermove', onMove, { passive: true })

  let frame = 0
  let last = 0
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    const ratio = Math.min(devicePixelRatio || 1, 2)
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
    }
    const still = reduced.matches
    // A background tab or a long pause must not make the picture jump.
    const dt = still || isPaused() ? 0 : Math.min(0.05, (now - last) / 1000)
    last = now
    if (dt) {
      pointer.x += (aim.x - pointer.x) * 0.06
      pointer.y += (aim.y - pointer.y) * 0.06
    }
    g.setTransform(ratio, 0, 0, ratio, 0, 0)
    g.clearRect(0, 0, w, h)
    g.globalAlpha = 1
    g.strokeStyle = style.ink
    g.fillStyle = style.ink
    g.lineCap = 'round'
    g.lineJoin = 'round'
    paint(g, { w, h, dt, still, px: pointer.x, py: pointer.y, ...style })
  }
  const visible = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (entry.isIntersecting) frame = requestAnimationFrame(tick)
  })
  visible.observe(canvas)

  return () => {
    cancelAnimationFrame(frame)
    visible.disconnect()
    themes.disconnect()
    removeEventListener('pointermove', onMove)
  }
}
