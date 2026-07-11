const CACHE_NAME = "avelitrix-diario-v6-2";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./css/style.css?v=6.2",
  "./js/app.js?v=6.2",
  "./manifest.webmanifest?v=6.2",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/avatares/sem_dados.webp",
  "./assets/avatares/neutro.webp",
  "./assets/avatares/calmo.webp",
  "./assets/avatares/focado.webp",
  "./assets/avatares/confiante.webp",
  "./assets/avatares/instavel.webp",
  "./assets/avatares/descontrole.webp",
  "./assets/protocolos/recomeca.webp",
  "./assets/protocolos/4-6-ponto.webp",
  "./assets/protocolos/decona.webp",
  "./assets/protocolos/doeu-valeu.webp",
  "./assets/protocolos/sustenta.webp",
  "./assets/protocolos/assuma-o-comando.webp",
  "./assets/protocolos/confia.webp"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => null));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

function isCoreAppRequest(request) {
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return false;
  return url.pathname.endsWith("/Diario/") ||
    url.pathname.endsWith("/Diario/index.html") ||
    url.pathname.endsWith("/Diario/js/app.js") ||
    url.pathname.endsWith("/Diario/css/style.css") ||
    url.pathname.endsWith("/Diario/manifest.webmanifest");
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  if (isCoreAppRequest(request)) {
    event.respondWith(
      fetch(request, { cache: "no-store" })
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => null);
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => null);
      return response;
    }).catch(() => cached))
  );
});
