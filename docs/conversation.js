import { dialogues } from './dialogues.js'
import { normalize, shift } from './core.js'

// Two customers order independently. Other courses use a spoken three-digit code.
export function detailQuiz(c, shuffle) {
  const d = dialogues[c.id]
  if (d) {
    const choices = ['Water', 'Coffee']
    const orders = [shuffle([...choices])[0], shuffle([...choices])[0]]
    return {
      question: 'What did each customer order, in order?',
      lines: [d.opening, ...orders.map((x) => d[x.toLowerCase()])],
      answer: orders.join(' · '),
      choices: shuffle(choices.flatMap((a) => choices.map((b) => a + ' · ' + b))),
      note: d.note,
    }
  }
  const numbers = c.items.filter((x) => ['One', 'Two', 'Three', 'Four'].includes(x.hint)).slice(0, 4)
  const code = shuffle(numbers).slice(0, 3)
  const a = code.map((x) => x.hint)
  return {
    question: 'Which code did you hear or read?',
    lines: code.map((x) => x.word),
    answer: a.join(' · '),
    choices: shuffle(
      [a, [a[1], a[0], a[2]], [a[0], a[2], a[1]], [a[2], a[1], a[0]]].map((x) => x.join(' · ')),
    ),
    note: 'Repeat the code in reverse order without reading it.',
  }
}

