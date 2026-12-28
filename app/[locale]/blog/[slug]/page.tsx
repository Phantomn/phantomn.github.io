import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Calendar, Clock, Tag } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { getAllSlugs, getAllPostsMeta, getPostBySlug, getSeriesParts } from '@/lib/blog'
import { collectionFor, collectionSlug, normalizeTag } from '@/lib/collections'
import { formatDate } from '@/lib/format'
import { localeUrl, pageAlternates, serializeJsonLd, AUTHOR, FEED_TITLE, SITE_URL } from '@/lib/seo'
import { Breadcrumbs } from '@/components/PageHeader'
import PostList from '@/components/PostList'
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
      {/* 제목, 목차, 본문이 같은 격자를 쓴다: 넓은 화면은 목차가 왼쪽, 나머지는 한 줄로 선다. */}
      <div className="container-max section-padding pb-12 pt-6 lg:grid lg:grid-cols-[13rem_minmax(0,44rem)] lg:gap-x-10">
        <header className="lg:col-start-2">
          <Breadcrumbs
            crumbs={[
              { label: t('eyebrow'), href: '/blog' },
              { label: tc(collection), href: `/blog/category/${collection}` },
            ]}
          />
          <h1
            className="mt-6 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-fg sm:text-4xl"
            data-translate={post.localized ? undefined : true}
          >
            <PostTitle title={post.title} variant="full" />
          </h1>
          <ul className="mt-5 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Link
                  href={`/tags/${encodeURIComponent(normalizeTag(tag))}`}
                  className="chip focus-ring hover:text-fg"
                >
                  <Tag size={12} className="mr-1 text-faint" aria-hidden="true" />
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
            <div className="flex items-center text-sm text-faint">
              <Calendar size={16} className="mr-2" aria-hidden="true" />
              <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
              <Clock size={16} className="ml-4 mr-2" aria-hidden="true" />
              {t('readTime', { minutes: post.readTime })}
            </div>
            <ShareButton url={url} title={post.title} />
          </div>
        </header>

        {post.headings.length >= 3 && (
          <div className="mt-8 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-14">
            <TableOfContents headings={post.headings} localized={post.localized} />
          </div>
        )}

        <div className="mt-10 min-w-0 lg:col-start-2">
          {post.series && <SeriesNav title={post.series.title} parts={seriesParts} />}

          <article
            className="prose prose-lg max-w-none dark:prose-invert prose-a:text-accent hover:prose-a:opacity-80"
            data-translate={post.localized ? undefined : true}
            dangerouslySetInnerHTML={{ __html: post.contentHtml }}
          />

          <SharePanel url={url} title={post.title} />
          <SeriesPager parts={seriesParts} />

          {related.length > 0 && (
            <section aria-labelledby="related-posts" className="mt-16">
              <h2 id="related-posts" className="mb-6 text-2xl font-semibold tracking-tight text-fg">
                {t('relatedPosts')}
              </h2>
              <PostList posts={related} heading="h3" />
            </section>
          )}

          <aside className="mt-16 border-t border-line pt-10">
            <p className="eyebrow mb-3">{t('nextStep')}</p>
            <p className="max-w-2xl text-sm leading-relaxed text-muted">{t('nextStepDesc')}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <Link href="/recruiter-brief" className="link-accent font-medium">
                {t('recruiterBrief')}
              </Link>
              <Link href="/#case-studies" className="link-accent font-medium">
                {t('seeCaseStudies')}
              </Link>
              <a href="/feed.xml" className="link-accent font-medium">
                {t('subscribeRss')}
              </a>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
