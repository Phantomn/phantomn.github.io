'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Loader2, Search as SearchIcon, X } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { MAX_RESULTS, searchEntries, type SearchEntry } from '@/lib/search'

const TYPE_LABEL: Record<SearchEntry['type'], string> = {
  blog: 'Blog',
  cve: 'CVE',
  writeup: 'Writeup',
}

const OpenSearch = createContext<() => void>(() => {})

/** Icon button for the header. Any number may exist; they all open the one dialog. */
export function SearchButton({ className = 'h-10 w-10' }: { className?: string }) {
  const t = useTranslations('blog')
  const open = useContext(OpenSearch)
  return (
    <button
      type="button"
      onClick={open}
      aria-label={t('searchLabel')}
      aria-haspopup="dialog"
      className={`focus-ring inline-flex items-center justify-center rounded-md text-muted transition-colors hover:text-fg ${className}`}
    >
      <SearchIcon size={18} aria-hidden="true" />
    </button>
  )
}

/** Field-shaped trigger for listing pages. */
export function SearchField() {
  const t = useTranslations('blog')
  const open = useContext(OpenSearch)
  return (
    <button
      type="button"
      onClick={open}
      aria-haspopup="dialog"
      data-notranslate
      className="focus-ring flex min-h-11 w-full max-w-xl items-center gap-3 rounded-md border border-line bg-surface/50 px-4 text-left text-base text-muted transition-colors hover:border-line-strong hover:text-fg"
    >
      <SearchIcon size={18} aria-hidden="true" className="flex-shrink-0 text-faint" />
      <span className="flex-1">{t('searchPlaceholder')}</span>
      <kbd className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-xs text-faint sm:inline">
        Ctrl K
      </kbd>
    </button>
  )
}

export function SearchProvider({ children }: { children: ReactNode }) {
  const t = useTranslations('blog')
  const locale = useLocale()
  const listId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [entries, setEntries] = useState<SearchEntry[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const res = await fetch('/search-index.json')
      if (!res.ok) throw new Error(String(res.status))
      setEntries(await res.json())
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [])

  const open = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    // showModal() traps focus, closes on Escape and returns focus to the opener.
    dialog.showModal()
    inputRef.current?.select()
    if (status === 'idle' || status === 'error') void load()
  }, [load, status])

  const close = () => dialogRef.current?.close()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        open()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  const results = useMemo(() => searchEntries(entries, query), [entries, query])
  const typed = query.trim().length >= 2
  const optionId = (index: number) => `${listId}-${index}`

  useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, listId])

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    // Enter and arrows also drive the Korean IME; leave them alone mid-composition.
    if (event.nativeEvent.isComposing || results.length === 0) return
    if (event.key === 'ArrowDown') setActive((i) => (i + 1) % results.length)
    else if (event.key === 'ArrowUp') setActive((i) => (i - 1 + results.length) % results.length)
    else if (event.key === 'Enter') document.getElementById(optionId(active))?.click()
    else return
    event.preventDefault()
  }

  return (
    <OpenSearch.Provider value={open}>
      {children}
      <dialog
        ref={dialogRef}
        aria-label={t('searchLabel')}
        onClick={(event) => {
          if (event.target === event.currentTarget) close()
        }}
        className="mx-auto mb-auto mt-[12vh] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-xl border border-line bg-surface p-0 text-fg shadow-2xl shadow-black/30 backdrop:bg-black/60"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <SearchIcon size={18} aria-hidden="true" className="flex-shrink-0 text-faint" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={results.length > 0 ? optionId(active) : undefined}
            aria-label={t('searchLabel')}
            placeholder={t('searchPlaceholder')}
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActive(0)
            }}
            onKeyDown={onInputKeyDown}
            className="min-h-14 w-full border-0 bg-transparent p-0 text-base text-fg placeholder:text-faint focus:outline-none focus:ring-0"
          />
          <button
            type="button"
            onClick={close}
            aria-label={t('searchClose')}
            className="focus-ring inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:text-fg"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div role="status" data-notranslate className="px-4 text-sm text-muted">
          {status === 'loading' && (
            <p className="flex items-center gap-2 py-4">
              <Loader2 size={14} aria-hidden="true" className="animate-spin" />
              {t('searchLoading')}
            </p>
          )}
          {status === 'error' && (
            <p className="flex flex-wrap items-center gap-x-3 py-4">
              {t('searchFailed')}
              <button type="button" onClick={() => void load()} className="link-accent min-h-8">
                {t('searchRetry')}
              </button>
            </p>
          )}
          {status === 'ready' && !typed && <p className="py-4">{t('searchPrompt')}</p>}
          {status === 'ready' && typed && results.length === 0 && (
            <p className="py-4">{t('noResults')}</p>
          )}
          {status === 'ready' && results.length > 0 && (
            <p className="sr-only">{t('searchCount', { count: results.length })}</p>
          )}
        </div>

        <div
          id={listId}
          role="listbox"
          aria-label={t('searchLabel')}
          className={`max-h-[56vh] overflow-y-auto overscroll-contain ${results.length > 0 ? 'p-2' : ''}`}
        >
          {results.map((entry, index) => {
            const localized = locale === 'ko' ? entry.ko : undefined
            return (
              <Link
                key={entry.slug}
                id={optionId(index)}
                role="option"
                aria-selected={index === active}
                tabIndex={-1}
                href={`/blog/${entry.slug}`}
                onClick={close}
                onMouseMove={() => setActive(index)}
                className={`flex items-baseline gap-3 rounded-md px-3 py-3 ${
                  index === active ? 'bg-accent/10 text-fg' : 'text-muted'
                }`}
              >
                <span className="w-16 flex-shrink-0 font-mono text-xs uppercase text-muted">
                  {TYPE_LABEL[entry.type]}
                </span>
                <span
                  data-notranslate={localized ? true : undefined}
                  className="text-sm font-medium"
                >
                  {localized?.title ?? entry.title}
                </span>
              </Link>
            )
          })}
        </div>

        {results.length > 0 && (
          <p
            data-notranslate
            className="hidden gap-4 border-t border-line px-4 py-2 font-mono text-xs text-faint sm:flex"
          >
            <span>↑↓ {t('searchKeyMove')}</span>
            <span>Enter {t('searchKeyOpen')}</span>
            <span>Esc {t('searchKeyClose')}</span>
            {results.length === MAX_RESULTS && (
              <span className="ml-auto">{t('searchTop', { count: MAX_RESULTS })}</span>
            )}
          </p>
        )}
      </dialog>
    </OpenSearch.Provider>
  )
}
