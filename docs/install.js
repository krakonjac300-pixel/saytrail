import { localRequest } from './phone.js'

function openDatabase() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('saytrail:' + new URL('.', location.href).pathname, 1)
    req.onupgradeneeded = () => req.result.createObjectStore('learning')
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
  })
}
let database
async function request(path, data) {
  const db = await (database ??= openDatabase())
  return new Promise((resolve, reject) => {
    const tx = db.transaction('learning', path === 'state' ? 'readonly' : 'readwrite')
    const store = tx.objectStore('learning')
    const read = store.get('profile')
    let result
    tx.oncomplete = () => resolve(result)
    tx.onabort = () => reject(Error('Could not save your learning progress. Check device storage.'))
    read.onsuccess = () => {
      try {
        result = localRequest(path, data, {
          readProfile: () => read.result,
          saveProfile: (profile) => {
            store.put(profile, 'profile')
            return true
          },
          history: () => '[]',
        })
      } catch (error) {
        tx.abort()
        reject(error)
      }
    }
  })
}
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone
window.saytrailWeb = {
  request,
  installGuide: installed
    ? ''
    : '<h3>Install Saytrail</h3><p>On iPhone, use Safari’s Share menu and choose Add to Home Screen. Turn on Open as Web App if shown. On Android, choose Install app in your browser menu. Open the installed app online before practicing offline.</p>',
}
function offlineUnavailable() {
  const status = document.querySelector('#status')
  status.textContent = 'Offline mode unavailable. Stay online to use Saytrail.'
  setTimeout(() => {
    if (status.textContent.startsWith('Offline mode')) status.textContent = ''
  }, 6000)
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./sw.js')
    .then((registration) => {
      const worker = registration.installing
      if (!worker) return
      function check() {
        if (worker.state === 'redundant' && !registration.active) offlineUnavailable()
      }
      worker.addEventListener('statechange', check)
      check()
    })
    .catch(offlineUnavailable)
} else offlineUnavailable()
import('./app.js').catch(() => {
  document.querySelector('#app').textContent = 'Unable to open Saytrail. Check your connection and reload.'
})
