'use client'

import { useEffect } from 'react'

/** Code and tables that scroll sideways must be reachable from the keyboard to be scrolled. */
export default function FocusableCode() {
  useEffect(() => {
    const blocks = document.querySelectorAll<HTMLElement>('article :is(pre, table)')
    const update = () =>
      blocks.forEach((block) => {
        if (block.scrollWidth > block.clientWidth) block.tabIndex = 0
        else block.removeAttribute('tabindex')
      })
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return null
}
