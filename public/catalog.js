// Flags are representative locations, not claims that a language belongs to one country.
const regions = [
  [
    'Europe',
    'sq:al be:by bs:ba bg:bg ca:ad hr:hr cs:cz da:dk nl:nl en:us et:ee fi:fi fr:fr de:de el:gr hu:hu is:is ga:ie it:it lv:lv lt:lt lb:lu mk:mk mt:mt nb:no pl:pl pt:br ro:ro rm:ch ru:ru sr:rs sk:sk sl:si es:es sv:se uk:ua',
  ],
  [
    'Asia',
    'ar:sa hy:am az:az bn:bd fil:ph ka:ge he:il hi:in id:id ja:jp ko:kr ms:my zh:cn ne:np fa:ir th:th tr:tr ur:pk vi:vn',
  ],
  ['Other languages', 'af:za am:et gn:py ht:ht sw:tz zu:za'],
]
export const groups = regions.map(([name, entries]) => ({
  name,
  ids: entries.split(' ').map((row) => row.split(':')[0]),
}))
export const flags = Object.fromEntries(
  regions.flatMap(([, entries]) => entries.split(' ').map((row) => row.split(':'))),
)
export const archived = ['eo', 'gd', 'haw', 'la', 'nv', 'qhv', 'wuu', 'tlh', 'cy', 'yi', 'yue']
const legacy = { gd: 'gb-sct', haw: 'us', la: 'va', nv: 'us', wuu: 'cn', cy: 'gb-wls', yue: 'hk' }
export function flag(id) {
  return flags[id] ?? legacy[id] ?? 'archive'
}
const names = {
  de: 'Deutsch',
  sl: 'Slovene slovenščina slovenački',
  nb: 'Norwegian norsk bokmål',
  es: 'Español',
  fr: 'Français',
  pt: 'Português',
  it: 'Italiano',
  zh: 'Chinese 中文',
  ja: '日本語',
  ko: '한국어',
  ru: 'Русский',
  uk: 'Українська',
  ar: 'العربية',
  hi: 'हिन्दी',
  ht: 'Kreyòl ayisyen Haiti',
  zu: 'isiZulu South Africa',
  sw: 'Kiswahili',
  he: 'עברית',
  tr: 'Türkçe',
  sr: 'Srpski српски',
  hr: 'Hrvatski',
  sk: 'Slovenčina',
  cs: 'Čeština',
  hu: 'Magyar',
  el: 'Ελληνικά',
  nl: 'Nederlands',
  pl: 'Polski',
  fa: 'Farsi فارسی',
  ro: 'Română',
  sq: 'Shqip',
  bg: 'Български',
  et: 'Eesti',
  ga: 'Gaeilge',
  is: 'Íslenska',
  lv: 'Latviešu',
  lt: 'Lietuvių',
  mt: 'Malti',
  da: 'Dansk',
  sv: 'Svenska',
  fi: 'Suomi',
  bn: 'বাংলা',
  th: 'ไทย',
  vi: 'Tiếng Việt',
  fil: 'Filipino Tagalog',
  hy: 'Հայերեն',
  az: 'Azərbaycan',
  ka: 'ქართული',
  mk: 'Македонски',
  be: 'Беларуская',
  lb: 'Lëtzebuergesch',
  rm: 'Rumantsch',
  bs: 'Bosanski',
  am: 'አማርኛ',
  ne: 'नेपाली',
  ms: 'Melayu',
  ur: 'اردو',
  id: 'Bahasa Indonesia',
}
const key = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
export function catalog(courses, state, query = '') {
  const previous = new Set([
    state.prefs.lang,
    ...state.sessions.map((s) => s.lang),
    ...state.prefs.saved.map((x) => x.split(':')[0]),
    ...Object.keys(state.prefs.placements ?? {}),
  ])
  return [...groups, { name: 'Previous courses', ids: archived.filter((id) => previous.has(id)) }]
    .map(({ name, ids }) => ({
      name,
      rows: ids
        .map((id) => courses[id])
        .filter((c) => key([c.name, names[c.id], c.id].join(' ')).includes(key(query)))
        .sort((a, b) => a.name.localeCompare(b.name, 'en')),
    }))
    .filter((g) => g.rows.length)
}
