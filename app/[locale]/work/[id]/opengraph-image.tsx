import { getPortfolio } from '@/lib/portfolio'
import { routing } from '@/i18n/routing'
import { OG_SIZE, ogImage } from '@/lib/og'
import type { SceneId } from '@/lib/scene/art'

export const dynamic = 'force-static'
export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'A project by Seungpyo Hong'

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    getPortfolio(locale).caseStudies.map(({ id }) => ({ locale, id })),
  )
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; id: string }>
}) {
  const { locale, id } = await params
  const { personal, caseStudies } = getPortfolio(locale)
  const work = caseStudies.find((x) => x.id === id) ?? caseStudies[0]
  return ogImage({
    title: work.title,
    note: `${personal.name}, ${work.period.slice(0, 4)}`,
    scene: work.id as SceneId,
  })
}
