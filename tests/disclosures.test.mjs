import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { allCveDisclosures, disclosureGroups, recentDisclosures } from '../lib/disclosures.ts'

const source = JSON.parse(
  readFileSync(new URL('../data/source/cves.json', import.meta.url), 'utf8'),
)

test('원본의 모든 발견이 한 번씩 들어간다', () => {
  assert.deepEqual(allCveDisclosures.map((d) => d.id).sort(), source.map((c) => c.id).sort())
  assert.equal(recentDisclosures.length, allCveDisclosures.length)
})

test('팀 성과 표시와 날짜가 항목마다 원본과 같다', () => {
  const byId = new Map(source.map((c) => [c.id, c]))
  for (const d of allCveDisclosures) {
    assert.equal(d.attribution, byId.get(d.id).attribution, d.id)
    assert.equal(d.date, byId.get(d.id).published ?? String(byId.get(d.id).year), d.id)
  }
  assert.ok(disclosureGroups.some((g) => g.attribution))
})

test('최근 목록은 날짜 내림차순이다', () => {
  const dates = recentDisclosures.map((d) => d.date)
  assert.deepEqual(dates, [...dates].sort().reverse())
})
