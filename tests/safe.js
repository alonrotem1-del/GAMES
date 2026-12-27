/* Quiet in the background, and what keeps the children's progress safe (core.js, parents.js).
   (a) the app in the background: the voice and the sounds stop, nothing starts there, and only the last line asked for waits for the return
   (b) the slime lab: nobody touches it, so it draws less and then rests; a touch wakes it
   (c) the way into the parents' zone: numbers of 13 to 19, the same exercise after one mistake and another after the next, a pause after three that
       Back does not end; ten minutes with no question after leaving, until a lesson starts; the way to the purchase always asks; a code of 4 digits
       instead, on this device only, and the exercise for who forgot it
   (d) deleting and starting over: the child's name is asked for, a copy waits in the bin for 30 days and comes back whole; the bin never travels in
       a code, gives way when the device is full, and the last child deleted comes back from the first screen
   (e) the backup: a file with every child, "גובה לאחרונה", the note after two weeks, a file opened again (nobody goes down, and who it
       changed waits in the bin as before), a wrong file
   (f) an iPad in Safari: the home screen card (3 steps, closed once, back at the top of the report), the ways in on a new icon, the browser asked to keep the data
   Usage: node safe.js   ("safe ok" at the end) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const GAME = 'file://' + path.join(__dirname, '..', 'robi', 'index.html');
const OUT = path.join(__dirname, 'out', 'safe'); fs.mkdirSync(OUT, { recursive:true });
const errs = [], fail = m => errs.push(m);

(async () => {
  const browser = await chromium.launch();
  /* a device: the speech engine is a list of what was said (__said); init runs before the game's scripts */
  const mk = async (o, init, arg) => { const ctx = await browser.newContext(Object.assign({ viewport:{ width:393, height:851 }, isMobile:true, hasTouch:true }, o));
    await ctx.addInitScript(() => { window.__said = []; window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => [{ name:'Samantha', lang:'en-US' }]; ss.speak = u => { if(u.text) window.__said.push(u.text); setTimeout(() => u.onend && u.onend(), 10); }; ss.cancel = () => { window.__cut = (window.__cut || 0) + 1; }; }
      window.__hide = v => { Object.defineProperty(document, 'hidden', { get:() => v, configurable:true }); document.dispatchEvent(new Event('visibilitychange', { bubbles:true })); }; });
    if(init) await ctx.addInitScript(init, arg);
    const p = await ctx.newPage(); p.on('pageerror', e => fail('pageerror: ' + e.message)); await p.goto(GAME); await p.waitForTimeout(250); return p; };
  const check = async (what, f) => { try{ await f(); }catch(e){ fail(`${what}: stopped: ${e.message.split('\n')[0]}`); } };
  /* children on the device, with every tip seen, and a reload */
  const kids = async (p, list) => { await p.evaluate(list => { localStorage.clear();
      const tips = Object.assign({ tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true, cele:true, mtabs:true, v143:true, shop:true }, coachMarks());
      STORE = { profiles:list.map(o => Object.assign(newProfile({ gender:'m', grade:2, fav:'ball', visits:3, tips }), o)), cur:null }; S = null; save(); }, list);
    await p.reload(); await p.waitForTimeout(250); };
  const kid = async (p, name) => { await p.locator('.pbtn', { hasText:name }).first().click(); await p.waitForSelector('.hub'); await p.waitForTimeout(150); };

  await check('(a) the app in the background', async () => {
    const p = await mk(); await kids(p, [{ name:'דני' }]); await kid(p, 'דני');
    // "coming home" is asked for in the background: nothing sounds there, and only the last line is said after the return
    const r = await p.evaluate(async () => { const T = ms => new Promise(r => setTimeout(r, ms)), o = {};
      window.VOICE_INDEX = null; ac(); try{ await AC.resume(); }catch(e){} await T(50); o.before = AC.state; await T(100); window.__said = []; window.__cut = 0;
      __hide(true); await T(300); o.audio = AC.state; o.cut = window.__cut; o.ac = ac() === null;
      let done = 0; say('The first line.').then(() => done++); say('The last line.').then(() => done++); SFX.win(); await deviceSpeak('Not now.', 'en'); await T(400);
      o.hidden = window.__said.slice(); o.audio2 = AC.state; o.done = done;
      __hide(false); await T(400); o.back = window.__said.slice(); o.done2 = done; ac(); await T(200); o.audio3 = AC.state; return o; });
    if(r.before !== 'running') fail('(a) the audio did not start: ' + r.before);
    if(r.audio !== 'suspended' || r.audio2 !== 'suspended' || !r.ac) fail('(a) the audio runs in the background: ' + JSON.stringify(r));
    if(!r.cut) fail('(a) the line being said was not stopped');
    if(r.hidden.length || r.done) fail('(a) something was said in the background: ' + JSON.stringify(r));
    if(r.back.join() !== 'The last line.' || r.done2 !== 2) fail('(a) after the return: ' + JSON.stringify(r));
    if(r.audio3 !== 'running') fail('(a) the audio did not wake up: ' + r.audio3);
    await p.context().close(); });

  await check('(b) the slime lab at rest', async () => {
    const p = await mk(); await kids(p, [{ name:'דני' }]); await kid(p, 'דני');
    const r = await p.evaluate(async () => { const T = ms => new Promise(r => setTimeout(r, ms)), o = {}; SLIME.REST.slow = 500; SLIME.REST.stop = 1500; slimeLab(); await T(300);
      const cv = document.querySelector('.sl-cv'), x = cv.getContext('2d'), clear = x.clearRect; let n = 0; x.clearRect = function(){ n++; return clear.apply(this, arguments); };
      const count = async ms => { n = 0; await T(ms); return n; };
      document.body.click(); o.full = await count(400); await T(250); o.slow = await count(400); await T(900); o.rest = await count(500);
      const d = cv.toDataURL().length; o.drawn = d > 5000;
      document.querySelector('.sl-chip').dispatchEvent(new PointerEvent('pointerdown', { bubbles:true })); o.woke = await count(300);
      await T(1700); o.rest2 = await count(300); document.querySelector('.sl-chip').click(); o.woke2 = await count(300); hub(); await T(100); document.body.click(); o.left = await count(300); return o; });
    if(!(r.full > 8) || !(r.slow > 1 && r.slow < r.full * .75)) fail('(b) an untouched slime does not slow down: ' + JSON.stringify(r));
    if(r.rest || r.rest2) fail('(b) an untouched slime goes on drawing: ' + JSON.stringify(r));
    if(!r.drawn) fail('(b) the resting slime is not on the table');
    if(r.woke < 3 || r.woke2 < 3) fail('(b) a touch did not wake the slime: ' + JSON.stringify(r));
    if(r.left) fail('(b) the lab still draws after leaving it');
    await p.context().close(); });

  await check('(c) the gate', async () => {
    const p = await mk(); await kids(p, [{ name:'דני' }]); await kid(p, 'דני');
    const ex = () => p.textContent('#gf p[dir=ltr]').then(t => t.match(/\d+/g).map(Number)), type = async v => { await p.fill('#ga', String(v)); await p.click('#gf button[type=submit]'); };
    const seen = await p.evaluate(() => { const out = []; for(let i = 0; i < 400; i++){ parentGate(); out.push(document.querySelector('.gx').textContent); } return out; });
    const bad = seen.filter(x => { const [a, b] = x.match(/\d+/g).map(Number); return !/^\d+ × \d+ = \?$/.test(x) || a < 13 || b < 13 || a > 19 || b > 19 || a === b || a % 5 === 0 || b % 5 === 0; });
    if(bad.length) fail('(c) exercises too easy: ' + [...new Set(bad)].join(', '));
    if(seen.some((x, i) => i && x === seen[i - 1])) fail('(c) the same exercise twice in a row');
    if(new Set(seen).size < 25) fail('(c) too few different exercises');
    await p.evaluate(() => { GATE.rest = 2500; hub(); }); await p.click('#b-parent'); await p.waitForSelector('#gf');
    const look = await p.evaluate(() => { const c = getComputedStyle(document.getElementById('ga')); return [c.backgroundColor, c.color]; }); if(look[0] === look[1] || look[0] !== 'rgb(255, 248, 236)') fail('(c) the answer box: ' + look);
    await p.screenshot({ path:path.join(OUT, 'gate.png') });
    await p.click('#gf button[type=submit]'); if(await p.textContent('#gm')) fail('(c) an empty answer counted');
    // one mistake may be a slip: the same exercise, what was typed is marked for writing over it. The next one brings another, and the third mistake closes the gate for a while
    const e0 = await ex(), msg = () => p.textContent('#gm'), sel = () => p.evaluate(() => { const a = document.getElementById('ga'); return [a.value, a.selectionStart, a.selectionEnd, document.activeElement === a].join(); });
    await type(100); if(e0.join() !== (await ex()).join() || await sel() !== '100,0,3,true' || !/לא נכון. אפשר לבדוק/.test(await msg())) fail('(c) after one mistake: ' + [await ex(), await sel(), await msg()].join(' | '));
    await type(100); if(e0.join() === (await ex()).join() || await sel() !== ',0,0,true' || !/לא נכון. הנה תרגיל חדש/.test(await msg())) fail('(c) after two mistakes: ' + [await ex(), await sel(), await msg()].join(' | ')); await type(100);
    const shut = () => p.evaluate(() => [document.getElementById('ga').disabled, document.querySelector('#gf button').disabled, document.getElementById('gm').textContent].join('|'));
    if(!/^true\|true\|שלוש טעויות. אפשר לנסות שוב בעוד \d+ שניות\.$/.test(await shut())) fail('(c) after three mistakes: ' + await shut());
    await p.screenshot({ path:path.join(OUT, 'gate-rest.png') });
    await p.click('#back'); await p.waitForSelector('.hub'); await p.click('#b-parent'); await p.waitForSelector('#gf');
    if(!/^true\|true/.test(await shut())) fail('(c) Back and in again ended the pause');
    await p.waitForFunction(() => !document.getElementById('ga').disabled, null, { timeout:5000 }); if(await p.textContent('#gm')) fail('(c) the message stayed after the pause');
    const enter = async () => { const [a, b] = await ex(); await type(a * b); await p.waitForSelector('.parents'); }; await enter();
    // a slip at the first try and then the answer: in
    const out = async () => { await p.click('#back'); await p.waitForSelector('.hub'); }, at = async () => { await p.click('#b-parent'); await p.waitForTimeout(60); return p.evaluate(() => document.querySelector('.parents') ? 'in' : document.getElementById('gf') ? 'gate' : '?'); }, later = m => p.evaluate(m => { const t = Date.now; Date.now = () => t() + m * 6e4; }, m);
    await p.evaluate(() => { hub(); GATE.in = 0; }); await p.click('#b-parent'); const same = (await ex()).join(); await type(1); if((await ex()).join() !== same) fail('(c) another exercise after a slip'); await enter();
    // back in within ten minutes of leaving, with no question; after them, or once a lesson has started, it asks again
    await out(); if(await at() !== 'in') fail('(c) out and in again asks again'); await later(20); await out(); await later(9); if(await at() !== 'in') fail('(c) nine minutes after leaving it asks again'); await out(); await later(11); if(await at() !== 'gate') fail('(c) eleven minutes after leaving it is still open');
    await enter(); await out(); await later(-60); if(await at() !== 'gate') fail('(c) a clock set back leaves it open'); await enter(); await p.evaluate(() => { hub(); runEnglish(PATH[0]); }); await p.waitForTimeout(60); await p.evaluate(() => { L = null; hub(); }); if(await at() !== 'gate') fail('(c) still open for a child after a lesson');
    // the way to the purchase asks every time
    await enter(); for(const [what, go] of [['a second child', () => kidsSheet()], ['the full game', () => paidSheet(PATH[0])]]){ await p.evaluate(() => hub()); await p.evaluate(go); await p.locator('#kPar, #pdPar').click(); if(!await p.locator('#gf').count()) fail('(c) no question on the way to the purchase: ' + what); }
    // a code of the parents' own, instead of the exercise
    const set = () => p.evaluate(() => { PSEC = 'set'; parents(S.id); }), shows = () => p.evaluate(() => ['.gx', '#gn', '#gforgot'].filter(q => { const e = document.querySelector('#gf ' + q); return e.offsetWidth > 0; }).join()), care0 = () => p.evaluate(() => care().pin || '');
    if(await shows() !== '.gx,#gn') fail('(c) with no code the gate shows: ' + await shows()); await set(); await p.fill('#pin', '12'); await p.click('#pinok'); if(await care0()) fail('(c) a code of two digits was kept');
    await p.fill('#pin', '4711'); await p.click('#pinok'); if(await care0() !== '4711' || await p.inputValue('#pin') || !/יש קוד/.test(await p.textContent('.pin-now'))) fail('(c) the code was not kept'); await p.locator('#pinrow').screenshot({ path:path.join(OUT, 'pin.png') });
    if(await p.evaluate(async () => { const o = await readProgressCode(await progressCode()); return JSON.stringify(o).includes('4711') || JSON.stringify(localStorage.getItem(KEY)).includes('4711') || (await (await backupFile()).text()).includes('4711'); })) fail('(c) the code travels with the progress');
    await p.reload(); await p.waitForTimeout(250); await kid(p, 'דני'); await p.evaluate(() => { GATE.rest = 1200; }); if(await at() !== 'gate' || await shows() !== '#gforgot') fail('(c) the gate with a code shows: ' + await shows()); await p.screenshot({ path:path.join(OUT, 'gate-pin.png') });
    if(await p.evaluate(() => getComputedStyle(document.getElementById('ga')).webkitTextSecurity) !== 'disc') fail('(c) the code is seen while it is typed');
    await type('0000'); await type('1111'); if(!/הקוד לא נכון/.test(await msg())) fail('(c) a wrong code: ' + await msg()); await type('2222'); if(!/^true\|true\|שלוש/.test(await shut())) fail('(c) three wrong codes: ' + await shut());
    // (the way to the exercise does not end the pause)
    await p.click('#gforgot'); if(!/^true\|true/.test(await shut()) || await shows() !== '.gx,#gn') fail('(c) "forgot" during the pause: ' + await shut() + ' ' + await shows()); await p.waitForFunction(() => !document.getElementById('ga').disabled, null, { timeout:5000 }); await enter();
    await p.evaluate(() => { GATE.in = 0; hub(); }); await at(); await type('4711'); await p.waitForSelector('.parents'); await set(); await p.click('#pinno'); if(await care0() || await p.locator('#pinno').count()) fail('(c) the code was not taken away'); await p.evaluate(() => { GATE.in = 0; hub(); }); await at(); if(await shows() !== '.gx,#gn') fail('(c) with the code taken away the gate shows: ' + await shows());
    await p.context().close(); });

  const byName = (p, n) => p.evaluate(n => { const q = STORE.profiles.find(x => x.name === n); return q ? JSON.stringify(q) : ''; }, n);
  const bin = p => p.evaluate(() => binList().map(x => x.how + ' ' + x.p.name + ' ' + x.p.stars).join(', '));
  // (with a lesson left in the middle, a sentence of level 3, a skill's level and what the yellow card remembers)
  const rich = { pause:[{ id:'hello-1', gold:false, at:Date.now(), i:2, stars:2, paid:2, scored:2, ok:2, round:0, row:0, prog:20, due:0, res:{ dog:true }, app:{ dog:true }, ms:{}, miss:[], early:[], items:Array.from({ length:4 }, () => ({ t:'listen', w:{ w:'dog' }, n:3 })) }],
    sent:{ 'where-1':{ s:2, due:5, up:'2026-12-01', m:1 } }, flow:{ n:1, k:'new', d:'2026-12-01', r:{} }, math:{ done:{}, skills:{ 'g2.add':{ s:2, due:4, up:'', n:9, ok:7, lv:2 } }, stickers:{}, v:2 },
    done:{ 'hello-0':true }, words:{ cat:{ s:3, due:1, up:'2026-12-01', m:2 } }, cards:{ c10:2 }, stars:310, total:500, owned:{ color:['blue','red'], hat:['none'], face:['none'], ship:[], view:['earth'] } };
  await check('(d) deleting and starting over', async () => {
    const p = await mk(); await kids(p, [Object.assign({ name:"ג'וני" }, rich), { name:'גל', stars:35, total:90 }]); await kid(p, "ג'וני");
    const was = await byName(p, "ג'וני"), set = () => p.evaluate(() => { PSEC = 'set'; parents(S.id); });
    await set(); await p.click('#reset'); await p.click('#del');
    if(!/כותבים את השם/.test(await p.textContent('#rzm')) || await bin(p)) fail('(d) deleted with no name typed');
    await p.fill('#rzname', 'גל'); await p.click('#del'); await p.click('#yes');
    if(!/לא זהה/.test(await p.textContent('#rzm')) || await byName(p, "ג'וני") !== was || await bin(p)) fail('(d) another name was enough');
    await p.locator('#rz').screenshot({ path:path.join(OUT, 'remove.png') });
    // the keyboard's other geresh and a space at the end are the same name
    await p.fill('#rzname', 'ג׳וני '); await p.click('#yes'); await p.waitForTimeout(200);
    const r = JSON.parse(await byName(p, "ג'וני")); if(!/"pause":\[\{"id":"hello-1".*"items":\[/.test(was) || !was.includes('"lv":2')) fail('(d) the test: ' + was.slice(0, 200)); if(['pause', 'sent', 'flow'].some(k => k in r) || r.stars || r.total || Object.keys(r.done).length || r.id !== JSON.parse(was).id) fail('(d) the reset: ' + JSON.stringify(r).slice(0, 200));
    if(await bin(p) !== "reset ג'וני 310") fail('(d) after a reset the bin has: ' + await bin(p));
    // back again: the child as it was, and the empty one waits in its place
    if((await p.locator('.binrow').count()) !== 1) fail('(d) no way back in the settings'); await p.click('.binrow [data-back]'); await p.waitForTimeout(200);
    if(await byName(p, "ג'וני") !== was) fail('(d) the restored child is not the same: ' + (await byName(p, "ג'וני")).slice(0, 300));
    if(!await p.evaluate(() => S === STORE.profiles.find(x => x.id === S.id) && S.stars === 310) || await bin(p) !== "swap ג'וני 0") fail('(d) after the restore: ' + await bin(p));
    // deleted: the list of children; the bin is on the device only, and older versions of the game see the same store as ever
    await set(); await p.click('#reset'); await p.fill('#rzname', "ג'וני"); await p.click('#del'); await p.waitForSelector('.splash');
    const d = await p.evaluate(async () => ({ list:STORE.profiles.map(x => x.name).join(), keys:Object.keys(JSON.parse(localStorage.getItem(KEY))).sort().join(), code:(await readProgressCode(await progressCode())).profiles.length, raw:JSON.stringify(JSON.parse(localStorage.getItem(KEY))).includes('310') }));
    if(d.list !== 'גל' || d.keys !== 'cur,profiles' || d.code !== 1 || d.raw) fail('(d) after deleting: ' + JSON.stringify(d));
    await p.reload(); await p.waitForTimeout(250); if(await bin(p) !== "del ג'וני 310, swap ג'וני 0") fail('(d) the bin after a reload: ' + await bin(p));
    await kid(p, 'גל'); await set(); if(await p.locator('.binrow').count() !== 2) fail('(d) another child\'s settings do not show the bin');
    // "delete for good" asks once more
    const gone = p.locator('.binrow').nth(1).locator('[data-gone]'); await gone.click(); if(await p.locator('.binrow').count() !== 2 || !/בטוח/.test(await gone.textContent())) fail('(d) deleted for good in one tap');
    await gone.click(); await p.waitForTimeout(150); if(await bin(p) !== "del ג'וני 310") fail('(d) after deleting for good: ' + await bin(p));
    await p.click('.binrow [data-back]'); await p.waitForTimeout(150); if(await byName(p, "ג'וני") !== was || await bin(p)) fail('(d) a deleted child came back changed');
    // 30 days: on the 29th it is here, on the 31st it is really gone
    for(const [days, n] of [[29, 1], [31, 0]]){ await p.evaluate(days => { binSave([{ at:Date.now() - days * 864e5, how:'del', n:2, p:newProfile({ name:'ישן' }) }]); }, days); await p.reload(); await p.waitForTimeout(250);
      if(await p.evaluate(() => [binList().length, JSON.parse(localStorage.getItem(BIN_KEY)).length].join()) !== n + ',' + n) fail(`(d) after ${days} days`); }
    // the last child of the device: the way back is on the first screen
    await p.evaluate(() => { STORE.profiles = STORE.profiles.filter(x => x.name === 'גל'); S = STORE.profiles[0]; save(); PSEC = 'set'; parents(S.id); });
    await p.click('#reset'); await p.fill('#rzname', 'גל'); await p.click('#del'); await p.waitForSelector('.splash'); await p.locator('.linkbtn', { hasText:'אפשר לשחזר' }).click();
    if(await p.$('.binrow [data-gone]')) fail('(d) the first screen can delete a copy for good'); await p.screenshot({ path:path.join(OUT, 'bin-splash.png') });
    await p.click('.binrow [data-back]'); await p.waitForSelector('.pbtn'); if(!await byName(p, 'גל')) fail('(d) the last child did not come back');
    await p.context().close(); });

  await check('(d) a full device', async () => {
    const p = await mk(); await kids(p, [{ name:'גל', stars:35, total:90 }, { name:'טל', stars:5, total:5 }]); await kid(p, 'גל');
    const r = await p.evaluate(() => { const o = {}, words = n => Object.fromEntries(Array.from({ length:n }, (_, k) => ['w' + k, { s:1, due:1, up:'' }]));
      const fill = () => { let i = 0; for(const n of [5e5, 5e4, 5e3, 500]) for(;;){ try{ localStorage.setItem('fill' + n + '.' + i++, 'x'.repeat(n)); }catch(e){ break; } } }, empty = () => Object.keys(localStorage).filter(k => k.startsWith('fill')).forEach(k => localStorage.removeItem(k));
      const old = newProfile({ name:'ישן', words:words(3000) }), mid = newProfile({ name:'אמצע', words:words(2000) }), names = () => binList().map(x => x.p.name).join(), G = STORE.profiles[0], T = STORE.profiles[1];
      toBin(old, 'del'); toBin(mid, 'del'); fill();
      // the children who play come first: the oldest copy gives way, and only it
      G.words = words(1500); o.saved = save(true); o.disk = JSON.parse(localStorage.getItem(KEY)).profiles[0].words.w1499 !== undefined; o.left = names();
      // deleting with no room for one more copy: the child's own room is enough
      empty(); binSave([]); G.words = words(6000); save(true); fill(); o.del = removeKid(G, null); o.bin = names(); o.kids = STORE.profiles.map(x => x.name).join();
      // no room even so (the store cannot shrink enough): nothing is deleted, unless the parent goes on without a copy
      empty(); binSave([]); save(true); const set = Storage.prototype.setItem; Storage.prototype.setItem = function(k, v){ if(k === BIN_KEY && v.length > 5) throw new DOMException('full', 'QuotaExceededError'); return set.call(this, k, v); };
      o.no = removeKid(T, null); o.still = STORE.profiles.includes(T) && JSON.parse(localStorage.getItem(KEY)).profiles.length === 1; o.any = removeKid(T, null, true); o.none = STORE.profiles.length; Storage.prototype.setItem = set; return o; });
    if(JSON.stringify(r) !== JSON.stringify({ saved:true, disk:true, left:'אמצע', del:true, bin:'גל', kids:'טל', no:false, still:true, any:true, none:0 })) fail('(d) a full device: ' + JSON.stringify(r));
    await p.context().close(); });

  await check('(e) the backup', async () => {
    const p = await mk({ isMobile:false, hasTouch:false, acceptDownloads:true }); await kids(p, [Object.assign({ name:'נועה', gender:'f' }, rich), { name:'גל', stars:35, total:90 }]); await kid(p, 'נועה');
    // children who began 3 weeks ago and no backup yet: a note in the progress part leads to the backup
    const zone = sec => p.evaluate(sec => { PSEC = sec; parents(S.id); }, sec), note = () => p.evaluate(() => [...document.querySelectorAll('.carenote')].map(x => x.className.replace('carenote ', '')).join());
    await zone('prog'); if(await note() !== 'hi') fail('(e) the first visit: ' + await note()); await p.click('[data-care="hi"]'); await zone('prog'); if(await note()) fail('(e) the first visit\'s card came back');
    await p.evaluate(() => { STORE.profiles[0].created = Date.now() - 21 * 864e5; save(); }); await zone('prog'); if(await note() !== 'due') fail('(e) no note after three weeks: ' + await note());
    await p.click('[data-care="go"]'); if(await p.isHidden('#backup') || await p.textContent('[data-b="last"]') !== 'עוד לא') fail('(e) the note does not lead to the backup');
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-b="save"]')]), file = path.join(OUT, dl.suggestedFilename()); await dl.saveAs(file);
    const text = fs.readFileSync(file, 'utf8'); if(!/^robi-backup-\d{4}-\d\d-\d\d\.txt$/.test(dl.suggestedFilename()) || !/^גיבוי של המשחק/.test(text) || !/ROBI1z?\./.test(text) || /נועה|גל\b/.test(text)) fail('(e) the backup file: ' + dl.suggestedFilename() + ' ' + text.slice(0, 120));
    await p.waitForTimeout(100); if(await p.textContent('[data-b="last"]') !== 'היום') fail('(e) "גובה לאחרונה" after a backup'); await zone('prog'); if(await note()) fail('(e) the note stayed after a backup');
    for(const [d, want, n] of [[1, 'אתמול', ''], [2, 'לפני יומיים', ''], [9, 'לפני 9 ימים', ''], [15, 'לפני 15 יום', 'due']]){ await p.evaluate(d => careSet({ at:Date.now() - d * 864e5 }), d); await zone('prog'); const c = await note(); await zone('move');
      if(c !== n || await p.textContent('[data-b="last"]') !== want) fail(`(e) ${d} days after a backup: ${c} ${await p.textContent('[data-b="last"]')}`); }
    // the file is opened on a device where one child went on playing and the other was changed: nobody goes down, and what the file has comes back
    await p.evaluate(() => { const n = STORE.profiles[0], g = STORE.profiles[1]; n.done['hello-1'] = true; n.stars = 400; n.total = 900; g.stars = 0; g.total = 10; g.words = {}; save(); });
    const pickFile = async (sel, f) => { const [ch] = await Promise.all([p.waitForEvent('filechooser'), p.click(sel)]); await ch.setFiles(f); await p.waitForTimeout(300); };
    await zone('move'); fs.writeFileSync(path.join(OUT, 'other.txt'), 'שלום'); await pickFile('[data-b="open"]', path.join(OUT, 'other.txt')); if(!/קובץ גיבוי של רובי/.test(await p.textContent('[data-b="m"]'))) fail('(e) a wrong file: ' + await p.textContent('[data-b="m"]'));
    await pickFile('[data-b="open"]', file); if(await p.locator('[data-b="m"] [data-pid]').count() !== 2 || !/תצטרף/.test(await p.textContent('[data-b="m"]'))) fail('(e) the list in the file: ' + await p.textContent('[data-b="m"]'));
    const asWas = await byName(p, 'גל'); await p.click('[data-b="m"] [data-x="yes"]'); await p.waitForSelector('.splash');
    const n = JSON.parse(await byName(p, 'נועה')), g = JSON.parse(await byName(p, 'גל')); if(n.stars !== 400 || n.total !== 900 || !n.done['hello-1'] || !n.done['hello-0'] || n.words.cat.s !== 3 || g.stars !== 35 || g.total !== 90 || await p.evaluate(() => STORE.profiles.length) !== 2) fail('(e) after opening the backup: ' + JSON.stringify([n.stars, n.total, n.done, g.stars, g.total]));
    // the one it changed waits in the bin as before it, and comes back from there; to the other it brought nothing new
    if(await bin(p) !== 'join גל 0') fail('(e) the bin after opening the backup: ' + await bin(p));
    await kid(p, 'נועה'); await zone('set'); if(!/שצורף להם קוד/.test(await p.textContent('.binbox .note'))) fail('(e) the bin does not say what its copies are: ' + await p.textContent('.binbox .note'));
    await p.click('.binrow [data-back]'); await p.waitForTimeout(150); if(await byName(p, 'גל') !== asWas || await bin(p) !== 'swap גל 35') fail('(e) back to before the backup: ' + await bin(p));
    // a new device: from the first screen
    await p.evaluate(() => { localStorage.clear(); STORE = { profiles:[], cur:null }; S = null; save(); splash(); }); await p.click('.linkbtn'); await pickFile('.overlay [data-x="file"]', file); await p.click('.overlay [data-x="yes"]'); await p.waitForSelector('.pbtn');
    if((await p.evaluate(() => STORE.profiles.map(x => x.name + x.stars).join())) !== 'נועה310,גל35') fail('(e) the backup on a new device');
    await p.context().close();
    // a phone: the share sheet with the file; closed with nothing chosen, it is not a backup
    const q = await mk({}, () => { window.__share = []; navigator.canShare = o => !!(o && o.files); navigator.share = async o => { window.__share.push(o.files[0].name); if(window.__no){ const e = new Error('x'); e.name = 'AbortError'; throw e; } }; });
    await kids(q, [{ name:'גל', total:5 }]); await kid(q, 'גל'); await q.evaluate(() => { PSEC = 'move'; parents(S.id); window.__no = true; }); await q.click('[data-b="save"]'); await q.waitForTimeout(200); const no = await q.evaluate(() => care().at || 0); await q.evaluate(() => { window.__no = false; }); await q.click('[data-b="save"]'); await q.waitForTimeout(200);
    const sh = await q.evaluate(() => [window.__share.length, care().at > 0].join()); if(no || sh !== '2,true') fail('(e) the share sheet: ' + no + ' ' + sh); await q.context().close(); });

  const SAFARI = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15', IPAD = { viewport:{ width:820, height:1086 }, screen:{ width:820, height:1180 }, userAgent:SAFARI };
  const ios = home => { Object.defineProperty(navigator, 'platform', { get:() => 'MacIntel' }); Object.defineProperty(navigator, 'maxTouchPoints', { get:() => 5 }); if(home) Object.defineProperty(navigator, 'standalone', { get:() => true });
    window.__keep = 0; Object.defineProperty(navigator, 'storage', { get:() => ({ persisted:async () => false, persist:async () => { window.__keep++; return true; } }) }); };
  await check('(f) an iPad in Safari', async () => {
    const p = await mk(IPAD, ios, false); if(await p.evaluate(() => window.__keep)) fail('(f) the browser is asked to keep data with no child here');
    if(await p.locator('.plist .btn-sun').count()) fail('(f) the way in from Safari shows in Safari itself');
    await kids(p, [Object.assign({ name:'נועה' }, rich)]); if(await p.evaluate(() => window.__keep) !== 1) fail('(f) the browser was not asked to keep the data'); await kid(p, 'נועה'); if(await p.evaluate(() => window.__keep) !== 1) fail('(f) asked twice');
    const zone = sec => p.evaluate(sec => { PSEC = sec; parents(S.id); }, sec), card = () => p.evaluate(() => { const c = document.querySelector('.hcard'); return c ? [c.open, !c.hidden, c.querySelectorAll('.hsteps li svg').length, document.querySelectorAll('.carenote').length].join() : 'none'; });
    await zone('prog'); if(await card() !== 'true,true,3,0') fail('(f) the home screen card: ' + await card()); await p.screenshot({ path:path.join(OUT, 'home-card.png') });
    if(!/נפתח ריק/.test(await p.textContent('.hwarn'))) fail('(f) no word that the new icon opens empty');
    await p.click('[data-h="copy"]'); await p.waitForTimeout(300); const code = await p.$eval('[data-h="out"]', t => t.value); if(!/^ROBI1z?\./.test(code) || !(await p.textContent('[data-h="m"]'))) fail('(f) the code of the card');
    await p.evaluate(() => { document.querySelector('.parents').scrollTop = 1e5; }); const low = await p.evaluate(() => document.querySelector('.parents').scrollTop); await p.click('[data-h="shut"]'); const top = await p.evaluate(() => document.querySelector('.parents').scrollTop); if(low < 100 || top) fail(`(f) after closing the card the report is not at its top: ${low} -> ${top}`); if(!await p.isHidden('.hcard')) fail('(f) the card did not close'); await zone('prog'); if(!await p.isHidden('.hcard')) fail('(f) the closed card came back'); await zone('move'); if(await card() !== 'false,true,3,1') fail('(f) the closed card does not wait in "גיבוי ומעבר": ' + await card());
    await p.context().close();
    // the new icon: nobody here, a big way in, and the code brings everyone; with a child here it is the small link again
    const q = await mk(IPAD, ios, true), b = q.locator('.plist .btn-sun'); if(!/שיחקתם כבר בספארי\?/.test(await b.textContent()) || await q.evaluate(() => document.querySelector('.plist .btn') !== document.querySelector('.plist .btn-sun'))) fail('(f) no way in on the new icon'); await q.screenshot({ path:path.join(OUT, 'home-first.png') });
    // a parent who comes from another phone or tablet finds the words the instructions there name, under it, and a box that does not speak of Safari
    if(await q.locator('.plist .linkbtn').count() !== 1 || await q.textContent('.plist .linkbtn') !== 'עוברים ממכשיר אחר?') fail('(f) the new icon has no "עוברים ממכשיר אחר?"'); else { await q.click('.plist .linkbtn'); const o = await q.textContent('.overlay'); if(!/עוברים מכשיר/.test(o) || /ספארי/.test(o) || !await q.$('.overlay [data-x="in"]')) fail('(f) the box of another device: ' + o.slice(0, 80)); await q.click('#x-close'); }
    await b.click(); await q.fill('.overlay [data-x="in"]', code); await q.click('.overlay [data-x="get"]'); await q.waitForTimeout(200); await q.click('.overlay [data-x="yes"]'); await q.waitForSelector('.pbtn'); if(!await byName(q, 'נועה') || await q.locator('.plist .btn-sun').count()) fail('(f) the code on the new icon');
    await kid(q, 'נועה'); await q.evaluate(() => { PSEC = 'prog'; parents(S.id); }); if(await q.$('.hcard')) fail('(f) the card shows in the game of the home screen'); await q.context().close();
    // other browsers on an iPad, and a computer, get no card
    for(const [ua, f] of [[SAFARI.replace('Version/17.5', 'CriOS/126.0'), ios], [SAFARI, null]]){ const o = await mk(Object.assign({}, IPAD, { userAgent:ua }), f, false); await kids(o, [{ name:'גל' }]); await o.evaluate(() => { S = STORE.profiles[0]; parents(S.id); }); if(await o.$('.hcard')) fail('(f) the card shows outside Safari: ' + ua); await o.context().close(); }
  });

  await browser.close();
  console.log(errs.length ? errs.join('\n') : 'safe ok');
  process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
