import type { Metadata } from 'next'
import BlogListing, { listingMetadata } from '@/components/BlogListing'
import {
  AUTHOR,
  FEED_DESCRIPTION,
  FEED_TITLE,
  localeUrl,
  serializeJsonLd,
  SITE_URL,
} from '@/lib/seo'

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return listingMetadata((await params).locale)
}

const blogJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Blog',
  name: FEED_TITLE,
  url: localeUrl('/blog/', 'en'),
  description: FEED_DESCRIPTION,
  author: {
    '@type': 'Person',
    name: AUTHOR,
    url: SITE_URL,
  },
}

export default async function BlogPage({ params }: Params) {
  const { locale } = await params
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(blogJsonLd) }}
      />
      <BlogListing locale={locale} />
    </>
  )
}
