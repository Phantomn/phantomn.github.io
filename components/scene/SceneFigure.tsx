'use client'

import { useCallback, useEffect, useRef } from 'react'
import PauseButton from '@/components/scene/PauseButton'
import { useDrag } from '@/components/scene/useDrag'
import { ART, type SceneId } from '@/lib/scene/art'
import { getControl, setControl, settleControl } from '@/lib/scene/controls'
import { runCanvas } from '@/lib/scene/loop'

/** One picture on its own, for the page about that work. */
export default function SceneFigure({ id, words }: { id: SceneId; words: string[] }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!ref.current) return
    let t = 4
    return runCanvas(ref.current, (g, view) => {
      t += view.dt
      settleControl(id, view.still ? 1 : 0.045)
      ART[id](g, { ...view, t, k: getControl(id), words })
    })
  }, [id, words])
  useDrag(
    ref,
    useCallback((fraction: number) => setControl(id, getControl(id) + fraction * 1.4), [id]),
  )
  return (
    <div className="relative">
      <canvas
        ref={ref}
        aria-hidden="true"
        className="scene-shared block h-[clamp(17rem,58svh,40rem)] w-full cursor-grab touch-pan-y bg-bg text-fg active:cursor-grabbing"
      />
      <PauseButton className="absolute right-0 top-0" />
    </div>
  )
}
