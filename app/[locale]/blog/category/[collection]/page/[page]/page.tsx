import type { Metadata } from 'next'
import BlogListing, { extraPages, listingMetadata, usedCollections } from '@/components/BlogListing'
import { routing } from '@/i18n/routing'
import { collectionFromSlug, collectionSlug } from '@/lib/collections'

type Params = { params: Promise<{ locale: string; collection: string; page: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    usedCollections().flatMap((c) =>
      extraPages(c).map((page) => ({ locale, collection: collectionSlug(c), page })),
    ),
  )
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, collection, page } = await params
  return listingMetadata(locale, collectionFromSlug(collection), Number(page))
}

export default async function CollectionPagedPage({ params }: Params) {
  const { locale, collection, page } = await params
  return (
    <BlogListing locale={locale} collection={collectionFromSlug(collection)} page={Number(page)} />
  )
}
