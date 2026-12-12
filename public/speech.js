import { recordings } from './recordings.js'

export function clips(course) {
  return Object.values(recordings[course.id] || {})
}
export function clipFor(course, text) {
  const rows = recordings[course.id]
  return rows && Object.hasOwn(rows, text) ? rows[text] : null
}
// Only return voices appropriate for this course. A matching locale is not a pronunciation review.
const aliases = { iw: 'he', in: 'id', ji: 'yi', cmn: 'zh' }
function locale(tag) {
  const parts = String(tag || '')
    .trim()
    .toLowerCase()
    .replaceAll('_', '-')
    .split('-')
  const language = aliases[parts[0]] || parts[0]
  const region = parts.slice(1).find((p) => /^[a-z]{2}$|^\d{3}$/.test(p))
  return { language, region, parts }
}
export function matchesVoice(course, voice) {
  if (!voice?.name || !voice.lang || voice.installed === false) return false
  const target = locale(course.tag)
  const { language, region, parts } = locale(voice.lang)
  const cantonese = /cantonese|粵語|粤语|廣東話|广东话|\byue\b/i.test(voice.name) || parts.includes('yue')
  const shanghai = /shanghainese|上海话|上海話|\bshanghai\b/i.test(voice.name)
  if (course.id === 'yue') {
    if (/mandarin|普通话|普通話/i.test(voice.name)) return false
    return (language === 'yue' || (language === 'zh' && cantonese)) && region === 'hk'
  }
  if (course.id === 'sl' && voice.lang.toLowerCase() === 'sl') return true
  if (course.id === 'wuu') return language === 'wuu' && shanghai
  if (course.id === 'zh') {
    return (
      language === 'zh' &&
      region === 'cn' &&
      !cantonese &&
      !shanghai &&
      !parts.includes('wuu') &&
      !parts.includes('hant')
    )
  }
  return language === target.language && (!target.region || target.region === region)
}
export function voiceList(course, inventory) {
  return inventory
    .filter((v) => matchesVoice(course, v))
    .map((raw) => {
      const online = raw.localService !== true
      const quality = Number(raw.quality) || 300
      const enhanced = /natural|enhanced|neural|premium|studio|high quality|wavenet|高清/i.test(raw.name)
      return {
        raw,
        name: raw.name,
        lang: raw.lang,
        online,
        id: JSON.stringify([raw.voiceURI || raw.name, raw.lang, online]),
        score:
          quality +
          (enhanced ? 150 : 0) +
          (raw.default ? 5 : 0) +
          (locale(raw.lang).region === locale(course.tag).region ? 10 : 0),
      }
    })
    .sort((a, b) => Number(a.online) - Number(b.online) || b.score - a.score || a.name.localeCompare(b.name))
}
export function chooseVoice(list, id) {
  if (id === 'off') return null
  if (id && id !== 'auto') return list.find((v) => v.id === id) || null
  return list.find((v) => !v.online) || null
}

// Use kana to disambiguate isolated kanji without altering the written lesson.
const readings = new Map([
  ['一', 'いち'],
  ['二', 'に'],
  ['三', 'さん'],
  ['四', 'よん'],
  ['今日', 'きょう'],
  ['明日', 'あした'],
  ['今', 'いま'],
  ['後で', 'あとで'],
  ['二人です。', 'ふたりです。'],
])
export function spokenText(course, text) {
  const clean = text.normalize('NFC').trim()
  return course.id === 'ja' ? readings.get(clean) || clean : clean
}

export function pronunciation(device, host, report) {
  let inventory = [],
    course,
    list = [],
    selection,
    utterance,
    callback,
    recording,
    serial = 0
  const overrides = new Map()
  const storageKey = (id) => 'saytrail.voice.v1.' + id
  function refresh() {
    try {
      inventory = device ? JSON.parse(device.voices()) : Array.from(host.speechSynthesis?.getVoices() || [])
    } catch {
      inventory = []
    }
    course = null
  }
  function choices(target) {
    if (course !== target) {
      course = target
      list = voiceList(course, inventory)
      selection = overrides.get(course.id)
      if (!selection) {
        try {
          selection = host.localStorage.getItem(storageKey(course.id))
        } catch {
          /* Per-session preference only. */
        }
        selection = selection || 'auto'
      }
    }
    return { list, selection, voice: chooseVoice(list, selection) }
  }
  function stop() {
    serial++
    if (recording) {
      recording.audio.pause()
      host.URL.revokeObjectURL(recording.url)
      recording = null
    }
    utterance = null
    const notify = callback
    callback = null
    notify?.(false)
    if (device) device.stopAudio()
    else host.speechSynthesis?.cancel()
  }
  function select(target, id) {
    const { list } = choices(target)
    if (!['auto', 'off'].includes(id) && !list.some((v) => v.id === id)) return false
    stop()
    selection = id
    overrides.set(course.id, id)
    try {
      host.localStorage.setItem(storageKey(course.id), id)
      return true
    } catch {
      return false
    }
  }
  function failed(id) {
    if (id !== serial) return
    ended(id, false)
    report('That voice could not play. Choose another in Pronunciation.')
  }
  function ended(id, success = true) {
    if (id !== serial) return
    if (recording) {
      host.URL.revokeObjectURL(recording.url)
      recording = null
    }
    serial++
    utterance = null
    const notify = callback
    callback = null
    notify?.(success)
  }
  function play(target, text, slow = false, onComplete) {
    stop()
    const config = choices(target)
    const chosen = config.voice
    const clip = config.selection === 'auto' && host.Audio ? clipFor(target, text) : null
    if (!chosen && !clip) {
      onComplete?.(false)
      return report('Choose a matching voice in Pronunciation.')
    }
    callback = onComplete
    const id = serial
    const rate = slow ? 0.76 : 1
    const words = spokenText(target, text)
    try {
      if (clip) {
        const bytes = Uint8Array.from(host.atob(clip.data), (c) => c.charCodeAt(0))
        const audio = new host.Audio()
        const url = host.URL.createObjectURL(new Blob([bytes], { type: 'audio/' + clip.format }))
        recording = { url, audio }
        audio.src = url
        audio.playbackRate = rate
        audio.onended = () => ended(id)
        audio.onerror = () => failed(id)
        audio.play().catch(() => failed(id))
        return
      }
      if (device) {
        if (!device.speakVoice(chosen.raw.voiceURI, chosen.name, chosen.lang, chosen.online, words, rate, id))
          failed(id)
        return
      }
      const u = new host.SpeechSynthesisUtterance(words)
      u.voice = chosen.raw
      u.lang = chosen.lang
      u.rate = rate
      u.onerror = (e) => {
        if (!['interrupted', 'canceled'].includes(e.error)) failed(id)
        else ended(id, false)
      }
      u.onend = () => ended(id)
      utterance = u
      host.speechSynthesis.speak(utterance)
    } catch {
      failed(id)
    }
  }
  return { choices, select, play, stop, refresh, failed, ended }
}
