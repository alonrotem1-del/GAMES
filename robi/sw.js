/* Offline support for the web version (for example an iPad with "Add to Home Screen").
   The game opens from a whole set of its files saved on the device, never from the network: a weak or stuck connection cannot leave an empty
   screen, and one visit never mixes files of two versions. After the page has loaded it says so ('ready'), and only then is the site asked for
   something newer. A newer set is downloaded whole, next to the one in use, and opens the next time (or at once, while the list of children
   shows: openNewer in core.js). There are two ways to a newer set: a new version of this file (its CACHE), and changed files with the same sw.js (NEXT).
   The recordings are kept apart (VOICES), from version to version: their names change with their content */
const CACHE = 'robi-web-v13', VOICES = 'robi-web-voice', NEXT = CACHE + '-next';
const DONE = 'whole-set';      // written last into NEXT: without it the set was cut in the middle
const FONTS = [500, 600, 700].flatMap(w => [`fredoka-hebrew-${w}`, `fredoka-latin-${w}`]).concat('varela-round-hebrew-400', 'varela-round-latin-400')
  .map(f => `fonts/${f}-normal.woff2`).concat('fonts/OFL-Fredoka.txt', 'fonts/OFL-VarelaRound.txt');
const CORE = ['./', 'index.html', 'fonts.css', 'app.css', 'creatures.css', 'slime.css', 'parents.css', 'tour.css', 'scenes.css', 'scenes-maths.css', 'check.js', 'core.js', 'rewards.js', 'creatures.js',
  'english.js', 'english-levels.js', 'math.js', 'scenes.js', 'scenes-maths.js', 'looks-a.js', 'looks-b.js', 'looks-maths.js',
  'art-animals.js', 'art-home.js', 'art-people.js', 'art-doing.js', 'art-things.js', 'art-signs.js',
  'slime.js', 'tour.js', 'keep.js', 'parents.js', 'privacy.html', 'licenses.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png', 'voice/index.js', 'voice/he.js'].concat(FONTS);
/* the recorded Hebrew index is saved when there is one: without it the game uses the device's Hebrew voice, so it never stops the install */
const OPTIONAL = ['voice/he.js'];
const NET_WAIT = 2500;         // ms a page waits for the network before the saved game opens instead
const VOICE_FILE = /\/voice\/((?:[ns]|h[a-z0-9]+)-[0-9a-f]+\.mp3)$/;      // English n-, s-; Hebrew ht-, hc-, hm1-..., the number clips hd1-, hd2-
const asked = f => new Request(f, {cache:'no-cache'});      // never an old copy from the browser's own cache: it would mix versions inside a new set
const windows = () => self.clients.matchAll({type:'window', includeUncontrolled:true}).then(ws => ws.filter(w => w.url.startsWith(self.registration.scope)));
/* one file of the set, or an error (null for an optional one the site does not have). Something else in its place, like a login page, is an error */
async function get(f){
  const r = await fetch(asked(f));
  if(r.ok && new URL(r.url).origin === location.origin && (!/\.js$/.test(f) || /script/.test(r.headers.get('content-type') || ''))) return [f, r];
  if(OPTIONAL.includes(f)) return null;
  throw new Error('no ' + f);
}
/* a whole set into a store: with whole, the mark that it is all there comes last */
async function keep(name, set, whole){
  const c = await caches.open(name); if(whole) await c.delete(DONE);
  for(const x of set) if(x) await c.put(x[0], x[1]);
  if(whole) await c.put(DONE, new Response(''));
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const set = await Promise.all(CORE.map(f => OPTIONAL.includes(f) ? get(f).catch(() => null) : get(f)));
  // a changed sw.js with the same CACHE name does not write over the set in use
  const beside = !!self.registration.active && await caches.has(CACHE);
  await keep(beside ? NEXT : CACHE, set, beside);
})()));
/* with two windows of the game open, the version before (to robi-web-v12) deletes this version's files while it waits for them to close: they are saved again,
   for the next opening (NEXT) */
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); caches.has(CACHE).then(has => has || fresh()).catch(() => {}); });
/* messages of the page (core.js). 'switch': it has all its files, so a new version waiting may take over (its next opening is then the new one).
   Another window may still be loading: then the new version waits until they are closed. 'ready': after every opening */
self.addEventListener('message', e => {
  if(e.data === 'switch') e.waitUntil(windows().then(ws => ws.length < 2 ? self.skipWaiting() : null));
  if(e.data === 'ready') e.waitUntil(tidy().then(fresh).catch(() => {}));
});
/* a saved copy that came through a redirect (hosts with "pretty URLs" send index.html to ./) is given as a plain answer:
   browsers refuse a redirected answer for a page */
