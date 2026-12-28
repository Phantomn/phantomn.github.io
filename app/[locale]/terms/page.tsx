import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import PageHeader from '@/components/PageHeader'
import { Scale } from 'lucide-react'
import portfolioData from '@/data/portfolio.json'
import { formatDate } from '@/lib/format'
import { pageAlternates } from '@/lib/seo'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'terms' })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: pageAlternates('/terms/', locale),
  }
}

const LAST_UPDATED = '2026-09-23'

export default async function DisclaimerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('terms')
  const { email } = portfolioData.personal

  return (
    <main id="main-content" className="min-h-screen bg-bg">
      <PageHeader
        crumbs={[{ label: t('title') }]}
        title={
          <span className="flex items-center">
            <Scale size={32} className="mr-3 text-faint" aria-hidden="true" />
            {t('title')}
          </span>
        }
        intro={
          <>
            {t('lastUpdated')}: {formatDate(LAST_UPDATED, locale)}
          </>
        }
      />

      <div className="container-max section-padding py-12">
        <div className="mx-auto max-w-4xl">
          <div className="panel p-8 md:p-12">
            <div className="prose prose-lg max-w-none">
              <section className="mb-8">
                <h2 className="mb-4 text-2xl font-bold text-fg">{t('personalViewsTitle')}</h2>
                <p className="leading-relaxed text-muted">{t('personalViewsBody')}</p>
              </section>

              <section className="mb-8">
                <h2 className="mb-4 text-2xl font-bold text-fg">{t('securityResearchTitle')}</h2>
                <p className="leading-relaxed text-muted">{t('securityResearchBody')}</p>
              </section>

              <section className="mb-8">
                <h2 className="mb-4 text-2xl font-bold text-fg">{t('noWarrantyTitle')}</h2>
                <p className="leading-relaxed text-muted">{t('noWarrantyBody')}</p>
              </section>

              <section>
                <h2 className="mb-4 text-2xl font-bold text-fg">{t('questionsTitle')}</h2>
                <p className="leading-relaxed text-muted">
                  {t('questionsBody')}{' '}
                  <a href={`mailto:${email}`} className="link-accent">
                    {email}
                  </a>
                  .
                </p>
              </section>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
