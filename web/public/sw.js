const CACHE_NAME = 'movement-lab-v2'
const IMMUTABLE_RE = /\/(assets|models|draco|previews)\/|\/(favicon\.svg|manifest\.webmanifest)$/

self.addEventListener('install', (event) => {
  const scope = self.registration.scope
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll([
        scope,
        new URL('favicon.svg', scope).href,
        new URL('manifest.webmanifest', scope).href,
        new URL('draco/draco_decoder.wasm', scope).href,
        new URL('draco/draco_wasm_wrapper.js', scope).href,
      ]).catch(() => {})
    ).then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  // Cache-first for heavy 3D GLB models, Draco WASM, hashed JS/CSS assets and previews
  if (IMMUTABLE_RE.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached
        return fetch(req).then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {})
          }
          return res
        })
      })
    )
    return
  }

  // Network-first for HTML pages so updates arrive promptly while staying usable offline
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {})
          }
          return res
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match(self.registration.scope)))
    )
  }
})
