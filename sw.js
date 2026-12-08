/* Service Worker der LIVEdream Academy: Installierbarkeit + Push-Benachrichtigungen.
   Bewusst ohne Zwischenspeicher, damit nach jedem Update sofort die neue Version lädt.
   Ausnahmen: die kleine Offline-Seite, die erscheint, wenn die App ganz ohne Internet geöffnet wird (Zofy 6.12.),
   und BILDER aus dem Supabase-Speicher (Profilbilder, Nachweise, Erfolge, Vorschaubilder, Cover).
   Die App holt für jedes Bild immer wieder einen neuen signierten Link (?token=…). Ohne diesen Zwischenspeicher hat der Browser
   dasselbe Bild deshalb bei jedem Öffnen und Neuzeichnen neu bei Supabase geladen, und das hat das Datenvolumen
   (Egress, 5 GB im Monat) gesprengt (8.12.). Jetzt wird jedes Bild nur einmal geladen und danach vom Handy genommen.
   Schlüssel = Pfad der Datei ohne Token. Videos (Range-Anfragen) und Downloads laufen weiter direkt übers Netz. */
const OFF = "lda-offline-1";
const MEDIA = "lda-media-1", MEDIA_MAX = 400;
const SB = "https://pvdzircodmfojbhwimoc.supabase.co/storage/v1/object/";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(OFF).then(c => c.add(new Request("offline.html", { cache: "reload" }))).catch(() => {})); });
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== OFF && k !== MEDIA) await caches.delete(k);
  await self.clients.claim();
})()));
/* signierter oder öffentlicher Speicher-Link -> fester Schlüssel ohne Token, z. B. …/object/profilbilder/abc.jpg */
const mediaKey = url => {
  if (!url.startsWith(SB)) return null;
  const u = new URL(url); if (u.searchParams.has("download")) return null;
  const rest = u.pathname.split("/storage/v1/object/")[1] || "";
  const m = rest.match(/^(?:sign|public|authenticated)\/(.+)$/); if (!m) return null;
  if (/\.(mp4|mov|webm|m4v|pdf|zip)$/i.test(m[1])) return null;
  return SB + m[1];
};
async function trim(c){ const ks = await c.keys(); for (let i = 0; i < ks.length - MEDIA_MAX; i++) await c.delete(ks[i]); }
async function media(req, key){
  const c = await caches.open(MEDIA);
  const hit = await c.match(key); if (hit) return hit;
  const res = await fetch(req.url, { mode: "cors", credentials: "omit" }).catch(() => null);
  if (!res) return fetch(req);
  if (res.ok && res.status === 200) { await c.put(key, res.clone()).catch(() => {}); trim(c).catch(() => {}); }
  return res;
}
/* Die App meldet ersetzte Bilder (gleicher Pfad, z. B. neues Video-Vorschaubild), dann fliegt der alte Stand raus */
self.addEventListener("message", e => {
  const d = e.data || {};
  if (d.type === "lda-media-drop" && Array.isArray(d.paths)) e.waitUntil(caches.open(MEDIA).then(c => Promise.all(d.paths.map(p => c.delete(SB + p)))));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method === "GET" && !r.headers.has("range") && r.mode !== "navigate") {
    const key = mediaKey(r.url);
    if (key) return e.respondWith(media(r, key));
  }
  if (r.mode !== "navigate") return;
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
