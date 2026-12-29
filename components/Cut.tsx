import type { ReactNode } from 'react'

/** The thin part of a heavy heading. Pass `cut` to t.rich for messages that carry the tag. */
export const cut = (chunks: ReactNode) => <span className="cut">{chunks}</span>

/** Same treatment for titles that come from data: `part` is the word inside `text` to thin out. */
export function CutTitle({ text, part }: { text: string; part?: string }) {
  const at = part ? text.indexOf(part) : -1
  if (!part || at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      {cut(part)}
      {text.slice(at + part.length)}
    </>
  )
}
