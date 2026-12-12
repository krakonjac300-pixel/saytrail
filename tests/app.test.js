import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { courses } from '../public/courses.js'
import { scenes, calendar } from '../public/scenes.js'
import { summary, analyze, shift, day, normalize, options, eligible } from '../public/core.js'
import { createApp } from '../server.js'
const today = '2026-12-12'
function attempt(date, ok, typed = false) {
  return { lang: 'es', date, unit: null, answers: [{ i: 0, ok, typed }] }
}
test('Every course and situation is answerable', () => {
  assert.equal(Object.keys(courses).length, 45)
  for (const c of Object.values(courses)) {
    assert.equal(c.items.length, c.units.length * 4)
    for (const entry of c.items) {
      for (const side of ['word', 'hint']) {
        assert.ok(entry[side].trim())
        const choices = options(c, entry.i, side)
        assert.equal(new Set(choices).size, 4)
        assert.ok(choices.includes(entry[side]))
      }
    }
    for (const [i, , qs] of scenes(c)) {
      assert.equal(qs.length, 4)
      assert.ok(c.items[i + 3])
    }
  }
})
test('Local dates and streaks preserve yesterday until a day is missed', () => {
  assert.equal(shift('2024-02-28', 1), '2024-02-29')
  assert.equal(shift('2026-12-31', 1), '2027-01-01')
  const history = [-2, -1, -1].map((n) => ({ date: shift(today, n) }))
  assert.equal(summary(history, today).streak, 2)
  assert.equal(summary(history, shift(today, 1)).streak, 0)
  assert.equal(summary(history.concat({ date: today }), today).streak, 3)
})
test('Immediate corrections never count toward delayed recall', () => {
  const sessions = [attempt(today, false), attempt(today, true, true)]
  assert.equal(analyze(courses.es, sessions, today).recall, 0)
  sessions.push(attempt(shift(today, 1), true, true))
  const progress = analyze(courses.es, sessions, shift(today, 1))
  assert.equal(progress.recall, 1)
  assert.equal(progress.remembered, 1)
  assert.equal(progress.cards[0].next, shift(today, 4))
  assert.equal(analyze(courses.fr, sessions).history.length, 0)
})
test('Correct early repeats do not push a due date forward', () => {
  const sessions = [attempt(today, true), attempt(today, true)]
  assert.deepEqual(analyze(courses.es, sessions, today).due, [])
  assert.deepEqual(analyze(courses.es, sessions, shift(today, 1)).due, [0])
})
test('Typing tolerates punctuation, preserves accents and meaningful case', () => {
  assert.equal(normalize('Comment tu t’appelles ?', 'fr'), normalize("comment tu t'appelles", 'fr'))
  assert.notEqual(normalize('sí', 'es'), normalize('si', 'es'))
  assert.notEqual(normalize('HIja', 'tlh'), normalize('hija', 'tlh'))
})
test('Time window, quiet days, completion suppression and calendar export', () => {
  const p = { days: [6], time: '23:55' }
  const t = new Date('2026-12-12T23:56:00')
  assert.equal(day(t), today)
  assert.ok(eligible(p, [], t))
  assert.ok(!eligible(p, [{ date: today }], t))
  assert.ok(!eligible({ ...p, days: [1] }, [], t))
  assert.ok(!eligible({ ...p, time: '22:56' }, [], t))
  const ics = calendar(p, t)
  assert.match(ics, /DTSTART:20261219T235500/)
  assert.match(ics, /BYDAY=SA/)
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'))
})
let testPort = 4353
async function fixture(t, mail = null) {
  const port = testPort++
  const origin = 'http://127.0.0.1:' + port
  const app = createApp({ port, mail, now: () => new Date(today + 'T18:02:00') })
  app.server.listen(port, '127.0.0.1')
  await once(app.server, 'listening')
  t.after(() => new Promise((resolve) => app.server.close(resolve)))
  const post = (path, data, site = origin) =>
    fetch(origin + path, {
      method: 'POST',
      headers: { origin: site, 'content-type': 'application/json' },
      body: JSON.stringify(data),
    })
  return { ...app, post, origin }
}
test('Delivery is opt-in, deduplicated and stays disabled after an unrelated stale-tab edit', async (t) => {
  const sent = []
  const { post, tick, snapshot } = await fixture(t, async (msg) => sent.push(msg))
  await tick()
  assert.equal(sent.length, 0)
  await post('/prefs', { email: true, desktop: true })
  await Promise.all([tick(), tick()])
  assert.equal(sent.length, 1)
  assert.match(sent[0].text, /#reminders/)
  assert.equal(snapshot().notices[0].status, 'accepted')
  assert.ok(await (await post('/claim', {})).json())
  assert.equal(await (await post('/claim', {})).json(), null)
  await post('/prefs', { email: false })
  await post('/prefs', { saved: ['es:1'] })
  assert.equal(snapshot().prefs.email, false)
})
test('Delivery failure is visible without leaking provider information', async (t) => {
  const { post, tick, snapshot } = await fixture(t, async () => {
    throw Error('private')
  })
  await post('/prefs', { email: true })
  await tick()
  assert.equal(snapshot().notices[0].status, 'failed')
  assert.ok(!JSON.stringify(snapshot()).includes('private'))
})
test('Idempotent progress saves suppress reminders. Reject invalid writes and cross-site changes', async (t) => {
  const { post, tick, snapshot, origin } = await fixture(t, async () => assert.fail())
  const data = { ...attempt(today, true), id: crypto.randomUUID() }
  await post('/prefs', { email: true })
  assert.equal((await post('/lesson', data)).status, 200)
  await post('/lesson', data)
  assert.equal(snapshot().sessions.length, 1)
  await tick()
  assert.equal(snapshot().notices.length, 0)
  assert.equal((await post('/prefs', { lang: '__proto__' })).status, 400)
  assert.equal((await post('/prefs', { time: '30:00' })).status, 400)
  assert.equal((await post('/prefs', { days: [] })).status, 400)
  assert.equal((await post('/prefs', { email: true }, 'https://example.org')).status, 403)
  assert.equal((await post('/lesson', { ...data, unit: 0 })).status, 400)
  assert.equal((await fetch(origin + '/server.js')).status, 404)
})
test('Email cannot be enabled without configuration', async (t) => {
  const { post } = await fixture(t)
  assert.equal((await post('/prefs', { email: true })).status, 400)
})
test('Follow-through counts days, skips failed messages and excludes late sessions', async () => {
  const { followThrough } = await import('../public/core.js')
  const rows = [
    { date: today, status: 'shown', ts: 20 },
    { date: today, status: 'accepted', ts: 30 },
    { date: shift(today, 1), status: 'failed', ts: 33 },
    { date: shift(today, 2), status: 'accepted', ts: 500 },
  ]
  assert.deepEqual(followThrough(rows, [{ ts: 42 }, { ts: 8000000 }]), { days: 2, returns: 1 })
})
test('Concurrent bookmark updates merge and keep an opt-out', async (t) => {
  const { post, snapshot } = await fixture(t, async () => {})
  await post('/prefs', { email: false })
  await Promise.all(['es:0', 'de:1'].map((key) => post('/bookmark', { key, save: true })))
  assert.deepEqual(snapshot().prefs.saved.sort(), ['de:1', 'es:0'])
  assert.equal(snapshot().prefs.email, false)
})
test('Slovenian drills, tips, alternate forms and letter handling', async () => {
  const sl = courses.sl
  const { accepts } = await import('../public/core.js')
  assert.equal(sl.coreLength * 4, 560)
  assert.equal(sl.items.length, 1972)
  assert.equal(sl.units.length, sl.tips.length)
  assert.equal(scenes(sl).length, 21)
  assert.ok(
    scenes(sl)
      .find((s) => s[0] === 52)[2][0]
      .includes('Ljubljana'),
  )
  assert.equal(accepts(sl, 56, 'Lačna sem', sl.items[56].word, true), true)
  assert.equal(accepts(sl, 56, 'Lačna sem', sl.items[56].hint, false), false)
  assert.equal(accepts(sl, 0, 'Zivjo', 'Živjo', true), false)
})
test('Branded follow-ups happen once per channel after delivery, never after practice', async (t) => {
  let time = new Date(today + 'T18:04:00')
  const port = testPort++,
    origin = 'http://127.0.0.1:' + port,
    sent = []
  const { server, tick, snapshot } = createApp({ port, mail: async (msg) => sent.push(msg), now: () => time })
  server.listen(port, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise((resolve) => server.close(resolve)))
  const post = async (path, data) =>
    (
      await fetch(origin + path, {
        method: 'POST',
        headers: { origin, 'content-type': 'application/json' },
        body: JSON.stringify(data),
      })
    ).json()
  await post('/prefs', { email: true, desktop: true, follow: 60 })
  await tick()
  const first = await post('/claim', {})
  assert.equal(first.channel, 'browser')
  assert.match(sent[0].html, /cid:pip/)
  assert.equal(sent[0].attachments[0].content_id, 'pip')
  assert.equal(Buffer.from(sent[0].attachments[0].content, 'base64').toString('ascii', 1, 4), 'PNG')
  await post('/browser-status', { channel: first.channel, status: 'shown', date: first.date })
  time = new Date(today + 'T19:03:00')
  await tick()
  assert.equal(sent.length, 1)
  time = new Date(today + 'T19:04:00')
  await Promise.all([tick(), tick()])
  assert.equal(sent.length, 2)
  assert.notEqual(sent[0].key, sent[1].key)
  assert.match(sent[1].subject, /Still time for Slovenian/)
  await post('/lesson', { ...attempt(today, true), id: crypto.randomUUID() })
  assert.equal(await post('/claim', {}), null)
  assert.equal(snapshot().notices.length, 3)
})
test('Failed, late and disabled follow-ups are suppressed', async () => {
  const { reminderStage } = await import('../public/core.js')
  const pref = { days: [6], time: '19:00', follow: 120 }
  const first = { date: today, status: 'shown', ts: new Date(today + 'T19:00:00').getTime() }
  const now = new Date(today + 'T21:00:00')
  assert.equal(reminderStage(pref, [], now, first), null)
  const earlier = new Date(today + 'T20:01:00')
  assert.equal(reminderStage({ ...pref, follow: 60 }, [], earlier, first), 'follow')
  assert.equal(reminderStage({ ...pref, follow: 60 }, [], earlier, { ...first, status: 'failed' }), null)
  assert.equal(reminderStage({ ...pref, follow: 0 }, [], earlier, first), null)
})
