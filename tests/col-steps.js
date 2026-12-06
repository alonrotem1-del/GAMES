/* Column exercises (במאונך) solved step by step: g3.col (+ and −) and g4.vmul levels 1-2 (× by one digit).
   1. the steps of 400 problems per level spell the answer, with the school carries and borrowing (checked without the game's own code);
   2. in the game: problems answered digit by digit from the ones column, through the keypad and a hardware keyboard: every right digit
      turns green, its carry goes up to the next column, the borrow marks keep the grid right, and the active column moves left;
      a wrong digit shakes, clears, brings the column hint and counts as a mistake (no star); a second one shows the whole solution;
      leading-zero results, a final carry, borrowing across zeros, the 💡 hint;
   3. the layout on a small, a normal and a big phone and a tablet: no sideways scroll, nothing under the keypad; the hint, the solution
      and the worked example keep the grid whole and in view.
   Also: short hints that name the digit the child sees, an accidental double tap is one press, nothing covers the keypad after a mistake,
   the multiplier is lit in a × exercise, the worked example shows a carry or a borrow, one keyboard listener for the whole app.
   Usage: node col-steps.js   (prints "col steps ok") */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const GAME = 'file://' + path.join(__dirname, '..', 'robi', 'index.html');
const OUT = path.join(__dirname, 'out', 'col'); fs.mkdirSync(OUT, {recursive:true});
const errors = []; const fail = m => { if(errors.length < 40) console.log('✗', m); errors.push(m); };
const D = n => [...String(n)].reverse().map(Number);   // digits from the ones

/* the grid as the child sees it, judged by arithmetic alone: every top digit is worth what is written (the crossed-out digit's new value,
   +10 with a small 1), the regrouped top number is still a, and every answered column gives its digit */
function judge(p, g, upto, tag){
  const A = D(p.a), B = D(p.b), ans = D(p.ans);
  if(p.op === '−'){
    let sum = 0;
    for(let c=0;c<A.length;c++){
      const x = g.top[c], v = (x.crossed ? +x.above : A[c]) + (x.b1 ? 10 : 0);
      if(x.crossed && !(A[c] ? +x.above === A[c]-1 : +x.above === 9)) fail(`${tag}: column ${c} is crossed out with ${x.above} above ${A[c]}`);
      if(x.b1 && v-10 >= (B[c]||0)) fail(`${tag}: column ${c} borrows but did not need to`);
      if(c < upto && v - (B[c]||0) !== ans[c]) fail(`${tag}: column ${c} shows ${v} − ${B[c]||0}, but the answer digit is ${ans[c]}`);
      sum += v * 10**c;
    }
    if(sum !== p.a) fail(`${tag}: the regrouped top number is ${sum}, not ${p.a}`);
    if(upto === ans.length) for(let c=ans.length;c<A.length;c++){ const x=g.top[c], v=(x.crossed ? +x.above : A[c]) + (x.b1?10:0); if(v !== (B[c]||0)) fail(`${tag}: a leading column ${c} does not give 0`); }
  } else {
    for(let c=0;c<upto;c++){
      const cin = +(g.slot[c] || 0), s = p.op === '+' ? (A[c]||0) + (B[c]||0) + cin : (A[c]||0) * p.b + cin;
      if(s % 10 !== ans[c]) fail(`${tag}: column ${c}: ${s} does not end in ${ans[c]}`);
      const out = +(g.slot[c+1] || 0);
      if(out !== Math.floor(s/10)) fail(`${tag}: column ${c} carries ${out}, should be ${Math.floor(s/10)}`);
    }
  }
}
const readGrid = () => { const g = document.querySelector('.colg'), top = {}, slot = {}, box = {};
  g.querySelectorAll('.cs[data-c]').forEach(e => { const c = +e.dataset.c, t = e.cloneNode(true); t.querySelectorAll('.b1').forEach(b=>b.remove()); slot[c] = t.textContent;
    top[c] = { above: t.textContent, b1: !!e.querySelector('.b1') }; });
  g.querySelectorAll('.cd[data-c]').forEach(e => { const c = +e.dataset.c; top[c].crossed = e.classList.contains('x'); top[c].b1 = top[c].b1 || !!e.querySelector('.b1'); });
  g.querySelectorAll('.cbox').forEach(e => box[+e.dataset.c] = { v: e.textContent, cls: e.className });
  const band = g.querySelector('.band');
  return { top, slot, box, band: band.hidden ? null : +getComputedStyle(band).getPropertyValue('--x'), n: g.style.getPropertyValue('--n') }; };

