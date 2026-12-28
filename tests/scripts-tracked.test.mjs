import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const root = new URL('..', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')

// scripts/ 는 .gitignore 의 허용 목록에 적은 파일만 추적한다. 목록에 빠진 스크립트는 내 컴퓨터에서만
// 돌고 배포에서 멈춘다(2026-12-28 build-404.mjs).
test('명령과 자동 검사가 부르는 스크립트는 모두 git 에 있다', () => {
  const callers = ['package.json', '.github/workflows/ci.yml', '.github/workflows/deploy.yml']
  const called = new Set(
    callers.flatMap((path) => read(path).match(/scripts\/[\w./-]+\.mjs/g) ?? []),
  )
  const tracked = new Set(
    execFileSync('git', ['ls-files', 'scripts'], { cwd: root, encoding: 'utf8' }).split('\n'),
  )
  assert.ok(called.size > 0)
  assert.deepEqual(
    [...called].filter((path) => !tracked.has(path)),
    [],
  )
})
