import { validPlacement } from './placement.js'
import { guideBlocks } from './guide.js'
import { validPathSession } from './path.js'
import { courses } from './courses.js'

export const maxBackup = 8 * 1024 * 1024
export function validSession(s) {
  if (!s || typeof s.lang !== 'string' || !Object.hasOwn(courses, s.lang)) return false
  const c = courses[s.lang]
  if (s.conversation !== undefined) {
    const x = s.conversation
    return (
      !!x &&
      typeof s.id === 'string' &&
      /^[a-f0-9-]{36}$/.test(s.id) &&
      s.unit === null &&
      Array.isArray(s.answers) &&
      !s.answers.length &&
      Number.isInteger(x.score) &&
      x.score >= 0 &&
      x.score <= 3 &&
      typeof x.delayed === 'boolean' &&
      (x.scene === undefined ||
        (Number.isInteger(x.scene) && x.scene >= 0 && x.scene < (['de', 'sl'].includes(c.id) ? 5 : 2))) &&
      !s.test &&
      s.repair === undefined &&
      s.guide === undefined
    )
  }
  return (
    typeof s.id === 'string' &&
    /^[a-f0-9-]{36}$/.test(s.id) &&
    (s.unit === null || (Number.isInteger(s.unit) && !!c.units[s.unit])) &&
    Array.isArray(s.answers) &&
    s.answers.length > 0 &&
    s.answers.length <= 8 &&
    s.answers.every(
      (x) =>
        x &&
        Number.isInteger(x.i) &&
        !!c.items[x.i] &&
        typeof x.ok === 'boolean' &&
        typeof x.typed === 'boolean' &&
        (s.unit === null || Math.floor(x.i / 4) === s.unit),
    ) &&
    new Set(s.answers.map((x) => x.i)).size === s.answers.length &&
    (s.unit === null || s.answers.length === 4) &&
    (s.guide === undefined ||
      (Number.isInteger(s.guide) &&
        s.guide >= 0 &&
        s.guide < guideBlocks(c).length &&
        s.unit === null &&
        s.answers.length === 8 &&
        s.test === undefined &&
        s.repair === undefined &&
        guideBlocks(c)[s.guide].every((n) => s.answers.some((a) => Math.floor(a.i / 4) === n)))) &&
    validPathSession(s, c)
  )
}

function need(value) {
  if (!value) throw new TypeError('Invalid or incompatible Saytrail backup. No changes were made.')
}
export function backupData(state) {
  return {
    format: 'saytrail-1',
    sessions: state.sessions,
    saved: state.prefs.saved,
    placements: state.prefs.placements ?? {},
  }
}

// Accept legacy exports, discarding reminders, contact settings and unrecognized fields.
export function readBackup(data) {
  need(data && (data.format === 'saytrail-1' || (data.format === undefined && data.prefs && data.date)))
  const saved = data.format ? data.saved : data.prefs.saved
  need(Array.isArray(data.sessions) && Array.isArray(saved))
  for (const key of saved) {
    need(typeof key === 'string' && /^[a-z]{2,3}:(0|[1-9]\d*)$/.test(key))
    const [l, i] = key.split(':')
    need(Object.hasOwn(courses, l) && courses[l].items[i])
  }
  const placements = data.placements === undefined ? {} : data.placements
  need(placements && typeof placements === 'object' && !Array.isArray(placements))
  for (const [lang, start] of Object.entries(placements))
    need(Object.hasOwn(courses, lang) && validPlacement(courses[lang], start))
  const sessions = data.sessions.map((x) => {
    need(validSession(x) && Number.isSafeInteger(x.ts) && x.ts > 0 && x.ts <= Date.now() + 86400000)
    need(typeof x.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.date))
    const stamp = Date.parse(x.date + 'T00:00:00Z')
    need(Math.abs(stamp - x.ts) < 2 * 86400000 && new Date(stamp).toISOString().slice(0, 10) === x.date)
    const s = {
      id: x.id,
      lang: x.lang,
      unit: x.unit,
      date: x.date,
      ts: x.ts,
      answers: x.answers.map(({ i, ok, typed }) => ({ i, ok, typed })),
    }
    if (x.test) s.test = { week: x.test.week, reading: x.test.reading, gap: x.test.gap }
    if (x.conversation)
      s.conversation = {
        score: x.conversation.score,
        delayed: x.conversation.delayed,
        ...(x.conversation.scene === undefined ? {} : { scene: x.conversation.scene }),
      }
    if (x.repair !== undefined) s.repair = x.repair
    if (x.review === true) s.review = true
    if (x.guide !== undefined) s.guide = x.guide
    return s
  })
  return { format: 'saytrail-1', sessions, saved, placements }
}
export function mergeBackup(profile, data) {
  const clean = readBackup(data)
  const ids = new Set(profile.sessions.map((s) => s.id))
  const added = clean.sessions.filter((s) => {
    if (ids.has(s.id)) return false
    ids.add(s.id)
    return true
  })
  const saved = [...new Set([...profile.prefs.saved, ...clean.saved])]
  const sessions = [...profile.sessions, ...added].sort((a, b) => a.ts - b.ts)
  const result = {
    sessions,
    prefs: { ...profile.prefs, saved, placements: { ...clean.placements, ...profile.prefs.placements } },
  }
  need(JSON.stringify(backupData(result)).length <= maxBackup)
  return { ...result, added }
}
