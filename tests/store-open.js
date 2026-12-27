/* The closed test on Google Play (android-app/scripts/test-open.mjs, TEST_OPEN): the store builds open the whole game, and turning the switch
   off brings the free part back exactly as it was. The store builds are made here for real, from a copy of the game and the build scripts,
   and the app's pages run with a stand-in Android shell (its plugins answer, and every call to them is written down).
   (c) the build scripts: build-www.mjs --store and build-web.mjs write store-flag.js with ROBI_OPEN while TEST_OPEN is true and without it
       when false (then exactly as before: only ROBI_STORE); the two store builds differ in that one file only; the family build has no
       store-flag.js and nothing sets ROBI_OPEN; the store web version's offline list has store-flag.js and its own cache name
   (a) the store app with ROBI_OPEN: the full game (isFull) with no entitlement saved (no key on the device or in the app's storage, and the
       same saved fields as the locked build), Google Play Billing never called, a second child added, the rarest cards not crown-only (in
       packs and for stars), every English stage of every level and every maths grade open (no lock on the maps, no full-game sheet, no
       "free part finished" button), and the parents' "משחק מלא" tab with the test note and no buy, restore or gift-code form
   (b) the store app without ROBI_OPEN: as before the test: the free part, Google Play Billing asked on start, one child, the rarest cards
       for crowns only, the locks and the full-game sheet, the parents' buy section
   (d) a gift code opened earlier ('code') keeps the full game in both, and the test never removes or changes it
   (e) the store web version with ROBI_OPEN: the full game, its own entitlement key never written, the test note in the parents' zone
   (f) after the test, the same device on the locked build (as an app update with TEST_OPEN false): what was done in the test stays (the
       children added, a rare card bought, a stage past the free part finished and played again), the rest is locked again (no new child, an
       unfinished far stage shows the full game's sheet, the rarest cards for crowns, billing asked on start); a progress code that only
       brings a child already on the device goes in, one with a new child does not
   (g) the owner's guide (docs/google-play.md): step 7's step 0 turns the switch off and builds the app and play/ again (play/ is a copy and
       stays open until rebuilt); this version's testers' section says what stays when the lock returns (as (f) finds), and its release
       notes are under 500 characters, with no emoji, do not call the made-ahead Hebrew voice real, and say where level 2 is chosen
   Usage: node store-open.js   (prints "store open ok" when every check passes) */
const path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), ROBI = path.join(ROOT, 'robi'), SCRIPTS = path.join(ROOT, 'android-app', 'scripts');
let fails = 0;
const fail = m => { fails++; console.error('FAIL', m); };
const NOTE = 'גרסת בדיקה: כל המשחק פתוח', NOTE2 = 'בזמן הבדיקה כל העולמות, כל הכיתות, הקלפים הנדירים ועוד ילדים פתוחים בחינם. תודה שאתם בודקים!';
const OPEN_LINE = 'window.ROBI_OPEN = true;';
const files = d => fs.readdirSync(d, { recursive:true }).filter(f => fs.statSync(path.join(d, f)).isFile()).sort();

/* the Android shell, before any script of the page: Capacitor sees "android" and the game's four plugins are stand-ins that answer at once.
   Every call is written down in __native ("NativePurchases.getPurchases", "Preferences.set:robi-ent"), the app's storage is __prefs */
const androidShell = () => {
  window.__native = []; window.__prefs = {};
  const plug = (name, impl) => new Proxy({}, { get:(_, m) => typeof m !== 'string' || m === 'then' ? undefined : (o = {}) => {
    window.__native.push(name + '.' + m + (o && o.key ? ':' + o.key : ''));
    return Promise.resolve(impl[m] ? impl[m](o) : undefined); } });
  window.CapacitorCustomPlatform = { name:'android', plugins:{} };
  window.Capacitor = { Plugins:{
    Preferences: plug('Preferences', { get:o => ({ value: Object.prototype.hasOwnProperty.call(window.__prefs, o.key) ? window.__prefs[o.key] : null }),
      set:o => { window.__prefs[o.key] = o.value; }, remove:o => { delete window.__prefs[o.key]; } }),
    App: plug('App', { addListener:() => ({ remove(){} }), getInfo:() => ({ version:'1.5.0' }) }),
    TextToSpeech: plug('TextToSpeech', { isLanguageSupported:() => ({ supported:false }) }),
    NativePurchases: plug('NativePurchases', { getPurchases:() => ({ purchases:[] }), getProducts:() => ({ products:[{ priceString:'19.90' }] }), restorePurchases:() => ({}) }),
  } };
  window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
};

