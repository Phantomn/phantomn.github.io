import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getPortfolio } from '@/lib/portfolio'
import { pageAlternates } from '@/lib/seo'
import ResearchGrid from '@/components/ResearchGrid'
import PageHeader from '@/components/PageHeader'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'research' })
  return {
    title: t('archiveMetaTitle'),
    description: t('archiveMetaDescription'),
    alternates: pageAlternates('/research/', locale),
  }
}

export default async function ResearchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('research')
  const { themes } = getPortfolio(locale)

  return (
    <main id="main-content" className="min-h-screen bg-bg">
      <PageHeader
        crumbs={[{ label: t('archiveTitle') }]}
        eyebrow={t('archiveEyebrow')}
        title={t('archiveTitle')}
        intro={t('archiveBody')}
      />

      <div className="container-max section-padding py-12">
        <ResearchGrid themes={themes} />
      </div>
    </main>
  )
}
