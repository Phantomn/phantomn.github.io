import { useTranslations } from 'next-intl'
import { FileSearch, FlaskConical, Rss } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import PageHeader from '@/components/PageHeader'
import portfolioData from '@/data/portfolio.json'

const destinations = [
  { href: '/findings/', icon: FileSearch, key: 'findings' },
  { href: '/research/', icon: FlaskConical, key: 'research' },
  { href: '/blog/', icon: Rss, key: 'blog' },
] as const

export default function NotFoundContent() {
  const t = useTranslations('notFound')
  const { email } = portfolioData.personal

  return (
    <main id="main-content" className="min-h-screen bg-bg">
      <PageHeader
        crumbs={[{ label: '404' }]}
        eyebrow={t('eyebrow')}
        title={t('title')}
        intro={t('body')}
      />
      <div className="container-max section-padding py-12">
        <div className="grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-3">
          {destinations.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="focus-ring group rounded-xl border border-line bg-surface/50 p-6 transition-colors hover:border-line-strong hover:bg-surface"
            >
              <item.icon size={20} className="mb-4 text-accent" aria-hidden="true" />
              <h2 className="font-medium text-fg group-hover:text-accent">
                {t(`destinations.${item.key}.title`)}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {t(`destinations.${item.key}.description`)}
              </p>
            </Link>
          ))}
        </div>

        <p className="mt-12 max-w-2xl text-sm leading-relaxed text-faint">
          {t('lookingFor')}{' '}
          <a href={`mailto:${email}`} className="link-accent underline">
            {t('emailMe')}
          </a>{' '}
          {t('pointYou')}
        </p>
      </div>
    </main>
  )
}
