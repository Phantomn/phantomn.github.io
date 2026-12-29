'use client'

import { useEffect, type ComponentProps, type MouseEvent } from 'react'
import { Link, usePathname, useRouter } from '@/i18n/navigation'

let arrived: (() => void) | null = null

/**
 * A link that carries the picture over to the next page, where the browser can.
 * Everywhere else, and for new-tab clicks, it is a plain link.
 */
export default function TransitionLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, 'href' | 'onClick'> & { href: string }) {
  const router = useRouter()
  const onClick = (event: MouseEvent) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !document.startViewTransition ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    event.preventDefault()
    document.startViewTransition(
      () =>
        new Promise<void>((resolve) => {
          arrived = resolve
          // Never leave the page frozen if the next one is slow to come.
          setTimeout(resolve, 900)
          router.push(href)
        }),
    )
  }
  return <Link href={href} onClick={onClick} {...props} />
}

/** Lives in the layout and reports when the new page is in place. */
export function TransitionArrival() {
  const pathname = usePathname()
  useEffect(() => {
    arrived?.()
    arrived = null
  }, [pathname])
  return null
}
