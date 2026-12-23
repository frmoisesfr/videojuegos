const REVISION="baab9e34d034ae75", ASSETS=["./","./estilo.css?v=3","./arcade.js?v=3","./icon-180.png","./icon-192.png","./icon-512.png","./manifest.webmanifest","./marca.svg","./media/atardecer-Captura1.webp","./media/atardecer-Captura2.webp","./media/atardecer-Captura3.webp","./media/atardecer-Captura4.webp","./media/bitrush.webp","./media/display.woff2","./media/escena3d-Captura1.webp","./media/escena3d-Captura2.webp","./media/escena3d-Captura3.webp","./media/galaxia-Captura1.webp","./media/galaxia-Captura2.webp","./media/inter.woff2","./media/isla-Captura1.webp","./media/isla-Captura2.webp","./media/isla-Captura3.webp","./media/isla-Captura4.webp","./media/leyenda.webp","./media/metroid-Captura1.webp","./media/metroid-Captura2.webp","./media/metroid-Captura3.webp","./media/metroid-Captura4.webp","./media/musical.webp","./media/ollietap.webp","./media/pcbuilder.webp","./media/perfil.webp","./media/plataformas.svg","./media/portada.webp","./media/triangulo2d-Captura1.webp","./media/triangulo2d-Captura2.webp","./media/triangulo2d-Captura3.webp"];
// The build generates the asset list and revision for this deployment.
const prefix = "mfr-arcade-" + self.registration.scope + "-";
const version = prefix + REVISION;
const root = self.registration.scope;
const allowed = new Set(ASSETS.map((path) => new URL(path, root).href));
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(
          [...allowed].map((url) => new Request(url, { cache: "reload" })),
        ),
      ),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== version) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("range")) return;
  const url = new URL(request.url);
  const isHome =
    request.mode === "navigate" &&
    [root, root + "index.html"].includes(url.origin + url.pathname);
  if (!isHome && !allowed.has(request.url)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(version);
      if (isHome) {
        try {
          const response = await fetch(request);
          if (response.ok) return response;
        } catch {}
        return (await cache.match(root)) || Response.error();
      }
      return (await cache.match(request)) || fetch(request);
    })(),
  );
});
