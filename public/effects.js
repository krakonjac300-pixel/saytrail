// Sound uses short, locally synthesized notes. Each tuple is pitch, onset and decay in seconds.
const cues = {
  correct: [
    [659.25, 0, 0.17],
    [987.77, 0.075, 0.23],
  ],
  retry: [
    [392, 0, 0.13],
    [329.63, 0.085, 0.18],
  ],
  hint: [[523.25, 0, 0.16]],
  finish: [
    [523.25, 0, 0.25],
    [659.25, 0.085, 0.24],
    [783.99, 0.17, 0.25],
    [1046.5, 0.28, 0.46],
  ],
  pass: [
    [523.25, 0, 0.24],
    [659.25, 0.075, 0.24],
    [783.99, 0.15, 0.25],
    [987.77, 0.24, 0.25],
    [1174.66, 0.35, 0.26],
    [1318.51, 0.45, 0.5],
  ],
}

export function playNotes(ctx, kind) {
  const output = ctx.createGain()
  output.connect(ctx.destination)
  const start = ctx.currentTime + 0.012
  const notes = cues[kind]
  for (const [hz, offset, duration] of notes) {
    const t = start + offset
    for (const [partial, level] of [
      [1, 0.092],
      [2.003, 0.016],
    ]) {
      const oscillator = ctx.createOscillator()
      oscillator.frequency.value = hz * partial
      const envelope = ctx.createGain()
      envelope.gain.setValueAtTime(0, t)
      envelope.gain.linearRampToValueAtTime(level, t + 0.009)
      envelope.gain.exponentialRampToValueAtTime(0.0001, t + duration)
      oscillator.connect(envelope)
      envelope.connect(output)
      oscillator.start(t)
      oscillator.stop(t + duration + 0.01)
    }
  }
  return output
}

const key = 'saytrail.feedback.v1'
export function preferences(value) {
  let obj
  try {
    obj = JSON.parse(value)
  } catch {
    obj = null
  }
  return { sound: obj?.sound !== false, motion: obj?.motion !== false, haptic: obj?.haptic !== false }
}

export function makeEffects(device, host = window) {
  let context, output, idle, value
  try {
    value = host.localStorage.getItem(key)
  } catch {
    /* Storage can be disabled. */
  }
  const enabled = preferences(value)
  const reduced = host.matchMedia('(prefers-reduced-motion: reduce)')
  const supported = { sound: !!host.AudioContext, motion: true, haptic: typeof device?.haptic === 'function' }
  const refresh = () => {
    const restricted = reduced.matches || device?.motionAllowed?.() === false
    host.document.documentElement.classList.toggle('still', restricted || !enabled.motion)
    return restricted
  }
  reduced.addEventListener?.('change', refresh)
  refresh()

  function silence() {
    if (output) output.disconnect()
    output = null
  }
  function change(name, on) {
    if (!Object.prototype.hasOwnProperty.call(enabled, name)) return false
    enabled[name] = on
    if (!enabled.sound) silence()
    refresh()
    try {
      host.localStorage.setItem(key, JSON.stringify(enabled))
      return true
    } catch {
      return false
    }
  }
  function cue(kind) {
    if (host.document.hidden || !Object.prototype.hasOwnProperty.call(cues, kind)) return
    if (supported.haptic && enabled.haptic && kind !== 'hint') {
      try {
        device.haptic(kind !== 'retry')
      } catch {
        /* Tactile feedback is optional. */
      }
    }
    if (!enabled.sound || !supported.sound) return
    try {
      silence()
      if (!context || context.state === 'closed') context = new host.AudioContext()
      if (context.state === 'suspended') context.resume().catch(silence)
      output = playNotes(context, kind)
      host.clearTimeout(idle)
      idle = host.setTimeout(() => {
        silence()
        context.close().catch(() => {})
        context = null
      }, 15000)
    } catch {
      silence()
    }
  }
  host.document.addEventListener('visibilitychange', () => {
    if (host.document.hidden) silence()
    else refresh()
  })
  return { enabled, supported, cue, silence, change, refresh }
}
