// GameZipper Service Worker v19
// Pure game caching — Monetag push NOTIFICATIONS DISABLED per user request
// Strategies: cache-first (static), stale-while-revalidate with 4h max-age (HTML), network-first (API)
// v12: navigationPreload for faster TTFB on navigation requests
// v18: bypass browser cache for /gz-analytics.js so EP rotation propagates immediately
//      (tunnel rotates every ~5min; SW would otherwise hold stale EP for the lifetime of the SW)
const CACHE='gz-v68';
const HTML_MAX_AGE=4*60*60*1000;
const OFFLINE_GAMES = ['/2048/', '/magic-sort/', '/tetris/'];

// Read the exact, versioned local dependencies of these self-contained games.
// Analytics, ads and API requests are never part of an offline bundle.
async function gameFiles(path, response) {
  const html = await response.text();
  const base = new URL(path, self.location.origin);
  const files = new Set(['/covers/' + path.split('/')[1] + '.webp']);
  for (const match of html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)=["']([^"']+)["'][^>]*>/gi)) {
    const url = new URL(match[1].replace(/&amp;/g, '&'), base);
    if (url.origin !== base.origin || !/\.(?:js|css)$/.test(url.pathname)) continue;
    if (/^\/gz-analytics[.]/.test(url.pathname)) continue;
    files.add(url.pathname + url.search);
  }
  if (![...files].some(f => f.split('?')[0] === path + 'client.js')) return [];
  return [...files];
}

async function prepareOffline() {
  const cache = await caches.open(CACHE);
  const queue = new Map();
  async function download(path) {
    const response = await fetch(path, {cache: 'reload'});
    if (response.status !== 200 || response.redirected) throw new Error(path);
    return response;
  }
  function save(path) {
    if (!queue.has(path)) queue.set(path, download(path).then(r => cache.put(path, r)));
    return queue.get(path);
  }
  // A failed upgrade must leave the installed worker and its fallback intact.
  await save('/offline.html');
  await Promise.allSettled([
    save('/fonts/nunito.woff2'), save('/gz-mark.svg'),
    ...OFFLINE_GAMES.map(async path => {
      const page = await download(path);
      const files = await gameFiles(path, page.clone());
      if (!files.length) return;
      const results = await Promise.allSettled(files.map(save));
      if (results.every(x => x.status === 'fulfilled')) await cache.put(path, page);
    })
  ]);
}

async function isPlayable(cache, path, page) {
  if (!page) return false;
  const files = await gameFiles(path, page);
  if (!files.length) return false;
  const present = await Promise.all(files.map(f => cache.match(f).then(Boolean)));
  return present.every(Boolean);
}

async function availableGames() {
  const cache = await caches.open(CACHE);
  const ready = await Promise.all(OFFLINE_GAMES.map(async path =>
    isPlayable(cache, path, await cache.match(path))));
  return OFFLINE_GAMES.filter((_, i) => ready[i]);
}

self.addEventListener('message', e => {
  if (e.data === 'gz-offline-games' && e.ports[0]) {
    e.waitUntil(availableGames().catch(() => []).then(paths => e.ports[0].postMessage(paths)));
  }
});

self.addEventListener('install', e => {
  e.waitUntil(prepareOffline().then(() => self.skipWaiting()));
});

// === Activate ===
self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(function(ks){
      // Clean old caches
      return Promise.all(ks.filter(function(k){return /^gz-v\d+$/.test(k)&&k!==CACHE;}).map(function(k){return caches.delete(k);}));
    }).catch(function(){})
  );
  if (self.registration.navigationPreload) {
    e.waitUntil(self.registration.navigationPreload.enable().catch(() => {}));
  }
  e.waitUntil(self.clients.claim());

  // Prune oversized cache entries (keep cache under 50MB)
  e.waitUntil(
    caches.open(CACHE).then(function(c){
      return c.keys().then(function(keys){
        // If cache has >200 entries, remove oldest ones beyond 200
        if(keys.length<=200)return;
        var toDelete=keys.slice(200);
        return Promise.all(toDelete.map(function(req){return c.delete(req);}));
      });
    }).catch(function(){})
  );

  // Request persistent storage to protect precache from eviction
  // Progressive enhancement: silently succeeds or fails
  if(navigator.storage && navigator.storage.persist){
    navigator.storage.persist().then(function(persisted){
      if(persisted) console.log('[SW] Storage persisted: precache protected from eviction');
    }).catch(function(){});
  }

  // Notify all clients about the update
  e.waitUntil(
    self.clients.matchAll().then(function(clients){
      clients.forEach(function(client){
        client.postMessage({type:'SW_UPDATED',version:CACHE});
      });
    })
  );
});

