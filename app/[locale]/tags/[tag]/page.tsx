import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getAllTags, getPostsByTag, normalizeTag } from '@/lib/tags'
import { pageAlternates } from '@/lib/seo'
import { routing } from '@/i18n/routing'
import PageHeader from '@/components/PageHeader'
import PostList from '@/components/PostList'

interface TagPageProps {
  params: Promise<{ locale: string; tag: string }>
}

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    getAllTags().map(({ tag }) => ({ locale, tag: encodeURIComponent(tag) })),
  )
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const { locale, tag } = await params
  const decoded = normalizeTag(decodeURIComponent(tag))
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'tags' })
  return {
    title: t('tagMetaTitle', { tag: decoded }),
    alternates: pageAlternates(`/tags/${tag}/`, locale),
  }
}

export default async function TagPage({ params }: TagPageProps) {
  const { locale, tag } = await params
  const decoded = normalizeTag(decodeURIComponent(tag))
  setRequestLocale(locale)
  const t = await getTranslations('tags')
  const nav = await getTranslations('nav')
  const posts = getPostsByTag(decoded, locale)
  if (posts.length === 0) notFound()

  return (
    <main id="main-content" className="min-h-screen bg-bg">
      <PageHeader
        crumbs={[
          { label: nav('blog'), href: '/blog' },
          { label: t('eyebrow'), href: '/tags' },
          { label: decoded },
        ]}
        title={decoded}
      />
      <div className="container-max section-padding py-10">
        <PostList posts={posts} />
      </div>
    </main>
  )
}
