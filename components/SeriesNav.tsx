import { useTranslations } from 'next-intl'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { SeriesPart } from '@/lib/blog'

/** Every part of a series, above the text. The numbers are the reading order. */
export function SeriesNav({ title, parts }: { title: string; parts: SeriesPart[] }) {
  const t = useTranslations('blog')
  if (parts.length < 2) return null
  const current = parts.find((p) => p.isCurrent)

  return (
    <details className="group mb-12 border-y border-line">
      <summary className="focus-ring flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 [&::-webkit-details-marker]:hidden">
        <span data-translate={current?.localized ? undefined : true} className="text-lg font-bold">
          {title}
        </span>
        {current && (
          <span className="text-muted underline decoration-1 underline-offset-4">
            {t('partOf', { part: current.part, total: parts.length })}
          </span>
        )}
      </summary>
      <nav aria-label={t('articleSeries')}>
        <ol className="pb-4">
          {parts.map((p) => {
            const label = (
              <>
                <span className="w-7 flex-shrink-0 tabular-nums">
                  <span className="sr-only">{t('partLabel', { part: p.part })} </span>
                  <span aria-hidden="true">{p.part}</span>
                </span>
                <span data-translate={p.localized ? undefined : true}>{p.label}</span>
              </>
            )
            return (
              <li key={p.slug}>
                {p.isCurrent ? (
                  <span
                    aria-current="page"
                    className="flex min-h-11 items-baseline gap-3 py-2 font-bold"
                  >
                    {label}
                  </span>
                ) : (
                  <Link
                    href={`/blog/${p.slug}`}
                    className="focus-ring flex min-h-11 items-baseline gap-3 py-2 text-muted decoration-1 underline-offset-4 transition-colors hover:text-fg hover:underline"
                  >
                    {label}
                  </Link>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
    </details>
  )
}

/** Previous and next part, below the text. */
export function SeriesPager({ parts }: { parts: SeriesPart[] }) {
  const t = useTranslations('blog')
  const at = parts.findIndex((p) => p.isCurrent)
  if (parts.length < 2 || at === -1) return null
  const neighbours = [
    { part: parts[at - 1], message: 'previousPart', Icon: ArrowLeft },
    { part: parts[at + 1], message: 'nextPart', Icon: ArrowRight },
  ] as const

  return (
    <nav
      aria-label={t('seriesNav')}
      className="mt-16 grid gap-x-10 border-t border-line sm:grid-cols-2"
    >
      {neighbours.map(({ part, message, Icon }) =>
        part ? (
          <Link
            key={message}
            href={`/blog/${part.slug}`}
            className={`focus-ring group block py-6 ${message === 'nextPart' ? 'sm:col-start-2' : ''}`}
          >
            <span className="flex items-center gap-2 text-muted">
              <Icon size={15} aria-hidden="true" />
              {t(message, { part: part.part })}
            </span>
            <span
              data-translate={part.localized ? undefined : true}
              className="mt-2 block text-xl font-bold leading-snug tracking-[-0.02em] decoration-1 underline-offset-4 group-hover:underline"
            >
              {part.label}
            </span>
          </Link>
        ) : null,
      )}
    </nav>
  )
}
