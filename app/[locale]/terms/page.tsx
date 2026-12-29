import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import PageHeader from '@/components/PageHeader'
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
        title={t('title')}
        intro={
          <>
            {t('lastUpdated')}: {formatDate(LAST_UPDATED, locale)}
          </>
        }
      />

      <div className="container-max section-padding pt-10">
        <div className="max-w-[44em] space-y-14 text-lg leading-[1.75]">
          <section>
            <h2 className="section-title mb-4">{t('personalViewsTitle')}</h2>
            <p>{t('personalViewsBody')}</p>
          </section>

          <section>
            <h2 className="section-title mb-4">{t('securityResearchTitle')}</h2>
            <p>{t('securityResearchBody')}</p>
          </section>

          <section>
            <h2 className="section-title mb-4">{t('noWarrantyTitle')}</h2>
            <p>{t('noWarrantyBody')}</p>
          </section>

          <section>
            <h2 className="section-title mb-4">{t('questionsTitle')}</h2>
            <p>
              {t('questionsBody')}{' '}
              <a href={`mailto:${email}`} className="link-accent">
                {email}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  )
}
