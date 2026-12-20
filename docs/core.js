import { coursePath, recommendation } from './path.js'
import { studyPlan } from './guide.js'
export function day(now = new Date()) {
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')
}
export function shift(date, n) {
  const d = new Date(date + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return day(d)
}
export function summary(sessions, today = day()) {
  const counts = {}
  for (const s of sessions) counts[s.date] = (counts[s.date] || 0) + 1
  let streak = 0,
    best = 0,
    previous,
    protection = false
  const rests = []
  function gap(next) {
    if (!previous || shift(previous, 1) === next) return
    if (protection && shift(previous, 2) === next) {
      rests.push(shift(previous, 1))
    } else streak = 0
    protection = false
  }
  for (const date of Object.keys(counts)
    .filter((d) => d <= today)
    .sort()) {
    gap(date)
    streak++
    if (streak % 7 === 0) protection = true
    best = Math.max(best, streak)
    previous = date
  }
  if (previous !== today) gap(today)
  const recent = Array.from({ length: 7 }, (_, i) => counts[shift(today, -i)] || 0)
  return {
    counts,
    streak,
    best,
    protection,
    rests,
    days: recent.filter(Boolean).length,
    total: sessions.length,
    done: counts[today] || 0,
  }
}
export function analyze(course, sessions, today = day(), placements = {}) {
  const cards = {},
    completed = new Set()
  let attempts = 0,
    correct = 0,
    recall = 0,
    remembered = 0
  const history = sessions.filter((s) => s.lang === course.id)
  for (const s of history) {
    if (s.unit !== null) completed.add(s.unit)
    for (const a of s.answers) {
      const old = cards[a.i],
        delayed = old && old.next <= s.date
      attempts++
      if (a.ok) correct++
      if (a.typed && delayed && old.last < s.date) {
        recall++
        if (a.ok) remembered++
      }
      if (old) old.last = s.date
      if (old && !delayed && a.ok) continue
      const level = a.ok ? Math.min((old?.level || 0) + 1, 5) : 0
      // Repeated misses shorten the next intervals. Independent writing rebuilds confidence.
      const lapses = a.ok
        ? Math.max(0, (old?.lapses || 0) - (a.typed && old?.level >= 1 ? 1 : 0))
        : Math.min(3, (old?.lapses || 0) + 1)
      const base = [0, 1, 3, 7, 14, 30][level]
      const interval =
        level < 2
          ? base
          : Math.max(1, Math.round(base * (1 - 0.2 * lapses) * (a.typed && level >= 3 ? 1.25 : 1)))
      cards[a.i] = { i: a.i, level, lapses, last: s.date, next: shift(s.date, interval) }
    }
  }
  const sorted = Object.values(cards).sort((a, b) => a.next.localeCompare(b.next) || a.level - b.level)
  const due = sorted.filter((x) => x.next <= today).map((x) => x.i)
  const start = placements[course.id] ?? 0
  const path = course.weeks ? coursePath(course, completed, history, start) : null
  const plan = course.sections ? studyPlan(course, { completed, history }, path ? 0 : start) : null
  const next =
    path && !path.finished
      ? path.next
      : plan
        ? (plan.next ?? -1)
        : course.units.findIndex((_, i) => !completed.has(i))
  return { path, plan, completed, cards, sorted, due, next, history, attempts, correct, recall, remembered }
}
export function normalize(value, id) {
  const text = value
    .normalize('NFC')
    .trim()
    .replace(/[.,!?¿¡。？！،؟।]/gu, '')
    .replace(/[’‘ʼ]/g, "'")
    .replace(/\s+/gu, ' ')
  return (id === 'tlh' ? text : text.toLocaleLowerCase(id === 'tr' || id === 'az' ? id : 'en')).trim()
}
export function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[j], copy[i]] = [copy[i], copy[j]]
  }
  return copy
}
export function options(course, index, side) {
  const start = index - (index % 4)
  const pool = shuffle(course.items.slice(start, start + 4))
  const labels = [course.items[index][side]]
  for (const x of pool) {
    if (labels.length >= 4) break
    if (!labels.includes(x[side])) labels.push(x[side])
  }
  if (labels.length < 4)
    for (const x of course.items) {
      if (!labels.includes(x[side])) labels.push(x[side])
      if (labels.length === 4) break
    }
  return shuffle(labels)
}
export function eligible(prefs, sessions, now) {
  const minutes = now.getHours() * 60 + now.getMinutes()
  const [h, m] = prefs.time.split(':').map(Number)
  const age = minutes - h * 60 - m
  return (
    age >= 0 && age < 60 && prefs.days.includes(now.getDay()) && !sessions.some((s) => s.date === day(now))
  )
}
export function message(course, sessions, now, follow = false, placements) {
  const state = analyze(course, sessions, day(now), placements)
  const { due, next } = state
  const target = recommendation(state, day(now))
  const { streak } = summary(sessions, day(now))
  const focus =
    target && target.action !== 'review'
      ? 'Try “' + (target.title || course.units[next][0]) + '”'
      : due.length
        ? 'Revisit ' + due.length + ' due ' + (due.length === 1 ? 'phrase' : 'phrases')
        : next >= 0
          ? 'Try “' + course.units[next][0] + '”'
          : 'Pick four phrases to review'
  const intro = streak
    ? 'You have a ' + streak + ' day streak.'
    : ['A little practice fits here.', 'Ready for a quick round?', 'Let’s try a few words together.'][
        now.getDate() % 3
      ]
  if (follow)
    return {
      subject: 'Still time for ' + course.name,
      body: 'One short round is enough. ' + focus + ' when you’re ready.',
    }
  return { subject: 'Time for ' + course.name, body: intro + ' ' + focus + ' today.' }
}
export function followThrough(notices, sessions) {
  const days = new Map()
  for (const n of notices) {
    if (!['shown', 'accepted'].includes(n.status)) continue
    const practiced = sessions.some((s) => s.ts >= n.ts && s.ts - n.ts <= 7200000)
    days.set(n.date, days.get(n.date) || practiced)
  }
  return { days: days.size, returns: [...days.values()].filter(Boolean).length }
}

