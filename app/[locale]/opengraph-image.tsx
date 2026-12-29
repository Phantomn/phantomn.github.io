import { routing } from '@/i18n/routing'
import { OG_SIZE, ogImage } from '@/lib/og'
import { getPortfolio } from '@/lib/portfolio'

// No edge runtime here: with a static export it makes the build fail.
export const dynamic = 'force-static'
export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Seungpyo Hong - takes things apart to find vulnerabilities'

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const [thin, title] = locale === 'ko' ? ['뜯어보고', '찾아요'] : ['I take', 'it apart']
  return ogImage({
    title,
    thin,
    note: `${getPortfolio(locale).personal.name}, blog.ph4nt0m.xyz`,
    scene: 'device',
  })
}