const plain = m => m && m.redirected ? new Response(m.body, {status:m.status, statusText:m.statusText, headers:m.headers}) : m;
self.addEventListener('fetch', e => {
  const req = e.request; if(req.method !== 'GET') return;
  const url = new URL(req.url); if(url.origin !== location.origin) return;
  if(req.headers.has('range')) return;      // one sentence of a recording that is still downloading (core.js voiceBit): straight from the site, never saved as the file
  e.respondWith(VOICE_FILE.test(url.pathname) ? sound(e, req) : file(req));
});
/* a recording: from any copy on the device (an older version's store too, until tidy moves it), else from the site, and saved */
async function sound(e, req){
  const m = await caches.match(req); if(m) return m;
  const res = await fetch(req);
  if(res.ok){ const copy = res.clone(); e.waitUntil(caches.open(VOICES).then(c => c.put(req, copy)).catch(() => {})); }
  return res;
}
async function file(req){
  const page = req.mode === 'navigate';
  if(page) await swap().catch(() => {});
  const c = await caches.open(CACHE), m = await c.match(req, {ignoreSearch:true});
  if(m) return plain(m);
  const net = fetch(req).catch(() => null); if(!page) return (await net) || Response.error();
  // a page that is not one of the saved files: from the site (a redirect is followed by the browser). With no answer, a bad one or a slow one, the game
  const game = plain(await c.match('./') || await c.match('index.html')), res = await (game ? Promise.race([net, new Promise(r => setTimeout(r, NET_WAIT))]) : net);
  return res && (res.ok || res.type === 'opaqueredirect') ? res : game || res || Response.error();
}
/* a newer set that is whole takes the place of the saved one as the game opens, before any of its files is given: no page of ours is open then
   (or only the one that is being reloaded) */
async function swap(){
  if(!await caches.has(NEXT)) return;
  const n = await caches.open(NEXT); if(!await n.match(DONE) || (await windows()).length > 1) return;
  const c = await caches.open(CACHE);
  for(const f of CORE){ const m = await n.match(f); if(m) await c.put(f, m); }
  await caches.delete(NEXT);
}
/* changed files on the site with the same sw.js: the whole set is compared with the saved one, and when anything differs it is saved as NEXT.
   A missing file or a cut connection leaves everything as it was */
async function fresh(){
  await self.registration.update();
  if(self.registration.installing || self.registration.waiting) return;      // a new version brings its own set
  const c = await caches.open(CACHE); let differs = false;
  const set = await Promise.all(CORE.map(async f => {
    const x = await get(f); if(!x) return null;
    const a = new Uint8Array(await x[1].clone().arrayBuffer()), had = await c.match(f), b = had && new Uint8Array(await had.arrayBuffer());
    if(!b || a.length !== b.length || a.some((n, i) => n !== b[i])) differs = true;
    return x;
  }));
  if(!differs) return caches.delete(NEXT);
  await keep(NEXT, set, true);
  (await windows()).forEach(w => w.postMessage('new'));
}
/* as a page of this version opens: the recordings an older version saved move to VOICES one by one (never two copies at once), its other
   files go, and recordings that this version's lists no longer name are deleted. Each list speaks for its own files only: English n-/s-, Hebrew h-.
   Only this app's stores: the store web version (../play) lives on the same site with its own. A newer version's store stays: it may be waiting for
   another window to close */
const nr = k => +(k.match(/-v(\d+)/) || [])[1];
async function tidy(){
  const c = await caches.open(CACHE), v = await caches.open(VOICES);
  const names = async f => { const r = await c.match(f), m = r && (await r.text()).match(/["']?files["']?\s*:\s*\{([^}]*)\}/); return m && m[1].match(/[a-z0-9]+-[0-9a-f]+\.mp3/g) || []; };
  const en = await names('voice/index.js'), he = await names('voice/he.js');
  const sf = r => (new URL(r.url).pathname.match(VOICE_FILE) || [])[1], wanted = f => { const l = f[0] === 'h' ? he : en; return !l.length || l.includes(f); };
  for(const k of (await caches.keys()).filter(k => ![CACHE, VOICES, NEXT].includes(k) && k.startsWith('robi-web-') && !(nr(k) > nr(CACHE)))){
    const old = await caches.open(k);
    for(const r of await old.keys()){ const f = sf(r); if(f && wanted(f) && !await v.match(r)) await v.put(r, await old.match(r)).catch(() => {}); await old.delete(r); }
    await caches.delete(k);
  }
  for(const r of await v.keys()) if(!wanted(sf(r) || '')) await v.delete(r);
}
