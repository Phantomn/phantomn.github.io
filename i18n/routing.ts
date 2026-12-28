import { defineRouting } from 'next-intl/routing'

/*
 * 기본은 한글, 영어 전환 가능. 정적 내보내기(output: 'export')는 middleware 를
 * 못 쓰므로 localePrefix: 'always' 가 필수다 - 모든 경로가 /ko 또는 /en 으로 시작한다.
 * bare "/" 는 app/page.tsx 가 기본 로케일로 리다이렉트한다.
 */
export const routing = defineRouting({
  locales: ['ko', 'en'],
  defaultLocale: 'en',
  localePrefix: 'always',
})

export type Locale = (typeof routing.locales)[number]

/*
 * 모든 콘텐츠의 원본 언어 = 영어. 문구와 사실 기록은 한국어도 직접 쓰고, 한국어판이 없는
 * 글만 /ko 에서 DynamicTranslator 가 옮긴다(SOURCE_LOCALE 이 그 출발어).
 */
export const SOURCE_LOCALE: Locale = 'en'

// BCP 47 로케일 태그(번역 API 의 source/target 파라미터용). 포크는 ko/en 만 쓴다.
export function toBcp47(locale: string): string {
  return locale === 'ko' ? 'ko-KR' : 'en-US'
}
