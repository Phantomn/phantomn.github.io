import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PAGE_SIZE, pageCount, pageSlice } from '../lib/paginate.ts'

const items = (n) => Array.from({ length: n }, (_, i) => i)

test('모든 쪽을 합치면 전체가 정확히 한 번씩 나온다', () => {
  for (const n of [1, PAGE_SIZE - 1, PAGE_SIZE, PAGE_SIZE + 1, 110]) {
    const all = items(n)
    const joined = Array.from({ length: pageCount(n) }, (_, i) => pageSlice(all, i + 1)).flat()
    assert.deepEqual(joined, all, `${n}건`)
  }
})

test('빈 목록도 한 쪽이다', () => {
  assert.equal(pageCount(0), 1)
  assert.deepEqual(pageSlice([], 1), [])
})
