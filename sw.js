// ==========================================================
// Service Worker · офлайн (статическая версия v19)
// ==========================================================
const VERSION = '19';
const CACHE_NAME = 'workbook-v' + VERSION;

const ASSETS = [
  './',
  './index.html',
  './style.css',
  './js/math.js',
  './js/russian.js',
  './js/world.js',
  './js/core.js',
  './manifest.json',
  './icon.svg',
];

const FONT_CSS = 'https://googleapis.com';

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

// Установка: кэшируем все файлы в CACHE_NAME
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(ASSETS.map(url =>
      fetch(url, { cache: 'no-store' })
        .then(r => r.ok && cache.put(url, r))
        .catch(() => {})
    ));
    await precacheFonts(cache);
    await self.skipWaiting();
  })());
});

// Активация: удаляем все старые кэши, кроме текущего CACHE_NAME
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter(k => k.startsWith('workbook-') && k !== CACHE_NAME)
          .map(k => caches.delete(k))
    );
    await self.clients.claim();
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach(c => c.postMessage({ type: 'VERSION', version: VERSION }));
  })());
});

// Отдаём текущую версию по запросу страницы
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'GET_VERSION' && event.source) {
    event.source.postMessage({ type: 'VERSION', version: VERSION });
  }
});

// Перехват запросов (Network-First для HTML, Cache-First для остального)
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
    const cache = await caches.open(CACHE_NAME);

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
      return new Response('Офлайн', { status: 503 });
    }

    const cached = await cache.match(req, { ignoreVary: true });
    if (cached) return cached;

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
