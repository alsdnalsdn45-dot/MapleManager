const CACHE_NAME = 'maple-manager-pwa-v3';
const APP_SHELL = ['./', './index.html', './maple_ledger.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const url = event.request.url;
  if (
    event.request.method !== 'GET' ||
    url.includes('open.api.nexon.com') ||
    url.includes('script.google.com')
  ) {
    return;
  }
  const isHtml = event.request.mode === 'navigate' || url.endsWith('.html') || url.endsWith('/');
  const reqToFetch = isHtml ? new Request(event.request, { cache: 'no-store' }) : event.request;
  event.respondWith(
    fetch(reqToFetch)
      .then(res => {
        if (res && res.status === 200 && url.startsWith(self.location.origin)) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});