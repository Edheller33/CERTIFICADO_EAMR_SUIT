/* EAMR Suite — service worker. Sube junto a index.html (misma carpeta). Cambia V para forzar actualización. */
const V = 'eamr-suite-v2';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const CDN = [
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;800;900&family=Montserrat:wght@300;400;500;600;700&family=Share+Tech+Mono&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V);
  await c.addAll(CORE);
  await Promise.all(CDN.map(u => c.add(new Request(u, {mode:'no-cors'})).catch(() => {})));
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for(const k of await caches.keys()) if(k.startsWith('eamr-suite-') && k !== V) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if(e.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request; if(r.method !== 'GET') return;
  if(r.mode === 'navigate'){
    e.respondWith(fetch(r).then(x => { const cp = x.clone(); caches.open(V).then(c => c.put('index.html', cp)); return x; })
      .catch(() => caches.match('index.html').then(x => x || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(r).then(hit => {
    const net = fetch(r).then(x => { if(x && (x.ok || x.type === 'opaque')){ const cp = x.clone(); caches.open(V).then(c => c.put(r, cp)); } return x; }).catch(() => hit);
    return hit || net;
  }));
});
