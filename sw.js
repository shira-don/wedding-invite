// Keeps the LED wall pages working if the venue wifi drops: open led.html once while online and
// everything the wall needs is saved in this browser. Online it always fetches fresh copies first.
const CACHE = 'led-v1';
const FILES = [
  "led.html",
  "idle-petals.html",
  "idle-petals.js",
  "images/compressed/led-idle-bg.jpg",
  "games.html",
  "games.json",
  "wedding-games.js",
  "raffle.html",
  "raffle-prizes.json",
  "images/compressed/monogram.png",
  "fonts/google-fonts.css",
  "images/petals/leaf-dark.png",
  "images/petals/leaf-pale.png",
  "images/petals/petal-curl-lilac.png",
  "images/petals/petal-curl.png",
  "images/petals/petal-pink-lilac.png",
  "images/petals/petal-pink.png",
  "images/petals/petal-sheer-lilac.png",
  "images/petals/petal-sheer.png",
  "images/petals/petal-white.png",
  "fonts/gf/CormorantGaramond-300-italic-latin-ext.woff2",
  "fonts/gf/CormorantGaramond-300-italic-latin.woff2",
  "fonts/gf/CormorantGaramond-300-normal-latin-ext.woff2",
  "fonts/gf/CormorantGaramond-300-normal-latin.woff2",
  "fonts/gf/CormorantGaramond-400-italic-latin-ext.woff2",
  "fonts/gf/CormorantGaramond-400-italic-latin.woff2",
  "fonts/gf/CormorantGaramond-400-normal-latin-ext.woff2",
  "fonts/gf/CormorantGaramond-400-normal-latin.woff2",
  "fonts/gf/CormorantGaramond-600-normal-latin-ext.woff2",
  "fonts/gf/CormorantGaramond-600-normal-latin.woff2",
  "fonts/gf/IBMPlexMono-400-normal-latin-ext.woff2",
  "fonts/gf/IBMPlexMono-400-normal-latin.woff2",
  "fonts/gf/IBMPlexMono-500-normal-latin-ext.woff2",
  "fonts/gf/IBMPlexMono-500-normal-latin.woff2",
  "fonts/gf/Montserrat-300-normal-latin-ext.woff2",
  "fonts/gf/Montserrat-300-normal-latin.woff2",
  "fonts/gf/Montserrat-400-normal-latin-ext.woff2",
  "fonts/gf/Montserrat-400-normal-latin.woff2",
  "fonts/gf/Montserrat-500-normal-latin-ext.woff2",
  "fonts/gf/Montserrat-500-normal-latin.woff2",
  "fonts/gf/PinyonScript-400-normal-latin-ext.woff2",
  "fonts/gf/PinyonScript-400-normal-latin.woff2"
];
const KEEP = new Set(FILES.map(f => new URL(f, self.location).pathname));
const FONT_HOSTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || !(KEEP.has(url.pathname) || FONT_HOSTS.test(req.url))) return;
  e.respondWith(fetch(req).then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || Response.error())));
});
