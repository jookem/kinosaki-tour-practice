/*
 * Kinosaki Town Walk: service worker (offline support)
 *
 * What it does
 *   Saves the files listed in FILES on the phone, so the app opens even with no signal on tour.
 *   Pages are loaded fresh from the network when possible (falling back to the saved copy);
 *   other files come from the saved copy first.
 *
 * How to change it by hand
 *   - Every time you publish a change, raise the number in CACHE (v18 to v19). Phones then fetch the
 *     new files the next time they open the app online.
 *   - If you add a new file (a photo, a script), add its path to FILES.
 */
const CACHE = "kinosaki-tour-v22";
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "icon-180.png",
  "silence.wav",
  "3d.html",
  "ar.html",
  "css/base.css",
  "css/app.css",
  "js/01-language.js",
  "js/02-schedule.js",
  "js/03-tour-content.js",
  "js/04-map.js",
  "js/05-rendering.js",
  "js/06-guest-tools.js",
  "js/07-read-aloud.js",
  "js/08-cues.js",
  "js/09-look-up.js",
  "js/10-settings.js",
  "js/11-3d-and-ar.js",
  "js/12-self-guided-tour.js",
  "js/13-flashcards.js",
  "js/14-bath-game-and-crowd.js",
  "js/3d-data.js",
  "js/data/checklist.js",
  "js/data/flashcards.js",
  "js/data/ar-extras.js",
  "js/data/lookup-places.js",
  "js/data/map-drawing.js",
  "js/data/places.js",
  "js/data/stops.js",
  "js/data/suggestions.js",
  "js/data/translations.js",
  "js/data/visitor-tour.js",
  "three.min.js",
  "OrbitControls.js",
  "BufferGeometryUtils.js",
  "img/then/jma1925_14.jpg",
  "img/then/jma1925_15.jpg",
  "img/then/jma1925_16.jpg",
  "img/then/jma1925_17.jpg",
  "img/then/jma1925_18.jpg",
  "img/then/jma1925_19.jpg",
  "img/s04_1.jpg",
  "img/s04_2.jpg",
  "img/s05_1.jpg",
  "img/s05_2.jpg",
  "img/s06_1.jpg",
  "img/s07_1.jpg",
  "img/s08_1.jpg",
  "img/s08_2.jpg",
  "img/s09_1.jpg",
  "img/s10_1.jpg",
  "img/s10_2.jpg",
  "img/s11_1.jpg",
  "img/s12_2.jpg",
  "img/s13_1.jpg",
  "img/s14_1.jpg",
  "img/s14_2.jpg",
  "img/kt_s01_1.jpg",
  "img/kt_s02_1.jpg",
  "img/kt_s04_1.jpg",
  "img/kt_s04_2.jpg",
  "img/kt_s05_1.jpg",
  "img/kt_s05_2.jpg",
  "img/kt_s06_1.jpg",
  "img/kt_s07_1.jpg",
  "img/kt_s08_1.jpg",
  "img/kt_s08_2.jpg",
  "img/kt_s09_1.jpg",
  "img/kt_s10_1.jpg",
  "img/kt_s10_2.jpg",
  "img/kt_s11_1.jpg",
  "img/kt_s14_1.jpg",
  "img/kt_s15_2.jpg",
  "img/kt_s18_1.jpg",
  "img/kt_s18_2.jpg",
  "img/kt_s20_1.jpg",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Pages: try the network first so updates show up, fall back to the saved copy offline.
// Everything else: use the saved copy first.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((r) => {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put("index.html", copy));
          return r;
        })
        .catch(() => caches.match("index.html"))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((r) => {
          if (r.ok) {
            const copy = r.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return r;
        })
    )
  );
});
