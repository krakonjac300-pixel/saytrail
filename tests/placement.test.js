import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { assessment, starts, matches, outcome, place } from '../public/placement.js'
import { courses } from '../public/courses.js'
import { analyze, summary, day, message } from '../public/core.js'
import { guideBlocks, guideQuestions } from '../public/guide.js'
import { recommendation, cardIds, checkQueue } from '../public/path.js'
import { readBackup, mergeBackup, backupData, validSession } from '../public/backup.js'
import { createApp } from '../server.js'
const de = courses.de
const today = day()
const base = (unit = null) => ({ lang: 'de', id: crypto.randomUUID(), date: today, ts: Date.now(), unit })
const answers = (ids, score = 8) => ids.map((i, n) => ({ i, ok: n < score, typed: true }))
const lesson = (n) => ({ ...base(n), answers: answers(cardIds(n)) })
const targets = [0, 1, 145, 146, 147, 148, 149]
const lessons = [0, 5, 725, 730, 735, 740, 745]
test('German placement stops at the first missed threshold across all 378 reachable prefixes', () => {
  let count = 0
  const reached = new Set()
  function visit(prefix) {
    for (let score = 0; score <= 5; score++) {
      count++
      const next = [...prefix, score]
      const actual = outcome(de, next)
      if (score >= 4 && next.length < 6) {
        assert.equal(actual, null)
        visit(next)
      } else {
        const index = score >= 4 ? 6 : prefix.length
        assert.equal(actual, targets[index])
        reached.add(actual)
        const stats = analyze(de, [], today, { de: actual })
        assert.equal(stats.next, lessons[index])
        assert.equal(stats.completed.size, 0)
        assert.equal(stats.sorted.length, 0)
        assert.equal(stats.attempts, 0)
      }
    }
  }
  visit([])
  assert.equal(count, 378)
  assert.deepEqual([...reached], targets)
  for (const a of [[], [3, 5], [6], [-1], [3.5], [5, 5, 5, 5, 5, 5, 5]]) assert.throws(() => outcome(de, a))
})
test('German prompts require production in every round and preserve keyboard equivalents', () => {
  const rounds = assessment(de)
  const written = [
    ['bin', 'morgen'],
    ['an', 'kannst'],
    ['den', 'verloren'],
    ['der', 'hatte'],
    ['waere', 'worden'],
    ['sei', 'habe'],
  ]
  assert.equal(rounds.length, 6)
  for (const [i, r] of rounds.entries()) {
    const items = r.questions.filter((x) => !x.choices)
    assert.equal(items.length, 2)
    items.forEach((q, j) => assert.ok(matches(de, q, written[i][j])))
  }
  assert.ok(matches(de, rounds[4].questions[0], ' WÄRE! '))
  assert.ok(!matches(de, rounds[4].questions[0], 'war'))
  assert.equal(de.units.length, 760)
  assert.equal(de.items.length, 3040)
  assert.equal(de.units[745][0], 'Diplomatic disagreement')
  assert.deepEqual(guideBlocks(de)[144], [369, 399, 429, 459, 489])
})
test('All courses produce answerable assessments and a playable next lesson', () => {
  for (const course of Object.values(courses)) {
    const rounds = assessment(course)
    assert.equal(rounds.length, starts(course).length - 1)
    for (const r of rounds) {
      assert.equal(r.questions.length, 5)
      for (const q of r.questions) {
        assert.ok(matches(course, q, q.answer), course.name)
        assert.ok(!matches(course, q, ''))
        if (q.choices) {
          assert.equal(new Set(q.choices).size, 4)
          assert.equal(q.choices.filter((x) => matches(course, q, x)).length, 1)
        }
      }
    }
    const start = outcome(
      course,
      rounds.map(() => 5),
    )
    const stats = analyze(course, [], today, { [course.id]: start })
    assert.ok(stats.next > 0 && course.units[stats.next])
    assert.equal(stats.completed.size, 0)
    assert.equal(stats.due.length, 0)
    if (course.weeks) {
      assert.equal(stats.path.index, 2)
      assert.ok(stats.path.available.includes(0))
      assert.ok(!stats.path.available.includes(course.weeks[3].lessons[0]))
      assert.ok(
        checkQueue(course, stats)
          .slice(0, 6)
          .every((q) => stats.path.week.lessons.includes(Math.floor(q.i / 4))),
      )
    }
  }
})
test('Each placed German stage can be finished, failed, retried and advanced without hidden prerequisites', () => {
  for (const start of [...targets,150,151]) {
    const sessions = []
    const state = () => analyze(de, sessions, today, { de: start })
    const first = state()
    const units = first.plan.units
    for (const unit of units) {
      assert.equal(state().next, unit)
      sessions.push(lesson(unit))
    }
    assert.equal(recommendation(state(), today).action, 'guideCheck')
    for (const score of [6, 7]) {
      const stats = state()
      const ids = guideQuestions(stats.plan, stats, (list) => [...list])
      assert.equal(new Set(ids).size, 8)
      assert.ok(ids.every((id) => units.includes(Math.floor(id / 4))))
      const check = { ...base(), answers: answers(ids, score), guide: start }
      assert.ok(validSession(check))
      sessions.push(check)
      if (score === 6) assert.equal(state().plan.index, start)
    }
    const result = state()
    assert.equal(result.plan.index, start + 1)
    if (start === 151) {
      assert.ok(result.plan.finished)
      assert.equal(result.next, -1)
    } else assert.equal(result.next, guideBlocks(de)[start + 1][0])
    assert.equal(result.completed.size, 5)
    assert.equal(result.sorted.length, 20)
  }
})
test('Placement never creates study history, never downgrades on retake and resets explicitly', () => {
  const initial = { saved: ['sl:0'], lang: 'de', placements: { es: 1 } }
  const sessions = [lesson(0), lesson(745)]
  const profile = { sessions, prefs: place(initial, de, 149) }
  assert.equal(analyze(de, sessions, today, profile.prefs.placements).next, 746)
  assert.deepEqual(place(profile.prefs, de, 1), profile.prefs)
  assert.deepEqual(profile.prefs.placements, { es: 1, de: 149 })
  const reset = place(profile.prefs, de, 0, true)
  assert.deepEqual(reset, initial)
  assert.equal(analyze(de, sessions, today, reset.placements).next, 1)
  assert.equal(summary(sessions, today).total, 2)
  const backup = backupData(profile)
  assert.equal(mergeBackup({ sessions, prefs: reset }, backup).prefs.placements.de, 149)
  assert.equal(mergeBackup({ sessions, prefs: place(reset, de, 146) }, backup).prefs.placements.de, 146)
  assert.deepEqual(mergeBackup(profile, backup).sessions, sessions)
  assert.ok(
    message(de, [], new Date(), false, profile.prefs.placements).body.includes('Diplomatic disagreement'),
  )
  for (const placements of [{ de: 150 }, { de: -1 }, { de: '1' }, { sl: 149 }, { unknown: 1 }, { de: 2 }, []])
    assert.throws(() => readBackup({ ...backup, placements }))
})
test('Desktop persists placement independently, refuses invalid requests and serves all assessment modules', async (t) => {
  const port = 4364,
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
  for (const name of ['assessment', 'placement', 'german'])
    assert.ok((await fetch(origin + '/' + name + '.js')).ok)
  assert.ok((await post('/placement', { lang: 'de', start: 148 })).ok)
  assert.equal((await post('/placement', { lang: 'de', start: 154 })).status, 400)
  assert.equal((await post('/prefs', { placements: { de: 1 } })).status, 400)
  assert.ok((await post('/prefs', { lang: 'de' })).ok)
  assert.deepEqual(snapshot().prefs.placements, { de: 148 })
  assert.deepEqual(snapshot().sessions, [])
  assert.ok((await post('/placement', { lang: 'de', start: 0, reset: true })).ok)
  assert.deepEqual(snapshot().prefs.placements, {})
})
