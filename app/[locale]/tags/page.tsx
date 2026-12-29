import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { getAllTags } from '@/lib/tags'
import { pageAlternates } from '@/lib/seo'
import { cut } from '@/components/Cut'
import PageHeader from '@/components/PageHeader'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'tags' })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: pageAlternates('/tags/', locale),
  }
}

export default async function TagsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('tags')
  const nav = await getTranslations('nav')
  const tags = getAllTags()

  return (
    <main id="main-content" className="min-h-screen bg-bg">
      <PageHeader
        crumbs={[{ label: nav('blog'), href: '/blog' }, { label: t('eyebrow') }]}
        title={t.rich('title', { cut })}
      />

      <div className="container-max section-padding pt-8">
        <div className="flex flex-wrap gap-2">
          {tags.map(({ tag, count }) => (
            <Link
              key={tag}
              href={`/tags/${encodeURIComponent(tag)}`}
              className="chip focus-ring min-h-11"
            >
              {tag}
              <span className="ml-2 tabular-nums">{count}</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
