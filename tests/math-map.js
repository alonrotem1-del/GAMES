/* The maths map locks like the English map: a stage is open when it is done (even out of order) or it is the marked one (the first not done).
   A new child sees one open stage in every grade's map; finishing it opens the next; a stage done out of order stays open; a locked stage
   shows the toast and starts nothing; a world whose stages are all locked says 'נפתח בהמשך'; a grade with every stage done is all open.
   Screenshots at 360x740 land in tests/out/math-map/.   Usage: node math-map.js   ("math map ok" at the end) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const GAME = 'file://' + path.join(__dirname, '..', 'robi', 'index.html');
const OUT = path.join(__dirname, 'out', 'math-map'); fs.mkdirSync(OUT, { recursive:true });
const errs = [], fail = m => errs.push(m);
const LOCKMSG = 'קודם מסיימים את השלב המסומן', LATER = 'נפתח בהמשך', END = 'כל שלב שמסיימים פותח את השלב הבא.';

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport:{ width:360, height:740 }, deviceScaleFactor:1, isMobile:true, hasTouch:true });
  await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
    const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => []; ss.speak = u => setTimeout(() => u.onend && u.onend(), 15); ss.cancel = () => {}; } });
  const p = await ctx.newPage();
  p.on('pageerror', e => fail('pageerror: ' + e.message));
  p.on('console', m => { if(m.type()==='error' && !/Fetch API cannot load file:.*\/voice\//.test(m.text())) fail('console: ' + m.text()); });
  const check = async (what, f) => { try{ await f(); }catch(e){ fail(`${what}: stopped: ${e.message.split('\n')[0]}`); } };
  /* what the map shows: every stage in path order (open or locked, the marked one, done) and every world (locked, its progress text) */
  const look = () => p.evaluate(() => ({
    nodes: [...document.querySelectorAll('#map .wnode')].map(b => ({ lock:b.classList.contains('lock'), cur:b.classList.contains('cur'), done:b.classList.contains('done'), aria:b.getAttribute('aria-label') })),
    worlds: [...document.querySelectorAll('#map .world')].map(s => ({ locked:s.classList.contains('locked'), prog:s.querySelector('.wpr').textContent })),
    end: document.querySelector('#map .mapend').textContent, L:!!L }));
  const open = m => m.nodes.map((n, i) => n.lock ? -1 : i).filter(i => i >= 0);
  const units = g => p.evaluate(g => { const pth = mathPath(g); return MUNITS[g].map(u => pth.map((n, i) => n.unit === u ? i : -1).filter(i => i >= 0)); }, g);
  /* a new grade-3 boy who already saw the tour and the tips, entered from the player list */
  await p.goto(GAME); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(250);
  await p.evaluate(() => { const q = newProfile({ name:'דני', gender:'m', grade:3, tips:{ tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true } }); STORE = { profiles:[q], cur:q.id }; save(); });
  await p.reload(); await p.waitForTimeout(250); await p.click('.pbtn'); await p.waitForSelector('.hub');
  await p.evaluate(() => mathMap(3)); await p.waitForSelector('#map');

  // (a) a new child: in every grade's map only the first stage is open (and marked); the first world shows 0/N, every other world 'נפתח בהמשך'
  await check('(a) a new child', async () => {
    for(let g = 1; g <= 6; g++){
      await p.click(`.gchips [data-g="${g}"]`); await p.waitForTimeout(150);
      const m = await look(), U = await units(g), total = U.flat().length;
      if(m.nodes.length !== total) fail(`(a) grade ${g}: the map has ${m.nodes.length} stages, the path ${total}`);
      if(open(m).join() !== '0') fail(`(a) grade ${g}: open stages ${open(m).join()} (only the first should be)`);
      if(!m.nodes[0] || !m.nodes[0].cur) fail(`(a) grade ${g}: the first stage is not the marked one`);
      if(m.nodes.some((n, i) => i && n.aria !== 'שלב נעול')) fail(`(a) grade ${g}: a locked stage is not read as "שלב נעול"`);
      m.worlds.forEach((w, k) => { const want = k ? LATER : '0/' + U[k].length;
        if(w.prog !== want || w.locked !== !!k) fail(`(a) grade ${g}, world ${k + 1}: "${w.prog}" locked=${w.locked} (want "${want}" locked=${!!k})`); });
      if(m.end !== END) fail(`(a) grade ${g}: the map's end text is "${m.end}"`);
      if(g === 1 || g === 3) await p.screenshot({ path:path.join(OUT, `new-grade${g}.png`) });
    }
  });

  // (b) a locked stage: the toast, and nothing starts; also a stage in a world that is all locked
  await check('(b) a locked stage', async () => {
    await p.click('.gchips [data-g="3"]'); await p.waitForTimeout(150);
    const U = await units(3);
    for(const i of [1, U[2][0], U[U.length - 1].slice(-1)[0]]){
      await p.locator('#map .wnode').nth(i).click(); await p.waitForTimeout(200);
      const s = await p.evaluate(() => ({ L:!!L, map:!!document.getElementById('map'), toast:[...document.querySelectorAll('.toast.try.show')].map(t => t.textContent).pop() || '' }));
      if(s.L || !s.map) fail(`(b) a tap on locked stage ${i} started something`);
      if(s.toast !== LOCKMSG) fail(`(b) a tap on locked stage ${i} showed "${s.toast}", not "${LOCKMSG}"`);
      if(i === U[2][0]) await p.screenshot({ path:path.join(OUT, 'locked-toast.png') });
    }
  });

  // (c) the open stage starts its lesson; finishing it opens the next stage (and only it)
  await check('(c) finishing opens the next', async () => {
    const first = await p.evaluate(() => mathPath(3)[0].id);
    await p.click('#map .wnode.cur'); await p.waitForTimeout(250);
    const id = await p.evaluate(() => L && L.node.id);
    if(id !== first) return fail(`(c) the open stage started "${id}", not "${first}"`);
    await p.evaluate(() => { L.i = L.items.length; L.missed = []; nextItem(); }); await p.waitForSelector('.celebrate');
    await p.click('#cont'); await p.waitForSelector('#map'); await p.waitForTimeout(150);
    const m = await look(), U = await units(3);
    if(open(m).join() !== '0,1') fail(`(c) after the first stage the open stages are ${open(m).join()} (want 0,1)`);
    if(!m.nodes[0].done || !m.nodes[1].cur) fail('(c) the first stage is not done or the second is not marked');
    if(m.worlds[0].prog !== '1/' + U[0].length) fail(`(c) the first world shows "${m.worlds[0].prog}"`);
  });

  // (d) stages done out of order (as on the old map, where every stage was open) stay open and can be played again; the rest stay locked
  await check('(d) done out of order', async () => {
    const U = await units(3), k = U[2][1], x = U[3].slice(-1)[0];
    await p.evaluate(([k, x]) => { const pth = mathPath(3); S.math.done[pth[k].id] = S.math.done[pth[x].id] = true; save(); mathMap(3); }, [k, x]);
    await p.waitForTimeout(150);
    const m = await look();
    if(open(m).join() !== [0, 1, k, x].join()) fail(`(d) open stages ${open(m).join()} (want ${[0, 1, k, x].join()})`);
    if(!m.nodes[k].done || !m.nodes[x].done || m.nodes[k].lock || m.nodes[x].lock) fail('(d) a stage done out of order is locked or not shown as done');
    [2, 3].forEach(w => { if(m.worlds[w].locked || m.worlds[w].prog !== '1/' + U[w].length) fail(`(d) world ${w + 1} with a done stage shows "${m.worlds[w].prog}" locked=${m.worlds[w].locked}`); });
    if(m.worlds[1].prog !== LATER || !m.worlds[1].locked) fail(`(d) world 2 (nothing done, not marked) shows "${m.worlds[1].prog}"`);
    await p.evaluate(k => { const m = document.getElementById('map'), n = document.querySelectorAll('#map .wnode')[k]; m.style.scrollBehavior = 'auto';
      m.scrollTop = n.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop - 300; }, k);
    await p.waitForTimeout(150); await p.screenshot({ path:path.join(OUT, 'done-out-of-order.png') });
    await p.locator('#map .wnode').nth(k).click(); await p.waitForTimeout(250);
    const id = await p.evaluate(() => L && L.node.id), want = await p.evaluate(k => mathPath(3)[k].id, k);
    if(id !== want) fail(`(d) a stage done out of order did not start again: "${id}"`);
    await p.click('#x'); await p.click('#leave'); await p.waitForSelector('#map');
    if(await p.evaluate(() => !!L)) fail('(d) leaving the lesson did not go back to the map');
  });

  // (e) a grade with every stage done: everything open, no world locked, the "finished" end text
  await check('(e) all done', async () => {
    await p.evaluate(() => { mathPath(4).forEach(n => S.math.done[n.id] = true); save(); mathMap(4); }); await p.waitForTimeout(150);
    const m = await look();
    if(m.nodes.some(n => n.lock) || m.worlds.some(w => w.locked || w.prog === LATER)) fail('(e) a finished grade still has a locked stage or world');
    if(!m.end.startsWith('סיימת את כל השלבים')) fail(`(e) the end text of a finished grade is "${m.end}"`);
  });

  await browser.close();
  console.log(errs.length ? errs.join('\n') : 'math map ok');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
