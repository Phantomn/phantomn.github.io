import { useLocale, useTranslations } from 'next-intl'
import { ArrowRight } from 'lucide-react'
import { cut } from '@/components/Cut'
import FindingBars from '@/components/FindingBars'
import { Link } from '@/i18n/navigation'
import { disclosureGroups, disclosureSummary, recentDisclosures } from '@/lib/disclosures'

const sizeOf = (project: string) =>
  disclosureGroups.find((group) => group.project === project)?.cves.length ?? 0

export default function Findings() {
  const t = useTranslations('findings')
  const locale = useLocale()
  const groups = disclosureGroups
    .map(({ project, cves }) => ({
      project,
      items: [...cves]
        .sort((a, b) => (b.cvss ?? 0) - (a.cvss ?? 0))
        .map(({ id, cvss, attribution, summary, ko }) => ({
          id,
          cvss: cvss ?? 0,
          alone: !attribution,
          summary: locale === 'ko' ? ko.summary : summary,
        })),
    }))
    .sort((a, b) => b.items.length - a.items.length)

  return (
    <section id="findings" className="section-padding container-max pt-[18svh]">
      <h2 className="display">{t.rich('title', { cut })}</h2>
      <div className="mt-12 grid gap-14 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)] lg:gap-24">
        <div>
          <p className="section-title">{t('heading', { cves: disclosureSummary.cves })}</p>
          <div className="mt-7 max-w-[32em] space-y-5 text-lg leading-relaxed">
            <p>{t('together', { kernel: sizeOf('Kernel'), router: sizeOf('IoT') })}</p>
            <p>{t('joint', { solo: sizeOf('LLM') })}</p>
            <p>{t('masked', { fves: disclosureSummary.fves })}</p>
          </div>
          <Link
            href="/findings"
            className="link-accent mt-8 inline-flex min-h-11 items-center gap-2 font-bold"
          >
            {t('all', { count: recentDisclosures.length })}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <FindingBars groups={groups} />
      </div>
    </section>
  )
}
