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
