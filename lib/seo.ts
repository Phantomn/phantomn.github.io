import type { Metadata } from 'next'
import { routing } from '@/i18n/routing'

export const SITE_URL = 'https://blog.ph4nt0m.xyz'
export const AUTHOR = 'Seungpyo Hong'
export const FEED_TITLE = 'Seungpyo Hong - Blog'
export const FEED_DESCRIPTION =
  'Writing on vulnerability research, OT/ICS and IoT security, firmware analysis, fuzzing, and exploitation.'

/**
 * Every page lives under a locale segment and nothing is served without it, so
 * shared links, canonicals and feeds must always go through here. `path` is the
 * locale-less route with slashes on both ends, e.g. "/blog/".
 */
export const localeUrl = (path: string, locale: string) => `${SITE_URL}/${locale}${path}`

/**
 * Next.js replaces (rather than deep-merges) the `alternates` object when a
 * page defines its own, so every page that sets a canonical URL must also
 * restate the RSS alternate or it silently disappears from that page's head.
 */
export function pageAlternates(path: string, locale: string): Metadata['alternates'] {
  return {
    canonical: localeUrl(path, locale),
    languages: {
      ...Object.fromEntries(routing.locales.map((l) => [l, localeUrl(path, l)])),
      'x-default': localeUrl(path, routing.defaultLocale),
    },
    types: {
      'application/rss+xml': [{ url: '/feed.xml', title: FEED_TITLE }],
    },
  }
}

/**
 * JSON.stringify with `<` escaped so user-authored strings (post titles,
 * excerpts) can never terminate the surrounding <script> tag.
 */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
