import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { scenario, replyType } from '../public/conversation.js'
import { splitText } from '../public/reading.js'
import { accepts, correction } from '../public/core.js'
import { readBackup } from '../public/backup.js'
import { scenes } from '../public/scenes.js'
import { courses } from '../public/courses.js'
import { catalog, groups, archived, flag } from '../public/catalog.js'
import { summary, shift, analyze } from '../public/core.js'

test('Guided roleplay, alternative requests and feedback stay specific', () => {
  for (const course of [courses.de, courses.sl])
    for (let i = 0; i < 5; i++) {
      const turns = scenario(course, i)
      if (i >= 2) assert.notDeepEqual(scenario(course, i, true), turns)
      assert.equal(turns.length, 3)
      for (const turn of turns)
        for (const answer of turn.accept) assert.equal(replyType(course, turn, answer), 'match')
    }
  const ask = (c, text) => replyType(c, scenario(c)[0], text)
  assert.equal(ask(courses.de, 'Ich hätte gerne ein Glas Wasser, bitte.'), 'match')
  assert.equal(ask(courses.de, 'Ich möchte keinen Kaffee.'), 'unknown')
  assert.equal(ask(courses.de, 'Ich möchte einen Kaffee.'), 'alternative')
  assert.equal(ask(courses.sl, 'En kozarec vode, prosim.'), 'match')
  assert.equal(ask(courses.sl, 'Ne želim vode.'), 'unknown')
  assert.ok(accepts(courses.de, 24, 'Mein Name ist Alex.', courses.de.items[24].word, true))
  assert.match(correction(courses.es, 8, 'si', 'sí'), /accent/)
  assert.match(correction(courses.de, 0, 'Morgen guten', 'Guten Morgen'), /order/)
  assert.deepEqual(splitText('Zdravo! 今日は。\nKako si?'), ['Zdravo!', '今日は。', 'Kako si?'])
  assert.equal(splitText('x'.repeat(4100)).join('').length, 4000)
})
test('Legacy and new conversation results survive a backup without saving transcript text', () => {
  const conversation = { score: 2, delayed: false, scene: 4, transcript: 'private' }
  const sessions = [
    {
      id: '00000000-0000-0000-0000-000000000000',
      lang: 'de',
      unit: null,
      answers: [],
      conversation,
      ts: 1704110400000,
      date: '2024-01-01',
    },
  ]
  const read = () => readBackup({ format: 'saytrail-1', sessions, saved: [] }).sessions[0].conversation
  assert.deepEqual(read(), { score: 2, delayed: false, scene: 4 })
  conversation.scene = 5
  assert.throws(read)
  delete conversation.scene
  assert.deepEqual(read(), { score: 2, delayed: false })
})
test('Picker covers EU languages first, separates archives and uses offline symbols', () => {
  assert.ok(accepts(courses.az, 17, 'iki', courses.az.items[17].word, true))
  for (const course of Object.values(courses).filter((c) => c.starter)) assert.equal(scenes(course).length, 3)
  const state = { prefs: { lang: 'sl', saved: [] }, sessions: [] }
  const active = groups.flatMap((g) => g.ids)
  assert.deepEqual(
    groups.map((g) => g.name),
    ['Europe', 'Asia', 'Other languages'],
  )
  assert.deepEqual([...active, ...archived].sort(), Object.keys(courses).sort())
  for (const id of 'bg hr cs da nl en et fi fr de el hu ga it lv lt mt pl pt ro sk sl es sv'.split(' '))
    assert.ok(groups[0].ids.includes(id))
  const svg = readFileSync('public/flags.svg', 'utf8')
  for (const id of active)
    assert.ok(flag(id) !== 'archive' && svg.includes('<symbol id="' + flag(id) + '"'), id)
  assert.deepEqual(catalog(courses, state, 'Latin'), [])
  assert.equal(catalog(courses, state, 'slovenscina')[0].rows[0].id, 'sl')
  assert.equal(catalog(courses, state, 'Deutsch')[0].rows[0].id, 'de')
  state.sessions = [{ lang: 'la' }]
  state.prefs.saved = ['haw:3']
  state.prefs.placements = { eo: 1 }
  assert.deepEqual(
    catalog(courses, state)
      .at(-1)
      .rows.map((c) => c.id),
    ['eo', 'haw', 'la'],
  )
})
test('Earned rest protects one day, never awards progress or counts duplicates', () => {
  const day = (n) => shift('2026-12-26', n)
  const runs = Array.from({ length: 7 }, (_, i) => ({ date: day(i) }))
  assert.equal(summary([...runs, ...runs], day(6)).days, 7)
  assert.equal(summary(runs, day(7)).protection, true)
  const rest = summary(runs, day(8))
  assert.equal(rest.streak, 7)
  assert.equal(rest.days, 5)
  assert.equal(rest.done, 0)
  assert.equal(rest.protection, false)
  assert.deepEqual(rest.rests, [day(7)])
  assert.equal(summary(runs, day(9)).streak, 0)
  runs.push({ date: day(8) })
  assert.equal(summary(runs, day(8)).streak, 8)
  assert.equal(summary(runs, day(10)).streak, 0)
  assert.equal(summary(runs, day(10)).best, 8)
})
test('Mistakes shorten review intervals until independent recall recovers', () => {
  const sessions = [false, false, true, true].map((ok, i) => ({
    lang: 'de',
    unit: null,
    date: shift('2026-12-01', i),
    answers: [{ i: 1, ok }],
  }))
  const date = '2026-12-04'
  assert.equal(analyze(courses.de, sessions, date).cards[1].next, shift(date, 2))
  assert.equal(analyze(courses.de, sessions.slice(2), date).cards[1].next, shift(date, 3))
})
