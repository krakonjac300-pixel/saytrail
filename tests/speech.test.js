import test from 'node:test'
import assert from 'node:assert/strict'
import { courses } from '../public/courses.js'
import { pronunciation, voiceList, chooseVoice, spokenText, matchesVoice } from '../public/speech.js'

const local = (lang, name = lang) => ({ lang, name, localService: true })
const network = { ...local('sl-SI', 'Online Natural'), localService: false }
const inventory = [
  local('sl-SI', 'Basic'),
  local('sl_SI', 'Enhanced'),
  network,
  local('sk-SK', 'Slovak Premium'),
]

test('Every course rejects the other 44 courses and keeps the text intact', () => {
  let samples = 0
  const catalog = Object.values(courses)
  assert.equal(catalog.length, 72)
  for (const course of catalog) {
    const list = voiceList(
      course,
      catalog.map((c) => local(c.tag, c.name)),
    )
    assert.equal(list.length, 1, course.name)
    assert.equal(list[0].name, course.name)
    const phrases = course.items
      .map((x) => x.word)
      .concat((course.weeks || []).flatMap((w) => [w.passage, w.model]))
    for (const text of phrases) {
      const spoken = spokenText(course, text)
      assert.ok(spoken.length > 0 && spoken.length < 4000)
      if (course.id !== 'ja') assert.equal(spoken.normalize('NFD'), text.trim().normalize('NFD'))
      samples++
    }
  }
  assert.equal(samples, 93860 + 35 * 4 + 27 * 420)
})
test('Exact regions, legacy language tags, and distinct Chinese varieties', () => {
  for (const [id, tag] of [
    ['es', 'es-MX'],
    ['pt', 'pt-PT'],
    ['sl', 'sk-SK'],
    ['en', 'en-GB'],
    ['la', 'lv'],
    ['yi', 'he'],
    ['nb', 'nn'],
    ['zh', 'zh-HK'],
    ['zh', 'zh-TW'],
    ['zh', 'zh-Hant-CN'],
    ['yue', 'zh-HK'],
    ['wuu', 'wuu'],
    ['wuu', 'zh-CN'],
    ['tlh', 'en-US'],
    ['qhv', 'en-US'],
  ]) {
    assert.equal(matchesVoice(courses[id], local(tag)), false, id + ' ' + tag)
  }
  assert.ok(matchesVoice(courses.yue, local('zh-HK', 'Cantonese')))
  assert.ok(!matchesVoice(courses.zh, local('zh-CN', 'Cantonese')))
  assert.ok(matchesVoice(courses.zh, local('cmn-Hans-CN')))
  assert.ok(matchesVoice(courses.sl, local('SL_latn_SI')))
  assert.ok(matchesVoice(courses.sl, local('sl')))
  assert.ok(matchesVoice(courses.he, local('iw-IL')))
  assert.ok(matchesVoice(courses.id, local('in-ID')))
  assert.ok(matchesVoice(courses.yi, local('ji')))
})
test('Device defaults favor enhanced local voices. Online, missing or disabled voices need explicit action', () => {
  const list = voiceList(courses.sl, [...inventory, { ...local('sl-SI', 'Premium'), installed: false }])
  assert.equal(list.length, 3)
  assert.equal(chooseVoice(list, 'auto').name, 'Enhanced')
  assert.equal(chooseVoice(list, 'off'), null)
  assert.equal(chooseVoice(list, 'removed'), null)
  assert.equal(chooseVoice(voiceList(courses.sl, [network]), 'auto'), null)
  assert.equal(chooseVoice(list, list[2].id).raw, network)
  assert.equal(
    chooseVoice(voiceList(courses.sl, [{ ...inventory[0], quality: 500 }, inventory[1]]), 'auto').name,
    'Basic',
  )
})
test('Japanese readings distinguish everyday dates and counters', () => {
  assert.equal(spokenText(courses.ja, '今日'), 'きょう')
  assert.equal(spokenText(courses.ja, '二人です。'), 'ふたりです。')
  assert.equal(spokenText(courses.zh, '四'), '四')
  assert.equal(spokenText(courses.ja, '四'), 'よん')
})
test('Per-course selection survives restart. A missing selected voice does not revert to another one', () => {
  const storage = new Map(),
    events = []
  const host = {
    localStorage: { getItem: (k) => storage.get(k), setItem: (k, v) => storage.set(k, v) },
    speechSynthesis: {
      getVoices: () => inventory,
      cancel: () => {},
      speak: (u) => events.push(u),
    },
    SpeechSynthesisUtterance: class {
      constructor(text) {
        this.text = text
      }
    },
  }
  const engine = () => {
    const s = pronunciation(null, host, (err) => events.push(err))
    s.refresh()
    return s
  }
  const first = engine()
  const id = first.choices(courses.sl).list[2].id
  assert.ok(first.select(courses.sl, id))
  const second = engine()
  assert.equal(second.choices(courses.es).voice, null)
  second.play(courses.sl, 'Živjo')
  assert.equal(events[0].voice, network)
  assert.equal(events[0].rate, 1)
  second.play(courses.sl, 'Hvala', true)
  assert.equal(events[1].rate, 0.76)
  events[0].onerror({ error: 'synthesis-failed' })
  assert.equal(events.length, 2)
  host.speechSynthesis.getVoices = () => [inventory[0]]
  second.refresh()
  second.play(courses.sl, 'Hvala')
  assert.equal(typeof events[2], 'string')
})
test('Native bridge receives the chosen voice and locale. Failures are surfaced once', () => {
  const events = []
  const device = {
    voices: () => JSON.stringify(inventory),
    speakVoice: (...args) => {
      events.push(args)
      return false
    },
    stopAudio: () => {},
  }
  const engine = pronunciation(device, {}, (msg) => events.push(msg))
  engine.refresh()
  engine.play(courses.sl, 'Šola')
  assert.deepEqual(events[0].slice(1, 6), ['Enhanced', 'sl_SI', false, 'Šola', 1])
  engine.failed(events[0][6])
  assert.equal(events.length, 2)
  assert.equal(typeof events[1], 'string')
})
