import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { ArrowRight, Rss } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { getAllPostsMeta } from '@/lib/blog'
import { COLLECTIONS, collectionFor, collectionSlug, type Collection } from '@/lib/collections'
import { pageCount, pageSlice } from '@/lib/paginate'
import { AUTHOR, FEED_TITLE, localeUrl, pageAlternates } from '@/lib/seo'
import { cut } from '@/components/Cut'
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

export async function listingMetadata(
  locale: string,
  collection?: Collection,
  page = 1,
): Promise<Metadata> {
  setRequestLocale(locale)
  const t = await getTranslations('blog')
  const tc = await getTranslations('collections')
  const name = collection ? tc(collectionSlug(collection)) : t('eyebrow')
  const title = page > 1 ? `${name} - ${t('pageLabel', { page })}` : name
  const description = t('metaDescription')
  const path = listingPath(collection, page)
  return {
    title,
    description,
    alternates: pageAlternates(path, locale),
    openGraph: {
      type: 'website',
      url: localeUrl(path, locale),
      siteName: AUTHOR,
      title: collection ? title : FEED_TITLE,
      description,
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
  const tc = await getTranslations('collections')
  const name = collection && tc(collectionSlug(collection))
  const posts = listingPosts(locale, collection)
  const filters = [undefined, ...usedCollections()]

  return (
    <main id="main-content" className="min-h-screen bg-bg">
      <PageHeader
        crumbs={
          name
            ? [{ label: t('eyebrow'), href: '/blog' }, { label: name }]
            : [{ label: t('eyebrow') }]
        }
        title={name ?? t.rich('heading', { cut })}
        intro={collection ? undefined : t('intro')}
      >
        <div className="mt-10">
          <SearchField />
        </div>
        <nav aria-label={t('filterByCollection')} className="mt-7">
          <ul className="flex flex-wrap gap-2">
            {filters.map((filter) => {
              const current = filter === collection
              return (
                <li key={filter ?? 'all'}>
                  <Link
                    href={listingPath(filter)}
                    aria-current={current ? 'page' : undefined}
                    className={`chip focus-ring min-h-11 ${
                      current ? 'border-fg bg-fg font-bold text-bg hover:text-bg' : ''
                    }`}
                  >
                    <span>{filter ? tc(collectionSlug(filter)) : t('allPosts')}</span>
                    <span className="ml-2 tabular-nums">{listingPosts('en', filter).length}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="mt-4 flex flex-wrap gap-x-7">
          <Link href="/tags" className="link-accent inline-flex min-h-11 items-center gap-1.5">
            <span>{t('browseTags')}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
          <a href="/feed.xml" className="link-accent inline-flex min-h-11 items-center gap-1.5">
            <Rss size={14} aria-hidden="true" />
            <span>{t('subscribeRss')}</span>
          </a>
        </div>
      </PageHeader>

      <div className="container-max section-padding pt-6">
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
