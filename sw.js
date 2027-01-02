const CACHE_NAME = "rchat-static-v61-navigation-assets";
const APP_SHELL = [
  "./index.html",
  "./chat.html",
  "./confidentialite.html",
  "./conditions.html",
  "./charte.html",
  "./chess.html",
  "./jeu1436.html",
  "./dice-defense.html",
  "./jeux.html",
  "./jeu1436/index.html",
  "./labyrinthe.html",
  "./profil.html",
  "./conversations.html",
  "./communaute.html",
  "./evenements-communautaires.html",
  "./evenements.html",
  "./defis.html",
  "./ia.html",
  "./widget.html",
  "./premium.html",
  "./premium.css?v=4.1.0",
  "./premium.js?v=4.1.0",
  "./mises-a-jour.html",
  "./administrateur.html",
  "./RR_animations_premium(1).html",
  "./manifest.webmanifest",
  "./rchat-global.css",
  "./rchat-global.css?v=4.0.6",
  "./rchat-experience.css",
  "./rchat-experience.css?v=4.2.0",
  "./rchat-community.js",
  "./rchat-loading.js",
  "./rchat-navigation.js",
  "./rchat-notifications.js",
  "./rchat-maintenance.js?v=20261230-cleanup-1",
  "./rchat-app-missions.js?v=1",
  "./rchat-notifications.js?v=1",
  "./rchat-navigation.js?v=7",
  "./rchat-navigation.js?v=8",
  "./rchat-community.js?v=4.0.1",
  "./rchat-app-missions.js",
  "./rchat-hub-enhancements.js",
  "./rchat-icon.svg",
  "./rchat-icon-192.png",
  "./rchat-icon-512.png",
  "./assets/app-icons-3d/chat.webp",
  "./assets/app-icons-3d/code-chat.webp",
  "./assets/app-icons-3d/communaute.webp",
  "./assets/app-icons-3d/defis.webp",
  "./assets/app-icons-3d/echecs.webp",
  "./assets/app-icons-3d/evenements.webp",
  "./assets/app-icons-3d/jeu-billes.webp",
  "./assets/app-icons-3d/jeu-labyrinthe.webp",
  "./assets/app-icons-3d/parametres.webp",
  "./assets/app-icons-3d/profil.webp",
  "./assets/app-icons-3d/rchat-ia.webp",
  "./assets/app-icons-3d/rchat-plus.webp"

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
