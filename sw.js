// KartO+ : fonctionnement hors connexion une fois le jeu ouvert une première fois.
// Change VERSION à chaque mise à jour du jeu pour vider l'ancien cache.
const VERSION = 'kartoplus-1';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'icone-masquable-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // la page : réseau d'abord (pour avoir les mises à jour), cache si pas de réseau
  if (r.mode === 'navigate' || (u.origin === location.origin && /\/(index\.html)?$/.test(u.pathname))) {
    e.respondWith(fetch(r).then(rep => { const cp = rep.clone(); if (rep.ok) caches.open(VERSION).then(c => c.put('index.html', cp)); return rep; }).catch(() => caches.match('index.html')));
    return;
  }
  // three.js, polices, icônes : cache d'abord, puis réseau (et on garde une copie)
  if (u.origin === location.origin || /cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(u.hostname)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(rep => { if (rep.ok || rep.type === 'opaque') { const cp = rep.clone(); caches.open(VERSION).then(c => c.put(r, cp)); } return rep; })));
  }
});
