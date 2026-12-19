/* Reading Tracker service worker.
   1. Receives a ReadEra backup shared into the app (Web Share Target) and hands it to the page.
   2. Keeps the app working offline: pages and assets are network-first with a cache fallback;
      fonts and covers are cached at runtime. Bump VERSION on every release. */
const VERSION = 'rt-v1'
const SHARE_CACHE = 'rt-share'
const RUNTIME = 'rt-runtime'
const SHARE_KEY = new URL('shared-backup', self.registration.scope).href
const RUNTIME_HOSTS = /(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|covers\.openlibrary\.org|books\.google\.com|googleusercontent\.com|archive\.org)$/

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icon-192.png'])).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => ![VERSION, SHARE_CACHE, RUNTIME].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  if (request.method === 'POST' && url.pathname.endsWith('/share-target')) {
    event.respondWith((async () => {
      const form = await request.formData()
      const file = form.get('backup')
      if (file instanceof File) {
        const cache = await caches.open(SHARE_CACHE)
        await cache.put(SHARE_KEY, new Response(file, { headers: { 'x-file-name': file.name } }))
      }
      return Response.redirect(new URL('./?shared=1', self.registration.scope).href, 303)
    })())
    return
  }
  if (request.method !== 'GET') return

  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(request).then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(request, copy)); return res })
        .catch(() => caches.match(request).then((hit) => hit || caches.match('index.html'))),
    )
    return
  }
  if (RUNTIME_HOSTS.test(url.hostname)) {
    event.respondWith(caches.open(RUNTIME).then(async (cache) => {
      const hit = await cache.match(request)
      const fresh = fetch(request).then((res) => { if (res.ok || res.type === 'opaque') cache.put(request, res.clone()); return res }).catch(() => hit)
      return hit || fresh
    }))
  }
})