const exchanges = {
  de: [
    [
      'At the station',
      [
        'Wohin möchten Sie fahren?',
        'Ask for a ticket to Berlin.',
        'Eine Fahrkarte nach Berlin, bitte.',
        'Ein Ticket nach Berlin, bitte.',
        'Nach Berlin, bitte.',
      ],
      [
        'Einfach oder hin und zurück?',
        'Ask for a return ticket.',
        'Hin und zurück, bitte.',
        'Hin und zurück.',
      ],
      [
        'Wie möchten Sie bezahlen?',
        'Say you will pay by card.',
        'Mit Karte, bitte.',
        'Mit Karte.',
        'Ich zahle mit Karte.',
      ],
    ],
    [
      'Changing a meeting',
      [
        'Passt Ihnen der Montag?',
        'Explain that you cannot make Monday.',
        'Am Montag kann ich leider nicht.',
        'Montag passt mir nicht.',
        'Ich kann am Montag nicht.',
      ],
      [
        'Wann hätten Sie Zeit?',
        'Suggest Tuesday morning.',
        'Wie wäre es mit Dienstagvormittag?',
        'Dienstagvormittag.',
        'Am Dienstagvormittag.',
      ],
      [
        'Um zehn Uhr?',
        'Confirm that ten works.',
        'Zehn Uhr passt mir.',
        'Ja, um zehn Uhr.',
        'Ja, das passt.',
      ],
    ],
    [
      'At the hotel',
      [
        'Was kann ich für Sie tun?',
        'Say you have a reservation.',
        'Ich habe eine Reservierung.',
        'Ich habe reserviert.',
      ],
      ['Auf welchen Namen?', 'Give the name Weber.', 'Auf den Namen Weber.', 'Weber.', 'Auf Weber.'],
      [
        'Haben Sie noch Fragen?',
        'Ask if breakfast is included.',
        'Ist das Frühstück inbegriffen?',
        'Ist das Frühstück inklusive?',
        'Ist das Frühstück dabei?',
      ],
    ],
  ],
  sl: [
    [
      'At the station',
      [
        'Kam želite potovati?',
        'Ask for a ticket to Ljubljana.',
        'Eno vozovnico do Ljubljane, prosim.',
        'Vozovnico za Ljubljano, prosim.',
        'Do Ljubljane, prosim.',
      ],
      [
        'Enosmerno ali povratno?',
        'Ask for a return ticket.',
        'Povratno, prosim.',
        'Povratno.',
        'Povratno vozovnico, prosim.',
      ],
      [
        'Kako želite plačati?',
        'Say you will pay by card.',
        'S kartico, prosim.',
        'S kartico.',
        'Plačam s kartico.',
      ],
    ],
    [
      'Changing a meeting',
      [
        'Vam ustreza ponedeljek?',
        'Say you cannot make Monday.',
        'V ponedeljek ne morem.',
        'V ponedeljek žal ne morem.',
      ],
      ['Kdaj imate čas?', 'Suggest Tuesday morning.', 'V torek dopoldne.', 'V torek zjutraj.'],
      ['Ob desetih?', 'Confirm ten works.', 'Da, ob desetih.', 'Ja, ob desetih.', 'Ob desetih mi ustreza.'],
    ],
    [
      'At the hotel',
      [
        'Kako vam lahko pomagam?',
        'Say you have a reservation.',
        'Imam rezervacijo.',
        'Rezerviral sem sobo.',
        'Rezervirala sem sobo.',
      ],
      ['Na katero ime?', 'Give the name Novak.', 'Na ime Novak.', 'Novak.'],
      [
        'Imate še kakšno vprašanje?',
        'Ask if breakfast is included.',
        'Ali je zajtrk vključen?',
        'Je zajtrk vključen?',
        'Ali je zajtrk vključen v ceno?',
      ],
    ],
  ],
}
const changes = {
  de: [
    [0, 'Ask for a ticket to Hamburg.', 'Eine Fahrkarte nach Hamburg, bitte.', 'Nach Hamburg, bitte.'],
    [
      1,
      'Suggest Friday morning.',
      'Wie wäre es mit Freitagvormittag?',
      'Am Freitagvormittag.',
      'Freitagvormittag.',
    ],
    [1, 'Give the name Klein.', 'Auf den Namen Klein.', 'Klein.', 'Auf Klein.'],
  ],
  sl: [
    [0, 'Ask for a ticket to Maribor.', 'Eno vozovnico do Maribora, prosim.', 'Do Maribora, prosim.'],
    [1, 'Suggest Friday morning.', 'V petek dopoldne.', 'V petek zjutraj.'],
    [1, 'Give the name Kovač.', 'Na ime Kovač.', 'Kovač.'],
  ],
}
export function scenario(c, visit = 0, delayed = false) {
  const exchange = exchanges[c.id]?.[(visit % 5) - 2]
  if (exchange) {
    const [title, ...rows] = exchange
    if (delayed) {
      const [index, task, ...answers] = changes[c.id][(visit % 5) - 2]
      rows[index] = [rows[index][0], task, ...answers]
    }
    return rows.map(([line, task, model, ...alternatives]) => ({
      title,
      line,
      task,
      model,
      accept: [model, ...alternatives],
    }))
  }
  const d = dialogues[c.id]
  const at = (i) => c.items[i].word
  if (d) {
    const coffee = visit % 2 === 1
    const order = coffee ? d.coffee : d.water
    const alt = coffee ? d.water : d.coffee
    const thanks = c.id === 'yue' ? '唔該' : at(2)
    return [
      {
        line: d.opening,
        task: coffee ? 'Ask politely for coffee.' : 'Ask politely for water.',
        model: order,
        accept: [order, ...(c.id === 'yue' ? [] : [at(coffee ? 5 : 4)])],
        other: alt,
      },
      {
        line: d.follow,
        task: 'Change your order. Ask for ' + (coffee ? 'water.' : 'coffee.'),
        model: alt,
        accept: [alt, ...(c.id === 'yue' ? [] : [at(coffee ? 4 : 5)])],
        other: order,
      },
      {
        line: alt,
        task: 'Thank the person serving you.',
        model: thanks,
        accept: [thanks, ...(c.id === 'pt' ? ['Obrigada'] : [])],
      },
    ]
  }
  const sets = {
    nv: [0, visit % 2 ? 7 : 4, 1],
    haw: [0, visit % 2 ? 8 : 5, 1],
    gn: [0, 1, visit % 2 ? 7 : 5],
    wuu: [0, 1, visit % 2 ? 7 : 4],
    tlh: [4, visit % 2 ? 2 : 1, 6],
    qhv: [0, visit % 2 ? 2 : 1, 3],
  }
  return (sets[c.id] ?? [0, visit % 2 ? 5 : 4, 2]).map((i) => ({
    line: '',
    task: 'Say “' + c.items[i].hint + '” in ' + c.name + '.',
    model: at(i),
    accept: [at(i)],
  }))
}
export function visitPlan(history, today) {
  const attempts = history.filter((s) => s.conversation)
  const last = attempts.at(-1)
  const first = attempts[0]
  return {
    visit: attempts.length,
    due: !!first && shift(first.date, 7) <= today && !attempts.some((s) => s.conversation.delayed),
    last,
  }
}
export function replyType(c, turn, input) {
  const key = (s) => normalize(s, c.id).replace(/[;:،…\s]/gu, '')
  if (!key(input)) return 'unknown'
  if (turn.accept.some((x) => key(x) === key(input))) return 'match'
  if (turn.other && ['de', 'sl'].includes(c.id)) {
    const coffee = key(turn.model).includes(c.id === 'de' ? 'kaffee' : 'kavo')
    const variants =
      c.id === 'de'
        ? [
            ['ein Wasser', 'ein Glas Wasser', 'Wasser'],
            ['einen Kaffee', 'Kaffee'],
          ]
        : [
            ['kozarec vode', 'en kozarec vode', 'vodo'],
            ['eno kavo', 'kavo'],
          ]
    for (const [i, forms] of variants.entries()) {
      const prefixes =
        c.id === 'de'
          ? ['', 'ich hätte gern', 'ich hätte gerne', 'ich möchte', 'bitte']
          : ['', 'rad bi', 'rada bi', 'prosim za']
      if (
        forms.some((form) =>
          prefixes.some((prefix) =>
            ['', c.id === 'de' ? 'bitte' : 'prosim'].some(
              (end) => normalize([prefix, form, end].join(' '), c.id) === normalize(input, c.id),
            ),
          ),
        )
      )
        return !!i === coffee ? 'match' : 'alternative'
    }
  }
  if (turn.other && key(turn.other) === key(input)) return 'alternative'
  return 'unknown'
}

