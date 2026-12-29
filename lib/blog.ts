import fs from 'node:fs'
import path from 'node:path'
import { cache } from 'react'
import { load } from 'js-yaml'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeStringify from 'rehype-stringify'
import { getSingletonHighlighter } from 'shiki'
import sycophancyFigures from './sycophancy-figures.json'
import overRefusalFigures from './over-refusal-figures.json'
import refusalCalibrationFigures from './refusal-calibration-figures.json'
import safetyClassifierFigures from './safety-classifier-figures.json'
import agentFailureModeFigures from './agent-failure-mode-figures.json'
import koreanTitles from '../data/source/post-titles.ko.json'

const articleFigures = new Map<string, Record<'en' | 'ko', Record<string, string>>>([
  ['ai-agent-sycophancy', sycophancyFigures],
  ['ai-agent-over-refusal', overRefusalFigures],
  ['ai-agent-refusal-calibration', refusalCalibrationFigures],
  ['ai-agent-safety-classifier-false-positives', safetyClassifierFigures],
  ...Object.entries(agentFailureModeFigures),
])

// Without this a line that takes over 500 ms loses its colours, so a busy build machine changes the output.
const getHighlighter: typeof getSingletonHighlighter = async (options) => {
  const highlighter = await getSingletonHighlighter(options)
  return {
    ...highlighter,
    codeToHtml: (code, opts) => highlighter.codeToHtml(code, { ...opts, tokenizeTimeLimit: 0 }),
  }
}

const POSTS_DIR = path.join(process.cwd(), 'content/posts')
const KOREAN_POSTS_DIR = path.join(process.cwd(), 'content/posts-localized/ko')

export interface SeriesInfo {
  /** Stable grouping key shared by every post in the series. */
  id: string
  /** Display title of the series. */
  title: string
  /** 1-based position of this post within the series. */
  part: number
  /** Short label for this part in the nav; falls back to the post title. */
  label?: string
}

export interface SeriesPart {
  slug: string
  part: number
  label: string
  isCurrent: boolean
  /** The label is hand-written in the page locale, so the runtime translator must skip it. */
  localized?: true
}

export interface BlogPostMeta {
  slug: string
  title: string
  date: string
  excerpt: string
  tags: string[]
  /** Minutes. */
  readTime: number
  /** Pins the post to the top of the blog index with a "Start here" badge. */
  pinned?: boolean
  series?: SeriesInfo
  /** Title and excerpt are written in the page locale; the runtime translator must skip them. */
  translated?: true
  /** The whole post is written in the page locale, body included. */
  localized?: true
}

export interface PostHeading {
  id: string
  text: string
}

export interface BlogPost extends BlogPostMeta {
  contentHtml: string
  headings: PostHeading[]
}

interface PostFrontmatter {
  title: string
  date: string | Date
  excerpt: string
  tags: string[]
  pinned?: boolean
  seriesId?: string
  series?: string
  seriesPart?: number
  seriesLabel?: string
}

function parseSeries(frontmatter: PostFrontmatter, slug: string): SeriesInfo | undefined {
  const { seriesId, series, seriesPart } = frontmatter
  if (seriesId == null && series == null && seriesPart == null) return undefined
  if (seriesId == null || series == null || seriesPart == null) {
    console.warn(
      `[blog] "${slug}" has incomplete series frontmatter - ` +
        `seriesId, series, and seriesPart are all required. Ignoring series.`,
    )
    return undefined
  }
  return { id: seriesId, title: series, part: seriesPart, label: frontmatter.seriesLabel }
}
const frontmatterPattern = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/

function normalizeDate(date: string | Date): string {
  if (date instanceof Date) {
    return date.toISOString().split('T')[0]
  }
  return String(date)
}

function computeReadTime(markdown: string): number {
  const words = markdown.trim().split(/\s+/).length
  return Math.max(1, Math.ceil(words / 200))
}

function readPostFile(
  slug: string,
  directory = POSTS_DIR,
): { frontmatter: PostFrontmatter; body: string } | null {
  const fullPath = path.join(directory, `${slug}.md`)
  if (!fs.existsSync(fullPath)) return null
  const raw = fs.readFileSync(fullPath, 'utf8')
  const match = raw.match(frontmatterPattern)
  if (!match) {
    return { frontmatter: {} as PostFrontmatter, body: raw }
  }

  const data = load(match[1])
  const frontmatter =
    data && typeof data === 'object' ? (data as PostFrontmatter) : ({} as PostFrontmatter)

  return { frontmatter, body: raw.slice(match[0].length) }
}

export function getAllSlugs(): string[] {
  if (!fs.existsSync(POSTS_DIR)) return []
  return (
    fs
      .readdirSync(POSTS_DIR)
      // _index.md 는 섹션 인덱스(제목만 있고 본문·excerpt 없음)라 포스트가 아니다.
      .filter((f) => f.endsWith('.md') && f !== '_index.md')
      .map((f) => f.replace(/\.md$/, ''))
  )
}

/** Hand-written translation of a post for the locale, or null when only the original exists. */
const readLocalizedPost = (slug: string, locale: string) =>
  locale === 'ko' ? readPostFile(slug, KOREAN_POSTS_DIR) : null

