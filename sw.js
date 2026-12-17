// ==========================================================
// Service Worker · офлайн + автоинкремент версии (v17+)
// ==========================================================
const CACHE_PREFIX = 'workbook-';
const VERSION_KEY = '/__workbook_version__';

const ASSETS = [
  './',
  './index.html',
  './style.css',
  './js/math.js',
  './js/russian.js',
  './js/core.js',
  './manifest.json',
  './icon.svg',
];

const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Bad+Script:wght@500;600;700&display=swap';

// Находит все кэши «workbook-*», сортирует по номеру версии (по убыванию)
async function listWorkbookCaches() {
  const keys = await caches.keys();
  return keys
    .filter(k => k.startsWith(CACHE_PREFIX))
    .map(k => {
      const tail = k.slice(CACHE_PREFIX.length);
      const m = tail.match(/(\d+)$/);
      return { name: k, n: m ? Number(m[1]) : 0 };
    })
    .sort((a, b) => b.n - a.n);
}

async function openActiveCache() {
  const list = await listWorkbookCaches();
  if (list.length) return caches.open(list[0].name);
  return caches.open(CACHE_PREFIX + '1');
}

async function readCurrentVersion() {
  const list = await listWorkbookCaches();
  if (!list.length) return { v: 0, ts: 0 };
  const c = await caches.open(list[0].name);
  const r = await c.match(VERSION_KEY);
  if (!r) return { v: list[0].n, ts: 0 };
  try {
    const data = JSON.parse(await r.text());
    return { v: Number(data.v) || list[0].n, ts: Number(data.ts) || 0 };
  } catch (e) {
    return { v: list[0].n, ts: 0 };
  }
}

async function writeVersion(cache, v, ts = Date.now()) {
  await cache.put(VERSION_KEY, new Response(JSON.stringify({ v, ts }), {
    headers: { 'Content-Type': 'application/json' },
  }));
}

async function bumpVersion(cache) {
  const r = await cache.match(VERSION_KEY);
  let cur = 0;
  if (r) {
    try { cur = Number(JSON.parse(await r.text()).v) || 0; } catch (e) {}
  }
  const v = cur + 1;
  await writeVersion(cache, v);
  return v;
}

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
    const { v: prevV } = await readCurrentVersion();
    const newV = prevV + 1;
    const cacheName = CACHE_PREFIX + newV;
    const cache = await caches.open(cacheName);

    await Promise.all(ASSETS.map(url =>
      fetch(url, { cache: 'no-store' })
        .then(r => r.ok && cache.put(url, r))
        .catch(() => {})
    ));
    await precacheFonts(cache);
    await writeVersion(cache, newV);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const list = await listWorkbookCaches();
    if (list.length > 1) {
      for (let i = 1; i < list.length; i++) {
        await caches.delete(list[i].name);
      }
    }
    await self.clients.claim();
    const info = await readCurrentVersion();
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach(c => c.postMessage({ type: 'SW_UPDATED', version: info.v, ts: info.ts }));
  })());
});

async function isChanged(cached, fresh) {
  if (!cached) return true;
  const e1 = cached.headers.get('etag');
  const e2 = fresh.headers.get('etag');
  if (e1 && e2) return e1 !== e2;
  const l1 = cached.headers.get('last-modified');
  const l2 = fresh.headers.get('last-modified');
  if (l1 && l2) return l1 !== l2;
  const c1 = cached.headers.get('content-length');
  const c2 = fresh.headers.get('content-length');
  if (c1 && c2) return c1 !== c2;
  return false;
}

async function revalidate(cache, req) {
  try {
    const fresh = await fetch(new Request(req.url, { cache: 'no-store' }), { mode: req.mode || 'cors' });
    if (!fresh || !fresh.ok) return false;
    const cached = await cache.match(req, { ignoreVary: true });
    const changed = await isChanged(cached, fresh);
    await cache.put(req, fresh.clone());
    return changed;
  } catch (e) {
    return false;
  }
}

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'GET_VERSION') {
    event.waitUntil((async () => {
      const cache = await openActiveCache();
      const r = await cache.match(VERSION_KEY);
      let v = 0, ts = 0;
      if (r) {
        try { const j = JSON.parse(await r.text()); v = j.v; ts = j.ts; } catch (e) {}
      }
      if (event.source) event.source.postMessage({ type: 'VERSION', version: v, ts });
    })());
  }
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
    const cache = await openActiveCache();

    // HTML — сначала сеть (с таймаутом), потом кэш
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

    // Ассеты — cache-first + фоновая ревалидация
    const cached = await cache.match(req, { ignoreVary: true });
    if (cached) {
      event.waitUntil((async () => {
        const changed = await revalidate(cache, req);
        if (changed) {
          const v = await bumpVersion(cache);
          const clients = await self.clients.matchAll({ type: 'window' });
          clients.forEach(c => c.postMessage({ type: 'ASSET_UPDATED', url: req.url, version: v }));
        }
      })());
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
