import type { Metadata } from 'next'
import { setRequestLocale, getTranslations } from 'next-intl/server'
import PageHeader from '@/components/PageHeader'
import portfolioData from '@/data/portfolio.json'
import { pageAlternates } from '@/lib/seo'

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('privacy')
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: pageAlternates('/privacy/', locale),
  }
}

// 오늘 날짜. 저자 원본의 고정 날짜가 아니라 GA 안내를 반영한 최종 수정일.
const LAST_UPDATED = '2026-09-23'

export default async function PrivacyPolicyPage({ params }: Params) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('privacy')
  const { email } = portfolioData.personal

  return (
    <main id="main-content" className="min-h-screen bg-bg">
      <PageHeader
        crumbs={[{ label: t('title') }]}
        title={t('title')}
        intro={
          <>
            {t('lastUpdated')}: {LAST_UPDATED}
          </>
        }
      />

      <div className="container-max section-padding pt-10">
        <div className="max-w-[44em] space-y-14 text-lg leading-[1.75]">
          <section>
            <h2 className="section-title mb-4">{t('shortTitle')}</h2>
            <p>{t('shortBody')}</p>
          </section>

          <section>
            <h2 className="section-title mb-4">{t('storesTitle')}</h2>
            <p>{t('storesTheme')}</p>
            <p className="mt-4">
              {t.rich('storesGa', {
                policy: (chunks) => (
                  <a
                    href="https://policies.google.com/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-accent"
                  >
                    {chunks}
                  </a>
                ),
              })}
            </p>
            <p className="mt-4">
              {t.rich('storesOptOut', {
                optout: (chunks) => (
                  <a
                    href="https://tools.google.com/dlpage/gaoptout"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-accent"
                  >
                    {chunks}
                  </a>
                ),
              })}
            </p>
          </section>

          <section>
            <h2 className="section-title mb-4">{t('hostingTitle')}</h2>
            <p>
              {t.rich('hostingBody', {
                github: (chunks) => (
                  <a
                    href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-accent"
                  >
                    {chunks}
                  </a>
                ),
              })}
            </p>
          </section>

          <section>
            <h2 className="section-title mb-4">{t('emailTitle')}</h2>
            <p>
              {t.rich('emailBody', {
                mail: () => (
                  <a href={`mailto:${email}`} className="link-accent">
                    {email}
                  </a>
                ),
              })}
            </p>
          </section>

          <section>
            <h2 className="section-title mb-4">{t('linksTitle')}</h2>
            <p>{t('linksBody')}</p>
          </section>

          <section>
            <h2 className="section-title mb-4">{t('changesTitle')}</h2>
            <p>{t('changesBody')}</p>
          </section>
        </div>
      </div>
    </main>
  )
}
