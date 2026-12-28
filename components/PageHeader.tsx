import type { ReactNode } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'

export interface Crumb {
  label: string
  /** Omitted for the current page. */
  href?: string
}

/** Where the reader is, with a way back up at every level. */
export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  const t = useTranslations()
  return (
    <nav aria-label={t('common.breadcrumb')}>
      <ol className="flex flex-wrap items-center gap-x-2 text-sm text-faint">
        {[{ label: t('nav.home'), href: '/' }, ...crumbs].map((crumb, index) => (
          <li key={crumb.label} className="flex items-center gap-x-2">
            {index > 0 && <span aria-hidden="true">/</span>}
            {crumb.href ? (
              <Link
                href={crumb.href}
                className="focus-ring inline-flex min-h-8 items-center rounded-sm transition-colors hover:text-fg"
              >
                {crumb.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-muted">
                {crumb.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** The one page heading block. The site header and footer come from the locale layout. */
export default function PageHeader({
  crumbs,
  eyebrow,
  title,
  intro,
  children,
}: {
  crumbs: Crumb[]
  eyebrow?: string
  title: ReactNode
  intro?: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="border-b border-line">
      <div className="container-max section-padding pb-10 pt-6">
        <Breadcrumbs crumbs={crumbs} />
        <div className="mt-8">
          {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
          <h1 className="section-title">{title}</h1>
          {intro && <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">{intro}</p>}
        </div>
        {children}
      </div>
    </div>
  )
}
