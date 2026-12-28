/* The web version, served over http as on the site: the CSP blocks nothing, nothing is fetched from outside the site,
   the fonts load, a lesson plays, and the service worker opens the game from the saved copy when the server answers 404, is offline or never
   answers. An update (a new sw.js, or changed files with the same sw.js) is saved whole beside the copy in use: one visit never mixes files of
   two versions, the next opening is the new one (at once when only the list of children is on the screen), and the recordings that did not change
   are kept, from the version before too (robi-web-v11). With two windows open the newer files wait whole for one to close. When a file cannot run or did not arrive, or core.js is older than the lessons, a plain message
   shows (check.js); the whole older game goes on playing.
   The recorded Hebrew packs are saved on first use; the maths map loads its grade's packs, and with recorded numbers (he.js parts) the
   number clips d1 (d2 from grade 3) and the lower grades' maths, all saved for offline.
   Usage: node web.js [folder]   (default ../robi) */
const path = require('path'), http = require('http'), fs = require('fs');
const { chromium } = require('playwright'); fs.mkdirSync(path.join(__dirname, 'out'), { recursive:true });
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'robi'));
// the offline copies' name comes from sw.js too (robi-web-v9; robi-play-v9 in the store web version), so a new name needs no change here
const SW = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), [CORE, OPTIONAL, CACHE, VOICES, NEXT] = new Function('self', SW + ';return [CORE, OPTIONAL, CACHE, VOICES, NEXT]')({ addEventListener(){} });
// the recorded Hebrew index (voice/he.js) may not be made yet: the game then uses the device voice, and the service worker installs without it
const ABSENT = OPTIONAL.filter(f => !fs.existsSync(path.join(ROOT, f)));

const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.mp3':'audio/mpeg', '.png':'image/png', '.webmanifest':'application/manifest+json', '.woff2':'font/woff2', '.txt':'text/plain' };
const broken = new Set();   // paths the server answers with 404
const extra = new Map();    // paths the server answers with this text instead (a stand-in voice/he.js, Hebrew sound files)
let pretty = false;         // like hosts with "pretty URLs": /index.html is sent to /
let slowSw = 0;             // ms the answer for sw.js waits (the offline copy takes over the page late, as on a real network)
let stuck = false;          // the connection hangs: no request is ever answered
let hits = [];              // every path asked for
const server = http.createServer((req, res) => slowSw && req.url.startsWith('/sw.js') ? setTimeout(() => answer(req, res), slowSw) : answer(req, res));
function answer(req, res){
  const raw = decodeURIComponent(req.url.split('?')[0]); hits.push(raw); if(stuck) return;
  if(pretty && raw.endsWith('/index.html')) { res.writeHead(301, { Location: raw.slice(0, -10) }); return res.end(); }
  const u = raw.replace(/^\/$/, '/index.html'), f = path.join(ROOT, u);
  if(extra.has(u) && !broken.has(u)) { res.writeHead(200, { 'Content-Type': TYPES[path.extname(u)] || 'application/octet-stream' }); return res.end(extra.get(u)); }
  if(!broken.has(u) && f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isDirectory() && !u.endsWith('/')) { res.writeHead(301, { Location: u + '/' }); return res.end(); }   // a folder without its slash
  if(broken.has(u) || !f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}
/* updates, as the family's devices meet them. Each version of the site here says its number in core.js and in app.css (window.__ver, --ver) */
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), LIVE = ['index.html', 'core.js', 'app.css', 'sw.js'];
function site(v, sw){ const core = read('core.js') + `\nwindow.__ver = '${v}';\n`, css = read('app.css') + `\n:root{--ver:${v}}\n`;
  extra.set('/core.js', core); extra.set('/app.css', css); extra.set('/sw.js', sw || SW); }
