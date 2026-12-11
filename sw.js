/* كل حاجة من نفس الموقع بتتجاب من الشبكة الأول، والكاش بيشتغل بس لما النت يقطع.
   عشان أي تعديل جديد يبان على طول ومفيش نسخة قديمة عالقة. */
const CACHE = 'sys2027-v1';

self.addEventListener('install', () => { self.skipWaiting(); });

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    try {
      const fresh = await fetch(req, { cache: 'no-store' });
      if (fresh && fresh.ok) {
        const copy = fresh.clone();
        const cache = await caches.open(CACHE);
        cache.put(req, copy);
      }
      return fresh;
    } catch (err) {
      const hit = await caches.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') {
        const page = await caches.match('./', { ignoreSearch: true });
        if (page) return page;
      }
      throw err;
    }
  })());
});
