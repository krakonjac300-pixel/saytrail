import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { Resvg } from '@resvg/resvg-js'

const files = new Map()
for (const path of [
  'app.js',
  'placement.js',
  'assessment.js',
  'reading.js',
  'flags.svg',
  'catalog.js',
  'starters.js',
  'pictures.js',
  'german.js',
  'backup.js',
  'transfer.js',
  'guide.js',
  'dialogues.js',
  'conversation.js',
  'speaking.js',
  'recordings.js',
  'topics.js',
  'library.js',
  'recorder.js',
  'core.js',
  'courses.js',
  'curriculum.js',
  'effects.js',
  'speech.js',
  'path.js',
  'phone.js',
  'scenes.js',
  'slovenian.js',
  'style.css',
  'font.woff2',
  'extended.woff2',
  'logo.svg',
  'pip.svg',
  'coast.svg',
  'icons.svg',
  'logo.png',
  'badge.png',
]) {
  files.set(path, readFileSync('public/' + path))
}
for (const path of ['install.js', 'app.webmanifest']) files.set(path, readFileSync('web/' + path))
for (const path of ['Flags-License.txt', 'Icons-License.txt', 'Font-License.txt', 'LICENSE'])
  files.set(path, readFileSync(path))
files.set(
  'index.html',
  readFileSync('public/index.html', 'utf8')
    .replace('src="./app.js"', 'src="./install.js"')
    .replace(
      '</head>',
      `  <link rel="manifest" href="./app.webmanifest">
    <meta name="theme-color" content="#245de1">
    <link rel="apple-touch-icon" href="./logo.png">
  </head>`,
    ),
)
files.set(
  'icon.png',
  new Resvg(files.get('logo.svg'), { fitTo: { mode: 'width', value: 512 } }).render().asPng(),
)
const hash = createHash('sha256')
for (const [path, data] of files) hash.update(path).update(data)
const header =
  'const version=' +
  JSON.stringify(hash.digest('hex')) +
  '\nconst files=' +
  JSON.stringify([...files.keys()]) +
  '\n'
files.set('sw.js', header + readFileSync('web/sw.js', 'utf8'))
files.set('.nojekyll', '')
mkdirSync('docs', { recursive: true })
for (const path of readdirSync('docs')) {
  if (!files.has(path)) throw Error('Unexpected published file ' + path)
}
for (const [path, data] of files) writeFileSync('docs/' + path, data)
console.log('Built', files.size, 'static files in docs')
