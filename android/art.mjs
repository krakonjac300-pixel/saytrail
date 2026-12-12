import fs from 'node:fs'
import { Resvg } from '@resvg/resvg-js'
const face = fs.readFileSync('public/pip.svg', 'utf8').replace(/<svg[^>]*>|<\/svg>/g, '')
const badge =
  '<path fill="white" fill-rule="evenodd" d="M17 51Q11 3 23 10L47 24Q60 20 73 24L97 10Q109 3 103 51C122 124 -2 124 17 51M35 55a7 8 0 1 0 14 0a7 8 0 1 0 -14 0M71 55a7 8 0 1 0 14 0a7 8 0 1 0 -14 0M51 71Q60 66 69 71Q69 74 60 81Q51 74 51 71"/>'
const cat = `<path fill="#ee4936" d="M38 94Q59 99 82 92L98 113L73 108L64 117L38 102Z"/><g transform="translate(9 17) scale(.85) rotate(-6 60 46)">${face}</g><path fill="#ffda59" d="M87 7L90 15L99 18L90 21L87 29L84 21L76 18L84 15Z"/>`
const bg =
  '<defs><linearGradient id="sky" x2="0.35" y2="1"><stop stop-color="#4788fc"/><stop offset="1" stop-color="#1742be"/></linearGradient></defs><rect width="120" height="120" rx="27" fill="url(#sky)"/>'
const svg = (inside) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">' + inside + '</svg>'
const logo = svg(bg + cat)
function png(path, art, width) {
  const raster = new Resvg(art, { fitTo: { mode: 'width', value: width } }).render()
  fs.writeFileSync(path, raster.asPng())
}
fs.mkdirSync('android/res/drawable-nodpi', { recursive: true })
fs.writeFileSync('public/logo.svg', logo)
png('public/logo.png', logo, 192)
png('public/badge.png', svg(badge), 96)
png('android/res/drawable-nodpi/pip.png', logo, 256)
png(
  'android/res/drawable-nodpi/foreground.png',
  svg('<g transform="translate(20 20) scale(.667)">' + cat + '</g>'),
  432,
)
png('android/res/drawable-nodpi/mark.png', svg(badge), 128)
