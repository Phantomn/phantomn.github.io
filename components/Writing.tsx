import { useTranslations } from 'next-intl'
import { ArrowRight } from 'lucide-react'
import { cut } from '@/components/Cut'
import PostList from '@/components/PostList'
import { Link } from '@/i18n/navigation'
import type { BlogPostMeta } from '@/lib/blog'

export default function Writing({ posts, total }: { posts: BlogPostMeta[]; total: number }) {
  const t = useTranslations('writing')
  return (
    <section id="writing" className="section-padding container-max pt-[18svh]">
      <h2 className="display">{t.rich('title', { cut })}</h2>
      <p className="mt-6 max-w-[34em] text-lg text-muted">{t('intro')}</p>
      <div className="mt-10 lg:mt-14">
        <PostList posts={posts} heading="h3" />
      </div>
      <Link
        href="/blog"
        className="link-accent mt-8 inline-flex min-h-11 items-center gap-2 font-bold"
      >
        {t('allPosts', { count: total })}
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </section>
  )
}
