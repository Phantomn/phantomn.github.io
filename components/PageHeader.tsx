import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import { Link } from '@/i18n/navigation'

/** The last crumb is the current page and carries no href. */
export interface Crumb {
  label: string
  href?: string
}

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  const nav = useTranslations('nav')
  const t = useTranslations('common')
  return (
    <nav aria-label={t('breadcrumb')}>
      <ol className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
        {[{ label: nav('home'), href: '/' }, ...crumbs].map(({ label, href }, i) => (
          <li key={label} className="flex items-center gap-x-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {href ? (
              <Link
                href={href}
                className="focus-ring inline-flex min-h-8 items-center underline-offset-4 transition-colors hover:text-fg hover:underline"
              >
                {label}
              </Link>
            ) : (
              <span aria-current="page" className="min-w-0 max-w-[60vw] truncate text-fg">
                {label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Title block shared by every page below the homepage. `children` hold its actions. */
export default function PageHeader({
  crumbs,
  title,
  intro,
  children,
}: {
  crumbs: Crumb[]
  title: ReactNode
  intro?: ReactNode
  children?: ReactNode
}) {
  return (
    <header className="section-padding container-max pb-6 pt-6">
      <Breadcrumbs crumbs={crumbs} />
      <h1 className="mt-10 break-words text-[clamp(2.6rem,8.2vw,8rem)] font-extrabold leading-[1.06] tracking-[-0.04em] lg:mt-14">
        {title}
      </h1>
      {intro && (
        <p className="mt-6 max-w-[36em] text-lg leading-relaxed text-muted lg:text-xl lg:leading-relaxed">
          {intro}
        </p>
      )}
      {children}
    </header>
  )
}
