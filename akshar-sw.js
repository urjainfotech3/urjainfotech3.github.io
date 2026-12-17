// Saves the app on the phone so it opens without internet.
// Change the version number when you upload a new gujarati-akshar.html.
const CACHE = "akshar-v1";
const FILES = ["gujarati-akshar.html", "akshar-manifest.json", "akshar-icon-192.png", "akshar-icon-512.png", "akshar-icon-512-maskable.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Open from the saved copy at once, and refresh the copy quietly when online.
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => hit);
    if (hit) e.waitUntil(net.catch(() => {}));
    return hit || net;
  }));
});
