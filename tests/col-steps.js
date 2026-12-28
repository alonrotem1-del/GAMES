/* Column exercises (במאונך) solved step by step: g2.col (up to 100), g3.col (+ and −) and g4.vmul levels 1-2 (× by one digit).
   1. the steps of 400 problems per level spell the answer, with the school carries and borrowing (checked without the game's own code),
      and every column hint is short and names what the child sees (the column, "after borrowing", the carried number, the multiplier);
   2. in the game: problems answered digit by digit from the ones column, through the keypad and a hardware keyboard: every right digit
      turns green, its carry goes up to the next column, the borrow marks keep the grid right, and the active column moves left.
      A wrong digit shakes, clears, brings that column's hint and makes the exercise missed, once (no star, the correction round);
      a second wrong digit in the same column fills it in yellow and the child goes on with the next column; slips in other columns
      never end the exercise; an exercise with a yellow column ends with the worked solution. Leading-zero results, a final carry,
      borrowing across zeros, the 💡 hint;
   3. an accidental double tap is one press (keys do nothing for a moment after a right digit, and while a wrong digit shakes), no toast
      covers the keypad, the keyboard listener goes when the exercise ends or leaves the page;
   4. the layout on a small, a normal and a big phone and a tablet: no sideways scroll, nothing under the keypad, every column hint is
      two lines at most, the grid stays put from column to column, the question and the carry row stay in view, the solution shows
      the whole worked grid, and the worked examples (first time and "again") fit their card, with a carry or a borrow from level 2 up only.
   Usage: node col-steps.js   (prints "col steps ok") */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const GAME = 'file://' + path.join(__dirname, '..', 'robi', 'index.html');
