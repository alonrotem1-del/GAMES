/* The web version, served over http as on the site: the CSP blocks nothing, nothing is fetched from outside the site,
   the fonts load, a lesson plays, and the service worker keeps the saved copy when the server answers 404 or is offline.
   The recorded Hebrew packs are saved on first use; the maths map loads its grade's packs, and with recorded numbers (he.js parts) the
   number clips d1 (d2 from grade 3) and the lower grades' maths, all saved for offline.
   Usage: node web.js [folder]   (default ../robi) */
const path = require('path'), http = require('http'), fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'robi'));
// the offline copies' name comes from sw.js too (robi-web-v9; robi-play-v9 in the store web version), so a new name needs no change here
const [CORE, OPTIONAL, CACHE] = new Function('self', fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8') + ';return [CORE, OPTIONAL, CACHE]')({ addEventListener(){} });
// the recorded Hebrew index (voice/he.js) may not be made yet: the game then uses the device voice, and the service worker installs without it
const ABSENT = OPTIONAL.filter(f => !fs.existsSync(path.join(ROOT, f)));

const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.mp3':'audio/mpeg', '.png':'image/png', '.webmanifest':'application/manifest+json', '.woff2':'font/woff2', '.txt':'text/plain' };
const broken = new Set();   // paths the server answers with 404
const extra = new Map();    // paths the server answers with this text instead (a stand-in voice/he.js, Hebrew sound files)
let pretty = false;         // like hosts with "pretty URLs": /index.html is sent to /
let slowSw = 0;             // ms the answer for sw.js waits (the offline copy takes over the page late, as on a real network)
const server = http.createServer((req, res) => slowSw && req.url.startsWith('/sw.js') ? setTimeout(() => answer(req, res), slowSw) : answer(req, res));
function answer(req, res){
  const raw = decodeURIComponent(req.url.split('?')[0]);
  if(pretty && raw.endsWith('/index.html')) { res.writeHead(301, { Location: raw.slice(0, -10) }); return res.end(); }
  const u = raw.replace(/^\/$/, '/index.html'), f = path.join(ROOT, u);
  if(extra.has(u) && !broken.has(u)) { res.writeHead(200, { 'Content-Type': TYPES[path.extname(u)] || 'application/octet-stream' }); return res.end(extra.get(u)); }
  if(!broken.has(u) && f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isDirectory() && !u.endsWith('/')) { res.writeHead(301, { Location: u + '/' }); return res.end(); }   // a folder without its slash
  if(broken.has(u) || !f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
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
    // a new voice pack: the saved sound files of the old one are deleted, the current ones stay
    const voice = await page.evaluate(async C => { const c = await caches.open(C);
      await c.put('/voice/n-00000000.mp3', new Response('old')); await c.put('/voice/s-00000000.mp3', new Response('old'));
      await fetch('voice/index.js', { cache:'no-store' }); await new Promise(r => setTimeout(r, 500));
      return (await c.keys()).map(r => new URL(r.url).pathname).filter(p => p.startsWith('/voice/')); }, CACHE);
    if(voice.some(p => p.includes('00000000'))) fail('old voice files were kept: ' + voice.join(', '));
    if(!voice.includes('/voice/index.js')) fail('voice/index.js was not kept: ' + voice.join(', '));
    // the recorded Hebrew: its sound files are saved on first use and then come from the saved copy; a new voice/he.js deletes only
    // the Hebrew files it no longer names, and a new voice/index.js never deletes a Hebrew one (each index prunes its own)
    const HE_JS = '/voice/he.js', realHe = !ABSENT.includes('voice/he.js');
    extra.set('/voice/hc-22222222.mp3', 'new hebrew');
    const hv = await page.evaluate(async C => { const c = await caches.open(C);
      const first = await (await fetch('voice/hc-22222222.mp3')).text(); await new Promise(r => setTimeout(r, 300));
      await c.put('/voice/ht-00000000.mp3', new Response('old')); await c.put('/voice/n-00000000.mp3', new Response('old'));
      await fetch('voice/index.js', { cache:'no-store' }); await new Promise(r => setTimeout(r, 500));
      const afterEn = (await c.keys()).map(r => new URL(r.url).pathname);
      return { first, afterEn }; }, CACHE);
    broken.add('/voice/hc-22222222.mp3');
    const again = await page.evaluate(() => fetch('voice/hc-22222222.mp3').then(r => r.status === 200 ? r.text() : 'status ' + r.status));
    broken.delete('/voice/hc-22222222.mp3');
    if(hv.first !== 'new hebrew' || again !== 'new hebrew') fail(`a Hebrew sound file was not saved and reused (${hv.first} / ${again})`);
    if(hv.afterEn.includes('/voice/n-00000000.mp3')) fail('the English index did not delete an old English file');
    if(!hv.afterEn.includes('/voice/ht-00000000.mp3') || !hv.afterEn.includes('/voice/hc-22222222.mp3')) fail('a new English index deleted Hebrew files: ' + hv.afterEn.filter(p => p.startsWith('/voice/')).join(', '));
    const enName = '/voice/' + fs.readFileSync(path.join(ROOT, 'voice', 'index.js'), 'utf8').match(/\bn-[0-9a-f]+\.mp3/)[0];
    extra.set(HE_JS, "window.VOICE_HE = {\"v\":\"test\",\"files\":{\"c\":\"hc-22222222.mp3\"},\"lines\":{}};\n");
    const hp = await page.evaluate(async ([en, C]) => { const c = await caches.open(C);
      await c.put(en, new Response('english'));
      await fetch('voice/he.js', { cache:'no-store' }); await new Promise(r => setTimeout(r, 500));
      return (await c.keys()).map(r => new URL(r.url).pathname); }, [enName, CACHE]);
    if(hp.includes('/voice/ht-00000000.mp3')) fail('a new voice/he.js kept an old Hebrew file: ' + hp.filter(p => p.startsWith('/voice/')).join(', '));
    if(!hp.includes('/voice/hc-22222222.mp3')) fail('a new voice/he.js deleted the Hebrew file it names');
    if(!hp.includes(enName)) fail('a new voice/he.js deleted an English file');
    extra.clear();
    if(realHe) await page.evaluate(() => fetch('voice/he.js', { cache:'no-store' }));      // the real one back in the saved copy
    else await page.evaluate(async C => (await caches.open(C)).delete('/voice/he.js'), CACHE);
    const nope = await page.evaluate(() => fetch('no-such-file.js').then(r => r.status));
    if(nope !== 404) fail(`a file that was never saved should stay 404 (got ${nope})`);
    await ctx.setOffline(true); await page.reload(); await page.waitForTimeout(400);
    if(!await page.$('#app .plist')) fail('the game did not open offline');
    const lost = await page.evaluate(() => fetch('no-such-file.js').then(r => r.headers.get('content-type'), () => 'network error'));
    if(lost !== 'network error') fail(`offline, a file that was never saved should fail, not come back as ${lost}`);
    await ctx.setOffline(false);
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
      return { controlled:!!navigator.serviceWorker.controller, want:w, missing:w.filter(f => !have.includes(f)) }; }, CACHE);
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
      return want.filter(f => !have.includes(f)); }, [CACHE, want]);
    if(asked.includes(HD.d1) || asked.includes(HD.m1)) fail('number packs: d1 or m1 was loaded before any maths: ' + asked.join(', '));
    await p5.evaluate(() => mathMap(1));
    let miss = await cached([HD.m1, HD.d1, HD.c]);
    if(miss.length) fail('number packs: the grade-1 maths map did not load and save ' + miss.join(', '));
    if(asked.includes(HD.d2) || asked.includes(HD.m2)) fail('number packs: the grade-1 maths map loaded a pack of grades 3-6: ' + asked.join(', '));
    await p5.evaluate(() => mathMap(3));
    miss = await cached([HD.d2, HD.m2, HD.m3]);
    if(miss.length) fail('number packs: the grade-3 maths map did not load and save ' + miss.join(', '));
    const pr = await p5.evaluate(async C => { const c = await caches.open(C); await c.put('/voice/hd1-00000000.mp3', new Response('old'));
      await fetch('voice/he.js', { cache:'no-store' }); await new Promise(r => setTimeout(r, 500));
      return (await c.keys()).map(r => new URL(r.url).pathname); }, CACHE);
    if(pr.includes('/voice/hd1-00000000.mp3') || !pr.includes('/voice/' + HD.d1)) fail('number packs: a new voice/he.js kept an old d1 file or deleted the one it names');
    await ctx5.close(); extra.clear();
  } catch(e) { fail(e.message.split('\n')[0]); }
  if(csp.length) fail('CSP violations: ' + csp.join(', '));
  if(outside.length) fail('requests outside the site: ' + [...new Set(outside)].join(', '));
  if(errors.length) fail(errors.join('\n'));
  await browser.close(); server.close();
  if(!process.exitCode) console.log('web ok');
});
