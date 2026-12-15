/* Time with Robi: each tap or key adds the time since the last one, at most 30 s. In a lesson it is learning time (days[].lm) and app time
   (days[].app); on the map, in games and in slime app time only; the parents' zone, its gate and the player list count for nobody; a hidden
   page adds nothing; on the update day the lessons from before it stay in the day's learning minutes. The break reminder counts lesson minutes only. The parents' zone shows learning minutes "out of" app minutes.
   A fake clock: Date.now() runs ahead on demand.   Usage: node time.js   ("time ok" at the end) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const GAME = 'file://' + path.join(__dirname, '..', 'robi', 'index.html');
const OUT = path.join(__dirname, 'out', 'time'); fs.mkdirSync(OUT, { recursive:true });
const errs = [], fail = m => errs.push(m);
const BREAK = '🔋 רובי צריך להיטען', SEC = 1000, MIN = 60000;

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport:{ width:360, height:740 }, deviceScaleFactor:1, isMobile:true, hasTouch:true });
  await ctx.addInitScript(() => { const real = Date.now.bind(Date); let off = 0; Date.now = () => real() + off; window.__adv = ms => { off += ms; };
    window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
    const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => []; ss.speak = u => setTimeout(() => u.onend && u.onend(), 10); ss.cancel = () => {}; } });
  const p = await ctx.newPage();
  p.on('pageerror', e => fail('pageerror: ' + e.message));
  p.on('console', m => { if(m.type()==='error' && !/Fetch API cannot load file:.*\/voice\//.test(m.text()) && !/\/voice\/he\.js$/.test(m.location().url)) fail('console: ' + m.text()); });
  const check = async (what, f) => { try{ await f(); }catch(e){ fail(`${what}: stopped: ${e.message.split('\n')[0]}`); } };
  const wait = ms => p.waitForTimeout(ms || 100);
  const adv = ms => p.evaluate(ms => window.__adv(ms), ms);
  const tap = () => p.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent('pointerdown', { bubbles:true })));
  // every day's learning and app time of the current child, and the sitting's lesson time
  const now = () => p.evaluate(() => { let lm = 0, app = 0; Object.values(S.days).forEach(d => { lm += d.lm || 0; app += d.app || 0; });
    return { lm, app, lms:(SITTING[S.id] || {}).lms || 0 }; });
  const near = (got, want, what) => { if(Math.abs(got - want) > 1500) fail(`${what}: ${Math.round(got / 100) / 10} s (want ${want / SEC} s)`); };
  // taps `n` times, `gap` ms apart (fake time): what was added to lm, app and the sitting's lesson time
  const taps = async (n, gap) => { await tap(); const a = await now(); for(let i = 0; i < n; i++){ await adv(gap); await tap(); } const b = await now();
    return { lm:b.lm - a.lm, app:b.app - a.app, lms:b.lms - a.lms }; };
  const lesson = () => p.evaluate(() => { runMath(mathPath(S.grade)[0]); return !!L && !!L.start; });
  // the last item is answered: the celebration, then "ממשיכים": is the break reminder on screen?
  const finish = async () => { await p.evaluate(() => { L.i = L.items.length; L.missed = []; nextItem(); }); await p.waitForSelector('.celebrate #cont');
    await wait(200); await p.click('.celebrate #cont'); await wait(300);
    const brk = await p.evaluate(B => [...document.querySelectorAll('.overlay h2')].some(h => h.textContent === B), BREAK);
    if(brk) await p.screenshot({ path:path.join(OUT, 'break.png') });
    await p.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.remove()); L = null; hub(); }); await wait(); return brk; };
  const child = (o) => p.evaluate(o => { const q = newProfile(Object.assign({ gender:'m', grade:2, fav:'ball', tips:Object.assign({ tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true,
      cele:true, mtabs:true, v143:true }, coachMarks()) }, o)); STORE.profiles.push(q); save(); return q.id; }, o);
  const enter = async id => { await p.evaluate(() => splash()); await wait(); await p.locator(`.pbtn`).filter({ hasText:await p.evaluate(id => STORE.profiles.find(x => x.id === id).name, id) }).first().click();
    await p.waitForSelector('.hub'); await wait(); };

  await p.goto(GAME); await p.evaluate(() => { localStorage.clear(); STORE = { profiles:[], cur:null }; save(); }); await p.reload(); await wait(300);
  const A = await child({ name:'דני' });

  await check('the player list', async () => {
    await p.evaluate(() => splash()); await wait();
    for(let i = 0; i < 5; i++){ await adv(10 * SEC); await tap(); }
    await enter(A);
    const t = await now(); if(t.lm || t.app) fail(`taps on the player list added ${JSON.stringify(t)}`);
  });

  await check('a lesson', async () => {
    if(!await lesson()) return fail('no lesson started');
    let d = await taps(2, 10 * SEC); near(d.lm, 20 * SEC, 'a lesson, 2 taps 10 s apart: learning time'); near(d.app, 20 * SEC, 'a lesson, 2 taps 10 s apart: app time'); near(d.lms, 20 * SEC, 'the sitting\'s lesson time');
    d = await taps(1, 2 * MIN); near(d.lm, 30 * SEC, 'a 2-minute pause in a lesson: learning time'); near(d.app, 30 * SEC, 'a 2-minute pause: app time');
    await finish();
  });

  await check('the map and slime', async () => {
    await p.evaluate(() => mathMap(S.grade)); await wait();
    let d = await taps(3, 10 * SEC); near(d.lm, 0, 'the map: learning time'); near(d.app, 30 * SEC, 'the map: app time');
    await p.evaluate(() => slimeLab(hub)); await wait(300);
    d = await taps(2, 10 * SEC); near(d.lm, 0, 'slime taps: learning time'); near(d.app, 20 * SEC, 'slime taps: app time');
    // a 60-second drag: one pointerdown, then the finger moves every second
    await tap(); const a = await now();
    for(let i = 0; i < 60; i++){ await adv(SEC); await p.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent('pointermove', { bubbles:true }))); }
    const b = await now(); if(b.lm !== a.lm) fail('a slime drag added learning time');
    if(b.app - a.app < 50 * SEC || b.app - a.app > 61 * SEC) fail(`a 60-second slime drag added ${(b.app - a.app) / SEC} s of app time`);
    await p.evaluate(() => hub()); await wait();
  });

  await check('the parents\' zone and a hidden page', async () => {
    await tap(); const a = await now();
    await p.evaluate(id => parents(id), A); await wait(300);
    for(let i = 0; i < 4; i++){ await adv(10 * SEC); await tap(); }
    await p.evaluate(() => hub()); await wait(); await tap();
    let b = await now(); if(b.app !== a.app || b.lm !== a.lm) fail(`taps in the parents' zone added ${(b.app - a.app) / SEC} s`);
    // hidden for 10 minutes, then back: nothing
    await tap(); const c = await now();
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get:() => true, configurable:true }); document.dispatchEvent(new Event('visibilitychange', { bubbles:true })); });
    await adv(10 * MIN);
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get:() => false, configurable:true }); document.dispatchEvent(new Event('visibilitychange', { bubbles:true })); });
    await tap(); b = await now(); if(b.app - c.app > 1500) fail(`10 hidden minutes added ${(b.app - c.app) / SEC} s`);
  });

  // the parental gate (the sum before the parents' zone): a parent typing the answer slowly adds nothing to the child
  await check('the parental gate', async () => {
    await p.evaluate(() => hub()); await wait(); await tap(); const a = await now();
    await p.evaluate(() => parentGate()); await p.waitForSelector('#ga');
    const ans = await p.evaluate(() => { const m = document.querySelector('#gf p[dir="ltr"]').textContent.match(/(\d+) × (\d+)/); return String(m[1] * m[2]); });
    await adv(20 * SEC); await p.click('#ga');
    for(const ch of ans){ await adv(20 * SEC); await p.locator('#ga').press(ch); }
    await adv(20 * SEC); await p.locator('#ga').press('Enter'); await p.waitForSelector('.parents');
    const b = await now(); if(b.app !== a.app || b.lm !== a.lm) fail(`the parental gate added ${(b.app - a.app) / SEC} s of app time`);
    await p.evaluate(() => hub()); await wait();
  });

  // the update day: lessons played earlier today in the old version (ms only, no lm) stay in today's learning minutes
  await check('the update day', async () => {
    const C = await child({ name:'גיל' }); await p.evaluate(C => { STORE.profiles.find(x => x.id === C).days[today()] = { lessons:2, ms:20 * 60000 }; save(); }, C); await enter(C);
    await lesson(); await taps(6, 30 * SEC); await finish();
    const r = await p.evaluate(() => { const d = S.days[today()]; PSEC = 'prog'; parents(S.id); const bar = document.querySelector('.pd-bars .col.today');
      return { d, min:pdMin(d), bar:bar && bar.dataset.v }; });
    if(r.min < 23 || !/^2\d דקות, 3 שיעורים$/.test(r.bar || '')) fail('the update day: ' + JSON.stringify(r));
    await p.evaluate(() => hub()); await wait();
  });

  // the break reminder (breakMin 15): lesson minutes only, once a sitting
  await check('the break reminder', async () => {
    const B = await child({ name:'רון' }); await enter(B);
    await lesson(); await taps(9, 20 * SEC); if(await finish()) fail('the break reminder after 3 lesson minutes');
    await p.evaluate(() => slimeLab(hub)); await wait(200); await taps(60, 20 * SEC); await p.evaluate(() => hub()); await wait();
    const t = await now(); if(t.lms > 3.2 * MIN) fail(`20 minutes in slime counted as lesson time: ${t.lms / MIN} min`);
    await lesson(); await taps(1, 10 * SEC); if(await finish()) fail('the break reminder after 3 lesson minutes and 20 minutes in slime');
    await lesson(); await taps(36, 20 * SEC); if(!await finish()) fail(`no break reminder after 15 lesson minutes (${(await now()).lms / MIN} min)`);
    await lesson(); await taps(3, 20 * SEC); if(await finish()) fail('the break reminder showed twice');
  });

  // the parents' zone: learning minutes, out of app minutes when every practice day has them; an old day with its minutes, a lighter bar
  await check('the parents\' tiles', async () => {
    const tile = async days => p.evaluate(days => { const k = o => { const d = new Date(); d.setDate(d.getDate() - o); return pdKey(d); };
        const q = newProfile({ name:'בדיקה', grade:3, fav:'ball', tips:{ tour:true, gift:true, v143:true } }); q.days = Object.fromEntries(days.map(([o, r]) => [k(o), r]));
        STORE.profiles.push(q); save(); PSEC = 'prog'; parents(q.id);
        const t = [...document.querySelectorAll('.pd-tile')].find(t => t.querySelector('.l').textContent === 'דקות למידה השבוע');
        return { v:t && t.querySelector('.v').textContent, d:t && (t.querySelector('.d') || {}).textContent, old:[...document.querySelectorAll('.pd-bars .col i.old')].length,
          bars:[...document.querySelectorAll('.pd-bars .col')].map(c => c.dataset.v), note:(document.querySelector('.pd-tnote') || {}).textContent || '' }; }, days);
    let t = await tile([[0, { lessons:1, ms:9 * MIN, lm:6 * MIN, app:9 * MIN }], [1, { lessons:1, ms:3 * MIN, lm:4 * MIN, app:12 * MIN }]]);
    if(t.v !== '10' || t.d !== 'מתוך 21 דקות באפליקציה') fail('two days with app time: ' + JSON.stringify(t));
    if(t.old || /עמודה בהירה/.test(t.note)) fail('a lighter bar or its note without an old day');
    if(!/זמן למידה: רק בתוך שיעורים/.test(t.note)) fail('the time note: ' + t.note);
    await p.screenshot({ path:path.join(OUT, 'parents-app.png') });
    t = await tile([[0, { lessons:1, ms:MIN, lm:45 * SEC, app:70 * SEC }]]);
    if(t.v !== '1' || t.d !== 'מתוך דקה אחת באפליקציה') fail('one minute: ' + JSON.stringify(t));
    t = await tile([[0, { lessons:1, ms:9 * MIN, lm:6 * MIN, app:9 * MIN }], [2, { lessons:1, ms:5 * MIN }]]);
    if(t.v !== '11' || /באפליקציה/.test(t.d)) fail('a day from before the update: ' + JSON.stringify(t));
    if(t.old !== 1 || !t.bars.includes('5 דקות, שיעור אחד') || !/עמודה בהירה/.test(t.note)) fail('the old day\'s bar: ' + JSON.stringify(t));
    await p.evaluate(() => { const el = document.querySelector('.pd-bars'); if(el) el.scrollIntoView({ block:'center' }); }); await wait(200);
    await p.screenshot({ path:path.join(OUT, 'parents-old-day.png') });
    // a day with app time only (games, no lesson) is not a practice day
    t = await tile([[0, { lessons:0, ms:0, app:5 * MIN }], [10, { lessons:1, ms:5 * MIN, lm:4 * MIN, app:6 * MIN }]]);
    if(t.v !== '0' || /באפליקציה/.test(t.d)) fail('a day with app time only: ' + JSON.stringify(t));
  });

  // what the parents read: the privacy page and the parents' zone say that the time in the app is kept too; the Hebrew read-aloud
  // setting says that it reads the hint and the answer after a mistake (the parent decides from it, decision 8)
  await check('what the parents read', async () => {
    const pv = fs.readFileSync(path.join(__dirname, '..', 'robi', 'privacy.html'), 'utf8');
    if(!/זמן הלמידה, הזמן באפליקציה/.test(pv) || !/learning time, time in the app/.test(pv)) fail('privacy.html does not say that the time in the app is kept');
    const t = await p.evaluate(() => { parents(S.id); return { he:document.querySelector('label[for="s-heaudio"] small').textContent,
      more:[...document.querySelectorAll('[data-s="more"] .note')].map(n => n.textContent).join(' ') }; });
    if(!/אחרי טעות בחשבון רובי מקריא גם את הרמז ואת התשובה/.test(t.he)) fail('the read-aloud setting: ' + t.he);
    if(!/הזמן באפליקציה/.test(t.more)) fail('the parents\' zone does not say that the time in the app is kept');
    await p.evaluate(() => hub()); await wait();
  });

  await browser.close();
  console.log(errs.length ? errs.join('\n') : 'time ok');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
