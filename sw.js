/* Offline support: always try the network first (so updates show up as soon as you are online),
   keep a copy of every page file, and use the copy when there is no network. */
const CACHE = "aea-v2";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => Promise.all(["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"].map((u) => c.add(u).catch(() => {}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;          // dictionary recordings etc. go straight to the network
  e.respondWith(
    fetch(req, { cache: "no-store" })
      .then((res) => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("index.html") || caches.match("./")))
  );
});
