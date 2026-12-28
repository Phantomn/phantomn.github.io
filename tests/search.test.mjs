import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MAX_RESULTS, searchEntries } from '../lib/search.ts'

const entry = (slug, title, extra = {}) => ({
  slug,
  title,
  description: '',
  tags: [],
  type: 'blog',
  ...extra,
})

const entries = [
  entry('btrfs-uaf', 'Linux kernel btrfs use-after-free', { tags: ['kernel'] }),
  entry('f2fs-oob', 'Linux kernel f2fs out-of-bounds'),
  entry('sycophancy', 'When Coding Agents Edit Anyway', {
    ko: { title: '코딩 에이전트는 왜 수정할까?', description: '아첨을 줄이는 방법' },
  }),
]
const slugs = (q) => searchEntries(entries, q).map((e) => e.slug)

test('여러 낱말은 순서와 상관없이 모두 들어간 글만 찾는다', () => {
  assert.deepEqual(slugs('btrfs linux'), ['btrfs-uaf'])
  assert.deepEqual(slugs('btrfs f2fs'), [])
})

test('태그가 정확히 맞는 글이 먼저 나온다', () => {
  assert.deepEqual(slugs('kernel'), ['btrfs-uaf', 'f2fs-oob'])
})

test('직접 쓴 한국어 제목과 요약으로도 찾는다', () => {
  assert.deepEqual(slugs('에이전트'), ['sycophancy'])
  assert.deepEqual(slugs('아첨'), ['sycophancy'])
})

test('한 글자는 찾지 않고 결과 수는 제한한다', () => {
  assert.deepEqual(slugs('k'), [])
  const many = Array.from({ length: 30 }, (_, i) => entry(`p${i}`, 'same title'))
  assert.equal(searchEntries(many, 'same').length, MAX_RESULTS)
})