async function updates(browser, base, { fail, names, until, VF }){
  const mk = async () => { const ctx = await browser.newContext({ viewport:{ width:405, height:760 }, hasTouch:true }), p = await ctx.newPage(); p.on('pageerror', e => { if(!/decode audio/.test(e.message)) fail('updates: pageerror: ' + e.message); }); return p; };      // (the recordings here are only words)
  const ver = p => p.evaluate(() => [window.__ver, getComputedStyle(document.documentElement).getPropertyValue('--ver').trim()].join('/')).catch(() => '');
  const ready = p => p.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise(r => setTimeout(() => r(false), 8000))]));
  const open = async p => { await p.reload({ waitUntil:'load' }); await p.waitForSelector('#app *'); };
  const newer = p => p.evaluate(() => sessionStorage.removeItem('robi-newer'));
  const kid = p => p.evaluate(() => { STORE.profiles = [newProfile({ name:'נועה', gender:'f', grade:2, tips:{ tour:true, gift:true, v143:true } })]; save(); enterProfile(STORE.profiles[0]); });

  // 1. changed files, the same sw.js: in the middle of a lesson nothing changes; the next opening is all of the new version
  let p = await mk(); site(1); await p.goto(base); if(!await ready(p)) return fail('updates: the service worker did not install');
  await open(p); if(await ver(p) !== '1/1') fail('updates: the first version is ' + await ver(p));
  await kid(p); await p.evaluate(() => { runMath(mathPath(2)[0]); }); const was = await p.evaluate(() => performance.timeOrigin);
  site(2); await p.evaluate(() => navigator.serviceWorker.controller.postMessage('ready'));
  if(!await until(async () => (await p.evaluate(n => caches.has(n), NEXT)) && (await names(p, NEXT)).some(f => f.includes('whole-set')))) fail('updates: the changed files were not saved beside the ones in use');
  await new Promise(r => setTimeout(r, 300));
  if(await p.evaluate(() => performance.timeOrigin) !== was || !await p.evaluate(() => !!L)) fail('updates: a newer version opened in the middle of a lesson');
  // half of the site's files are of a third version by the time of the next opening: what opens is the whole second one
  extra.set('/core.js', read('core.js') + `\nwindow.__ver = '3';\n`); await open(p); if(await ver(p) !== '2/2') fail('updates: the next opening is not the whole new version but ' + await ver(p));
  // with the list of children on the screen a newer version opens by itself, once
  site(4); await open(p);
  if(!await until(async () => { if(await ver(p) === '4/4') return true; await newer(p); await p.evaluate(() => openNewer()); return false; })) fail('updates: the newer version did not open by itself on the list of children: ' + await ver(p));
  await p.evaluate(() => sessionStorage.setItem('robi-newer', Date.now()));
  site(5); await open(p); await until(async () => (await names(p, NEXT)).some(f => f.includes('whole-set'))); await new Promise(r => setTimeout(r, 500));
  if(await ver(p) !== '4/4') fail('updates: the page opened itself twice within ten minutes');
  // a file of the newer version is missing on the site: nothing is taken from it
  await open(p); site(6); broken.add('/tour.js'); await open(p); await new Promise(r => setTimeout(r, 1200)); await open(p);
  if(await ver(p) !== '5/5') fail('updates: a half uploaded version was taken: ' + await ver(p)); broken.clear();
  await p.context().close();

  // 2. a new sw.js (another cache name): the recordings stay, the old files go
  p = await mk(); site(1); await p.goto(base); await ready(p); await open(p);
  await p.evaluate(async ([V, a, b]) => { const c = await caches.open(V); await c.put(a, new Response('english')); await c.put(b, new Response('hebrew')); }, [VOICES, VF('n'), VF('t')]);
  await kid(p); const V13 = CACHE.replace(/\d+$/, n => +n + 1);
  site(2, SW.replaceAll(CACHE, V13)); await p.evaluate(() => navigator.serviceWorker.controller.postMessage('ready'));
  if(!await until(async () => (await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.active && !r.waiting && !r.installing))) && await p.evaluate(n => caches.has(n), V13))) fail('updates: the new sw.js did not take over');
  if(await ver(p) !== '1/1') fail('updates: a new sw.js opened the page again under a child');
  await p.evaluate(() => splash());      // the list of children: the new version opens now
  if(!await until(async () => await ver(p) === '2/2')) fail('updates: after a new sw.js: ' + await ver(p));
  if(!await until(async () => !(await p.evaluate(n => caches.has(n), CACHE)))) fail('updates: the old files were not deleted');
  hits = []; const sound = await p.evaluate(async ([a, b]) => [await (await fetch(a.slice(1))).text(), await (await fetch(b.slice(1))).text()].join(), [VF('n'), VF('t')]);
  if(sound !== 'english,hebrew' || hits.some(f => f.endsWith('.mp3'))) fail('updates: a new sw.js lost recordings that did not change');
  await p.context().close();

  // two windows of the game are open: the new version waits for one to close, its files stay whole meanwhile, and are saved again when they went
  // (the versions up to v12 deleted them): the next opening, with no connection, is the new version
  p = await mk(); site(1); await p.goto(base); await ready(p); await open(p); const q = await p.context().newPage(); await q.goto(base); await q.waitForSelector('#app *');
  site(2, SW.replaceAll(CACHE, V13)); await open(p); const waits = () => p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => !!r.waiting));
  if(!await until(waits)) fail('updates: with two windows the new version did not wait');
  for(const w of [p, q]) await open(w); await new Promise(r => setTimeout(r, 800));
  if(!await waits() || (await names(p, V13)).length < CORE.length - ABSENT.length) fail('updates: the version in use deleted the files of the one that waits: ' + (await names(p, V13)).length);
  await p.evaluate(n => caches.delete(n), V13); await q.close(); await p.evaluate(() => sessionStorage.setItem('robi-newer', Date.now())); await open(p);
  if(!await until(async () => (await names(p, V13 + '-next')).some(f => f.includes('whole-set')))) fail('updates: a version whose files were deleted did not save them again');
  stuck = true; const off = await open(p).then(() => ver(p), () => 'the game did not open'); stuck = false; if(off !== '2/2') fail('updates: after two windows, with no connection: ' + off);
  await p.context().close();

  // 3. from the version before (robi-web-v11, everything in one store, network first): its recordings move over, and only then does it go
  p = await mk(); site(1, `const CACHE = '${CACHE.replace(/\d+$/, '11')}';
    self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'index.html', 'core.js', 'app.css']))); });
    self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
    self.addEventListener('fetch', e => { if(e.request.method === 'GET') e.respondWith(/mp3$/.test(e.request.url) ? caches.match(e.request).then(m => m || fetch(e.request)) : fetch(e.request).then(r => { if(r.ok){ const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; }, () => caches.match(e.request))); });`);
  await p.goto(base); await ready(p); await open(p);
  await p.evaluate(async ([a, b]) => { const c = await caches.open((await caches.keys()).find(k => k.endsWith('v11'))); await c.put(a, new Response('english')); await c.put(b, new Response('hebrew')); await c.put('/voice/hc-00000000.mp3', new Response('old')); }, [VF('n'), VF('t')]);
  site(2); await open(p);
  if(!await until(async () => !(await p.evaluate(() => caches.keys())).some(k => k.endsWith('v11')))){ await open(p); await until(async () => !(await p.evaluate(() => caches.keys())).some(k => k.endsWith('v11'))); }
  const left = (await p.evaluate(() => caches.keys())).join(), v = await names(p, VOICES);
  if(left.includes('v11')) fail('updates: the store of the version before stayed: ' + left);
  if(![VF('n'), VF('t')].every(f => v.includes(f)) || v.includes('/voice/hc-00000000.mp3')) fail('updates: the recordings of the version before: ' + v.join(', '));
  if(await p.evaluate(f => fetch(f.slice(1)).then(r => r.text()), VF('t')) !== 'hebrew' || await ver(p) !== '2/2') fail('updates: from the version before: ' + await ver(p));
  await p.context().close(); extra.clear();
}
server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}/`;
  const fail = m => { console.error('FAIL', m); process.exitCode = 1; };
  const missing = CORE.filter(f => f !== './' && !ABSENT.includes(f) && !fs.existsSync(path.join(ROOT, f)));
  if(missing.length) fail('sw.js CORE lists files that do not exist (the service worker would never install): ' + missing.join(', '));
  // every script, stylesheet and font the page loads is in the offline list (a new file, as english-levels.js was, must be added to CORE)
  const loads = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)].map(m => m[1])
    .concat([...fs.readFileSync(path.join(ROOT, 'fonts.css'), 'utf8').matchAll(/url\(([^)]+)\)/g)].map(m => m[1].replace(/['"]/g, '')));
  const unlisted = loads.filter(f => !CORE.includes(f));
  if(unlisted.length) fail('the page loads files that sw.js CORE does not save for offline use: ' + unlisted.join(', '));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport:{ width:405, height:760 }, hasTouch:true });
  const csp = []; await ctx.exposeFunction('__csp', s => csp.push(s));
  await ctx.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', e => window.__csp(`${e.violatedDirective} ${e.blockedURI}`));
    window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
    const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => []; ss.speak = u => setTimeout(() => u.onend && u.onend(), 10); ss.cancel = () => {}; }
  });
  const page = await ctx.newPage(), errors = [], outside = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if((m.type() === 'error' || /Content.Security.Policy/i.test(m.text())) && !/no-such-file/.test(m.location().url) && !ABSENT.some(f => m.location().url.endsWith('/' + f))) errors.push('console: ' + m.text()); });
  ctx.on('request', r => { if(!r.url().startsWith(base) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
  try {
    await page.goto(base); await page.waitForTimeout(400);
    if(!await page.$('meta[http-equiv="Content-Security-Policy"]')) fail('index.html has no CSP');
    // a new child (the name keeps its geresh), then the first English lesson to the end
    await page.click('.plist .btn'); await page.waitForSelector('#pf');
    await page.fill('#pname', "ג'וני"); await page.click('#pg [data-v="m"]'); await page.click('#pgr [data-v="2"]'); await page.click('#pf button[type=submit]'); await page.waitForSelector('.hub');
    if(!(await page.textContent('.hub')).includes("ג'וני")) fail('the name lost its geresh');
    // Robi's tour opens for a new child (under the CSP too): one step, then skip it
    if(!await page.$('.tour')) fail("Robi's tour did not open for a new child");
    else { await page.click('.tour-next'); await page.click('.tour-skip'); }
    // "חנות ואוספים" (under the CSP too): its six tiles, the slime lab with the shop's tab row, a move to the cards, Back to the hub, then home
    await page.click('#h-shop'); await page.waitForSelector('.shophub');
    const tiles = await page.$$eval('.shophub .item', bs => bs.map(b => b.dataset.t).join());
    if(tiles !== 'cards,slime,pet,power,ship,robi') fail('the shop hub tiles: ' + tiles);
    await page.click('.shophub .item[data-t="slime"]'); await page.waitForSelector('.shoptabs [data-t="slime"].on'); await page.waitForSelector('.sl-cv');
    await page.click('.shoptabs [data-t="cards"]'); await page.waitForSelector('.shoptabs [data-t="cards"].on');
    await page.click('#back'); await page.waitForSelector('.shophub'); await page.click('#back'); await page.waitForSelector('.hub');
    await page.click('#go-en'); await page.waitForSelector('#map'); await page.click('.wnode.cur');
    for(let step = 0; step < 60 && !await page.$('.celebrate'); step++){
      await page.waitForTimeout(250);
      const t = await page.evaluate(() => L && L.items[L.i] && L.items[L.i].t);
      if(t==='intro'||t==='abcintro'||t==='robot'){ await page.click('.stage .btn-go'); await page.waitForTimeout(t==='robot'?800:120); continue; }
      if(t==='memory'){ const ids = await page.$$eval('.mcard', bs => bs.map(b => b.dataset.id)), seen = {}; ids.forEach((id,i)=>(seen[id]=seen[id]||[]).push(i));
        for(const k in seen){ await page.locator('.mcard').nth(seen[k][0]).click(); await page.locator('.mcard').nth(seen[k][1]).click(); await page.waitForTimeout(600); } await page.waitForTimeout(1400); continue; }
      if(t==='bubbles'||t==='kick'){ await page.evaluate(sel => { const w = L.items[L.i].w; [...document.querySelectorAll(sel)].find(b => b._o === w).click(); }, t==='kick' ? '.target' : '.bub'); await page.waitForTimeout(2200); continue; }
      if(t==='yesno'){ await page.click('.yn .yes'); await page.waitForTimeout(900); if(await page.$('.yn .yes.dim')) await page.click('.yn .no'); await page.waitForTimeout(1500); continue; }
      await page.evaluate(() => { const it = L.items[L.i], b = [...document.querySelectorAll('.choice')].find(b => b._o === (it.w || it.L)); if(b) b.click(); });
      await page.waitForTimeout(1300);
    }
    if(!await page.$('.celebrate')) fail('the lesson did not reach the end');
    const fonts = await page.evaluate(async () => { await document.fonts.ready; return [...new Set([...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g, '')))]; });
    for(const f of ['Fredoka', 'Varela Round']) if(!fonts.includes(f)) fail(`font ${f} did not load (loaded: ${fonts.join(', ') || 'none'})`);

    // service worker: everything saved, and a 404 or no network never replaces the saved copy
    const sw = await page.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise(r => setTimeout(() => r(false), 8000))]));
    if(!sw) throw new Error('the service worker did not install');
    await page.reload(); await page.waitForSelector('#app *');
    const saved = await page.evaluate(async C => (await (await caches.open(C)).keys()).map(r => new URL(r.url).pathname), CACHE);
    const notSaved = CORE.filter(f => !ABSENT.includes(f)).map(f => '/' + f.replace(/^\.\//, '')).filter(f => !saved.includes(f));
    if(notSaved.length) fail('not saved for offline: ' + notSaved.join(', '));
    broken.add('/app.css');
    const css = await page.evaluate(() => fetch('app.css').then(r => r.status));
    if(css !== 200) fail(`a 404 replaced the saved app.css (got ${css})`);
    broken.add('/index.html'); await page.goto(base + 'index.html'); await page.waitForTimeout(400);
    if(!await page.$('#app .plist')) fail('a 404 for the page did not fall back to the saved game');
    broken.clear();
    // a redirect is followed, not answered with the game at the old address
    const p2 = await ctx.newPage(); await p2.goto(base + 'icons');   // its own tab: the folder itself is a 404
    if(!p2.url().endsWith('/icons/')) fail(`a redirect was not followed (at ${p2.url()})`); await p2.close();
    // the recordings have a store of their own: saved on first use, then they come from the saved copy, and as the game opens the ones that the
    // saved lists no longer name are deleted (each list speaks for its own language)
    const HE_JS = '/voice/he.js', VF = (ls => id => '/voice/' + (id === 'n' || id === 's' ? ls[0] : ls[1]).match(new RegExp(`"${id}"\\s*:\\s*"([^"]+)"`))[1])(['voice/index.js', 'voice/he.js'].map(f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : ''));
    const names = (p, C) => p.evaluate(async C => (await (await caches.open(C)).keys()).map(r => new URL(r.url).pathname), C);
    const until = async (f, ms) => { const t0 = Date.now(); while(Date.now() - t0 < (ms || 8000)){ if(await f().catch(() => false)) return true; await new Promise(r => setTimeout(r, 100)); } return false; };
    extra.set('/voice/hc-22222222.mp3', 'new hebrew');
    const first = await page.evaluate(async V => { const t = await (await fetch('voice/hc-22222222.mp3')).text(); await new Promise(r => setTimeout(r, 300));
      const c = await caches.open(V); for(const f of ['n-00000000', 's-00000000', 'ht-00000000']) await c.put('/voice/' + f + '.mp3', new Response('old')); return t; }, VOICES);
    extra.clear();
    const again = await page.evaluate(() => fetch('voice/hc-22222222.mp3').then(r => r.status === 200 ? r.text() : 'status ' + r.status));
    if(first !== 'new hebrew' || again !== 'new hebrew') fail(`a Hebrew sound file was not saved and reused (${first} / ${again})`);
    await page.evaluate(async ([V, f]) => (await caches.open(V)).put(f, new Response('english')), [VOICES, VF('n')]);
    await page.reload(); await page.waitForSelector('#app *');
    if(!await until(async () => !(await names(page, VOICES)).some(f => /00000000|22222222/.test(f)))) fail('recordings no list names were kept: ' + (await names(page, VOICES)).join(', '));
    if(!(await names(page, VOICES)).includes(VF('n'))) fail('the recording in use was deleted');
    if((await names(page, CACHE)).some(f => f.endsWith('.mp3'))) fail('a recording was saved among the game files');
    const nope = await page.evaluate(() => fetch('no-such-file.js').then(r => r.status));
    if(nope !== 404) fail(`a file that was never saved should stay 404 (got ${nope})`);
    await ctx.setOffline(true); await page.reload(); await page.waitForTimeout(400);
    if(!await page.$('#app .plist')) fail('the game did not open offline');
    const lost = await page.evaluate(() => fetch('no-such-file.js').then(r => r.headers.get('content-type'), () => 'network error'));
    if(lost !== 'network error') fail(`offline, a file that was never saved should fail, not come back as ${lost}`);
    await ctx.setOffline(false);
    // a connection that hangs (nothing is ever answered): the game opens at once from the saved copy, and a page that is not one of the saved
    // files gives way to the game after a short wait
    stuck = true; let t0 = Date.now();
    await page.goto(base, { waitUntil:'commit' }); await page.waitForSelector('#app .plist', { timeout:6000 }).catch(() => fail('a stuck connection: the game did not open'));
    if(Date.now() - t0 > 2500) fail(`a stuck connection held the game up for ${Date.now() - t0} ms`);
    t0 = Date.now(); await page.goto(base + 'somewhere', { waitUntil:'commit' }); await page.waitForSelector('#app .plist', { timeout:8000 }).catch(() => fail('a stuck connection: an unknown page did not give way to the game'));
    stuck = false;
    // a host with "pretty URLs" (index.html is sent to ./): a missing page still shows the saved game, and so does an offline page
    pretty = true;
    const ctx2 = await browser.newContext({ viewport:{ width:405, height:760 } }), p3 = await ctx2.newPage();
    await p3.goto(base);
    if(!await p3.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise(r => setTimeout(() => r(false), 8000))]))) throw new Error('pretty URLs: the service worker did not install');
    await p3.reload(); await p3.waitForTimeout(300);
    for(const [where, go] of [['a missing page', () => p3.goto(base + 'missing-page')], ['offline', async () => { await ctx2.setOffline(true); await p3.goto(base + 'start'); }]]){
      let err = ''; await go().catch(e => { err = e.message.split('\n')[0]; }); await p3.waitForTimeout(400);
      if(err || !await p3.$('#app .plist')) fail(`pretty URLs, ${where}: the saved game did not show (${err || p3.url()})`); }
    await ctx2.close(); pretty = false;
    // a first visit where the offline copy takes over the page only after the voice files were asked for: they are saved all the same
    slowSw = 2500;
    const ctx3 = await browser.newContext({ viewport:{ width:405, height:760 } }), p4 = await ctx3.newPage();
    await p4.goto(base);
    const fv = await p4.evaluate(async C => { const t0 = Date.now(), want = () => Object.keys(VOICE.ready).map(id => '/voice/' + voiceFile(id));
      let w = [], have = [];
      while(Date.now() - t0 < 15000){ await new Promise(r => setTimeout(r, 300));
        w = want(); have = (await caches.keys()).includes(C) ? (await (await caches.open(C)).keys()).map(r => new URL(r.url).pathname) : [];
        if(navigator.serviceWorker.controller && w.length && w.every(f => have.includes(f))) break; }
      return { controlled:!!navigator.serviceWorker.controller, want:w, missing:w.filter(f => !have.includes(f)) }; }, VOICES);
    if(!fv.controlled) fail('first visit with a slow service worker: the page was never taken over');
    else if(!fv.want.length) fail('first visit: no voice file was loaded');
    else if(fv.missing.length) fail('first visit: voice files loaded before the service worker took over were not saved for offline: ' + fv.missing.join(', '));
    await ctx3.close(); slowSw = 0;
    // the number clips of the stitched maths lines (voice/he.js with parts and d1, d2): opening the maths map loads them with its grade's
    // packs and the lower grades' (d2 from grade 3 only), and they are saved for offline; a new voice/he.js deletes an old hd1- file
    const HD = { t:'ht-31313131.mp3', c:'hc-32323232.mp3', m1:'hm1-33333333.mp3', m2:'hm2-34343434.mp3', m3:'hm3-35353535.mp3', d1:'hd1-36363636.mp3', d2:'hd2-37373737.mp3' };
    extra.set(HE_JS, `window.VOICE_HE = ${JSON.stringify({ v:'test', files:HD, lines:{}, parts:{ 'n|f:5|M':['d1', 0, 96] }, join:{ word:30 } })};\n`);
    Object.entries(HD).forEach(([id, f]) => extra.set('/voice/' + f, 'pack ' + id));
    const ctx5 = await browser.newContext({ viewport:{ width:405, height:760 }, hasTouch:true }), p5 = await ctx5.newPage(), asked = [];
    await ctx5.addInitScript(() => { const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => []; ss.speak = u => setTimeout(() => u.onend && u.onend(), 10); ss.cancel = () => {}; } });
    p5.on('request', r => { const m = new URL(r.url()).pathname.match(/^\/voice\/(h[a-z0-9]+-[0-9a-f]+\.mp3)$/); if(m) asked.push(m[1]); });
    await p5.goto(base);
    if(!await p5.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise(r => setTimeout(() => r(false), 8000))]))) throw new Error('number packs: the service worker did not install');
    await p5.reload(); await p5.waitForSelector('#app *');
    await p5.click('.plist .btn'); await p5.waitForSelector('#pf'); await p5.fill('#pname', 'נועה'); await p5.click('#pg [data-v="f"]'); await p5.click('#pgr [data-v="2"]'); await p5.click('#pf button[type=submit]'); await p5.waitForSelector('.hub');
    await p5.evaluate(() => { if(typeof tourClose === 'function' && document.querySelector('.tour')) tourClose(); });
    const cached = want => p5.evaluate(async ([C, want]) => { const t0 = Date.now(); let have = [];
      while(Date.now() - t0 < 8000){ have = (await (await caches.open(C)).keys()).map(r => new URL(r.url).pathname.split('/').pop()); if(want.every(f => have.includes(f))) break; await new Promise(r => setTimeout(r, 200)); }
      return want.filter(f => !have.includes(f)); }, [VOICES, want]);
    if(asked.includes(HD.d1) || asked.includes(HD.m1)) fail('number packs: d1 or m1 was loaded before any maths: ' + asked.join(', '));
    await p5.evaluate(() => mathMap(1));
    let miss = await cached([HD.m1, HD.d1, HD.c]);
    if(miss.length) fail('number packs: the grade-1 maths map did not load and save ' + miss.join(', '));
    if(asked.includes(HD.d2) || asked.includes(HD.m2)) fail('number packs: the grade-1 maths map loaded a pack of grades 3-6: ' + asked.join(', '));
    await p5.evaluate(() => mathMap(3));
    miss = await cached([HD.d2, HD.m2, HD.m3]);
    if(miss.length) fail('number packs: the grade-3 maths map did not load and save ' + miss.join(', '));
    await p5.evaluate(async V => (await caches.open(V)).put('/voice/hd1-00000000.mp3', new Response('old')), VOICES);
    await p5.reload(); await p5.waitForSelector('#app *');
    if(!await until(async () => !(await names(p5, VOICES)).includes('/voice/hd1-00000000.mp3'))) fail('number packs: an old d1 file was kept');
    if(!(await names(p5, VOICES)).includes('/voice/' + HD.d1)) fail('number packs: the d1 file in use was deleted');
    await ctx5.close(); extra.clear();
    // a browser that is too old for one of the files (it refuses the whole file), or a file that did not arrive: a plain message, never an empty
    // screen; with only the voice lists missing the game opens
    for(const [what, set, want] of [['an old browser', () => extra.set('/math.js', 'const x = a ?!? b;'), 'צריך לעדכן את המכשיר'], ['a missing file', () => broken.add('/slime.js'), 'המשחק לא נטען עד הסוף'],
      ['a page in place of a file', () => extra.set('/tour.js', '<!DOCTYPE html><html></html>'), 'המשחק לא נטען עד הסוף'], ['no voice lists', () => { broken.add('/voice/he.js'); broken.add('/voice/index.js'); }, '']]){
      set(); const c = await browser.newContext({ viewport:{ width:393, height:851 }, serviceWorkers:'block' }), q = await c.newPage(); await q.goto(base); await q.waitForTimeout(what === 'an old browser' ? 1300 : 200);
      const m = await q.evaluate(() => [(document.querySelector('#cantrun h1') || {}).textContent || '', !!document.querySelector('.plist .btn'), document.querySelectorAll('#again').length].join('|'));
      if(m !== (want ? `${want}|false|1` : '|true|0')) fail(`${what}: ${m}`);
      if(want) await q.screenshot({ path:path.join(__dirname, 'out', `cantrun-${want.length}.png`) });
      await c.close(); extra.clear(); broken.clear(); }
    // the first opening after robi-web-v11, whose sw.js gives its old copy of any file that does not come from the site. An old file here is today's
    // without the functions that came later. An old core.js with one new lesson file: the message, and the button brings the whole new version; the
    // whole older game with only keep.js (which it does not know) missing: it plays; an old browser that refuses core.js is still told so
    const LATER = { core:'joinKid', english:'mixIn', 'english-levels':'sceneOpt', math:'solStart' }, past = (...fs_) => fs_.forEach(f => extra.set(`/${f}.js`, read(`${f}.js`).replace(new RegExp(`\\b${LATER[f]}\\b`, 'g'), LATER[f] + 'Later'))), ALL = Object.keys(LATER);
    for(const [f, n] of Object.entries(LATER)) if(!new RegExp(`^function ${n}\\(`, 'm').test(read(f + '.js'))) fail(`check.js knows the new ${f}.js by ${n}, which is not there any more`);
    const NOT = 'המשחק לא נטען עד הסוף';
    for(const [what, set, want] of [['an old core.js alone', () => past('core'), NOT], ...ALL.slice(1).map(k => [`only ${k}.js is new`, () => past(...ALL.filter(f => f !== k)), NOT]), ['an old lesson file under the new core.js (it opens the new version by itself)', () => past('english'), ''],
      ['the whole older game, no keep.js', () => { past(...ALL); broken.add('/keep.js'); }, ''], ['the older game, another file missing too', () => { past(...ALL); broken.add('/keep.js'); broken.add('/tour.js'); }, NOT],
      ['the older game, a page in place of a file', () => { past(...ALL); broken.add('/keep.js'); extra.set('/tour.js', '<!DOCTYPE html><html></html>'); }, NOT], ['the new game, no keep.js', () => broken.add('/keep.js'), NOT],
      ['an old browser that refuses core.js', () => extra.set('/core.js', 'const x = a ?!? b;'), 'צריך לעדכן את המכשיר']]){
      set(); const c = await browser.newContext({ viewport:{ width:393, height:851 }, serviceWorkers:'block' }), q = await c.newPage(); await q.goto(base); await q.waitForTimeout(200);
      const see = () => q.evaluate(() => [(document.querySelector('#cantrun h1') || {}).textContent || '', !!document.querySelector('.plist .btn')].join('|')), m = await see();
      if(m !== (want ? want + '|false' : '|true')) fail(`${what}: ${m}`);
      extra.clear(); broken.clear(); if(want === NOT){ await q.click('#again'); await q.waitForSelector('.plist .btn', { timeout:5000 }).catch(() => {}); if(await see() !== '|true') fail(`${what}, "try again": ${await see()}`); }
      await c.close(); }
    await updates(browser, base, { fail, names, until, VF });
  } catch(e) { fail(e.message.split('\n')[0]); }
  if(csp.length) fail('CSP violations: ' + csp.join(', '));
  if(outside.length) fail('requests outside the site: ' + [...new Set(outside)].join(', '));
  if(errors.length) fail(errors.join('\n'));
  await browser.close(); server.close();
  if(!process.exitCode) console.log('web ok');
});
