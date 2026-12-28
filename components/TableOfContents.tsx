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
      <p className="eyebrow mb-3">{t('onThisPage')}</p>
      <ul className="border-l border-line">
        {headings.map((heading) => {
          const active = heading.id === activeId
          return (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                aria-current={active ? 'location' : undefined}
                data-translate={localized ? undefined : true}
                className={`-ml-px block border-l-2 py-1.5 pl-4 text-sm leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
                  active ? 'border-accent text-fg' : 'border-transparent text-muted hover:text-fg'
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
