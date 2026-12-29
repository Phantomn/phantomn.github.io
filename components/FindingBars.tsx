'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'

interface Item {
  id: string
  cvss: number
  alone: boolean
  summary: string
}

/** Every finding as a bar as tall as its score. Pointing at one, or focusing it, names it below. */
export default function FindingBars({ groups }: { groups: { project: string; items: Item[] }[] }) {
  const t = useTranslations('findings')
  const [active, setActive] = useState<Item | null>(null)
  return (
    <div>
      <ul className="space-y-7">
        {groups.map(({ project, items }) => (
          <li
            key={project}
            className="grid items-end gap-x-8 gap-y-3 sm:grid-cols-[11rem_minmax(0,1fr)]"
          >
            <p className="leading-snug">
              <b className="font-bold">
                {t(`groups.${project}.label`)} {items.length}
              </b>
              <span className="block text-sm text-muted">{t(`groups.${project}.who`)}</span>
            </p>
            <ul className="flex items-end">
              {items.map((item) => (
                <li key={item.id} className="max-w-8 flex-1">
                  <button
                    type="button"
                    aria-label={`${item.id}, CVSS ${item.cvss}, ${item.summary}`}
                    onPointerEnter={() => setActive(item)}
                    onFocus={() => setActive(item)}
                    onClick={() => setActive(item)}
                    className="focus-ring group block w-full pt-2"
                  >
                    <span
                      style={{ height: `${item.cvss * 0.62}rem` }}
                      className={`block w-[62%] border-2 border-fg transition-transform duration-300 group-hover:-translate-y-2 ${
                        item.alone ? 'bg-fg' : 'bg-bg'
                      } ${active?.id === item.id ? '-translate-y-2' : ''}`}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p
        aria-live="polite"
        className="mt-8 min-h-[4.5em] max-w-[44em] text-sm leading-relaxed text-muted"
      >
        {active ? (
          <>
            <b className="block text-base text-fg">
              {active.id}, CVSS {active.cvss}
            </b>
            {active.summary}
          </>
        ) : (
          t('legend')
        )}
      </p>
    </div>
  )
}
