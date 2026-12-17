import { guideBlocks } from './guide.js'
import { normalize, options, shuffle } from './core.js'

// Three recognition tasks and two short productions per round. Keep the keys out of the rendered prompt.
const pick = (prompt, answer, ...others) => ({ prompt, answer, choices: [answer, ...others] })
const type = (prompt, answer, ...also) => ({ prompt, answer, also })
const german = [
  [
    'Everyday basics',
    pick('Wann fährt der Bus?', 'Um acht Uhr.', 'Am Bahnhof.', 'Mit dem Zug.', 'Zwei Euro.'),
    type('Use the present indicative of sein. Ich ___ heute zu Hause.', 'bin'),
    pick(
      '„Ich nehme zwei Brötchen und einen Kaffee.“ What did the customer order?',
      'Two rolls and one coffee',
      'A roll and two coffees',
      'Two coffees and a cake',
      'Two rolls and a tea',
    ),
    pick('Wir ___ in Berlin.', 'wohnen', 'wohne', 'wohnt', 'wohnst'),
    type('Write the German word for tomorrow.', 'morgen'),
  ],
  [
    'Everyday interactions',
    pick(
      '„Der Zug fährt nicht um halb neun, sondern eine Viertelstunde später.“ Wann fährt er?',
      '8.45 Uhr',
      '8.15 Uhr',
      '9.15 Uhr',
      '9.45 Uhr',
    ),
    type('Complete the separable verb anrufen. Ich rufe dich morgen ___.', 'an'),
    pick(
      'Welche Frage passt zu „Aus der Schweiz“?',
      'Woher kommst du?',
      'Wohin fährst du?',
      'Wie lange bleibst du?',
      'Wo wohnst du?',
    ),
    type('Use the present indicative of können. ___ du mir helfen?', 'kannst'),
    pick(
      'Sie möchten im Restaurant bezahlen. Was sagen Sie?',
      'Die Rechnung, bitte.',
      'Guten Appetit!',
      'Was empfehlen Sie?',
      'Ist hier noch frei?',
    ),
  ],
  [
    'Cases and past events',
    pick('Der Hund liegt unter ___ Tisch.', 'dem', 'den', 'der', 'das'),
    type('Use the definite article. Ich lege das Buch auf ___ Tisch.', 'den'),
    pick(
      '„Lena hat Max ihr Fahrrad geliehen. Er bringt es am Freitag zurück.“ Wem gehört das Fahrrad?',
      'Lena',
      'Max',
      'Beiden zusammen',
      'Das wird nicht gesagt.',
    ),
    pick(
      'Welcher Satz ist richtig?',
      'Wir sind früh aufgestanden.',
      'Wir haben früh aufgestanden.',
      'Wir sind früh geaufsteht.',
      'Wir haben früh aufstehen.',
    ),
    type('Use the past participle of verlieren. Ich habe meine Karte ___.', 'verloren'),
  ],
  [
    'Linking ideas',
    pick(
      'Ich bleibe heute zu Hause, weil ___.',
      'ich mich nicht wohlfühle',
      'ich fühle mich nicht wohl',
      'fühle ich mich nicht wohl',
      'mich ich nicht wohlfühle',
    ),
    type('Complete the relative clause. Die Kollegin, mit ___ ich arbeite, kommt aus Köln.', 'der'),
    pick(
      '„Obwohl alle mit einer Absage gerechnet hatten, fand das Konzert statt.“ Was geschah?',
      'Das Konzert fand trotz der Erwartungen statt.',
      'Es wurde abgesagt.',
      'Niemand hatte eine Absage erwartet.',
      'Alle blieben zu Hause.',
    ),
    type('Use the past perfect. Nachdem er den Brief gelesen ___, rief er an.', 'hatte'),
    pick(
      'Welche indirekte Frage ist richtig?',
      'Sie fragt, ob wir Zeit haben.',
      'Sie fragt, haben wir Zeit.',
      'Sie fragt, ob haben wir Zeit.',
      'Sie fragt, dass wir Zeit haben?',
    ),
  ],
  [
    'Conditions and consequences',
    type(
      'Use sein in the past counterfactual. Wenn ich früher losgefahren ___, hätte ich den Zug erreicht.',
      'wäre',
    ),
    pick(
      '„Die Lieferung kommt morgen, es sei denn, der Zoll hält sie auf.“ Was könnte sie verzögern?',
      'Eine Kontrolle an der Grenze',
      'Ein Streik beim Lieferdienst',
      'Ein Fehler bei der Bestellung',
      'Eine verspätete Zahlung',
    ),
    pick(
      '„Der Antrag dürfte bereits vorliegen.“ Wie sicher ist die Aussage?',
      'Es ist wahrscheinlich.',
      'Es ist verboten.',
      'Es ist ausgeschlossen.',
      'Es ist vorgeschrieben.',
    ),
    type('Complete the perfect passive with werden. Die Straße ist gestern gesperrt ___.', 'worden'),
    pick(
      'Welche Form drückt Bedauern über die Vergangenheit aus?',
      'Hätte ich doch besser aufgepasst!',
      'Ich passe jetzt besser auf.',
      'Ich werde besser aufpassen.',
      'Ich würde künftig besser aufpassen.',
    ),
  ],
  [
    'Reporting and inference',
    type('Use Konjunktiv I of sein. Die Ministerin erklärte, die Lage ___ unter Kontrolle.', 'sei'),
    pick(
      '„Die Zahl der Beschwerden ist gesunken. Ob das an der Reform liegt, bleibt offen.“ Was ist belegt?',
      'Es gab weniger Beschwerden.',
      'Die Reform war wirksam.',
      'Die Reform blieb wirkungslos.',
      'Die Beschwerden verschwanden ganz.',
    ),
    pick(
      'Was bedeutet „Der Antrag bedarf einer eingehenden Prüfung“?',
      'Man muss ihn gründlich prüfen.',
      'Man hat ihn bereits genehmigt.',
      'Er darf nicht mehr geprüft werden.',
      'Man verlangt eine neue Einreichung.',
    ),
    type(
      'Report this in Konjunktiv I. „Ich habe nichts gewusst.“ Er behauptet, er ___ nichts gewusst.',
      'habe',
    ),
    pick(
      '„Die Maßnahme ist zwar günstig, greift aber zu kurz.“ Was kritisiert die Autorin?',
      'Die Maßnahme löst das Problem nur teilweise.',
      'Die Maßnahme ist zu teuer.',
      'Die Umsetzung dauert zu lange.',
      'Die Kosten sind unklar.',
    ),
  ],
]

