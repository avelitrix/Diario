const CACHE_NAME = "avelitrix-diario-v6-6-safe";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => /^avelitrix-diario-v/.test(key) && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  // Não intercepta navegação HTML.
  // Isso evita tela branca quando o app abre pelo link ou pelo index.
  if (request.mode === "navigate") return;

  // Não intercepta arquivos versionados/debugados.
  // Ex.: ?v=6.5-emergency, ?debug=1, ?nosw=1
  if (url.search) return;

  event.respondWith(
    fetch(request).catch(async () => {
      const cached = await caches.match(request);

      if (cached) return cached;

      return new Response("", {
        status: 504,
        statusText: "Avelitrix offline fallback unavailable",
        headers: {
          "Content-Type": "text/plain; charset=utf-8"
        }
      });
    })
  );
});