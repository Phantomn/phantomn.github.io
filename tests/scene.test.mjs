import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { ART, NEST_CRASH, NEST_MAX, readout, REST } from '../lib/scene/art.ts'
import { drawDevice } from '../lib/scene/device.ts'
import { drawBetween, pairStrokes, Recorder, resample } from '../lib/scene/pen.ts'
import { SvgPen } from '../lib/scene/svg.ts'

const frame = (w, h, k) => ({
  w,
  h,
  k,
  t: 5.3,
  px: 0.2,
  py: -0.4,
  ink: '#fff',
  bg: '#000',
  font: 'sans',
  words: ['a', 'b', 'c', 'd'],
})
const record = (draw, w = 800, h = 700, k = 0.5) => {
  const pen = new Recorder(10, 20)
  draw(pen, frame(w, h, k))
  return pen.strokes
}
const finite = (strokes) => strokes.every((s) => s.points.every(Number.isFinite))

test('대표 일마다 그림이 하나씩 있다', () => {
  const projects = JSON.parse(
    readFileSync(new URL('../data/source/projects.json', import.meta.url), 'utf8'),
  )
  const featured = projects.filter((p) => p.featured).map((p) => p.id)
  assert.deepEqual([...featured].sort(), Object.keys(ART).sort())
  assert.deepEqual(Object.keys(REST).sort(), Object.keys(ART).sort())
})

test('그림은 폰과 넓은 화면, 조작값 양 끝에서 모두 그려진다', () => {
  for (const draw of [...Object.values(ART), drawDevice])
    for (const [w, h] of [
      [336, 320],
      [1050, 1000],
    ])
      for (const k of [0, 0.5, 1]) {
        const strokes = record(draw, w, h, k)
        assert.ok(strokes.length > 5, 'too few strokes')
        assert.ok(finite(strokes), 'NaN in a stroke')
        assert.doesNotMatch(
          (() => {
            const pen = new SvgPen(w, h, '#fff')
            draw(pen, frame(w, h, k))
            return pen.toString()
          })(),
          /NaN|undefined/,
        )
      }
})

test('기록기는 변환을 적용하고 save 와 restore 로 되돌린다', () => {
  const pen = new Recorder(100, 0)
  pen.save()
  pen.translate(10, 0)
  pen.rotate(Math.PI / 2)
  pen.scale(2, 2)
  pen.beginPath()
  pen.moveTo(0, 0)
  pen.lineTo(10, 0)
  pen.stroke()
  pen.restore()
  pen.beginPath()
  pen.moveTo(0, 0)
  pen.lineTo(10, 0)
  pen.stroke()
  const [turned, plain] = pen.strokes.map(({ points }) => [
    ...points.slice(0, 2),
    ...points.slice(-2),
  ])
  assert.deepEqual(
    turned.map((v) => Math.round(v) + 0),
    [110, 0, 110, 20],
  )
  assert.deepEqual(plain, [100, 0, 110, 0])
})

test('선은 길이를 따라 고르게 다시 나뉜다', () => {
  const points = resample([0, 0, 1, 0, 28, 0])
  assert.deepEqual([...points.slice(0, 6)], [0, 0, 1, 0, 2, 0])
  assert.equal(points.at(-2), 28)
})

test('두 그림을 이으면 처음은 앞 그림, 끝은 뒤 그림이다', () => {
  const from = record(ART['iot-cctv-forensics'])
  const to = record(ART.hacksium)
  const pairs = pairStrokes(from, to)
  assert.ok(pairs.length <= 260 && pairs.length > 0)
  for (const [k, side] of [
    [0, 0],
    [1, 1],
  ]) {
    const pen = new Recorder()
    drawBetween(pen, pairs, k)
    const drawn = pen.strokes
    assert.ok(drawn.length > 0)
    const first = pairs[0][side].points
    assert.ok(Math.abs(drawn[0].points[0] - first[0]) < 0.01)
  }
  assert.deepEqual(pairStrokes([], to), [])
})

test('llama.cpp 그림은 기록된 깊이에서 쓰러진다', () => {
  assert.equal(readout('llama-cpp-cve', (NEST_CRASH - 100) / NEST_MAX).state, 'low')
  assert.deepEqual(readout('llama-cpp-cve', NEST_CRASH / NEST_MAX), { state: 'high', value: 7000 })
})
