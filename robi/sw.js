/* Offline support for the web version (for example an iPad with "Add to Home Screen").
   Always tries the network first, so updates arrive by themselves; with no internet it uses the saved copy. */
const CACHE = 'robi-web-v11';
const FONTS = [500, 600, 700].flatMap(w => [`fredoka-hebrew-${w}`, `fredoka-latin-${w}`]).concat('varela-round-hebrew-400', 'varela-round-latin-400')
  .map(f => `fonts/${f}-normal.woff2`).concat('fonts/OFL-Fredoka.txt', 'fonts/OFL-VarelaRound.txt');
const CORE = ['./', 'index.html', 'fonts.css', 'app.css', 'creatures.css', 'slime.css', 'parents.css', 'tour.css', 'scenes.css', 'core.js', 'rewards.js', 'creatures.js',
  'english.js', 'english-levels.js', 'math.js', 'scenes.js', 'slime.js', 'tour.js', 'parents.js', 'privacy.html', 'licenses.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png', 'voice/index.js', 'voice/he.js'].concat(FONTS);
/* the recorded Hebrew index is saved when there is one: without it the game uses the device's Hebrew voice, so it never stops the install */
const OPTIONAL = ['voice/he.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.filter(f => !OPTIONAL.includes(f)))
  .then(() => Promise.all(OPTIONAL.map(f => c.add(f).catch(() => {}))))).then(() => self.skipWaiting())); });
/* only this version's old copies are deleted: the store web version (../play) lives on the same site with its own copies */
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.startsWith('robi-web-')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const keep = (req, res) => { if(res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };
/* a saved copy that came through a redirect (hosts with "pretty URLs" send index.html to ./) is given as a plain answer:
   browsers refuse a redirected answer for a page */
const plain = m => m && m.redirected ? new Response(m.body, { status:m.status, statusText:m.statusText, headers:m.headers }) : m;
self.addEventListener('fetch', e => {
  const req = e.request; if(req.method !== 'GET') return;
  const url = new URL(req.url); if(url.origin !== location.origin) return;
  // a bad answer (404, 500) or no internet never replaces the saved copy: use the saved copy, or the game for a page
  const saved = res => caches.match(req, {ignoreSearch:true}).then(m => m || (req.mode === 'navigate' ? caches.match('./').then(m => m || caches.match('index.html')) : null))
    .then(m => plain(m) || res || Response.error());
  if(/\/voice\/([ns]|h[a-z0-9]+)-[0-9a-f]+\.mp3$/.test(url.pathname))   // recorded voice (English n-, s-; Hebrew ht-, hc-, hm1-..., the number clips hd1-, hd2-): the name changes with the content
    e.respondWith(caches.match(req).then(m => m || fetch(req).then(res => keep(req, res))));
  else
    e.respondWith(fetch(req).then(res => {
      const ix = url.pathname.match(/\/voice\/(index|he)\.js$/);
      if(res.ok && ix) e.waitUntil(prune(res.clone(), ix[1] === 'he'));
      return res.ok ? keep(req, res) : res.type === 'opaqueredirect' ? res : saved(res);   // a redirect is followed, not replaced by the game
    }, () => saved()));
});
/* a new voice pack (a new voice/index.js, or voice/he.js for Hebrew): the saved sound files it no longer names are deleted.
   Each index prunes only its own files: English n-/s-, Hebrew h...- */
const prune = (res, he) => res.text().then(t => {
  const m = t.match(/["']?files["']?\s*:\s*\{([^}]*)\}/), names = m && m[1].match(/[a-z0-9]+-[0-9a-f]+\.mp3/g) || [];
  if(!names.length) return;
  const mine = he ? /\/voice\/(h[a-z0-9]+-[0-9a-f]+\.mp3)$/ : /\/voice\/([ns]-[0-9a-f]+\.mp3)$/;
  return caches.open(CACHE).then(c => c.keys().then(ks => Promise.all(ks.filter(r => {
    const f = new URL(r.url).pathname.match(mine); return f && !names.includes(f[1]); }).map(r => c.delete(r)))));
}).catch(() => {});
