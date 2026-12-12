import { normalize } from './core.js'
import { spokenText } from './speech.js'

// Word overlap measures what the recognizer understood. It cannot grade an accent.
export function compareWords(course, expected, heard) {
  function tokens(text) {
    const value = normalize(text, course.id)
      .replace(/[“”":;()…]/gu, ' ')
      .trim()
    if (['ja', 'zh', 'yue', 'wuu'].includes(course.id)) return [...value.replace(/\s/g, '')]
    return value.split(/\s+/).filter(Boolean)
  }
  const b = tokens(heard).slice(0, 240)
  const scores = [...new Set([expected, spokenText(course, expected)])].map((model) => {
    const a = tokens(model).slice(0, 240)
    const matrix = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1))
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        matrix[i][j] =
          a[i - 1] === b[j - 1] ? matrix[i - 1][j - 1] + 1 : Math.max(matrix[i - 1][j], matrix[i][j - 1])
    let i = a.length,
      j = b.length
    const overlap = matrix[i][j]
    const missing = []
    while (i > 0) {
      if (j && a[i - 1] === b[j - 1]) {
        i--
        j--
      } else if (j && matrix[i][j - 1] > matrix[i - 1][j]) j--
      else missing.unshift(a[--i])
    }
    return { percent: Math.round((100 * overlap) / Math.max(1, a.length, b.length)), missing }
  })
  return scores.sort((a, b) => b.percent - a.percent)[0]
}

export function listener(phone, host = window) {
  let seq = 0,
    client,
    timer,
    pending
  const Speech = host.SpeechRecognition || host.webkitSpeechRecognition
  function available() {
    if (phone) {
      try {
        return !!phone.canRecognize?.()
      } catch {
        return false
      }
    }
    return !!Speech && 'processLocally' in Speech.prototype
  }
  function finish(id, transcript) {
    if (id !== seq || !pending) return
    const done = pending
    seq++
    host.clearTimeout(timer)
    pending = null
    try {
      if (phone) phone.cancelRecognitionRequest()
      else client?.abort()
    } catch {
      /* The platform may already have stopped listening. */
    }
    client = null
    done(transcript || '')
  }
  if (phone) host.heard = finish
  function cancel() {
    finish(seq, '')
  }
  function listen(course, done) {
    cancel()
    const id = ++seq
    pending = done
    timer = host.setTimeout(() => finish(id, ''), 18000)
    try {
      if (!available()) return finish(id, '')
      if (phone) return phone.recognize(course.tag, id)
      client = new Speech()
      client.processLocally = true
      if (client.processLocally !== true) return finish(id, '')
      client.lang = course.tag
      client.interimResults = false
      client.onresult = (e) => finish(id, e.results[0][0].transcript)
      client.onerror = client.onend = () => finish(id, '')
      client.start()
    } catch {
      finish(id, '')
    }
  }
  return { available, listen, cancel }
}
