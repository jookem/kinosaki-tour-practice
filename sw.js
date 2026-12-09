// Saves the app on the phone so it works offline during the tour.
const CACHE = "kinosaki-tour-v17";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-180.png", "silence.wav", "3d.html", "ar.html", "three.min.js", "OrbitControls.js", "BufferGeometryUtils.js", "img/s04_1.jpg", "img/s04_2.jpg", "img/s05_1.jpg", "img/s05_2.jpg", "img/s06_1.jpg", "img/s07_1.jpg", "img/s08_1.jpg", "img/s08_2.jpg", "img/s09_1.jpg", "img/s10_1.jpg", "img/s10_2.jpg", "img/s11_1.jpg", "img/s12_2.jpg", "img/s13_1.jpg", "img/s14_1.jpg", "img/s14_2.jpg", "img/kt_s01_1.jpg", "img/kt_s02_1.jpg", "img/kt_s04_1.jpg", "img/kt_s04_2.jpg", "img/kt_s05_1.jpg", "img/kt_s05_2.jpg", "img/kt_s06_1.jpg", "img/kt_s07_1.jpg", "img/kt_s08_1.jpg", "img/kt_s08_2.jpg", "img/kt_s09_1.jpg", "img/kt_s10_1.jpg", "img/kt_s10_2.jpg", "img/kt_s11_1.jpg", "img/kt_s14_1.jpg", "img/kt_s15_2.jpg", "img/kt_s18_1.jpg", "img/kt_s18_2.jpg", "img/kt_s20_1.jpg"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Pages: try the network first so updates show up, fall back to the saved copy offline.
// Everything else: use the saved copy first.
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put("index.html", copy)); return r; })
      .catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  })));
});
