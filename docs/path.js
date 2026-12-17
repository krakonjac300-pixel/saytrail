export const stages = [
  'Foundations',
  'Daily life',
  'Cases in context',
  'People and time',
  'Telling stories',
  'Life in town',
  'Independent practice',
]
export const cardIds = (unit) => [0, 1, 2, 3].map((n) => unit * 4 + n)
export function scoreCheck(session) {
  const total =
    session.answers.filter((x) => x.ok).length + Number(session.test.reading) + Number(session.test.gap)
  return { total, passed: total >= 7 && session.test.reading }
}
export function coursePath(course, completed, history, start = 0) {
  const attempts = course.weeks.map(() => [])
  const repairs = new Set()
  for (const s of history) {
    if (s.test && attempts[s.test.week]) {
      attempts[s.test.week].push(s)
      repairs.delete(s.test.week)
    }
    if (s.repair !== undefined) repairs.add(s.repair)
  }
  let index = course.weeks.findIndex(
    (w, i) =>
      i >= start &&
      (!w.lessons.every((n) => completed.has(n)) || !attempts[i].some((s) => scoreCheck(s).passed)),
  )
  const finished = index < 0
  if (finished) index = course.weeks.length - 1
  const week = course.weeks[index]
  const next = week.lessons.find((n) => !completed.has(n)) ?? -1
  const last = attempts[index][attempts[index].length - 1]
  const repair = !!last && !scoreCheck(last).passed && !repairs.has(index)
  const learned = week.lessons.filter((n) => completed.has(n)).length
  const available = course.weeks
    .slice(0, index + 1)
    .flatMap((w) => w.lessons)
    .filter(
      (n) =>
        completed.has(n) || n === next || course.weeks.slice(0, start).some((w) => w.lessons.includes(n)),
    )
  const extra = course.units.findIndex((_, n) => n >= course.coreLength && !completed.has(n))
  return {
    extra,
    start,
    index,
    week,
    finished,
    attempts,
    last,
    repair,
    next,
    learned,
    available,
    passed: finished ? course.weeks.length : index,
  }
}

// Keep rounds short and let a learner move on even after a long break.
export function reviewPlan(stats, today) {
  const practiced = new Set(
    stats.history.filter((s) => s.date === today && s.review).flatMap((s) => s.answers.map((a) => a.i)),
  )
  const ordered = [...stats.due].sort(
    (a, b) => Number(stats.cards[a].level !== 0) - Number(stats.cards[b].level !== 0),
  )
  const remaining = ordered.filter((i) => !practiced.has(i)).slice(0, Math.max(0, 32 - practiced.size))
  return { batch: (remaining.length ? remaining : ordered).slice(0, 8), count: remaining.length }
}
export function recommendation(stats, today) {
  const path = stats.path
  if (!path || path.finished) {
    if (stats.due.length && reviewPlan(stats, today).count)
      return {
        action: 'review',
        title: 'Recall first',
        label: 'Start review',
        detail: 'Review missed items before the next lesson.',
      }
    if (stats.plan && !stats.plan.finished && stats.plan.next === undefined)
      return {
        action: 'guideCheck',
        title: 'Stage check',
        label: 'Check myself',
        detail: 'Recall eight items. Aim for seven without hints.',
      }
    if (!path) return null
  }
  if (path.finished && path.extra >= 0)
    return {
      action: 'unit:' + (stats.plan?.next ?? path.extra),
      title: 'Keep exploring',
      detail: 'Start a new topic from the lesson library.',
      label: 'Next lesson',
    }
  if (path.finished)
    return {
      action: 'review',
      title: 'Keep it fresh',
      detail: 'Your plan is complete. Return to your weakest items.',
      label: 'Review',
    }
  if (path.repair)
    return {
      action: 'repair',
      title: 'Try it again',
      detail: 'Practice the parts you missed before your next check.',
      label: 'Practice mistakes',
    }
  const { count, batch } = reviewPlan(stats, today)
  if (count)
    return {
      action: 'review',
      title: 'Recall first',
      detail: count + ' to review today. Start with ' + batch.length + ' from memory.',
      label: 'Start review',
    }
  if (path.next < 0)
    return {
      action: 'check',
      title: 'Week ' + (path.index + 1) + ' check',
      detail: 'Recall, grammar and a short text. Aim for 7 out of 8.',
      label: 'Check myself',
    }
  return { action: 'unit:' + path.next, title: null, label: 'Start lesson' }
}

// Use one unseen pick per lesson where possible. Bring weak material back before strong cards.
export function checkQueue(course, stats, random = Math.random) {
  const { index, week, attempts } = stats.path
  const previous = attempts[index]
  const pick = (pool) => {
    const weight = (i) => {
      const missed = stats.cards[i]?.level === 0
      const tested = previous.filter((s) => s.answers.some((a) => a.i === i)).length
      return (missed ? -10 : 0) + tested
    }
    const best = Math.min(...pool.map(weight))
    const ties = pool.filter((i) => weight(i) === best)
    return ties[Math.floor(random() * ties.length)]
  }
  const ids = week.lessons.map((unit) => pick(cardIds(unit)))
  const earlier = course.weeks.slice(stats.path.start ?? 0, index).flatMap((w) => w.lessons)
  const mixed = (earlier.length ? earlier : week.lessons).flatMap(cardIds).filter((i) => !ids.includes(i))
  ids.push(pick(mixed))
  const count = 2 + Math.floor(index / 8)
  const order = ids.map((i) => ({ i, position: random() })).sort((a, b) => a.position - b.position)
  return [
    ...order.map(({ i }, n) => ({ i, kind: n < count ? 'type' : n % 2 ? 'read' : 'produce' })),
    { kind: 'gap' },
    { kind: 'reading' },
  ]
}

export function repairQueue(path) {
  const failed = path.last
  const queue = failed.answers.filter((a) => !a.ok).map((a) => ({ i: a.i, kind: 'produce' }))
  if (!queue.length) queue.push({ i: failed.answers[0].i, kind: 'produce' })
  if (!failed.test.gap) queue.push({ kind: 'gap' })
  if (!failed.test.reading) queue.push({ kind: 'reading' })
  return queue
}

export function validPathSession(s, course) {
  if (s.test === undefined && s.repair === undefined) return true
  if (!course.weeks || s.unit !== null) return false
  if (s.repair !== undefined) return !s.test && Number.isInteger(s.repair) && !!course.weeks[s.repair]
  const check = s.test
  if (!check || !Number.isInteger(check.week) || !course.weeks[check.week]) return false
  const week = course.weeks[check.week]
  return (
    typeof check.reading === 'boolean' &&
    typeof check.gap === 'boolean' &&
    s.answers.length === 6 &&
    week.lessons.every((n) => s.answers.some((a) => Math.floor(a.i / 4) === n))
  )
}
