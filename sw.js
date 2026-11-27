/* Service worker – offline režim pre Kde TO je? */
// Pri každej zmene súborov zvýšte verziu, aby sa cache obnovila.
const VERSION = 'v3.1-2026-11-27';
const SHELL = 'kdetoje-shell-' + VERSION;
const TILES = 'kdetoje-tiles';
const MAX_TILES = 1500;

const PRECACHE = [
  "./",
  "./index.html",
  "./qr.html",
  "./vendor/qrcode.js",
  "./style.css",
  "./app.js",
  "./manifest.webmanifest",
  "./data/miesta.geojson",
  "./data/pamiatky.geojson",
  "./data/trasy.geojson",
  "./vendor/leaflet.js",
  "./vendor/leaflet.css",
  "./vendor/images/layers-2x.png",
  "./vendor/images/layers.png",
  "./vendor/images/marker-icon-2x.png",
  "./vendor/images/marker-icon.png",
  "./vendor/images/marker-shadow.png",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./img/bilikova-vila.png",
  "./img/fara.png",
  "./img/finkova-vila.png",
  "./img/kalvaria.png",
  "./img/kaplnka-nemocnice.png",
  "./img/kaplnka-ruzencovej.png",
  "./img/kostol.png",
  "./img/mestiansky-dom.png",
  "./img/mokreho-vila.png",
  "./img/radnica.png",
  "./img/stary-cintorin.png",
  "./img/tribecske-muzeum.png",
  "./img/trznica.png",
  "./img/vila-stummerova-15.png",
  "./img/vila-stummerova-7.png",
  "./img/zidovsky-cintorin.png",
  "./img/zs-holleho.png",
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('kdetoje-shell-') && k !== SHELL).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trimTiles() {
  const c = await caches.open(TILES);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - MAX_TILES; i++) await c.delete(keys[i]);
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Mapové dlaždice OSM: najprv cache, inak sieť a uloženie (offline funguje pre už prezreté miesta)
  if (/(^|\.)tile\.openstreetmap\.org$/.test(url.hostname)) {
    e.respondWith(caches.open(TILES).then(async (c) => {
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res.ok || res.type === 'opaque') { c.put(req, res.clone()); trimTiles(); }
        return res;
      } catch (_) {
        return new Response('', { status: 504 });
      }
    }));
    return;
  }

  if (url.origin !== location.origin) return;

  // Stránka: najprv sieť (aby bola vždy aktuálna), offline z cache
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => {
      const copy = res.clone(); caches.open(SHELL).then((c) => c.put('./index.html', copy));
      return res;
    }).catch(() => caches.match('./index.html')));
    return;
  }

  // Ostatné súbory: rýchlo z cache, na pozadí aktualizácia
  e.respondWith(caches.open(SHELL).then(async (c) => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
