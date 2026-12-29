import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { getAllSlugs, getAllPostsMeta, getPostBySlug, getSeriesParts } from '@/lib/blog'
import { collectionFor, collectionSlug, normalizeTag } from '@/lib/collections'
import { formatDate } from '@/lib/format'
import { localeUrl, pageAlternates, serializeJsonLd, AUTHOR, FEED_TITLE, SITE_URL } from '@/lib/seo'
import FocusableCode from '@/components/FocusableCode'
import { Breadcrumbs } from '@/components/PageHeader'
import RelatedPosts from '@/components/RelatedPosts'
import { ShareButton, SharePanel } from '@/components/PostShare'
import { PostTitle } from '@/components/PostTitle'
import { SeriesNav, SeriesPager } from '@/components/SeriesNav'
import TableOfContents from '@/components/TableOfContents'
import './research-figures.css'

interface BlogPostPageProps {
  params: Promise<{ slug: string; locale: string }>
}

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => getAllSlugs().map((slug) => ({ locale, slug })))
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug, locale } = await params
  const post = await getPostBySlug(slug, locale)
  if (!post) return {}

  const route = `/blog/${post.slug}/`
  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.tags,
    alternates: pageAlternates(route, locale),
    openGraph: {
      type: 'article',
      url: localeUrl(route, locale),
      siteName: AUTHOR,
      title: post.title,
      description: post.excerpt,
      publishedTime: `${post.date}T00:00:00.000Z`,
      authors: [AUTHOR],
      tags: post.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      creator: '@ph4nt0m',
    },
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug, locale } = await params
  setRequestLocale(locale)
  const post = await getPostBySlug(slug, locale)
  if (!post) notFound()
  const t = await getTranslations('blog')
  const tc = await getTranslations('collections')
  const url = localeUrl(`/blog/${post.slug}/`, locale)
  const collection = collectionSlug(collectionFor(post.tags))
  const seriesParts = post.series ? getSeriesParts(post.series.id, post.slug, locale) : []
  const tags = new Set(post.tags.map(normalizeTag))
  const related = getAllPostsMeta(locale)
    .filter((p) => p.slug !== post.slug && p.tags.some((tag) => tags.has(normalizeTag(tag))))
    .slice(0, 2)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: `${post.date}T00:00:00.000Z`,
    keywords: post.tags.join(', '),
    url,
    mainEntityOfPage: url,
    author: {
      '@type': 'Person',
      name: AUTHOR,
      url: SITE_URL,
    },
    isPartOf: {
      '@type': 'Blog',
      name: FEED_TITLE,
      url: localeUrl('/blog/', locale),
    },
  }

  return (
    <main id="main-content" className="min-h-screen bg-bg">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <header className="container-max section-padding pt-6">
        <Breadcrumbs
          crumbs={[
            { label: t('eyebrow'), href: '/blog' },
            { label: tc(collection), href: `/blog/category/${collection}` },
          ]}
        />
        <h1
          className="mt-10 max-w-[19em] text-[clamp(2.1rem,5.2vw,5rem)] font-extrabold leading-[1.14] tracking-[-0.038em] lg:mt-14"
          data-translate={post.translated ? undefined : true}
        >
          <PostTitle title={post.title} variant="full" />
        </h1>
        <p
          className="mt-7 max-w-[36em] text-lg leading-relaxed text-muted lg:text-xl lg:leading-relaxed"
          data-translate={post.translated ? undefined : true}
        >
          {post.excerpt}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-line pb-5">
          <p className="flex gap-x-5 tabular-nums text-muted">
            <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
            <span>{t('readTime', { minutes: post.readTime })}</span>
          </p>
          <ShareButton url={url} title={post.title} />
        </div>
      </header>

      {/* 목차와 본문이 같은 격자를 쓴다: 넓은 화면은 목차가 왼쪽, 본문은 읽기 좋은 폭으로 선다. */}
      <div className="container-max section-padding pb-12 lg:grid lg:grid-cols-[minmax(12rem,1fr)_minmax(0,46rem)_minmax(0,0.6fr)] lg:gap-x-16">
        {post.headings.length >= 3 && (
          <div className="mt-10 lg:col-start-1 lg:row-start-1 lg:mt-14">
            <TableOfContents headings={post.headings} localized={post.localized} />
          </div>
        )}

        <div className="mt-10 min-w-0 lg:col-start-2 lg:row-start-1 lg:mt-14">
          {post.series && <SeriesNav title={post.series.title} parts={seriesParts} />}

          <FocusableCode />
          <article
            className="prose prose-lg max-w-none dark:prose-invert"
            data-translate={post.localized ? undefined : true}
            dangerouslySetInnerHTML={{ __html: post.contentHtml }}
          />

          <ul className="mt-14 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Link
                  href={`/tags/${encodeURIComponent(normalizeTag(tag))}`}
                  className="chip focus-ring min-h-9"
                >
                  {tag}
                </Link>
              </li>
            ))}
          </ul>

          <SharePanel url={url} title={post.title} />
          <SeriesPager parts={seriesParts} />

          {related.length > 0 && (
            <section aria-labelledby="related-posts" className="mt-16">
              <h2 id="related-posts" className="section-title mb-4">
                {t('relatedPosts')}
              </h2>
              <RelatedPosts posts={related} />
            </section>
          )}

          <aside className="mt-20 border-t border-line pt-8">
            <h2 className="section-title">{t('nextStep')}</h2>
            <p className="mt-3 max-w-[36em] leading-relaxed text-muted">{t('nextStepDesc')}</p>
            <p className="mt-3 flex flex-wrap gap-x-7 font-bold">
              <Link href="/#works" className="link-accent inline-flex min-h-11 items-center">
                {t('seeCaseStudies')}
              </Link>
              <Link
                href="/recruiter-brief"
                className="link-accent inline-flex min-h-11 items-center"
              >
                {t('recruiterBrief')}
              </Link>
              <a href="/feed.xml" className="link-accent inline-flex min-h-11 items-center">
                {t('subscribeRss')}
              </a>
            </p>
          </aside>
        </div>
      </div>
    </main>
  )
}