const OUT = path.join(__dirname, 'out', 'col'); fs.mkdirSync(OUT, {recursive:true});
const errors = []; const fail = m => { if(errors.length < 40) console.log('✗', m); errors.push(m); };
const D = n => [...String(n)].reverse().map(Number);   // digits from the ones
const COLS = ['אחדות','עשרות','מאות','אלפים','רבבות'];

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
  const txt = h => h.replace(/<[^>]+>/g,'');
  let count = 0, kinds = {};
  for(const [id, levels] of [['g2.col',[1,2,3]], ['g3.col',[1,2,3]], ['g4.vmul',[1,2]]]) for(const l of levels) for(let i=0;i<400;i++){
    const p = M.SK[id].gen(l), k = M.colSteps(p.a, p.b, p.op), s = school(p.a, p.b, p.op); count++;
    if(p.type !== 'col'){ fail(`${id} L${l} is not a column exercise`); continue; }
    if(k.steps.map(x=>x.d).join() !== s.d.join()) fail(`${id} L${l} ${p.a} ${p.op} ${p.b}: steps ${k.steps.map(x=>x.d)} vs ${s.d}`);
    if(s.carries && k.steps.slice(0, s.carries.length).map(x=>x.carry).join() !== s.carries.join()) fail(`${id} L${l} ${p.a} ${p.op} ${p.b}: carries`);
    if(k.steps.length !== String(p.ans).length) fail(`${id} L${l} ${p.a} ${p.op} ${p.b}: ${k.steps.length} boxes for ${p.ans}`);
    // every column hint is short, starts with its column, and talks about the digits the child sees
    const top = D(p.a), A = D(p.a), B = D(p.b); let cin = 0;
    k.steps.forEach((x, c) => { const h = txt(x.hint), ln = txt(x.line), at = `${id} L${l} ${p.a} ${p.op} ${p.b} column ${c}`;
      if(h.length > 80) fail(`${at}: the hint is too long (${h.length}): ${h}`);
      if(c > 0 && /ספרת האחדות/.test(h)) fail(`${at}: "ספרת האחדות" in another column: ${h}`);
      if(c >= Math.max(A.length, B.length)){ if(!/^את ה-\d שהעברנו כותבים בצד שמאל/.test(h)) fail(`${at}: the final carry's hint: ${h}`); return; }
      if(!h.startsWith(COLS[c])) fail(`${at}: the hint does not start with the column's name: ${h}`);
      if(p.op !== '−'){
        const sum = p.op === '+' ? (A[c]||0) + (B[c]||0) + cin : A[c]*p.b + cin, carry = Math.floor(sum/10);
        if(p.op === '×' && !h.includes(`${A[c]} × ${p.b}`)) fail(`${at}: the multiplier is not in the hint: ${h}`);
        // the carried number is in the left-to-right sum (in the carries' colour) and named right after it, outside the sum
        if(cin && !(new RegExp(`^<b>[^<]*</b> <span class="ex" dir="ltr">[^]*<span class="cin">${cin}</span> = [^]*</span> \\(ה-${cin} שהעברנו\\)`).test(x.hint))) fail(`${at}: the carried ${cin} is not named with the sum: ${x.hint}`);
        if(!cin && /שהעברנו/.test(h)) fail(`${at}: "שהעברנו" with nothing carried: ${h}`);
        if(carry && !h.endsWith(p.op === '+' ? ` כותבים את האחדות ומעבירים 1${cin ? '' : ' לעמודה הבאה'}.` : ' אחדות כותבים, עשרות מעבירים.')) fail(`${at}: the carry is not explained: ${h}`);
        // the hint never gives the column's answer: not the sum, not the digit to write
        if(new RegExp(`(^|[^\\d])${sum}([^\\d]|$)`).test(h.replace(/^[^:]*:/, '').replace(/\(ה-\d שהעברנו\)/, '')) && sum >= 10) fail(`${at}: the hint gives away the sum ${sum}: ${h}`);
        if(!carry && /מעבירים/.test(h)) fail(`${at}: a carry is explained where there is none: ${h}`);
        cin = carry; return;
      }
      // subtraction: a top digit that already lent 1 is named "after borrowing", with the digit the grid shows
      const t = top[c], y = B[c]||0, was = t !== A[c];
      if(was !== /אחרי הפריטה/.test(h.split(':')[0]) || was !== /אחרי הפריטה/.test(ln)) fail(`${at}: the top digit is ${t} (printed ${A[c]}), "after borrowing" is ${was?'missing':'wrong'}: ${h} / ${ln}`);
      if(t < y){
        if(!h.includes(`${t} קטן מ-${y}`) || !h.includes(`${t+10} − ${y} =`)) fail(`${at}: the borrow is not explained with the digit ${t}: ${h}`);
        let j = c+1; while(top[j] === 0){ top[j] = 9; j++; } top[j]--;
      } else if(!h.includes(`${t} − ${y} =`)) fail(`${at}: the hint does not use the top digit ${t}: ${h}`); });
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
  page.on('console', m => { if(m.type()==='error' && !/Fetch API cannot load file:/.test(m.text()) && !/\/voice\/he\.js$/.test(m.location().url)) fail('console: ' + m.text()); });
  await page.goto(GAME); await page.waitForTimeout(300);
  await page.evaluate(() => { localStorage.clear(); const p = newProfile({name:'נועה', gender:'f', grade:3}); STORE={profiles:[p],cur:p.id}; save(); });
  await page.reload(); await page.waitForTimeout(300);
  // one exercise in a lesson of its own: a given problem, or a new one from the skill
  const start = (prob, skill, lvl) => page.evaluate(([prob, skill, lvl]) => {
    window.__fin = false; S.math.skills[skill] = {s:1, due:0, up:'', n:3, ok:3};
    if(prob){ const p = colP(prob[0], prob[1], prob[2], {hint:'מתחילים מהאחדות.'}); window.__gen = window.__gen || {}; window.__gen[skill] = window.__gen[skill] || SK[skill].gen; SK[skill].gen = () => p; }
    else if(window.__gen && window.__gen[skill]) SK[skill].gen = window.__gen[skill];
    runLesson({id:'t', kind:'mmix', grade:3, skills:[skill]}, [{t:'math', skill, lvl, key:skill}], {finish:()=>{ window.__fin = true; }, back:()=>mathMap(3), restart:()=>{}});
    const p = L.curP; return {a:p.a, b:p.b, op:p.op, ans:p.ans, type:p.type, steps: colSteps(p.a,p.b,p.op).steps.map(s=>s.d)};
  }, [prob, skill, lvl]);
  const how = ['click', 'tap', 'keyboard'];
  // a key right after another one is a double tap (it does nothing): the child's next digit comes a little later
  let lastT = 0;
  const press = async (d, mode) => {
    if(mode === 'keyboard') await page.keyboard.press(String(d));
    else if(mode === 'click') await page.locator('.dock .key').filter({hasText: new RegExp('^'+d+'$')}).click();
    else await page.evaluate(d => [...document.querySelectorAll('.dock .key')].find(b=>b.textContent===String(d)).click(), d);
  };
  const type = async (d, mode) => { const w = lastT + 400 - Date.now(); if(w > 0) await page.waitForTimeout(w); await press(d, mode); lastT = Date.now(); };
  // a real touch tap on a key, then a pause
  const tap = async (d, gap) => { const bb = await page.locator('.dock .key').filter({hasText: new RegExp('^'+d+'$')}).boundingBox(); await page.touchscreen.tap(bb.x+bb.width/2, bb.y+bb.height/2); if(gap) await page.waitForTimeout(gap); lastT = Date.now(); };
  const state = () => page.evaluate(() => ({ L: L && { stars:L.stars, ms:L.mstat && L.mstat[L.items[0].skill], again:L.items.length-1, hint: (()=>{ const b=document.querySelector('.stage .mhint'); return b && !b.hidden && getComputedStyle(b).visibility !== 'hidden' ? {sol:b.classList.contains('sol'), text:b.textContent} : null; })() },
    dock: (()=>{ const d=document.querySelector('.stage .coldock'); return !!d && !d.hidden; })(), pw: S.power.hint, fin: window.__fin }));
  const grid = () => page.evaluate(readGrid);
  // the exercise is scored (after the praise) or the wrong digit has cleared: waits that do not depend on the machine's speed
  const settle = () => page.waitForFunction(() => L && L.mstat && Object.values(L.mstat).some(m=>m.n), null, {timeout:6000}).catch(()=>{});
  // the digit keys that something else covers (a toast...), and whether a toast is up
  const covered = () => page.evaluate(() => [...document.querySelectorAll('.dock .key')].filter(k => { if(!k.textContent) return false; const r = k.getBoundingClientRect(), e = document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); return !k.contains(e); }).map(k=>k.textContent));
  const toastUp = () => page.evaluate(() => document.getElementById('toast').classList.contains('show'));
  const cleared = i => page.waitForFunction(i => !document.querySelector(`.colg .cbox[data-c="${i}"]`).textContent, i, {timeout:4000}).catch(()=>{});
  const filledIn = i => page.waitForFunction(i => { const b = document.querySelector(`.colg .cbox[data-c="${i}"]`); return b.classList.contains('shown') && !b.classList.contains('on'); }, i, {timeout:5000}).catch(()=>{});
  const keydowns = async () => { const cdp = await ctx.newCDPSession(page); const { result } = await cdp.send('Runtime.evaluate', {expression:'document'});
    const { listeners } = await cdp.send('DOMDebugger.getEventListeners', {objectId: result.objectId}); await cdp.detach(); return listeners.filter(x=>x.type==='keydown').length; };
  const colHint = (text, i) => text.replace(/^💡\s*/, '').startsWith(COLS[i]) || /בצד שמאל/.test(text);

  /* play one exercise. wrongs: {column: 1 or 2 wrong digits there}. One wrong digit: the column hint, then the right digit;
     two: the column is filled in yellow and the next one lights up. At the end: praise, or the worked solution if a column was filled in */
  async function play(p, tag, mode, wrongs = {}){
    const n = p.steps.length, yellow = Object.values(wrongs).some(x=>x>1), missed = Object.keys(wrongs).length > 0;
    for(let i=0;i<n;i++){
      let g = await grid();
      if(!/\bon\b/.test(g.box[i].cls)) fail(`${tag}: box ${i} is not the active one (${g.box[i].cls})`);
      if(g.band !== Object.keys(g.top).length - i) fail(`${tag}: the lit column is ${g.band}, not over box ${i}`);
      if(Object.values(g.box).some((b,j)=>j>i && b.v)) fail(`${tag}: a box left of the active one has a digit`);
      const w = wrongs[i] || 0;
      for(let t=0;t<w;t++){
        const d = (p.steps[i] + 3 + t) % 10; await type(d, mode === 'click' ? 'tap' : mode);
        g = await grid(); const s = await state();
        if(!/bad/.test(g.box[i].cls) || g.box[i].v !== String(d)) fail(`${tag}: a wrong digit does not shake (${g.box[i].cls} "${g.box[i].v}")`);
        if(!s.L.hint || s.L.hint.sol || !colHint(s.L.hint.text, i)) fail(`${tag}: no column hint after a wrong digit in column ${i}: ${JSON.stringify(s.L.hint)}`);
        if(!s.dock) fail(`${tag}: the keypad went away after a wrong digit`);
        const cov = await covered(); if(cov.length || await toastUp()) fail(`${tag}: after a wrong digit, keys ${cov} are covered (toast up: ${await toastUp()})`);
        if(p.op === '−') judge(p, g, i, tag + ' after a wrong digit');   // the borrow marks of that column are drawn
        if(t === 0 && w === 1){ await cleared(i); g = await grid();
          if(g.box[i].v || /bad/.test(g.box[i].cls) || !/\bon\b/.test(g.box[i].cls)) fail(`${tag}: the wrong digit did not clear (${g.box[i].cls} "${g.box[i].v}")`); }
        if(t === 0 && w > 1) await cleared(i);
      }
      if(w > 1){   // missed twice: the right digit in yellow, with its marks, and the child goes on
        await filledIn(i); g = await grid(); const s = await state(); lastT = Date.now();
        if(!/shown/.test(g.box[i].cls) || g.box[i].v !== String(p.steps[i])) fail(`${tag}: column ${i} missed twice is not filled in yellow (${g.box[i].cls} "${g.box[i].v}")`);
        judge(p, g, i+1, `${tag} filled in ${i}`);
        if(i < n-1 && (!s.dock || (s.L.hint && s.L.hint.sol) || !/\bon\b/.test(g.box[i+1].cls))) fail(`${tag}: the exercise did not go on after column ${i} was filled in: ${JSON.stringify(s)}`);
        if(i < n-1 && s.L.hint) fail(`${tag}: the hint of a filled-in column stays`);
        continue;
      }
      await type(p.steps[i], mode);
      g = await grid();
      if(!/right/.test(g.box[i].cls) || g.box[i].v !== String(p.steps[i])) fail(`${tag}: a right digit is not green`);
      judge(p, g, i+1, `${tag} step ${i}`);
      if(w){ const s = await state(); if(s.L.hint && !s.L.hint.sol) fail(`${tag}: the column hint stays after the column is done`); }
    }
    if(yellow){
      await page.waitForSelector('.stage > .dock > .btn-go', {timeout:4000}).catch(()=>{});
      const s2 = await state(), g2 = await grid();
      if(!s2.L.hint || !s2.L.hint.sol) fail(`${tag}: an exercise with a filled-in column does not end with the solution`);
      if(s2.dock) fail(`${tag}: the keypad stays after the solution`);
      if(Object.values(g2.box).map(b=>b.v).reverse().join('') !== String(p.ans)) fail(`${tag}: the solution grid shows ${Object.values(g2.box).map(b=>b.v).reverse().join('')}, not ${p.ans}`);
      if(Object.values(g2.box).some(b=>!/right|shown/.test(b.cls))) fail(`${tag}: a box of the solution is not filled in`);
      if(g2.band !== null) fail(`${tag}: a column is still lit after the solution`);
      if(await toastUp()) fail(`${tag}: a toast covers the solution`);
      if(await keydowns()) fail(`${tag}: the keyboard listener stays after the solution`);
      await page.waitForTimeout(500);   // the smooth scroll to the worked grid
      const top = await page.evaluate(() => document.querySelector('.colg .cs').getBoundingClientRect().top - document.querySelector('.stage').getBoundingClientRect().top);
      if(top < -1) fail(`${tag}: the top of the worked grid (carries, borrow marks) is scrolled out of view by ${-top}px`);
      judge(p, g2, n, tag + ' solution');
      await page.click('.stage > .dock > .btn-go'); await settle();
    } else {
      if(await keydowns()) fail(`${tag}: the keyboard listener stays after the last digit`);
      await settle(); await page.waitForTimeout(100);
    }
    const s = await state();
    if(!s.L || !s.L.ms || s.L.ms.n !== 1 || s.L.ms.ok !== (missed?0:1) || s.L.stars !== (missed?0:1) || s.L.again !== (missed?1:0)) fail(`${tag}: score after the exercise: ${JSON.stringify(s.L)}`);
    if(!missed && !s.fin) fail(`${tag}: the lesson did not end after the last digit`);
  }

  // many generated problems, typed in three ways; some with a wrong digit, some with a column missed twice, some with slips in two columns
  let k = 0;
  for(const [skill, lvl, times] of [['g2.col',1,3], ['g2.col',2,3], ['g2.col',3,4], ['g3.col',1,4], ['g3.col',2,8], ['g3.col',3,8], ['g4.vmul',1,4], ['g4.vmul',2,6]]) for(let t=0;t<times;t++, k++){
    const p = await start(null, skill, lvl), tag = `${skill} L${lvl} ${p.a} ${p.op} ${p.b}`;
    if(p.type !== 'col'){ fail(`${tag}: not a column exercise`); continue; }
    const n = p.steps.length, plan = [{}, {[k % n]: 1}, {}, {[k % n]: 2}, {0: 1, [n-1]: 1}, {1: 2, [n-1]: 1}][k % 6];
    await play(p, tag, how[k % 3], plan);
  }
  // the cases that matter most
  const cases = [
    [[42,37,'−'], 'g2.col', 'two digits, a one-digit result'],
    [[80,35,'−'], 'g2.col', 'two digits, borrowing over a 0 in the ones', {0: 2, 1: 1}],
    [[5003,1237,'−'], 'g3.col', 'borrowing across zeros'],
    [[7212,1856,'−'], 'g3.col', 'a crossed-out digit that borrows again (10)', {1: 2}],
    [[8040,3075,'−'], 'g3.col', 'a lent digit that borrows across a 0', {1: 1}],
    [[5000,4998,'−'], 'g3.col', 'a one-digit result'],
    [[3200,2600,'−'], 'g3.col', 'a shorter result with zeros inside', {0: 2, 2: 2}],
    [[1000,1,'−'], 'g3.col', '999'],
    [[5678,4567,'+'], 'g3.col', 'a final carry: 5 boxes'],
    [[5955,4155,'+'], 'g3.col', 'a final carry missed twice', {4: 2}],
    [[1234,2322,'+'], 'g3.col', 'the parent\'s example'],
    [[5022,1873,'+'], 'g3.col', 'slips in two columns: the child finishes the exercise', {0: 1, 3: 1}],
    [[87,7,'×'], 'g4.vmul', 'a two-digit last step (8 × 7 + 4 = 60)'],
    [[99,9,'×'], 'g4.vmul', 'a carry of 8', {1: 2}],
    [[305,7,'×'], 'g4.vmul', 'a 0 in the middle', {1: 1}],
  ];
  for(const [prob, skill, what, wrongs] of cases){
    const p = await start(prob, skill, 2), tag = `${what} (${prob.join(' ')})`;
    const want = {5003:4, 5000:1, 3200:3, 1000:3, 5678:5, 5955:5, 87:3, 99:3}[prob[0]];
    if(want && p.steps.length !== want) fail(`${tag}: ${p.steps.length} boxes, should be ${want}`);
    if(prob[0] === 5003){ await type(p.steps[0], 'tap'); const g = await grid();
      const marks = [3,2,1].map(c=>`${g.top[c].crossed?'x':''}${g.top[c].above}`).join(' ') + (g.top[0].b1 ? ' 1' : '');
      if(marks !== 'x4 x9 x9 1') fail(`${tag}: the borrow marks after the ones are "${marks}"`);
      for(let i=1;i<p.steps.length;i++) await type(p.steps[i], 'tap'); await settle(); continue; }
    if(prob[0] === 5678){ for(let i=0;i<4;i++) await type(p.steps[i], 'tap');
      await page.evaluate(() => L.pw.hint && document.querySelector('#pwbar [data-k="hint"]').click());
      const s = await state(); if(!s.L.hint || !/בצד שמאל/.test(s.L.hint.text)) fail(`${tag}: the last box has no "write the 1 on the left" hint: ${JSON.stringify(s.L.hint)}`);
      await type(1, 'tap'); await settle(); const s2 = await state(); if(s2.L.ms.ok !== 1) fail(`${tag}: the 💡 hint should not cost the star`); continue; }
    if(prob[0] === 87){   // the multiplier is used in every step: it is lit with the active column while the exercise is solved
      const lit = () => page.evaluate(() => { const m = document.querySelector('.colg.live .cd.mul'); return m ? m.textContent + ' ' + getComputedStyle(m).backgroundColor : null; });
      const l0 = await lit(); if(!l0 || !l0.startsWith('7 ') || /rgba\(0, 0, 0, 0\)|transparent/.test(l0)) fail(`${tag}: the multiplier 7 is not lit: ${l0}`);
      await type(p.steps[0], 'tap'); if(!await lit()) fail(`${tag}: the multiplier is not lit on the next step`);
      for(let i=1;i<p.steps.length;i++) await type(p.steps[i], 'tap'); await settle();
      if(await lit()) fail(`${tag}: the multiplier stays lit after the exercise`);
      await play(await start(prob, skill, 2), tag, 'tap', {1: 1});
      continue; }
    await play(p, tag, 'tap', wrongs || {});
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

  /* ---------- 3. double taps, toasts, the keyboard listener ---------- */
  // real touch taps on 4302 − 1675 (the ones digit is 7, the tens 2)
  { const p = await start([4302, 1675, '−'], 'g3.col', 2); await page.waitForTimeout(200);
    // a wrong digit tapped twice (120 ms), and another key while it shakes: one mistake, the hint, not the solution, not a filled-in column
    await tap(8, 120); await tap(8, 150); await tap(1, 100);
    let s = await state(), g = await grid();
    if(g.box[0].v !== '8' || !/bad/.test(g.box[0].cls)) fail(`a key while a wrong digit shakes was taken: ${JSON.stringify(g.box[0])}`);
    if(!s.L.hint || s.L.hint.sol || !s.dock) fail(`a double tap on a wrong digit counts as two mistakes: ${JSON.stringify(s.L.hint)}`);
    if(await page.evaluate(() => getComputedStyle(document.getElementById('toast')).pointerEvents) !== 'none') fail('the toast can take taps');
    const cov = await covered(); if(cov.length) fail(`keys ${cov} are covered after a wrong digit`);
    await cleared(0); await page.waitForTimeout(50);
    // the right digit right after the wrong one has cleared counts, and is green (one miss in this column, not two)
    await tap(7, 120); await tap(7, 100); await tap(5, 300);
    g = await grid(); if(g.box[0].v !== '7' || !/right/.test(g.box[0].cls) || g.box[1].v) fail(`a double tap on the right digit, or another key right after it: ${JSON.stringify(g.box)}`);
    if((await state()).L.hint) fail('the column hint stays after its column');
    for(let i=1;i<p.steps.length;i++) await type(p.steps[i], 'tap'); await settle();
    s = await state(); if(!s.L.ms || s.L.ms.n !== 1 || s.L.ms.ok !== 0 || s.L.again !== 1 || s.L.stars !== 0) fail(`double taps: score ${JSON.stringify(s.L)}`); }
  // a hardware key held down repeats: one digit
  { const p = await start([4302, 1675, '−'], 'g3.col', 2); await page.waitForTimeout(200);
    await page.keyboard.down('7'); await page.keyboard.down('7'); await page.keyboard.down('7'); await page.keyboard.up('7'); await page.waitForTimeout(100);
    const g = await grid(); if(g.box[0].v !== '7' || g.box[1].v) fail(`a held key typed more than one digit: ${JSON.stringify(g.box)}`); }
  // a hardware keyboard types fast: after a right digit the next key counts at once (only a tap waits out a double tap)
  { const p = await start([4302, 1675, '−'], 'g3.col', 2); await page.waitForTimeout(200);
    await page.keyboard.press(String(p.steps[0])); await page.waitForTimeout(80); await page.keyboard.press(String(p.steps[1])); await page.waitForTimeout(80);
    const g = await grid(); if(g.box[0].v !== String(p.steps[0]) || g.box[1].v !== String(p.steps[1])) fail(`fast typing on a keyboard lost a digit: ${JSON.stringify(g.box)}`); }
  // a toast that comes while the keypad is on screen (the correction round) sits over the top bar, not over the keypad
  { await start([4302, 1675, '−'], 'g3.col', 2);
    await page.evaluate(() => { L.missed.push(Object.assign({}, L.items[0])); L.i = 1; nextItem(); }); await page.waitForTimeout(500);
    if(!await toastUp()) fail('the correction round toast did not show');
    const cov = await covered(); if(cov.length) fail(`the correction round toast covers keys ${cov}`);
    const ty = await page.evaluate(() => { const t = document.getElementById('toast').getBoundingClientRect(), d = document.querySelector('.coldock').getBoundingClientRect(); return t.bottom <= d.top; });
    if(!ty) fail('the correction round toast is over the keypad');
    await page.screenshot({path:`${OUT}/round-toast.png`}); }
  // the keyboard listener: one at most, however many column exercises; none after an exercise ends, after the solution, after leaving
  { for(let t=0;t<12;t++) await start(null, 'g3.col', 2);
    let n = await keydowns(); if(n !== 1) fail(`${n} keydown listeners while a column exercise is on screen (after 12)`);
    await page.click('#x'); await page.click('#leave'); await page.waitForTimeout(200);
    n = await keydowns(); if(n) fail(`${n} keydown listeners after leaving the lesson`);
    await page.keyboard.press('5'); }
  // a column missed twice, then the screen is left at once: nothing of the old exercise runs on the new one (no solution, the 💡 stays on)
  { const p = await start([5000, 4998, '−'], 'g3.col', 2); await page.waitForTimeout(200);
    await type((p.steps[0]+3)%10, 'tap'); await cleared(0); await type((p.steps[0]+4)%10, 'tap');
    await start([4302, 1675, '−'], 'g3.col', 2); await page.waitForTimeout(2000);
    const s = await page.evaluate(() => ({ pw: typeof L.pw.hint, sol: !!document.querySelector('.stage > .btn-go, .stage > .dock > .btn-go, .stage .mhint.sol'), boxes: [...document.querySelectorAll('.colg .cbox')].map(b=>b.textContent).join('') }));
    if(s.pw !== 'function' || s.sol || s.boxes) fail(`the exercise that was left still acts on the next one: ${JSON.stringify(s)}`); }
  // a number answer: two quick wrong answers, the "almost" toast of the first must not cover the solution and its button
  { await page.evaluate(() => { S.math.skills['g4.vmul'] = {s:1, due:0, up:'', n:3, ok:3}; if(window.__gen && window.__gen['g4.vmul']) SK['g4.vmul'].gen = window.__gen['g4.vmul'];
      runLesson({id:'t', kind:'mmix', grade:4, skills:['g4.vmul']}, [{t:'math', skill:'g4.vmul', lvl:3, key:'x'}], {finish:()=>{}, back:()=>{}, restart:()=>{}}); });
    const n = String((await page.evaluate(() => L.curP.ans)) + 1);
    for(const k of [...n]) await page.locator('.numpad .key', {hasText:k}).first().click(); await page.click('.btn.check'); await page.waitForTimeout(200);
    if(!await toastUp()) fail('the "almost" toast did not show for a number answer');
    await page.click('.btn.check'); await page.waitForTimeout(300);
    if(await toastUp()) fail('the "almost" toast covers the solution'); }

  /* ---------- 4. layout ---------- */
  // states: 'five' (5 answer boxes), 'hint' and 'mul' (a wrong digit: the column hint, then the next column and its hint), 'sol' (a column
  // missed twice, then the rest: the worked grid)
  const geo = () => page.evaluate(() => { const R = s => { const e = document.querySelector(s); if(!e) return null; const r = e.getBoundingClientRect(); return {t:r.top, b:r.bottom, l:r.left, r:r.right}; };
    const hint = document.querySelector('.stage .mhint'); return { sw: document.documentElement.scrollWidth, grid: R('.colg'), card: R('.colcard'), cs: R('.colg .cs'), row: [...document.querySelectorAll('.colg .cbox')].map(e=>{ const r=e.getBoundingClientRect(); return {t:r.top,b:r.bottom,l:r.left,r:r.right,w:r.width}; }),
      pad: document.querySelector('.dock') && !document.querySelector('.dock').hidden ? R('.dock .numpad .key') : null, stage: R('.stage'), bubble: R('.stage .bubble'), hint: hint && !hint.hidden && getComputedStyle(hint).visibility !== 'hidden' ? R('.stage .mhint') : null,
      digit: parseFloat(getComputedStyle(document.querySelector('.colg .cd')).fontSize) }; });
  const still = () => page.waitForFunction(() => new Promise(res => { const st = document.querySelector('.stage'), a = st.scrollTop; setTimeout(() => res(st.scrollTop === a), 150); }), null, {timeout:3000}).catch(()=>{});
  const hintUp = () => page.waitForFunction(() => { const h = document.querySelector('.stage .mhint'), k = document.querySelector('.dock .numpad .key'); return h && !h.hidden && getComputedStyle(h).visibility !== 'hidden' && h.getBoundingClientRect().bottom <= k.getBoundingClientRect().top + 1; }, null, {timeout:3000}).catch(()=>{});
  for(const [W,H] of [[320,568],[360,640],[360,740],[390,844],[412,915],[800,1280]]){
    await page.setViewportSize({width:W, height:H});
    // every column hint of many problems, in the lesson's hint box: two lines at most
    { await start([5003,1237,'−'], 'g3.col', 2);
      const r = await page.evaluate(() => { const box = document.querySelector('.stage .mhint'), keep = box.innerHTML; box.className = 'mhint'; box.style.minHeight = '0';
        const cs = getComputedStyle(box), lh = parseFloat(cs.lineHeight), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), long = []; let n = 0;
        const probs = [[5003,1237,'−'],[8040,3075,'−'],[7212,1856,'−'],[5678,4567,'+'],[797,6,'×'],[87,7,'×'],[999,9,'×'],[9000,1,'−'],[1000,999,'−'],[5955,4155,'+']];
        for(const [id, ls] of [['g2.col',[1,2,3]],['g3.col',[1,2,3]],['g4.vmul',[1,2]]]) for(const l of ls) for(let i=0;i<120;i++){ const p = (window.__gen && window.__gen[id] || SK[id].gen)(l); probs.push([p.a,p.b,p.op]); }
        for(const [a,b,op] of probs) colSteps(a,b,op).steps.forEach((s,c) => { box.innerHTML = '💡 ' + s.hint; n++;
          const lines = Math.round((box.getBoundingClientRect().height - pad) / lh); if(lines > 2 && long.length < 5) long.push(`${lines} lines: ${box.textContent}`); });
        box.className = 'mhint spent'; box.style.minHeight = ''; box.innerHTML = keep; return { n, long }; });
      r.long.forEach(x => fail(`${W}x${H}: a column hint is more than two lines: ${x}`)); }
    for(const [prob, label, wrongs] of [[[5678,4567,'+'], 'five', {}], [[5003,1237,'−'], 'hint', {0:1, 2:1}], [[999,9,'×'], 'mul', {1:1, 2:1}], [[4302,1675,'−'], 'sol', {0:2}]]){
      const p = await start(prob, prob[2]==='×' ? 'g4.vmul' : 'g3.col', 2); await page.waitForTimeout(300);
      const r0 = await geo(), tag = `${W}x${H} ${label}`, tops = [];
      const check = (r, when) => {
        if(r.sw > W) fail(`${tag} ${when}: the page scrolls sideways by ${r.sw - W}px`);
        if(r.card.l < 0 || r.card.r > W) fail(`${tag} ${when}: the grid card does not fit (${r.card.l}..${r.card.r})`);
        if(r.pad && r.row.some(b => b.b > r.pad.t + 1)) fail(`${tag} ${when}: the answer boxes go under the keypad`);
        if(r.row.some(b => b.t < r.stage.t - 1)) fail(`${tag} ${when}: the answer boxes are scrolled out of view`);
        if(r.cs.t < r.stage.t - 1) fail(`${tag} ${when}: the carry row (borrow marks) is under the top bar by ${Math.round(r.stage.t - r.cs.t)}px`);
        if(r.row.some(b => b.w < 34) || r.digit < 26) fail(`${tag} ${when}: the boxes (${Math.round(r.row[0].w)}px) or digits (${r.digit}px) are too small`);
        if(r.hint && r.pad && r.hint.b > r.pad.t + 1) fail(`${tag} ${when}: the hint goes under the keypad`);
        if(r.pad && (r.bubble.t < r.stage.t - 1 || r.bubble.b > r.pad.t)) fail(`${tag} ${when}: the question is out of view (${Math.round(r.bubble.t - r.stage.t)}px)`);
      };
      check(r0, 'at the start');
      if(label === 'five'){ await page.screenshot({path:`${OUT}/${W}x${H}-five.png`}); continue; }   // (measured, not typed)
      for(let i=0;i<p.steps.length;i++){
        const w = wrongs[i] || 0;
        for(let t=0;t<w;t++){ await type((p.steps[i]+5+t)%10, 'tap');
          if(t === 0){ await hintUp(); await still(); const r = await geo(); check(r, `hint ${i}`); if(!r.hint) fail(`${tag}: no hint in column ${i}`); tops.push(r.grid.t);
            if(i === Object.keys(wrongs).map(Number)[0]) await page.screenshot({path:`${OUT}/${W}x${H}-${label}.png`}); }
          if(t === 0) await cleared(i); }
        if(w > 1){ await filledIn(i); lastT = Date.now(); if(i < p.steps.length - 1){ await still(); const r = await geo(); check(r, `filled in ${i}`); tops.push(r.grid.t); } continue; }
        await type(p.steps[i], 'tap');
        if(w && i < p.steps.length - 1){ await still(); const r = await geo(); check(r, `column ${i} done`); if(r.hint) fail(`${tag}: the hint stays after its column`); tops.push(r.grid.t); }
      }
      // from the first hint on, the grid stays where it is: no jump up or down from column to column
      if(tops.length > 1 && Math.max(...tops) - Math.min(...tops) > 2) fail(`${tag}: the grid moves ${Math.round(Math.max(...tops) - Math.min(...tops))}px between columns (${tops.map(Math.round)})`);
      if(label === 'sol'){ await page.waitForSelector('.stage > .dock > .btn-go', {timeout:4000}).catch(()=>{}); await page.waitForTimeout(600); await still();
        const r = await geo(); if(r.sw > W) fail(`${tag}: the page scrolls sideways`);
        if(r.cs.t < r.stage.t - 1) fail(`${tag}: the solution hides the top of the worked grid by ${Math.round(r.stage.t - r.cs.t)}px`);
        // the only way on, "הבנתי, ממשיכים", is on screen at once, also on the smallest phone
        const bt = await page.evaluate(() => { const b = document.querySelector('.stage > .dock > .btn-go'); if(!b) return null; const r = b.getBoundingClientRect(); return {t:r.top, b:r.bottom, h:innerHeight}; });
        if(!bt || bt.b > bt.h + .5 || bt.t < 0) fail(`${tag}: the continue button after the solution is not on screen: ${JSON.stringify(bt)}`);
        await page.screenshot({path:`${OUT}/${W}x${H}-sol.png`}); }
      else await settle();
    }
    // the worked examples (first time, and "again" at a level): nothing is carried at level 1 of adding and taking away, as in the child's own
    // exercises there; from level 2 up there is a carry or a borrow (tests/math-lesson.js: which example comes when). The grid fits its card
    for(const [sk, again] of [['g2.col', 0], ['g2.col', 2], ['g2.col', 3], ['g3.col', 0], ['g4.vmul', 0], ['g4.vmul', 2], ['g3.col', 1], ['g3.col', 2], ['g3.col', 3]]){
      await page.evaluate(([sk, again]) => { if(window.__gen && window.__gen[sk]) SK[sk].gen = window.__gen[sk];
        if(!again){ delete S.math.skills[sk]; runMath(mathPath(+sk[1]).find(n=>n.skill===sk)); }
        else runLesson({id:'t', kind:'mmix', grade:3, skills:[sk]}, [{t:'mexample', skill:sk, noStar:true, again:true, lvl:again}], {finish:()=>{}, back:()=>{}, restart:()=>{}}); }, [sk, again]);
      await page.waitForSelector('.excard .colcard');
      const e = await page.evaluate(() => { const c = document.querySelector('.excard .colcard'), cr = c.getBoundingClientRect(), g = c.querySelector('.colg');
        return { sw: c.scrollWidth, cw: c.clientWidth, out: [...g.querySelectorAll('.cbox, .cd, .cs')].some(b => { const r = b.getBoundingClientRect(); return r.left < cr.left - .5 || r.right > cr.right + .5; }),
          marks: [...g.querySelectorAll('.cs')].some(x=>x.textContent.trim()) || !!g.querySelector('.cd.x, .b1'), page: document.documentElement.scrollWidth, what: g.getAttribute('aria-label') }; });
      const tag = `${W}x${H} ${sk} ${again ? 'again L'+again : 'first'} example ${e.what}`;
      if(e.sw > e.cw || e.out || e.page > W) fail(`${tag}: the grid does not fit its card (${e.sw}/${e.cw})`);
      if(again > 1 ? !e.marks : e.marks && sk !== 'g4.vmul') fail(`${tag}: ${e.marks ? 'a carry or a borrow the child has not met yet' : 'no carry or borrow in the example'}`);
      if(W === 360 && H === 740 && !again) await page.screenshot({path:`${OUT}/example-${sk}.png`});
    }
  }
  // a new child's first column exercise: Robi's first-time line sits in the bubble; on the smallest phone the question, the boxes and the hint stay in view
  await page.setViewportSize({width:320, height:568});
  { await page.evaluate(() => { S.tips = {v143:true}; }); const tag = '320x568 first-time line';
    const p = await start([5003,1237,'−'], 'g3.col', 2); await page.waitForTimeout(300); const r = await geo();
    if(!await page.$('.stage .bubble .coach')) fail(`${tag}: no first-time line in the bubble`);
    if(r.sw > 320) fail(`${tag}: the page scrolls sideways by ${r.sw - 320}px`);
    if(r.row.some(b => b.b > r.pad.t + 1)) fail(`${tag}: the answer boxes go under the keypad`);
    if(r.cs.t < r.stage.t - 1) fail(`${tag}: the carry row is under the top bar`);
    if(r.bubble.t < r.stage.t - 1 || r.bubble.b > r.pad.t) fail(`${tag}: the question is out of view`);
    await type((p.steps[0]+5)%10, 'tap'); await hintUp(); await still(); const r1 = await geo();
    if(!r1.hint || r1.hint.b > r1.pad.t + 1) fail(`${tag}: the column hint is missing or under the keypad`);
    if(r1.row.some(b => b.t < r1.stage.t - 1 || b.b > r1.pad.t + 1)) fail(`${tag}: the answer boxes leave the view with the hint`);
    await page.screenshot({path:`${OUT}/320x568-coach.png`});
    if(await page.evaluate(() => !S.tips['c.col'])) fail(`${tag}: the first-time line was not marked as seen`); }
  await browser.close();
  console.log(errors.length ? `${errors.length} error(s)` : 'col steps ok');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
