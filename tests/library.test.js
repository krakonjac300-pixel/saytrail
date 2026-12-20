import test from 'node:test'
import assert from 'node:assert/strict'
import { courses } from '../public/courses.js'
import { scenes } from '../public/scenes.js'
import { normalize, analyze } from '../public/core.js'
import { topicCheck, sourceNote } from '../public/topics.js'
import { pronunciation } from '../public/speech.js'
import { compareVoice } from '../public/recorder.js'
import { readFileSync } from 'node:fs'

test('All 72 libraries have contiguous chapters and four distinct cards per lesson', () => {
  let total = 0
  for (const c of Object.values(courses)) {
    const labels = new Set()
    let next = c.coreLength
    assert.ok(c.sections.length)
    for (const { start, name, total } of c.sections) {
      assert.ok(!labels.has(name), name)
      labels.add(name)
      assert.equal(start, next)
      assert.ok(Number.isInteger(total) && total > 0)
      next += total
    }
    assert.equal(next, c.units.length)
    total += next
    for (const [id] of scenes(c)) assert.ok(id < c.coreLength * 4)
    for (let n = c.coreLength; n < next; n++) {
      const rows = c.items.slice(n * 4, n * 4 + 4)
      for (const key of ['word', 'hint']) {
        const values = rows.map((x) => normalize(x[key], c.id))
        assert.ok(values.every(Boolean))
        assert.equal(new Set(values).size, 4, c.id + ' ' + n)
      }
      for (const row of rows) {
        assert.ok(sourceNote(row))
        assert.equal(c.items[row.i], row)
        assert.doesNotMatch(row.word + row.hint, /[<>\u0000-\u001f]/)
      }
    }
  }
  assert.equal(total, 26321)
})
test('Completed supplemental lessons count towards progress without bypassing a Slovenian checkpoint', () => {
  const sl = courses.sl
  const n = sl.coreLength
  const lesson = (unit) => ({
    unit,
    lang: 'sl',
    date: '2026-12-10',
    answers: [0, 1, 2, 3].map((offset) => ({ i: unit * 4 + offset, ok: offset !== 3 })),
  })
  const stats = analyze(sl, [lesson(n), lesson(n + 1), lesson(n + 2)], '2026-12-10')
  assert.equal(stats.path.passed, 0)
  assert.equal(stats.next, 0)
  const check = topicCheck(sl, 0, stats, (x) => x)
  assert.equal(check.length, 8)
  assert.deepEqual(check.slice(0, 3), [563, 567, 571])
  assert.equal(topicCheck(sl, 1, stats, (x) => x).length, 0)
})
test('Speech completion belongs to the current utterance, including Android stop and late callbacks', () => {
  const calls = [],
    results = []
  const device = {
    voices: () => JSON.stringify([{ lang: 'sl-SI', name: 'Test', localService: true }]),
    stopAudio() {},
    speakVoice(...v) {
      calls.push(v)
      return true
    },
  }
  const api = pronunciation(device, {}, assert.fail)
  api.refresh()
  for (const item of courses.sl.items.slice(560, 564)) {
    api.play(courses.sl, item.word, false, (ok) => results.push(ok))
    assert.equal(calls.at(-1)[4], item.word)
    if (calls.length === 1) api.stop()
    api.ended(calls.at(-1)[6])
    api.ended(calls.at(-1)[6])
  }
  assert.deepEqual(results, [false, true, true, true])
})
test('Closing during permission request discards the stream without recording', async () => {
  let allow,
    stopped = 0
  const button = {},
    player = { pause() {}, removeAttribute() {} }
  const root = { querySelector: (q) => (q === '[data-record]' ? button : q === 'audio' ? player : {}) }
  const host = {
    clearTimeout,
    MediaRecorder: class {},
    navigator: {
      mediaDevices: {
        getUserMedia: () =>
          new Promise((resolve) => {
            allow = resolve
          }),
      },
    },
  }
  const clip = compareVoice(root, () => {}, host)
  const record = button.onclick()
  clip.close()
  allow({
    getTracks: () => [
      {
        stop() {
          stopped++
        },
      },
    ],
  })
  await record
  assert.equal(stopped, 1)
  assert.equal(player.hidden, true)
})
test('Published offline modules match the source', () => {
  for (const file of [
    'courses',
    'topics',
    'library',
    'speech',
    'app',
    'recorder',
    'placement',
    'assessment',
    'german',
    'guide',
    'core',
    'path',
    'phone',
    'backup',
  ]) {
    assert.ok(readFileSync('docs/' + file + '.js').equals(readFileSync('public/' + file + '.js')), file)
    assert.ok(readFileSync('docs/sw.js', 'utf8').includes('"' + file + '.js"'))
  }
})
