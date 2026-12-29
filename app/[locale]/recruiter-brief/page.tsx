import type { Metadata } from 'next'
import { setRequestLocale, getTranslations } from 'next-intl/server'
import { ArrowRight, FileDown, Mail } from 'lucide-react'
import { cut } from '@/components/Cut'
import PageHeader from '@/components/PageHeader'
import { Link } from '@/i18n/navigation'
import { getPortfolio } from '@/lib/portfolio'
import { recentDisclosures } from '@/lib/disclosures'
import { pageAlternates, serializeJsonLd, SITE_URL } from '@/lib/seo'

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('recruiterBrief')
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: pageAlternates('/recruiter-brief/', locale),
    openGraph: {
      title: t('metaTitle'),
      description: t('ogDescription'),
      url: `${SITE_URL}/recruiter-brief/`,
    },
  }
}

const FOCUS_KEYS = ['otIcs', 'iotFirmware', 'kernelBinary', 'webLlm'] as const

export default async function RecruiterBriefPage({ params }: Params) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('recruiterBrief')
  const { personal, experience, education, themes } = getPortfolio(locale)

  const recruiterJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: `${personal.name} - ${t('metaTitle')}`,
    url: `${SITE_URL}/recruiter-brief/`,
    mainEntity: {
      '@type': 'Person',
      name: personal.name,
      url: SITE_URL,
      jobTitle: 'Offensive Security Researcher',
      worksFor: { '@type': 'Organization', name: experience[0].company },
      alumniOf: { '@type': 'CollegeOrUniversity', name: education[0].institution },
    },
  }

  const roleConversationHref = `mailto:${personal.email}?subject=${encodeURIComponent(
    t('mailSubject'),
  )}`

  // 채용 담당자용은 이력서(resume). 로케일에 맞는 것, 없으면 ko.
  const resume = personal.cv.resume as Record<string, string>
  const resumeHref = resume[locale] ?? resume.ko

  const projects = themes.reduce((sum, theme) => sum + theme.projects.length, 0)
  const summary = [
    [t('currentRole'), `${experience[0].company}, ${experience[0].title}`],
    [t('workingModel'), personal.location],
    [t('education'), `${education[0].institution}, ${education[0].focus}`],
    [t('availability'), t('availabilityBody')],
  ]
  const evidence = [
    [t('evidenceCases'), '/#works'],
    [t('evidenceFindings', { count: recentDisclosures.length }), '/findings/'],
    [t('evidenceResearch', { count: projects }), '/research/'],
  ]
  const profiles = [
    ['LinkedIn', `https://linkedin.com/in/${personal.social.linkedin}`],
    ['GitHub', `https://github.com/${personal.social.github}`],
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(recruiterJsonLd) }}
      />
      <main id="main-content" className="min-h-screen">
        <PageHeader
          crumbs={[{ label: t('metaTitle') }]}
          title={t.rich('title', { cut })}
          intro={t('lead')}
        >
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={resumeHref} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <FileDown size={17} aria-hidden="true" />
              {t('downloadCv')}
            </a>
            <a href={roleConversationHref} className="btn-ghost">
              <Mail size={17} aria-hidden="true" />
              {t('startConversation')}
            </a>
          </div>
        </PageHeader>

        <div className="container-max section-padding grid gap-x-24 gap-y-16 pt-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="space-y-20">
            <section>
              <h2 className="section-title">{t('mandates')}</h2>
              <ul className="mt-6">
                {FOCUS_KEYS.map((key) => (
                  <li
                    key={key}
                    className="border-t border-line py-5 text-[clamp(1.15rem,1.6vw,1.5rem)] font-bold leading-snug tracking-[-0.02em]"
                  >
                    {t(`focus.${key}`)}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="section-title">{t('experience')}</h2>
              <ul className="mt-6">
                {experience.map((role) => (
                  <li
                    key={role.period}
                    className="grid gap-x-8 gap-y-1 border-t border-line py-5 sm:grid-cols-[10.5rem_minmax(0,1fr)]"
                  >
                    <span className="tabular-nums text-muted">{role.period}</span>
                    <div>
                      <h3 className="text-lg font-bold">{role.company}</h3>
                      <p className="text-muted">{role.title}</p>
                      <p className="mt-3 max-w-[40em] leading-relaxed">{role.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="space-y-16">
            <section>
              <h2 className="section-title">{t('atAGlance')}</h2>
              <dl className="mt-6">
                {summary.map(([label, value]) => (
                  <div key={label} className="border-t border-line py-4">
                    <dt className="text-sm text-muted">{label}</dt>
                    <dd className="mt-1 leading-relaxed">{value}</dd>
                  </div>
                ))}
              </dl>
              <ul className="flex flex-wrap gap-x-7">
                {profiles.map(([label, href]) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-accent inline-flex min-h-11 items-center"
                    >
                      {label}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href={`mailto:${personal.email}`}
                    className="link-accent inline-flex min-h-11 items-center"
                  >
                    {personal.email}
                  </a>
                </li>
              </ul>
            </section>

            <section>
              <h2 className="section-title">{t('startEvidence')}</h2>
              <ul className="mt-6">
                {evidence.map(([label, href]) => (
                  <li key={href} className="border-t border-line">
                    <Link
                      href={href}
                      className="focus-ring group flex min-h-14 items-center justify-between py-4 text-lg font-bold"
                    >
                      {label}
                      <ArrowRight
                        size={18}
                        aria-hidden="true"
                        className="transition-transform duration-300 group-hover:translate-x-1.5"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
    </>
  )
}
