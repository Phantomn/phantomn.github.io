import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { JetBrains_Mono, Noto_Sans_KR } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server'
import { GoogleAnalytics } from '@next/third-parties/google'
import { routing, SOURCE_LOCALE, type Locale } from '@/i18n/routing'
import { pageAlternates, SITE_URL } from '@/lib/seo'
import { DynamicTranslator } from '@/components/dynamic-translator'
import { TransitionArrival } from '@/components/scene/TransitionLink'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { SearchProvider } from '@/components/Search'
import { getPortfolio } from '@/lib/portfolio'
import '@/app/globals.css'

// One variable face for both languages: the design plays its heaviest weight
// against its thinnest. The Korean glyphs come in small slices, loaded only when used.
const noto = Noto_Sans_KR({ subsets: ['latin'], weight: 'variable', variable: '--font-noto' })
// Code only.
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-jetbrains-mono',
})

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('common')
  const { name, description, social } = getPortfolio(locale).personal
  // 부제를 title, openGraph, twitter 가 함께 쓴다. 갈라지지 않게 문구 하나에서 만든다.
  const title = t('siteTitle', { name })
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s - ${name}` },
    description,
    keywords: [
      'vulnerability research',
      'penetration testing',
      'OT security',
      'ICS security',
      'IEC 62443',
      'IoT security',
      'firmware analysis',
      'medical device security',
      'Linux kernel',
      'fuzzing',
      'cyber range',
    ],
    authors: [{ name }],
    openGraph: { type: 'website', url: SITE_URL, siteName: name, title, description },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: `@${social.twitter}`,
    },
    alternates: pageAlternates('/', locale),
  }
}

// Runs before paint to apply the saved theme and avoid a flash. Dark is the
// default; only an explicit 'light' preference removes the `dark` class.
const themeScript = `
(function () {
  try {
    var t = localStorage.getItem('theme');
    if (t === 'light') document.documentElement.classList.remove('dark');
    else document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`

// 정적 내보내기: 로케일마다 페이지를 빌드 시점에 생성한다.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!routing.locales.includes(locale as Locale)) notFound()

  // 정적 렌더링에서 각 로케일을 독립적으로 그리려면 컨텍스트를 명시해야 한다.
  setRequestLocale(locale)
  // client 컴포넌트(Header 등)의 useTranslations 가 읽을 메시지를 내려보낸다.
  const messages = await getMessages()
  const t = await getTranslations('common')

  return (
    <html
      lang={locale}
      className={`dark scroll-smooth ${noto.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="alternate"
          type="application/json"
          href="/.well-known/claims.json"
          title="Verifiable professional claims"
        />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM site index" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={noto.className} suppressHydrationWarning>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-fg focus:px-4 focus:py-2 focus:font-bold focus:text-bg"
        >
          {t('skipToContent')}
        </a>
        <NextIntlClientProvider locale={locale} messages={messages}>
          {/*
            화면 문구와 사실 기록은 두 언어로 직접 쓴다. 번역기는 영어로만 쓴 글처럼
            data-translate 를 단 곳만 옮긴다. 레이아웃 한 곳에서 감싸 화면마다 빠뜨리지 않게 하고,
            contentKey 는 사이트 전역 하나로 둬 같은 글을 페이지 간 캐시로 재사용한다.
          */}
          <DynamicTranslator
            enabled={locale !== SOURCE_LOCALE}
            targetLocale={locale}
            contentKey="site"
          >
            {/* 메뉴, 검색, 푸터는 여기 한 곳에만 둔다. 화면마다 붙이면 빠뜨린 화면이 막다른 길이 된다. */}
            <TransitionArrival />
            <SearchProvider>
              <Header />
              {children}
              <Footer />
            </SearchProvider>
          </DynamicTranslator>
        </NextIntlClientProvider>
      </body>
      <GoogleAnalytics gaId="G-KV41V41G5J" />
    </html>
  )
}