// Numbers are zero-based plan positions. The German focus stages follow the unchanged v1.6 stages.
export function starts(c) {
  if (c.id === 'de') {
    const first = guideBlocks(c).findIndex((units) => units[0] === c.focusStart)
    return [0, 1, ...Array.from({ length: german.length - 1 }, (_, i) => first + i)]
  }
  const length = c.weeks?.length ?? guideBlocks(c).length
  return Array.from({ length: Math.min(length, 3) }, (_, i) => i)
}
export function validPlacement(c, start) {
  return Number.isInteger(start) && starts(c).includes(start)
}
export function place(prefs, c, start, reset = false) {
  if (!c?.units || !validPlacement(c, start) || typeof reset !== 'boolean' || (reset && start !== 0))
    throw new TypeError('Invalid starting point.')
  const placements = { ...prefs.placements }
  if (reset) delete placements[c.id]
  else if (start > 0) placements[c.id] = Math.max(placements[c.id] ?? 0, start)
  return { ...prefs, placements }
}
export function assessment(c) {
  if (c.id === 'de')
    return german.map(([name, ...questions]) => ({
      name,
      questions: questions.map((q) => (q.choices ? { ...q, choices: shuffle(q.choices) } : q)),
    }))
  const blocks = c.weeks?.map((w) => w.lessons) ?? guideBlocks(c)
  return blocks.slice(0, starts(c).length - 1).map((units, k) => {
    const ids = units.map((n) => shuffle([0, 1, 2, 3]).map((i) => 4 * n + i))
    // Cover distinct lessons before taking a second example from a shorter stage.
    const selected = [0, 1, 2, 3].flatMap((i) => ids.map((pool) => pool[i])).slice(0, 5)
    return {
      name: (c.weeks ? 'Week ' : 'Stage ') + (k + 1),
      questions: selected.map((id, i) => {
        const { word, hint } = c.items[id]
        if (i === 1 || i === 4)
          return type('Write in ' + c.name + ' · ' + hint, word, ...(c.variants?.[id] ?? []))
        return i === 2
          ? { prompt: hint, answer: word, choices: options(c, id, 'word') }
          : { prompt: word, answer: hint, choices: options(c, id, 'hint') }
      }),
    }
  })
}
export function matches(c, q, text) {
  if (q.choices) return text === q.answer
  const key = (s) => {
    const x = normalize(s, c.id)
    return c.id === 'de'
      ? x.replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss')
      : x
  }
  return !!key(text) && [q.answer, ...q.also].some((x) => key(x) === key(text))
}
export function outcome(c, scores) {
  const targets = starts(c)
  if (
    !scores.length ||
    scores.length >= targets.length ||
    scores.some((x) => !Number.isInteger(x) || x < 0 || x > 5) ||
    scores.slice(0, -1).some((x) => x < 4)
  )
    throw Error('Invalid assessment')
  const pass = scores.at(-1) >= 4
  if (pass && scores.length < targets.length - 1) return null
  return targets[scores.length - Number(!pass)]
}