export function aiOptions(c) {
  const languages = [...new Set(['en', c.tag.split('-')[0]])]
  return {
    expectedInputs: [{ type: 'text', languages }],
    expectedOutputs: [{ type: 'text', languages: [languages.at(-1)] }],
  }
}

export function conversation({
  c,
  stats,
  today,
  dialog,
  modal,
  esc,
  btn,
  reader,
  speak,
  stop,
  save,
  host = window,
}) {
  const { visit, due } = visitPlan(stats.history, today)
  const first = stats.history.find((s) => s.conversation)?.conversation.scene ?? 0
  let selected = due ? (first < 2 ? 1 - first : first) : visit % (exchanges[c.id] ? 5 : 2)
  let turns = scenario(c, selected, due)
  let index = 0,
    score = 0,
    helped = false,
    closed = false,
    session,
    thinking = false
  const lines = []
  function close() {
    closed = true
    reader.cancel()
    session?.destroy()
    stop()
  }
  function bubble(text, mine) {
    const row = document.createElement('p')
    row.className = mine ? 'myLine' : 'theirLine'
    row.dir = 'auto'
    row.textContent = text
    lines.push(row)
    const log = modal.querySelector('#turns')
    if (log) {
      log.append(row)
      log.scrollTop = log.scrollHeight
    }
  }
  function render() {
    const t = turns[index]
    dialog(
      c.name + ' conversation',
      `
      <small>${due ? 'One week later · ' : ''}Turn ${index + 1} of 3 · ${t.title || 'Guided practice'}</small>
      ${!index && !due && exchanges[c.id] ? '<label class="situation">Situation <select id="situation"><option value="0">Café · water</option><option value="1">Café · coffee</option>' + exchanges[c.id].map(([title], i) => '<option value="' + (i + 2) + '">' + title + '</option>').join('') + '</select></label>' : ''}
      <div id="turns" aria-live="polite"></div>
      ${t.line ? `<div class="sample"><bdi lang="${c.tag}">${esc(t.line)}</bdi> ${btn('playLine', 'Listen', 'link')}</div>` : ''}
      <h3>${esc(t.task)}</h3>
      <form id="sayForm"><input aria-label="Your reply" dir="auto" lang="${c.tag}" maxlength="250" required placeholder="Reply in ${c.name}">
      <div class="actions"><button type="submit" class="primary">Reply</button>${reader.available() ? '<button type="button" class="outline" id="talkMic">Speak</button>' : ''}</div></form>
      <p id="response" role="status"></p><div id="help"><button class="link" id="example">Show an example</button></div>
      <small>Practice with sample answers. Other wording can be valid. Only the result is saved.</small>

      ${index === 0 && !due && selected < 2 && host.LanguageModel ? '<button id="freeChat" class="outline wide">Try on-device AI conversation</button>' : ''}`,
    )
    const log = modal.querySelector('#turns')
    log.append(...lines)
    log.scrollTop = log.scrollHeight
    const form = modal.querySelector('form'),
      field = form.querySelector('input'),
      status = modal.querySelector('#response')
    const selector = modal.querySelector('#situation')
    if (selector) {
      selector.value = String(selected)
      selector.onchange = () => {
        selected = Number(selector.value)
        turns = scenario(c, selected)
        helped = false
        reader.cancel()
        stop()
        render()
      }
    }
    modal.querySelector('[data-a="playLine"]')?.addEventListener('click', () => speak(t.line))
    modal.querySelector('#talkMic')?.addEventListener('click', () => {
      stop()
      status.textContent = 'Listening on this device…'
      const draft = field.value
      reader.listen(c, (text) => {
        if (!closed && field.isConnected) {
          if (field.value !== draft) {
            status.textContent = 'Kept your edited reply.'
            return
          }
          if (text) field.value = text
          status.textContent = text
            ? 'Check the words, then send.'
            : 'Could not hear a reply. Type it or check the installed language pack.'
        }
      })
    })
    function advance(ok) {
      reader.cancel()
      stop()
      if (ok && !helped) score++
      if (t.line) bubble(t.line, false)
      bubble(field.value.trim() || t.model, true)
      helped = false
      if (++index < turns.length) return render()
      dialog(
        'Conversation complete',
        `<h3>${score} of 3 matched without help</h3><div id="turns" class="transcript"></div><p>Repeat the exchange aloud without looking. These results reflect example matches, not a fluency level.</p><button id="storeTalk" class="primary wide">Save practice</button><small id="saveResult" role="status"></small>`,
      )
      modal.querySelector('#turns').append(...lines)
      modal.querySelector('#storeTalk').onclick = async (e) => {
        e.target.disabled = true
        try {
          await save({ score, delayed: due, scene: selected })
        } catch {
          e.target.disabled = false
          modal.querySelector('#saveResult').textContent = 'Could not save practice. Try again.'
        }
      }
    }
    function show() {
      if (selector) selector.disabled = true
      helped = true
      modal.querySelector('#help').innerHTML =
        `<div class="sample"><bdi>${esc(t.model)}</bdi> <button class="link" id="hearModel">Listen</button></div><button class="link" id="skipTurn">Continue with help</button>`
      modal.querySelector('#hearModel').onclick = () => speak(t.model)
      modal.querySelector('#skipTurn').onclick = () => advance(false)
    }
    modal.querySelector('#example').onclick = show
    form.onsubmit = (e) => {
      e.preventDefault()
      if (!field.value.trim()) return
      if (session) return send(field.value.trim())
      const result = replyType(c, t, field.value)
      if (result === 'match') return advance(true)
      status.textContent =
        result === 'alternative'
          ? 'That asks for the other drink. Try switching.'
          : 'I could not match this wording. Compare with the example or try again.'
      show()
    }
    async function send(input) {
      if (thinking) return
      thinking = true
      field.value = ''
      bubble(input, true)
      status.textContent = 'Thinking on this device…'
      try {
        const reply = await session.prompt(input)
        if (!closed) {
          bubble(reply.slice(0, 600), false)
          status.textContent = 'AI replies may contain mistakes.'
          if (!document.hidden && reply.length <= 300) speak(reply, false, true)
        }
      } catch {
        status.textContent = 'Conversation unavailable. Close and try again.'
      } finally {
        thinking = false
      }
    }
    const ai = modal.querySelector('#freeChat')
    if (ai)
      ai.onclick = async () => {
        ai.disabled = true
        try {
          const opts = aiOptions(c)
          if ((await host.LanguageModel.availability(opts)) !== 'available') throw Error()
          if (closed || !ai.isConnected) return
          const local = await host.LanguageModel.create({
            ...opts,
            initialPrompts: [
              {
                role: 'system',
                content:
                  'You are a friendly café server. Speak only ' +
                  c.name +
                  '. Respond naturally in at most two short beginner sentences. Ask a follow-up question about the order. The customer is learning. Do not ask for personal data.',
              },
            ],
          })
          if (closed || !ai.isConnected) {
            local.destroy()
            return
          }
          session = local
          modal.querySelector('small').textContent = 'On-device AI · Free conversation'
          modal.querySelector('h3').textContent = 'Talk with the server in ' + c.name
          modal.querySelector('#situation')?.parentElement.remove()
          modal.querySelector('#help').remove()
          ai.remove()
          status.textContent = 'AI replies may contain mistakes. This chat is not scored.'
        } catch {
          status.textContent =
            'On-device AI is unavailable for this browser or language. Guided practice is ready.'
        }
      }
  }
  render()
  return close
}