(async () => {
  /* ---------- 1. the steps alone ---------- */
  const pre = `const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)); const pick=a=>a[Math.floor(Math.random()*a.length)]; const shuffle=a=>a.slice();
    const G=(m,f)=>m; let S={gender:'m',grade:3,math:{skills:{},done:{},stickers:{}}}; const EX={}; const GRADES=['א','ב','ג','ד','ה','ו'];`;
  const M = new Function(pre + fs.readFileSync(path.join(__dirname,'..','robi','math.js'),'utf8') + ';return {SK, colSteps};')();
  const school = (a, b, op) => { // an independent school algorithm: the digits from the ones, the carries, the borrowed top
    const A = D(a), B = D(b), out = []; let cin = 0;
    if(op === '−'){ const top = A.slice(); for(let c=0;c<A.length;c++){ if(top[c] < (B[c]||0)){ let j=c+1; while(top[j]===0){ top[j]=9; j++; } top[j]--; top[c]+=10; } out.push(top[c]-(B[c]||0)); }
      while(out.length > 1 && out[out.length-1] === 0) out.pop(); return { d: out }; }
    const carries = []; const m = op === '+' ? Math.max(A.length, B.length) : A.length;
    for(let c=0;c<m;c++){ const s = op === '+' ? (A[c]||0)+(B[c]||0)+cin : A[c]*b+cin; out.push(s%10); cin = Math.floor(s/10); carries.push(cin); }
    if(cin) out.push(cin); return { d: out, carries };
  };
  let count = 0, kinds = {};
  for(const [id, levels] of [['g3.col',[1,2,3]], ['g4.vmul',[1,2]]]) for(const l of levels) for(let i=0;i<400;i++){
    const p = M.SK[id].gen(l), k = M.colSteps(p.a, p.b, p.op), s = school(p.a, p.b, p.op); count++;
    if(p.type !== 'col'){ fail(`${id} L${l} is not a column exercise`); continue; }
    if(k.steps.map(x=>x.d).join() !== s.d.join()) fail(`${id} L${l} ${p.a} ${p.op} ${p.b}: steps ${k.steps.map(x=>x.d)} vs ${s.d}`);
    if(s.carries && k.steps.slice(0, s.carries.length).map(x=>x.carry).join() !== s.carries.join()) fail(`${id} L${l} ${p.a} ${p.op} ${p.b}: carries`);
    if(k.steps.length !== String(p.ans).length) fail(`${id} L${l} ${p.a} ${p.op} ${p.b}: ${k.steps.length} boxes for ${p.ans}`);
    // every column hint is short, and talks about the digit the child sees: a top digit that already lent 1 is named "after borrowing"
    const top = D(p.a), B = D(p.b);
    k.steps.forEach((x, c) => { const h = x.hint.replace(/<[^>]+>/g,''), ln = x.line.replace(/<[^>]+>/g,''), at = `${id} L${l} ${p.a} ${p.op} ${p.b} column ${c}`;
      if(h.length > 112) fail(`${at}: the hint is too long (${h.length}): ${h}`);
      if(c > 0 && /ספרת האחדות/.test(h)) fail(`${at}: "ספרת האחדות" in another column: ${h}`);
      if(p.op !== '−' || c >= top.length) return;
      if(top[c] !== D(p.a)[c] && !(h.includes(`אחרי הפריטה יש למעלה ${top[c]}`) && ln.includes('אחרי הפריטה'))) fail(`${at}: the top digit is now ${top[c]}, but the hint does not say so: ${h} / ${ln}`);
      if(top[c] < (B[c]||0)){ let j = c+1; while(top[j] === 0){ top[j] = 9; j++; } top[j]--; } });
    const tag = p.op + (k.steps.some(x=>x.carry) ? 'carry' : '') + (k.steps.some(x=>(x.marks||[]).length) ? 'borrow' : '') + (k.lead ? 'lead' : '') + (k.steps.some(x=>(x.marks||[]).length > 2) ? 'zeros' : '');
    kinds[tag] = (kinds[tag]||0) + 1;
  }
  for(const l of [1,2]) for(let i=0;i<200;i++){ const p = M.SK['g4.vmul'].gen(l); if(p.op!=='×' || p.b>9) fail('vmul L'+l+' is not by one digit'); }
  for(let i=0;i<50;i++){ const p = M.SK['g4.vmul'].gen(3); if(p.type!=='num') fail('vmul L3 changed'); }
  console.log(`steps: ${count} problems`, JSON.stringify(kinds));

  /* ---------- 2. in the game ---------- */
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport:{width:360, height:740}, deviceScaleFactor:1, isMobile:true, hasTouch:true });
  await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text=t; } };
    const ss = window.speechSynthesis; if(ss){ ss.getVoices=()=>[]; ss.speak=u=>setTimeout(()=>u.onend&&u.onend(),10); ss.cancel=()=>{}; } });
  const page = await ctx.newPage();
  page.on('pageerror', e => fail('pageerror: ' + e.message));
  page.on('console', m => { if(m.type()==='error' && !/Fetch API cannot load file:/.test(m.text())) fail('console: ' + m.text()); });
  await page.goto(GAME); await page.waitForTimeout(300);
  await page.evaluate(() => { localStorage.clear(); const p = newProfile({name:'נועה', gender:'f', grade:3}); STORE={profiles:[p],cur:p.id}; save(); });
  await page.reload(); await page.waitForTimeout(300);
  // one exercise in a lesson of its own: a given problem, or a new one from the skill
  const start = (prob, skill, lvl) => page.evaluate(([prob, skill, lvl]) => {
    window.__fin = false; S.math.skills[skill] = {s:1, due:0, up:'', n:3, ok:3};
    if(prob){ const p = colP(prob[0], prob[1], prob[2], {hint:'מתחילים מהאחדות.'}); window.__gen = window.__gen || {}; window.__gen[skill] = window.__gen[skill] || SK[skill].gen; SK[skill].gen = () => p; }
    else if(window.__gen && window.__gen[skill]) SK[skill].gen = window.__gen[skill];
    runLesson({id:'t', kind:'mmix', grade:3, skills:[skill]}, [{t:'math', skill, lvl, key:skill}], {finish:()=>{ window.__fin = true; }, back:()=>{}, restart:()=>{}});
    const p = L.curP; return {a:p.a, b:p.b, op:p.op, ans:p.ans, type:p.type, steps: colSteps(p.a,p.b,p.op).steps.map(s=>s.d)};
  }, [prob, skill, lvl]);
  const how = ['click', 'tap', 'keyboard'];
  let lastD = null;   // the same key twice within 300 ms is one (double) tap: a repeated digit waits a little
  const type = async (d, mode) => {
    if(String(d) === lastD) await page.waitForTimeout(350); lastD = String(d);
    if(mode === 'keyboard') await page.keyboard.press(String(d));
    else if(mode === 'click') await page.locator('.dock .key').filter({hasText: new RegExp('^'+d+'$')}).click();
    else await page.evaluate(d => [...document.querySelectorAll('.dock .key')].find(b=>b.textContent===String(d)).click(), d);
  };
  const state = () => page.evaluate(() => ({ L: L && { stars:L.stars, ms:L.mstat && L.mstat[L.items[0].skill], again:L.items.length-1, hint: (()=>{ const b=document.querySelector('.stage .mhint'); return b && !b.hidden && getComputedStyle(b).visibility !== 'hidden' ? {sol:b.classList.contains('sol'), text:b.textContent} : null; })() },
    dock: (()=>{ const d=document.querySelector('.stage .dock'); return !!d && !d.hidden; })(), pw: S.power.hint, fin: window.__fin }));
  const grid = () => page.evaluate(readGrid);
  // the exercise is scored (after the praise) or the wrong digit has cleared: waits that do not depend on the machine's speed
  const settle = () => page.waitForFunction(() => L && L.mstat && Object.values(L.mstat).some(m=>m.n), null, {timeout:6000}).catch(()=>{});
  // the digit keys that something else covers (a toast...), and whether the toast is up
  const covered = () => page.evaluate(() => [...document.querySelectorAll('.dock .key')].filter(k => { if(!k.textContent) return false; const r = k.getBoundingClientRect(), e = document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); return !k.contains(e); }).map(k=>k.textContent));
  const toastUp = () => page.evaluate(() => document.getElementById('toast').classList.contains('show'));
  const cleared = i => page.waitForFunction(i => !document.querySelector(`.colg .cbox[data-c="${i}"]`).textContent, i, {timeout:4000}).catch(()=>{});

  /* play one exercise; wrongAt: the step that first gets a wrong digit (-1: none); twice: a second wrong digit there (the solution) */
  async function play(p, tag, mode, wrongAt, twice){
    const n = p.steps.length;
    for(let i=0;i<n;i++){
      let g = await grid();
      if(!/\bon\b/.test(g.box[i].cls)) fail(`${tag}: box ${i} is not the active one (${g.box[i].cls})`);
      if(g.band !== Object.keys(g.top).length - i) fail(`${tag}: the lit column is ${g.band}, not over box ${i}`);
      if(Object.values(g.box).some((b,j)=>j>i && b.v)) fail(`${tag}: a box left of the active one has a digit`);
      if(i === wrongAt){
        const w = (p.steps[i] + 3) % 10; await type(w, mode === 'click' ? 'tap' : mode);
        g = await grid(); const s = await state();
        if(!/bad/.test(g.box[i].cls) || g.box[i].v !== String(w)) fail(`${tag}: a wrong digit does not shake (${g.box[i].cls} "${g.box[i].v}")`);
        if(!s.L.hint || s.L.hint.sol || !/עמודת|שהעברנו/.test(s.L.hint.text)) fail(`${tag}: no column hint after a wrong digit: ${JSON.stringify(s.L.hint)}`);
        const cov = await covered(); if(cov.length || await toastUp()) fail(`${tag}: after a wrong digit, keys ${cov} are covered (toast up: ${await toastUp()})`);
        if(p.op === '−') judge(p, g, i, tag + ' after a wrong digit');   // the borrow marks of that column are drawn
        if(twice){
          await type((p.steps[i] + 5) % 10, mode === 'click' ? 'tap' : mode); await page.waitForTimeout(900);
          const s2 = await state(), g2 = await grid();
          if(!s2.L.hint || !s2.L.hint.sol) fail(`${tag}: a second wrong digit does not show the solution`);
          if(s2.dock) fail(`${tag}: the keypad stays after the solution`);
          if(Object.values(g2.box).map(b=>b.v).reverse().join('') !== String(p.ans)) fail(`${tag}: the solution grid shows ${Object.values(g2.box).map(b=>b.v).reverse().join('')}, not ${p.ans}`);
          if(Object.values(g2.box).some(b=>!/right|shown/.test(b.cls))) fail(`${tag}: a box of the solution is not filled in`);
          if(g2.band !== null) fail(`${tag}: a column is still lit after the solution`);
          if(await toastUp()) fail(`${tag}: a toast covers the solution`);
          const top = await page.evaluate(() => document.querySelector('.colg .cs').getBoundingClientRect().top - document.querySelector('.stage').getBoundingClientRect().top);
          if(top < -1) fail(`${tag}: the top of the worked grid (carries, borrow marks) is scrolled out of view by ${-top}px`);
          judge(p, g2, n, tag + ' solution');
          await page.click('.stage > .btn-go'); await settle();
          const s3 = await state(); if(!s3.L || s3.L.ms.n !== 1 || s3.L.ms.ok !== 0 || s3.L.stars !== 0 || s3.L.again !== 1) fail(`${tag}: after the solution: ${JSON.stringify(s3.L)}`);
          return;
        }
        await cleared(i);
        g = await grid(); if(g.box[i].v || /bad/.test(g.box[i].cls) || !/\bon\b/.test(g.box[i].cls)) fail(`${tag}: the wrong digit did not clear (${g.box[i].cls} "${g.box[i].v}")`);
      }
      await type(p.steps[i], mode);
      g = await grid();
      if(!/right/.test(g.box[i].cls) || g.box[i].v !== String(p.steps[i])) fail(`${tag}: a right digit is not green`);
      judge(p, g, i+1, `${tag} step ${i}`);
      if(i === wrongAt){ const s = await state(); if(s.L.hint && !s.L.hint.sol) fail(`${tag}: the column hint stays after the column is done`); }
    }
    await settle(); await page.waitForTimeout(100);
    const s = await state(), ok = wrongAt < 0;
    if(!s.L || !s.L.ms || s.L.ms.n !== 1 || s.L.ms.ok !== (ok?1:0) || s.L.stars !== (ok?1:0) || s.L.again !== (ok?0:1)) fail(`${tag}: score after the exercise: ${JSON.stringify(s.L)}`);
    if(ok && !s.fin) fail(`${tag}: the lesson did not end after the last digit`);
  }

  // many generated problems, typed in three ways; every third one with a wrong digit somewhere
  let k = 0;
  for(const [skill, lvl, times] of [['g3.col',1,6], ['g3.col',2,10], ['g3.col',3,10], ['g4.vmul',1,6], ['g4.vmul',2,8]]) for(let t=0;t<times;t++, k++){
    const p = await start(null, skill, lvl), tag = `${skill} L${lvl} ${p.a} ${p.op} ${p.b}`;
    if(p.type !== 'col'){ fail(`${tag}: not a column exercise`); continue; }
    await play(p, tag, how[k % 3], k % 3 === 1 ? k % p.steps.length : -1, false);
  }
  // the cases that matter most
  const cases = [
    [[5003,1237,'−'], 'g3.col', 'borrowing across zeros'],
    [[7212,1856,'−'], 'g3.col', 'a crossed-out digit that borrows again (10)'],
    [[5000,4998,'−'], 'g3.col', 'a one-digit result'],
    [[3200,2600,'−'], 'g3.col', 'a shorter result with zeros inside'],
    [[1000,1,'−'], 'g3.col', '999'],
    [[5678,4567,'+'], 'g3.col', 'a final carry: 5 boxes'],
    [[1234,2322,'+'], 'g3.col', 'the parent\'s example'],
    [[87,7,'×'], 'g4.vmul', 'a two-digit last step (8 × 7 + 4 = 60)'],
    [[99,9,'×'], 'g4.vmul', 'a carry of 8'],
    [[305,7,'×'], 'g4.vmul', 'a 0 in the middle'],
  ];
  for(const [prob, skill, what] of cases){
    const p = await start(prob, skill, 2), tag = `${what} (${prob.join(' ')})`;
    const want = {5003:4, 5000:1, 3200:3, 1000:3, 5678:5, 87:3, 99:3}[prob[0]];
    if(want && p.steps.length !== want) fail(`${tag}: ${p.steps.length} boxes, should be ${want}`);
    if(prob[0] === 5003){ await type(p.steps[0], 'tap'); const g = await grid();
      const marks = [3,2,1].map(c=>`${g.top[c].crossed?'x':''}${g.top[c].above}`).join(' ') + (g.top[0].b1 ? ' 1' : '');
      if(marks !== 'x4 x9 x9 1') fail(`${tag}: the borrow marks after the ones are "${marks}"`);
      for(let i=1;i<p.steps.length;i++) await type(p.steps[i], 'tap'); await settle(); continue; }
    if(prob[0] === 5678){ for(let i=0;i<4;i++) await type(p.steps[i], 'tap');
      await page.evaluate(() => document.querySelector('.stage .bubble') && L.pw.hint && document.querySelector('#pwbar [data-k="hint"]').click());
      const s = await state(); if(!s.L.hint || !/בצד שמאל/.test(s.L.hint.text)) fail(`${tag}: the last box has no "write the 1 on the left" hint: ${JSON.stringify(s.L.hint)}`);
      await type(1, 'tap'); await settle(); const s2 = await state(); if(s2.L.ms.ok !== 1) fail(`${tag}: the 💡 hint should not cost the star`); continue; }
    if(prob[0] === 87){   // the multiplier is used in every step: it is lit with the active column while the exercise is solved
      const lit = () => page.evaluate(() => { const m = document.querySelector('.colg.live .cd.mul'); return m ? m.textContent + ' ' + getComputedStyle(m).backgroundColor : null; });
      const l0 = await lit(); if(!l0 || !l0.startsWith('7 ') || /rgba\(0, 0, 0, 0\)|transparent/.test(l0)) fail(`${tag}: the multiplier 7 is not lit: ${l0}`);
      await type(p.steps[0], 'tap'); if(!await lit()) fail(`${tag}: the multiplier is not lit on the next step`);
      for(let i=1;i<p.steps.length;i++) await type(p.steps[i], 'tap'); await settle();
      if(await lit()) fail(`${tag}: the multiplier stays lit after the exercise`);
      await play(await start(prob, skill, 2), tag, 'tap', 2, false);
      continue; }
    await play(p, tag, 'tap', prob[0] === 7212 ? 1 : -1, prob[0] === 7212);
  }
  // the 💡 power-up on a borrowing column: the hint and the borrow marks come before the digit, and the hint goes when the column is done
  { const p = await start([4302, 1675, '−'], 'g3.col', 2), before = (await state()).pw;
    await page.click('#pwbar [data-k="hint"]'); await page.waitForTimeout(200);
    const s = await state(), g = await grid();
    if(s.pw !== before - 1) fail('💡 did not use a hint');
    if(!s.L.hint || !/2 קטן מ-5/.test(s.L.hint.text)) fail('💡 on 4302 − 1675 does not explain the borrow: ' + JSON.stringify(s.L.hint));
    if(!g.top[0].b1 || !g.top[1].crossed) fail('💡 did not draw the borrow marks');
    await type(p.steps[0], 'tap'); if((await state()).L.hint) fail('the 💡 hint stays after its column');
    for(let i=1;i<p.steps.length;i++) await type(p.steps[i], 'tap'); await settle(); }
  // an accidental double tap is one press: twice the same wrong digit is one mistake (the hint, not the solution); twice the same right digit
  // fills one box. Real touch taps, 120 ms apart; after the mistake the right digit counts at once (no toast over the keypad)
  { const p = await start([4302, 1675, '−'], 'g3.col', 2); await page.waitForTimeout(200);   // the ones digit is 7
    const tap = async (d, gap) => { const bb = await page.locator('.dock .key').filter({hasText: new RegExp('^'+d+'$')}).boundingBox(); await page.touchscreen.tap(bb.x+bb.width/2, bb.y+bb.height/2); await page.waitForTimeout(gap); };
    await tap(8, 120); await tap(8, 250); await tap(8, 150);
    let s = await state(); if(!s.L.hint || s.L.hint.sol || !s.dock) fail(`a double tap on a wrong digit counts as two mistakes: ${JSON.stringify(s.L.hint)}`);
    if(await page.evaluate(() => getComputedStyle(document.getElementById('toast')).pointerEvents) !== 'none') fail('the toast can take taps');
    const cov = await covered(); if(cov.length) fail(`keys ${cov} are covered after a wrong digit`);
    await tap(7, 120); await tap(7, 300);
    let g = await grid(); if(g.box[0].v !== '7' || !/right/.test(g.box[0].cls) || g.box[1].v) fail(`a double tap on the right digit: ${JSON.stringify(g.box)}`);
    if((await state()).L.hint) fail('the column hint stays after its column');
    lastD = '7'; for(let i=1;i<p.steps.length;i++) await type(p.steps[i], 'tap'); await settle();
    s = await state(); if(!s.L.ms || s.L.ms.n !== 1 || s.L.ms.ok !== 0 || s.L.again !== 1) fail(`double taps: score ${JSON.stringify(s.L)}`); }
  // one keyboard listener for the whole app, however many column exercises are played with touch alone
  { const cdp = await ctx.newCDPSession(page);
    for(let t=0;t<12;t++) await start(null, 'g3.col', 2);
    const { result } = await cdp.send('Runtime.evaluate', {expression:'document'}), { listeners } = await cdp.send('DOMDebugger.getEventListeners', {objectId: result.objectId});
    const n = listeners.filter(x=>x.type==='keydown').length; if(n > 1) fail(`${n} keydown listeners after 12 column exercises`);
    await cdp.detach(); }
  // a number answer: two quick wrong answers, the "almost" toast of the first must not cover the solution and its button
  { await page.evaluate(() => { S.math.skills['g4.vmul'] = {s:1, due:0, up:'', n:3, ok:3}; if(window.__gen && window.__gen['g4.vmul']) SK['g4.vmul'].gen = window.__gen['g4.vmul'];
      runLesson({id:'t', kind:'mmix', grade:4, skills:['g4.vmul']}, [{t:'math', skill:'g4.vmul', lvl:3, key:'x'}], {finish:()=>{}, back:()=>{}, restart:()=>{}}); });
    const n = String((await page.evaluate(() => L.curP.ans)) + 1);
    for(const k of [...n]) await page.locator('.numpad .key', {hasText:k}).first().click(); await page.click('.btn.check'); await page.waitForTimeout(200);
    if(!await toastUp()) fail('the "almost" toast did not show for a number answer');
    await page.click('.btn.check'); await page.waitForTimeout(300);
    if(await toastUp()) fail('the "almost" toast covers the solution'); }
  // the worked example shows the solved grid
  await page.evaluate(() => { delete S.math.skills['g4.vmul']; if(window.__gen) Object.entries(window.__gen).forEach(([k,f])=>SK[k].gen=f); runMath(mathPath(4).find(n=>n.skill==='g4.vmul')); });
  await page.waitForTimeout(500);
  if(!await page.$('.excard .colg .cbox.right')) fail('the worked example has no solved grid');
  await page.screenshot({path:`${OUT}/example.png`});

  /* ---------- 3. layout ---------- */
  // states: 'five' (5 answer boxes), 'hint' and 'mul' (a wrong digit: the column hint), 'sol' (two wrong digits: the worked grid)
  const geo = () => page.evaluate(() => { const R = s => { const e = document.querySelector(s); if(!e) return null; const r = e.getBoundingClientRect(); return {t:r.top, b:r.bottom, l:r.left, r:r.right}; };
    const hint = document.querySelector('.stage .mhint'); return { sw: document.documentElement.scrollWidth, grid: R('.colg'), card: R('.colcard'), cs: R('.colg .cs'), row: [...document.querySelectorAll('.colg .cbox')].map(e=>{ const r=e.getBoundingClientRect(); return {t:r.top,b:r.bottom,l:r.left,r:r.right,w:r.width}; }),
      pad: document.querySelector('.dock') && !document.querySelector('.dock').hidden ? R('.dock .numpad') : null, stage: R('.stage'), bubble: R('.stage .bubble'), hint: hint && !hint.hidden && getComputedStyle(hint).visibility !== 'hidden' ? R('.stage .mhint') : null,
      digit: parseFloat(getComputedStyle(document.querySelector('.colg .cd')).fontSize) }; });
  const still = () => page.waitForFunction(() => new Promise(res => { const st = document.querySelector('.stage'), a = st.scrollTop; setTimeout(() => res(st.scrollTop === a), 150); }), null, {timeout:3000}).catch(()=>{});
  for(const [W,H] of [[320,568],[360,640],[360,740],[390,844],[412,915],[800,1280]]){
    await page.setViewportSize({width:W, height:H});
    for(const [prob, label, wrongAt] of [[[5678,4567,'+'], 'five', -1], [[5003,1237,'−'], 'hint', 0], [[999,9,'×'], 'mul', 1], [[4302,1675,'−'], 'sol', 0]]){
      const p = await start(prob, prob[2]==='×' ? 'g4.vmul' : 'g3.col', 2); await page.waitForTimeout(300);
      for(let i=0;i<Math.max(0,wrongAt);i++) await type(p.steps[i], 'tap');
      if(wrongAt >= 0){ await type((p.steps[wrongAt]+5)%10, 'tap');
        if(label === 'sol'){ await page.waitForTimeout(700); await type((p.steps[wrongAt]+6)%10, 'tap'); }
        // the stage scrolls smoothly to the hint: wait until it is above the keypad (or give up and report)
        else await page.waitForFunction(() => { const h = document.querySelector('.stage .mhint'), k = document.querySelector('.dock .numpad'); return h && !h.hidden && h.getBoundingClientRect().bottom <= k.getBoundingClientRect().top + 1; }, null, {timeout:3000}).catch(()=>{});
        await still(); }
      const r = await geo(), tag = `${W}x${H} ${label}`;
      if(r.sw > W) fail(`${tag}: the page scrolls sideways by ${r.sw - W}px`);
      if(r.card.l < 0 || r.card.r > W) fail(`${tag}: the grid card does not fit (${r.card.l}..${r.card.r})`);
      if(r.pad && r.row.some(b => b.b > r.pad.t + 1)) fail(`${tag}: the answer boxes go under the keypad`);
      if(r.row.some(b => b.t < r.stage.t - 1)) fail(`${tag}: the answer boxes are scrolled out of view`);
      if(r.cs.t < r.stage.t - 1) fail(`${tag}: the carry row (borrow marks) is under the top bar by ${Math.round(r.stage.t - r.cs.t)}px`);
      if(r.row.some(b => b.w < 34) || r.digit < 26) fail(`${tag}: the boxes (${Math.round(r.row[0].w)}px) or digits (${r.digit}px) are too small`);
      if(r.hint && r.pad && r.hint.b > r.pad.t + 1) fail(`${tag}: the hint goes under the keypad`);
      if(wrongAt >= 0 && !r.hint) fail(`${tag}: no hint`);
      if(H >= 640 && r.pad && (r.bubble.t < r.stage.t - 1 || r.bubble.b > r.pad.t)) fail(`${tag}: the question is out of view`);
      await page.screenshot({path:`${OUT}/${W}x${H}-${label}.png`});
      if(label === 'hint' || label === 'mul'){   // the column is done: its hint goes, and the grid stays where it is
        await type(p.steps[wrongAt], 'tap'); await still(); const r2 = await geo();
        if(r2.hint) fail(`${tag}: the hint stays after its column`);
        if(Math.abs(r2.grid.t - r.grid.t) > 2) fail(`${tag}: the grid jumps ${Math.round(r2.grid.t - r.grid.t)}px when the hint goes`); }
    }
    // the worked example: the solved grid fits its card, and shows a carry or a borrow
    for(const sk of ['g3.col', 'g4.vmul']){
      await page.evaluate(sk => { delete S.math.skills[sk]; if(window.__gen && window.__gen[sk]) SK[sk].gen = window.__gen[sk]; runMath(mathPath(+sk[1]).find(n=>n.skill===sk)); }, sk);
      await page.waitForSelector('.excard .colcard');
      const e = await page.evaluate(() => { const c = document.querySelector('.excard .colcard'), cr = c.getBoundingClientRect(), g = c.querySelector('.colg');
        return { sw: c.scrollWidth, cw: c.clientWidth, out: [...g.querySelectorAll('.cbox')].some(b => { const r = b.getBoundingClientRect(); return r.left < cr.left || r.right > cr.right; }),
          marks: [...g.querySelectorAll('.cs')].some(x=>x.textContent.trim()) || !!g.querySelector('.cd.x, .b1'), page: document.documentElement.scrollWidth, what: g.getAttribute('aria-label') }; });
      const tag = `${W}x${H} ${sk} example ${e.what}`;
      if(e.sw > e.cw || e.out || e.page > W) fail(`${tag}: the grid does not fit its card (${e.sw}/${e.cw})`);
      if(!e.marks) fail(`${tag}: no carry or borrow in the example`);
      if(W === 360 && H === 740) await page.screenshot({path:`${OUT}/example-${sk}.png`});
    }
  }
  await browser.close();
  console.log(errors.length ? `${errors.length} error(s)` : 'col steps ok');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
