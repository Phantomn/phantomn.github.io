import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import portfolio from '@/data/portfolio.json'

const { social, email } = portfolio.personal
const outside = [
  ['GitHub', `https://github.com/${social.github}`],
  ['LinkedIn', `https://linkedin.com/in/${social.linkedin}`],
  ['X', `https://x.com/${social.twitter}`],
]
const inside = [
  ['nav.recruiters', '/recruiter-brief'],
  ['nav.research', '/research'],
  ['footer.privacy', '/privacy'],
  ['footer.disclaimer', '/terms'],
]
const linkClass =
  'focus-ring inline-flex min-h-11 items-center text-muted decoration-1 underline-offset-4 transition-colors hover:text-fg hover:underline'

export default function Footer() {
  const t = useTranslations()
  return (
    <footer className="section-padding container-max mt-[18svh] pb-10">
      <nav
        aria-label={t('footer.menu')}
        className="flex flex-col gap-x-16 gap-y-1 border-t border-line pt-5 md:flex-row md:justify-between"
      >
        <ul className="flex flex-wrap gap-x-7">
          {inside.map(([key, href]) => (
            <li key={href}>
              <Link href={href} className={linkClass}>
                {t(key)}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-x-7">
          {outside.map(([label, href]) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {label}
              </a>
            </li>
          ))}
          <li>
            <a href={`mailto:${email}`} className={linkClass}>
              {t('footer.email')}
            </a>
          </li>
          <li>
            <a href="/feed.xml" className={linkClass}>
              {t('footer.rss')}
            </a>
          </li>
          <li>
            <a href="/llms.txt" className={linkClass}>
              {t('footer.llmIndex')}
            </a>
          </li>
        </ul>
      </nav>
    </footer>
  )
}
