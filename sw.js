// Service worker: zorgt dat de app ook zonder internet opent.
const CACHE = 'handschriftcoach-v2';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html'])));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(sleutels => Promise.all(sleutels.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  // De pagina zelf: eerst internet (zodat updates aankomen), anders de bewaarde versie.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => { const kopie = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', kopie)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Al het andere: eerst uit de bewaarde bestanden, anders ophalen en bewaren.
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok) { const kopie = res.clone(); caches.open(CACHE).then(c => c.put(req, kopie)); }
      return res;
    }))
  );
});
