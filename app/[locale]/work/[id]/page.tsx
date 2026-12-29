import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { ArrowRight } from 'lucide-react'
import { CutTitle } from '@/components/Cut'
import SceneControl from '@/components/scene/SceneControl'
import SceneFigure from '@/components/scene/SceneFigure'
import TransitionLink from '@/components/scene/TransitionLink'
import { useSceneWords } from '@/components/scene/words'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { getPortfolio } from '@/lib/portfolio'
import type { SceneId } from '@/lib/scene/art'
import { AUTHOR, localeUrl, pageAlternates } from '@/lib/seo'

type Params = { params: Promise<{ locale: string; id: string }> }

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    getPortfolio(locale).caseStudies.map(({ id }) => ({ locale, id })),
  )
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, id } = await params
  const work = getPortfolio(locale).caseStudies.find((x) => x.id === id)
  if (!work) return {}
  const path = `/work/${id}/`
  return {
    title: work.title,
    description: work.lead,
    alternates: pageAlternates(path, locale),
    openGraph: {
      type: 'article',
      url: localeUrl(path, locale),
      siteName: AUTHOR,
      title: work.title,
      description: work.lead,
    },
  }
}

function Picture({ id }: { id: SceneId }) {
  return <SceneFigure id={id} words={useSceneWords()(id)} />
}

export default async function WorkPage({ params }: Params) {
  const { locale, id } = await params
  setRequestLocale(locale)
  const t = await getTranslations('works')
  const { caseStudies } = getPortfolio(locale)
  const index = caseStudies.findIndex((x) => x.id === id)
  const work = caseStudies[index]
  if (!work) notFound()
  const next = caseStudies[(index + 1) % caseStudies.length]
  const facts = [
    [t('role'), `${work.role}, ${t('contribution', { value: work.contribution })}`],
    [t('where'), work.client],
    [t('period'), work.period],
    [t('stack'), work.stack.join(', ')],
  ]

  return (
    <main id="main-content">
      <div className="section-padding container-max">
        <Picture id={work.id as SceneId} />
        <div className="grid gap-x-24 gap-y-8 pt-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <h1 className="headline lg:text-[clamp(3rem,5.4vw,5.6rem)]">
            <CutTitle text={work.title} part={work.cut} />
          </h1>
          <SceneControl id={work.id as SceneId} />
        </div>
        <p className="mt-10 max-w-[30em] text-[clamp(1.2rem,1.7vw,1.6rem)] leading-[1.6]">
          {work.lead}
        </p>

        <div className="mt-16 grid gap-x-24 gap-y-14 lg:mt-24 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="max-w-[42em] space-y-14 text-lg leading-[1.75]">
            <section>
              <h2 className="section-title">{t('why')}</h2>
              <p className="mt-4">{work.why}</p>
            </section>
            <section>
              <h2 className="section-title">{t('did')}</h2>
              <ul className="mt-4 space-y-4">
                {work.did.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className="section-title">{t('got')}</h2>
              <ul className="mt-4 space-y-4 font-bold">
                {work.got.map((result) => (
                  <li key={result}>{result}</li>
                ))}
              </ul>
            </section>
          </div>
          <dl className="h-fit lg:pt-1">
            {facts.map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 border-t border-line py-4"
              >
                <dt className="text-muted">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <nav aria-label={t('index')} className="mt-28 border-t border-line pt-8">
          <p className="text-muted">{t('next')}</p>
          <TransitionLink href={`/work/${next.id}`} className="focus-ring group mt-2 block">
            <span className="headline flex flex-wrap items-baseline gap-x-5">
              <CutTitle text={next.title} part={next.cut} />
              <ArrowRight
                aria-hidden="true"
                className="h-[0.7em] w-[0.7em] self-center transition-transform duration-300 group-hover:translate-x-3"
              />
            </span>
          </TransitionLink>
          <Link
            href="/#works"
            className="link-accent mt-10 inline-flex min-h-11 items-center font-bold"
          >
            {t('back')}
          </Link>
        </nav>
      </div>
    </main>
  )
}
