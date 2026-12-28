import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { ArrowRight, Rss } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { getAllPostsMeta } from '@/lib/blog'
import { COLLECTIONS, collectionFor, collectionSlug, type Collection } from '@/lib/collections'
import { pageCount, pageSlice } from '@/lib/paginate'
import { AUTHOR, FEED_DESCRIPTION, FEED_TITLE, localeUrl, pageAlternates } from '@/lib/seo'
import PageHeader from '@/components/PageHeader'
import PostList, { Pagination } from '@/components/PostList'
import { SearchField } from '@/components/Search'

/*
 * The address is the only state a listing has: collection and page are path
 * segments, so Back, refresh, sharing and switching language all keep them.
 */
const listingPath = (collection?: Collection, page = 1) =>
  `/blog/${collection ? `category/${collectionSlug(collection)}/` : ''}${page > 1 ? `page/${page}/` : ''}`

// Pinned posts float to the top of the full index; date order everywhere else.
export function listingPosts(locale: string, collection?: Collection) {
  const posts = getAllPostsMeta(locale)
  return collection
    ? posts.filter((p) => collectionFor(p.tags) === collection)
    : [...posts].sort((a, b) => Number(b.pinned ?? false) - Number(a.pinned ?? false))
}

/** Pages 2..n of a listing; page 1 lives at the bare address. */
export const extraPages = (collection?: Collection) =>
  Array.from({ length: pageCount(listingPosts('en', collection).length) - 1 }, (_, i) =>
    String(i + 2),
  )

export const usedCollections = () => COLLECTIONS.filter((c) => listingPosts('en', c).length > 0)

export function listingMetadata(locale: string, collection?: Collection, page = 1): Metadata {
  const name = collection ?? 'Blog'
  const title = page > 1 ? `${name} - Page ${page}` : name
  const path = listingPath(collection, page)
  return {
    title,
    description: `${FEED_DESCRIPTION.slice(0, -1)} by ${AUTHOR}.`,
    alternates: pageAlternates(path, locale),
    openGraph: {
      type: 'website',
      url: localeUrl(path, locale),
      siteName: AUTHOR,
      title: collection ? title : FEED_TITLE,
      description: FEED_DESCRIPTION,
    },
  }
}

export default async function BlogListing({
  locale,
  collection,
  page = 1,
}: {
  locale: string
  collection?: Collection
  page?: number
}) {
  setRequestLocale(locale)
  const t = await getTranslations('blog')
  const posts = listingPosts(locale, collection)
  const filters = [undefined, ...usedCollections()]

  return (
    <main id="main-content" className="min-h-screen bg-bg">
      <PageHeader
        crumbs={
          collection
            ? [{ label: t('eyebrow'), href: '/blog' }, { label: collection }]
            : [{ label: t('eyebrow') }]
        }
        title={collection ?? t('heading')}
        intro={collection ? undefined : t('intro')}
      >
        <div className="mt-8">
          <SearchField />
        </div>
        <nav aria-label={t('filterByCollection')} className="mt-6">
          <ul className="flex flex-wrap gap-2">
            {filters.map((filter) => {
              const current = filter === collection
              return (
                <li key={filter ?? 'all'}>
                  <Link
                    href={listingPath(filter)}
                    aria-current={current ? 'page' : undefined}
                    className={`chip focus-ring min-h-8 hover:text-fg ${
                      current ? 'border-accent text-accent' : ''
                    }`}
                  >
                    <span>{filter ?? t('allPosts')}</span>
                    <span className="ml-2 text-faint">{listingPosts('en', filter).length}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/tags" className="link-accent inline-flex min-h-8 items-center gap-1.5">
            <span>{t('browseTags')}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
          <a href="/feed.xml" className="link-accent inline-flex min-h-8 items-center gap-1.5">
            <Rss size={14} aria-hidden="true" />
            <span>{t('subscribeRss')}</span>
          </a>
        </div>
      </PageHeader>

      <div className="container-max section-padding py-10">
        <PostList posts={pageSlice(posts, page)} />
        <Pagination
          page={page}
          pages={pageCount(posts.length)}
          hrefFor={(n) => listingPath(collection, n)}
        />
      </div>
    </main>
  )
}
