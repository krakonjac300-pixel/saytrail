const version="a72be46d88bd752d998b50ec8b693c1ff85de0748c765235e82829ed12d8e963"
const files=["app.js","placement.js","assessment.js","reading.js","flags.svg","catalog.js","starters.js","pictures.js","german.js","backup.js","transfer.js","guide.js","dialogues.js","conversation.js","speaking.js","recordings.js","topics.js","library.js","recorder.js","core.js","courses.js","curriculum.js","effects.js","speech.js","path.js","phone.js","scenes.js","slovenian.js","style.css","font.woff2","extended.woff2","logo.svg","pip.svg","coast.svg","icons.svg","logo.png","badge.png","install.js","app.webmanifest","Flags-License.txt","Icons-License.txt","Font-License.txt","LICENSE","index.html","icon.png"]
// The build supplies the exact asset list and a digest of its contents.
const prefix = 'saytrail:' + self.registration.scope + ':'
const cacheName = prefix + version
const paths = new Set(files.map((path) => new URL(path, self.registration.scope).href))
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(
          files.map((path) => new Request(new URL(path, self.registration.scope), { cache: 'reload' })),
        ),
      ),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name)
      }
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.hash = ''
  if (event.request.mode === 'navigate' && url.pathname === new URL(self.registration.scope).pathname) {
    url.pathname += 'index.html'
    url.search = ''
  }
  if (!paths.has(url.href)) return
  event.respondWith(
    caches
      .open(cacheName)
      .then((cache) => cache.match(url.href))
      .then((hit) => hit || fetch(event.request)),
  )
})
