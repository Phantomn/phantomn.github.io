import { useLocale, useTranslations } from 'next-intl'
import { ArrowRight } from 'lucide-react'
import { cut, CutTitle } from '@/components/Cut'
import SceneControl from '@/components/scene/SceneControl'
import TransitionLink from '@/components/scene/TransitionLink'
import { getPortfolio } from '@/lib/portfolio'
import type { SceneId } from '@/lib/scene/art'

/** The text half of the stage: one section per work, each naming the picture it brings. */
export default function Works() {
  const t = useTranslations('works')
  const { caseStudies } = getPortfolio(useLocale())
  return (
    <div id="works" className="pointer-events-none relative">
      {/* Old address of this part of the page. */}
      <span id="case-studies" className="absolute -top-16" />
      <div className="section-padding container-max">
        {caseStudies.map((work, i) => (
          <section
            key={work.id}
            id={work.id}
            data-scene={work.id}
            aria-labelledby={`${work.id}-title`}
            className="flex min-h-[92svh] scroll-mt-[46svh] flex-col justify-start pb-[16svh] pt-12 lg:min-h-[125svh] lg:w-[37%] lg:scroll-mt-0 lg:justify-center lg:py-[14svh]"
          >
            <div className="pointer-events-auto">
              {i === 0 && <h2 className="display mb-10 lg:mb-14">{t.rich('title', { cut })}</h2>}
              <h3 id={`${work.id}-title`} className="headline">
                <CutTitle text={work.title} part={work.cut} />
              </h3>
              <p className="mt-6 max-w-[34em] text-lg leading-relaxed text-fg">{work.lead}</p>
              <p className="mt-4 text-sm text-muted">
                {work.client}, {work.period}
              </p>
              <div className="mt-8">
                <SceneControl id={work.id as SceneId} />
                {i === 0 && <p className="mt-1 text-sm text-muted">{t('hint')}</p>}
              </div>
              <TransitionLink
                href={`/work/${work.id}`}
                className="link-accent mt-4 inline-flex min-h-11 items-center gap-2 font-bold"
              >
                {t('open')}
                <ArrowRight size={16} aria-hidden="true" />
              </TransitionLink>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
