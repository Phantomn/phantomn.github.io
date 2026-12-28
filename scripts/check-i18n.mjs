#!/usr/bin/env node
// 한국어가 영어 원본과 어긋나지 않는지 본다. 화면 문구(messages)와 사실 기록(data/source 의 .ko, cves 의 ko)이 대상이다.
//  1) 키 누락/초과, 빈 문자열, 치환 자리표시자({name})와 리치 태그(<link>) 불일치
//  2) 옮기지 않은 문구: 한글이 없는 값. 이름처럼 그대로 두는 것은 KEEP_LATIN 에 적는다
//  3) 숫자 불일치: 순위, 건수, CVE/CWE 번호, 점수, 기간이 양쪽에서 같아야 한다
// 뜻이 맞는지는 볼 수 없다. 영어 문장을 고치면 한국어도 함께 고친다.
// 위반이 있으면 종료 코드 1. 실행: pnpm check:i18n
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const load = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'))

const KEEP_LATIN = new Set([
  'hero.eyebrow',
  'hero.statCves',
  'recruiterBrief.statCves',
  'ledger.cvss',
  'blog.searchType.cve',
])

function flat(o, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(o)) {
    if (v && typeof v === 'object') flat(v, `${prefix}${k}.`, out)
    else out[`${prefix}${k}`] = v
  }
  return out
}
const unique = (list) => [...new Set(list)].sort().join(',')
const tokens = (s) =>
  unique([...String(s).matchAll(/\{(\w+)|<(\w+)>/g)].map((m) => m[1] ?? `<${m[2]}>`))
const numbers = (s) => unique(String(s).match(/\d+(?:\.\d+)*/g) ?? [])
const hasHangul = (s) => /[가-힣]/.test(s)

const problems = []

/** 두 언어의 같은 자리를 짝지어 본다. `subset` 이면 한국어 쪽에 없는 키를 봐준다(생성기가 안 쓰는 라벨). */
function compare(name, en, ko, { subset = false, untranslated }) {
  const base = flat(en)
  const cur = flat(ko)
  for (const [k, value] of Object.entries(base)) {
    if (!(k in cur)) {
      if (!subset) problems.push(`${name}: 누락 ${k}`)
    }
    // en 도 비어 있으면 의도적으로 빈 값(예: hero.summary)이므로 통과.
    else if (cur[k] === '' && value !== '') problems.push(`${name}: 빈 문자열 ${k}`)
    else if (tokens(cur[k]) !== tokens(value))
      problems.push(
        `${name}: 자리표시자 불일치 ${k} (en=[${tokens(value)}] ko=[${tokens(cur[k])}])`,
      )
    else if (numbers(cur[k]) !== numbers(value))
      problems.push(`${name}: 숫자 불일치 ${k} (en=[${numbers(value)}] ko=[${numbers(cur[k])}])`)
    else if (typeof value === 'string' && untranslated(k, cur[k], value))
      problems.push(`${name}: 옮기지 않은 문구 ${k} "${cur[k]}"`)
  }
  for (const k of Object.keys(cur)) if (!(k in base)) problems.push(`${name}: en에 없는 키 ${k}`)
  return Object.keys(cur).length
}

const messageCount = compare('messages', load('messages/en.json'), load('messages/ko.json'), {
  untranslated: (k, value) => value !== '' && !hasHangul(value) && !KEEP_LATIN.has(k),
})

// 사실 기록에는 회사, 도구, 제품 이름처럼 영어 그대로인 값이 많다. 문장만 잡는다.
const facts = { untranslated: (_, ko, en) => ko === en && en.split(/\s+/).length >= 5 }
let factCount = 0
factCount += compare(
  'project-text',
  load('data/source/project-text.json'),
  load('data/source/project-text.ko.json'),
  facts,
)
factCount += compare(
  'labels',
  load('data/source/labels.json'),
  load('data/source/labels.ko.json'),
  {
    ...facts,
    subset: true,
  },
)
const cves = load('data/source/cves.json')
const pickCves = (pick) => Object.fromEntries(cves.map((c) => [c.id, pick(c)]))
const text = ({ title, attribution }) => ({ title, ...(attribution ? { attribution } : {}) })
factCount += compare(
  'cves',
  pickCves(text),
  pickCves((c) => text(c.ko ?? {})),
  { untranslated: (k, ko) => k.endsWith('.title') && !hasHangul(ko) },
)
// 생성된 두 산출물의 구조가 같아야 화면이 언어를 가리지 않고 같은 것을 그린다.
compare('portfolio', load('data/portfolio.json'), load('data/portfolio.ko.json'), facts)

if (problems.length) {
  console.error(`check-i18n: ${problems.length}건\n${problems.join('\n')}`)
  process.exit(1)
}
console.log(`check-i18n: OK (화면 문구 ${messageCount}개, 사실 기록 ${factCount}개)`)
