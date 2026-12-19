const cacheName = 'musclemap-history-shell-0fc76d02e0a2b9c3'
const assets = {"/":"25792b75de9cc3e0ae6caed84c468f8d300d96c526d186de1889800670b4a988","/logo.svg":"76dedf4edc92c4187a00282bcdd6bda2ecdd4af75e71441da9bdadb531c9eff7","/icon-192.png":"984ec2e9845982fff6b2a8b8993324db543aa5b19d72a1e555183fe2e6b428f9","/icon-512.png":"b8f5ab76c238c9dde19c933dfd3460c7562f6e4357e818945ac75ff7d3e3f572","/apple-touch-icon.png":"7b88910d8e8618cbe99e92ab203bab0009b92320facedb904f1889df92b62884","/manifest.webmanifest":"90ad398f51ac2a9facd3d03d5bbc31a15cc4ab3ee7403c3f4c97c36b1607e819","/assets/barlow-condensed-latin-600-normal-DepVgxBB.woff2":"215a93c696f442034a46fbb382958f753fda60e30490683aeea6b235fcbb2b66","/assets/inter-latin-wght-normal-B-_oQOMI.woff2":"7607354f1c7c3affaa83d5efbc70b35528d5f4a9d2976f5537c21a5ffc9caa90","/assets/index-B-USCeyA.css":"7a6d0c74d9a136104d85892a388e1ed03297a8ed55a3a038479b6dc5239f2fe4","/assets/validation-BbAgG7sM.js":"30b4cece3404c0bf6be9f0f7b4854c281c3ae57bfc268b404c17f7a4be36acd4","/assets/charts-MMc1VNJl.js":"888aacae5cdc2799f471b94b9324b74c90d343ba65fea97e94c7f6b09f1f2107","/assets/index-iQi6SmBs.js":"99e7f9601f21869a0883b46bdebab8af56678c21c93600b827dbaba47178e0a5","/progress-name.js":"6ef9e4f39793521fcd39fceb33316549abde6232da014e6ae2c14951bb9201cb"}
async function verified(path) {
  const res = await fetch(path, { cache: 'no-store', redirect: 'error', credentials: 'same-origin' })
  if (!res.ok || res.redirected) throw Error('Shell fetch failed')
  const digest = await crypto.subtle.digest('SHA-256', await res.clone().arrayBuffer())
  const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
  if (hash !== assets[path]) throw Error('Shell verification failed')
  return res
}
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName)
      try {
        for (const file of Object.keys(assets)) await cache.put(file, await verified(file))
      } catch (error) {
        await caches.delete(cacheName)
        throw error
      }
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith('musclemap-history-shell-') && key !== cacheName) await caches.delete(key)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const r = event.request,
    url = new URL(r.url)
  if (
    r.method !== 'GET' ||
    url.origin !== location.origin ||
    url.search ||
    !Object.hasOwn(assets, url.pathname)
  )
    return
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      const saved = await cache.match(url.pathname, { ignoreVary: true })
      if (saved) return saved
      const res = await verified(url.pathname)
      await cache.put(url.pathname, res.clone())
      return res
    })(),
  )
})