// === Fetch: Smart caching strategy with offline fallback ===
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  var url=new URL(e.request.url);

  // Skip non-http requests
  if(!url.protocol.startsWith('http'))return;

  // Skip third-party requests (ads, analytics) — let browser handle
  if(url.origin!==self.location.origin)return;

  // v17: Network-only for /gz-analytics.js — bypass SW cache + browser HTTP cache.
  // CDN cache still applies but `?v=` bumping in HTML references busts it on every tunnel rotation.
  // Without this, SW would return stale EP from local cache for the lifetime of the SW (until CACHE bump).
  if(url.pathname==='/gz-analytics.js'||url.pathname.startsWith('/gz-analytics.')){
    e.respondWith(fetch(e.request,{cache:'no-store'}).catch(function(){return fetch(e.request);}));
    return;
  }
  // Network-only for /game-footer.js too (recommendations update frequently)
  if(url.pathname==='/game-footer.js'){
    e.respondWith(fetch(e.request,{cache:'no-store'}).catch(function(){return fetch(e.request);}));
    return;
  }

  // Cache-first for static assets (js, css, images, fonts, audio)
  if(/\.(js|css|png|jpg|jpeg|gif|svg|ico|woff2?|ttf|mp3|ogg|wav|webp)$/i.test(url.pathname)){
    e.respondWith(
      caches.open(CACHE).then(function(c){
        return c.match(e.request).then(function(r){
          if(r)return r;
          return fetch(e.request).then(function(resp){
            if(resp&&resp.status===200){
              var clone=resp.clone();
              c.put(e.request,clone).catch(function(){});
            }
            return resp;
          });
        });
      }).catch(function(){return fetch(e.request);})
    );
    return;
  }

  // Preload can resolve to undefined. Fall back to a real request in that case.
  // Keep the refresh alive when a fresh cached response wins the race.
  if (url.pathname.endsWith('/') || url.pathname.endsWith('.html')) {
    const cached = caches.open(CACHE).then(async cache => {
      const page = await cache.match(e.request);
      // After eviction, bookmarks must offer the same choices as the offline list.
      if (page && e.request.mode === 'navigate' && OFFLINE_GAMES.includes(url.pathname)
          && !await isPlayable(cache, url.pathname, page.clone())) return null;
      return page;
    }).catch(() => null);
    const network = (async () => {
      let response;
      try { response = await e.preloadResponse; } catch (_) {}
      return response || fetch(e.request);
    })();
    e.waitUntil(network.then(response => {
      if (response.status === 200 && !response.redirected) {
        const copy = response.clone();
        return caches.open(CACHE).then(cache => cache.put(e.request, copy));
      }
    }).catch(() => {}));
    e.respondWith((async () => {
      const old = await cached;
      if (old && Date.now() - Date.parse(old.headers.get('date')) < HTML_MAX_AGE) return old;
      try { return await network; } catch (_) {
        if (old) return old;
        if (e.request.mode === 'navigate') {
          const fallback = await caches.open(CACHE).then(cache => cache.match('/offline.html')).catch(() => null);
          if (fallback) return fallback;
        }
        return Response.error();
      }
    })());
    return;
  }

  // Network-first for everything else
  e.respondWith(
    fetch(e.request).then(function(resp){
      if(resp&&resp.status===200){
        var clone=resp.clone();
        caches.open(CACHE).then(function(c){c.put(e.request,clone);}).catch(function(){});
      }
      return resp;
    }).catch(function(){return caches.match(e.request);})
  );
});
