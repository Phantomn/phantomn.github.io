import { useTranslations } from 'next-intl'
import { cut } from '@/components/Cut'
import PageHeader from '@/components/PageHeader'
import { Link } from '@/i18n/navigation'
import portfolioData from '@/data/portfolio.json'

const destinations = [
  { href: '/#works', key: 'works' },
  { href: '/findings/', key: 'findings' },
  { href: '/blog/', key: 'blog' },
] as const

export default function NotFoundContent() {
  const t = useTranslations('notFound')
  const { email } = portfolioData.personal

  return (
    <main id="main-content" className="min-h-screen">
      <PageHeader crumbs={[{ label: '404' }]} title={t.rich('title', { cut })} intro={t('body')} />
      <div className="container-max section-padding pt-12">
        <ul className="max-w-4xl">
          {destinations.map(({ href, key }) => (
            <li key={key} className="border-t border-line">
              <Link
                href={href}
                className="focus-ring group grid gap-x-10 gap-y-1 py-6 sm:grid-cols-[14rem_minmax(0,1fr)] sm:items-baseline"
              >
                <b className="text-2xl font-extrabold tracking-[-0.03em] decoration-1 underline-offset-4 group-hover:underline">
                  {t(`destinations.${key}.title`)}
                </b>
                <span className="text-muted">{t(`destinations.${key}.description`)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-[44em] text-muted">
          {t('lookingFor')}{' '}
          <a href={`mailto:${email}`} className="link-accent">
            {t('emailMe')}
          </a>{' '}
          {t('pointYou')}
        </p>
      </div>
    </main>
  )
}
