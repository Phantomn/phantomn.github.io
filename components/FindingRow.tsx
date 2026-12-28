import { getLocale, getTranslations } from 'next-intl/server'
import { ExternalLink, Users } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { cveRecordUrl, type CveDisclosure } from '@/lib/disclosures'

/** 단독 성과가 아닌 항목의 귀속 표시. 묶음 제목과 개별 항목이 같은 모양을 쓴다. */
export function Attribution({ children }: { children: string }) {
  return (
    <span className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-line bg-surface/60 px-2.5 py-1 text-xs text-muted">
      <Users size={12} className="flex-shrink-0 text-accent" aria-hidden="true" />
      {children}
    </span>
  )
}

const idClass = 'link-accent inline-flex items-center gap-1.5 font-mono text-sm font-semibold'

function FindingId({ finding }: { finding: CveDisclosure }) {
  // FVE 는 상세 비공개라 url 이 없을 수 있다. CVE 는 항목 url 또는 cve.org 레코드.
  const href = finding.url ?? (finding.id.startsWith('CVE') ? cveRecordUrl(finding.id) : null)
  if (!href) return <span className="font-mono text-sm font-semibold text-fg">{finding.id}</span>
  // '/' 로 시작하면 우리 분석 글 - i18n Link 로 로케일 접두어를 붙이고 같은 탭에서 연다.
  if (href.startsWith('/')) {
    return (
      <Link href={href} className={idClass}>
        {finding.id}
      </Link>
    )
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={idClass}>
      {finding.id}
      <ExternalLink size={13} aria-hidden="true" />
    </a>
  )
}

/**
 * 발견 한 줄. 홈의 최근 목록과 Findings 원장이 함께 쓴다 - 한쪽에만 심각도나 팀 표시가
 * 빠지는 일이 없도록 표시 방식은 여기 한 곳에만 둔다.
 */
export default async function FindingRow({
  finding,
  attributionShownAbove = false,
}: {
  finding: CveDisclosure
  /** 묶음 제목이 이미 같은 귀속을 보여 줄 때만 true. */
  attributionShownAbove?: boolean
}) {
  const t = await getTranslations('ledger')
  const { summary, attribution } = (await getLocale()) === 'ko' ? finding.ko : finding
  return (
    <li
      id={finding.id.toLowerCase()}
      className="grid scroll-mt-24 gap-3 py-5 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-6"
    >
      <div className="flex flex-col items-start gap-2">
        <FindingId finding={finding} />
        <time dateTime={finding.date} className="font-mono text-xs text-faint">
          {finding.date}
        </time>
      </div>
      <div>
        <p className="text-sm leading-relaxed text-fg">{summary}</p>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
          <span className="chip">{t(`categories.${finding.category}.label`)}</span>
          {finding.cvss && finding.severity && (
            <span>
              <strong className="font-medium text-fg">{t('impact')}:</strong>{' '}
              {t('cvss', {
                score: String(finding.cvss),
                severity: t(`severity.${finding.severity}`),
              })}
            </span>
          )}
        </p>
        {attribution && !attributionShownAbove && <Attribution>{attribution}</Attribution>}
      </div>
    </li>
  )
}
