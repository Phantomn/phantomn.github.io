import type { Metadata } from 'next'
import BlogListing, { extraPages, listingMetadata } from '@/components/BlogListing'
import { routing } from '@/i18n/routing'

type Params = { params: Promise<{ locale: string; page: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => extraPages().map((page) => ({ locale, page })))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, page } = await params
  return listingMetadata(locale, undefined, Number(page))
}

export default async function BlogIndexPage({ params }: Params) {
  const { locale, page } = await params
  return <BlogListing locale={locale} page={Number(page)} />
}