/* everything the checks look at, on a page with one child already playing */
const probe = () => {
  const o = { store:!!window.ROBI_STORE, open:!!window.ROBI_OPEN, testOpen:testOpen(), full:isFull(), ent:ENT, kidsFull:kidsFull(), native:NATIVE };
  o.ls = Object.keys(localStorage).sort(); o.prefs = Object.keys(window.__prefs || {}).sort();
  o.billing = (window.__native || []).filter(s => s.startsWith('NativePurchases.'));
  o.entWrites = (window.__native || []).filter(s => /^Preferences\.(set|remove):robi(-play)?-ent$/.test(s));
  o.buyFn = typeof BILL.buy === 'function';
  // the saved fields: the device's progress and the child's own
  o.storeKeys = Object.keys(STORE).sort().join(); o.childKeys = Object.keys(S).sort().join();
  // the rarest cards: crown-only? in a pack? the card sheet's buttons
  const rare = CARDS.filter(c => rareRank(c) >= 0);
  o.rare = rare.length; o.crownOnly = rare.filter(c => crownOnly(c)).length;
  // the cards a pack can hold: every pack's pool (mixed and each series), as rollPack hands it to weightedPick
  const seen = new Set(), wp = weightedPick; weightedPick = pool => { pool.forEach(c => seen.add(c.id)); return wp(pool); };
  try{ rollPack(); SERIES.forEach(s => rollPack(s.id)); } finally{ weightedPick = wp; }
  o.rareInPacks = rare.filter(c => seen.has(c.id)).length;
  showCard(rare[0], () => {}); const sh = document.querySelector('.overlay:last-of-type');
  o.cardStarBuy = !!(sh && [...sh.querySelectorAll('button')].some(b => (/⭐/.test(b.textContent) || b.querySelector('.price svg')) && !/👑/.test(b.textContent)));
  o.cardOnlyCrowns = !!(sh && /קונים רק בכתרי זהב/.test(sh.textContent)); document.querySelectorAll('.overlay').forEach(x => x.remove());
  // every stage: English, every level this version has; maths, every grade
  o.enStages = enLevels().map(k => levelPath(k)).flat(); o.enFree = o.enStages.filter(n => freeStage(n)).length; o.enStages = o.enStages.length;
  o.maStages = 0; o.maFree = 0; for(let g = 1; g <= 6; g++){ const p = mathPath(g); o.maStages += p.length; o.maFree += p.filter(n => freeStage(n)).length; }
  // the maps: a lock of the full game anywhere?
  const P0 = S.eng; S.eng = { lv:Math.max(...enLevels()), sk:0, pl:1, by:'test' };      // the whole road (every level's worlds) on the map
  englishMap(); o.enPaid = document.querySelectorAll('#map .wnode.paid').length; o.enPaidWorld = (document.getElementById('map').textContent.match(/🔒 במשחק המלא/g) || []).length;
  if(P0 === undefined) delete S.eng; else S.eng = P0;
  o.maPaid = 0; for(let g = 1; g <= 6; g++){ mathMap(g); o.maPaid += document.querySelectorAll('#map .wnode.paid').length + (document.getElementById('map').textContent.match(/🔒 במשחק המלא/g) || []).length; }
  // a far stage: a lesson, or the full game's sheet
  const last = levelPath(Math.max(...enLevels())).slice(-1)[0];
  runEnglish(last); o.farLesson = !!L; o.farSheet = !!document.querySelector('.paidsheet'); document.querySelectorAll('.overlay').forEach(x => x.remove()); L = null;
  const g6 = mathPath(S.grade === 6 ? 1 : 6).slice(-1)[0];
  runMath(g6); o.mathLesson = !!L; o.mathSheet = !!document.querySelector('.paidsheet'); document.querySelectorAll('.overlay').forEach(x => x.remove()); L = null;
  // the home screen once nothing is next: the "free part finished" button?
  const ns = nextStep; nextStep = () => null; hub('tour'); o.hfree = !!document.getElementById('h-free'); nextStep = ns;
  // the parents' zone, its "משחק מלא" tab
  PSEC = 'full'; parents(S.id);
  const tab = document.querySelector('[data-sec="full"]'), sec = document.querySelector('[data-s="full"]');
  o.tab = tab ? tab.textContent : null; o.tabShown = !!sec && !sec.hidden; o.full = isFull();
  o.fullText = sec ? sec.textContent.replace(/\s+/g, ' ').trim() : '';
  o.buy = !!document.getElementById('ubuy'); o.restore = !!document.getElementById('urest'); o.gift = !!document.getElementById('ucf');
  o.moreTip = [...document.querySelectorAll('[data-s="more"] li')].map(li => li.textContent).find(t => /הכוכבים והקלפים/.test(t)) || '';
  o.billing2 = (window.__native || []).filter(s => s.startsWith('NativePurchases.'));
  hub('tour');
  return o;
};

