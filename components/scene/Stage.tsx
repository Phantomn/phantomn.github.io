'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import PauseButton from '@/components/scene/PauseButton'
import { useDrag } from '@/components/scene/useDrag'
import { ART, type Frame, type SceneId } from '@/lib/scene/art'
import { getControl, setControl, settleControl } from '@/lib/scene/controls'
import { drawDevice } from '@/lib/scene/device'
import { runCanvas, type View } from '@/lib/scene/loop'
import { drawBetween, pairStrokes, Recorder, type Pair, type Pen } from '@/lib/scene/pen'

interface Work {
  id: SceneId
  label: string
  words: string[]
}

/** Below this width the picture sits above the text instead of beside it. */
const WIDE = 1024
/** Share of a transition spent fading the finished picture into its lines, and back. */
const FADE = 0.14

const clamp = (v: number) => Math.min(1, Math.max(0, v))

/*
 * One canvas stays on screen while the text scrolls past it. The first picture
 * is the router; each section with data-scene brings the next one. Between two
 * sections the lines of one picture travel to the places of the next.
 */
export default function Stage({
  works,
  deviceWords,
  indexLabel,
  children,
}: {
  works: Work[]
  deviceWords: string[]
  indexLabel: string
  children: ReactNode
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const turn = useRef(0)
  const shown = useRef(0)
  /** 0 is the router, 1.. are the works. */
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return
    const hero = root.querySelector<HTMLElement>('[data-hero]')
    const sections = works.map((work) =>
      root.querySelector<HTMLElement>(`[data-scene="${work.id}"]`),
    )
    const clocks = [0, ...works.map((_, i) => 4 + i)]
    let apart = 0
    let between: { key: string; pairs: Pair[] } | null = null

    const region = (index: number, { w, h }: View) => {
      if (w < WIDE) return { x: 12, y: 8, w: w - 24, h: h - 64 }
      return index === 0
        ? { x: w * 0.36, y: 0, w: w * 0.62, h: h * 0.74 }
        : { x: w * 0.42, y: 24, w: w * 0.55, h: h - 116 }
    }
    const paintScene = (g: Pen, index: number, view: View) => {
      const area = region(index, view)
      const id = index ? works[index - 1].id : null
      const frame: Frame = {
        w: area.w,
        h: area.h,
        t: clocks[index],
        k: id ? getControl(id) : apart,
        px: view.px,
        py: view.py,
        ink: view.ink,
        bg: view.bg,
        font: view.font,
        words: index ? works[index - 1].words : deviceWords,
      }
      if (id) ART[id](g, frame)
      else drawDevice(g, frame, turn.current)
    }
    const record = (index: number, view: View) => {
      const area = region(index, view)
      const recorder = new Recorder(area.x, area.y)
      paintScene(recorder, index, view)
      return recorder.strokes
    }

    return runCanvas(canvas, (g, view) => {
      const viewport = innerHeight
      const wide = view.w >= WIDE
      if (hero) {
        const box = hero.getBoundingClientRect()
        const scrolled = clamp(-(box.top - 64) / Math.max(1, box.height - viewport))
        const target = view.still ? 0.8 : 0.16 + scrolled * 0.84
        // Unpinned, the title would slide across the picture, so it steps out first.
        hero.style.setProperty(
          '--leaving',
          String(clamp((viewport - box.bottom) / (viewport * 0.2))),
        )
        apart = view.still ? target : apart + (target - apart) * 0.12
      }
      // How far the page has moved into each section decides which pictures are on.
      let index = 0
      let progress = 1
      sections.forEach((section, i) => {
        if (!section) return
        // The first change waits until the big title has left the picture.
        const [from, to] = wide ? (i ? [0.92, 0.42] : [0.78, 0.28]) : [1, 0.62]
        const entered = clamp(
          (viewport * from - section.getBoundingClientRect().top) / (viewport * (from - to)),
        )
        if (entered > 0) {
          index = i + 1
          progress = entered
        }
      })
      if (view.still) progress = progress < 0.5 && index > 0 ? ((index -= 1), 1) : 1

      const visible = progress < 0.5 ? index - 1 : index
      if (visible !== shown.current) {
        shown.current = visible
        setCurrent(visible)
      }
      if (progress >= 1 || index === 0) {
        between = null
        clocks[index] += view.dt
        if (index) settleControl(works[index - 1].id, view.still ? 1 : 0.045)
        const area = region(index, view)
        g.save()
        g.translate(area.x, area.y)
        paintScene(g, index, view)
        g.restore()
        soften(g, index, area, view, wide)
        return
      }

      // Clocks stand still during a change, so both ends of every line stay put.
      const key = [index, view.w, view.h, getControl(works[index - 1].id)].join()
      if (between?.key !== key)
        between = { key, pairs: pairStrokes(record(index - 1, view), record(index, view)) }
      const leaving = progress < FADE
      const arriving = progress > 1 - FADE
      const veil = leaving ? progress / FADE : arriving ? (1 - progress) / FADE : 1
      if (leaving || arriving) {
        const side = leaving ? index - 1 : index
        const area = region(side, view)
        g.save()
        g.translate(area.x, area.y)
        paintScene(g, side, view)
        g.restore()
        soften(g, side, area, view, wide)
        g.globalAlpha = veil
        g.fillStyle = view.bg
        g.fillRect(0, 0, view.w, view.h)
        g.globalAlpha = 1
      }
      drawBetween(g, between.pairs, clamp((progress - FADE) / (1 - 2 * FADE)), veil)
    })

    /** Lets the picture end softly where the text column begins. */
    function soften(
      g: CanvasRenderingContext2D,
      index: number,
      area: { x: number; w: number },
      view: View,
      wide: boolean,
    ) {
      if (!wide || !index) return
      const edge = g.createLinearGradient(area.x - 20, 0, area.x + 90, 0)
      edge.addColorStop(0, view.bg)
      edge.addColorStop(
        1,
        view.bg.replace(/rgba?\(([^)]+)\)/, (_, c) => `rgba(${c.split(',').slice(0, 3)}, 0)`),
      )
      g.save()
      g.globalAlpha = 1
      g.fillStyle = edge
      g.fillRect(0, 0, area.x + 90, view.h)
      g.restore()
    }
  }, [works, deviceWords])

  useDrag(
    canvasRef,
    useCallback(
      (fraction: number) => {
        const work = works[shown.current - 1]
        if (work) setControl(work.id, getControl(work.id) + fraction * 1.8)
        else turn.current += fraction * 5
      },
      [works],
    ),
  )

  return (
    <div ref={rootRef} className="relative">
      {/* As tall as the text, so the picture lets go exactly where the text ends. */}
      <div className="pointer-events-none absolute inset-0 z-10 lg:z-0">
        <div className="sticky top-16 h-[46svh] bg-bg lg:h-[calc(100svh-4rem)]">
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="scene-shared pointer-events-auto block h-full w-full cursor-grab touch-pan-y bg-bg text-fg active:cursor-grabbing"
          />
          <div
            className={`absolute inset-x-0 bottom-0 flex items-center gap-2 px-3 transition-[opacity,visibility] duration-500 max-lg:bg-bg lg:left-[42%] lg:right-0 lg:px-6 ${
              current ? 'pointer-events-auto opacity-100' : 'invisible opacity-0'
            }`}
          >
            <nav
              aria-label={indexLabel}
              className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]"
            >
              <ul className="flex gap-x-5 whitespace-nowrap lg:justify-between lg:gap-x-3">
                {works.map((work, i) => (
                  <li key={work.id}>
                    <a
                      href={`#${work.id}`}
                      tabIndex={current ? undefined : -1}
                      aria-current={current === i + 1 ? 'true' : undefined}
                      className="focus-ring inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-fg aria-[current]:font-bold aria-[current]:text-fg"
                    >
                      {work.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <PauseButton className="pointer-events-auto absolute right-1 top-1 lg:right-11 lg:top-2" />
        </div>
      </div>
      {children}
    </div>
  )
}
