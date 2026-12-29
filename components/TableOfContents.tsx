'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import type { PostHeading } from '@/lib/blog'

/** A heading counts as current once it reaches this line, just under the sticky header. */
const READING_LINE = 120

/**
 * Sits above the text on narrow screens. From `lg` up it becomes a sticky left
 * rail that marks the section being read.
 */
export default function TableOfContents({
  headings,
  localized,
}: {
  headings: PostHeading[]
  localized?: boolean
}) {
  const t = useTranslations('blog')
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    let frame: number | null = null
    const update = () => {
      frame = null
      const atEnd =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      const passed = headings.filter(({ id }) => {
        const element = document.getElementById(id)
        return element && element.getBoundingClientRect().top <= READING_LINE
      })
      setActiveId((atEnd ? headings.at(-1) : passed.at(-1))?.id ?? null)
    }
    const request = () => {
      frame ??= window.requestAnimationFrame(update)
    }
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    update()
    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      if (frame !== null) window.cancelAnimationFrame(frame)
    }
  }, [headings])

  return (
    <nav
      aria-label={t('tableOfContents')}
      className="lg:sticky lg:top-24 lg:max-h-[calc(100svh-8rem)] lg:overflow-y-auto"
    >
      <p className="mb-3 font-bold">{t('onThisPage')}</p>
      <ul>
        {headings.map((heading) => {
          const active = heading.id === activeId
          return (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                aria-current={active ? 'location' : undefined}
                data-translate={localized ? undefined : true}
                className={`focus-ring block py-1.5 leading-snug transition-colors ${
                  active ? 'font-bold text-fg' : 'text-muted hover:text-fg'
                }`}
              >
                {heading.text}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
