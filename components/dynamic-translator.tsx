'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { SOURCE_LOCALE } from '@/i18n/routing'
import { translateMany } from '@/lib/translation-api'
import { getCached, setCached } from '@/lib/translation-cache'

interface Props {
  children: ReactNode
  enabled: boolean
  targetLocale: string
  contentKey: string
}

const SKIP_TAGS = new Set([
  'PRE',
  'CODE',
  'SCRIPT',
  'STYLE',
  'FIGCAPTION',
  'NOSCRIPT',
  'KBD',
  'SAMP',
  'VAR',
])

const LOCALE_DISPLAY: Record<string, string> = {
  'pt-br': 'PT-BR',
  es: 'ES',
  en: 'EN',
}

/**
 * Only text inside [data-translate] is machine-translated: posts that exist in
 * English alone. Everything else is authored in both languages, and names such
 * as CoreSecurity or Locked Shields must never reach the translator.
 */
function collectTextNodes(root: Element): Text[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement
      if (!parent) return NodeFilter.FILTER_REJECT
      if (SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT
      if (!parent.closest('[data-translate]')) return NodeFilter.FILTER_REJECT
      if (parent.closest('pre, code, kbd, samp')) return NodeFilter.FILTER_REJECT
      const text = node.nodeValue?.trim() ?? ''
      if (text.length < 2) return NodeFilter.FILTER_REJECT
      return NodeFilter.FILTER_ACCEPT
    },
  })
  const nodes: Text[] = []
  let n: Node | null
  while ((n = walker.nextNode())) nodes.push(n as Text)
  return nodes
}

const replaceText = (node: Text, from: string, to: string) => {
  node.nodeValue = (node.nodeValue ?? '').replace(from, () => to)
}

/** Page address the reader last scrolled on by hand; tells a jump target from a reading position. */
let handScrolledAt: string | null = null

/**
 * Translated text is rarely as tall as the original, so swapping it moves
 * everything below. Put the reader back: on the #section they just asked for,
 * or on whatever they had under the header.
 */
function keepReadingPosition(write: () => void) {
  const target =
    window.location.hash && handScrolledAt !== window.location.href
      ? document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
      : null
  const anchor =
    target ??
    document
      .elementsFromPoint(window.innerWidth / 2, 96)
      .find((element) => element.closest('main') && element.tagName !== 'MAIN')
  const before = anchor?.getBoundingClientRect().top ?? 0
  write()
  if (target) target.scrollIntoView({ behavior: 'instant' })
  else if (anchor && window.scrollY > 0) {
    const shift = anchor.getBoundingClientRect().top - before
    if (shift !== 0) window.scrollBy({ top: shift, behavior: 'instant' })
  }
}

