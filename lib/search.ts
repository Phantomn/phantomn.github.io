/** Client-side search over out/search-index.json. Pure, so tests can load it directly. */

export interface SearchEntry {
  slug: string
  title: string
  description: string
  tags: string[]
  type: 'blog' | 'cve' | 'writeup'
  /** Hand-written Korean title and excerpt, when the post has a Korean edition. */
  ko?: { title: string; description: string }
}

/** Longer lists stop being read, so show the best few. */
export const MAX_RESULTS = 8

function scoreToken(entry: SearchEntry, token: string): number {
  const tags = entry.tags.map((t) => t.toLowerCase())
  const has = (text?: string) => Boolean(text?.toLowerCase().includes(token))
  let score = 0
  if (tags.includes(token)) score += 10
  else if (tags.some((t) => t.includes(token))) score += 3
  if (has(entry.title) || has(entry.ko?.title)) score += 5
  if (has(entry.slug)) score += 2
  if (has(entry.description) || has(entry.ko?.description)) score += 1
  return score
}

/** Every word has to match somewhere; the best total comes first. */
export function searchEntries(entries: SearchEntry[], query: string): SearchEntry[] {
  const trimmed = query.trim().toLowerCase()
  if (trimmed.length < 2) return []
  const tokens = trimmed.split(/\s+/)
  return entries
    .map((entry) => {
      const scores = tokens.map((token) => scoreToken(entry, token))
      return { entry, score: scores.includes(0) ? 0 : scores.reduce((a, b) => a + b, 0) }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS)
    .map((r) => r.entry)
}
