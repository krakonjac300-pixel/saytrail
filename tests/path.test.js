import test from 'node:test'
import assert from 'node:assert/strict'
import { courses } from '../public/courses.js'
import { analyze, shift } from '../public/core.js'
import {
  reviewPlan,
  scoreCheck,
  checkQueue,
  recommendation,
  repairQueue,
  cardIds,
  validPathSession,
} from '../public/path.js'
const sl = courses.sl
const day = '2026-12-12'
const lesson = (n) => ({
  lang: 'sl',
  date: day,
  unit: n,
  answers: cardIds(n).map((i) => ({ i, ok: true, typed: false })),
})
const state = (sessions) => analyze(sl, sessions, day)
function attempt(stats, correct = 6, reading = true, gap = true) {
  const queue = checkQueue(sl, stats, () => 0.4)
  return {
    lang: 'sl',
    date: day,
    unit: null,
    test: { week: stats.path.index, reading, gap },
    answers: queue.slice(0, 6).map(({ i, kind }, j) => ({ i, typed: kind === 'type', ok: j < correct })),
  }
}
test('Every week has a topic, unique questions, a passage, a prompt and a model', () => {
  assert.equal(sl.weeks.length, 28)
  assert.equal(sl.coreLength, 140)
  assert.equal(sl.units.length, 493)
  const indices = sl.weeks.flatMap((w) => w.lessons)
  assert.equal(new Set(indices).size, 140)
  assert.ok(indices.every((i) => sl.units[i] && sl.tips[i]))
  for (const w of sl.weeks) {
    assert.equal(w.lessons.length, 5)
    for (const set of [w.reading, w.choices]) {
      assert.equal(set.length, 4)
      assert.equal(new Set(set).size, 4)
      assert.ok(set.every(Boolean))
    }
    assert.match(w.gap, /___/)
    assert.ok(w.title && w.task && w.model && w.passage && w.question)
  }
})
test('Legacy studies keep the same IDs and credit, including out-of-order work', () => {
  const sessions = Array.from({ length: 24 }, (_, n) => lesson(n))
  const result = state(sessions)
  assert.equal(result.completed.size, 24)
  assert.equal(result.next, 24)
  assert.equal(result.path.passed, 0)
  assert.equal(sl.items[0].word, 'Živjo')
  assert.equal(sl.items[95].word, 'Lahko pokličete taksi?')
  assert.equal(sl.items[96].word, 'Čaj')
  assert.equal(result.sorted.length, 96)
})
test('A check requires comprehension even at 7 out of 8. Failed topics determine the review', () => {
  const sessions = sl.weeks[0].lessons.map(lesson)
  const first = state(sessions)
  assert.equal(recommendation(first, day).action, 'check')
  const miss = attempt(first, 6, false)
  assert.deepEqual(scoreCheck(miss), { total: 7, passed: false })
  sessions.push(miss)
  const retry = state(sessions)
  assert.equal(retry.path.index, 0)
  assert.equal(recommendation(retry, day).action, 'repair')
  assert.equal(repairQueue(retry.path).at(-1).kind, 'reading')
  sessions.push({ ...lesson(0), unit: null, repair: 0 })
  assert.equal(recommendation(state(sessions), day).action, 'check')
  sessions.push(attempt(state(sessions), 5))
  assert.equal(state(sessions).path.index, 1)
  assert.equal(recommendation(state(sessions), day).action, 'review')
})
test('Missing two cards triggers only those cards. New checks favor weaknesses', () => {
  const sessions = sl.weeks[0].lessons.map(lesson)
  const miss = attempt(state(sessions), 4)
  sessions.push(miss)
  const retry = state(sessions)
  assert.deepEqual(
    repairQueue(retry.path).map((q) => q.i),
    miss.answers.slice(4).map((x) => x.i),
  )
  const newCheck = checkQueue(sl, retry, () => 0.6)
  for (const a of miss.answers.filter((a) => !a.ok)) assert.ok(newCheck.some((q) => q.i === a.i))
})
test('All 28 weeks unlock sequentially, with increasing typed work and cumulative recall', () => {
  const sessions = []
  for (let i = 0; i < 28; i++) {
    const w = sl.weeks[i]
    for (const n of w.lessons) {
      const progress = state(sessions)
      assert.equal(progress.path.index, i)
      assert.equal(progress.next, n)
      sessions.push(lesson(n))
    }
    const current = state(sessions)
    assert.equal(current.next, -1)
    const check = attempt(current)
    assert.ok(validPathSession(check, sl))
    assert.equal(check.answers.filter((a) => a.typed).length, 2 + Math.floor(i / 8))
    assert.equal(new Set(check.answers.map((a) => a.i)).size, 6)
    if (i) assert.ok(check.answers.some((a) => !w.lessons.includes(Math.floor(a.i / 4))))
    sessions.push(check)
  }
  const result = state(sessions)
  assert.ok(result.path.finished)
  assert.equal(result.path.passed, 28)
  assert.equal(result.sorted.length, 560)
  assert.equal(recommendation(result, day).action, 'unit:140')
  const second = state([...sessions, lesson(140)])
  assert.equal(second.next, sl.sections[1].start)
  assert.equal(recommendation(second, day).action, 'unit:' + second.next)
  const ready = state([...sessions, ...second.plan.units.map(lesson)])
  assert.equal(recommendation(ready, day).action, 'guideCheck')
  const due = analyze(sl, sessions, shift(day, 1))
  assert.equal(recommendation(due, shift(day, 1)).action, 'review')
})
test('Review is recommended before new work, with no delay-based lock', () => {
  const sessions = [lesson(0)]
  const tomorrow = shift(day, 1)
  assert.equal(recommendation(analyze(sl, sessions, tomorrow), tomorrow).action, 'review')
  sessions.push({ ...lesson(0), review: true, date: tomorrow, unit: null })
  assert.equal(recommendation(analyze(sl, sessions, tomorrow), tomorrow).action, 'unit:18')
  assert.equal(analyze(courses.es, sessions, day).path, null)
})
test('Malformed or cross-course checkpoint metadata is rejected', () => {
  const invalid = { ...lesson(0), test: { week: 0, reading: true, gap: true } }
  assert.ok(!validPathSession(invalid, sl))
  assert.ok(!validPathSession({ ...invalid, unit: null }, sl))
  assert.ok(!validPathSession({ ...invalid, lang: 'es' }, courses.es))
  assert.ok(!validPathSession({ ...lesson(0), unit: null, repair: -1 }, sl))
})

