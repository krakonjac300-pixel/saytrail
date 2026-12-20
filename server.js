import { execFile } from 'node:child_process'
import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { place } from './public/placement.js'
import { mergeBackup, validSession, maxBackup } from './public/backup.js'
import { courses } from './public/courses.js'
import { day, reminderStage, message } from './public/core.js'

const base = fileURLToPath(new URL('.', import.meta.url))
const defaults = {
  lang: 'sl',
  follow: 0,
  goal: 1,
  time: '18:00',
  days: [0, 1, 2, 3, 4, 5, 6],
  desktop: false,
  email: false,
  saved: [],
}
const types = {
  js: 'text/javascript',
  html: 'text/html',
  css: 'text/css',
  png: 'image/png',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
}
const assets = [
  'placement.js',
  'assessment.js',
  'reading.js',
  'flags.svg',
  'catalog.js',
  'starters.js',
  'pictures.js',
  'german.js',
  'backup.js',
  'transfer.js',
  'guide.js',
  'dialogues.js',
  'conversation.js',
  'speaking.js',
  'recordings.js',
  'topics.js',
  'library.js',
  'recorder.js',
  'index.html',
  'phone.js',
  'effects.js',
  'speech.js',
  'slovenian.js',
  'curriculum.js',
  'path.js',
  'logo.svg',
  'badge.png',
  'logo.png',
  'extended.woff2',
  'app.js',
  'core.js',
  'courses.js',
  'scenes.js',
  'style.css',
  'coast.svg',
  'pip.svg',
  'icons.svg',
  'font.woff2',
]
const env = process.env
function validPrefs(p) {
  return (
    typeof p.lang === 'string' &&
    Object.hasOwn(courses, p.lang) &&
    [0, 60, 120, 180].includes(p.follow) &&
    [1, 2, 3, 5].includes(p.goal) &&
    typeof p.time === 'string' &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(p.time) &&
    Array.isArray(p.days) &&
    p.days.length > 0 &&
    p.days.length <= 7 &&
    p.days.every((i) => Number.isInteger(i) && i >= 0 && i <= 6) &&
    typeof p.desktop === 'boolean' &&
    typeof p.email === 'boolean' &&
    Array.isArray(p.saved) &&
    p.saved.every((k) => typeof k === 'string' && /^[a-z]{2,3}:\d+$/.test(k))
  )
}
export function createApp({ file = ':memory:', port = 4347, mail = null, now = () => new Date() } = {}) {
  const db = new DatabaseSync(file)
  const origin = 'http://127.0.0.1:' + port
  db.exec(`CREATE TABLE IF NOT EXISTS prefs(id INTEGER PRIMARY KEY,json TEXT);
 CREATE TABLE IF NOT EXISTS lessons(id TEXT PRIMARY KEY,json TEXT);
 CREATE TABLE IF NOT EXISTS notices(date TEXT,channel TEXT,status TEXT,ts INTEGER,PRIMARY KEY(date,channel));`)
  const all = () =>
    db
      .prepare("SELECT json FROM lessons ORDER BY json_extract(json,'$.ts'), rowid")
      .all()
      .map((row) => JSON.parse(row.json))
  const prefs = () => ({
    ...defaults,
    ...JSON.parse(db.prepare('SELECT json FROM prefs WHERE id=1').get()?.json || '{}'),
  })
  const stage = (p, sessions, time, channel) =>
    reminderStage(
      p,
      sessions,
      time,
      db.prepare('SELECT * FROM notices WHERE date=? AND channel=?').get(day(time), channel),
    )
  const reserve = (date, channel) =>
    db.prepare("INSERT OR IGNORE INTO notices VALUES(?,?,'pending',?)").run(date, channel, now().getTime())
      .changes
  const finish = (date, channel, status) =>
    db.prepare('UPDATE notices SET status=? WHERE date=? AND channel=?').run(status, date, channel)
  const snapshot = () => ({
    prefs: prefs(),
    sessions: all(),
    mailReady: !!mail,
    notices: db.prepare('SELECT * FROM notices ORDER BY ts DESC LIMIT 20').all(),
    date: day(now()),
  })
  async function tick() {
    const time = now(),
      p = prefs()
    if (!mail || !p.email) return
    const sessions = all(),
      date = day(time)
    const step = stage(p, sessions, time, 'email')
    const channel = step === 'follow' ? 'email-follow' : 'email'
    if (!step || !reserve(date, channel)) return
    const { subject, body } = message(courses[p.lang], sessions, time, step === 'follow', p.placements)
    try {
      await mail({
        subject,
        text:
          body +
          '\n\nPractice on this computer: ' +
          origin +
          '/#resume\nTurn off reminders: ' +
          origin +
          '/#reminders',
        key: 'saytrail-' + channel + '-' + date,
        html: `<div style="font:16px/1.6 Arial;color:#172b48;max-width:480px;margin:auto;padding:20px"><img width="58" height="58" src="cid:pip" alt="Pip"><strong style="font-size:24px"> Saytrail</strong><h2>${subject}</h2><p>${body}</p><p><a style="color:#fff;background:#245de1;padding:12px 20px;display:inline-block;border-radius:12px;text-decoration:none" href="${origin}/#resume">Start practice</a></p><p>Open on the computer running Saytrail. <a href="${origin}/#reminders">Manage reminders</a></p></div>`,
        attachments: [
          {
            filename: 'pip.png',
            content: readFileSync(resolve(base, 'public/logo.png')).toString('base64'),
            content_id: 'pip',
            content_type: 'image/png',
          },
        ],
      })
      finish(date, channel, 'accepted')
    } catch {
      finish(date, channel, 'failed')
    }
  }
  const server = createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
    )
    res.setHeader('X-Content-Type-Options', 'nosniff')
    function json(data, code = 200) {
      res.writeHead(code, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(data))
    }
    if (req.headers.host !== '127.0.0.1:' + port || (req.headers.origin && req.headers.origin !== origin))
      return json({ error: 'Local access only' }, 403)
    try {
      if (req.method === 'GET') {
        if (req.url === '/state') return json(snapshot())
        const name = req.url === '/' ? 'index.html' : req.url.slice(1)
        if (!assets.includes(name)) return json({}, 404)
        const data = readFileSync(resolve(base, 'public', name))
        res.writeHead(200, { 'Content-Type': types[name.split('.').pop()] })
        return res.end(data)
      }
      if (
        req.method !== 'POST' ||
        req.headers.origin !== origin ||
        req.headers['content-type'] !== 'application/json'
      )
        return json({}, 403)
      let body = ''
      req.setEncoding('utf8')
      for await (const part of req) {
        body += part
        if (body.length > (req.url === '/restore' ? maxBackup : 32000)) return json({}, 413)
      }
      const data = JSON.parse(body),
        time = now(),
        date = day(time)
      if (req.url === '/restore') {
        db.exec('BEGIN IMMEDIATE')
        try {
          const merged = mergeBackup(snapshot(), data)
          const insert = db.prepare('INSERT INTO lessons VALUES(?,?)')
          for (const session of merged.added) insert.run(session.id, JSON.stringify(session))
          db.prepare('INSERT OR REPLACE INTO prefs VALUES(1,?)').run(JSON.stringify(merged.prefs))
          db.exec('COMMIT')
        } catch (error) {
          db.exec('ROLLBACK')
          throw error
        }
      } else if (req.url === '/placement') {
        const next = place(prefs(), courses[data.lang], data.start, data.reset)
        db.prepare('INSERT OR REPLACE INTO prefs VALUES(1,?)').run(JSON.stringify(next))
      } else if (req.url === '/prefs') {
        const current = prefs()
        if (Object.keys(data).some((k) => !Object.hasOwn(defaults, k))) return json({}, 400)
        const next = { ...current, ...data }
        if (!validPrefs(next) || (data.email && !mail)) return json({}, 400)
        db.prepare('INSERT OR REPLACE INTO prefs VALUES(1,?)').run(JSON.stringify(next))
      } else if (req.url === '/bookmark') {
        const current = prefs(),
          items = new Set(current.saved)
        if (data.save === true) items.add(data.key)
        else if (data.save === false) items.delete(data.key)
        else return json({}, 400)
        const next = { ...current, saved: [...items] }
        if (!validPrefs(next)) return json({}, 400)
        db.prepare('INSERT OR REPLACE INTO prefs VALUES(1,?)').run(JSON.stringify(next))
      } else if (req.url === '/lesson' && validSession(data)) {
        db.prepare('INSERT OR IGNORE INTO lessons VALUES(?,?)').run(
          data.id,
          JSON.stringify({ ...data, date, ts: time.getTime() }),
        )
      } else if (req.url === '/claim') {
        const p = prefs(),
          sessions = all()
        const step = stage(p, sessions, time, 'browser')
        const channel = step === 'follow' ? 'browser-follow' : 'browser'
        if (!p.desktop || !step || !reserve(date, channel)) return json(null)
        finish(date, channel, 'claimed')
        return json({
          ...message(courses[p.lang], sessions, time, step === 'follow', p.placements),
          channel,
          date,
        })
      } else if (req.url === '/browser-status' && ['shown', 'failed'].includes(data.status)) {
        if (!['browser', 'browser-follow'].includes(data.channel) || typeof data.date !== 'string')
          return json({}, 400)
        db.prepare("UPDATE notices SET status=? WHERE date=? AND channel=? AND status='claimed'").run(
          data.status,
          data.date,
          data.channel,
        )
        return json({})
      } else return json({ error: 'Invalid request' }, 400)
      json(snapshot())
    } catch (err) {
      if (err instanceof SyntaxError || err instanceof TypeError) return json({ error: 'Invalid input' }, 400)
      console.error(err.message)
      json({ error: 'Could not save your session' }, 500)
    }
  })
  server.on('close', () => db.close())
  return { server, tick, snapshot }
}
async function sendMail({ subject, text, key, html, attachments }) {
  const result = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    headers: {
      Authorization: 'Bearer ' + env.RESEND_API_KEY,
      'Content-Type': 'application/json',
      'Idempotency-Key': key,
    },
    body: JSON.stringify({
      from: env.SAYTRAIL_FROM,
      to: [env.SAYTRAIL_TO],
      subject,
      text,
      html,
      attachments,
    }),
  })
  if (!result.ok) throw Error('Delivery request failed')
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolve(base, 'data')
  mkdirSync(dir, { recursive: true })
  const mail = env.RESEND_API_KEY && env.SAYTRAIL_FROM && env.SAYTRAIL_TO ? sendMail : null
  const { server, tick } = createApp({ file: resolve(dir, 'learning.sqlite'), mail })
  server.on('error', (error) => {
    console.error(
      error.code === 'EADDRINUSE'
        ? 'Port 4347 is already in use. If Saytrail is running, open http://127.0.0.1:4347'
        : error.message,
    )
    process.exitCode = 1
  })
  server.listen(4347, '127.0.0.1', () => {
    console.log('Saytrail at http://127.0.0.1:4347. Press Ctrl+C here to stop.')
    if (process.platform === 'win32' && process.argv.includes('--open')) {
      execFile('explorer.exe', ['http://127.0.0.1:4347'], { windowsHide: true })
    }
    setInterval(tick, 30000).unref()
    tick()
  })
}
