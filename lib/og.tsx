import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import { ART, REST, type Frame, type SceneId } from '@/lib/scene/art'
import { drawDevice } from '@/lib/scene/device'
import { SvgPen } from '@/lib/scene/svg'

export const OG_SIZE = { width: 1200, height: 630 }

const INK = '#ffffff'
const PAPER = '#000000'
// Subsets of Noto Sans KR (OFL): Latin plus the 2,350 syllables of KS X 1001.
const font = (file: string) => readFile(path.join(process.cwd(), 'assets/og', file))

function picture(scene: SceneId | 'device', w: number, h: number) {
  const pen = new SvgPen(w, h, INK)
  const frame: Frame = {
    w,
    h,
    t: 6,
    k: scene === 'device' ? 0.75 : REST[scene],
    px: 0,
    py: 0,
    ink: INK,
    bg: PAPER,
    font: '',
    words: [],
  }
  if (scene === 'device') drawDevice(pen, frame)
  else ART[scene](pen, frame)
  return `data:image/svg+xml;base64,${Buffer.from(pen.toString()).toString('base64')}`
}

/** One layout for every share image: the title large, a picture when the page has one. */
export async function ogImage({
  title,
  thin,
  note,
  scene,
}: {
  title: string
  /** First words of the title, drawn thin. */
  thin?: string
  note: string
  scene?: SceneId | 'device'
}) {
  const [bold, light] = await Promise.all([
    font('NotoSansKR-ExtraBold.ttf'),
    font('NotoSansKR-ExtraLight.ttf'),
  ])
  const art = scene && { w: 600, h: 520 }
  const units = [...title].reduce((sum, c) => sum + (/[가-힣]/.test(c) ? 1 : 0.56), 0)
  const fontSize = Math.max(
    44,
    Math.min(art ? 92 : 104, Math.sqrt((art ? 190000 : 420000) / units)),
  )
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        backgroundColor: PAPER,
        color: INK,
        fontFamily: 'Noto',
        padding: 64,
      }}
    >
      {art && (
        // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
        <img
          src={picture(scene, art.w, art.h)}
          width={art.w}
          height={art.h}
          style={{ position: 'absolute', right: 20, top: 30 }}
        />
      )}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: art ? 540 : '100%',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            fontSize,
            fontWeight: 800,
            lineHeight: 1.18,
            letterSpacing: '-0.03em',
            wordBreak: 'keep-all',
          }}
        >
          {thin && <span style={{ fontWeight: 200, marginRight: fontSize * 0.26 }}>{thin}</span>}
          {title}
        </div>
        <div style={{ display: 'flex', fontSize: 26 }}>{note}</div>
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Noto', data: bold, weight: 800 },
        { name: 'Noto', data: light, weight: 200 },
      ],
    },
  )
}
