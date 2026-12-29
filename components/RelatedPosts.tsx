import { useLocale } from 'next-intl'
import { Link } from '@/i18n/navigation'
import type { BlogPostMeta } from '@/lib/blog'
import { formatDate } from '@/lib/format'

/** Titles only: the reader has just finished one post and is choosing the next. */
export default function RelatedPosts({ posts }: { posts: BlogPostMeta[] }) {
  const locale = useLocale()
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.slug} className="border-t border-line">
          <Link
            href={`/blog/${post.slug}`}
            className="focus-ring group block py-5 text-xl font-bold leading-snug tracking-[-0.02em]"
          >
            <span
              data-translate={post.translated ? undefined : true}
              className="decoration-1 underline-offset-4 group-hover:underline"
            >
              {post.title}
            </span>
            <time
              dateTime={post.date}
              className="mt-1 block text-sm font-normal tracking-normal text-muted"
            >
              {formatDate(post.date, locale)}
            </time>
          </Link>
        </li>
      ))}
    </ul>
  )
}
