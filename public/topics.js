import { pictures } from './pictures.js'
import { library } from './library.js'

export function expand(course) {
  course.coreLength = course.units.length
  course.sections = []
  for (const [topic, rows] of library[course.id] ?? pictures[course.id]) {
    const source = rows[0][2]
    const name =
      topic !== 'Mixed practice'
        ? topic
        : source.startsWith('T')
          ? 'Conversation mix'
          : source === 'W'
            ? 'Dictionary mix'
            : 'Vocabulary mix'
    const start = course.units.length
    const total = rows.length / 4
    for (let offset = 0; offset < rows.length; offset += 4) {
      const first = rows[offset]
      const title = name + (total > 1 ? ' · ' + (offset / 4 + 1) : '')
      const desc = rows
        .slice(offset, offset + 2)
        .map((row) => row[1])
        .join(' · ')
      course.units.push([title, first[2].startsWith('T') ? 'messages-square' : 'book-open', desc])
      course.tips?.push('Listen first, then say each example. Cover the text and try again from memory.')
      for (const [word, hint, source] of rows.slice(offset, offset + 4)) {
        const picture = source.codePointAt(0) > 255 ? source : ''
        course.items.push({ i: course.items.length, word, hint, picture, source })
      }
    }
    course.sections.push({ name, start, total })
  }
}

// Keep a session short and test the least secure items first within a topic.
export function topicCheck(course, section, stats, shuffle) {
  const { start, total } = course.sections[section]
  const ids = course.items
    .slice(start * 4, (start + total) * 4)
    .filter((x) => stats.completed.has(Math.floor(x.i / 4)))
    .map((x) => x.i)
  return shuffle(ids)
    .sort((a, b) => (stats.cards[a]?.level || 0) - (stats.cards[b]?.level || 0))
    .slice(0, 8)
}

export function sourceNote(item) {
  if (!item?.source) return ''
  const code = item.source
  if (code === 'DE') return 'Saytrail · German in context'
  if (code === 'O') return 'Vocabulary reference · David J. Peterson, High Valyrian Glyph List'
  if (code.startsWith('T')) return 'Tatoeba contributors · ' + code.slice(1) + ' · tatoeba.org · CC BY 2.0 FR'
  if (code === 'W')
    return (
      'Wiktionary contributors via Kaikki · Adapted gloss · CC BY-SA 4.0 · https://en.wiktionary.org/wiki/' +
      encodeURIComponent(item.word)
    )
  return 'Unicode CLDR 48 · © 2019-2025 Unicode, Inc. · Unicode License v3'
}
