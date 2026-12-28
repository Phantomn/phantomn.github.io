import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  COLLECTIONS,
  collectionFor,
  collectionFromSlug,
  collectionSlug,
  normalizeTag,
} from '../lib/collections.ts'

test('태그 표기가 달라도 같은 분류로 간다', () => {
  assert.equal(normalizeTag(' AI Agents '), 'ai-agents')
  assert.equal(collectionFor(['AI Agents', 'Agent Harness']), 'AI & LLM security')
  assert.equal(collectionFor(['ai-agents']), 'AI & LLM security')
  assert.equal(collectionFor(['IEC 62443']), 'OT/ICS & regulated systems')
})

test('규칙에 없는 태그만 Archive 로 간다', () => {
  assert.equal(collectionFor(['suninatas']), 'Archive')
  assert.equal(collectionFor([]), 'Archive')
})

test('분류 주소는 겹치지 않고 되돌릴 수 있다', () => {
  const slugs = COLLECTIONS.map(collectionSlug)
  assert.equal(new Set(slugs).size, COLLECTIONS.length)
  for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/)
  for (const c of COLLECTIONS) assert.equal(collectionFromSlug(collectionSlug(c)), c)
  assert.equal(collectionFromSlug('no-such-collection'), undefined)
})
