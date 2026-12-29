import { useLocale, useTranslations } from 'next-intl'
import { cut } from '@/components/Cut'
import { Link } from '@/i18n/navigation'
import { getPortfolio } from '@/lib/portfolio'

export default function About() {
  const t = useTranslations('about')
  const locale = useLocale()
  const { personal, experience, education, themes } = getPortfolio(locale)
  const projects = themes.reduce((sum, theme) => sum + theme.projects.length, 0)
  const statement = personal.cv.careerStatement as Record<string, string>
  const history = [
    { title: t('experience'), rows: experience.map((x) => [x.period, x.company, x.title]) },
    { title: t('education'), rows: education.map((x) => [x.year, x.institution, x.focus]) },
  ]

  return (
    <section id="about" className="section-padding container-max pt-[18svh]">
      {/* Old addresses of this page: both now live in full on /research. */}
      <span id="research" />
      <span id="exercises" />
      <h2 className="display">{t.rich('title', { cut })}</h2>
      <div className="mt-12 grid gap-16 lg:mt-20 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-24">
        <div>
          <div className="max-w-[27em] space-y-6 text-[clamp(1.2rem,1.8vw,1.7rem)] leading-[1.6] tracking-[-0.01em]">
            <p>{t('bio1')}</p>
            <p>{t('bio2')}</p>
          </div>
          <ul className="mt-9 flex flex-col items-start gap-x-8 gap-y-1 font-bold sm:flex-row sm:flex-wrap">
            <li>
              <Link
                href="/recruiter-brief"
                className="link-accent inline-flex min-h-11 items-center"
              >
                {t('recruiters')}
              </Link>
            </li>
            <li>
              <Link href="/research" className="link-accent inline-flex min-h-11 items-center">
                {t('research', { count: projects })}
              </Link>
            </li>
            <li>
              <a
                href={statement[locale] ?? statement.ko}
                target="_blank"
                rel="noopener noreferrer"
                className="link-accent inline-flex min-h-11 items-center"
              >
                {t('downloadCv')}
              </a>
            </li>
          </ul>
        </div>
        <div className="space-y-10">
          {history.map(({ title, rows }) => (
            <div key={title}>
              <h3 className="text-lg font-bold">{title}</h3>
              <ul className="mt-3">
                {rows.map(([period, place, what]) => (
                  <li
                    key={period}
                    className="grid gap-x-6 border-t border-line py-4 sm:grid-cols-[10.5rem_minmax(0,1fr)]"
                  >
                    <span className="tabular-nums text-muted">{period}</span>
                    <span>
                      <b className="block">{place}</b>
                      <span className="text-muted">{what}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
