// Service worker: sito e app funzionano anche senza rete (orari, cucina, indirizzo).
const VERSIONE = "costi-v7";
const FILE = [
  "./", "./index.html", "./crediti.html", "./assets/css/site.css", "./assets/js/site.js", "./assets/js/costi.js", "./assets/js/prenota.js", "./assets/js/luce.js", "./assets/vendor/lenis.mjs", "./assets/font/fraunces.woff2", "./assets/font/fraunces-italic.woff2", "./assets/font/figtree.woff2",
  "./assets/img/icona.svg", "./assets/img/icona-192.png", "./manifest.webmanifest",
  "./assets/foto/hero-800.jpg", "./assets/foto/tordelli-800.jpg", "./assets/foto/zuppa-800.jpg", "./assets/foto/trippa-800.jpg", "./assets/foto/cantucci-800.jpg",
  "./app/", "./app/index.html", "./app/app.css", "./app/app.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSIONE).then((c) => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== VERSIONE).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});

// Pagine e file locali: prima la rete (contenuti freschi), poi la cache. Font Google: cache dopo il primo uso.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const font = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin !== location.origin && !font) return;
  if (font) {
    e.respondWith(caches.match(req).then((r) => r || fetch(req).then((res) => { const copia = res.clone(); caches.open(VERSIONE).then((c) => c.put(req, copia)); return res; })));
    return;
  }
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copia = res.clone(); caches.open(VERSIONE).then((c) => c.put(req, copia)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("./app/")))
  );
});
