const CACHE_NAME = "rchat-static-v63-fast-static-assets";
// Cache initial volontairement léger : les autres pages et ressources sont
// mises en cache automatiquement après leur première visite (stratégie réseau d'abord).
const APP_SHELL = [
  "./index.html",
  "./manifest.webmanifest",
  "./rchat-global.css?v=4.0.6",
  "./rchat-experience.css?v=4.2.0",
  "./rchat-navigation.js?v=8",
  "./rchat-notifications.js?v=1",
  "./rchat-maintenance.js?v=20261230-cleanup-1"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(APP_SHELL.map(async (url) => { try { const response = await fetch(url, { cache: "reload" }); if (response.ok) await cache.put(url, response); } catch (_) {} }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith("rchat-static-") && name !== CACHE_NAME).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("push", (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; }
  catch (_) { payload = { body: event.data ? event.data.text() : "Une nouveauté t’attend." }; }

  const category = payload.category || "general";
  const actions = category === "message"
    ? [{ action: "open", title: "Voir le message" }]
    : category === "event"
      ? [{ action: "open", title: "Voir l’événement" }]
      : [{ action: "open", title: "Ouvrir Rchat" }];

  event.waitUntil(self.registration.showNotification(payload.title || "Rchat", {
    body: payload.body || "Une nouveauté t’attend sur Rchat.",
    icon: "./rchat-icon-192.png",
    badge: "./rchat-icon-192.png",
    tag: payload.tag || "rchat-update",
    renotify: false,
    requireInteraction: false,
    timestamp: Date.now(),
    actions,
    data: { url: payload.url || "./index.html", category }
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  let target;
  try {
    target = new URL(event.notification.data?.url || "./index.html", self.location.origin);
    if (target.origin !== self.location.origin) target = new URL("./index.html", self.location.origin);
  } catch {
    target = new URL("./index.html", self.location.origin);
  }
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if (client.url.startsWith(self.location.origin) && "focus" in client) {
        await client.focus();
        if ("navigate" in client) await client.navigate(target.href);
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target.href);
  })());
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Ressources statiques : servir le cache immédiatement lorsqu'il existe,
  // puis le rafraîchir en arrière-plan pour accélérer les visites suivantes.
  if (["style", "script", "image", "font"].includes(request.destination)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      const update = fetch(request).then(async (response) => {
        if (response && response.ok && response.type === "basic") {
          try { await cache.put(request, response.clone()); } catch (_) {}
        }
        return response;
      }).catch(() => null);

      if (cached) {
        event.waitUntil(update.then(() => undefined));
        return cached;
      }
      return (await update) || Response.error();
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    let response;

    // A successful network response must not be discarded if Cache Storage
    // is full, unavailable, or rejects a write.
    try {
      response = await fetch(request);
    } catch (_) {
      const cached = await cache.match(request);
      if (cached) return cached;

      if (request.mode === "navigate") {
        const pageFallback = await cache.match(request, { ignoreSearch: true });
        if (pageFallback) return pageFallback;

        const homeFallback = await cache.match(new URL("./index.html", self.registration.scope));
        if (homeFallback) return homeFallback;
      }
      return Response.error();
    }

    if (response && response.ok && response.type === "basic") {
      try {
        await cache.put(request, response.clone());
      } catch (_) {
        // Keep serving the live response even when the offline cache cannot update.
      }
    }

    return response;
  })());
});
