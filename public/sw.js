// Modo sin conexión: guarda lo que ya se vio para poder abrirlo sin internet.
// Los archivos de la aplicación van primero a la copia guardada; la lista de obras va primero a la red.
const VERSION = 'foncodes-v2';
// La raíz es la del alcance del service worker: '/' normalmente, '/foncodes-calidad/' en GitHub Pages.
const RAIZ = self.registration.scope;
const BASE = [RAIZ, RAIZ + 'favicon.svg', RAIZ + 'manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((claves) => Promise.all(claves.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  // Nada de gestión ni de sesiones se guarda: solo las obras publicadas y sus imágenes.
  if (url.pathname.startsWith('/api/') && !url.pathname.startsWith('/api/publico/') && !url.pathname.startsWith('/api/media/')) return;

  const guardar = (res) => {
    if (res.ok) { const copia = res.clone(); caches.open(VERSION).then((c) => c.put(req, copia)); }
    return res;
  };

  if (url.pathname.startsWith('/api/publico/')) {
    e.respondWith(fetch(req).then(guardar).catch(() => caches.match(req)));
    return;
  }
  // Solo los archivos con huella en el nombre (/assets/...) son inmutables y van primero a la copia guardada.
  // La página principal, las imágenes y lo demás van primero a la red, para que un cambio se vea en cuanto haya conexión.
  if (req.mode === 'navigate' || !url.pathname.includes('/assets/')) {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(guardar).catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match(RAIZ) : undefined))));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then(guardar).catch(() => undefined)));
});
