// Estilosa · Aluguéis — guarda o app no celular para abrir rápido e sem internet.
// Os dados NÃO passam por aqui: ficam no próprio app e no repositório estilosa-dados do GitHub.
const V = 'estilosa-v11';
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/badge-96.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // Vídeos do "Como usar": vão direto para a internet (não guarda no celular).
  if (u.origin === self.location.origin && u.pathname.includes('/videos/')) return;
  // O próprio app: busca a versão nova na internet; sem internet, usa a guardada.
  if (u.origin === self.location.origin) {
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || caches.match('./index.html'))));
    return;
  }
  // Fontes e a biblioteca do Excel: usa a guardada e atualiza por trás.
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com' || u.hostname === 'cdnjs.cloudflare.com') {
    e.respondWith(caches.open(V).then(async c => {
      const hit = await c.match(r);
      const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
  }
  // Todo o resto (dados, fotos, WhatsApp) vai direto para a internet.
});

// Avisos no celular (mandados pelo robô do repositório estilosa-dados)
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Estilosa', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Estilosa', {
    body: d.body || '', icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', lang: 'pt-BR',
    tag: d.tag || undefined, renotify: !!d.tag, data: { abrir: d.abrir || 'inicio' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const abrir = (e.notification.data && e.notification.data.abrir) || 'inicio';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if ('focus' in c) { c.postMessage({ abrir }); return c.focus(); } }
    return self.clients.openWindow('./?abrir=' + encodeURIComponent(abrir));
  }));
});
