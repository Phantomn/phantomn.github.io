'use client'

import { useLocale, useTranslations } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'

/**
 * ko/en 전환. 로케일이 둘뿐이라 드롭다운 대신 반대 언어로 가는 버튼 하나.
 * 같은 페이지의 다른 로케일로 이동한다(pathname 은 로케일 접두어가 빠진 경로).
 */
export default function LocaleToggle({ className = 'h-10 w-10' }: { className?: string }) {
  const t = useTranslations('common')
  const locale = useLocale()
  const pathname = usePathname()
  const router = useRouter()
  const next = locale === 'ko' ? 'en' : 'ko'

  return (
    <button
      type="button"
      onClick={() => {
        // app/(root)/page.tsx 가 다음 방문 때 이 값을 읽어 고른 언어로 보낸다.
        try {
          localStorage.setItem('preferred-locale', next)
        } catch {
          // 저장소를 못 쓰면 이번 이동에만 적용된다
        }
        // 읽던 자리를 지킨다. 길이가 달라지는 만큼은 번역기가 다시 맞춘다.
        router.replace(pathname, { locale: next, scroll: false })
      }}
      aria-label={next === 'ko' ? t('switchToKorean') : t('switchToEnglish')}
      className={`focus-ring inline-flex items-center justify-center rounded-md font-mono text-xs font-semibold text-muted transition-colors hover:text-fg ${className}`}
    >
      {next.toUpperCase()}
    </button>
  )
}
