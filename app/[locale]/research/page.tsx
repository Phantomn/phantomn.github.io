import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { cut } from '@/components/Cut'
import PageHeader from '@/components/PageHeader'
import { Link } from '@/i18n/navigation'
import { getPortfolio } from '@/lib/portfolio'
import { pageAlternates } from '@/lib/seo'

type Params = { params: Promise<{ locale: string }> }

const countOf = (locale: string) =>
  getPortfolio(locale).themes.reduce((sum, theme) => sum + theme.projects.length, 0)

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('research')
  return {
    title: t('plain', { count: countOf(locale) }),
    description: t('metaDescription', { count: countOf(locale) }),
    alternates: pageAlternates('/research/', locale),
  }
}

export default async function ResearchPage({ params }: Params) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('research')
  const { themes, exercises } = getPortfolio(locale)
  const count = countOf(locale)

  return (
    <main id="main-content" className="min-h-screen">
      <PageHeader
        crumbs={[{ label: t('plain', { count }) }]}
        title={t.rich('title', { cut, count })}
        intro={t('intro')}
      >
        <nav aria-label={t('jump')} className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {themes.map((theme) => (
              <li key={theme.id}>
                <a href={`#${theme.id}`} className="chip focus-ring min-h-11">
                  {theme.title}
                  <span className="ml-2 tabular-nums">{theme.projects.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <div className="section-padding container-max space-y-24 pt-16">
        {themes.map((theme) => (
          <section key={theme.id} id={theme.id} aria-labelledby={`${theme.id}-title`}>
            <h2 id={`${theme.id}-title`} className="headline">
              {theme.title}
            </h2>
            <ul className="mt-8">
              {theme.projects.map((project) => (
                <li
                  key={project.id}
                  className="grid gap-x-10 gap-y-2 border-t border-line py-6 lg:grid-cols-[11rem_minmax(0,1.25fr)_minmax(0,1fr)]"
                >
                  <span className="tabular-nums text-muted">{project.period}</span>
                  <h3 className="text-xl font-bold leading-snug tracking-[-0.02em] lg:text-2xl lg:leading-snug">
                    {project.featured ? (
                      <Link href={`/work/${project.id}`} className="link-accent">
                        {project.title}
                      </Link>
                    ) : (
                      project.title
                    )}
                  </h3>
                  <div>
                    <p className="leading-relaxed">{project.lead}</p>
                    <p className="mt-2 text-sm text-muted">
                      {project.client}, {project.role}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section id="exercises" aria-labelledby="exercises-title">
          <h2 id="exercises-title" className="headline">
            {t('exercises')}
          </h2>
          <p className="mt-4 text-lg text-muted">{t('exercisesIntro')}</p>
          <ul className="mt-8">
            {exercises.map((exercise) => (
              <li
                key={exercise.title}
                className="grid gap-x-10 gap-y-2 border-t border-line py-6 lg:grid-cols-[11rem_minmax(0,1.25fr)_minmax(0,1fr)]"
              >
                <span className="tabular-nums text-muted">{exercise.year}</span>
                <h3 className="text-xl font-bold leading-snug lg:text-2xl">{exercise.title}</h3>
                <p className="leading-relaxed">
                  {[exercise.team, exercise.roles.join(', '), exercise.result]
                    .filter(Boolean)
                    .join('. ')}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}
