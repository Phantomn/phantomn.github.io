'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Check, Copy, ExternalLink, Linkedin, Share2, Twitter } from 'lucide-react'

interface ShareProps {
  /** Absolute address including the locale; anything shorter is a 404. */
  url: string
  title: string
}

function useCopy(url: string) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }
  return { copied, copy }
}

export function ShareButton({ url, title }: ShareProps) {
  const t = useTranslations('blog')
  const { copied, copy } = useCopy(url)

  const share = async () => {
    if (!navigator.share) return copy()
    try {
      await navigator.share({ title, url })
    } catch {
      // user cancelled
    }
  }

  return (
    <button type="button" onClick={share} className="btn-ghost gap-2 text-sm">
      {copied ? <Check size={16} aria-hidden="true" /> : <Share2 size={16} aria-hidden="true" />}
      <span>{copied ? t('copied') : t('share')}</span>
    </button>
  )
}

export function SharePanel({ url, title }: ShareProps) {
  const t = useTranslations('blog')
  const { copied, copy } = useCopy(url)
  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title)
  const links = [
    {
      label: t('shareX'),
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      Icon: Twitter,
    },
    {
      label: t('shareLinkedin'),
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      Icon: Linkedin,
    },
    {
      label: t('submitHN'),
      href: `https://news.ycombinator.com/submitlink?u=${encodedUrl}&t=${encodedTitle}`,
      Icon: ExternalLink,
    },
  ]

  return (
    <aside
      aria-labelledby="share-this-post"
      className="mt-12 rounded-xl border border-line bg-surface/40 p-5"
    >
      <h2 id="share-this-post" className="text-sm font-semibold text-fg">
        {t('shareOriginal')}
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-faint">{t('shareOriginalDesc')}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={copy} className="btn-ghost gap-2 px-3 py-2 text-xs">
          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          <span>{copied ? t('copied') : t('copyLink')}</span>
        </button>
        {links.map(({ label, href, Icon }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost gap-2 px-3 py-2 text-xs"
          >
            <Icon size={14} aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
      </div>
    </aside>
  )
}
