// Réseau d'abord, copie locale si on est hors ligne.
const CACHE = 'levelup-19', FICHIERS = ['aide-7.wav', 'accueil.wav', './', 'index.html', 'installer.js', 'commun.js', 'jeux2d.js', 'three.min.js', 'jeux3d.js', 'app.js', 'regle.mp3', 'heure.mp3', 'aide-2.mp3', 'aide-3-0.mp3', 'aide-3-1.mp3', 'aide-3-2.mp3', 'aide-3-3.mp3', 'aide-4-0.mp3', 'aide-4-1.mp3', 'aide-4-2.mp3', 'aide-4-3.mp3', 'aide-5-0.mp3', 'aide-5-1.mp3', 'aide-5-2.mp3', 'aide-5-3.mp3', 'aide-6-0.mp3', 'aide-6-1.mp3', 'aide-6-2.mp3', 'aide-6-3.mp3', 'alerte.mp3', 'jeux-plus.js', 'icon.svg', 'icone-180.png', 'icone-192.png', 'icone-512.png', 'icone-pleine-512.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('levelup-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.headers.has('range') && navigator.onLine || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
