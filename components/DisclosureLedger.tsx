import { getLocale, getTranslations } from 'next-intl/server'
import { ExternalLink } from 'lucide-react'
import { additionalPublicFindings, disclosureGroups, disclosureSummary } from '@/lib/disclosures'
import FindingRow, { Attribution } from '@/components/FindingRow'

const projectId = (project: string) =>
  project
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

export default async function DisclosureLedger() {
  const t = await getTranslations('ledger')
  const locale = await getLocale()
  const s = disclosureSummary

  // 갈래는 CWE 에서 도출한 여섯 종. 값이 0 인 갈래는 숨긴다. label/detail 은 메시지.
  const categories = (
    [
      ['memoryCorruption', s.memoryCorruption],
      ['outOfBoundsReads', s.outOfBoundsReads],
      ['injectionOrRce', s.injectionOrRce],
      ['authOrAccessControl', s.authOrAccessControl],
      ['logicOrDos', s.logicOrDos],
      ['unclassified', s.unclassified],
    ] as const
  ).filter(([, value]) => value > 0)

  return (
    <>
      <section aria-labelledby="disclosure-summary-heading">
        <h2 id="disclosure-summary-heading" className="section-title">
          {t('summaryHeading')}
        </h2>
        <dl className="mt-6">
          {categories.map(([key, value]) => (
            <div
              key={key}
              className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-baseline gap-x-6 border-t border-line py-4 sm:grid-cols-[4.5rem_18rem_minmax(0,1fr)]"
            >
              <dd className="order-first text-4xl font-extrabold tabular-nums tracking-[-0.03em]">
                {value}
              </dd>
              <dt className="text-lg font-bold">{t(`categories.${key}.label`)}</dt>
              <dd className="col-start-2 text-muted sm:col-start-3">
                {t(`categories.${key}.detail`)}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-20" aria-labelledby="classification-note-heading">
        <h2 id="classification-note-heading" className="section-title">
          {t('noteHeading')}
        </h2>
        <p className="mt-4 max-w-[42em] text-lg leading-relaxed">
          {t('noteBody', { cves: s.cves, fves: s.fves })}
        </p>
      </section>

      <div id="cve-disclosures" className="mt-24 space-y-24">
        {disclosureGroups.map((group) => {
          const { project, attribution } = locale === 'ko' ? group.ko : group
          return (
            <section key={group.project} id={projectId(group.project)}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2">
                <h2 className="headline">{project}</h2>
                <p className="text-muted">
                  {t('itemCount', { count: group.cves.length })}, {group.period}
                </p>
              </div>
              {/* 팀 성과인 그룹(커널 = BoB, IoT = CoreSecurity)은 개인 단독으로 읽히지 않게 밝힌다. */}
              {attribution && <Attribution>{attribution}</Attribution>}

              <ul className="mt-7">
                {group.cves.map((cve) => (
                  <FindingRow
                    key={cve.id}
                    finding={cve}
                    attributionShownAbove={Boolean(attribution)}
                  />
                ))}
              </ul>

              {group.proofOfConcept && (
                <a
                  href={group.proofOfConcept}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-accent mt-4 inline-flex min-h-11 items-center gap-1.5 font-bold"
                >
                  {t('proofOfConcept')}
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              )}
            </section>
          )
        })}
      </div>

      {additionalPublicFindings.length > 0 && (
        <section className="mt-16" aria-labelledby="additional-findings-heading">
          <h2 id="additional-findings-heading" className="section-title mb-6">
            {t('additionalTitle')}
          </h2>

          <div className="divide-y divide-line border-y border-line">
            {additionalPublicFindings.map((finding) => (
              <article
                key={finding.url}
                className="grid gap-3 py-5 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-6"
              >
                <div>
                  <p className="text-sm tabular-nums text-muted">{finding.date}</p>
                  <p className="mt-1 text-sm font-medium text-fg">{finding.project}</p>
                </div>
                <div>
                  <a
                    href={finding.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-accent inline-flex items-center gap-1.5 font-bold"
                  >
                    {finding.title}
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{finding.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
