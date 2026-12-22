/* rede primeiro para a página, cache para os arquivos com nome único */
const CACHE = 'block-ia-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  const keep = res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(k => k.put(r.mode === 'navigate' ? '/' : r, c)); } return res; };
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(keep).catch(() => caches.match('/')));
  else if (u.pathname.startsWith('/assets/')) e.respondWith(caches.match(r).then(h => h || fetch(r).then(keep)));
});
