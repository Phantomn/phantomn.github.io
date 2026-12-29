import type { Metadata } from 'next'
import { setRequestLocale, getTranslations } from 'next-intl/server'
import { ExternalLink } from 'lucide-react'
import { cut } from '@/components/Cut'
import DisclosureLedger from '@/components/DisclosureLedger'
import PageHeader from '@/components/PageHeader'
import { allCveDisclosures, cveRecordUrl, disclosureSummary } from '@/lib/disclosures'
import { pageAlternates, serializeJsonLd, localeUrl, SITE_URL } from '@/lib/seo'

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('findingsPage')
  return {
    title: t('metaTitle'),
    description: t('metaDescription', { cves: disclosureSummary.cves }),
    alternates: pageAlternates('/findings/', locale),
  }
}

const collectionJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Security Findings & Disclosures',
  url: localeUrl('/findings/', 'en'),
  author: { '@type': 'Person', name: 'Seungpyo Hong', url: SITE_URL },
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: allCveDisclosures.length,
    itemListElement: allCveDisclosures.map((cve, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: cve.id,
      url: cve.url?.startsWith('/') ? localeUrl(cve.url, 'en') : (cve.url ?? cveRecordUrl(cve.id)),
    })),
  },
}

export default async function FindingsPage({ params }: Params) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('findingsPage')
  const nav = await getTranslations('nav')

  return (
    <main id="main-content" className="min-h-screen bg-bg">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(collectionJsonLd) }}
      />

      <PageHeader
        crumbs={[{ label: nav('findings') }]}
        title={t.rich('title', { cut, count: allCveDisclosures.length })}
        intro={t('intro')}
      />

      <div className="container-max section-padding pt-16">
        <DisclosureLedger />

        <aside className="mt-24 border-t border-line pt-8 leading-relaxed text-muted">
          <p className="max-w-[48em]">{t('provenance')}</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            <a
              href="https://github.com/CVEProject/cvelistV5"
              target="_blank"
              rel="noopener noreferrer"
              className="link-accent inline-flex min-h-11 items-center gap-1.5"
            >
              {t('cveCorpus')}
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>
        </aside>
      </div>
    </main>
  )
}
