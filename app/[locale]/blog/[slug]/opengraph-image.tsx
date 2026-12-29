import { getAllPostsMeta, getAllSlugs } from '@/lib/blog'
import { formatDate } from '@/lib/format'
import { getPortfolio } from '@/lib/portfolio'
import { routing } from '@/i18n/routing'
import { OG_SIZE, ogImage } from '@/lib/og'

export const dynamic = 'force-static'
export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Blog post by Seungpyo Hong'

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => getAllSlugs().map((slug) => ({ locale, slug })))
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  // Front matter is enough; the full markdown pipeline here would triple the build cost.
  const post = getAllPostsMeta(locale).find((p) => p.slug === slug)
  const { name } = getPortfolio(locale).personal
  return ogImage({
    title: post?.title ?? name,
    note: post ? `${name}, ${formatDate(post.date, locale)}` : name,
  })
}
