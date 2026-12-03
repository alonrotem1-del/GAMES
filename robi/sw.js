/* Offline support for the web version (for example an iPad with "Add to Home Screen").
   Always tries the network first, so updates arrive by themselves; with no internet it uses the saved copy. */
const CACHE = 'robi-web-v2';
const CORE = ['./', 'index.html', 'app.css', 'creatures.css', 'slime.css', 'parents.css', 'core.js', 'rewards.js', 'creatures.js',
  'english.js', 'math.js', 'slime.js', 'parents.js', 'privacy.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png', 'voice/index.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const keep = (req, res) => { if(res && (res.ok || res.type === 'opaque')){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request; if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(url.origin === location.origin && /\/voice\/[ns]-[0-9a-f]+\.mp3$/.test(url.pathname))   // recorded voice: the name changes with the content
    e.respondWith(caches.match(req).then(m => m || fetch(req).then(res => keep(req, res))));
  else if(url.origin === location.origin)
    e.respondWith(fetch(req).then(res => keep(req, res)).catch(() => caches.match(req, {ignoreSearch:true}).then(m => m || caches.match('index.html'))));
  else if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname))      // the two fonts: kept after the first visit
    e.respondWith(caches.match(req).then(m => m || fetch(req).then(res => keep(req, res))));
});
