import { courses } from './public/courses.js'
import { spokenText } from './public/speech.js'
import { writeFileSync } from 'node:fs'

const [, , file, id] = process.argv
if (!file?.endsWith('.csv') || (id && !Object.hasOwn(courses, id))) {
  throw Error('Use node review-speech.mjs new-file.csv [course ID]')
}
const rows = [
  [
    'Course',
    'Language tag',
    'Example',
    'Type',
    'Display text',
    'Speech input',
    'Device / engine',
    'Voice',
    'Review status',
    'Notes',
  ],
]
for (const course of id ? [courses[id]] : Object.values(courses)) {
  let n = 0
  function add(text, kind) {
    rows.push([course.name, course.tag, ++n, kind, text, spokenText(course, text), '', '', 'Unreviewed', ''])
  }
  for (const item of course.items) add(item.word, 'Lesson')
  for (const week of course.weeks || []) {
    add(week.passage, 'Reading')
    add(week.model, 'Model answer')
  }
}
function cell(value) {
  const text = String(value)
  const prefix = /^\s*[=+@-]/.test(text) ? "'" : ''
  return '"' + prefix + text.replaceAll('"', '""') + '"'
}
writeFileSync(file, '\uFEFF' + rows.map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n', {
  flag: 'wx',
})
console.log('Wrote', rows.length - 1, 'examples')
