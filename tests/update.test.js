import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { courses } from '../public/courses.js'
import { day, shift, analyze } from '../public/core.js'
import { recommendation, cardIds } from '../public/path.js'
import { guideBlocks, guideQuestions, coaching, weekReport } from '../public/guide.js'
import { scenario, detailQuiz, visitPlan, replyType } from '../public/conversation.js'
import { clipFor, clips } from '../public/speech.js'
import { listener, compareWords } from '../public/speaking.js'
import { mergeBackup, readBackup, backupData, validSession } from '../public/backup.js'
import { createApp } from '../server.js'
const today = day()
const first = (list) => [...list]
const base = (lang, unit = null) => ({ id: crypto.randomUUID(), date: today, ts: Date.now(), unit, lang })
const answers = (ids, n = 8) => ids.map((i, j) => ({ i, ok: j < n, typed: true }))
const lesson = (unit) => ({ ...base('es', unit), answers: answers(cardIds(unit)) })
test('Stage paths cover every lesson once and checks sample every lesson and recent material', () => {
  let count = 0
  for (const c of Object.values(courses)) {
    const blocks = guideBlocks(c)
    const start = c.weeks ? c.coreLength : 0
    assert.deepEqual(
      blocks.flat().sort((a, b) => a - b),
      c.units.map((_, i) => i).slice(start),
    )
    assert.ok(coaching(c, 0))
    for (const [index, units] of blocks.entries()) {
      count++
      assert.ok(units.length >= 2 && units.length <= 6)
      const ids = guideQuestions({ blocks, units, index, attempts: [] }, { cards: {} }, first)
      assert.equal(new Set(ids).size, 8)
      if (index) assert.ok(ids.some((i) => !units.includes(Math.floor(i / 4))))
      assert.ok(validSession({ ...base(c.id), guide: index, answers: answers(ids) }), c.id)
    }
  }
  assert.equal(count, 4676)
})
test('Rotated next lesson and seven independent answers required for advancement', () => {
  const c = courses.es
  const history = guideBlocks(c)[0].map(lesson)
  let stats = analyze(c, history, today)
  assert.equal(stats.next, -1)
  assert.equal(recommendation(stats, today).action, 'guideCheck')
  const ids = guideQuestions(stats.plan, stats, first)
  const result = (n) => ({ ...base('es'), guide: 0, answers: answers(ids, n) })
  history.push(result(6))
  stats = analyze(c, history, today)
  assert.equal(stats.plan.index, 0)
  assert.equal(stats.plan.misses.length, 2)
  assert.equal(recommendation(stats, today).action, 'review')
  history.push(result(7))
  stats = analyze(c, history, today)
  assert.equal(stats.plan.index, 1)
  assert.equal(stats.next, 5)
  assert.equal(weekReport(history, today, shift).checks, 2)
  const next = guideBlocks(c)[3]
  assert.ok(next.some((n, i) => i && n !== next[i - 1] + 1))
})
test('Conversations accept model replies, vary the task and schedule one delayed check', () => {
  for (const c of Object.values(courses)) {
    assert.notDeepEqual(scenario(c, 0), scenario(c, 1))
    for (const v of [0, 1]) {
      const turns = scenario(c, v)
      assert.equal(turns.length, 3)
      for (const turn of turns) {
        assert.equal(replyType(c, turn, turn.model), 'match')
        assert.equal(replyType(c, turn, ''), 'unknown')
        if (turn.other) assert.equal(replyType(c, turn, turn.other), 'alternative')
      }
    }
    const quiz = detailQuiz(c, first)
    assert.ok(quiz.choices.includes(quiz.answer))
    assert.equal(new Set(quiz.choices).size, 4)
    assert.ok(quiz.lines.every(Boolean))
  }
  const history = [{ date: today, conversation: { delayed: false } }]
  assert.equal(visitPlan(history, shift(today, 6)).due, false)
  assert.equal(visitPlan(history, shift(today, 7)).due, true)
  history.push({ date: shift(today, 7), conversation: { delayed: true } })
  assert.equal(visitPlan(history, shift(today, 15)).due, false)
})
test('Every recording points to the exact lesson text and carries its own credit', () => {
  let count = 0,
    languages = 0
  for (const c of Object.values(courses)) {
    if (clips(c).length) languages++
    for (const clip of clips(c)) {
      count++
      assert.equal(clipFor(c, c.items[clip.i].word), clip)
      assert.ok(clip.speaker && clip.license && clip.url.startsWith('https://'))
      const bytes = Buffer.from(clip.data, 'base64')
      assert.ok(bytes.length > 1000)
      if (clip.format === 'wav') assert.equal(bytes.subarray(0, 4).toString(), 'RIFF')
      else assert.ok(bytes[0] === 255 || bytes.subarray(0, 3).toString() === 'ID3')
    }
  }
  assert.equal(count, 122)
  assert.equal(languages, 11)
  assert.equal(clips(courses.sl).length, 22)
  assert.equal(clipFor(courses.sl, '__proto__'), null)
})
test('Speech checks compare ordered words, count extras and accept Japanese readings', () => {
  assert.deepEqual(compareWords(courses.sl, 'Vodo, prosim.', 'vodo'), { percent: 50, missing: ['prosim'] })
  assert.equal(compareWords(courses.sl, 'voda', 'voda voda').percent, 50)
  assert.equal(compareWords(courses.sl, 'a b', 'b a').percent, 50)
  assert.equal(compareWords(courses.ja, '今日', 'きょう').percent, 100)
})
test('Speech checks ignore stale callbacks and never start remote-only recognition', () => {
  const replies = []
  let id
  const host = { setTimeout, clearTimeout }
  const api = listener(
    {
      canRecognize: () => true,
      recognize: (_, n) => {
        id = n
      },
      cancelRecognitionRequest() {},
    },
    host,
  )
  api.listen(courses.sl, (x) => replies.push(x))
  const stale = id
  api.listen(courses.sl, (x) => replies.push(x))
  host.heard(stale, 'ignore')
  host.heard(id, 'voda')
  assert.deepEqual(replies, ['', 'voda'])
  let started = false
  host.SpeechRecognition = class {
    start() {
      started = true
    }
  }
  listener(null, host).listen(courses.sl, (x) => assert.equal(x, ''))
  assert.equal(started, false)
})
test('Backup transfer preserves preferences, strips extra fields and deduplicates legacy history', () => {
  const profile = { sessions: [lesson(0)], prefs: { lang: 'sl', saved: ['sl:1'], email: false } }
  const second = { ...lesson(1), text: 'private' }
  const old = {
    date: today,
    sessions: [...profile.sessions, second, second],
    prefs: { lang: 'es', saved: ['es:5'], email: true },
  }
  const result = mergeBackup(profile, old)
  assert.equal(result.sessions.length, 2)
  assert.equal(result.prefs.email, false)
  assert.equal(result.prefs.lang, 'sl')
  assert.deepEqual(result.prefs.saved, ['sl:1', 'es:5'])
  assert.ok(!JSON.stringify(backupData(result)).includes('private'))
  assert.equal(mergeBackup(result, backupData(result)).added.length, 0)
  assert.throws(() => readBackup({ ...old, sessions: [{ ...second, date: '2026-02-31' }] }))
  assert.throws(() => readBackup({ ...old, prefs: { saved: ['es:999999'] } }))
})
test('Server rejects unsafe stage metadata and invalid restores without mutating progress', async (t) => {
  const port = 4361,
    origin = 'http://127.0.0.1:' + port
  const { server, snapshot } = createApp({ port })
  server.listen(port, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise((resolve) => server.close(resolve)))
  const post = (path, value) =>
    fetch(origin + path, {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify(value),
    })
  const state = analyze(courses.es, [], today)
  const valid = { ...base('es'), guide: 0, answers: answers(guideQuestions(state.plan, state, first)) }
  const backup = { format: 'saytrail-1', sessions: [lesson(0), valid], saved: ['es:0'] }
  for (const patch of [
    { guide: '<img>' },
    { guide: 9999 },
    { guide: -1 },
    { unit: 0 },
    { repair: 0 },
    { answers: valid.answers.slice(1) },
    { answers: answers([0, 1, 2, 3, 4, 5, 6, 7]) },
  ]) {
    const bad = { ...valid, ...patch }
    assert.equal((await post('/lesson', bad)).ok, false)
    assert.equal((await post('/restore', { ...backup, sessions: [lesson(0), bad] })).ok, false)
  }
  assert.equal(snapshot().sessions.length, 0)
  for (let i = 0; i < 2; i++) assert.ok((await post('/restore', backup)).ok)
  assert.equal(snapshot().sessions.length, 2)
  assert.deepEqual(snapshot().prefs.saved, ['es:0'])
})
