// Run with the path to the verify-invariants skill's scripts/explore.mjs as the first argument.
import { pathToFileURL } from 'node:url'
import { analyze, day } from '../public/core.js'
import { courses } from '../public/courses.js'
import { outcome } from '../public/placement.js'
const { challenge } = await import(pathToFileURL(process.argv[2]))
globalThis.window = {}
const { localRequest } = await import('../public/phone.js')
const date = day()
const original = [
  {
    id: '00000000-0000-4000-b000-000000000001',
    unit: 0,
    date,
    ts: Date.now(),
    lang: 'de',
    answers: [0, 1, 2, 3].map((i) => ({ i, ok: true, typed: true })),
  },
]
const profile = { prefs: { saved: ['de:0'], lang: 'de', placements: { es: 1 } }, sessions: original }
const initial = { profile, pending: null, expected: 0, advancedLesson: false, failed: false }
function build(fault) {
  return {
    initial,
    actions: (s) =>
      s.pending === null
        ? [
            'advanced',
            'basic',
            'reset',
            'reload',
            'switch',
            ...(s.expected === 149 && !s.advancedLesson ? ['lesson'] : []),
          ]
        : ['confirm', 'cancel', 'write failure'],
    step(s, action) {
      let raw = JSON.stringify(s.profile)
      const store = {
        readProfile: () => raw,
        history: () => '[]',
        saveProfile: (value) => {
          if (action === 'write failure') return false
          raw = value
          return true
        },
      }
      const next = structuredClone(s)
      if (['advanced', 'basic', 'reset'].includes(action)) next.pending = action
      if (action === 'cancel') next.pending = null
      if (action === 'switch')
        localRequest('prefs', { lang: s.profile.prefs.lang === 'de' ? 'es' : 'de' }, store)
      if (action === 'confirm' || action === 'write failure') {
        const reset = s.pending === 'reset'
        const start = reset ? 0 : outcome(courses.de, s.pending === 'advanced' ? [5, 4, 5, 4, 5, 4] : [4, 3])
        try {
          localRequest('placement', { lang: 'de', start, reset }, store)
          next.expected = reset ? 0 : Math.max(s.expected, s.pending === 'advanced' ? 149 : 1)
          next.pending = null
        } catch (e) {
          if (action !== 'write failure' || !e.message.includes('Could not save')) throw e
          next.failed = true
        }
      }
      if (action === 'lesson') {
        localRequest(
          'lesson',
          {
            id: '00000000-0000-4000-b000-000000000002',
            lang: 'de',
            unit: 745,
            answers: [2980, 2981, 2982, 2983].map((i) => ({ i, ok: true, typed: true })),
          },
          store,
        )
        next.advancedLesson = true
      }
      const { prefs, sessions } = localRequest('state', null, store)
      // Canonicalize time for the single simulated lesson. Only its local day affects the next unit.
      if (sessions[1]) sessions[1].ts = original[0].ts
      next.profile = { prefs, sessions }
      if (fault === 'credit skipped' && action === 'confirm' && s.pending === 'advanced')
        sessions.push({ ...structuredClone(original[0]), unit: 1 })
      if (fault === 'lost placement' && action === 'reload') delete prefs.placements.de
      return next
    },
    check(s) {
      const { prefs, sessions } = s.profile
      if (
        sessions.length !== 1 + Number(s.advancedLesson) ||
        JSON.stringify(sessions[0]) !== JSON.stringify(original[0])
      )
        return 'unearned progress'
      if (prefs.placements.es !== 1 || prefs.saved[0] !== 'de:0') return 'other progress changed'
      if ((prefs.placements.de ?? 0) !== s.expected) return 'starting point changed'
      const next = analyze(courses.de, sessions, date, prefs.placements).next
      if (next !== (s.expected === 149 ? (s.advancedLesson ? 746 : 745) : s.expected === 1 ? 5 : 1))
        return 'wrong lesson'
      return null
    },
    witnesses: {
      advanced: (s) => s.expected === 149,
      continued: (s) => s.advancedLesson && s.expected === 149,
      retry: (s) => s.failed && s.expected === 149 && s.pending === null,
      reset: (s) => s.advancedLesson && s.expected === 0,
    },
  }
}
const result = await challenge(
  build,
  { 'credit skipped': 'unearned progress', 'lost placement': 'starting point changed' },
  { limit: 500, edgeLimit: 2500 },
)
console.log(JSON.stringify(result))
if (!result.ok) process.exitCode = 1
