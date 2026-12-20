import { cardIds } from './path.js'
import { dialogues, focusNotes } from './dialogues.js'

const cache = new WeakMap()
export function guideBlocks(c) {
  if (cache.has(c)) return cache.get(c)
  // Rotate between topics so a beginner need not work through an entire dictionary section.
  const order = Array.from({ length: c.weeks ? 0 : c.coreLength }, (_, i) => i)
  const sections = c.sections.filter((s) => !s.focus).map((s) => ({ ...s }))
  for (let offset = 0; sections.some((s) => offset < s.total); offset++) {
    for (const s of sections) if (offset < s.total) order.push(s.start + offset)
  }
  const blocks = []
  for (let i = 0; i < order.length; i += 5) blocks.push(order.slice(i, i + 5))
  if (blocks.length > 1 && blocks.at(-1).length === 1) {
    const tail = blocks.pop()
    blocks.at(-1).push(...tail)
  }
  for (const s of c.sections.filter((s) => s.focus))
    blocks.push(Array.from({ length: s.total }, (_, i) => s.start + i))
  cache.set(c, blocks)
  return blocks
}
export function passedGuide(s) {
  return s.guide !== undefined && s.answers.length === 8 && s.answers.filter((x) => x.ok).length >= 7
}
export function studyPlan(c, stats, start = 0) {
  const blocks = guideBlocks(c)
  const passed = new Set(stats.history.filter(passedGuide).map((s) => s.guide))
  const index = blocks.findIndex(
    (ids, i) => i >= start && (!passed.has(i) || ids.some((n) => !stats.completed.has(n))),
  )
  if (index < 0) return { finished: true, blocks, index: blocks.length, start }
  const units = blocks[index]
  const next = units.find((n) => !stats.completed.has(n))
  const attempts = stats.history.filter((s) => s.guide === index)
  const last = attempts.at(-1)
  const misses = last?.answers.filter((a) => !a.ok) || []
  return {
    index,
    start,
    units,
    next,
    blocks,
    attempts,
    misses,
    done: units.filter((n) => stats.completed.has(n)).length,
  }
}
export function guideQuestions(plan, stats, shuffle) {
  const current = plan.units.flatMap(cardIds)
  const recent = plan.blocks
    .slice(Math.max(plan.index - 3, plan.start ?? 0), plan.index)
    .flat()
    .flatMap(cardIds)
  const frequency = new Map()
  for (const s of plan.attempts) for (const a of s.answers) frequency.set(a.i, (frequency.get(a.i) || 0) + 1)
  function pick(ids) {
    return shuffle(ids).sort(
      (a, b) =>
        (stats.cards[a]?.level || 0) - (stats.cards[b]?.level || 0) ||
        (frequency.get(a) || 0) - (frequency.get(b) || 0),
    )[0]
  }
  const selected = new Set(plan.units.map((n) => pick(cardIds(n))))
  if (recent.length) selected.add(pick(recent))
  while (selected.size < 8) selected.add(pick(current.filter((i) => !selected.has(i))))
  return shuffle([...selected])
}
export function coaching(c, unit) {
  if (unit >= c.focusStart) return c.units[unit][2]
  if (unit < c.coreLength)
    return (
      dialogues[c.id]?.note ||
      focusNotes[c.id] ||
      'Say each phrase aloud. Cover the text, recall it from the prompt and check yourself.'
    )
  const items = c.items.slice(unit * 4, unit * 4 + 4)
  if (items.some((x) => x.picture))
    return 'Name each picture without looking. Then describe one object to someone who cannot see it.'
  if (items.some((x) => x.source?.startsWith('T'))) {
    const question = items.find((x) => /[?？؟;]$/.test(x.word))
    return question
      ? 'Answer the question aloud. Change one detail and ask it back.'
      : 'Retell one line about yourself. Change the person, the time or the place.'
  }
  return 'Make a sentence with each word. Tomorrow, recall the words from their meanings before reading them again.'
}
export function weekReport(history, today, shift) {
  const window = history.filter((s) => s.date >= shift(today, -6) && s.date <= today)
  const answers = window.flatMap((s) => s.answers)
  return {
    days: new Set(window.map((s) => s.date)).size,
    lessons: new Set(window.filter((s) => s.unit !== null).map((s) => s.unit)).size,
    first: answers.length
      ? Math.round((100 * answers.filter((a) => a.ok).length) / answers.length) + '%'
      : 'No data',
    checks: window.filter((s) => s.guide !== undefined || s.test).length,
  }
}
