import { shuffle } from './core.js'
const stories = {
  de: [
    [
      'An unexpected guest',
      'Kurz vor Feierabend klingelte es an der Hintertür der Bäckerei. Lara rechnete mit dem Lieferanten. Vor ihr stand jedoch ein Junge mit einem leeren Korb. Seine Großmutter hatte Brot bestellt und schon bezahlt. Als Lara den Namen hörte, holte sie zwei Laibe aus dem Regal.',
      'Why did the boy come?',
      'To collect an order',
      'To pay a bill',
      'To deliver bread',
      'To return the basket',
    ],
    [
      'A changed plan',
      'Ursprünglich wollte die Stadt den Parkplatz neben der Schule verkaufen. Die Eltern schlugen stattdessen einen Garten vor. Für die Pflege fehlte der Schule allerdings das Geld. Erst als eine Gärtnerei anbot, die Kosten zu übernehmen, stimmte der Rat dem Vorschlag der Eltern zu.',
      'What made the garden possible?',
      'An offer to cover the costs',
      'A sale of school land',
      'A vote against the garden',
      'Higher parking fees',
    ],
    [
      'A misleading figure',
      'Die Zahl der Fahrgäste war im Juli doppelt so hoch wie im Juni. Der Bürgermeister sah darin den Erfolg des neuen Fahrplans. Die Verkehrsbetriebe wiesen jedoch darauf hin, dass wegen einer Baustelle kaum Autos in die Innenstadt gelangten. Erst die Zahlen nach Abschluss der Arbeiten könnten die Vermutung bestätigen.',
      'Why is the claim premature?',
      'Road works also affected travel',
      'The timetable was unchanged',
      'July data is missing',
      'All buses stopped running',
    ],
  ],
  sl: [
    [
      'At the market',
      'Maja gre na tržnico. Kupiti želi jabolka in kruh. Jabolka so danes predraga. Kupi hruške in kruh. Doma pripravi zajtrk.',
      'What did Maja buy instead of apples?',
      'Pears',
      'Milk',
      'Coffee',
      'Plums',
    ],
    [
      'A rainy Saturday',
      'V soboto sva z Ano želela na izlet v hribe. Zjutraj je začelo močno deževati. Namesto na izlet sva šla v knjižnico. Ko je popoldne posijalo sonce, sva se peš vrnila domov.',
      'When did they walk home?',
      'In the afternoon',
      'Before breakfast',
      'On Sunday',
      'At midnight',
    ],
    [
      'The missing key',
      'Ko sem prišel domov, v žepu nisem našel ključa. Poklical sem sestro, ker sem mislil, da sem ga pozabil pri njej. Medtem ko je iskala ključ, sem odprl nahrbtnik. Ključ je bil pod knjigo.',
      'Where was the key?',
      'In a backpack',
      'At his sister’s place',
      'In a pocket',
      'Under the door',
    ],
  ],
}
export function splitText(text) {
  return (
    text
      .slice(0, 4000)
      .trim()
      .match(/[^.!?。！？؟।\n]+[.!?。！？؟।]*|[.!?。！？؟।]+/gu)
      ?.flatMap((line) =>
        Array.from(line.trim().match(/.{1,200}(?:\s|$)|.{1,200}/gu) || [], (s) => s.trim()).filter(Boolean),
      ) || []
  )
}
export function reading({ c, dialog, modal, esc, speech }) {
  const library = stories[c.id] || []
  const local = () => speech.choices(c).voice?.online === false
  dialog(
    'Read and listen',
    `<div id="reading"><p>${c.name} · Listen first, then reveal the text and retell it in your own words.</p>
 ${library.map(([title], i) => `<button class="outline wide" data-story="${i}">${title}</button>`).join('')}
 <label for="passage">Your own text</label><textarea id="passage" rows="5" spellcheck="false" maxlength="4000" placeholder="Paste up to 4,000 characters in ${c.name}"></textarea>
 <small>Cleared when you close. Personal text can only play with an offline voice.</small><button class="primary wide" id="readPaste">Open text</button>
 <p role="status" id="readStatus"></p></div>`,
  )
  const root = modal.querySelector('#reading')
  root
    .querySelectorAll('[data-story]')
    .forEach((button) => (button.onclick = () => open(library[Number(button.dataset.story)])))
  root.querySelector('#readPaste').onclick = () =>
    open(['My text', root.querySelector('textarea').value], true)
  function open([title, text, question, ...answers], personal = false) {
    const lines = splitText(text)
    if (!lines.length) {
      root.querySelector('#readStatus').textContent = 'Paste a passage first.'
      return
    }
    const playable = personal ? local() : !!speech.choices(c).voice
    root.innerHTML = `<h3>${title}</h3>
 ${playable ? '<button id="sequence" class="primary">Listen</button> <label><input id="slowRead" type="checkbox"> Slow</label>' : '<p>Choose a matching ' + (personal ? 'offline ' : '') + 'voice in Settings for audio.</p>'}
 <details ${playable ? '' : 'open'}><summary>Transcript · ${lines.length} parts</summary>${lines.map((s, i) => `<p dir="auto" lang="${c.tag}">${playable ? '<button class="link" data-part="' + i + '">▶ ' + (i + 1) + '</button> ' : ''}${esc(s)}</p>`).join('')}</details>
 ${
   question
     ? `<h3>${question}</h3>${shuffle(answers)
         .map((a) => `<button class="outline wide" data-choice>${a}</button>`)
         .join('')}`
     : '<p>Cover the passage. Write a summary from memory and check it against the original.</p>'
 }
 <p role="status" id="readStatus"></p><button class="link" id="backReader">Choose another text</button>`
    modal.scrollTop = 0
    const status = root.querySelector('#readStatus')
    const control = root.querySelector('#sequence')
    let playing = false
    function stop() {
      playing = false
      speech.stop()
      if (control) control.textContent = 'Listen'
    }
    function play(i, continuous) {
      if (!root.isConnected || !modal.open || document.hidden || (personal && !local())) return stop()
      playing = true
      control.textContent = 'Stop · ' + (i + 1) + ' / ' + lines.length
      speech.play(c, lines[i], root.querySelector('#slowRead').checked, (ok) => {
        if (playing && continuous && ok && i + 1 < lines.length) return play(i + 1, true)
        playing = false
        control.textContent = 'Listen again'
      })
    }
    if (control) control.onclick = () => (playing ? stop() : play(0, true))
    for (const button of root.querySelectorAll('[data-part]'))
      button.onclick = () => {
        stop()
        play(Number(button.dataset.part), false)
      }
    for (const button of root.querySelectorAll('[data-choice]'))
      button.onclick = () => {
        status.textContent =
          button.textContent === answers[0]
            ? 'Correct. Which sentence helped you decide?'
            : 'Try again. Listen for the detail in the transcript.'
      }
    root.querySelector('#backReader').onclick = () => {
      stop()
      reading({ c, dialog, modal, esc, speech })
    }
  }
}
