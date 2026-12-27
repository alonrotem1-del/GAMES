/* The maths map with tracks: from grade ב׳ a warm-up comes first, then two tracks (numbers; shapes and measures), each opening its next stage
   as the one before is done. A new child, the warm-up gate (WARM_GATE stages, read from the game), the grade-ה׳ veteran, old saves and
   their migration, "continue" taking turns, the grade chips, two children's tabs, the boys' old saves, the parents' report, spoken help, and
   the maths stickers in the album: every challenge's sticker has its place, for a child who won it long ago too, and Back leads to the map it came from.
   Screenshots at 360x740 land in tests/out/math-map/.   Usage: node math-map.js   ("math map ok" at the end) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const GAME = 'file://' + path.join(__dirname, '..', 'robi', 'index.html');
const OUT = path.join(__dirname, 'out', 'math-map'); fs.mkdirSync(OUT, { recursive:true });
const errs = [], fail = m => errs.push(m);
const LATER = 'נפתח בהמשך', GATE_END = 'אחרי החימום נפתחים שני מסלולים: מספרים, וצורות ומדידות.', END = 'כל שלב שמסיימים פותח את השלב הבא.';
const LOCK_WARM = 'קודם עושים את שלב החימום הפתוח 🔥', LOCK_GATE = 'קודם מסיימים את החימום 🔥', LOCK_NEXT = 'קודם עושים את השלב הפתוח שלפניו';
// the celebration under the stars: the gate opens the tracks (said without emoji and with no lone "ו-"); the whole warm-up done once the
// tracks are open (a veteran's, or after the gate): no "now open"
const OPENED = 'כל הכבוד על החימום! עכשיו נפתחו שני מסלולים: 🔢 מספרים ו-📐 צורות ומדידות.', OPENED_SAID = 'כל הכבוד על החימום! עכשיו נפתחו שני מסלולים: מספרים, וצורות ומדידות.';
const FINISHED_OPEN = 'סיימת את החימום! עכשיו נפתחו שני מסלולים: 🔢 מספרים ו-📐 צורות ומדידות.', FINISHED = 'סיימת את כל החימום! 🔥', FINISHED_SAID = 'סיימת את כל החימום!';
const MTABS = 'יש עכשיו שני מסלולים: מספרים, וצורות ומדידות. לוחצים כאן למעלה כדי לעבור ביניהם.';
const SEEN = { tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true };      // tips already seen (not mtabs, not v143: no coaching)

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport:{ width:360, height:740 }, deviceScaleFactor:1, isMobile:true, hasTouch:true });
  await ctx.addInitScript(() => { window.__spoken = []; window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
    const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => [{name:'Carmit', lang:'he-IL'}, {name:'Samantha', lang:'en-US'}];
      ss.speak = u => { window.__spoken.push(u.lang + ': ' + u.text); setTimeout(() => u.onend && u.onend(), 15); }; ss.cancel = () => {}; } });
  const p = await ctx.newPage();
  p.on('pageerror', e => fail('pageerror: ' + e.message));
  p.on('console', m => { if(m.type()==='error' && !/Fetch API cannot load file:.*\/voice\//.test(m.text()) && !/\/voice\/he\.js$/.test(m.location().url)) fail('console: ' + m.text()); });
  const check = async (what, f) => { try{ await f(); }catch(e){ fail(`${what}: stopped: ${e.message.split('\n')[0]}`); } };
  const wait = ms => p.waitForTimeout(ms || 150);
  /* what the map shows: every stage (its id, open or locked, the current one, done), every world (title, locked, progress), the end text,
     the tab, the tips, and where the warm-up world is (before or after the end text) */
  const look = () => p.evaluate(() => ({
    nodes: [...document.querySelectorAll('#map .wnode')].map(b => ({ id:b.dataset.id, lock:b.classList.contains('lock'), cur:b.classList.contains('cur'), done:b.classList.contains('done') })),
    worlds: [...document.querySelectorAll('#map .world')].map(s => ({ title:s.querySelector('h2').textContent, locked:s.classList.contains('locked'), prog:s.querySelector('.wpr').textContent })),
    end: (document.querySelector('#map .mapend') || {}).textContent, curnode:document.querySelectorAll('#curnode').length, curs:document.querySelectorAll('#map .wnode.cur').length,
    here:document.querySelectorAll('#map .here').length, cid:(document.getElementById('curnode') || {dataset:{}}).dataset.id,
    tab:(document.querySelector('.mtabs button.on') || {dataset:{}}).dataset.t, tabs:[...document.querySelectorAll('.mtabs button')].map(b => b.textContent),
    tip:(document.querySelector('.tour-tip .tour-line') || {}).textContent || '',
    warmFirst:(() => { const w = [...document.querySelectorAll('#map .world')].find(s => /חימום/.test(s.querySelector('h2').textContent)), e = document.querySelector('#map .mapend');
      return !w ? null : !!(w.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING); })(), L:!!L }));
  const open = m => m.nodes.filter(n => !n.lock).map(n => n.id);
  const same = (a, b) => [...a].sort().join() === [...b].sort().join();
  const st = g => p.evaluate(g => { const s = mathState(g); return { warm:s.warm.map(n => n.id), num:s.T.num.map(n => n.id), geo:s.T.geo.map(n => n.id), gate:s.gate,
    next:{ warm:s.next.warm && s.next.warm.id, num:s.next.num && s.next.num.id, geo:s.next.geo && s.next.geo.id }, nx:(mathNext(g) || {}).id }; }, g);
  const map = async (g, t) => { await p.evaluate(([g, t]) => { if(typeof tipClose==='function') tipClose(); if(t) MTAB[S.id + ':' + g] = t; mathMap(g); }, [g, t]); await wait(); return look(); };
  const tab = async t => { await p.evaluate(() => typeof tipClose==='function' && tipClose()); await p.click(`.mtabs [data-t="${t}"]`); await wait(); return look(); };
  const tap = async id => { await p.evaluate(() => typeof tipClose==='function' && tipClose()); await p.locator(`#map .wnode[data-id="${id}"]`).click(); await wait(250);
    return p.evaluate(() => ({ L:!!L, id:L && L.node.id, map:!!document.getElementById('map'), toast:[...document.querySelectorAll('.toast.try.show')].map(t => t.textContent).pop() || '' })); };
  const finish = async () => { await p.evaluate(() => { L.i = L.items.length; L.missed = []; nextItem(); }); await p.waitForSelector('.celebrate'); await wait(300);
    return p.evaluate(() => ({ opened:(document.querySelector('.celebrate .opened') || {}).textContent || '' })); };
  const leaveCele = g => p.evaluate(g => { document.querySelectorAll('.overlay').forEach(o => o.remove()); L = null; mathMap(g); }, g);
  const done = (ids, g) => p.evaluate(([ids, g]) => { ids.forEach(id => S.math.done[id] = true); save(); if(g) mathMap(g); }, [ids, g]);
  /* a saved store written as an old version would (no math.v), then the page reloads and enters the first player from the list */
  const oldSave = async (list, enter) => {
    await p.evaluate(list => { const ps = list.map(o => { const q = Object.assign(newProfile({ name:o.name, gender:o.gender || 'm', grade:o.grade, fav:'ball', tips:o.tips }), { lastSubj:o.lastSubj });
        if(!o.v) delete q.math.v; else q.math.v = o.v; q.math.done = Object.fromEntries((o.done || []).map(x => [x, true])); if(o.rate) q.rate = o.rate; return q; });
      const j = JSON.stringify({ profiles:ps, cur:ps[0].id }); localStorage.setItem(KEY, j); STORE = JSON.parse(j); S = null; }, list);      // S = null: the reload does not save over it
    await p.reload(); await wait(300);
    if(enter !== false){ await p.locator('.pbtn').nth(enter || 0).click(); await p.waitForSelector('.hub'); await wait(); }
  };
  const GATE = await (async () => { await p.goto(GAME); await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(250); return p.evaluate(() => WARM_GATE); })();

  /* a new grade-3 boy who already saw the tour and the tips, entered from the player list */
  await p.evaluate(SEEN => { const q = newProfile({ name:'דני', gender:'m', grade:3, fav:'ball', tips:Object.assign({}, SEEN) }); STORE = { profiles:[q], cur:q.id }; save(); }, SEEN);
  await p.reload(); await wait(250); await p.click('.pbtn'); await p.waitForSelector('.hub');

  // (a) a new child in every grade: from ב׳ only the first warm-up stage is open, the tracks wait; in א׳ the first stage of each track
  await check('(a) a new child', async () => {
    for(const g of [2, 3, 4, 5, 6, 1]){
      await p.evaluate(() => mathMap(3)); await wait(); await p.click(`.gchips [data-g="${g}"]`); await wait();
      const s = await st(g), m = await look();
      if(m.tabs.length !== 2 || !/^🔢 מספרים0\/\d+$/.test(m.tabs[0]) || !/^📐 צורות ומדידות0\/\d+$/.test(m.tabs[1])) fail(`(a) grade ${g}: the tabs read ${JSON.stringify(m.tabs)}`);
      if(m.curnode !== 1 || m.curs !== 1 || m.here !== 1) fail(`(a) grade ${g}: ${m.curnode} #curnode, ${m.curs} .cur, ${m.here} Robi (want one each)`);
      if(g === 1){
        if(m.tab !== 'num' || !same(open(m), ['m-g1.count']) || m.cid !== 'm-g1.count') fail(`(a) grade 1, numbers: open ${open(m)} current ${m.cid}`);
        if(m.tip !== MTABS) fail(`(a) grade 1 (no warm-up): the tabs tip did not show: "${m.tip}"`);
        await p.screenshot({ path:path.join(OUT, 'new-grade1-num.png') });
        const t = await tab('geo');
        if(!same(open(t), ['m-g1.shape']) || t.cid !== 'm-g1.shape' || t.curnode !== 1) fail(`(a) grade 1, shapes: open ${open(t)} current ${t.cid}`);
        if(t.tip) fail('(a) the tabs tip showed again on the next render');
        await p.screenshot({ path:path.join(OUT, 'new-grade1-geo.png') });
        continue;
      }
      if(!same(open(m), [s.warm[0]]) || m.cid !== s.warm[0]) fail(`(a) grade ${g}: open ${open(m)} (want only ${s.warm[0]}), current ${m.cid}`);
      if(m.worlds[0].prog !== '0/' + s.warm.length || m.worlds[0].locked) fail(`(a) grade ${g}: the warm-up world shows "${m.worlds[0].prog}"`);
      if(m.worlds.slice(1).some(w => !w.locked || w.prog !== LATER)) fail(`(a) grade ${g}: a track world is not "${LATER}"`);
      if(m.nodes.length !== s.warm.length + s.num.length) fail(`(a) grade ${g}: the numbers tab has ${m.nodes.length} stages`);
      if(m.end !== GATE_END) fail(`(a) grade ${g}: the end text is "${m.end}"`);
      if(m.tip) fail(`(a) grade ${g}: the tabs tip showed while the warm-up holds the tracks`);
      const g2 = await tab('geo'); if(g2.nodes.length !== s.warm.length + s.geo.length || g2.curnode !== 1 || g2.cid !== s.warm[0] || !g2.warmFirst) fail(`(a) grade ${g}: the shapes tab ` + JSON.stringify({ n:g2.nodes.length, cid:g2.cid }));
      if(g === 2 || g === 5){ await p.screenshot({ path:path.join(OUT, `new-grade${g}-geo.png`) }); await tab('num'); await p.screenshot({ path:path.join(OUT, `new-grade${g}-num.png`) }); }
      // a tap on a locked track stage, and on a locked warm-up stage: the message, and nothing starts
      for(const [id, want] of [[s.num[0], LOCK_GATE], [s.warm[1], LOCK_WARM]]){
        await map(g, 'num'); const r = await tap(id);
        if(r.L || !r.map) fail(`(a) grade ${g}: a tap on locked ${id} started something`);
        if(r.toast !== want) fail(`(a) grade ${g}: a tap on locked ${id} showed "${r.toast}", not "${want}"`);
        if(g === 3 && id === s.num[0]) await p.screenshot({ path:path.join(OUT, 'locked-toast.png') });
      }
      await p.evaluate(g => { delete MTAB[S.id + ':' + g]; }, g);
    }
  });

  // (b) the first warm-up stage, played through the map: it shows done, and the second stage is current
  await check('(b) the first warm-up stage', async () => {
    const s = await st(3); await map(3);
    const r = await tap(s.warm[0]); if(r.id !== s.warm[0]) return fail(`(b) the open stage started "${r.id}"`);
    await finish(); await p.click('#cont'); await p.waitForSelector('#map'); await wait();
    const m = await look();
    if(!same(open(m), s.warm.slice(0, 2)) || !m.nodes[0].done || m.cid !== s.warm[1] || m.curnode !== 1) fail(`(b) after the first stage: open ${open(m)}, current ${m.cid}`);
    if(m.worlds[0].prog !== '1/' + s.warm.length) fail(`(b) the warm-up world shows "${m.worlds[0].prog}"`);
  });

  // (c) the warm-up opens the tracks: the stage that reaches WARM_GATE is played through the map; the celebration says so; each tab's current
  // stage is its first stage; the tabs tip shows once. Then the rest of the warm-up and its challenge: the warm-up moves under the tracks
  await check('(c) the warm-up opens the tracks', async () => {
    const s = await st(3), gate = Math.min(GATE, s.warm.length);
    await p.evaluate(() => { delete S.tips.mtabs; });
    await done(s.warm.slice(1, gate - 1)); await map(3, 'num');
    const r = await tap(s.warm[gate - 1]); if(r.id !== s.warm[gate - 1]) return fail(`(c) stage ${gate} of the warm-up did not start: ${r.id}`);
    await p.evaluate(() => { S.settings.heAudio = true; Object.assign(S.tips, coachMarks()); window.__spoken = []; });      // read aloud, with no first-time line before it
    const c = await finish(), want = gate === s.warm.length ? FINISHED_OPEN : OPENED; await wait(1000);
    if(c.opened !== want) fail(`(c) the celebration line is "${c.opened}" (want "${want}")`);
    const said = await p.evaluate(() => window.__spoken.filter(x => x.startsWith('he')).map(x => x.slice(7)));
    if(gate < s.warm.length && !said.includes(OPENED_SAID)) fail('(c) the line said when the tracks open: ' + JSON.stringify(said));
    if(said.some(x => /ו- |[🔢📐]/u.test(x))) fail('(c) a spoken line with a lone "ו-" or an emoji: ' + JSON.stringify(said));
    await p.evaluate(() => { S.settings.heAudio = false; });
    await p.screenshot({ path:path.join(OUT, 'tracks-open-celebration.png') });
    await p.click('#cont'); await p.waitForSelector('#map'); await wait(300);
    let m = await look(); const s2 = await st(3);
    if(s2.gate) fail('(c) the warm-up still holds the tracks');
    if(m.tip !== MTABS) fail(`(c) the tabs tip did not show: "${m.tip}"`);
    await p.screenshot({ path:path.join(OUT, 'tracks-open-tip.png') });
    if(m.tab !== 'num' || m.cid !== s.num[0] || m.curnode !== 1) fail(`(c) numbers tab: current ${m.cid} (want ${s.num[0]})`);
    if(!same(open(m), s.warm.slice(0, gate + 1).concat(s.num[0]))) fail(`(c) numbers tab: open ${open(m)}`);
    m = await tab('geo');
    if(m.cid !== s.geo[0] || m.curnode !== 1) fail(`(c) shapes tab: current ${m.cid} (want ${s.geo[0]})`);
    if(m.tip) fail('(c) the tabs tip showed again on the next render');
    if(m.warmFirst !== true) fail('(c) the warm-up (not finished) is not on top');
    await done(s.warm.filter(id => !/-x$/.test(id)), 3); await map(3, 'num');
    const x = s.warm[s.warm.length - 1], r2 = await tap(x); if(r2.id !== x) return fail(`(c) the warm-up challenge did not start: ${r2.id}`);
    const c2 = await finish(); if(gate < s.warm.length && c2.opened !== FINISHED) fail(`(c) the warm-up challenge: the celebration line is "${c2.opened}"`);
    await p.screenshot({ path:path.join(OUT, 'warmup-finished-celebration.png') });
    await leaveCele(3); await wait(); m = await look();
    if(m.warmFirst !== false) fail('(c) the finished warm-up is not under the track worlds');
    if(m.cid !== s.num[0] || m.curnode !== 1) fail(`(c) after the warm-up: current ${m.cid}`);
    await p.evaluate(() => { const m = document.getElementById('map'); m.style.scrollBehavior = 'auto'; m.scrollTop = m.scrollHeight; }); await wait();
    await p.screenshot({ path:path.join(OUT, 'warmup-review-at-bottom.png') });
  });

  // (f) "continue" takes turns: in grade ג׳ after the warm-up, the hub suggests numbers, shapes, numbers, shapes
  await check('(f) continue takes turns', async () => {
    const seq = [];
    for(let i = 0; i < 4; i++){
      await p.evaluate(() => { S.lastSubj = 'ma'; hub(); }); await p.waitForSelector('#h-go'); await p.evaluate(() => typeof tipClose==='function' && tipClose());
      await p.click('#h-go'); await wait(250);
      const n = await p.evaluate(() => L && { id:L.node.id, track:L.node.track }); if(!n) return fail('(f) the hub button started nothing');
      seq.push(n.track); await finish(); await leaveCele(3);
    }
    if(seq.join() !== 'num,geo,num,geo') fail('(f) continue: ' + seq.join());
  });

  // (g) the grade chips: another grade follows the same rules for that grade's own progress; two children in one grade keep their own tab
  await check('(g) grade chips and tabs', async () => {
    const s5 = await st(5); let m = await map(3); await p.click('.gchips [data-g="5"]'); await wait(); m = await look();
    if(!same(open(m), [s5.warm[0]])) fail(`(g) grade 5 for a grade-3 child: open ${open(m)}`);
    const s4 = await st(4); await done(['m-g4.big']); m = await map(4, 'num');
    if(!same(open(m), ['m-g4.big', s4.warm[0], 'm-g4.vmul'])) fail(`(g) grade 4 with m-g4.big done (a veteran there): open ${open(m)}`);
    await p.evaluate(() => { S.math.done = Object.fromEntries(Object.entries(S.math.done).filter(([k]) => k !== 'm-g4.big')); save(); });
    // a second grade-3 child: her own tab
    await p.evaluate(SEEN => { const q = newProfile({ name:'נועה', gender:'f', grade:3, fav:'ball', tips:Object.assign({ mtabs:true }, SEEN) }); mathPath(3).filter(n => n.track === 'warm').forEach(n => q.math.done[n.id] = true);
      STORE.profiles.push(q); save(); }, SEEN);
    const A = await p.evaluate(() => S.id); await map(3); await tab('geo');
    await p.evaluate(() => enterProfile(STORE.profiles[1])); await p.waitForSelector('.hub'); m = await map(3);
    if(m.tab !== 'num') fail(`(g) the second child opens on the "${m.tab}" tab (the first child's)`);
    await p.evaluate(A => enterProfile(STORE.profiles.find(x => x.id === A)), A); await p.waitForSelector('.hub'); m = await map(3);
    if(m.tab !== 'geo') fail(`(g) the first child's tab was lost: "${m.tab}"`);
  });

  // (h) the parents' families of the new skills
  await check('(h) families', async () => {
    const f = await p.evaluate(() => ['g1.day','g1.len','g2.solid','g2.tri','g2.dur','g3.dur','g4.comp','g4.units','g4.cal','g5.deg'].map(id => pdFamily(id)).join());
    if(f !== 'measure,measure,geo,geo,measure,measure,geo,measure,measure,geo') fail('(h) families: ' + f);
  });

  // (d) the grade-ה׳ veteran: an old save (no math.v) with stages done out of order on the old open map
  const GIRL = ['m-g5.equiv','m-g5.fracCmp','m-g5.decPV','m-g5.quad','m-g5.area','m-g5a-x'];
  await check('(d) the grade-5 veteran', async () => {
    await oldSave([{ name:'שירה', gender:'f', grade:5, done:GIRL, tips:Object.assign({}, SEEN), lastSubj:'ma' }]);
    const v = await p.evaluate(() => ({ v:S.math.v, saved:JSON.parse(localStorage.getItem(KEY)).profiles[0].math.v, hub:{ sub:document.querySelector('#h-go small').textContent, title:document.querySelector('#h-go b').textContent },
      ring:mathProgress(5), door:document.querySelector('#go-ma').getAttribute('aria-label'), shown:document.querySelector('#go-ma').textContent.replace(/\s+/g, '') }));
    if(v.v !== 2 || v.saved !== 2) fail(`(d) math.v after loading: ${v.v} (saved ${v.saved})`);
    if(v.hub.title !== 'שבר כחלק משלם' || v.hub.sub !== 'ממשיכים במסע · חשבון · חימום') fail('(d) the hub button: ' + JSON.stringify(v.hub));
    if(v.ring.done / v.ring.total < GIRL.length / 22) fail(`(d) the hub ring went back: ${v.ring.done}/${v.ring.total} (was ${GIRL.length}/22)`);
    // the home door shows its name, the 123 mark and a bar; the numbers are for a screen reader
    if(v.door !== `חשבון: ${v.ring.done} מתוך ${v.ring.total} שלבים` || v.shown !== 'חשבון123') fail('(d) the maths door: ' + JSON.stringify([v.door, v.shown]));
    await p.screenshot({ path:path.join(OUT, 'girl-hub.png') });
    for(const t of ['num', 'geo']){
      const m = await map(5, t), s = await st(5), mine = GIRL.filter(id => s[t].includes(id));
      const want = mine.concat('m-g5w.g4.fracPart', t === 'num' ? 'm-g5.fracNL' : 'm-g5.deg');
      if(!same(open(m), want)) fail(`(d) ${t} tab: open ${open(m)} (want ${want})`);
      if(m.nodes.some(n => n.done && n.lock)) fail(`(d) ${t} tab: a done stage is locked`);
      if(m.curnode !== 1 || m.cid !== 'm-g5w.g4.fracPart') fail(`(d) ${t} tab: ${m.curnode} #curnode on ${m.cid}`);
      if(m.warmFirst !== true) fail(`(d) ${t} tab: the warm-up is not drawn above the tracks`);
      if(m.tip && m.tip !== MTABS) fail(`(d) a tip: ${m.tip}`);
      await p.screenshot({ path:path.join(OUT, `girl-${t}.png`) });
    }
    const r = await tap('m-g5w.g4.rect'); if(r.L || r.toast !== LOCK_WARM) fail(`(d) a tap on her second warm-up stage: ${JSON.stringify(r)}`);
    // her tracks were open all along: when she finishes the warm-up review, nothing says they just opened
    const s = await st(5); await done(s.warm.slice(0, -1)); await map(5, 'num');
    await p.evaluate(() => { S.settings.heAudio = true; Object.assign(S.tips, coachMarks()); window.__spoken = []; });
    const x = s.warm[s.warm.length - 1], r2 = await tap(x); if(r2.id !== x) return fail(`(d) her warm-up challenge did not start: ${r2.id}`);
    const c = await finish(); await wait(1000); const said = await p.evaluate(() => window.__spoken.filter(x => x.startsWith('he')).map(x => x.slice(7)));
    if(c.opened !== FINISHED || !said.includes(FINISHED_SAID) || said.some(x => /מסלולים/.test(x))) fail(`(d) the veteran finished the warm-up: "${c.opened}", said ${JSON.stringify(said)}`);
    await p.evaluate(() => { const o = document.querySelector('.celebrate .opened'); if(o) o.scrollIntoView({ block:'center' }); }); await wait(300);
    await p.screenshot({ path:path.join(OUT, 'girl-warmup-finished.png') });
    await p.evaluate(() => { S.settings.heAudio = false; }); await leaveCele(5);
  });

  // (j) the parents' report: three headings with stage counts in grade ה׳, 6 dots a row; two headings in grade א׳
  await check('(j) mathReport', async () => {
    const r = await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = mathReport(S); const g1 = document.createElement('div'); g1.innerHTML = mathReport(Object.assign({}, S, { grade:1 }));
      return { h:[...d.querySelectorAll('h4')].map(x => x.textContent), dots:[...d.querySelectorAll('.lvl')].map(x => x.children.length), h1:[...g1.querySelectorAll('h4')].map(x => x.textContent), note:d.querySelector('.note').textContent }; });
    if(r.h.length !== 3 || !/^🔥 חימום: חזרה מכיתה ד׳/.test(r.h[0]) || !/^🔢 מספרים ופעולות \d+ מתוך 15 שלבים$/.test(r.h[1]) || !/^📐 גאומטריה ומדידות \d+ מתוך 4 שלבים$/.test(r.h[2])) fail('(j) grade 5 headings: ' + JSON.stringify(r.h));
    if(r.dots.some(n => n !== 6)) fail('(j) a row without 6 dots');
    if(r.h1.length !== 2) fail('(j) grade 1 headings: ' + JSON.stringify(r.h1));
    if(!/עד 6/.test(r.note) || !/כולל תיקונים/.test(r.note)) fail('(j) the note: ' + r.note);
  });

  // (e) the migration on load: a grade-ב׳ old save (no math.v); then a new done mark and a reload copy nothing more; grade א׳ gets nothing
  await check('(e) migration', async () => {
    await oldSave([{ name:'רון', grade:2, done:['m-g1.add20'], rate:{ 'm-g1.add20':3 }, tips:SEEN }, { name:'עומר', grade:1, done:['m-g1.add20'], tips:SEEN }]);
    let s = await p.evaluate(() => ({ d:!!S.math.done['m-g2w.g1.add20'], r:S.rate['m-g2w.g1.add20'], v:S.math.v, other:Object.keys(STORE.profiles[1].math.done) }));
    if(!s.d || s.r !== 3 || s.v !== 2) fail('(e) grade 2 after loading: ' + JSON.stringify(s));
    if(s.other.some(k => /^m-g\dw\./.test(k))) fail('(e) the grade-1 child got warm-up marks: ' + s.other);
    await p.evaluate(() => { S.math.done['m-g1.tens'] = true; save(); }); await p.reload(); await wait(300); await p.locator('.pbtn').nth(0).click(); await p.waitForSelector('.hub');
    s = await p.evaluate(() => ({ d:!!S.math.done['m-g2w.g1.tens'], v:S.math.v }));
    if(s.d || s.v !== 2) fail('(e) the migration ran again after a reload: ' + JSON.stringify(s));
  });

  // (i) the boys' old saves: stages that moved to a new world stay done and open; the shapes track goes on from its next stage
  await check('(i) the boys', async () => {
    const B1 = ['m-g1.place','m-g1.clock','m-g1.coins','m-g1.shape','m-g1c-x'], B2 = ['m-g2.len','m-g2.time','m-g2d-x'];
    await oldSave([{ name:'איתי', grade:1, done:B1, tips:Object.assign({ mtabs:true }, SEEN) }, { name:'יואב', grade:2, done:B2, tips:Object.assign({ mtabs:true }, SEEN) }]);
    let all = [];
    for(const t of ['num', 'geo']){ const m = await map(1, t); all = all.concat(m.nodes);
      if(t === 'geo'){ if(m.cid !== 'm-g1.len' || m.curnode !== 1) fail(`(i) grade 1, shapes: current ${m.cid}`); await p.screenshot({ path:path.join(OUT, 'boy1-geo.png') }); } }
    B1.forEach(id => { const n = all.find(x => x.id === id); if(!n || !n.done || n.lock) fail(`(i) grade 1: ${id} is not done and open`); });
    await p.evaluate(() => enterProfile(STORE.profiles[1])); await p.waitForSelector('.hub');
    all = []; let s;
    for(const t of ['num', 'geo']){ const m = await map(2, t); all = all.concat(m.nodes); s = await st(2);
      if(m.curnode !== 1) fail(`(i) grade 2, ${t}: ${m.curnode} #curnode`);
      // "continue" picks the review here (warm-up 0 of 8, numbers 0 of 13): the review stage is the current one on both tabs
      if(m.cid !== (s.nx === s.next.warm ? s.next.warm : s.next[t])) fail(`(i) grade 2, ${t}: current ${m.cid} (continue ${s.nx})`);
      if(t === 'geo'){ const n = m.nodes.find(x => x.id === 'm-g2.solid'); if(!n || n.lock || n.done || s.next.geo !== 'm-g2.solid') fail('(i) grade 2, shapes: m-g2.solid is not the open next stage'); await p.screenshot({ path:path.join(OUT, 'boy2-geo.png') }); } }
    if(s.gate) fail('(i) the grade-2 boy is held by the warm-up');
    B2.forEach(id => { const n = all.find(x => x.id === id); if(!n || !n.done || n.lock) fail(`(i) grade 2: ${id} is not done and open`); });
  });

  // (j) a stage added later (g2.col, after g2.as100) closes nothing: what an old save had open or done stays so, and the new stage is there to play
  await check('(j) an added stage', async () => {
    const W = ['g1.cmp','g1.add20','g1.tens','g1.word'].map(x => 'm-g2w.' + x), A = ['m-g2.place','m-g2.order','m-g2.seq','m-g2.parity','m-g2.nl','m-g2a-x','m-g2.as100'];
    const G2 = await p.evaluate(() => mathPath(2).filter(n => n.track === 'num').map(n => n.id)), to = id => G2.slice(0, G2.indexOf(id) + 1).filter(x => x !== 'm-g2.col');
    if(G2[G2.indexOf('m-g2.as100') + 1] !== 'm-g2.col') fail('(j) g2.col does not come right after g2.as100');
    if(A.some(x => !G2.includes(x))) fail('(j) stages of the numbers track are gone: ' + A.filter(x => !G2.includes(x)));
    for(const last of ['m-g2.as100', 'm-g2b-x', G2[G2.length-1]]){ const done = to(last), after = G2[G2.indexOf(last) + (last === 'm-g2.as100' ? 2 : 1)];
      await oldSave([{ name:'רון', grade:2, v:2, done:W.concat(done), tips:Object.assign({ mtabs:true }, SEEN) }]);
      const m = await map(2, 'num'), n = id => m.nodes.find(x => x.id === id);
      done.forEach(id => { if(!n(id) || !n(id).done || n(id).lock) fail(`(j) done up to ${last}: ${id} is not done and open`); });
      if(!n('m-g2.col') || n('m-g2.col').lock) fail(`(j) done up to ${last}: the new stage is closed`);
      if(after && (!n(after) || n(after).lock)) fail(`(j) done up to ${last}: ${after} was open and is closed now`); }
  });

  // (k) spoken help, Hebrew instructions on: the hint after a miss, again on a tap, the answer after a second miss (in words), a locked stage's
  // message, a clock question read with its time in words. Off: none of these. A tap on the question says it in words, on or off
  await check('(k) spoken help', async () => {
    await oldSave([{ name:'דני', grade:1, v:2, tips:Object.assign({ mtabs:true }, SEEN) }]);
    const he = () => p.evaluate(() => window.__spoken.filter(s => s.startsWith('he')).map(s => s.slice(7)));
    const run = async (on, sk, lvl) => { await p.evaluate(([on, sk, lvl]) => { S.settings.heAudio = on; Object.assign(S.tips, coachMarks()); S.math.skills[sk] = { s:1, n:3, ok:3, due:0, up:'' }; window.__spoken = [];
      runLesson({ id:'k-' + sk, kind:'mlearn', grade:1, skill:sk, unit:MUNITS[1][0] }, [{ t:'math', skill:sk, lvl, key:sk, lo:1 }, { t:'math', skill:sk, lvl, key:sk, lo:1 }], { finish:()=>{}, back:()=>{}, restart:()=>{} }); }, [on, sk, lvl]);
      await wait(700); };
    const wrong = async () => { const a = await p.evaluate(() => String(L.curP.ans + 1)); await p.locator('.fbox').first().click();
      for(const ch of a) await p.locator('.numpad .key', { hasText:ch }).first().click(); await p.click('.btn.check'); await wait(700); };
    for(const on of [true, false]){
      await run(on, 'g1.add10', 1); const q0 = (await he()).length;
      await wrong(); let s = await he(); const hint = await p.evaluate(() => String(heMath(document.querySelector('.mhint').innerHTML)));      // the hint in words (core.js heMath)
      if(on && (!s.slice(q0).some(x => x === hint) || /\d/.test(hint))) fail('(k) the hint was not read: ' + JSON.stringify(s));
      const n1 = s.length; await p.click('.mhint'); await wait(200); s = await he();
      if(on ? s.length !== n1 + 1 : s.length !== n1) fail(`(k) heAudio ${on}: a tap on the hint read ${s.length - n1} lines`);
      for(let i = 0; i < 4; i++) await p.locator('.numpad .key', { hasText:'⌫' }).click().catch(()=>{});
      await wrong(); s = await he(); const ans = await p.evaluate(() => String(heMath('התשובה: ' + ansHTML(L.curP))));      // the answer in words ("התשובה: שבע")
      if(on ? !s.includes(ans) || !/^התשובה: [א-ת ]+$/.test(ans) : s.some(x => /^התשובה/.test(x))) fail(`(k) heAudio ${on}: the answer after the second miss: ` + JSON.stringify(s.slice(-2)));
      if(on) await p.screenshot({ path:path.join(OUT, 'spoken-solution.png') });
      await p.evaluate(() => { L = null; }); await map(1, 'num'); await p.evaluate(() => { window.__spoken = []; });
      const r = await tap('m-g1.cmp'); s = await he();
      if(r.toast !== LOCK_NEXT || (on ? s.join() !== LOCK_NEXT : s.length)) fail(`(k) heAudio ${on}: a locked stage said ${JSON.stringify(s)} (toast "${r.toast}")`);
      await run(on, 'g1.clock', 2); s = await he(); const q = await p.evaluate(() => L.curP.q), H = q.match(/השעה (\d+):00\?/);
      const qw = await p.evaluate(() => String(heMath(L.curP.q)));      // "השעה 4:00?" is said "השעה ארבע?"
      if(!H) fail('(k) g1.clock L2 question: ' + q);
      else if(on ? !s.includes(qw) || !/^איזה שעון מראה את השעה [א-ת ]+\?$/.test(qw) : s.length) fail(`(k) heAudio ${on}: the clock question was read as ${JSON.stringify(s)}`);
      await p.click('#stage .prompt .bubble'); await wait(200); s = await he();      // a tap on the question says it in words too, with or without heAudio
      if(s[s.length - 1] !== qw) fail(`(k) heAudio ${on}: a tap on the clock question said "${s[s.length - 1]}" (want "${qw}")`);
      await p.evaluate(() => { L = null; });
    }
    // a hint is read as maths, in words: a fraction by its name ("רבע", not "14"), signs in words, a "?" for a number as "כמה"; a tap says the same
    const FRN = '(חצי|שליש|רבע|חמישית|שישית|שביעית|שמינית|תשיעית|עשירית|[א-ת ]+ חלקי [א-ת ]+)';
    for(const [sk, lvl, re] of [['g4.fracPart', 3, new RegExp(`^רמז: קודם מוצאים ${FRN}: מחלקים [א-ת ]+ ב[א-ת ]+\\.( אחר כך כופלים ב[א-ת ]+\\.)?$`)], ['g2.div', 1, /^רמז: חושבים בכפל: כמה כפול [א-ת ]+ שווה [א-ת ]+\.$/]]){
      await run(true, sk, lvl); await p.evaluate(() => { window.__spoken = []; }); await wrong(); let s = await he();
      const h = s.find(x => x.startsWith('רמז')) || ''; if(!re.test(h)) fail(`(k) ${sk} L${lvl}: the hint was read as "${h}"`);
      await p.click('.mhint'); await wait(200); s = await he(); if(s[s.length - 1] !== h) fail(`(k) ${sk}: a tap read "${s[s.length - 1]}"`);
      await p.evaluate(() => { L = null; });
    }
    // the first worked solution ever: its first-time line, then the answer
    await run(true, 'g1.add10', 1); await p.evaluate(() => { S.tips.v143 = true; delete S.tips['c.msol']; });
    await wrong(); for(let i = 0; i < 4; i++) await p.locator('.numpad .key', { hasText:'⌫' }).click().catch(()=>{});
    await p.evaluate(() => { window.__spoken = []; }); await wrong(); await wait(600);
    { const s = await he(), ans = await p.evaluate(() => String(heMath('התשובה: ' + ansHTML(L.curP)))), line = await p.evaluate(() => (document.querySelector('.mhint.sol .coach') || {}).textContent);
      const i = s.indexOf(line), j = s.indexOf(ans);
      if(!line || i < 0 || j < i) fail('(k) the first worked solution: its line, then the answer: ' + JSON.stringify({ s, line, ans }));
      await p.screenshot({ path:path.join(OUT, 'spoken-first-solution.png') }); }
    await p.evaluate(() => { L = null; });
  });

  await check('(l) the album', async () => {
    const r = await p.evaluate(tips => { const o = { bad:[] }, text = () => [...document.querySelectorAll('.album .slot.got .n')].map(x => x.textContent), page = () => document.querySelector('.ptitle h2').textContent;
      const kid = (g, st) => { const q = fixProfile(JSON.parse(JSON.stringify({ name:'דן', gender:'f', grade:g, fav:'ball', stars:9, tips, math:{ v:2, done:{}, skills:{}, stickers:st||{} } }))); STORE.profiles = [q]; enterProfile(q); return q; };
      for(let g = 1; g <= 6; g++){ kid(g); const ch = mathPath(g).filter(n => n.kind === 'mchal'); mathMap(g); document.getElementById('b-album').click();
        if(document.querySelectorAll('.album .slot').length !== ch.length || text().length) o.bad.push(`grade ${g}: ${document.querySelectorAll('.album .slot').length} places, ${text().length} full, for ${ch.length} challenges`);
        // each challenge won: its sticker is there, with its name
        ch.forEach((n, i) => { L = null; runLesson(n, buildMath(n), { finish:mathFinish, back:()=>{} }); L.scored = L.firstOk = 5; L.mstat = {}; mathFinish(L); document.querySelectorAll('.overlay').forEach(x => x.remove()); L = null; album('math');
          if(text().length !== i + 1 || !text().includes(n.unit.name)) o.bad.push(`grade ${g}: ${n.unit.id} is not in the album: ${text().join()}`); }); }
      // a child who won them before this page existed, two of them in another grade
      kid(4, { g4a:true, g4w:true, g2a:true, g3c:true }); mathMap(3); document.getElementById('b-album').click(); o.old = text(); o.note = document.querySelector('#pn .note').textContent;
      document.querySelector('.slot.miss').click(); o.miss = [...document.querySelectorAll('.toast')].pop().textContent; document.querySelectorAll('.slot.got')[3].click(); o.tap = [...document.querySelectorAll('.toast')].pop().textContent;
      document.getElementById('t1').click(); document.getElementById('t3').click(); document.getElementById('back').click(); o.back = [page(), document.querySelector('.gchips .on').dataset.g];
      S.eng = { lv:1, sk:0, pl:1, by:'test' }; englishMap(); document.getElementById('b-album').click(); o.en = [document.querySelector('.tabs .on').id, document.querySelectorAll('.album .slot').length > 15]; document.getElementById('t3').click(); document.getElementById('back').click(); o.back2 = page(); return o; }, SEEN);
    r.bad.slice(0, 6).forEach(b => fail('(l) ' + b));
    const names = await p.evaluate(() => ['g4w', 'g4a', 'g2a', 'g3c'].map(id => Object.values(MUNITS).flat().find(u => u.id === id).name));
    if(JSON.stringify(r.old) !== JSON.stringify(names)) fail('(l) an old player\'s stickers: ' + JSON.stringify(r.old));
    if(!/אספת 4 מתוך \d+ מדבקות/.test(r.note) || !/לחצי/.test(r.note)) fail('(l) the count: ' + r.note);
    if(!/^🏆 מנצחים באתגר של ".+" ומקבלים את המדבקה$/.test(r.miss) || !/כיתה ג׳/.test(r.tap)) fail('(l) what a tap says: ' + JSON.stringify([r.miss, r.tap]));
    if(r.back[0] !== 'חשבון' || r.back[1] !== '3' || r.back2 !== 'אנגלית') fail('(l) Back from the album: ' + JSON.stringify([r.back, r.back2]));
    if(r.en[0] !== 't1' || !r.en[1]) fail('(l) the English album: ' + JSON.stringify(r.en));
  });

  await browser.close();
  console.log(errs.length ? errs.join('\n') : 'math map ok');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
