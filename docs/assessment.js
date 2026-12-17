import { assessment, matches, outcome } from './placement.js'
import { analyze } from './core.js'

export function openAssessment({ course: c, state, dialog, modal, esc, apply }) {
  const rounds = assessment(c)
  const existing = state.prefs.placements?.[c.id] ?? 0
  const scores = [],
    missed = []
  let number = 0,
    score = 0
  const find = (selector) => modal.querySelector(selector)
  const title = c.name + ' placement'
  const german = c.id === 'de'
  const target = (start) => {
    const stats = analyze(c, state.sessions, state.date, { [c.id]: start })
    const plan = stats.path ?? stats.plan
    return { stats, plan }
  }
  function position(start) {
    const { stats, plan } = target(start)
    const active = plan.finished && stats.path ? stats.plan : plan
    if (active.finished) return 'Plan complete'
    const n = stats.next
    const name = active === stats.path ? 'Week ' : 'Stage '
    return name + (active.index + 1) + ' · ' + (n >= 0 ? c.units[n][0] : 'Check yourself')
  }
  function wireSave(start, reset = false) {
    const button = find('#usePlacement')
    button.onclick = async () => {
      if (button.disabled) return
      button.disabled = true
      try {
        await apply(start, reset)
      } catch {
        button.disabled = false
        if (button.isConnected)
          find('#placementStatus').textContent = 'Could not save your starting point. Please try again.'
      }
    }
  }
  function intro() {
    dialog(
      title,
      `
   <div class="placementIntro"><img src="./logo.svg" alt=""><div><small>UP TO ${rounds.length * 5} QUESTIONS</small><h3>Find your starting point</h3></div></div>
   <p>Get 4 of 5 right to advance. Preview your starting point before saving.</p>
   <button id="startPlacement" class="primary wide">Start assessment</button>
   ${existing ? '<button class="link wide" id="resetPlacement">Remove placement</button>' : ''}
   <p>${german ? 'Work up from everyday German to reported speech.' : 'Try the first ' + (rounds.length === 1 ? 'stage' : c.weeks ? 'two weeks' : 'two stages') + ' of this course.'} Each round includes two written answers. Choose “I don’t know” instead of guessing.</p>
   <small class="placementNote">Skipped lessons stay open. This test recommends a lesson and does not certify a language level.</small>`,
    )
    find('#startPlacement').onclick = question
    if (existing)
      find('#resetPlacement').onclick = () => {
        dialog(
          'Remove placement?',
          `<p>Return to your first unfinished step in ${c.name}. Your lessons, reviews and bookmarks stay saved.</p><div class="sample">${esc(position(0))}</div><button id="usePlacement" class="primary wide">Remove placement</button><p role="status" id="placementStatus"></p>`,
        )
        wireSave(0, true)
      }
  }
  function question() {
    const round = rounds[scores.length]
    const q = round.questions[number]
    const choice = q.choices
    dialog(
      title,
      `
    <div class="placementStep"><small>Round ${scores.length + 1} of ${rounds.length} · ${esc(round.name)}</small>
    <div class="track" aria-hidden="true">${round.questions.map((_, i) => '<i class="' + (i < number ? 'passed' : i === number ? 'here' : '') + '"></i>').join('')}</div>
    <small>Question ${number + 1} of 5 · ${choice ? 'Choose one answer' : 'Type your answer'}</small>
    <h3 tabindex="-1" id="placementPrompt" dir="auto">${esc(q.prompt)}</h3>
    <form id="placementForm" aria-labelledby="placementPrompt">
    ${
      choice
        ? '<div class="stack">' +
          choice
            .map(
              (x, i) =>
                '<label class="placementChoice"><input required type="radio" name="choice" value="' +
                i +
                '"><bdi>' +
                esc(x) +
                '</bdi></label>',
            )
            .join('') +
          '</div>'
        : '<input type="text" name="entry" placeholder="Your answer" lang="' +
          c.tag +
          '" aria-label="Your answer" required maxlength="250" dir="auto" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">' +
          (german ? '<small>ae, oe, ue and ss are accepted for ä, ö, ü and ß.</small>' : '')
    }
    <button class="primary wide" type="submit">${number === 4 ? 'Finish round' : 'Next question'}</button>
    <button class="link wide" type="button" id="skipPlacement">I don’t know</button></form></div>`,
    )
    const form = find('#placementForm')
    find('#placementPrompt').focus({ preventScroll: true })
    function answer(value) {
      if (!form.isConnected) return
      if (value && matches(c, q, value)) score++
      else missed.push(q)
      if (++number === 5) {
        scores.push(score)
        const result = outcome(c, scores)
        if (result !== null) return complete(result)
        number = score = 0
      }
      question()
    }
    form.onsubmit = (e) => {
      e.preventDefault()
      const data = new FormData(form)
      const value = choice ? choice[Number(data.get('choice'))] : data.get('entry').trim()
      if (value) answer(value)
    }
    find('#skipPlacement').onclick = () => answer('')
  }
  function complete(result) {
    const start = Math.max(existing, result)
    const { plan, stats } = target(start)
    const next = position(start)
    const blocks = c.weeks?.map((w) => w.lessons) ?? plan.blocks
    const skipped = blocks
      .slice(0, start)
      .flat()
      .filter((n) => !stats.completed.has(n)).length
    const best = german && scores.length === rounds.length && scores.at(-1) >= 4
    dialog(
      'Your starting point',
      `
    <div class="placementIntro"><img src="./logo.svg" alt=""><div><small>${best ? 'STRETCH PRACTICE' : c.name.toUpperCase() + ' · YOUR PLAN'}</small><h3>${esc(next)}</h3></div></div>
    <p>${existing > result ? 'Your current starting point is further ahead. We kept it. You can remove placement before a retake.' : best ? 'You cleared every round. Try nuanced arguments and formal writing.' : scores.at(-1) < 4 ? 'Start by practising ' + esc(rounds[scores.length - 1].name.toLowerCase()) + '.' : 'You cleared the introductory material.'}</p>
    <p>${skipped ? skipped + ' earlier lessons stay open in Explore without counting as completed.' : 'Your completed work stays saved. No extra lessons will be marked complete.'}</p>
    <button class="primary wide" id="usePlacement">Use this starting point</button>
    <small id="placementStatus" role="status"></small>
    <button class="link wide" data-a="close">Keep my current plan</button>
    <div class="placementScores">${scores.map((x, i) => '<div class="line"><span>' + esc(rounds[i].name) + '</span><b>' + x + '/5</b></div>').join('')}</div>
    ${missed.length ? '<details class="credits"><summary>Review ' + missed.length + ' missed answers</summary>' + missed.map((q) => '<p><bdi>' + esc(q.prompt) + '</bdi><br><bdi><b>' + esc(q.answer) + '</b></bdi></p>').join('') + '</details>' : ''}`,
    )
    wireSave(start)
  }
  intro()
}
