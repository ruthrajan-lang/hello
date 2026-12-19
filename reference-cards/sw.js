// Offline support for Reference Cards. App files: network first, falling back to the last copy saved.
// Wikipedia lookups and pictures: saved the first time they load, so cards you've seen keep their images offline.
const APP = "refcards-app-v3", PICS = "refcards-pics-v1", MAX_PICS = 400;
const SHELL = ["./", "shell.css", "icons.js", "cards.js", "difficulty.js", "myths.js", "quotes.js", "truths.js", "chains.js", "places.js", "world.js", "cards-packs.js", "threads.js", "games.js", "games.css", "g-bet.css", "g-bet.js", "g-clues.css", "g-clues.js", "g-cross.css", "g-cross.js", "g-dinner.css", "g-dinner.js", "g-dive.css", "g-dive.js", "g-headsup.css", "g-headsup.js", "g-rabbit.css", "g-rabbit.js", "g-signal.css", "g-signal.js", "g-tlgame.css", "g-tlgame.js", "g-twenty.css", "g-twenty.js", "dives.js", "icon.svg", "manifest.webmanifest"];

self.addEventListener("install", e => e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("refcards-") && k !== APP && k !== PICS).map(k => caches.delete(k)))).then(() => self.clients.claim())));

async function appFile(req) {
  const cache = await caches.open(APP);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: true }) || (req.mode === "navigate" && await cache.match("./"));
    if (hit) return hit;
    throw err;
  }
}
async function picture(req) {
  const cache = await caches.open(PICS);
  const hit = await cache.match(req.url);
  if (hit) return hit;
  // Ask with CORS so the saved copy is a normal response (opaque ones count heavily against storage).
  const res = await fetch(req.url, { mode: "cors", credentials: "omit" });
  if (res.ok && +(res.headers.get("content-length") || 0) < 1_500_000) {
    cache.put(req.url, res.clone()).then(async () => {
      const keys = await cache.keys();
      for (const k of keys.slice(0, Math.max(0, keys.length - MAX_PICS))) cache.delete(k); // oldest first
    });
  }
  return res;
}
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  if (url.origin === location.origin) {
    if (url.pathname.includes("/api/")) return; // rooms and sync always go to the network
    e.respondWith(appFile(req));
  } else if (/(^|\.)wiki[mp]edia\.org$/.test(url.hostname)) {
    e.respondWith(picture(req).catch(() => fetch(req)));
  }
});
