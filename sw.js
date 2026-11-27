const VERSION = 'ajuberru-github-pages-r5';
const CORE_CACHE = `${VERSION}-core`;
const PAGE_CACHE = `${VERSION}-pages`;
const RUNTIME_CACHE = `${VERSION}-runtime`;
const PACKAGE_CACHE = 'ajuberru-packages-v5';
const scopePath = new URL(self.registration.scope).pathname.replace(/\/$/, '');
const withBase = (path) => `${scopePath}${path === '/' ? '/' : path}` || path;
const stripBase = (pathname) => scopePath && pathname.startsWith(scopePath) ? (pathname.slice(scopePath.length) || '/') : pathname;
const CORE = [
  withBase('/'),
  withBase('/offline.html'),
  withBase('/manifest.webmanifest'),
  withBase('/favicon.svg'),
  withBase('/ajuberru-icon.svg'),
  withBase('/ajuberru-icon-192.png'),
  withBase('/ajuberru-icon-512.png'),
  withBase('/vendor/pannellum/pannellum.js'),
  withBase('/vendor/pannellum/pannellum.css'),
];
self.addEventListener('install', (event) => event.waitUntil(caches.open(CORE_CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (event) => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => !k.startsWith(VERSION) && k !== PACKAGE_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const same = url.origin === self.location.origin;
  const relativePath = stripBase(url.pathname);
  if (same && (relativePath.startsWith('/admin') || relativePath === '/login/' || relativePath === '/login')) return;
  if (event.request.mode === 'navigate' && same) {
    event.respondWith((async()=>{ try { const r=await fetch(event.request); if(r.ok){const c=await caches.open(PAGE_CACHE); await c.put(event.request,r.clone()); if(relativePath==='/') await c.put(withBase('/'),r.clone());} return r; } catch { return (await caches.match(event.request)) || (await caches.match(withBase('/'))) || (await caches.match(withBase('/offline.html'))); } })()); return;
  }
  event.respondWith((async()=>{ const cached=await caches.match(event.request); if(cached) return cached; try { const r=await fetch(event.request); if(r.ok && !r.headers.get('cache-control')?.includes('no-store')){ const c=await caches.open(RUNTIME_CACHE); await c.put(event.request,r.clone()); } return r; } catch { return new Response('',{status:504,statusText:'Offline'}); } })());
});
