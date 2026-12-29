import { useSyncExternalStore } from 'react'
import { REST, type SceneId } from './art.ts'

/*
 * One number per picture, shared by the slider, dragging on the canvas and the
 * canvas itself. It lives outside React so a drag does not re-render the page.
 */
const START = 0.3
const values = new Map<SceneId, number>()
const touched = new Set<SceneId>()
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export const startOf = (id: SceneId) => REST[id] * START
export const getControl = (id: SceneId) => values.get(id) ?? startOf(id)

export function setControl(id: SceneId, value: number) {
  touched.add(id)
  values.set(id, Math.min(1, Math.max(0, value)))
  notify()
}

/** Moves an untouched slider toward its resting place, once, to show that it moves. */
export function settleControl(id: SceneId, step: number) {
  const now = getControl(id)
  if (touched.has(id) || now >= REST[id]) return
  values.set(id, step >= 1 || REST[id] - now < 0.002 ? REST[id] : now + (REST[id] - now) * step)
  notify()
}

export const useControl = (id: SceneId) =>
  useSyncExternalStore(
    subscribe,
    () => getControl(id),
    () => startOf(id),
  )

let paused = false
export const isPaused = () => paused
export function setPaused(next: boolean) {
  paused = next
  notify()
}
export const usePaused = () => useSyncExternalStore(subscribe, isPaused, () => false)
