const CACHE_NAME = "avelitrix-pwa-v6";
const ASSETS = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/app.js",
  "./manifest.webmanifest",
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
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => null));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => null);
      return response;
    }).catch(() => cached))
  );
});
