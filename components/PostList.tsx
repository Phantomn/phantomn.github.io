import { useLocale, useTranslations } from 'next-intl'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { BlogPostMeta } from '@/lib/blog'
import { collectionFor, collectionSlug } from '@/lib/collections'
import { formatDate } from '@/lib/format'
import { PostTitle } from '@/components/PostTitle'

/** Post rows, shared by the front page, the blog index, collections, tags and related posts. */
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
    <ul>
      {posts.map((post) => {
        const collection = collectionSlug(collectionFor(post.tags))
        return (
          <li key={post.slug} className="border-t border-line">
            {/* The title link covers the whole row; the collection link sits above it. */}
            <article className="group relative grid gap-x-10 gap-y-2 py-7 lg:grid-cols-[9rem_minmax(0,1.35fr)_minmax(0,1fr)] lg:py-8">
              <p className="flex gap-x-4 text-sm tabular-nums text-muted lg:flex-col lg:pt-1.5">
                <time dateTime={post.date}>
                  {formatDate(post.date, locale, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </time>
                <span>{t('readTime', { minutes: post.readTime })}</span>
              </p>
              <Heading className="text-pretty text-[clamp(1.3rem,1.95vw,1.9rem)] font-bold leading-[1.34] tracking-[-0.025em]">
                <Link
                  href={`/blog/${post.slug}`}
                  className="decoration-1 underline-offset-[6px] after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-fg group-hover:underline"
                >
                  <span data-translate={post.translated ? undefined : true}>
                    <PostTitle title={post.title} variant="inline" />
                  </span>
                </Link>
              </Heading>
              <div className="lg:pt-1.5">
                <p
                  data-translate={post.translated ? undefined : true}
                  className="line-clamp-3 max-w-[44em] leading-relaxed text-muted"
                >
                  {post.excerpt}
                </p>
                <p className="mt-2 flex flex-wrap gap-x-5 text-sm">
                  {post.pinned && (
                    <b className="inline-flex min-h-8 items-center">{t('startHere')}</b>
                  )}
                  <Link
                    href={`/blog/category/${collection}`}
                    className="link-accent relative z-10 inline-flex min-h-8 items-center"
                  >
                    {tc(collection)}
                  </Link>
                </p>
              </div>
            </article>
          </li>
        )
      })}
    </ul>
  )
}

const pageLinkClass =
  'focus-ring inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 border px-3 tabular-nums transition-colors'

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
  const idle = 'border-transparent text-muted hover:border-fg hover:text-fg'
  return (
    <nav
      aria-label={t('pagination')}
      className="mt-8 flex flex-wrap items-center gap-1 border-t border-line pt-8"
    >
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
          className={`${pageLinkClass} ${n === page ? 'border-fg bg-fg font-bold text-bg' : idle}`}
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
