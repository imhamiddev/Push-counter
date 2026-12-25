self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(
          files.map(
            (file) =>
              new Request(file, {
                cache: file.startsWith('/assets/') ? 'default' : 'no-cache',
                priority: 'low',
              }),
          ),
        ),
      ),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith('pc-') && key !== version && key !== cameraVersion) await caches.delete(key)
      await self.clients.claim()
    })(),
  )
})
// Share downloads between the setup screen and the tracker, even on a fast tap.
const downloads = new Map()
async function cameraAsset(path) {
  const cache = await caches.open(cameraVersion)
  const hit = await cache.match(path)
  if (hit) return hit
  if (!downloads.has(path)) {
    const download = fetch(path, { cache: 'no-cache' })
      .then(async (response) => {
        if (response.ok) {
          // A full cache must not prevent online workouts.
          await cache.put(path, response.clone()).catch(() => {})
        }
        return response
      })
      .finally(() => downloads.delete(path))
    downloads.set(path, download)
  }
  return (await downloads.get(path)).clone()
}
self.addEventListener('message', (event) => {
  if (event.data === 'prepare-camera') event.waitUntil(Promise.allSettled(vision.map(cameraAsset)))
})
self.addEventListener('fetch', (event) => {
  const req = event.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/'))
    return
  const path = req.mode === 'navigate' ? '/index.html' : url.pathname
  if (vision.includes(path)) event.respondWith(cameraAsset(path))
  else if (files.includes(path))
    event.respondWith(caches.open(version).then(async (cache) => (await cache.match(path)) || fetch(req)))
})
