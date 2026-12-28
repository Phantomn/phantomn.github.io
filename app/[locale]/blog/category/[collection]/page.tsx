import type { Metadata } from 'next'
import BlogListing, { listingMetadata, usedCollections } from '@/components/BlogListing'
import { routing } from '@/i18n/routing'
import { collectionFromSlug, collectionSlug } from '@/lib/collections'

type Params = { params: Promise<{ locale: string; collection: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    usedCollections().map((c) => ({ locale, collection: collectionSlug(c) })),
  )
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, collection } = await params
  return listingMetadata(locale, collectionFromSlug(collection))
}

export default async function CollectionPage({ params }: Params) {
  const { locale, collection } = await params
  return <BlogListing locale={locale} collection={collectionFromSlug(collection)} />
}
