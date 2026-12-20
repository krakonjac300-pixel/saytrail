import { reading } from './reading.js'
import { catalog, flag, flags } from './catalog.js'
import { openAssessment } from './assessment.js'
import { transfer } from './transfer.js'
import { conversation, visitPlan, detailQuiz } from './conversation.js'
import { coaching, guideQuestions, weekReport } from './guide.js'
import { listener, compareWords } from './speaking.js'
import { clips, clipFor } from './speech.js'
import { compareVoice } from './recorder.js'
import { sourceNote, topicCheck } from './topics.js'
import { cardIds, reviewPlan, stages, checkQueue, repairQueue, scoreCheck, recommendation } from './path.js'
import { pronunciation, spokenText } from './speech.js'
import { makeEffects } from './effects.js'
import { phone, localRequest, authorize } from './phone.js'
import { scenes, calendar } from './scenes.js'
import { courses } from './courses.js'
import {
  day,
  shift,
  summary,
  correction,
  followThrough,
  analyze,
  shuffle,
  options,
  accepts,
  message,
} from './core.js'
const reader = listener(phone)
let stopChat
const web = window.saytrailWeb
const effects = makeEffects(phone)
const speech = pronunciation(phone, window, (msg) => {
  const status = document.querySelector('#voiceStatus')
  if (status) status.textContent = msg
  else toast(msg)
})
const $ = (s) => document.querySelector(s)
const app = $('#app'),
  modal = $('#modal')
const icon = (name, size = 21) =>
  `<svg class="icon" width="${size}" height="${size}" aria-hidden="true"><use href="./icons.svg#${name}"/></svg>`
const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const btn = (a, html, cls = '', label = '') =>
  `<button data-a="${a}" class="${cls}" ${label ? 'aria-label="' + esc(label) + '"' : ''}>${html}</button>`
const badge = (c) =>
  `<svg class="badge" aria-hidden="true" viewBox="0 0 640 480"><use href="./flags.svg#${flag(c.id)}"/></svg>`
const pages = {
  today: ['Today', 'house'],
  practice: ['Practice', 'layers'],
  book: ['Phrasebook', 'book-open'],
  progress: ['Progress', 'chart-column-big'],
}
const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's')
const closeButton = btn('close', icon('x'), 'square', 'Close')
let state,
  c,
  p,
  stats,
  global,
  route,
  round,
  toastTimer,
  onlySaved = false
