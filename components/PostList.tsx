import { useLocale, useTranslations } from 'next-intl'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { BlogPostMeta } from '@/lib/blog'
import { collectionFor, collectionSlug } from '@/lib/collections'
import { formatDate } from '@/lib/format'
import { PostTitle } from '@/components/PostTitle'

/** Post rows, shared by the blog index, collections, tags and related posts. */
export default function PostList({
  posts,
  heading: Heading = 'h2',
}: {
  posts: BlogPostMeta[]
  heading?: 'h2' | 'h3'
}) {
  const t = useTranslations('blog')
  const tc = useTranslations('collections')
  const locale = useLocale()
  return (
    <ul className="divide-y divide-line border-y border-line">
      {posts.map((post) => {
        const collection = collectionFor(post.tags)
        return (
          <li key={post.slug}>
            {/* The title link covers the whole row; the collection link sits above it. */}
            <article className="group relative grid gap-2 py-6 transition-colors hover:bg-surface/60 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-8">
              <div className="flex gap-4 font-mono text-xs text-faint md:flex-col md:gap-1.5 md:pt-1.5">
                <time dateTime={post.date}>
                  {formatDate(post.date, locale, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </time>
                <span>{t('readTime', { minutes: post.readTime })}</span>
              </div>
              <div className="min-w-0">
                <Heading className="text-pretty text-lg font-semibold leading-snug text-fg transition-colors group-hover:text-accent md:text-xl">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="rounded-sm after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-accent"
                  >
                    <span data-translate={post.localized ? undefined : true}>
                      <PostTitle title={post.title} variant="inline" />
                    </span>
                  </Link>
                </Heading>
                <p
                  data-translate={post.localized ? undefined : true}
                  className="mt-2 line-clamp-2 max-w-3xl text-sm leading-relaxed text-muted md:text-base"
                >
                  {post.excerpt}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {post.pinned && (
                    <span className="chip border-accent text-accent">{t('startHere')}</span>
                  )}
                  <Link
                    href={`/blog/category/${collectionSlug(collection)}`}
                    className="chip focus-ring relative z-10 hover:text-fg"
                  >
                    {tc(collectionSlug(collection))}
                  </Link>
                </div>
              </div>
            </article>
          </li>
        )
      })}
    </ul>
  )
}

const pageLinkClass =
  'focus-ring inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md border px-3 text-sm transition-colors'

/** `hrefFor(1)` must be the listing's bare address so page 1 has a single URL. */
export function Pagination({
  page,
  pages,
  hrefFor,
}: {
  page: number
  pages: number
  hrefFor: (page: number) => string
}) {
  const t = useTranslations('blog')
  if (pages < 2) return null
  const idle = 'border-line text-muted hover:border-line-strong hover:text-fg'
  return (
    <nav aria-label={t('pagination')} className="mt-10 flex flex-wrap items-center gap-2">
      {page > 1 && (
        <Link href={hrefFor(page - 1)} rel="prev" className={`${pageLinkClass} ${idle}`}>
          <ArrowLeft size={14} aria-hidden="true" />
          <span>{t('newerPosts')}</span>
        </Link>
      )}
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <Link
          key={n}
          href={hrefFor(n)}
          aria-label={t('pageLabel', { page: n })}
          aria-current={n === page ? 'page' : undefined}
          className={`${pageLinkClass} font-mono ${n === page ? 'border-accent text-accent' : idle}`}
        >
          {n}
        </Link>
      ))}
      {page < pages && (
        <Link href={hrefFor(page + 1)} rel="next" className={`${pageLinkClass} ${idle}`}>
          <span>{t('olderPosts')}</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      )}
    </nav>
  )
}