/**
 * Korean title and excerpt of a post whose body exists in English only.
 * Posts with a Korean edition carry their own front matter instead.
 */
const koreanMeta = (slug: string, locale: string) =>
  locale === 'ko'
    ? (koreanTitles as Record<string, { title: string; excerpt: string } | undefined>)[slug]
    : undefined

// Newest first. Same-day series parts run latest part first; the slug settles
// the rest so page boundaries are identical in every locale and build.
const byNewest = (a: BlogPostMeta, b: BlogPostMeta) =>
  b.date.localeCompare(a.date) ||
  (b.series?.part ?? 0) - (a.series?.part ?? 0) ||
  a.slug.localeCompare(b.slug)

export const getAllPostsMeta = cache((locale: string = 'en'): BlogPostMeta[] => {
  return getAllSlugs()
    .map((slug): BlogPostMeta | null => {
      const localized = readLocalizedPost(slug, locale)
      const parsed = localized ?? readPostFile(slug)
      if (!parsed) return null
      const meta = localized ? undefined : koreanMeta(slug, locale)
      const { frontmatter, body } = parsed
      return {
        slug,
        title: frontmatter.title,
        date: normalizeDate(frontmatter.date),
        excerpt: frontmatter.excerpt,
        tags: frontmatter.tags ?? [],
        readTime: computeReadTime(body),
        pinned: frontmatter.pinned === true || undefined,
        series: parseSeries(frontmatter, slug),
        ...(localized ? { localized: true as const, translated: true as const } : {}),
        ...(meta ? { ...meta, translated: true as const } : {}),
      }
    })
    .filter((p): p is BlogPostMeta => p !== null)
    .sort(byNewest)
})

/**
 * All posts in a series, ordered by part. Returns [] when the series has
 * fewer than two posts (a lone post is not a series).
 */
export function getSeriesParts(
  seriesId: string,
  currentSlug?: string,
  locale?: string,
): SeriesPart[] {
  const parts = getAllPostsMeta(locale)
    .filter((p) => p.series?.id === seriesId)
    .sort((a, b) => a.series!.part - b.series!.part)
    .map((p) => ({
      slug: p.slug,
      part: p.series!.part,
      // A label from an English-only post would show up untranslated next to Korean ones.
      label: p.translated && !p.localized ? p.title : (p.series!.label ?? p.title),
      isCurrent: p.slug === currentSlug,
      ...(p.translated ? { localized: true as const } : {}),
    }))
  return parts.length > 1 ? parts : []
}

/**
 * Top-level (h2) headings extracted from the rendered HTML, used for the
 * table of contents. Ids come from rehype-slug, so anchors always match.
 */
function extractHeadings(contentHtml: string): PostHeading[] {
  const headings: PostHeading[] = []
  const pattern = /<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g
  let match: RegExpExecArray | null
  while ((match = pattern.exec(contentHtml)) !== null) {
    // &amp; must decode last: decoding it first would turn a literal
    // "&amp;lt;" in the source into "&lt;" and then into "<".
    const text = match[2]
      .replace(/<[^>]+>/g, '')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;|&#39;/g, "'")
      .replace(/&amp;/g, '&')
      .trim()
    if (text) headings.push({ id: match[1], text })
  }
  return headings
}

// cache() dedupes the markdown pipeline within a render pass - without it,
// generateMetadata and the page component each recompile every post at build.
export const getPostBySlug = cache(
  async (slug: string, locale: string = 'en'): Promise<BlogPost | null> => {
    const original = readPostFile(slug)
    if (!original) return null
    const localized = readLocalizedPost(slug, locale)
    const parsed = localized ?? original
    const { frontmatter, body } = parsed
    const meta = localized ? undefined : koreanMeta(slug, locale)

    const processed = await unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkRehype, { allowDangerousHtml: false })
      .use(rehypeSlug)
      .use(rehypeAutolinkHeadings, { behavior: 'append' })
      .use(rehypePrettyCode, {
        theme: 'github-dark-dimmed',
        keepBackground: true,
        getHighlighter,
      })
      .use(rehypeStringify)
      .process(body)

    let contentHtml = String(processed)
    const figureSet = articleFigures.get(slug)
    if (figureSet) {
      // Replace exact markers with checked-in, locale-specific figures after Markdown is sanitized.
      // Arbitrary HTML in posts stays disabled.
      const figures = locale === 'ko' ? figureSet.ko : figureSet.en
      for (const [marker, figure] of Object.entries(figures)) {
        if (contentHtml.split(marker).length !== 2) {
          throw new Error(`Expected exactly one research figure marker: ${marker}`)
        }
        contentHtml = contentHtml.replace(marker, () => figure)
      }
    }

    return {
      slug,
      title: frontmatter.title,
      date: normalizeDate(frontmatter.date),
      excerpt: frontmatter.excerpt,
      tags: frontmatter.tags ?? [],
      readTime: computeReadTime(body),
      series: parseSeries(frontmatter, slug),
      contentHtml,
      headings: extractHeadings(contentHtml),
      ...(localized ? { localized: true as const, translated: true as const } : {}),
      ...(meta ? { ...meta, translated: true as const } : {}),
    }
  },
)
