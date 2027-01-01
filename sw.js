/* Service worker: simpan file aplikasi agar bisa dibuka tanpa sinyal.
   Naikkan VERSI setiap kali file aplikasi berubah. */
const VERSI = "psb-wawancara-v14";
const FILE = ["./", "index.html", "css/style.css", "js/app.js", "vendor/exceljs.min.js",
  "img/psb-logo.webp", "img/icon-192.png", "img/icon-512.png", "manifest.webmanifest"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => {
    if (res.ok) { const k = res.clone(); caches.open(VERSI).then(c => c.put(r, k)); }
    return res;
  }).catch(() => r.mode === "navigate" ? caches.match("index.html") : Response.error())));
});
