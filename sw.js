/* Service Worker der LIVEdream Academy: Installierbarkeit + Push-Benachrichtigungen.
   Bewusst ohne Zwischenspeicher, damit nach jedem Update sofort die neue Version lädt.
   Einzige Ausnahme: die kleine Offline-Seite, die erscheint, wenn die App ganz ohne Internet geöffnet wird (Zofy 6.12.). */
const OFF = "lda-offline-1";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(OFF).then(c => c.add(new Request("offline.html", { cache: "reload" }))).catch(() => {})); });
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== OFF) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(async () => (await caches.match("offline.html")) || Response.error()));
});

// Benachrichtigung anzeigen (Inhalt kommt verschlüsselt von der Edge Function "push")
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "LIVEdream Academy", {
    body: d.body || "",
    icon: "icons/icon-192.png",
    badge: "icons/badge-96.png",
    tag: d.tag || undefined,
    lang: "de",
    data: { url: d.url || "/" },
  }));
});

// Antippen: offene App nach vorne holen und an die richtige Stelle springen, sonst App öffnen
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) {
      if (new URL(c.url).origin !== self.location.origin) continue;
      try { await c.focus(); } catch (_) {}
      c.postMessage({ type: "lda-go", url });
      return;
    }
    await self.clients.openWindow(url);
  })());
});
