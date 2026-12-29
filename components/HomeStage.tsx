import { useLocale, useTranslations } from 'next-intl'
import Hero from '@/components/Hero'
import Works from '@/components/Works'
import Stage from '@/components/scene/Stage'
import { getPortfolio } from '@/lib/portfolio'
import type { SceneId } from '@/lib/scene/art'
import { useSceneWords } from '@/components/scene/words'

export default function HomeStage() {
  const t = useTranslations()
  const words = useSceneWords()
  const { caseStudies } = getPortfolio(useLocale())
  const works = caseStudies.map((work) => ({
    id: work.id as SceneId,
    label: work.short,
    words: words(work.id as SceneId),
  }))
  return (
    <Stage
      works={works}
      deviceWords={[t('hero.uart'), t('hero.flash')]}
      indexLabel={t('works.index')}
    >
      <Hero />
      <Works />
    </Stage>
  )
}