// A second prompt is only meaningful after the first one was shown or accepted.
export function reminderStage(prefs, sessions, now, first) {
  if (!first) return eligible(prefs, sessions, now) ? 'first' : null
  if (!prefs.follow || !['shown', 'accepted'].includes(first.status) || first.date !== day(now)) return null
  const elapsed = (now.getTime() - first.ts) / 60000 - prefs.follow
  return elapsed >= 0 &&
    elapsed < 60 &&
    now.getHours() < 21 &&
    prefs.days.includes(now.getDay()) &&
    !sessions.some((s) => s.date === day(now))
    ? 'follow'
    : null
}
export function correction(c, i, input, expected) {
  const clean = (s) => normalize(s, c.id)
  const answer = clean(input),
    target = clean(expected)
  if (answer.normalize('NFD').replace(/\p{M}/gu, '') === target.normalize('NFD').replace(/\p{M}/gu, ''))
    return 'Check the accent marks. They can change the meaning.'
  const a = answer.split(' '),
    b = target.split(' ')
  if (a.slice().sort().join(' ') === b.slice().sort().join(' '))
    return 'You have the words. Compare their order with the example.'
  if (b.length > 1) {
    const j = b.findIndex((t, k) => a[k] !== t)
    if (j === -1) return 'The example ends sooner. Check the last few words.'
    if (!a[j]) return 'The next word in the example is “' + b[j] + '”.'
    return 'Compare word ' + (j + 1) + ' with “' + b[j] + '” in the example.'
  }
  return 'Compare the spelling, then say the whole word from memory.'
}
export function accepts(course, i, answer, expected, producing) {
  const choices = [expected, ...(producing ? course.variants?.[i] || [] : [])]
  return choices.some((text) => normalize(answer, course.id) === normalize(text, course.id))
}
