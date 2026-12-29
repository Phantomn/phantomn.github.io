'use client'

import { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Menu, X } from 'lucide-react'
import LocaleToggle from '@/components/LocaleToggle'
import { SearchButton } from '@/components/Search'
import ThemeToggle from '@/components/ThemeToggle'
import { Link, usePathname } from '@/i18n/navigation'

// Labels are nav message keys; the i18n Link adds the locale prefix. `routes`
// are the pages that belong to an entry when the reader is off the front page.
const navigation = [
  { key: 'works', href: '/#works', routes: ['/work', '/research'] },
  { key: 'findings', href: '/findings', routes: ['/findings'] },
  { key: 'blog', href: '/blog', routes: ['/blog', '/tags'] },
  { key: 'about', href: '/#about', routes: ['/recruiter-brief'] },
]

export default function Header() {
  const t = useTranslations('nav')
  const tc = useTranslations('common')
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      // Closing unmounts the menu; without this, focus falls to <body>.
      toggleRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  const links = navigation.map(({ key, href, routes }) => (
    <li key={key}>
      <Link
        href={href}
        onClick={() => setOpen(false)}
        aria-current={routes.some((route) => pathname.startsWith(route)) ? 'page' : undefined}
        className="focus-ring inline-flex min-h-11 items-center decoration-1 underline-offset-8 hover:underline aria-[current]:font-extrabold max-md:text-4xl max-md:font-extrabold max-md:leading-snug max-md:tracking-[-0.03em]"
      >
        {t(key)}
      </Link>
    </li>
  ))

  return (
    <header className="sticky top-0 z-40 bg-bg text-fg">
      <div className="section-padding container-max flex h-16 items-center justify-between">
        <Link href="/" className="focus-ring inline-flex min-h-11 items-center font-bold">
          {tc('name')}
        </Link>
        <div className="flex items-center gap-1">
          <nav aria-label={t('primary')} className="mr-4 hidden md:block">
            <ul className="flex gap-[clamp(1.25rem,2.4vw,2.5rem)] font-medium">{links}</ul>
          </nav>
          <SearchButton className="h-11 w-11" />
          <LocaleToggle className="h-11 w-11" />
          <ThemeToggle className="h-11 w-11" />
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t('closeMenu') : t('openMenu')}
            className="focus-ring -mr-3 inline-flex h-11 w-11 items-center justify-center md:hidden"
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-menu"
          aria-label={t('primary')}
          className="section-padding absolute inset-x-0 top-16 h-[calc(100svh-4rem)] bg-bg pt-8 md:hidden"
        >
          <ul className="space-y-3">{links}</ul>
        </nav>
      )}
    </header>
  )
}
