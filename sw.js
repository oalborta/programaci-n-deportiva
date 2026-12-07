const CACHE_NAME = 'grilla-deportiva-v5';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './GO.png'
];

// Instala la nueva versión inmediatamente sin esperar a que se cierren pestañas
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

// Elimina versiones viejas de caché (v1, v2, v3, v4) y toma el control al instante
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// Estrategia Network-First para tus archivos locales (siempre descarga lo nuevo si hay internet)
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Dejar pasar directo el CSV de Google Sheets y librerías externas sin bloquearlos en caché estática
  if (url.origin !== location.origin) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
