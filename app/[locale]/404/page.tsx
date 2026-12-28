import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import NotFoundContent from '@/components/NotFoundContent'

// GitHub Pages answers every unknown URL with out/404.html. A static export only
// writes Next's bare default there, so this route renders the real page and
// scripts/build-404.mjs copies it into place after the build.
export const metadata: Metadata = { title: '404', robots: { index: false } }

export default async function NotFoundPage({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale)
  return <NotFoundContent />
}
