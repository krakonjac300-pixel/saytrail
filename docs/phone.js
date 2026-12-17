import { place } from './placement.js'
import { mergeBackup } from './backup.js'
import { day, analyze } from './core.js'
import { courses } from './courses.js'

export const phone = window.SaytrailAndroid
const defaults = {
  lang: 'sl',
  goal: 1,
  time: '18:00',
  days: [0, 1, 2, 3, 4, 5, 6],
  desktop: false,
  email: false,
  follow: 0,
  saved: [],
}
export function localRequest(path, data, storage = phone) {
  const profile = JSON.parse(storage.readProfile() || 'null') || { sessions: [], prefs: { ...defaults } }
  if (path === 'restore') {
    const { sessions, prefs } = mergeBackup(profile, data)
    Object.assign(profile, { sessions, prefs })
  }
  if (path === 'placement') profile.prefs = place(profile.prefs, courses[data.lang], data.start, data.reset)
  const prefs = profile.prefs,
    now = new Date(),
    date = day(now)
  if (path === 'prefs') Object.assign(prefs, data)
  if (path === 'bookmark') {
    const keys = new Set(prefs.saved)
    if (data.save) keys.add(data.key)
    else keys.delete(data.key)
    prefs.saved = [...keys]
  }
  if (path === 'lesson' && !profile.sessions.some((s) => s.id === data.id))
    profile.sessions.push({ ...data, date, ts: now.getTime() })
  if (path !== 'state') {
    const course = courses[prefs.lang],
      progress = analyze(course, profile.sessions, date, prefs.placements)
    const queue = progress.sorted.map((x) => x.next)
    const meta = {
      name: course.name,
      lesson: progress.path?.repair
        ? 'Practice mistakes'
        : (!progress.path || progress.path.finished) &&
            progress.plan &&
            !progress.plan.finished &&
            progress.plan.next === undefined
          ? 'Stage check'
          : course.units[progress.next]?.[0] ||
            (progress.path && !progress.path.finished ? 'Week ' + (progress.path.index + 1) + ' check' : ''),
      due: queue,
      last: profile.sessions[profile.sessions.length - 1]?.date || '',
    }
    if (!storage.saveProfile(JSON.stringify(profile), JSON.stringify(meta)))
      throw Error('Could not save your changes on this phone.')
  }
  return { ...profile, notices: JSON.parse(storage.history()), date, mailReady: false }
}
export function authorize() {
  if (phone.allowed()) return Promise.resolve()
  return new Promise((resolve, reject) => {
    window.onNotificationPermission = (allowed) => {
      delete window.onNotificationPermission
      if (allowed) resolve()
      else reject(Error('Allow alerts in Android Settings, then try again.'))
    }
    phone.requestPermission()
  })
}
