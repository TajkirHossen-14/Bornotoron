/* Bornotoron app-shell service worker.
 * Bump CACHE_VERSION when the precache list changes. Network-first requests keep
 * online sessions fresh while the versioned cache provides offline fallback.
 * The optional Google Fonts (Hind Siliguri Bangla + Inter) are cached at runtime
 * with stale-while-revalidate, so the Bangla webfont survives offline too; until
 * a font is cached the page still falls back to installed system fonts. */
'use strict';

const CACHE_PREFIX = 'bornotoron-shell-';
const CACHE_VERSION = 'v6';
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;
const FONT_CACHE_PREFIX = 'bornotoron-fonts-';
const FONT_CACHE_NAME = FONT_CACHE_PREFIX + 'v1';
const FONT_HOSTS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com']);
const SCOPE_URL = new URL(self.registration.scope);
const INDEX_URL = new URL('./index.html', SCOPE_URL).href;
const APP_SHELL = [
  './',
  './index.html',
  './style.css',
  './js/rules.js',
  './js/dictionary.js',
  './js/transliterate.js',
  './js/main.js',
  './Assets/Logos/Bornotoron-Logo.svg',
  './Assets/Logos/Bornotoron-Logo.png',
  './Assets/Icons/Bornotoron-Favicon-SVG.svg',
  './Assets/Icons/Favicon-96x96.png',
  './Assets/Icons/Web_App_Manifest-192x192.png',
  './Assets/Icons/Web_App_Manifest-512x512.png',
  './Assets/Icons/Web_App_Manifest-Maskable-512x512.png',
  './Assets/Icons/Apple_Touch_Icon.png',
  './Assets/Icons/Favicon.ico',
  './Assets/Icons/site.webmanifest'
];
const SHELL_PATHS = new Set(APP_SHELL.map(path => new URL(path, SCOPE_URL).pathname));

async function pruneOldCaches() {
  const names = await caches.keys();
  await Promise.all(names
    .filter(name => (name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME) ||
      (name.startsWith(FONT_CACHE_PREFIX) && name !== FONT_CACHE_NAME))
    .map(name => caches.delete(name)));
}

async function networkFirst(request, fallbackUrl = '') {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.ok && response.type === 'basic') {
      try { await cache.put(request, response.clone()); } catch (_) { /* The network response still works if storage is full. */ }
    }
    return response;
  } catch (_) {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await cache.match(fallbackUrl);
      if (fallback) return fallback;
    }
    return Response.error();
  }
}

// Serve a cached webfont immediately and refresh it in the background. Cross-
// origin font responses may be opaque, so accept those as cacheable as well.
async function fontStaleWhileRevalidate(request, event) {
  const cache = await caches.open(FONT_CACHE_NAME);
  const refresh = (async () => {
    try {
      const response = await fetch(request);
      if (response && (response.ok || response.type === 'opaque')) {
        try { await cache.put(request, response.clone()); } catch (_) { /* Quota: keep the old copy. */ }
      }
      return response;
    } catch (_) { return null; }
  })();
  const cached = await cache.match(request);
  if (cached) {
    event.waitUntil(refresh.then(() => { /* Keep the background refresh alive. */ }));
    return cached;
  }
  return (await refresh) || Response.error();
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await pruneOldCaches();
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Optional webfonts live on another origin; cache them for offline typography.
  if (FONT_HOSTS.has(url.hostname)) {
    event.respondWith(fontStaleWhileRevalidate(request, event));
    return;
  }
  if (url.origin !== self.location.origin) return;

  // Any same-origin navigation falls back to the cached app shell when offline.
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, INDEX_URL));
    return;
  }

  if (SHELL_PATHS.has(url.pathname)) event.respondWith(networkFirst(request));
});

// Maintenance hook used by the regression suite to verify stale-cache cleanup.
// Guarded without optional chaining so older service-worker engines parse it.
self.addEventListener('message', event => {
  if (!event.data || event.data.type !== 'PRUNE_OLD_CACHES') return;
  event.waitUntil((async () => {
    await pruneOldCaches();
    if (event.ports && event.ports[0]) event.ports[0].postMessage({ ok: true });
  })());
});