function toast(msg) {
  $('#status').textContent = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => ($('#status').textContent = ''), 4500)
}
async function request(path, data) {
  if (web) return web.request(path, data)
  if (phone) return localRequest(path, data)
  const response = await fetch(
    '/' + path,
    data
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }
      : {},
  )
  if (!response.ok) throw Error('Could not save. Try again.')
  return response.json()
}
function sync(data) {
  state = data
  p = round ? { ...state.prefs, lang: round.lang } : state.prefs
  c = courses[p.lang]
  stats = analyze(c, state.sessions, state.date, p.placements)
  global = summary(state.sessions, state.date)
}
async function update(patch) {
  sync(await request('prefs', patch))
}
function dialog(title, content) {
  modal.innerHTML = `<header><h2>${title}</h2>${closeButton}</header>${content}`
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
function frame(content) {
  const flame = btn(
    'streak',
    icon('flame', 22) + '<b>' + global.streak + '</b>',
    'streak' + (global.done >= p.goal ? ' goalMet' : ''),
    'Streak, ' + plural(global.streak, 'day') + ', ' + global.done + ' of ' + p.goal + ' sessions today',
  )
  const mobileLogo = '<img src="./logo.svg" alt="">'
  const nav = Object.entries(pages)
    .map(
      ([id, [name, glyph]]) =>
        `<a href="#${id}" ${id === route ? 'aria-current="page"' : ''}>${icon(glyph, 22)}${name}</a>`,
    )
    .join('')
  app.innerHTML = `<aside><a class="brand" href="#today">${mobileLogo}Saytrail</a><nav>${nav}</nav>
 <div class="foot">${btn('reminders', icon('bell') + 'Reminders')}${btn('settings', icon('settings') + 'Settings')}</div></aside>
 <main><header class="top"><div><h1><img class="miniPip" src="./logo.svg" alt="Saytrail">${pages[route][0]}</h1><p><span class="phone-course">${c.name} · </span>${new Date().toLocaleDateString('en-US', { ...(innerWidth > 550 ? { weekday: 'long' } : {}), month: innerWidth > 550 ? 'long' : 'short', day: 'numeric' })}</p></div>
 <div class="actions">${flame}
 ${btn('languages', badge(c) + '<span>' + c.name + '</span>' + icon('chevron-down', 16), 'language', 'Switch language, ' + c.name)}
 ${btn('reminders', icon('bell'), 'square outline', 'Reminders')}${btn('settings', icon('settings'), 'square outline mobile', 'Settings')}</div></header>
 ${btn('streak', `<b>${global.done >= p.goal ? 'Goal reached' : global.done ? 'Keep going' : 'Daily goal'}</b><progress value="${Math.min(global.done, p.goal)}" max="${p.goal}"></progress><span>${global.done} / ${p.goal} today</span>`, 'goalStrip')}
 ${content}</main>`
}
function discussionLink() {
  const { due, last } = visitPlan(stats.history, state.date)
  return btn(
    'conversation',
    icon('messages-square', 22) +
      '<span class="grow"><b>' +
      (due ? 'One week later' : 'Conversation practice') +
      '</b><small>' +
      (due
        ? 'Try a new version without hints'
        : last
          ? 'Last time · ' + last.conversation.score + '/3 independent matches'
          : 'Listen, answer and try a follow-up') +
      '</small></span>' +
      icon('chevron-right', 18),
    'row explore',
  )
}
function placementLink() {
  const placed = !!p.placements?.[c.id]
  return btn(
    'placement',
    '<span class="tile">' +
      icon('map-pin', 22) +
      '</span><span class="grow"><b>' +
      (placed ? 'Retake placement' : 'Already know some ' + esc(c.name) + '?') +
      '</b><small>' +
      (placed ? 'Change your starting point' : 'Skip ahead with a placement test') +
      '</small></span>' +
      icon('chevron-right', 18),
    'row placementLink',
  )
}
function placement() {
  const course = c
  speech.stop()
  openAssessment({
    course,
    state,
    dialog,
    modal,
    esc,
    apply: async (start, reset) => {
      const snapshot = await request('placement', { lang: course.id, start, reset })
      sync(snapshot)
      home()
      window.scrollTo(0, 0)
      toast(reset ? 'Placement removed' : 'Starting point saved')
    },
  })
}
function guideCard(showCheck = true) {
  const { index, blocks, units, done, finished, next, misses } = stats.plan
  if (finished)
    return '<section class="panel"><h3>Study plan complete</h3><p>Keep revisiting missed items and try a conversation.</p></section>'
  return `<section class="panel guide">
    <div class="line"><small>STAGE ${index + 1} OF ${blocks.length}</small>${btn('plan', 'View plan', 'link')}</div>
    <h3>${next === undefined ? 'Ready to check yourself' : esc(c.units[next][0])}</h3>
    <div class="track">${units.map((n) => '<i class="' + (stats.completed.has(n) ? 'passed' : n === next ? 'here' : '') + '"></i>').join('')}</div>
    <p>${done} / ${units.length} lessons · ${misses.length ? misses.length + ' to revisit' : next === undefined ? 'Aim for 7 out of 8' : 'Then an eight-item check'}</p>
    ${showCheck && next === undefined ? btn('guideCheck', misses.length ? 'Retry stage check' : 'Check myself', 'outline wide') : ''}
  </section>`
}
function openPlan() {
  const { blocks, index } = stats.plan
  dialog(
    c.name + ' study plan',
    `<p>Complete one stage at a time. Pass with seven of eight on the first try, without hints. Missed answers return in practice. Explore lets you study ahead at any time.</p>
    ${blocks
      .map(
        (
          units,
          i,
        ) => `<details class="topic" ${i === index ? 'open' : ''}><summary><b>Stage ${i + 1}</b><small>${i < stats.plan.start ? 'Before placement' : i < index ? 'Passed' : i === index ? 'Current' : 'Later'}</small></summary>
    <div class="stack">${units.map((n) => lessonRow(c.units[n], n)).join('')}
    ${i === index && stats.plan.next === undefined ? btn('guideCheck', 'Check myself', 'primary wide') : ''}</div></details>`,
      )
      .join('')}`,
  )
  modal.querySelector('[open]')?.scrollIntoView({ block: 'nearest' })
}
function comprehension() {
  speech.stop()
  const quiz = detailQuiz(c, shuffle)
  const canPlay = !!voice()
  const transcript = quiz.lines
    .map((line) => '<p><bdi lang="' + c.tag + '">' + esc(line) + '</bdi></p>')
    .join('')
  dialog(
    'Listen for details',
    `
    <div id="detailQuiz">
    <p>${canPlay ? 'Listen first, or reveal the text.' : 'Read the lines, then answer from memory.'} This warm-up does not affect your score.</p>
    ${canPlay ? '<div class="actions"><button id="listenQuiz" class="primary">Listen</button><button id="slowQuiz" class="outline">Slow</button></div>' : ''}
    <details class="sample" ${canPlay ? '' : 'open'}><summary>Transcript</summary>${transcript}</details>
    <h3>${esc(quiz.question)}</h3>
    <div class="stack">${quiz.choices.map((x) => '<button class="outline">' + esc(x) + '</button>').join('')}</div>
    <div role="status" id="detailResult"></div></div>`,
  )
  const panel = $('#detailQuiz')
  function play(slow, n = 0) {
    speech.play(c, quiz.lines[n], slow, (ok) => {
      if (ok && n + 1 < quiz.lines.length && panel.isConnected && modal.open && !document.hidden)
        play(slow, n + 1)
    })
  }
  if (canPlay) {
    $('#listenQuiz').onclick = () => play(false)
    $('#slowQuiz').onclick = () => play(true)
  }
  panel.querySelectorAll('.stack button').forEach((button, i) => {
    button.onclick = () => {
      speech.stop()
      const passed = quiz.choices[i] === quiz.answer
      effects.cue(passed ? 'correct' : 'retry')
      panel.querySelectorAll('.stack button').forEach((b) => (b.disabled = true))
      const result = $('#detailResult')
      result.innerHTML =
        '<div class="sample"><b>' +
        (passed ? 'Correct! ' : 'Answer · ') +
        esc(quiz.answer) +
        '</b><p>' +
        esc(quiz.note) +
        '</p></div>' +
        btn('detailsQuiz', 'Try another', 'primary wide')
      result.scrollIntoView({ block: 'nearest' })
    }
  })
}
function recordedExamples() {
  dialog(
    'Recorded examples',
    `<p>${c.name} · ${clips(c).length} contributor recordings. Choose Automatic for these examples. Other items use a device voice when available.</p>
    <div class="stack" id="recordedList">${clips(c)
      .map((clip) => phrase(c.items[clip.i]))
      .join('')}</div>`,
  )
}
function canHear(i) {
  const cfg = speech.choices(c)
  return !!cfg.voice || (cfg.selection === 'auto' && !!clipFor(c, c.items[i]?.word))
}
function talk() {
  const lang = c.id
  const id = phone ? phone.newId() : crypto.randomUUID()
  stopChat?.()
  stopChat = conversation({
    c,
    stats,
    today: state.date,
    dialog,
    modal,
    esc,
    btn,
    reader,
    speak: speakText,
    stop: () => speech.stop(),
    save: async (result) => {
      const snapshot = await request('lesson', { id, lang, unit: null, answers: [], conversation: result })
      sync(snapshot)
      modal.close()
      render()
      toast('Conversation saved.')
    },
  })
}
function browseLink() {
  const count = c.units.length
  return btn(
    'all',
    icon('book-open', 22) +
      '<span class="grow"><b>Explore ' +
      count +
      ' lessons</b><small>' +
      (c.weeks
        ? c.coreLength + ' guided · ' + (count - c.coreLength) + ' extra lessons'
        : c.items.length + ' words and phrases · Browse by topic') +
      '</small></span>' +
      icon('chevron-right', 18),
    'row explore',
  )
}
function browseLessons() {
  dialog(
    c.name + ' lessons',
    `<p>${stats.completed.size} of ${c.units.length} lessons complete · ${c.items.length} words and phrases</p>
  <input id="findLesson" type="search" aria-label="Search lessons" placeholder="Search a topic, word or phrase">
  <div id="matches"></div><details class="credits"><summary>About these lessons</summary>
  <p>Extra lessons are practice material. Translations and voices may vary. Open a word to see its source. Tatoeba sentences are credited by author and ID, including pairs from ManyThings.org/anki by Charles Kelly. CC BY 2.0 FR · https://creativecommons.org/licenses/by/2.0/fr/</p>
  <p>Wiktionary glosses adapted via Kaikki are CC BY-SA 4.0 · https://creativecommons.org/licenses/by-sa/4.0/</p>
  <p>Picture and calendar vocabulary uses Unicode CLDR 48. © 2019-2025 Unicode, Inc. Unicode License v3. Full notice in the bundled library.</p></details>`,
  )
  function fill() {
    const q = $('#findLesson').value.trim().toLowerCase()
    const sections = [
      { name: c.weeks ? 'Guided course' : 'Getting started', start: 0, total: c.coreLength },
      ...c.sections,
    ]
    const results = sections
      .map(({ name, start, total }, index) => {
        const ids = Array.from({ length: total }, (_, n) => n + start)
        const hits = ids.filter(
          (n) =>
            !q ||
            c.units[n][0].toLowerCase().includes(q) ||
            c.items.slice(n * 4, n * 4 + 4).some((x) => (x.word + ' ' + x.hint).toLowerCase().includes(q)),
        )
        if (!hits.length) return ''
        const done = ids.filter((n) => stats.completed.has(n)).length
        const first = c.items[start * 4]
        const open = q || (ids.includes(stats.next) && !c.weeks)
        const lessons =
          !index && c.weeks
            ? btn('map', 'Open 28-week plan', 'outline wide') +
              (q
                ? hits
                    .map((n) => {
                      const week = c.weeks.findIndex((w) => w.lessons.includes(n))
                      const available = stats.path.available.includes(n)
                      return `<button class="row" data-a="unit:${n}" ${available ? '' : 'disabled'}><span class="grow"><b>${esc(c.units[n][0])}</b><small>Week ${week + 1} · ${available ? (stats.completed.has(n) ? 'Complete' : 'Ready') : 'Locked'}</small></span></button>`
                    })
                    .join('')
                : '')
            : hits.map((n) => lessonRow(c.units[n], n)).join('')
        return `<details class="topic" ${open ? 'open' : ''}>
      <summary><span aria-hidden="true">${first.picture || icon(index ? 'layers' : 'book-open', 18)}</span><b>${name}</b><small>${done} / ${total}</small></summary>
      <div class="stack">${lessons}
      ${index && done ? btn('quiz:' + (index - 1), 'Check my recall · ' + Math.min(done * 4, 8) + ' items', 'outline wide') : ''}</div></details>`
      })
      .join('')
    $('#matches').innerHTML = results || '<p>No matching lessons. Try another word.</p>'
  }
  $('#findLesson').oninput = fill
  fill()
}
function lessonRow([title, glyph], n) {
  const done = stats.completed.has(n)
  return btn(
    'unit:' + n,
    `<span class="tile tone${n % 5}">${icon(glyph, 24)}</span><span class="grow"><b>${title}</b><small>Lesson ${n + 1} &nbsp;·&nbsp; ${n >= c.coreLength ? esc(c.units[n][2]) : '4 items'}</small></span>${done ? '<span class="green">' + icon('circle-check') + ' Complete</span>' : n === stats.next ? '<span class="tag">Up next</span>' : ''}${icon('chevron-right', 18)}`,
    'row lesson',
  )
}
function week() {
  const start = shift(state.date, -((new Date(state.date + 'T12:00:00').getDay() + 6) % 7))
  return `<div class="week">${[...'MTWTFSS']
    .map((l, i) => {
      const d = shift(start, i),
        met = global.counts[d] > 0,
        rest = global.rests.includes(d)
      return `<div class="${d === state.date ? 'current' : ''}" title="${d}"><small>${l}</small><span class="${met ? 'met' : ''}">${met ? icon('check', 15) : rest ? '★' : ''}</span></div>`
    })
    .join('')}</div>`
}
function accountability() {
  const { days, best, streak, done, protection } = global
  const message =
    done >= p.goal
      ? 'Daily goal complete. Come back tomorrow.'
      : done
        ? 'Your streak is safe. Finish ' + plural(p.goal - done, 'session') + ' to reach your goal.'
        : streak
          ? 'Finish one session today to keep your streak.'
          : 'Complete a session to start your streak.'
  const challenge =
    `I practiced on ${days} of the last 7 days in Saytrail. Join me for a 5-day challenge this week! https://krakonjac300-pixel.github.io/saytrail/` +
    (flags[c.id] ? '#placement-' + c.id : '')
  dialog(
    'Your streak',
    `<section class="habit"><b>${icon('flame', 24)} ${plural(streak, 'day')} · Best ${best}</b><p>${message}</p>${btn('practiceNow', stats.due.length ? 'Review due phrases' : 'Practice now', 'primary')}</section>
 ${daily()}
 <h3>Weekly challenge · ${Math.min(5, days)}/5</h3><p>${days >= 5 ? 'Challenge complete!' : 'Practice on five different days.'} You practiced on ${plural(days, 'day')} in the last seven.</p>
 <h3>${protection ? '★ Rest day ready' : 7 - (streak % 7) + ' more practice days to earn a rest'}</h3>
 <p>Every seven practice days in a streak earn one automatic rest day. You can hold one. A star marks a protected day. Only practice days increase your streak.</p>
 ${btn('reminders', icon('bell', 17) + ' Set reminders', 'outline')}
 <details><summary>Challenge a friend</summary><p>Share your weekly count and a course link. Your history stays private.</p><textarea id="invite" readonly rows="4">${esc(challenge)}</textarea><button id="sendInvite" class="outline">Share or copy</button><p role="status" id="inviteStatus"></p></details>`,
  )
  $('#sendInvite').onclick = async () => {
    try {
      if (navigator.share) await navigator.share({ text: challenge })
      else {
        await navigator.clipboard.writeText(challenge)
        $('#inviteStatus').textContent = 'Copied. Paste into your chat.'
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        $('#invite').select()
        $('#inviteStatus').textContent = 'Copy the selected invitation to share it.'
      }
    }
  }
}
function daily() {
  const fraction = Math.min(global.done / p.goal, 1)
  return `<section class="panel"><div class="line"><h3>Daily goal</h3>${btn('settings', icon('pencil-line', 17), 'quiet', 'Change goal')}</div>
 <div class="goal"><div class="ring" style="--pct:${fraction * 100}%">${icon(fraction === 1 ? 'check' : 'target', 28)}</div>
 <div><strong>${global.done} <em>/ ${p.goal}</em></strong><p>Lesson${p.goal === 1 ? '' : 's'} today</p></div></div>
 <div class="line"><b>This week</b><span class="streak">${icon('flame', 17)}${plural(global.streak, 'day')}</span></div>${week()}</section>`
}
function today() {
  if (stats.path) return pathToday()
  const target = recommendation(stats, state.date)
  const i = stats.next,
    finished = i < 0
  const [title, , desc] = finished
    ? [
        'You did it!',
        '',
        stats.completed.size +
          ' of ' +
          c.units.length +
          ' lessons completed. Explore any topics you skipped.',
      ]
    : c.units[i]
  return `<section class="hero"><div class="copy"><div class="kicker">${icon('book-open', 16)} ${!stats.plan.finished ? 'STAGE ' + (stats.plan.index + 1) : finished ? 'PLAN COMPLETE' : 'LESSON ' + (i + 1) + ' OF ' + c.units.length}</div>
 <h2>${target?.title || title}</h2><p>${esc(target?.detail || desc)}</p>
 ${btn(target?.action || (finished ? 'review' : 'unit:' + i), (target?.label || (finished ? 'Review phrases' : 'Start lesson')) + icon('arrow-right', 19), 'primary')}</div></section>
 <div class="columns"><section>${guideCard(target?.action !== 'guideCheck')}<div class="line sectionhead"><h2>Your lessons</h2>${btn('all', 'View all ' + icon('chevron-right', 15), 'link')}</div>
 <div class="stack">${(stats.plan.units || stats.plan.blocks.at(-1))
   .map((n) => lessonRow(c.units[n], n))
   .join('')}</div></section>
 <div class="stack">${browseLink()}${discussionLink()}${daily()}
 ${btn('review', icon('layers', 24) + '<span class="grow"><b>Quick review</b><small>' + (stats.due.length ? stats.due.length + ' due now' : 'Practice four phrases') + '</small></span>' + icon('arrow-right', 18), 'row review')}</div></div>`
}
function practice() {
  const modes = [
    [
      'review',
      'layers',
      'Smart review',
      stats.due.length
        ? stats.due.length + ' due. Missed items first.'
        : 'Mix four phrases in both directions.',
    ],
    ['typing', 'keyboard', 'Write from memory', 'Type the target phrase without a hint.'],
    [
      'listen',
      'headphones',
      'Listening',
      voice() || clips(c).length
        ? 'Match a spoken phrase to its meaning.'
        : 'Requires a matching device voice.',
    ],
    ['saved', 'bookmark', 'Saved phrases', 'Practice your bookmarked items.'],
    ['weak', 'rotate-ccw', 'Mistakes', 'Return to phrases you missed.'],
    [
      'random',
      'shuffle',
      'Surprise me',
      stats.path ? 'Mix open lessons and library items.' : 'Draw from the whole course.',
    ],
  ]
  const real = scenes(c).filter(([id]) => !stats.path || stats.path.available.includes(id / 4))
  const cases = real.length
    ? '<h2>Real-life practice</h2><div class="grid">' +
      real
        .map(([id, name]) =>
          btn(
            'scene:' + id,
            icon('messages-square', 19) + '<span class="grow">' + name + '</span>' + icon('arrow-right', 17),
            'row',
          ),
        )
        .join('') +
      '</div>'
    : ''
  return (
    discussionLink() +
    btn(
      'read',
      icon('book-open', 22) +
        '<span class="grow"><b>Read and listen</b><small>' +
        (['sl', 'de'].includes(c.id)
          ? 'Try a story or paste your own text'
          : 'Paste your own text for offline reading') +
        '</small></span>' +
        icon('chevron-right', 18),
      'row',
    ) +
    btn(
      'detailsQuiz',
      icon('headphones', 22) +
        '<span class="grow"><b>Listen for details</b><small>Try a short listening or reading challenge</small></span>' +
        icon('chevron-right', 18),
      'row',
    ) +
    browseLink() +
    (stats.path ? '<h3>Extra lessons</h3>' : '') +
    guideCard() +
    (clips(c).length
      ? btn(
          'clips',
          icon('headphones', 20) +
            '<span class="grow"><b>Recorded examples</b><small>' +
            clips(c).length +
            ' contributor recordings</small></span>' +
            icon('chevron-right', 18),
          'row explore',
        )
      : '') +
    voiceSummary() +
    '<h2>Choose a session</h2><div class="grid">' +
    modes
      .map(([a, g, t, s], i) =>
        btn(a, `<span class="tile tone${i % 5}">${icon(g, 26)}</span><h3>${t}</h3><p>${s}</p>`, 'panel mode'),
      )
      .join('') +
    '</div>' +
    cases +
    (stats.path ? trailHeader() + weekLessons(stats.path.index) : '')
  )
}
function progress() {
  const report = weekReport(stats.history, state.date, shift)
  const talks = stats.history.filter((s) => s.conversation)
  const talkScore = talks.at(-1)?.conversation
  const delayed = talks.find((s) => s.conversation.delayed)
  const comparison = delayed
    ? '<p>Conversation matches without help · First attempt ' +
      talks[0].conversation.score +
      '/3 · Follow-up ' +
      delayed.conversation.score +
      '/3</p>'
    : talkScore
      ? '<p>Try a follow-up from ' + shift(talks[0].date, 7) + '.</p>'
      : ''
  const response = followThrough(state.notices, state.sessions)
  const upcoming = stats.sorted
    .slice(0, 5)
    .map(
      (card) =>
        '<div class="line upcoming"><bdi>' +
        esc(c.items[card.i].word) +
        '</bdi><small>' +
        (card.next <= state.date ? 'Due now' : card.next) +
        '</small></div>',
    )
    .join('')
  const plan =
    '<div class="stack">' +
    `<section class="panel"><h3>Last seven days · ${c.name}</h3><p>${report.days} practice days · ${report.lessons} lessons · ${report.checks} checks</p><p>${report.first === 'No data' ? 'Complete a lesson to see first-try accuracy.' : report.first + ' correct on the first try'}</p><p>${talkScore ? 'Last conversation · ' + talkScore.score + '/3 matched independently' : 'Try a conversation to test yourself.'}</p>${comparison}${discussionLink()}</section>` +
    daily() +
    '<section class="panel"><h3>Next reviews</h3>' +
    (upcoming || '<p>Your first review appears after a session.</p>') +
    '</section>' +
    (web
      ? '<section class="panel"><h3>Practice reminders</h3><p>Set a repeating reminder in your calendar.</p>' +
        btn('reminders', 'Choose days', 'link') +
        '</section>'
      : '<section class="panel"><h3>Reminder follow-through</h3><p>' +
        (response.days
          ? 'You practiced within two hours on ' +
            response.returns +
            ' of ' +
            response.days +
            ' reminder days. Based on recent browser alerts and accepted email requests across all courses.'
          : 'Your recent reminders and practice within two hours will appear here.') +
        '</p></section>') +
    '</div>'
  const pct = (n, total) => (total ? Math.round((n * 100) / total) + '%' : 'No data')
  const rows = [
    ['Course coverage', stats.sorted.length + ' / ' + c.items.length, 'Phrases studied in ' + c.name],
    ['First try', pct(stats.correct, stats.attempts), 'Across all ' + c.name + ' exercises'],
    [
      'Delayed recall',
      pct(stats.remembered, stats.recall),
      'Typed correctly when due, across ' + plural(stats.recall, 'attempt'),
    ],
  ]
  return `${stats.path ? trailHeader() : ''}<div class="grid">${rows.map(([t, v, d]) => `<div class="panel"><b>${t}</b><h2>${v}</h2><p>${d}</p></div>`).join('')}</div>
 <div class="columns"><section><h2>Recent sessions</h2><div class="stack">${
   stats.history
     .slice(-20)
     .reverse()
     .map(
       (s) =>
         `<div class="row"><span class="tile tone0">${icon('check')}</span><div class="grow"><b>${s.conversation ? 'Conversation' : s.guide !== undefined ? 'Stage ' + esc(String(s.guide + 1)) + ' check' : s.test ? 'Week ' + (s.test.week + 1) + ' check' : s.repair !== undefined ? 'Checkpoint review' : s.unit === null ? 'Practice' : c.units[s.unit][0]}</b><small>${s.date}</small></div>${s.conversation ? s.conversation.score + '/3' : s.test ? scoreCheck(s).total + '/8' : s.answers.filter((a) => a.ok).length + '/' + s.answers.length + ' first try'}</div>`,
     )
     .join('') || '<p>Finish a lesson to see it here.</p>'
 }</div></section>${plan}</div>`
}
const key = (i) => p.lang + ':' + i
const saved = (i) => p.saved.includes(key(i))
function sound(i, audio = voice()) {
  return audio || canHear(i) ? btn('sound:' + i, icon('volume-2', 19), 'quiet', 'Hear phrase') : ''
}
function saveButton(i) {
  return btn(
    'save:' + i,
    icon('bookmark', 19),
    'quiet ' + (saved(i) ? 'marked' : ''),
    saved(i) ? 'Remove bookmark' : 'Save phrase',
  )
}
function phrase(x, audio = voice()) {
  return `<div class="row phrase">${x.picture ? '<span class="picture" aria-hidden="true">' + x.picture + '</span>' : ''}${sound(x.i, audio)}<button class="grow checkVoice" data-a="pronounce:${x.i}" aria-label="Pronunciation for ${esc(x.word)}"><b dir="auto" lang="${c.tag}">${esc(x.word)}</b><small dir="auto">${esc(x.hint)}</small></button>${saveButton(x.i)}</div>`
}
let bookLimit = 40
function filterBook(limit = 40) {
  bookLimit = limit
  const audio = voice()
  const query = $('#query').value.toLowerCase().trim()
  const matches = c.items.filter(
    (x) => (!onlySaved || saved(x.i)) && (x.word + ' ' + x.hint).toLowerCase().includes(query),
  )
  $('#results').innerHTML =
    matches
      .slice(0, limit)
      .map((x) => phrase(x, audio))
      .join('') +
      (matches.length > limit
        ? btn('more', 'Show more (' + (matches.length - limit) + ' left)', 'outline wide')
        : '') || '<p>No matching phrases. Try another search or change the filter.</p>'
}
function render() {
  route = Object.prototype.hasOwnProperty.call(pages, location.hash.slice(1))
    ? location.hash.slice(1)
    : 'today'
  document.title = pages[route][0] + ' | Saytrail'
  if (route === 'book') {
    frame(
      `<div class="actions filters"><input type="search" id="query" placeholder="Search phrases" aria-label="Search phrases">${btn('filter', icon('bookmark', 17) + ' Saved', 'outline ' + (onlySaved ? 'marked' : ''))}</div><div id="results" class="grid"></div>`,
    )
    filterBook()
    $('#query').oninput = () => filterBook()
  } else
    frame(
      (route === 'today' || route === 'practice' ? placementLink() : '') +
        { today, practice, progress }[route](),
    )
  if (location.hash === '#reminders') reminders()
  if (location.hash === '#resume') resume()
}
function resume() {
  history.replaceState(null, '', '#today')
  const action = recommendation(stats, state.date)?.action
  if (action) return act(...action.split(':'))
  if (stats.next < 0) begin('review')
  else begin('unit', stats.next)
}
function languages() {
  dialog(
    'Choose a language',
    `<input type="search" id="langquery" placeholder="Search ${Object.keys(flags).length} languages" aria-label="Search languages"><div id="regions" aria-label="Jump to region"></div><div id="langresults"></div>`,
  )
  const filter = () => {
    const groups = catalog(courses, state, $('#langquery').value)
    $('#regions').innerHTML =
      groups.length > 1
        ? groups
            .map(
              ({ name }, i) =>
                '<button data-region="' +
                i +
                '">' +
                name.replace(' languages', '').replace(' courses', '') +
                '</button>',
            )
            .join('')
        : ''
    $('#regions').onclick = (e) => {
      const index = e.target.closest('button')?.dataset.region
      if (index !== undefined)
        $('#langresults').querySelectorAll('h3')[index].scrollIntoView({ block: 'start' })
    }
    $('#langresults').innerHTML =
      groups
        .map(
          ({ name, rows }) =>
            `<h3>${name} <small>${rows.length}</small></h3>` +
            rows
              .map((x) =>
                btn(
                  'lang:' + x.id,
                  badge(x) +
                    '<span class="grow"><b>' +
                    x.name +
                    '</b><small>' +
                    (x.starter ? 'Starter · ' : '') +
                    x.units.length +
                    ' lessons · ' +
                    (x.id === 'en' ? 'Spanish' : 'English') +
                    ' prompts</small></span>' +
                    (c === x ? icon('check') : ''),
                  'row' + (c === x ? ' chosen' : ''),
                ),
              )
              .join(''),
        )
        .join('') || '<p role="status">No matches. Try the language name or code.</p>'
  }
  $('#langquery').oninput = filter
  filter()
}
function feedbackSettings() {
  const reduced = effects.refresh()
  const controls = [
    ['sound', 'volume-2', 'Sound effects', 'Chimes for answers and milestones'],
    ['haptic', 'phone', 'Vibration', 'Uses your phone’s touch feedback settings'],
    [
      'motion',
      'sparkle',
      'Animations',
      reduced ? 'Paused by your device’s motion settings' : 'Pip, progress and celebrations',
    ],
  ]
  return (
    '<h3>Lesson effects</h3><div class="effectControls">' +
    controls
      .filter(([key]) => effects.supported[key])
      .map(
        ([key, glyph, title, hint]) =>
          '<label>' +
          icon(glyph, 20) +
          '<span class="grow">' +
          title +
          '<small>' +
          hint +
          '</small></span><input type="checkbox" role="switch" aria-label="' +
          title +
          '" data-effect="' +
          key +
          '" ' +
          (effects.enabled[key] ? 'checked' : '') +
          '></label>',
      )
      .join('') +
    '</div>' +
    btn('preview', '<img src="./pip.svg" alt="">Try effects', 'outline preview') +
    '<span class="previewStatus" role="status"></span>'
  )
}
function settings() {
  dialog(
    'Learning settings',
    `${voiceSummary()}${web ? web.installGuide : ''}${feedbackSettings()}<h3>Daily goal</h3><p>One finished lesson or practice session counts once. Your streak needs one session per day.</p><div class="actions goals">${[1, 2, 3, 5].map((n) => btn('goal:' + n, plural(n, 'lesson'), n === p.goal ? 'selected' : 'outline')).join('')}</div>

 <h3>Your data</h3><small>Saytrail 1.8.0 · ${c.units.length} ${c.name} lessons</small><p>Move placement, completed sessions and bookmarks between devices with a JSON backup. Your reminders, audio clips and voice choices stay on this device.</p>${btn('export', icon('download', 18) + ' Export progress', 'outline')} ${btn('restore', 'Import backup', 'outline')}<p role="status" id="fileStatus"></p> ${btn('reminders', 'Reminders', 'outline')}`,
  )
}
function reminders() {
  if (web) {
    dialog(
      'Calendar reminders',
      `<p>Pick your study days, then import the downloaded schedule into your calendar. Calendar alerts run independently of your lessons. Change or remove them in your calendar.</p>
    <form id="schedule"><label>Practice time<input type="time" required value="${p.time}" name="time"></label>
    <div class="days">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((x, i) => `<label><input type="checkbox" name="days" value="${(i + 1) % 7}" ${p.days.includes((i + 1) % 7) ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div>
    <p id="warning" role="alert"></p></form>${btn('calendar', icon('download', 18) + ' Download schedule', 'primary wide')}`,
    )
    $('#schedule').onsubmit = (e) => {
      e.preventDefault()
      act('calendar').catch((err) => toast(err.message))
    }
    return
  }
  const last = state.notices.find((n) => n.channel.startsWith('email'))
  const enabled = phone ? phone.allowed() : 'Notification' in window && Notification.permission === 'granted'
  dialog(
    'Reminders',
    `<form id="schedule">
 <div class="notice-preview"><img src="./logo.png" width="48" height="48" alt="Pip"><div><small>Saytrail · Preview</small><b id="sample-title"></b><span id="sample-body"></span></div></div>
 <label class="channel"><input type="checkbox" name="desktop" ${p.desktop ? 'checked' : ''}>${phone ? 'Phone reminders' : 'Browser reminders'}</label>
 <p>${phone ? 'Android delivers these even with the app closed. Battery settings may delay alerts.' : 'Keep a tab open for desktop alerts.'} ${p.desktop && !enabled ? 'Notifications are blocked on this device.' : ''}</p>
 <div class="actions">${btn('test', icon('bell', 16) + ' Test notification', 'outline')}${phone ? btn('osSettings', 'Android settings', 'link') : ''}</div>
 <div id="testResult" role="status"></div>
 ${
   phone
     ? ''
     : `<label class="channel"><input type="checkbox" name="email" ${p.email ? 'checked' : ''} ${state.mailReady || p.email ? '' : 'disabled'}>Email reminders</label>
 <p>${state.mailReady ? 'Goes to your configured inbox while the server is on.' : 'Connect Resend in the local server settings to enable email.'}${last ? ' Last request ' + last.date + ' (' + last.status + ').' : ''}</p>`
 }
 <label>Practice time<input type="time" required value="${p.time}" name="time"></label>
 <div class="days">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((x, i) => `<label><input type="checkbox" name="days" value="${(i + 1) % 7}" ${p.days.includes((i + 1) % 7) ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div>
 <label>One follow-up<select name="follow">${[0, 60, 120, 180].map((n) => `<option value="${n}" ${p.follow === n ? 'selected' : ''}>${n ? 'After ' + plural(n / 60, 'hour') : 'Off'}</option>`).join('')}</select></label>
 <p id="timing"></p><p id="warning" role="alert"></p>
 <button class="primary wide">Save reminders</button></form>
 ${phone ? '' : '<hr><h3>Calendar backup</h3><p>Imported calendar alerts are independent. They cannot detect practice. Manage them in your calendar.</p>' + btn('calendar', icon('download', 18) + ' Download schedule', 'outline')}`,
  )
  const form = $('#schedule')
  form.querySelector('[data-a="test"]').type = 'button'
  if (phone) form.querySelector('[data-a="osSettings"]').type = 'button'
  function preview() {
    const data = new FormData(form),
      follow = +data.get('follow'),
      time = data.get('time')
    const [h, m] = time.split(':').map(Number)
    const minutes = h * 60 + m + follow
    const fmt = (n) => String(n).padStart(2, '0')
    const info = follow
      ? minutes >= 1260
        ? 'Follow-ups stop at 21:00. Choose an earlier time to get one.'
        : 'Follow-up around ' +
          fmt(Math.floor(minutes / 60)) +
          ':' +
          fmt(minutes % 60) +
          ' only if you haven’t practiced.'
      : 'No follow-up.'
    const msg = message(c, state.sessions, new Date(), false, p.placements)
    $('#sample-title').textContent = msg.subject
    $('#sample-body').textContent = msg.body
    $('#timing').textContent =
      info +
      ' Any completed session silences Saytrail until tomorrow. Times follow ' +
      Intl.DateTimeFormat().resolvedOptions().timeZone +
      '.'
  }
  form.onchange = preview
  preview()
  form.onsubmit = async (e) => {
    e.preventDefault()
    const data = new FormData(form),
      days = data.getAll('days').map(Number),
      desktop = data.has('desktop')
    try {
      if (!days.length) throw Error('Select at least one day.')
      if (desktop) await allowNotifications()
      const patch = { time: data.get('time'), days, follow: +data.get('follow') }
      if (desktop !== p.desktop) patch.desktop = desktop
      if (!phone && data.has('email') !== p.email) patch.email = data.has('email')
      await update(patch)
      modal.close()
      toast(desktop || p.email ? 'Reminders saved' : 'Reminders off')
      notify().catch(() => toast('Could not show a reminder.'))
    } catch (err) {
      $('#warning').textContent = err.message
    }
  }
}
async function allowNotifications() {
  if (phone) return authorize()
  if (!('Notification' in window) || (await Notification.requestPermission()) !== 'granted')
    throw Error('Allow notifications in your browser settings first.')
}
async function testNotification() {
  const result = $('#testResult')
  try {
    await allowNotifications()
    const msg = message(c, state.sessions, new Date(), false, p.placements)
    if (phone) {
      if (!phone.testNotice(msg.subject, msg.body)) throw Error('Check Android notification settings.')
    } else {
      const note = desktopNotice(msg)
      note.onerror = () => {
        result.textContent = 'Could not display a notification. Check device settings.'
      }
    }
    result.textContent = 'Test sent to this device. Your schedule is unchanged.'
  } catch (err) {
    result.textContent = err.message
  }
}
function desktopNotice(msg) {
  const note = new Notification(msg.subject, {
    body: msg.body,
    icon: './logo.png',
    badge: './badge.png',
    tag: 'saytrail-practice',
  })
  note.onclick = () => {
    window.focus()
    if (!round || round.phase === 'done') location.hash = 'resume'
    note.close()
  }
  return note
}
function voice() {
  return speech.choices(c).voice
}
function speak(i, slow = false) {
  speakText(c.items[i].word, slow)
}
function listenThrough() {
  const control = $('[data-a="listenAll"]')
  if (control.dataset.active) return speech.stop()
  effects.silence()
  const rows = [...app.querySelectorAll('.phrase')]
  const ids = round.ids
  const initial = control.innerHTML
  control.dataset.active = 'true'
  function playAt(n) {
    const row = rows[n]
    row.classList.add('speaking')
    control.textContent = 'Stop · ' + (n + 1) + ' of ' + ids.length
    speech.play(c, c.items[ids[n]].word, false, (ok) => {
      row.classList.remove('speaking')
      if (ok && n + 1 < ids.length && control.isConnected && !document.hidden) playAt(n + 1)
      else {
        delete control.dataset.active
        control.innerHTML = initial
      }
    })
  }
  playAt(0)
}
function speakText(text, slow = false, privateReply = false) {
  if (privateReply && (!voice() || voice().online || document.hidden)) return
  reader.cancel()
  comparison?.stop()
  effects.silence()
  speech.play(c, text, slow)
}
function voiceSummary() {
  const v = voice()
  return btn(
    'pronounce',
    icon('headphones', 21) +
      '<span class="grow">Pronunciation<small>' +
      esc(v ? v.name + ' · ' + v.lang : 'Choose a voice for ' + c.name) +
      '</small></span>' +
      icon('chevron-right', 18),
    'row voiceLink',
  )
}
function refreshRows() {
  const v = voice()
  if (round) {
    for (const row of app.querySelectorAll('.phrase')) {
      const id = row.querySelector('.checkVoice')?.dataset.a.split(':')[1]
      if (id !== undefined) row.outerHTML = phrase(c.items[id], v)
    }
  } else if (route === 'practice') frame(placementLink() + practice())
  else if (route === 'book' && $('#query')) filterBook(bookLimit)
}
function refreshVoices() {
  speech.refresh()
  refreshRows()
  if ($('#speechPanel')) return showVoices()
  if (modal.open) {
    const summary = modal.querySelector('.voiceLink')
    if (summary) summary.outerHTML = voiceSummary()
  }
}
let sampleIndex = 0,
  comparison
function showVoices() {
  const previous = $('#speechPanel .recordPanel')
  const reuse = previous && previous.dataset.example === c.id + ':' + sampleIndex
  if (!reuse) {
    reader.cancel()
    comparison?.close()
  }
  const { list, selection, voice: chosen } = speech.choices(c)
  const automatic = list.find((v) => !v.online)
  const missing = selection !== 'off' && selection !== 'auto' && !chosen
  const options = list
    .map(
      (v, i) =>
        '<option value="' +
        i +
        '" ' +
        (selection === v.id ? 'selected' : '') +
        '>' +
        esc(v.name + ' · ' + v.lang + (v.online ? ' · Online' : ' · On device')) +
        '</option>',
    )
    .join('')
  const selected =
    selection === 'off'
      ? 'Text only'
      : chosen
        ? chosen.name + ' · ' + chosen.lang
        : missing
          ? 'Saved voice unavailable'
          : 'No local match'
  const info = missing
    ? 'Choose another voice. Your saved voice is no longer available.'
    : !list.length
      ? 'No matching voice found. Add a ' +
        c.name +
        ' voice in your device’s speech settings and check again. Some languages have no supported voice.'
      : chosen?.online
        ? 'This online voice may send lesson text to its provider.'
        : !chosen && selection === 'auto'
          ? 'Only online voices are available. Choose one to enable audio.'
          : 'Automatic uses a matching on-device voice.'
  const samples = c.items.map((x) => x.word).concat((c.weeks || []).flatMap((w) => [w.passage, w.model]))
  const sample = samples[sampleIndex]
  const clip = selection === 'auto' && clipFor(c, sample)
  const blind = round?.phase === 'question' && round.queue[0]?.kind === 'listen'
  const reading = spokenText(c, sample)
  const note =
    c.id === 'sl' && sample === 'Kako ti je ime?'
      ? 'Stress guide · kakó ti je imé'
      : reading !== sample
        ? 'Reading · ' + reading
        : ''
  const panel = `<section id="speechPanel">
  <label for="voicePick">${esc(c.name)} · ${esc(c.tag)}</label>
  <select id="voicePick">
   <option value="auto" ${selection === 'auto' ? 'selected' : ''}>Automatic${automatic ? ' · ' + esc(automatic.name) : ''}</option>
   ${missing ? '<option selected disabled>Saved voice unavailable</option>' : ''}
   ${options}
   <option value="off" ${selection === 'off' ? 'selected' : ''}>Text only</option>
  </select>
  <p>${clip ? 'Automatic plays this contributor recording offline.' : esc(info)} ${list.some((v) => v.online) && !chosen?.online ? 'Online voices may send lesson text to their provider.' : ''}</p>
  <div class="speechSample">
   <div class="line" ${blind ? 'hidden' : ''}>${btn('prevSample', icon('chevron-left', 21), 'square', 'Previous example')}
   <span>Example ${sampleIndex + 1} of ${samples.length}</span>
   ${btn('nextSample', icon('chevron-right', 21), 'square', 'Next example')}</div>
   <div aria-live="polite" class="spoken"><b lang="${c.tag}" dir="auto">${blind ? 'Listening question' : esc(sample)}</b>
   ${note && !blind ? '<small>' + esc(note) + '</small>' : ''}</div>
   ${clip && !blind ? '<small>Recording by ' + esc(clip.speaker) + ' · ' + esc(clip.license) + '</small>' : ''}
   ${chosen || clip ? '<div class="actions">' + btn('previewVoice', icon('volume-2', 17) + ' Normal', 'primary') + btn('previewSlow', icon('play', 16) + ' Slow', 'outline') + '</div>' : ''}
  </div>
  <section class="recordPanel">
    <h3>Say it back</h3>
    <p>Listen, repeat and compare. Your recording stays on this device and clears when you leave this example.</p>
    <button class="outline" type="button" data-record>Record my voice</button>
    <audio hidden controls aria-label="My recording"></audio>
    <button class="link" hidden data-remove>Delete recording</button>
    <small role="status" aria-live="polite"></small>
    ${!blind && reader.available() ? '<button class="outline" type="button" id="wordCheck">Check my words</button><small id="wordResult" role="status">Speak again for on-device recognition. Word matching does not measure accent.</small>' : blind ? '' : '<small>On-device speech recognition is unavailable here. Listen back to compare your recording.</small>'}
  </section>
  <p id="voiceStatus" role="status">${clip ? 'Contributor recording' : esc(selected)}</p>
  <small class="credits">${blind ? '' : esc(sourceNote(c.items[sampleIndex]))}</small>
  <p class="credits">${clip && !blind ? esc(clip.url) + ' · https://creativecommons.org/licenses/' + (clip.license.includes('SA') ? 'by-sa' : 'by') + '/4.0/' : 'Device voices are synthetic. Pronunciation varies.'}</p>
  <div class="line">${btn('refreshVoices', icon('rotate-ccw', 16) + ' Check again', 'link')}${btn('close', 'Done', 'primary')}</div>
 </section>`
  const old = $('#speechPanel')
  if (old) old.outerHTML = panel
  else dialog('Pronunciation', panel)
  const panelRecorder = $('#speechPanel .recordPanel')
  if (reuse) panelRecorder.replaceWith(previous)
  else {
    panelRecorder.dataset.example = c.id + ':' + sampleIndex
    comparison = compareVoice(panelRecorder, () => {
      reader.cancel()
      speech.stop()
    })
    const checker = $('#wordCheck')
    if (checker)
      checker.onclick = () => {
        const output = $('#wordResult')
        comparison.stop()
        speech.stop()
        checker.disabled = true
        output.textContent = 'Listening on this device…'
        reader.listen(c, (text) => {
          checker.disabled = false
          if (!text) {
            output.textContent =
              'Could not recognize speech. Check your offline language pack or compare by ear.'
            return
          }
          const result = compareWords(c, sample, text)
          output.textContent =
            'Heard “' +
            text +
            '” · ' +
            result.percent +
            '% match. ' +
            (result.missing.length
              ? 'Try again with ' + result.missing.join(' ')
              : result.percent === 100
                ? 'All words matched.'
                : 'Check for extra words.')
        })
      }
  }
  const select = $('#voicePick')
  select.onchange = () => {
    const saved = speech.select(c, list[select.value]?.id || select.value)
    showVoices()
    $('#voicePick').focus({ preventScroll: true })
    if (!saved) $('#voiceStatus').textContent = 'Saved for this session only.'
    refreshRows()
  }
  for (const [action, step] of [
    ['prevSample', -1],
    ['nextSample', 1],
  ]) {
    const selector = '#speechPanel [data-a="' + action + '"]'
    $(selector).onclick = () => {
      speech.stop()
      sampleIndex = (sampleIndex + step + samples.length) % samples.length
      showVoices()
      $(selector).focus({ preventScroll: true })
    }
  }
}
function openVoices(index) {
  speech.stop()
  speech.refresh()
  sampleIndex = index ?? (!voice() && clips(c).length ? clips(c)[0].i : c.id === 'sl' ? 25 : 0)
  showVoices()
}

function begin(mode, n) {
  if (mode === 'unit' && !c.units[n]) return
  if (stats.path && mode === 'unit' && n < c.coreLength && !stats.path.available.includes(n)) return
  if (stats.path && mode === 'scene' && !stats.path.available.includes(n / 4)) return
  let ids = (stats.due.length ? stats.sorted : shuffle(stats.sorted)).map((x) => x.i).slice(0, 4)
  if (mode === 'review' && stats.due.length) {
    const plan = reviewPlan(stats, state.date)
    if (plan.batch.length) ids = plan.batch
  }
  const unit = mode === 'unit' ? n : null
  const scene = mode === 'scene' ? scenes(c).find((s) => s[0] === n) : null
  if (scene) ids = [n, n + 1, n + 2, n + 3]
  if (unit !== null) ids = cardIds(n)
  if (mode === 'quiz') ids = topicCheck(c, n, stats, shuffle)
  if (mode === 'random')
    ids = shuffle(
      c.items.filter(
        (x) => !stats.path || x.i >= c.coreLength * 4 || stats.path.available.includes(Math.floor(x.i / 4)),
      ),
    )
      .slice(0, 4)
      .map((x) => x.i)
  if (mode === 'saved')
    ids = shuffle(c.items.filter((x) => saved(x.i)))
      .slice(0, 4)
      .map((x) => x.i)
  if (mode === 'weak')
    ids = stats.sorted
      .filter((x) => !x.level)
      .slice(0, 4)
      .map((x) => x.i)
  if (!ids.length && ['saved', 'weak'].includes(mode))
    return toast(
      mode === 'saved' ? 'Bookmark a phrase in your phrasebook first.' : 'No mistakes to revisit right now.',
    )
  if (mode === 'listen' && !voice()) {
    ids = shuffle(
      clips(c)
        .map((x) => x.i)
        .filter(canHear),
    ).slice(0, 4)
    if (!ids.length) return openVoices()
  }
  if (mode === 'guide') {
    if (stats.plan.finished || stats.plan.next !== undefined) return
    ids = guideQuestions(stats.plan, stats, shuffle)
  }
  if (!ids.length) ids = cardIds(Math.max(0, stats.next))
  const order = mode === 'review' && stats.due.length ? ids : shuffle(ids)
  const queue = order.map((i, j) => ({
    i,
    kind:
      mode === 'listen'
        ? 'listen'
        : mode === 'typing' || (mode === 'review' && stats.due.includes(i))
          ? 'type'
          : mode === 'review' && j % 2
            ? 'produce'
            : 'read',
  }))
  if (mode === 'quiz' || mode === 'guide')
    queue.forEach((entry, i) => {
      entry.kind = i % 2 ? 'type' : canHear(entry.i) ? 'listen' : 'produce'
    })
  if (scene) queue.splice(0, queue.length, ...ids.map((i) => ({ i, kind: 'produce' })))
  if (unit !== null) {
    const extra = unit >= c.coreLength
    const level = extra
      ? Math.min(20, c.weeks ? Math.floor((unit - c.coreLength) / 5) + 4 : stats.plan.index + 4)
      : (c.weeks?.findIndex((w) => w.lessons.includes(unit)) ?? 0)
    if (extra && canHear(queue[1].i)) queue[1].kind = 'listen'
    const typed = level < 4 ? 0 : level < 12 ? 1 : level < 20 ? 2 : 3
    queue.push(...shuffle(ids).map((i, j) => ({ i, kind: j < typed ? 'type' : 'produce' })))
  }
  round = {
    lang: c.id,
    scene,
    guide: mode === 'guide' ? n : undefined,
    id: phone ? phone.newId() : crypto.randomUUID(),
    ids,
    unit,
    queue,
    answers: {},
    total: queue.length,
    count: 0,
    phase: 'intro',
    mode,
  }
  modal.close()
  window.scrollTo(0, 0)
  if (unit === null) return question()
  sessionFrame(
    `<h2>${c.units[n][0]}</h2><p>Practice four items both ways. Tap an example to hear it or record yourself.</p>${ids.every(canHear) ? btn('listenAll', icon('headphones', 18) + ' Listen to all four', 'link') : btn('pronounce:' + ids[0], 'Voice and recording', 'link')}${'<div class="coach"><img src="./logo.svg" alt="Pip"><p>' + esc(c.tips?.[n] || coaching(c, n)) + '</p></div>'}<div class="stack">${ids.map((i) => phrase(c.items[i])).join('')}</div>${btn('go', 'Start practice ' + icon('arrow-right', 18), 'primary wide')}`,
  )
}
function medal(win = true) {
  const stars = win
    ? '<div class="stars">' + [22, 33, 22].map((size) => icon('star', size)).join('') + '</div>'
    : ''
  const confetti = win
    ? Array.from({ length: 18 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 18
        const x = Math.round(Math.cos(angle) * (i % 2 ? 108 : 135))
        const y = Math.round(Math.sin(angle) * (i % 2 ? 76 : 94))
        return (
          '<i style="--dx:' +
          x +
          'px;--dy:' +
          y +
          'px;--delay:' +
          (i % 4) * 44 +
          'ms;--spin:' +
          (i % 2 ? 268 : -215) +
          'deg"></i>'
        )
      }).join('')
    : ''
  return (
    '<div class="medal ' +
    (win ? 'won' : '') +
    '" aria-hidden="true">' +
    confetti +
    stars +
    '<img src="./pip.svg" alt=""></div>'
  )
}
function sessionFrame(html) {
  const r = round
  app.innerHTML = `<article><header>${btn('exit', icon('x'), 'square', 'Exit lesson')}<div class="journey" style="--done:${(100 * r.count) / r.total}%"><progress aria-label="Lesson progress" max="${r.total}" value="${r.count}"></progress><img src="./pip.svg" alt=""></div><b class="count">${r.count} / ${r.total}</b>${effects.supported.sound ? '<button class="square audioToggle ' + (effects.enabled.sound ? '' : 'muted') + '" data-a="mute" aria-label="Sound effects" aria-pressed="' + effects.enabled.sound + '">' + icon('volume-2', 21) + '</button>' : ''}</header><section class="step">${html}</section></article>`
}
function question() {
  speech.stop()
  const r = round
  window.scrollTo(0, 0)
  if (!r.queue.length) return finish()
  const { i, kind } = r.queue[0],
    x = c.items[i]
  r.phase = 'question'
  if (kind === 'gap' || kind === 'reading') return appliedQuestion(kind)
  const read = ['read', 'listen'].includes(kind),
    typing = kind === 'type'
  r.expected = read ? x.hint : x.word
  r.options = options(c, i, read ? 'hint' : 'word')
  const prompt = r.scene
    ? r.scene[2][i - r.scene[0]]
    : kind === 'listen'
      ? btn('sound:' + i, icon('volume-2', 23) + ' Listen', 'primary') +
        btn('slow:' + i, icon('play', 16) + ' Slow', 'outline')
      : read
        ? esc(x.word) + ' ' + sound(i) + (canHear(i) ? btn('slow:' + i, 'Slow', 'link slow') : '')
        : esc(x.hint)
  sessionFrame(`<div class="line"><b>${r.scene ? r.scene[1] + ' · Choose a response' : kind === 'listen' ? 'What did you hear?' : read ? 'What does this mean?' : typing ? 'Write the phrase in ' + c.name : 'Choose the ' + c.name + ' phrase'}</b>${saveButton(i)}</div>
 <h2 class="prompt ${r.scene ? 'scenario' : ''}" dir="auto">${!read && x.picture ? '<span class="picture" aria-hidden="true">' + x.picture + '</span> ' : ''}${prompt}</h2>
 ${kind === 'listen' ? '<div class="listenOptions">' + btn('pronounce:' + i, icon('headphones', 17) + ' Voice', 'link') + btn('useText', 'Read instead', 'link') + '</div>' : ''}
 ${
   typing
     ? `<form id="answer"><input id="typed" required dir="auto" autocomplete="off" spellcheck="false" aria-label="Your answer" placeholder="Your answer">${c.id === 'sl' ? '<div class="actions letters">' + ['č', 'š', 'ž'].map((l) => '<button type="button" class="outline" data-a="letter:' + l + '">' + l + '</button>').join('') + '</div>' : ''}<button class="primary wide">Check answer</button></form>${btn('hint', 'Show choices', 'link')}`
     : '<div class="choices">' +
       r.options
         .map((o, j) =>
           btn(
             'pick:' + j,
             '<small>' + (j + 1) + '</small><span dir="auto">' + esc(o) + '</span>',
             'outline',
           ),
         )
         .join('') +
       '</div>'
 }
 <div id="feedback" aria-live="polite"></div>`)
  if (typing) {
    $('#answer').onsubmit = (e) => {
      e.preventDefault()
      if ($('#typed').value.trim()) answer($('#typed').value)
    }
    $('#typed').focus()
  }
  if (kind === 'listen') speak(i)
}
function answer(value) {
  const r = round
  if (r.phase !== 'question') return
  const q = r.queue.shift(),
    x = c.items[q.i]
  const check = r.mode === 'check' || r.mode === 'guide'
  const ok = x ? accepts(c, q.i, value, r.expected, q.kind === 'type') : value === r.expected
  if (x) {
    const first = r.answers[q.i]
    r.answers[q.i] = {
      i: q.i,
      ok: (first?.ok ?? true) && ok && !q.hint,
      typed: first?.typed ?? (q.kind === 'type' && !q.hint),
    }
  } else r.extra[q.kind] = (r.extra[q.kind] ?? true) && ok
  if (!ok && !check) r.queue.push({ ...q, kind: q.kind === 'type' ? 'produce' : q.kind })
  else r.count++
  r.phase = 'feedback'
  $('.listenOptions')?.remove()
  const kind = !ok ? 'retry' : q.hint ? 'hint' : 'correct'
  speech.stop()
  effects.cue(kind)
  const meter = $('.journey')
  meter.style.setProperty('--done', (100 * r.count) / r.total + '%')
  meter.querySelector('progress').value = r.count
  $('.count').textContent = r.count + ' / ' + r.total
  if (ok) meter.classList.add('advance')
  document.querySelectorAll('.choices button').forEach((el, j) => {
    el.disabled = true
    if (r.options[j] === r.expected) el.classList.add('right')
    else if (r.options[j] === value) el.classList.add('wrong')
    else return
    const right = r.options[j] === r.expected
    const mark = el.querySelector('small')
    mark.innerHTML = icon(right ? 'check' : 'x', 17)
    mark.setAttribute('aria-label', right ? 'Correct answer' : 'Your answer, incorrect')
  })
  if ($('#answer')) $('#answer').innerHTML = '<p>Your answer was “' + esc(value) + '”</p>'
  document.querySelector('[data-a="hint"]')?.remove()
  const heading = ok
    ? q.hint
      ? 'Correct with a hint'
      : 'Correct!'
    : check
      ? 'Not quite. Here’s the answer.'
      : 'Not quite. We’ll try this one again.'
  $('#feedback').innerHTML =
    `<div class="sample ${ok ? 'right' : 'wrong'}"><b>${icon(ok ? 'circle-check' : 'rotate-ccw', 21)}${heading}</b><p>${x ? '<bdi>' + esc(x.word) + '</bdi> · <bdi>' + esc(x.hint) + '</bdi> ' + sound(q.i) + btn('pronounce:' + q.i, 'Say it back', 'link') : q.kind === 'gap' ? c.weeks[r.week].gap.replace('___', r.expected) : r.expected}</p>${!ok && x ? '<p>' + esc(q.kind === 'type' ? correction(c, q.i, value, r.expected) : c.tips?.[Math.floor(q.i / 4)] || coaching(c, Math.floor(q.i / 4))) + '</p>' : ''}</div>${btn('next', r.queue.length ? 'Continue' : 'Finish session', 'primary wide')}`
  document.querySelector('[data-a="next"]').focus()
}
async function finish() {
  const r = round
  if (r.phase === 'saving') return
  r.phase = 'saving'
  try {
    const metadata =
      r.mode === 'guide'
        ? { guide: r.guide }
        : r.mode === 'check'
          ? { test: { week: r.week, ...r.extra } }
          : r.mode === 'repair'
            ? { repair: r.week }
            : r.mode === 'review'
              ? { review: true }
              : {}
    sync(
      await request('lesson', {
        id: r.id,
        lang: r.lang,
        unit: r.unit,
        answers: Object.values(r.answers),
        ...metadata,
      }),
    )
  } catch {
    r.phase = 'retry'
    return sessionFrame(
      '<h2>Progress is still here</h2><p>Check available storage or the local connection and try again.</p>' +
        btn('next', 'Retry save', 'primary'),
    )
  }
  r.phase = 'done'
  window.scrollTo(0, 0)
  if (['check', 'repair'].includes(r.mode)) return checkComplete(r)
  const next = stats.path && recommendation(stats, state.date)
  const libraryLesson = r.unit !== null && r.unit >= c.coreLength
  const following = stats.plan.next ?? null
  const score = Object.values(r.answers).filter((a) => a.ok).length
  if (r.mode === 'guide') {
    const passed = score >= 7
    effects.cue(passed ? 'finish' : 'retry')
    return sessionFrame(`<div class="complete">${medal(passed)}<h2>${passed ? 'Stage passed' : 'Practice these again'}</h2><p>${score} of 8 on your first try. ${passed ? (stats.plan.finished ? 'Your plan is complete. Explore other topics or review your mistakes.' : 'Continue with a new set of lessons.') : 'Aim for seven without hints. The next check mixes in your weak items.'}</p>
      ${Object.values(r.answers)
        .filter((a) => !a.ok)
        .map((a) => phrase(c.items[a.i]))
        .join('')}
      ${btn('home', 'Back to Today', 'primary wide')}</div>`)
  }
  effects.cue('finish')
  sessionFrame(`<div class="complete">${medal()}<h2>${r.unit === null ? 'Practice complete!' : 'Lesson complete!'}</h2>
 <p>${score} of ${r.ids.length} phrases correct on the first try. ${score < r.ids.length ? 'We’ll bring the others back for review.' : 'Nice work!'}</p>
 <div class="sample">${plural(global.done, 'session')} today · ${global.streak} day streak</div>
 ${btn('home', 'Back to Today', 'primary wide')}${(!stats.path || stats.path.finished || libraryLesson) && !stats.plan.finished && stats.plan.next === undefined ? btn('guideCheck', 'Check this stage', 'outline wide') : libraryLesson || r.mode === 'quiz' ? btn('all', 'Browse topics', 'outline wide') + (following === null ? '' : btn('unit:' + following, 'Next lesson', 'link')) : next && !stats.path.finished ? btn(next.action, (next.action === 'review' ? 'Continue review' : next.title || 'Next lesson') + ' ' + icon('arrow-right', 18), 'link') : stats.next >= 0 ? btn('unit:' + stats.next, 'Next lesson ' + icon('arrow-right', 18), 'link') : ''}</div>`)
}
function home() {
  effects.silence()
  round = null
  sync(state)
  modal.close()
  speech.stop()
  history.replaceState(null, '', '#today')
  render()
}
async function act(a, n) {
  if (a === 'read') return reading({ c, dialog, modal, esc, speech })
  if (a === 'placement') return placement()
  if (a === 'plan') return openPlan()
  if (a === 'detailsQuiz') return comprehension()
  if (a === 'clips') return recordedExamples()
  if (a === 'conversation') return talk()
  if (a === 'guideCheck') return begin('guide', stats.plan.index)
  if (a === 'listenAll') return listenThrough()
  if (a === 'useText' && round?.phase === 'question' && round.queue[0]?.kind === 'listen') {
    for (const entry of round.queue) if (entry.kind === 'listen') entry.kind = 'read'
    return question()
  }
  if (a === 'pronounce') return openVoices(n == null ? undefined : +n)
  if (a === 'refreshVoices') {
    refreshVoices()
    $('#speechPanel [data-a="refreshVoices"]').focus({ preventScroll: true })
    return
  }
  if (a === 'slow') return speak(+n, true)
  if (a === 'previewVoice' || a === 'previewSlow')
    return speakText(
      c.items[sampleIndex]?.word ?? $('#speechPanel .spoken b').textContent,
      a === 'previewSlow',
    )
  if (a === 'preview') {
    const preview = modal.querySelector('.preview')
    preview.classList.remove('jump')
    void preview.offsetWidth
    preview.classList.add('jump')
    effects.cue('finish')
    const on = Object.keys(effects.enabled).some(
      (name) =>
        effects.enabled[name] &&
        effects.supported[name] &&
        (name !== 'motion' || !document.documentElement.classList.contains('still')),
    )
    modal.querySelector('.previewStatus').textContent = on ? 'Preview played' : 'Effects are off'
    return
  }
  if (a === 'mute') {
    const active = !effects.enabled.sound
    const saved = effects.change('sound', active)
    const control = $('[data-a="mute"]')
    control.setAttribute('aria-pressed', String(active))
    control.classList.toggle('muted', !active)
    toast((active ? 'Effects on' : 'Effects muted') + (saved ? '' : ' for now'))
    if (active) effects.cue('correct')
    return
  }
  if (a === 'map') return courseMap()
  if (a === 'current')
    return modal.querySelectorAll('.weekMap')[stats.path.index].scrollIntoView({ block: 'start' })
  if (a === 'check' || a === 'repair') return startCheck(a === 'repair')
  if (a === 'task') return taskView(+n)
  if (a === 'passage' || a === 'model') return speakText(c.weeks[+n][a])
  if (a === 'letter') {
    const field = $('#typed')
    field.setRangeText(n, field.selectionStart, field.selectionEnd, 'end')
    field.focus()
  }
  if (a === 'osSettings') phone.openSettings()
  if (a === 'test') return testNotification()
  if (a === 'close') modal.close()
  if (a === 'languages') languages()
  if (a === 'lang') {
    await update({ lang: n })
    onlySaved = false
    home()
  }
  if (a === 'settings') settings()
  if (a === 'goal') {
    await update({ goal: +n })
    modal.close()
    render()
    toast('Daily goal saved')
  }
  if (a === 'reminders') reminders()
  if (a === 'streak') return accountability()
  if (a === 'practiceNow') {
    modal.close()
    if (stats.due.length) return begin('review')
    return resume()
  }
  if (a === 'all') return browseLessons()
  if (a === 'quiz') return begin('quiz', +n)
  if (a === 'filter') {
    onlySaved = !onlySaved
    document.querySelector('[data-a="filter"]').classList.toggle('marked', onlySaved)
    filterBook()
  }
  if (a === 'more') filterBook(bookLimit + 40)
  if (a === 'save') {
    sync(await request('bookmark', { key: key(n), save: !saved(n) }))
    const target = document.querySelector('[data-a="save:' + n + '"]')
    if (target) target.outerHTML = saveButton(n)
    if (!round && route === 'book') filterBook(bookLimit)
  }
  if (a === 'sound') speak(+n)
  if (['unit', 'scene', 'typing', 'random', 'review', 'weak', 'listen', 'saved'].includes(a)) begin(a, +n)
  if (a === 'go' || a === 'next') question()
  if (a === 'pick') answer(round.options[+n])
  if (a === 'hint') {
    const q = round.queue[0]
    q.kind = 'produce'
    q.hint = true
    question()
  }
  if (a === 'exit') {
    if (round.phase === 'done' || round.phase === 'intro') home()
    else
      dialog(
        'Leave this session?',
        '<p>Unfinished sessions won’t count toward your daily goal.</p>' +
          btn('home', 'Leave session', 'outline') +
          ' ' +
          btn('close', 'Keep learning', 'primary'),
      )
  }
  if (a === 'home') home()
  if (a === 'calendar') {
    const form = new FormData($('#schedule')),
      days = form.getAll('days').map(Number),
      time = form.get('time')
    if (!days.length || !time) {
      $('#warning').textContent = 'Select a time and at least one day.'
      return
    }
    if (!time || !$('#schedule').reportValidity()) return
    if (web) await update({ days, time })
    const link = document.createElement('a')
    link.download = 'saytrail.ics'
    link.href = URL.createObjectURL(
      new Blob([calendar({ days, time }, new Date())], { type: 'text/calendar' }),
    )
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 3000)
  }
  if (a === 'export' || a === 'restore') return files(a)
}
const files = transfer({
  phone,
  request,
  modal,
  dialog,
  toast,
  refresh: (snapshot) => {
    sync(snapshot)
    render()
  },
})
modal.addEventListener('change', (e) => {
  const key = e.target.dataset.effect
  if (!key) return
  const persisted = effects.change(key, e.target.checked)
  modal.querySelector('.previewStatus').textContent = persisted ? '' : 'Saved for this session only'
})
document.addEventListener('click', (e) => {
  const button = e.target.closest('button[data-a]')
  if (button) act(...button.dataset.a.split(':')).catch((err) => toast(err.message))
})
modal.addEventListener('close', () => {
  if (!modal.open) {
    reader.cancel()
    stopChat?.()
    stopChat = null
    comparison?.close()
    comparison = null
    if ($('#reading') || $('#speechPanel') || $('#detailQuiz') || $('#recordedList')) speech.stop()
    modal.replaceChildren()
  }
  if (location.hash === '#reminders') history.replaceState(null, '', '#today')
})
async function showRoute() {
  const intent = location.hash.match(/^#placement-([a-z]{2,3})$/)?.[1]
  if (!intent || !catalog(courses, state).some((group) => group.rows.some((row) => row.id === intent)))
    return render()
  history.replaceState(null, '', '#today')
  if (intent !== c.id) await update({ lang: intent })
  onlySaved = false
  render()
  if (location.hash === '#today' && c.id === intent) placement()
}
window.addEventListener('hashchange', () => {
  speech.stop()
  round = null
  sync(state)
  modal.close()
  showRoute().catch(() => toast('Could not open the placement test. Try again.'))
  window.scrollTo(0, 0)
})
window.addEventListener('keydown', (e) => {
  if (modal.open || !round || e.repeat) return
  if (e.key === 'Escape') act('exit')
  if (round.phase === 'question' && round.queue[0].kind !== 'type' && /^[1234]$/.test(e.key))
    answer(round.options[Number(e.key) - 1])
})
async function notify() {
  if (web || phone || !p.desktop || !('Notification' in window) || Notification.permission !== 'granted')
    return
  const msg = await request('claim', {})
  if (!msg) return
  try {
    const note = desktopNotice(msg)
    note.onshow = () =>
      request('browser-status', { status: 'shown', channel: msg.channel, date: msg.date }).catch(() =>
        toast('Could not record alert status.'),
      )
    note.onerror = () =>
      request('browser-status', { status: 'failed', channel: msg.channel, date: msg.date }).catch(() =>
        toast('Could not record alert status.'),
      )
  } catch {
    await request('browser-status', { status: 'failed', channel: msg.channel, date: msg.date })
    toast('Alerts are unavailable here. Try a calendar reminder.')
  }
}
async function load() {
  try {
    sync(await request('state'))
    speech.refresh()
    if (!phone && window.speechSynthesis) window.speechSynthesis.onvoiceschanged = refreshVoices
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        speech.stop()
        reader.cancel()
        comparison?.stop()
      } else refreshVoices()
    })
    if (phone) {
      window.fromAlert = async () => {
        if (round && round.phase !== 'done') return
        round = null
        modal.close()
        sync(await request('state'))
        resume()
      }
      window.goBack = () => {
        if (modal.open) modal.close()
        else if (round) act('exit')
        else if (route !== 'today') location.hash = 'today'
        else phone.minimize()
      }
      window.onVoiceReady = refreshVoices
      window.onVoiceError = speech.failed
      window.onVoiceDone = speech.ended
      document.addEventListener('visibilitychange', async () => {
        if (!document.hidden && !round && !modal.open) {
          sync(await request('state'))
          render()
        }
      })
    }
    await showRoute()
    setInterval(async () => {
      try {
        if (round?.phase === 'done' && !modal.open && day() !== state.date) round = null
        if (!round && !modal.open && day() !== state.date) {
          sync(await request('state'))
          render()
        }
        if (!round) await notify()
      } catch {
        toast('Could not check reminders. Check the browser and local server.')
      }
    }, 30000)
    if (!round) notify().catch(() => toast('Could not show a reminder.'))
  } catch {
    app.innerHTML = web
      ? '<article><h2>Unable to load progress</h2><p>Allow website storage and reload Saytrail.</p></article>'
      : phone
        ? '<article><h2>Unable to open Saytrail</h2><p>Check Android System WebView for updates, then reopen the app.</p></article>'
        : '<article><h2>Unable to load progress</h2><p>Check that Saytrail is running and reload.</p></article>'
  }
}
load()
function pathRow(n, position) {
  const done = stats.completed.has(n),
    active = stats.next === n
  const [title, glyph] = c.units[n]
  const bypassed = stats.path.available.includes(n) && !active && !done
  const label = done
    ? 'Completed'
    : active
      ? 'Ready to learn'
      : bypassed
        ? 'Before placement'
        : 'Finish the lesson above'
  return `<button data-a="unit:${n}" class="row lesson" ${!done && !active && !bypassed ? 'disabled' : ''}>
 <span class="tile tone${position}">${icon(glyph, 22)}</span><span class="grow"><b>${title}</b><small>Lesson ${position + 1} · ${label}</small></span>${done ? '<span class="green">' + icon('circle-check') + '</span>' : active ? icon('arrow-right', 18) : icon('clock', 17)}</button>`
}
function trailHeader() {
  const { index, week, passed, finished, learned } = stats.path
  return `<section class="trailHead"><div class="line"><div><small>${finished ? 'Weekly plan complete' : 'Week ' + (index + 1) + ' of 28'} · ${stages[Math.floor(index / 4)]}</small>
 <h2>${week.title}</h2></div>${btn('map', icon('map-pin', 16) + ' Course plan', 'outline')}</div>
 <div class="track" aria-label="${passed - stats.path.start} weeks passed after placement">${c.weeks.map((w, i) => '<i class="' + (i < stats.path.start ? 'bypassed' : i < passed ? 'passed' : i === index ? 'here' : '') + '"></i>').join('')}</div>
 <p>${finished ? 'Revisit any week to keep practicing.' : learned + ' of 5 lessons complete · ' + (learned < 5 ? 'Then a short checkpoint.' : 'Checkpoint available.')}</p></section>`
}
function weekLessons(index) {
  const { week, repair, next, finished } = stats.path
  const w = c.weeks[index]
  const passed = index < stats.path.passed
  const open = passed || next === -1
  const check =
    index < stats.path.start
      ? 'Before placement'
      : passed
        ? 'Checkpoint passed'
        : repair
          ? 'Review mistakes'
          : 'Weekly checkpoint'
  const explanation = passed
    ? 'Try the reading and speaking task'
    : open
      ? 'Recall · Grammar · Reading'
      : 'Finish all five lessons'
  const list = w.lessons.map(pathRow).join('')
  return `<div class="stack">${list}<button data-a="${passed ? 'task:' + index : repair ? 'repair' : 'check'}" class="row lesson milestone" ${open ? '' : 'disabled'}><span class="tile tone2">${icon('trophy', 23)}</span><span class="grow"><b>${check}</b><small>${explanation}</small></span>${icon(passed ? 'check' : 'chevron-right', 18)}</button></div>`
}
function courseMap() {
  const path = stats.path
  const weeks = c.weeks
    .map((week, i) => {
      const passed = i < path.passed,
        active = i === path.index
      const best = Math.max(0, ...path.attempts[i].map((s) => scoreCheck(s).total))
      return (
        (i % 4 ? '' : '<h3>' + stages[i / 4] + '</h3>') +
        `<details class="weekMap" ${active ? 'open' : ''}><summary><small>Week ${i + 1}</small><b>${week.title}</b><small>${i < path.start ? 'Before placement' : passed ? 'Passed' : active ? 'Current' : 'Later'}</small></summary>
 ${passed || active ? weekLessons(i) : '<p>' + week.lessons.map((n) => c.units[n][0]).join(' · ') + '</p><p>Pass week ' + i + ' to unlock.</p>'}
 ${path.attempts[i].length ? '<p>' + plural(path.attempts[i].length, 'attempt') + ' · Best score ' + best + '/8</p>' : ''}</details>`
      )
    })
    .join('')
  dialog(
    'Slovenian course',
    `${browseLink()}<p>Plan for 15 to 25 minutes on most days. Review in sets of up to eight, then do one lesson a day. You can go straight to the next open lesson at any time. Take the checkpoint on day six, then practice speaking and writing. Repeat a week whenever you need to.</p>
 <p>Pass with at least 7 of 8 first answers correct, including the reading. Hints count as practice. There’s no time limit.</p>${btn('current', 'Go to current week', 'link')}${weeks}`,
  )
}
function taskView(i) {
  if (i < 0 || i >= stats.path.passed) return
  const w = c.weeks[i]
  dialog(
    'Week ' + (i + 1) + ' · Use it',
    `<h3>${w.title}</h3>
 <div class="sample"><b>Read or listen</b><p lang="sl">${w.passage}</p>${voice() ? btn('passage:' + i, icon('volume-2') + ' Listen', 'link') : ''}</div>
 <h3>Speak, then write</h3><p>${w.task}</p>
 <textarea rows="4" spellcheck="false" lang="sl" aria-label="Your practice response" placeholder="Write your own answer here"></textarea>
 <details class="model"><summary>Compare with an example</summary><p lang="sl">${w.model}</p>
 ${voice() ? btn('model:' + i, icon('volume-2') + ' Listen', 'link') : ''}
 <p>Did you cover each part of the task? Check your verb endings and the words after prepositions. Say it again without looking.</p></details>
 <p>This exercise is self-assessed. Your draft clears when you close this window.</p>${btn('close', 'Done', 'primary wide')}`,
  )
}
function pathToday() {
  const path = stats.path,
    next = recommendation(stats, state.date)
  const unit = c.units[path.next]
  const detail = next.detail || unit[2]
  const label = path.finished
    ? 'Weekly plan complete'
    : 'Week ' +
      (path.index + 1) +
      ' · ' +
      (next.title ? path.week.title : 'Lesson ' + (path.week.lessons.indexOf(path.next) + 1) + ' of 5')
  return `<section class="hero"><div class="copy"><div class="kicker">${icon('book-open', 16)} ${label.toUpperCase()}</div>
 <h2>${next.title || unit[0]}</h2><p>${esc(detail)}</p>
 ${btn(next.action, next.label + icon('arrow-right', 19), 'primary')}</div></section>
 <div class="columns"><section>${browseLink()}${discussionLink()}${path.finished ? guideCard() : ''}${trailHeader()}${weekLessons(path.index)}</section>
 <div class="stack">${daily()}
 ${btn('review', icon('layers', 24) + '<span class="grow"><b>Quick review</b><small>' + (stats.due.length ? stats.due.length + ' due now' : 'Practice four items') + '</small></span>' + icon('arrow-right', 18), 'row review')}
 ${path.passed > path.start ? btn('task:' + (path.passed - 1), icon('messages-square', 22) + '<span class="grow"><b>Speak and write</b><small>' + c.weeks[path.passed - 1].title + '</small></span>', 'row') : ''}
 <section class="panel"><h3>This week’s rhythm</h3><p>Days 1 to 5 · One new lesson and a short review.</p><p>Day 6 · Try eight questions without hints.</p><p>Day 7 · Retell the story and write a reply. Take more time whenever you need it.</p></section></div></div>`
}
function startCheck(repair) {
  const path = stats.path
  if (!path || path.next !== -1 || path.finished || repair !== path.repair) return
  const queue = repair ? repairQueue(path) : checkQueue(c, stats)
  const ids = queue.filter((q) => q.i !== undefined).map((q) => q.i)
  round = {
    lang: c.id,
    id: phone ? phone.newId() : crypto.randomUUID(),
    ids,
    unit: null,
    queue,
    answers: {},
    total: queue.length,
    count: 0,
    phase: 'intro',
    mode: repair ? 'repair' : 'check',
    week: path.index,
    extra: {},
  }
  modal.close()
  window.scrollTo(0, 0)
  const copy = repair
    ? 'Let’s revisit what you missed. Correct each answer, then try a fresh mix of questions.'
    : 'Six recall questions, one grammar question and a short reading. Type ' +
      queue.filter((q) => q.kind === 'type').length +
      ' answers from memory. You need 7 out of 8 including the reading. Hints count as practice.'
  sessionFrame(
    `<h2>Week ${path.index + 1} · ${repair ? 'Review mistakes' : 'Checkpoint'}</h2><p>${copy}</p><div class="coach"><img src="./logo.svg" alt="Pip"><p>${repair ? 'Take your time. You won’t lose completed lessons.' : 'If you get stuck, you can show choices. I’ll help you practice after the check.'}</p></div>${btn('go', repair ? 'Review now' : 'Start checkpoint', 'primary wide')}`,
  )
}
function appliedQuestion(kind) {
  const r = round,
    w = c.weeks[r.week],
    reading = kind === 'reading'
  const choices = reading ? w.reading : w.choices
  r.options = shuffle(choices)
  r.expected = choices[0]
  sessionFrame(`<b>${reading ? 'Read for meaning' : 'Complete the sentence'}</b>
 ${reading ? '<div class="sample passage"><p lang="sl">' + w.passage + '</p>' + (voice() ? btn('passage:' + r.week, icon('volume-2') + ' Listen', 'link') : '') + '</div>' : ''}
 <h2 class="prompt scenario">${reading ? w.question : w.gap}</h2><div class="choices">${r.options.map((o, j) => btn('pick:' + j, '<small>' + (j + 1) + '</small><span>' + o + '</span>', 'outline')).join('')}</div><div id="feedback" aria-live="polite"></div>`)
}
function checkComplete(r) {
  const check = r.mode === 'check',
    w = c.weeks[r.week]
  const scored = check ? scoreCheck({ answers: Object.values(r.answers), test: r.extra }) : null
  const pass = scored?.passed
  const mistakes = Object.values(r.answers)
    .filter((a) => !a.ok)
    .map((a) => phrase(c.items[a.i]))
    .join('')
  const explanation = pass
    ? 'Week ' +
      (r.week + 1) +
      ' passed. ' +
      (stats.path.finished
        ? 'Your weekly plan is complete. Keep revisiting the readings and speaking tasks.'
        : 'Week ' + (r.week + 2) + ' is open. Try the speaking and writing task before moving on.')
    : check
      ? r.extra.reading
        ? 'Aim for seven first answers out of eight.'
        : 'The reading needs a correct answer, even with seven points.'
      : 'You’ve corrected the missed items. Try another check when you’re ready.'
  if (!check || pass) effects.cue(pass ? 'pass' : 'finish')
  sessionFrame(`<div class="complete">${medal(!check || pass)}<h2>${check ? scored.total + ' / 8 · ' + (pass ? 'Well done!' : 'Keep practicing') : 'Review complete'}</h2><p>${explanation}</p></div>
 ${check && mistakes ? '<h3>Practice these again</h3><div class="stack">' + mistakes + '</div>' : ''}
 ${r.extra.gap === false ? '<div class="sample"><b>Sentence pattern</b><p>' + w.gap.replace('___', w.choices[0]) + '</p></div>' : ''}
 ${r.extra.reading === false ? '<div class="sample"><b>Read again</b><p>' + w.passage + '</p><p>' + w.question + ' ' + w.reading[0] + '</p></div>' : ''}
 ${btn(pass ? 'task:' + r.week : check ? 'repair' : 'check', pass ? 'Speak and write' : check ? 'Review mistakes' : 'Try the checkpoint', 'primary wide')}
 ${btn('home', 'Back to Today', 'link wide')}`)
}
