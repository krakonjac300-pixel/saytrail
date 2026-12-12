import test from 'node:test'
import assert from 'node:assert/strict'
import { makeEffects, preferences } from '../public/effects.js'

function setup() {
  const events = [],
    store = new Map()
  const device = {
    haptic: (correct) => events.push(correct ? 'confirm' : 'reject'),
    motionAllowed: () => true,
  }
  const media = { matches: false }
  const host = {
    document: {
      hidden: false,
      documentElement: {
        classList: {
          toggle: (name, on) => {
            host.still = on
          },
        },
      },
      addEventListener() {},
    },
    matchMedia: () => media,
    localStorage: store,
    AudioContext: class {
      constructor() {
        events.push('audio')
        throw Error('No audio device')
      }
    },
  }
  store.getItem = (key) => store.get(key)
  store.setItem = (key, value) => store.set(key, value)
  return { host, device, media, events, fx: makeEffects(device, host) }
}

test('Effects use independent, persistent choices and respect device motion preferences', () => {
  const { fx, host, device, media } = setup()
  assert.deepEqual(preferences('bad'), { sound: true, haptic: true, motion: true })
  assert.equal(host.still, false)
  fx.change('sound', false)
  fx.change('motion', false)
  assert.equal(host.still, true)
  const after = makeEffects(device, host)
  assert.deepEqual(after.enabled, { sound: false, haptic: true, motion: false })
  media.matches = true
  after.change('motion', true)
  assert.equal(host.still, true)
  media.matches = false
  device.motionAllowed = () => false
  after.refresh()
  assert.equal(host.still, true)
  device.motionAllowed = () => true
  after.refresh()
  assert.equal(host.still, false)
})
test('Haptics distinguish answers even when audio is unavailable. Neither fires in the background', () => {
  const { fx, host, events } = setup()
  fx.cue('correct')
  fx.cue('retry')
  fx.cue('hint')
  assert.deepEqual(events, ['confirm', 'audio', 'reject', 'audio', 'audio'])
  events.length = 0
  fx.change('sound', false)
  fx.cue('pass')
  fx.change('haptic', false)
  fx.cue('finish')
  assert.deepEqual(events, ['confirm'])
  host.document.hidden = true
  fx.change('sound', true)
  fx.change('haptic', true)
  fx.cue('correct')
  assert.deepEqual(events, ['confirm'])
})
test('Missing device, denied storage and unsupported sound do not block practice', () => {
  const { host } = setup()
  delete host.AudioContext
  delete host.localStorage
  const fx = makeEffects(null, host)
  assert.equal(fx.supported.haptic, false)
  assert.equal(fx.supported.sound, false)
  assert.equal(fx.change('motion', false), false)
  assert.equal(host.still, true)
  assert.doesNotThrow(() => fx.cue('correct'))
})
