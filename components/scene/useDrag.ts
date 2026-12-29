import { useEffect, type RefObject } from 'react'

/** Sideways drags on the canvas. Vertical ones stay with the page, so touch scrolling works. */
export function useDrag(
  ref: RefObject<HTMLCanvasElement | null>,
  onDrag: (fraction: number) => void,
) {
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    let last: number | null = null
    const down = (event: PointerEvent) => {
      last = event.clientX
      canvas.setPointerCapture(event.pointerId)
    }
    const move = (event: PointerEvent) => {
      if (last === null) return
      onDrag((event.clientX - last) / canvas.clientWidth)
      last = event.clientX
    }
    const up = () => {
      last = null
    }
    const events = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up }
    for (const [name, handler] of Object.entries(events))
      canvas.addEventListener(name, handler as EventListener)
    return () => {
      for (const [name, handler] of Object.entries(events))
        canvas.removeEventListener(name, handler as EventListener)
    }
  }, [ref, onDrag])
}