export function DynamicTranslator({ children, enabled, targetLocale, contentKey }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'idle' | 'running' | 'done' | 'error'>('idle')
  const [progress, setProgress] = useState<{ done: number; total: number }>({
    done: 0,
    total: 0,
  })
  const t = useTranslations('translator')
  const localeLabel = LOCALE_DISPLAY[targetLocale] ?? targetLocale.toUpperCase()

  useEffect(() => {
    if (!enabled) {
      setStatus('idle')
      return
    }
    const root = containerRef.current
    if (!root) return

    const onHandScroll = () => {
      handScrolledAt = window.location.href
    }
    const handEvents = ['wheel', 'touchmove', 'keydown'] as const
    handEvents.forEach((name) => window.addEventListener(name, onHandScroll, { passive: true }))

    const controller = new AbortController()
    let cancelled = false
    // Content that appears after the initial pass (e.g. a child gated
    // behind <Suspense> resolving post-mount, such as the blog list's
    // search/pagination UI) would otherwise never get scanned - a single
    // DOM walk on mount only sees what's already rendered at that instant.
    // A MutationObserver keeps catching newly-inserted text for the
    // lifetime of this component. `processed` prevents re-translating
    // nodes we already mutated in place (their nodeValue is now the
    // target language, not the source).
    const processed = new WeakSet<Text>()
    let queued = false

    async function translateNodes(nodes: Text[]) {
      const fresh = nodes.filter((n) => !processed.has(n))
      if (fresh.length === 0) return
      fresh.forEach((n) => processed.add(n))

      const originals = fresh.map((n) => (n.nodeValue ?? '').trim())

      // Phase 1: apply cached translations immediately, collect misses.
      const missNodes: Text[] = []
      const missOriginals: string[] = []
      const cached = await Promise.all(
        originals.map((text) => (text ? getCached(targetLocale, contentKey, text) : null)),
      )
      if (cancelled) return
      keepReadingPosition(() => {
        fresh.forEach((node, i) => {
          const hit = cached[i]
          if (hit) replaceText(node, originals[i], hit)
          else if (originals[i]) {
            missNodes.push(node)
            missOriginals.push(originals[i])
          }
        })
      })

      if (missOriginals.length === 0) return

      // Phase 2: translate the misses in batched, parallel requests.
      const translated = await translateMany(
        missOriginals,
        // 출발어는 콘텐츠 저작 언어(한글)이지 URL 기본 로케일이 아니다.
        SOURCE_LOCALE,
        targetLocale,
        {
          signal: controller.signal,
          onProgress: (done, total) => {
            if (!cancelled) setProgress({ done, total })
          },
        },
      )

      if (cancelled) return

      const changed = missOriginals.flatMap((original, i) => {
        const result = translated[i]
        return result && result !== original ? [{ node: missNodes[i], original, result }] : []
      })
      keepReadingPosition(() => {
        for (const { node, original, result } of changed) replaceText(node, original, result)
      })
      await Promise.all(
        changed.map(({ original, result }) =>
          setCached(targetLocale, contentKey, original, result),
        ),
      )
    }

    const initial = collectTextNodes(root)
    setStatus(initial.length > 0 ? 'running' : 'idle')
    setProgress({ done: 0, total: 0 })

    ;(async () => {
      try {
        await translateNodes(initial)
        if (!cancelled) setStatus('done')
      } catch {
        if (!cancelled) setStatus('error')
      }
    })()

    const observer = new MutationObserver(() => {
      if (cancelled || queued) return
      queued = true
      // Debounce: batch bursts of DOM mutations (e.g. React committing
      // several nodes at once) into one scan instead of one per mutation.
      setTimeout(() => {
        queued = false
        if (cancelled) return
        translateNodes(collectTextNodes(root)).catch(() => {
          if (!cancelled) setStatus('error')
        })
      }, 150)
    })
    observer.observe(root, { childList: true, subtree: true, characterData: true })

    return () => {
      cancelled = true
      controller.abort()
      observer.disconnect()
      handEvents.forEach((name) => window.removeEventListener(name, onHandScroll))
    }
  }, [enabled, targetLocale, contentKey])

  return (
    <>
      {enabled && status === 'running' && (
        <div
          className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-2 text-xs text-muted shadow-lg shadow-black/20"
          role="status"
          aria-live="polite"
        >
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-accent" />
          <span>
            {t('detected', { locale: localeLabel })}{' '}
            <span>
              {t('translating')}
              {progress.total > 0 && (
                <span className="ml-1 tabular-nums">
                  ({progress.done}/{progress.total})
                </span>
              )}
            </span>
          </span>
        </div>
      )}
      {enabled && status === 'error' && (
        <div
          className="fixed bottom-4 right-4 z-40 rounded-md border border-line bg-surface px-3 py-2 text-xs text-muted shadow-lg shadow-black/20"
          role="status"
        >
          {t('translationFailed')}
        </div>
      )}
      <div ref={containerRef} style={{ display: 'contents' }}>
        {children}
      </div>
    </>
  )
}
