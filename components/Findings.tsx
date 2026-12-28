import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { ArrowRight } from 'lucide-react'
import FindingRow from '@/components/FindingRow'
import { disclosureSummary, recentDisclosures } from '@/lib/disclosures'
import portfolioData from '@/data/portfolio.json'

// 홈은 최근 것만 보이고 전체는 /findings/ 원장이 맡는다. 두 곳은 같은 데이터와 같은 줄 모양을 쓴다.
const RECENT_COUNT = 6

export default async function Findings() {
  const t = await getTranslations('findings')
  const s = disclosureSummary
  const recent = recentDisclosures.slice(0, RECENT_COUNT)

  return (
    <section id="findings" className="py-24 md:py-28">
      <div className="container-max section-padding">
        <div className="mb-16">
          <p className="eyebrow mb-4">04 - {t('eyebrow')}</p>
          <h2 className="section-title">{t('title')}</h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">{t('intro')}</p>
        </div>

        <div className="mb-10 rounded-xl border border-line bg-surface/50 p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div>
              <p className="eyebrow mb-3 text-accent">{t('archiveEyebrow')}</p>
              <h3 className="text-2xl font-semibold text-fg">
                {t('archiveHeading', { cves: s.cves, fves: s.fves })}
              </h3>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
                {t('archiveDetail', {
                  memory: s.memoryCorruption,
                  oob: s.outOfBoundsReads,
                  injection: s.injectionOrRce,
                  auth: s.authOrAccessControl,
                  logic: s.logicOrDos,
                })}
              </p>
            </div>
            <Link
              href="/findings/"
              className="btn-ghost inline-flex w-fit items-center gap-2 px-5 py-2.5"
            >
              <span>{t('exploreLedger', { count: recentDisclosures.length })}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <h3 className="eyebrow mb-4">{t('recentHeading', { count: recent.length })}</h3>
        <ul className="divide-y divide-line border-y border-line">
          {recent.map((finding) => (
            <FindingRow key={finding.id} finding={finding} />
          ))}
        </ul>

        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-faint">
          {t.rich('privateNote', {
            github: (chunks) => (
              <a
                href={`https://github.com/${portfolioData.personal.social.github}`}
                target="_blank"
                rel="noopener noreferrer"
                className="link-accent"
              >
                {chunks}
              </a>
            ),
          })}
        </p>
      </div>
    </section>
  )
}
