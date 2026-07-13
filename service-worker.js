const CACHE_NAME = "avelitrix-diario-v6-6-safe-layout-mobile";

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

  // Não intercepta navegação HTML nem rotas com hash.
  if (request.mode === "navigate") return;

  // Não intercepta arquivos com query/versionamento/debug.
  if (url.search) return;

  event.respondWith(
    fetch(request).catch(async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      return new Response("", {
        status: 504,
        statusText: "Avelitrix offline fallback unavailable",
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    })
  );
});