(async () => {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'robi-open-'));
  const browser = await chromium.launch();
  try {
    /* ---------- (c) the build scripts ---------- */
    const { TEST_OPEN } = await import(pathToFileURL(path.join(SCRIPTS, 'test-open.mjs')).href);
    if(typeof TEST_OPEN !== 'boolean') fail('(c) test-open.mjs: TEST_OPEN is not true or false');
    const scripts = path.join(T, 'android-app', 'scripts'), robi = path.join(T, 'robi');
    fs.mkdirSync(scripts, { recursive:true });
    for(const f of fs.readdirSync(SCRIPTS).filter(f => f.endsWith('.mjs'))) fs.copyFileSync(path.join(SCRIPTS, f), path.join(scripts, f));
    fs.cpSync(ROBI, robi, { recursive:true });      // a copy: the builds never write next to the real game
    fs.symlinkSync(path.join(ROOT, 'android-app', 'node_modules'), path.join(T, 'android-app', 'node_modules'), 'dir');
    const node = (...a) => execFileSync(process.execPath, a, { encoding:'utf8', stdio:'pipe' });
    const setOpen = v => fs.writeFileSync(path.join(scripts, 'test-open.mjs'), fs.readFileSync(path.join(SCRIPTS, 'test-open.mjs'), 'utf8')
      .replace(/export const TEST_OPEN = (true|false);/, `export const TEST_OPEN = ${v};`));
    const www = path.join(T, 'android-app', 'www'), built = {};
    for(const v of [true, false]){
      setOpen(v);
      if(!fs.readFileSync(path.join(scripts, 'test-open.mjs'), 'utf8').includes(`export const TEST_OPEN = ${v};`)) fail('(c) test-open.mjs has no "export const TEST_OPEN = true|false;" line');
      node(path.join(scripts, 'build-www.mjs'), '--store'); fs.renameSync(www, built['app' + v] = path.join(T, v ? 'app-open' : 'app-locked'));
      node(path.join(scripts, 'build-web.mjs'), '--src', robi, '--out', built['web' + v] = path.join(T, v ? 'web-open' : 'web-locked'));
    }
    setOpen(TEST_OPEN);
    node(path.join(scripts, 'build-www.mjs'));      // the family build
    for(const [k, want] of [['apptrue', true], ['appfalse', false], ['webtrue', true], ['webfalse', false]]){
      const flag = fs.readFileSync(path.join(built[k], 'store-flag.js'), 'utf8');
      const exp = 'window.ROBI_STORE = true;\n' + (want ? OPEN_LINE + '\n' : '');
      if(flag !== exp) fail(`(c) ${k}: store-flag.js is ${JSON.stringify(flag)}, not ${JSON.stringify(exp)}`);
      const html = fs.readFileSync(path.join(built[k], 'index.html'), 'utf8');
      if(!(html.indexOf('store-flag.js') > 0 && html.indexOf('store-flag.js') < html.indexOf('core.js'))) fail(`(c) ${k}: index.html does not load store-flag.js before core.js`);
    }
    // the real switch: the builds made with it now
    const real = fs.readFileSync(path.join(built['app' + TEST_OPEN], 'store-flag.js'), 'utf8').includes(OPEN_LINE);
    if(real !== TEST_OPEN) fail(`(c) TEST_OPEN is ${TEST_OPEN} but the store build ${real ? 'opens' : 'does not open'} the game`);
    if(!TEST_OPEN) console.log('note: TEST_OPEN is false (the closed test is over): the store builds have the free part');
    // the switch changes one file only
    for(const w of ['app', 'web']){
      const a = built[w + 'true'], b = built[w + 'false'], fa = files(a), fb = files(b);
      if(fa.join() !== fb.join()) fail(`(c) ${w}: the open and locked builds have different files`);
      const diff = fa.filter(f => fb.includes(f) && !fs.readFileSync(path.join(a, f)).equals(fs.readFileSync(path.join(b, f))));
      if(diff.join() !== 'store-flag.js') fail(`(c) ${w}: the open and locked builds differ in ${diff.join(', ') || 'nothing'} (only store-flag.js should)`);
    }
    // the family build: no store flag, nothing sets ROBI_OPEN
    if(fs.existsSync(path.join(www, 'store-flag.js'))) fail('(c) the family build has a store-flag.js');
    if(fs.readFileSync(path.join(www, 'index.html'), 'utf8').includes('store-flag')) fail('(c) the family build loads store-flag.js');
    const sets = files(www).filter(f => /\.(js|html)$/.test(f) && /ROBI_(OPEN|STORE)\s*=[^=]/.test(fs.readFileSync(path.join(www, f), 'utf8')));
    if(sets.length) fail('(c) the family build sets the store or test flag in ' + sets.join(', '));
    // the store web version: store-flag.js saved for offline use, its own cache name (the family's with robi-play-)
    const swOf = d => new Function('self', fs.readFileSync(path.join(d, 'sw.js'), 'utf8') + ';return [CORE, CACHE]')({ addEventListener(){} });
    const [, famCache] = swOf(ROBI), [webCore, webCache] = swOf(built.webtrue);
    if(!webCore.includes('store-flag.js')) fail('(c) the store web version\'s offline list has no store-flag.js');
    if(webCache !== famCache.replace('robi-web-', 'robi-play-') || !/^robi-play-v\d+$/.test(webCache)) fail(`(c) the store web version's cache is ${webCache} (the family's ${famCache})`);

    /* ---------- (a), (b), (d): the store app, open and locked ---------- */
    const page = async (dir, { ent, seed } = {}) => {
      const ctx = await browser.newContext({ viewport:{ width:393, height:851 }, deviceScaleFactor:1, isMobile:true, hasTouch:true });
      await ctx.addInitScript(androidShell);
      if(ent) await ctx.addInitScript(([k, v]) => { try{ if(!sessionStorage.getItem('__seeded')){ localStorage.setItem(k, v); sessionStorage.setItem('__seeded', '1'); } }catch(e){} }, ent);
      // another build's device: its saved progress, in the page's storage and in the app's (as an app update finds them)
      if(seed) await ctx.addInitScript(s => { window.__prefs = Object.assign({}, s.prefs);
        try{ if(!sessionStorage.getItem('__seeded')){ localStorage.clear(); Object.entries(s.ls).forEach(([k, v]) => localStorage.setItem(k, v)); sessionStorage.setItem('__seeded', '1'); } }catch(e){} }, seed);
      const p = await ctx.newPage();
      p.on('pageerror', e => fail(`${path.basename(dir)}: page error: ${e.message}`));
      await p.goto(pathToFileURL(path.join(dir, 'index.html')).href); await p.waitForTimeout(500);
      return p;
    };
    /* a new child through the form (the first one), and the tour closed */
    const firstChild = async (p, name) => {
      await p.click('.splash .btn'); await p.waitForSelector('#pf'); await p.fill('#pname', name);
      await p.click('#pg [data-v="m"]'); await p.click('#pgr [data-v="2"]'); await p.click('#pf button[type=submit]'); await p.waitForSelector('.hub');
      await p.evaluate(() => { if(typeof tourClose==='function') tourClose(); }); await p.waitForTimeout(150);
    };
    /* a second child from the players' list: the form, or the full game's sheet */
    const secondChild = async (p, name = 'שני') => {
      await p.evaluate(() => splash()); await p.click('#plist .btn-ghost'); await p.waitForTimeout(200);
      const r = { form:!!await p.$('#pf'), sheet:!!await p.$('.paidsheet') };
      if(r.form){ await p.fill('#pname', name); await p.click('#pg [data-v="m"]'); await p.click('#pgr [data-v="2"]'); await p.click('#pf button[type=submit]'); await p.waitForSelector('.hub');
        await p.evaluate(() => { if(typeof tourClose==='function') tourClose(); }); }
      else await p.evaluate(() => document.querySelectorAll('.overlay').forEach(x => x.remove()));
      r.kids = await p.evaluate(() => STORE.profiles.length);
      return r;
    };

    const open = await page(built.apptrue), locked = await page(built.appfalse);
    await firstChild(open, 'דני'); await firstChild(locked, 'דני');
    const a = await open.evaluate(probe), b = await locked.evaluate(probe);
    const a2 = await secondChild(open), b2 = await secondChild(locked);
    const aEnd = await open.evaluate(() => ({ ls:Object.keys(localStorage).sort(), prefs:Object.keys(window.__prefs).sort(), ent:ENT,
      billing:window.__native.filter(s => s.startsWith('NativePurchases.')), entWrites:window.__native.filter(s => /^Preferences\.(set|remove):robi-ent$/.test(s)) }));
    console.log('open:', JSON.stringify({ ...a, fullText:undefined, moreTip:undefined }));
    console.log('locked:', JSON.stringify({ ...b, fullText:undefined, moreTip:undefined }));

    // (a) open: the whole game, nothing saved for it, no billing
    if(!a.store || !a.open || !a.testOpen || !a.full || !a.native) fail('(a) the open store app is not the full game: ' + JSON.stringify({ store:a.store, open:a.open, testOpen:a.testOpen, full:a.full, native:a.native }));
    if(a.ent !== '' || aEnd.ent !== '') fail('(a) an entitlement was set: ' + JSON.stringify([a.ent, aEnd.ent]));
    if(aEnd.ls.join() !== 'robi-app-v2' || aEnd.prefs.join() !== 'robi-app-v2') fail('(a) the open store app saved more than the progress: ' + JSON.stringify({ ls:aEnd.ls, prefs:aEnd.prefs }));
    if(aEnd.entWrites.length) fail('(a) the open store app wrote the entitlement to the app\'s storage: ' + aEnd.entWrites.join());
    if(a.storeKeys !== b.storeKeys || a.childKeys !== b.childKeys) fail('(a) the open store app saves other fields than the locked one: ' + JSON.stringify({ open:[a.storeKeys, a.childKeys], locked:[b.storeKeys, b.childKeys] }));
    if(a.billing.length || a.billing2.length || aEnd.billing.length || a.buyFn) fail('(a) Google Play Billing was called in the open store app: ' + aEnd.billing.join());
    if(!a2.form || a2.sheet || a2.kids !== 2 || a.kidsFull) fail('(a) a second child could not be added: ' + JSON.stringify(a2));
    if(a.crownOnly || a.rareInPacks !== a.rare || !a.cardStarBuy || a.cardOnlyCrowns) fail(`(a) the rarest cards are still for crowns only: ${a.crownOnly} of ${a.rare} crown-only, ${a.rareInPacks} in packs, star buy ${a.cardStarBuy}`);
    if(a.enFree !== a.enStages || a.maFree !== a.maStages) fail(`(a) not every stage is open: English ${a.enFree}/${a.enStages}, maths ${a.maFree}/${a.maStages}`);
    if(a.enPaid || a.enPaidWorld || a.maPaid) fail(`(a) a lock of the full game on a map: English ${a.enPaid} stages and ${a.enPaidWorld} worlds, maths ${a.maPaid}`);
    if(!a.farLesson || a.farSheet || !a.mathLesson || a.mathSheet) fail('(a) a far stage did not open its lesson: ' + JSON.stringify({ en:[a.farLesson, a.farSheet], ma:[a.mathLesson, a.mathSheet] }));
    if(a.hfree) fail('(a) the home screen says the free part is finished');
    if(a.tab !== 'משחק מלא' || !a.tabShown) fail('(a) the parents\' tab: ' + JSON.stringify([a.tab, a.tabShown]));
    if(!a.fullText.includes(NOTE) || !a.fullText.includes(NOTE2)) fail('(a) the parents\' tab has no test note: ' + a.fullText);
    if(a.buy || a.restore || a.gift || /קנייה|שחזור|קוד מתנה|💛/.test(a.fullText)) fail('(a) the parents\' tab still offers the purchase: ' + a.fullText);
    if(/הקנייה היחידה בכסף/.test(a.moreTip) || !/בזמן הבדיקה/.test(a.moreTip)) fail('(a) the parents\' tips still speak of a purchase: ' + a.moreTip);

    // (b) locked: exactly as before the test
    if(!b.store || b.open || b.testOpen || b.full || !b.native) fail('(b) the locked store app is not the free part: ' + JSON.stringify({ store:b.store, open:b.open, testOpen:b.testOpen, full:b.full }));
    if(!b.billing.includes('NativePurchases.getProducts') || !b.billing.includes('NativePurchases.getPurchases') || !b.buyFn) fail('(b) Google Play Billing was not asked on start: ' + b.billing.join());
    if(a2.form && (b2.form || !b2.sheet || b2.kids !== 1 || !b.kidsFull)) fail('(b) a second child was let in: ' + JSON.stringify(b2));
    if(b.crownOnly !== b.rare || b.rareInPacks || b.cardStarBuy || !b.cardOnlyCrowns) fail(`(b) the rarest cards: ${b.crownOnly} of ${b.rare} crown-only, ${b.rareInPacks} in packs, star buy ${b.cardStarBuy}`);
    if(b.enFree >= b.enStages || b.maFree >= b.maStages || !b.enPaid || !b.enPaidWorld || !b.maPaid) fail('(b) the locks: ' + JSON.stringify({ en:[b.enFree, b.enStages, b.enPaid, b.enPaidWorld], ma:[b.maFree, b.maStages, b.maPaid] }));
    if(b.farLesson || !b.farSheet || b.mathLesson || !b.mathSheet) fail('(b) a far stage did not show the full game\'s sheet: ' + JSON.stringify({ en:[b.farLesson, b.farSheet], ma:[b.mathLesson, b.mathSheet] }));
    if(!b.hfree) fail('(b) the home screen does not say the free part is finished');
    if(b.tab !== '🔓 משחק מלא' || !b.tabShown || !b.buy || !b.restore || !b.gift || b.fullText.includes(NOTE)) fail('(b) the parents\' buy section: ' + JSON.stringify({ tab:b.tab, buy:b.buy, restore:b.restore, gift:b.gift, text:b.fullText.slice(0, 80) }));
    if(!/הקנייה היחידה בכסף/.test(b.moreTip)) fail('(b) the parents\' tips changed: ' + b.moreTip);
    // the free part's size, as the other checks know it (english-levels.js: level 1's 11 of 47 for a level-1 child)
    const f11 = await locked.evaluate(() => PATH.filter(n => freeStage(n)).length);
    if(f11 !== 11) fail('(b) the free part of level 1 is ' + f11 + ' stages, not 11');
    await open.context().close(); await locked.context().close();

    // (d) a gift code opened earlier: the full game in both, and still there after the open build ran
    for(const [dir, want] of [[built.apptrue, NOTE], [built.appfalse, 'המשחק המלא פתוח']]){
      const p = await page(dir, { ent:['robi-ent', 'code'] });
      await firstChild(p, 'גל');
      const r = await p.evaluate(() => { PSEC = 'full'; parents(S.id); return { ent:ENT, full:isFull(), ls:localStorage.getItem('robi-ent'),
        text:document.querySelector('[data-s="full"]').textContent, writes:window.__native.filter(s => /^Preferences\.(set|remove):robi-ent$/.test(s)) }; });
      if(r.ent !== 'code' || !r.full || r.ls !== 'code' || r.writes.length || !r.text.includes(want)) fail(`(d) a gift code in ${path.basename(dir)}: ` + JSON.stringify({ ...r, text:r.text.slice(0, 60) }));
      await p.context().close();
    }

    /* ---------- (e) the store web version, open ---------- */
    {
      const ctx = await browser.newContext({ viewport:{ width:393, height:851 }, hasTouch:true });
      await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
        const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => []; ss.speak = u => setTimeout(() => u.onend && u.onend(), 10); ss.cancel = () => {}; } });
      const p = await ctx.newPage(); p.on('pageerror', e => fail('(e) page error: ' + e.message));
      await p.goto(pathToFileURL(path.join(built.webtrue, 'index.html')).href); await p.waitForTimeout(400);
      await firstChild(p, 'רון');
      const r = await p.evaluate(() => { PSEC = 'full'; parents(S.id); return { open:testOpen(), full:isFull(), ls:Object.keys(localStorage).sort(),
        text:document.querySelector('[data-s="full"]').textContent, buy:!!document.getElementById('ubuy') }; });
      if(!r.open || !r.full || r.ls.join() !== 'robi-play-v2' || !r.text.includes(NOTE) || r.buy) fail('(e) the store web version: ' + JSON.stringify({ ...r, text:r.text.slice(0, 60) }));
      await ctx.close();
    }

    /* ---------- (f) after the test: the same device gets the locked build (TEST_OPEN false), as an app update does ---------- */
    {
      // the open build: three children, a rare card bought for stars, a stage past the free part finished
      const p = await page(built.apptrue);
      await firstChild(p, 'דני'); await secondChild(p, 'שני'); await secondChild(p, 'גלי');
      const played = await p.evaluate(async () => {
        S = STORE.profiles.find(x => x.name === 'דני'); STORE.cur = S.id; S.stars = 5000; save();
        const rare = CARDS.filter(c => rareRank(c) >= 0)[0];
        showCard(rare, () => {}); const b = document.getElementById('cbuy'); if(b) b.click(); await new Promise(r => setTimeout(r, 300));
        document.querySelectorAll('.overlay').forEach(x => x.remove());
        const far = levelPath(1).filter(n => n.kind === 'learn').slice(-1)[0]; S.done[far.id] = true; save();
        return { kids:STORE.profiles.length, owned:!!S.cards[rare.id] };
      });
      if(played.kids !== 3 || !played.owned) fail('(f) the open build: three children and a rare card for stars: ' + JSON.stringify(played));
      const seed = await p.evaluate(() => ({ ls:Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])), prefs:window.__prefs }));
      await p.context().close();
      // the locked build on that device: what was done stays (the children, the card, a finished stage), the rest is locked again
      const q = await page(built.appfalse, { seed });
      const r = await q.evaluate(async () => {
        const o = { full:isFull(), ent:ENT, kids:STORE.profiles.map(x => x.name).join(), kidsFull:kidsFull() };
        S = STORE.profiles.find(x => x.name === 'דני'); STORE.cur = S.id;
        const rare = CARDS.filter(c => rareRank(c) >= 0)[0]; o.owned = !!S.cards[rare.id]; o.crownOnly = crownOnly(rare);
        const learn = levelPath(1).filter(n => n.kind === 'learn'), far = learn.slice(-1)[0], notDone = learn.slice(-2)[0];
        o.farFree = freeStage(far) || freeStage(notDone);
        runEnglish(far); o.replay = !!L && !document.querySelector('.paidsheet'); document.querySelectorAll('.overlay').forEach(x => x.remove()); L = null;
        runEnglish(notDone); o.notDoneSheet = !L && !!document.querySelector('.paidsheet'); document.querySelectorAll('.overlay').forEach(x => x.remove()); L = null;
        clearFx(); hub('tour');
        o.billing = window.__native.filter(s => s.startsWith('NativePurchases.'));
        // a progress code from another device: one that only brings a child who is already here goes in; one with a new child does not
        const toasts = [], tl = toastLite; toastLite = t => { toasts.push(t); tl(t); };
        const xfer = async (name, stars) => {
          const keep = STORE, kS = S, kid = Object.assign(newProfile({ name, grade:2 }), { stars, done:{ 'from-code':true } });
          STORE = { profiles:[kid], cur:kid.id }; const code = await progressCode(); STORE = keep; S = kS;
          splash(); const ov = h('div', 'overlay pad', '<div class="xbox"></div>'); app.appendChild(ov); transferBox(ov.querySelector('.xbox'), false);
          ov.querySelector('[data-x="in"]').value = code; ov.querySelector('[data-x="get"]').click(); await new Promise(res => setTimeout(res, 400));
          toasts.length = 0; const yes = ov.querySelector('[data-x="yes"]'); if(yes) yes.click(); await new Promise(res => setTimeout(res, 1200));
          document.querySelectorAll('.overlay').forEach(x => x.remove());
          return { toast:toasts.join(' | '), kids:STORE.profiles.length, stars:(STORE.profiles.find(x => x.name === name) || {}).stars, done:!!((STORE.profiles.find(x => x.name === name) || {}).done || {})['from-code'] };
        };
        o.had = STORE.profiles.find(x => x.name === 'דני').stars; o.update = await xfer('דני', 77); o.add = await xfer('נוי', 5);
        // the child as they were before that code comes back from the bin, beside the joined one: they have another id since, and there is always room for them
        { const b = h('div'); app.appendChild(b); binBox(b, () => {}); toasts.length = 0; b.querySelector('.binrow [data-back]').click(); o.undo = [STORE.profiles.filter(x => x.name === 'דני').map(x => x.stars).sort((a, b) => a - b).join(), STORE.profiles.length, toasts.join(' | ')]; b.remove(); }
        // ... but not a child who was deleted when the device had fewer: the free part has no room for them
        { const x = STORE.profiles.find(q => q.name === 'דני'); binSave([{ at:Date.now(), how:'del', n:1, p:Object.assign(clone(x), { id:'pgone0001', name:'רון' }) }]); const b = h('div'); app.appendChild(b); binBox(b, () => {}); toasts.length = 0; b.querySelector('.binrow [data-back]').click(); o.gone = [STORE.profiles.some(q => q.name === 'רון'), toasts.join(' | ')]; b.remove(); }
        toastLite = tl;
        return o;
      });
      if(r.full || r.ent || r.kids !== 'דני,שני,גלי' || !r.kidsFull) fail('(f) the locked build after the test: the children added in the test stay, and no new one: ' + JSON.stringify(r));
      if(!r.owned || !r.crownOnly) fail('(f) the rare card bought in the test stays, and the rarest cards are for crowns again: ' + JSON.stringify({ owned:r.owned, crownOnly:r.crownOnly }));
      if(r.farFree || !r.replay || !r.notDoneSheet) fail('(f) a stage past the free part: finished in the test, it plays again; not finished, the full game\'s sheet: ' + JSON.stringify({ farFree:r.farFree, replay:r.replay, notDoneSheet:r.notDoneSheet }));
      if(!r.billing.includes('NativePurchases.getPurchases')) fail('(f) the locked build does not ask Google Play Billing on start: ' + r.billing.join());
      if(r.update.kids !== 3 || !r.update.done || r.update.stars !== Math.max(r.had, 77) || !/הועברה/.test(r.update.toast)) fail('(f) a progress code for a child already on the device did not go in, or it lowered the child: ' + JSON.stringify(r.update));
      if(r.add.kids !== 3 || r.add.stars !== undefined || !/במשחק החינמי יש מקום/.test(r.add.toast)) fail('(f) a progress code with a new child went in on the free part: ' + JSON.stringify(r.add));
      if(r.undo[1] !== 4 || r.undo[0] !== [r.had, Math.max(r.had, 77)].sort((a, b) => a - b).join() || !/שוחזר/.test(r.undo[2])) fail('(f) the child as they were before a code was joined to them does not come back: ' + JSON.stringify(r.undo));
      if(r.gone[0] || !/במשחק החינמי יש מקום/.test(r.gone[1])) fail('(f) a deleted child came back past the free part: ' + JSON.stringify(r.gone));
      await q.context().close();
    }

    /* ---------- (g) the owner's guide (docs/google-play.md) says what the switch does and what the testers are told ---------- */
    {
      const doc = fs.readFileSync(path.join(ROOT, 'docs', 'google-play.md'), 'utf8'), parts = doc.split(/^## /m);
      const ver = (fs.readFileSync(path.join(ROOT, 'android-app', 'android', 'app', 'build.gradle'), 'utf8').match(/versionName\s+"([^"]+)"/) || [])[1];
      // step 7 (the paid release), its step 0: the switch off, and both store builds made again (play/ is a copy: it stays open until it is rebuilt)
      const s70 = (((parts.find(s => s.startsWith('שלב 7')) || '').match(/^0\. .*$/m)) || [''])[0];
      for(const w of ['test-open.mjs', 'TEST_OPEN = false', 'npm run bundle', 'build-web.mjs', '`play/`'])
        if(!s70.includes(w)) fail(`(g) step 7 of the guide, step 0, does not say "${w}" (the switch off, then the app and play/ built again): ${s70.slice(0, 160)}`);
      // the testers' section of this version: what stays when the lock comes back, and the release notes
      const sec = parts.find(s => s.startsWith('עדכון לבודקים: גרסה ' + ver + '\n'));
      if(!sec){ if(TEST_OPEN) fail(`(g) the guide has no "עדכון לבודקים: גרסה ${ver}" section`); }
      else {
        if(/בדיוק לחלק החינמי/.test(sec)) fail('(g) the guide says the children go back exactly to the free part when the lock returns (they keep what was done, see (f))');
        for(const w of ['ילדים שנוספו', 'שלבים שסיימו', 'קלפים שקנו']) if(!sec.includes(w)) fail(`(g) the guide does not say what stays when the lock returns ("${w}", see (f))`);
        const notes = ((sec.match(/```\n([\s\S]*?)\n\s*```/) || [])[1] || '').split('\n').map(l => l.trim()).join('\n');
        if(!notes || notes.length >= 500) fail(`(g) the release notes are ${notes.length} characters (Google Play takes under 500)`);
        if(/\p{Extended_Pictographic}/u.test(notes)) fail('(g) the release notes have an emoji');
        // only what the build has: the Hebrew voice is made ahead of time (not a person's), and level 2 is chosen in the parents' zone (or comes after level 1)
        if(/אמיתי/.test(notes)) fail('(g) the release notes call the recorded Hebrew voice real: ' + (notes.split('\n').find(l => /אמיתי/.test(l)) || ''));
        const l2 = notes.split('\n').find(l => /רמה 2/.test(l)) || '';
        if(l2 && !/אזור ההורים/.test(l2)) fail('(g) the release notes do not say where level 2 is chosen: ' + l2);
      }
    }
  } catch(e) { fail('the run stopped: ' + String(e.stderr || e.message).split('\n').filter(Boolean).slice(-3).join(' ')); }
  finally { await browser.close(); fs.rmSync(T, { recursive:true, force:true }); }
  console.log(fails ? `${fails} failed` : 'store open ok');
  if(fails) process.exitCode = 1;
})();
