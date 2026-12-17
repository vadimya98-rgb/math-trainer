// ==========================================================
// Service Worker · офлайн-кэш (v17, ручная версия)
// ==========================================================
const CACHE = 'workbook-v17';

const ASSETS = [
  './',
  './index.html',
  './style.css?v=17',
  './js/math.js?v=17',
  './js/russian.js?v=17',
  './js/world.js?v=17',
  './js/core.js?v=17',
  './manifest.json',
  './icon.svg',
];

const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Bad+Script:wght@500;600;700&display=swap';

async function precacheFonts(cache) {
  try {
    const resp = await fetch(FONT_CSS, { mode: 'cors', cache: 'no-store' });
    if (!resp.ok) return;
    const css = await resp.text();
    await cache.put(FONT_CSS, new Response(css, {
      headers: { 'Content-Type': 'text/css; charset=utf-8' },
    }));
    const urls = [...css.matchAll(/url\((https:\/\/[^)]+)\)/g)].map(m => m[1]);
    await Promise.all(urls.map(u =>
      fetch(u, { mode: 'cors', cache: 'no-store' })
        .then(r => r.ok && cache.put(u, r))
        .catch(() => {})
    ));
  } catch (e) {}
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(ASSETS.map(url =>
      cache.add(url).catch(err => console.warn('SW precache miss:', url, err))
    ));
    await precacheFonts(cache);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach(c => c.postMessage({ type: 'SW_UPDATED' }));
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!url.protocol.startsWith('http')) return;

  const isHTML =
    req.mode === 'navigate' ||
    url.pathname === '/' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('/index.html');

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);

    if (isHTML) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2500);
        const fresh = await fetch(new Request(req.url, { cache: 'no-store' }), { signal: controller.signal });
        clearTimeout(timer);
        if (fresh && fresh.ok) {
          cache.put('./index.html', fresh.clone()).catch(() => {});
          return fresh;
        }
      } catch (e) {}
      const cached = (await cache.match(req, { ignoreVary: true })) || (await cache.match('./index.html'));
      if (cached) return cached;
      try { return await fetch(req); }
      catch (e) { return new Response('Офлайн', { status: 503 }); }
    }

    const cached = await cache.match(req, { ignoreVary: true });
    if (cached) {
      fetch(req).then(resp => {
        if (resp && (resp.status === 200 || resp.type === 'opaque')) {
          cache.put(req, resp.clone()).catch(() => {});
        }
      }).catch(() => {});
      return cached;
    }

    try {
      const fresh = await fetch(req);
      if (fresh && fresh.ok) cache.put(req, fresh.clone()).catch(() => {});
      return fresh;
    } catch (err) {
      if (req.mode === 'navigate') {
        const fb = await cache.match('./index.html');
        if (fb) return fb;
      }
      throw err;
    }
  })());
});
