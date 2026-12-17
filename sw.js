// ==========================================================
// Service Worker · офлайн-кэш + автообновления (v16)
// ==========================================================
const CACHE = 'workbook-v16';

const ASSETS = [
  './',
  './index.html',
  './style.css?v=16',
  './js/math.js?v=16',
  './js/russian.js?v=16',
  './js/core.js?v=16',
  './manifest.json',
  './icon.svg',
];

const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Bad+Script:wght@500;600;700&display=swap';

async function precacheFonts(cache) {
  try {
    const resp = await fetch(FONT_CSS, { mode: 'cors' });
    if (!resp.ok) return;
    const css = await resp.text();

    await cache.put(FONT_CSS, new Response(css, {
      headers: { 'Content-Type': 'text/css; charset=utf-8' },
    }));

    const urls = [...css.matchAll(/url\((https:\/\/[^)]+)\)/g)].map(m => m[1]);
    await Promise.all(urls.map(u =>
      cache.add(new Request(u, { mode: 'cors' })).catch(() => {})
    ));
  } catch (e) {
    // без шрифтов подставится системный — не критично
  }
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

    // Сообщаем открытым вкладкам, что прилетело обновление
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach(c => c.postMessage({ type: 'SW_UPDATED' }));
  })());
});

function fetchWithTimeout(req, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    fetch(req).then(
      r => { clearTimeout(timer); resolve(r); },
      e => { clearTimeout(timer); reject(e); }
    );
  });
}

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

    // ---- HTML: сначала сеть (с таймаутом), потом кэш ----
    if (isHTML) {
      try {
        const fresh = await fetchWithTimeout(
          new Request(req.url, { cache: 'no-store' }), 2500
        );
        if (fresh && fresh.ok) {
          cache.put('./index.html', fresh.clone()).catch(() => {});
          return fresh;
        }
      } catch (e) {
        // сеть тупит — отдаём из кэша
      }
      const cached =
        (await cache.match(req, { ignoreVary: true })) ||
        (await cache.match('./index.html'));
      if (cached) return cached;
      try { return await fetch(req); } catch (e) { return new Response('Офлайн', { status: 503 }); }
    }

    // ---- Остальное: cache-first + фоновое обновление ----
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
      const resp = await fetch(req);
      if (resp && (resp.status === 200 || resp.type === 'opaque')) {
        cache.put(req, resp.clone()).catch(() => {});
      }
      return resp;
    } catch (err) {
      if (req.mode === 'navigate') {
        const fallback = await cache.match('./index.html');
        if (fallback) return fallback;
      }
      throw err;
    }
  })());
});
