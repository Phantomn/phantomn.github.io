'use client'

import type { CSSProperties, PointerEvent } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { readout, type SceneId } from '@/lib/scene/art'
import { setControl, useControl } from '@/lib/scene/controls'

/** The slider under each work. Dragging the picture moves the same value. */
export default function SceneControl({ id }: { id: SceneId }) {
  const t = useTranslations('scenes')
  const locale = useLocale()
  const value = useControl(id)
  const { state, value: shown } = readout(id, value)
  const status = t(`${id}.${state}`, { value: shown.toLocaleString(locale) })
  // Phones only move a range input by its block, and iOS ignores taps on the track.
  const follow = (event: PointerEvent<HTMLInputElement>) => {
    // A hovering pen moves without touching.
    if (event.pointerType === 'mouse' || (event.type === 'pointermove' && !event.buttons)) return
    const box = event.currentTarget.getBoundingClientRect()
    setControl(id, (event.clientX - box.left - 14) / (box.width - 28))
  }
  return (
    <div className="max-w-md">
      <label htmlFor={`scene-${id}`} className="text-sm font-semibold text-fg">
        {t(`${id}.control`)}
      </label>
      <input
        id={`scene-${id}`}
        type="range"
        min={0}
        max={1000}
        step={5}
        value={Math.round(value * 1000)}
        aria-valuetext={status}
        onChange={(event) => setControl(id, Number(event.target.value) / 1000)}
        onPointerMove={follow}
        onPointerUp={follow}
        style={{ '--filled': `${value * 100}%` } as CSSProperties}
        className="scene-range mt-1"
      />
      <p className="min-h-[3em] text-sm leading-relaxed text-muted">{status}</p>
    </div>
  )
}