test('The recommended reviews keep up with all 196 days at a steady pace', () => {
  const sessions = []
  let peak = 0
  for (let d = 0; d < 196; d++) {
    const date = shift(day, d)
    let stats = analyze(sl, sessions, date)
    peak = Math.max(peak, stats.due.length)
    for (
      let round = 0;
      round < 4 && recommendation(stats, date).action === 'review' && stats.due.length;
      round++
    ) {
      const { batch } = reviewPlan(stats, date)
      assert.ok(batch.length <= 8 && batch.length > 0)
      sessions.push({
        date,
        lang: 'sl',
        unit: null,
        review: true,
        answers: batch.map((i) => ({ i, ok: true, typed: true })),
      })
      stats = analyze(sl, sessions, date)
    }
    assert.equal(stats.due.length, 0, 'Review debt on day ' + d)
    if (d % 7 < 5) sessions.push({ ...lesson(stats.path.next), date })
    if (d % 7 === 5) sessions.push({ ...attempt(stats), date })
  }
  assert.ok(peak > 8)
  assert.equal(analyze(sl, sessions, shift(day, 195)).path.finished, true)
})
test('Recent misses take priority and a repeated miss does not trap the learner', () => {
  const sessions = [
    lesson(0),
    { ...lesson(18), date: shift(day, 1), answers: lesson(18).answers.map((a) => ({ ...a, ok: false })) },
  ]
  const now = shift(day, 2)
  const stats = analyze(sl, sessions, now)
  const { batch } = reviewPlan(stats, now)
  assert.deepEqual(batch.slice(0, 4), cardIds(18))
  sessions.push({
    date: now,
    lang: 'sl',
    review: true,
    unit: null,
    answers: batch.map((i) => ({ i, typed: true, ok: false })),
  })
  assert.equal(recommendation(analyze(sl, sessions, now), now).action, 'unit:24')
})
