const { chromium, devices } = require('playwright');
const GAME = 'file://' + require('path').join(__dirname, '..', 'robi', 'index.html');
const OUT = process.argv[2] || require('path').join(__dirname, 'out', 'flow'); const fs=require('fs'); fs.mkdirSync(OUT,{recursive:true});
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 5'] });
  await ctx.addInitScript(() => {
    window.__spoken = [];
    window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
    const ss = window.speechSynthesis;
    if (ss) { ss.getVoices = () => [{name:'Carmit',lang:'he-IL'},{name:'Samantha',lang:'en-US'}];
      ss.speak = u => { window.__spoken.push(u.lang + ': ' + u.text); setTimeout(() => u.onend && u.onend(), 15); }; ss.cancel = () => {}; }
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  // under file:// Chromium refuses fetch() of the recorded voice (the game then uses the device voice): not a game error. Nor is a
  // missing voice/he.js (the Hebrew not recorded yet: the device voice reads it)
  page.on('console', m => { if (m.type() === 'error' && !/^Fetch API cannot load file:.*\/voice\/([ns]|h[a-z0-9]+)-[0-9a-f]+\.mp3/.test(m.text()) && !/\/voice\/he\.js$/.test(m.location().url)) errors.push('console: ' + m.text()); });
  const shot = async n => { await page.waitForTimeout(350); await page.screenshot({ path: `${OUT}/${n}.png` }); };
  for(const n of ['m-hint', 'm-solution']) fs.rmSync(`${OUT}/${n}.png`, { force:true });      // the wrong-answer path must write them again
  await page.goto(GAME); await page.waitForTimeout(500);
  await shot('01-splash');
  await page.click('.plist .btn'); await page.waitForSelector('#pf');
  await page.fill('#pname', 'נועה'); await page.click('#pg [data-v="f"]'); await page.click('#pgr [data-v="5"]');
  await shot('02-form');
  await page.click('#pf button[type=submit]'); await page.waitForSelector('.hub'); await shot('03-hub');
  // ---------- Robi's first tour (a new child): the stars, then "מתחילים" starts the first lesson (grade 5: Robi's tower, by itself) ----------
  const steps = await page.evaluate(()=>TOUR.list.length);
  for(let k=1; k<=steps; k++){ await page.waitForTimeout(120); if(k===1||k===3||k===steps) await shot('04-tour'+k); if(k<steps){ await page.click('.tour-next'); await page.waitForTimeout(80); } }
  await page.click('.tour-next'); await page.waitForTimeout(400);
  if(!await page.evaluate(()=>!!L && !document.querySelector('.tour'))) errors.push('the tour did not start the first lesson');
  // ---------- Robi's tower: a girl of grade 5 starts on floor 2 (all right), then floor 3 (two right and "don't know"): level 3 from its start.
  // Its buttons are tapped as elements (a page click scrolls the stage first); one try a question, so each is answered once ----------
  if(await page.evaluate(()=>!L || L.node.id!=='place')) errors.push('the first tour of a grade-5 child did not open Robi\'s tower');
  await shot('05-tower-intro');
  const towerStep = () => page.evaluate(() => { const it = L && L.node.place && L.items[L.i], st = document.getElementById('stage');
    if(!it || it === window.__tw || st.querySelector('.picked')) return 'wait';
    const go = b => { if(!b || b.disabled || tapTooSoon()) return 'wait'; window.__tw = it; b.click(); return it.t + (it.fl ? '.' + it.fl : ''); };      // (a tower screen takes no tap in its first moments)
    if(it.t==='placeintro' || it.t==='floor') return go(st.querySelector('.towercard') && st.querySelector('.btn-go'));
    if(it.t==='yesno') return go(st.querySelector('.yn .no'));      // the warm-up: "Is it a horse?" under the cow
    if(it.fl===3 && (L.pf && L.pf[3] || []).length===2) return go(document.querySelector('#pwbar .idk'));      // floor 3's third question
    const cs = [...st.querySelectorAll('.choice')]; if(!cs.length || cs.some(b => b.disabled)) return 'wait';
    return go(cs.find(b => b._o === (it.ans || it.w))); });
  const towerDone = [];
  for(let k=0; k<120 && !await page.$('.celebrate'); k++){
    const t = await page.evaluate(() => L && L.items[L.i] && L.items[L.i].t + (L.items[L.i].fl ? '.' + L.items[L.i].fl : ''));
    if(t==='listen4.2' && !towerDone.includes('q')){ towerDone.push('q'); await shot('06-tower-question'); }
    if(t==='floor' && !towerDone.includes('f')){ towerDone.push('f'); await shot('07-tower-floor'); }
    const r = await towerStep(); if(r==='wait'){ await page.waitForTimeout(150); continue; }
    towerDone.push(r); await page.waitForTimeout(r==='yesno' ? 1800 : 600);
  }
  await page.waitForSelector('.celebrate'); await shot('08-tower-top');
  const top = await page.evaluate(() => ({ eng:S.eng && [S.eng.lv, S.eng.sk, S.eng.pl, S.eng.by, (S.eng.f||[]).join()].join('|'), text:document.querySelector('.celebrate').textContent, badge:!!document.querySelector('.celebrate .lvbadge') }));
  if(top.eng !== '3|0|1|test|-1,3,2' || top.badge || /רמה/.test(top.text) || !/טיפסת על המגדל!/.test(top.text)) errors.push('Robi\'s tower: ' + JSON.stringify(top) + ' after ' + towerDone.join());
  await page.evaluate(() => document.getElementById('cont').click()); await page.waitForSelector('#map'); await shot('09-tower-map');
  const startCur = await page.evaluate(() => { const c = document.querySelector('#map .wnode.cur'); return c && c.getAttribute('aria-label'); });
  if(startCur !== 'שיעור מי אני?') errors.push('after the tower the map starts at ' + startCur);
  await page.click('#back'); await page.waitForSelector('.hub');

  // ---------- math lesson, grade 5 ----------
  async function answerMath(wrongFirst){
    const p = await page.evaluate(() => L && L.curP);
    if(!p) return false;
    const typeVals = async (vals) => { // vals: array of [boxIndex, string]
      for(const [bi, str] of vals){ if(str==null) continue; await page.locator('.fbox').nth(bi).click(); for(const ch of String(str)){ await page.locator('.numpad .key', {hasText: ch}).first().click(); } }
    };
    const wrongNum = String((p.ans||0)+1);
    if(p.type==='num'){
      if(wrongFirst){ await typeVals([[0, wrongNum]]); await page.click('.btn.check'); await page.waitForTimeout(500); await shot('m-hint');
        for(let i=0;i<wrongNum.length;i++) await page.locator('.numpad .key',{hasText:'⌫'}).click();
        await typeVals([[0, wrongNum]]); await page.click('.btn.check'); await page.waitForTimeout(700); await shot('m-solution');
        await page.click('.stage .btn-go:not(.check)'); return true; }
      const s = String(Math.round(p.ans*1e6)/1e6); await typeVals([[0, s]]); await page.click('.btn.check');
    } else if(p.type==='fields'){ await typeVals(p.fields.map((f,i)=>[i,String(f.ans)])); await page.click('.btn.check'); }
    else if(p.type==='frac'){
      const w=Math.floor(p.an/p.ad), r=p.an%p.ad;
      let v = p.mode==='improper'||p.whole===false ? [null, p.an, p.ad] : r ? [w||null, r, p.ad] : [w, null, null];
      if(p.whole===false && p.mode!=='improper') v=[null,p.an,p.ad];
      const boxes = await page.locator('.fbox').count(); const off = boxes===2 ? -1 : 0;
      await typeVals(v.map((x,i)=>[i+off, x==null?null:String(x)]).filter(([i,x])=>i>=0 && x!=null)); await page.click('.btn.check');
    } else if(p.type==='nl'){
      await page.evaluate(() => { const p=L.curP, svg=document.querySelector('.nlwrap svg'), r=svg.getBoundingClientRect(); const x = r.left + (16 + (p.ans-p.nl.min)/(p.nl.max-p.nl.min)*288)*r.width/320;
        svg.dispatchEvent(new PointerEvent('pointerdown',{clientX:x, clientY:r.top+r.height/2, bubbles:true})); });
      await page.click('.btn.check');
    } else if(p.type==='col'){   // a column exercise: one digit at a time, from the ones column; each digit is checked at once
      const ds = await page.evaluate(() => colSteps(L.curP.a, L.curP.b, L.curP.op).steps.map(s=>s.d));
      // (a key right after another one is a double tap and does nothing: the next digit comes a little later)
      const key = async d => { await page.locator('.dock .key').filter({hasText: new RegExp('^'+d+'$')}).click(); await page.waitForTimeout(400); };
      if(wrongFirst){ // two wrong digits in the ones: the column hint, then the column is filled in and the child goes on; the worked solution at the end
        await key((ds[0]+1)%10); await page.waitForTimeout(300); await shot('col-hint');
        await key((ds[0]+2)%10); await page.waitForTimeout(1300); await shot('col-filled');
        for(const d of ds.slice(1)) await key(d);
        await page.waitForSelector('.stage > .dock > .btn-go', {timeout:4000}); await shot('col-solution');
        await page.click('.stage .btn-go:not(.check)'); return true; }
      for(const d of ds) await key(d);
    } else {
      const idx = p.type==='mc' ? p.ans : p.type==='cmp' ? ['<','=','>'].indexOf(p.ans) : (p.ans?0:1);
      const kicked = await page.evaluate(idx => { const t=[...document.querySelectorAll('.target')]; if(t.length){ t.find(b=>b._o.i===idx).click(); return true; } [...document.querySelectorAll('.mchoice')].find(b=>b._i===idx).click(); return false; }, idx);
      if(kicked) await page.waitForTimeout(900);
    }
    return true;
  }
  // a new child's first lesson ends with Robi's gift: stars up to a mixed pack, and "ממשיכים" (there from the start) leads home, where the shop tour
  // starts; this flow leaves it (✕) and goes back to the maths map
  async function gift(tag){
    const g = await page.evaluate(()=>({ tip:(document.querySelector('.gift-tip')||{}).textContent||'', cont:!document.getElementById('cont').hidden, enough:S.stars>=MIX_COST, due:!!S.tips.shopDue }));
    if(!g.tip) return false;
    if(!g.cont || !g.enough || !g.due) errors.push('Robi\'s gift at the first lesson: ' + JSON.stringify(g));
    await page.waitForTimeout(2500); await shot(tag+'-gift');
    return true;
  }
  async function playMath(selector, tag){
    await page.click(selector);
    let first = true;
    for(let step=0; step<40; step++){
      await page.waitForTimeout(300);
      if(await page.$('.celebrate')) break;
      const t = await page.evaluate(() => L && L.items[L.i] && L.items[L.i].t);
      if(t==='mexample'){ await shot(tag+'-example'); await page.click('.stage .btn-go'); continue; }
      if(t==='math'){ if(step<6) await shot(`${tag}-q${step}`); await answerMath(first && tag==='g2'); first=false; await page.waitForTimeout(1300); }
    }
    const res = await page.evaluate(() => ({ node: L.node.id, stat: L.mstat }));
    console.log('math done', JSON.stringify(res));
    await shot(tag+'-celebrate');
    const gave = await gift(tag);
    await page.click('#cont'); await page.waitForTimeout(400);
    if(gave){ await page.waitForSelector('.tour');
      if(!await page.evaluate(()=>TOUR.mode==='shop' && !!document.querySelector('.hub'))) errors.push('"ממשיכים" after the gift did not lead home to the shop tour');
      await shot(tag+'-shoptour'); await page.click('.tour-skip'); await page.click('#go-ma'); }
    if(await page.$('.overlay [data-s]')){ await shot(tag+'-chooser'); await page.locator('.overlay [data-s]').first().click(); await page.waitForTimeout(300); }
    if(await page.$('.packov')){ await page.locator('.flipc').nth(0).click(); await page.locator('.flipc').nth(1).click(); await page.locator('.flipc').nth(2).click(); await shot(tag+'-pack'); await page.click('#pok'); }
    await page.waitForSelector('#map');
  }
  await page.click('#go-ma'); await page.waitForSelector('#map'); await shot('10-mathmap');
  await playMath('.wnode.cur', 'g5');
  // the maths map locks like the English one: finishing the first stage opened the next one, and only it
  if(!await page.evaluate(()=>{ const n=document.querySelectorAll('#map .wnode'); return !n[0].classList.contains('lock') && n[1].classList.contains('cur') && !n[1].classList.contains('lock') && n[2].classList.contains('lock'); }))
    errors.push('finishing the first math stage did not open just the next one');
  // the warm-up's other stages done: its challenge is open (the tracks opened after WARM_GATE stages, so "continue" marks a numbers stage)
  await page.evaluate(()=>{ mathPath(5).filter(n=>n.unit===MUNITS[5][0] && n.kind==='mlearn').forEach(n=>S.math.done[n.id]=true); save(); mathMap(5); });
  if(await page.evaluate(()=>document.querySelector('#map .wnode[data-id="m-g5w-x"]').classList.contains('lock'))) errors.push('the warm-up challenge is locked');
  await playMath('#map .wnode[data-id="m-g5w-x"]', 'g5x');
  // switch to grade 2 chips and play
  await page.click('.gchips [data-g="2"]'); await page.waitForTimeout(300); await shot('11-map-g2');
  await playMath('.wnode.cur', 'g2');
  await page.click('.gchips [data-g="1"]'); await playMath('.wnode.cur', 'g1');
  // the wrong-answer path on a number stage (grade ב׳ starts with a comparison now): a wrong answer and the hint, a second one and the
  // worked solution, "הבנתי, ממשיכים"
  await page.evaluate(()=>runMath(mathPath(2).find(n=>n.skill==='g2.as100')));
  for(let step=0, first=true; step<40; step++){ await page.waitForTimeout(300); if(await page.$('.celebrate')) break; const t = await page.evaluate(() => L && L.items[L.i] && L.items[L.i].t);
    if(t==='mexample'){ await page.click('.stage .btn-go'); continue; } if(t==='math'){ await answerMath(first); first=false; await page.waitForTimeout(1300); } }
  for(const n of ['m-hint', 'm-solution']) if(!fs.existsSync(`${OUT}/${n}.png`)) errors.push(`the wrong-answer path did not run: no ${n}.png`);
  await page.click('#cont'); await page.waitForSelector('#map');
  // grade 3 rem (fields) & clock etc: play a few nodes directly
  await page.click('.gchips [data-g="3"]');
  await page.evaluate(()=>{ const n = mathPath(3).find(n=>n.skill==='g3.rem'); runMath(n); }); await page.waitForTimeout(300);
  await page.evaluate(()=>{}); 
  for(let step=0; step<30; step++){ await page.waitForTimeout(300); if(await page.$('.celebrate')) break; const t = await page.evaluate(() => L && L.items[L.i] && L.items[L.i].t);
    if(t==='mexample'){ await page.click('.stage .btn-go'); continue; } if(t==='math'){ if(step===2) await shot('g3-rem'); await answerMath(false); await page.waitForTimeout(1300); } }
  await page.click('#cont'); await page.waitForTimeout(300);
  // column exercises, digit by digit: grade 3 addition and subtraction (a wrong digit first: the hint, then the solution), grade 4 multiplication
  for(const [g, sk] of [[3,'g3.col'], [4,'g4.vmul']]){
    await page.evaluate(([g, sk])=>{ runMath(mathPath(g).find(n=>n.skill===sk)); }, [g, sk]); let first = sk==='g3.col';
    for(let step=0; step<40; step++){ await page.waitForTimeout(300); if(await page.$('.celebrate')) break; const t = await page.evaluate(() => L && L.items[L.i] && L.items[L.i].t);
      if(t==='mexample'){ if(step<2) await shot(sk+'-example'); await page.click('.stage .btn-go'); continue; }
      if(t==='math'){ if(step===2) await shot(sk+'-q'); await answerMath(first); first=false; await page.waitForTimeout(1300); } }
    console.log('math done', JSON.stringify(await page.evaluate(() => ({ node: L.node.id, stat: L.mstat }))));
    await page.click('#cont'); await page.waitForTimeout(400);
    if(await page.$('.overlay [data-s]')){ await page.locator('.overlay [data-s]').first().click(); await page.waitForTimeout(300); }
    if(await page.$('.packov')){ for(let i=0;i<3;i++) await page.locator('.flipc').nth(i).click(); await page.click('#pok'); }
  }
  // back to hub
  await page.click('#back'); await page.waitForSelector('.hub');

  // ---------- rewards ----------
  await page.evaluate(()=>{ S.stars = 600; save(); hub(); });
  // a one-time tip (the team is ready) may sit over the buttons: a tap on it closes it, as a child would do
  if(await page.$('.tour-tip')){ await page.click('.tour-tip .tour-line'); await page.waitForTimeout(150);
    if(await page.$('.tour-tip') || !await page.$('.hub') || await page.evaluate(()=>!!L)) errors.push('a tap on the home screen tip did not just close it'); }
  // Robi and the pet on the home screen open their part of "חנות ואוספים", and Back leads home
  for(const t of ['robi','pet']){ await page.click('#h-'+t); await page.waitForSelector(`.shoptabs [data-t="${t}"].on`); await page.waitForTimeout(300); await shot('20-shop-'+t);
    await page.click('#back'); await page.waitForSelector('.hub'); }
  // the home screen's one button opens "חנות ואוספים"; each tile opens its part, and Back from a part leads to it, then home
  await page.click('#h-shop'); await page.waitForSelector('.shophub'); await shot('20-shop-hub');
  for(const t of ['cards','slime','pet','power','ship','robi']){ await page.click(`.shophub .item[data-t="${t}"]`); await page.waitForSelector(`.shoptabs [data-t="${t}"].on`); await page.waitForTimeout(300); await shot('20-shop-'+t);
    await page.click('#back'); await page.waitForSelector('.shophub'); }
  await page.click('#back'); await page.waitForSelector('.hub');
  await page.click('#h-shop'); await page.click('.shophub .item[data-t="cards"]'); await page.click('.packbtn[data-s="ball"]'); await page.waitForSelector('.packov');
  for(let i=0;i<3;i++) await page.locator('.flipc').nth(i).click(); await shot('21-pack'); await page.click('#pok');
  await page.click('.tabs [data-t="pet"]'); await page.locator('.pp').first().click(); await page.waitForTimeout(400); await shot('22-pet');
  await page.click('.tabs [data-t="ship"]'); await page.evaluate(()=>{ S.owned.ship=['plant','couch','fish','scope','rocketm','poster','console']; });
  await page.evaluate(()=>{ S.view='saturn'; S.owned.view.push('saturn'); shop('ship'); }); await shot('23-ship');
  await page.click('.tabs [data-t="robi"]'); await page.locator('.sitem:has(.cost)', {hasText:/^\s*30\s*$/}).first().click(); await page.waitForTimeout(300); await shot('24-robi');
  // the slime lab is one of the tabs too, and its row leads on to the others; Back leads to "חנות ואוספים", then home
  await page.click('.tabs [data-t="slime"]'); await page.waitForSelector('.shoptabs [data-t="slime"].on'); await shot('24-slime');
  await page.click('.tabs [data-t="cards"]'); await page.waitForSelector('.shoptabs [data-t="cards"].on');
  await page.click('#back'); await page.waitForSelector('.shophub'); await page.click('#back'); await page.waitForSelector('.hub'); await shot('25-hub-after');

  // ---------- English ----------
  // (the tower placed this girl on level 3: the stage glowing on the map is its first, iam-0, and the loop below plays a level-3 lesson)
  await page.click('#go-en'); await page.waitForSelector('#map'); await shot('30-enmap');
  await page.evaluate(()=>{ window.__spoken.length=0; });
  if(await page.evaluate(()=>{ const c=document.querySelector('#map .wnode.cur'); return !c || c.getAttribute('aria-label')!=='שיעור מי אני?'; })) errors.push('the English map does not glow on level 3\'s first stage');
  await page.click('.wnode.cur');
  for(let step=0; step<60; step++){
    await page.waitForTimeout(250);
    if(await page.$('.celebrate')) break;
    const t = await page.evaluate(() => L && L.items[L.i] && L.items[L.i].t);
    if(t==='intro'||t==='abcintro'||t==='robot'||t==='story'||t==='placeintro'||t==='floor'){ await page.click('.stage .btn-go'); await page.waitForTimeout(t==='robot'?800:120); continue; }
    if(t==='memory'){ const ids = await page.$$eval('.mcard', bs => bs.map(b => b.dataset.id)); const seen={}; ids.forEach((id,i)=>(seen[id]=seen[id]||[]).push(i));
      for(const k in seen){ await page.locator('.mcard').nth(seen[k][0]).click(); await page.locator('.mcard').nth(seen[k][1]).click(); await page.waitForTimeout(600); } await page.waitForTimeout(1400); continue; }
    if(t==='bubbles'){ await page.evaluate(()=>{ const w=L.items[L.i].w; [...document.querySelectorAll('.bub')].find(b=>b._o===w).click(); }); await page.waitForTimeout(1400); continue; }
    if(t==='kick'){ await shot('31-kick'); await page.evaluate(()=>{ const w=L.items[L.i].w; [...document.querySelectorAll('.target')].find(b=>b._o===w).click(); }); await page.waitForTimeout(2200); continue; }
    if(t==='yesno'){ await page.click('.yn .yes'); await page.waitForTimeout(900); if(await page.$('.yn .yes.dim')) await page.click('.yn .no'); await page.waitForTimeout(1500); continue; }
    if(t==='spell'||t==='order'){ await page.evaluate(()=>{ const n=document.querySelectorAll('.tiles .tile[data-k]').length; for(let k=0;k<n;k++) document.querySelector(`.tiles .tile[data-k="${k}"]`).click(); }); await page.waitForTimeout(1500); continue; }   // English level 2 (english-levels.js)
    if(step===3) await shot('32-listen');
    await page.evaluate(()=>{ const it=L.items[L.i]; const target=it.ans||it.w||it.L; const b=[...document.querySelectorAll('.choice')].find(b=>b._o===target); if(b) b.click(); });
    await page.waitForTimeout(1300);
  }
  await shot('33-en-celebrate');
  console.log('SPOKEN:\n' + (await page.evaluate(()=>window.__spoken)).slice(0,40).join('\n'));
  await page.click('#cont'); await page.waitForTimeout(300);
  if(await page.$('.overlay [data-s]')){ await page.locator('.overlay [data-s]').first().click(); await page.waitForTimeout(300); }
  if(await page.$('.packov')){ for(let i=0;i<3;i++) await page.locator('.flipc').nth(i).click(); await page.click('#pok'); }
  // parents
  await page.click('#back'); await page.waitForSelector('.hub'); await page.click('#b-parent');
  const q = await page.textContent('#gf p[dir=ltr]'); const [a,b] = q.match(/\d+/g).map(Number); await page.fill('#ga', String(a*b)); await page.click('#gf button');
  await page.waitForSelector('.parents'); await page.click('.report summary'); await shot('40-parents');
  console.log('overflow:', await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
  console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
  await browser.close();
})().catch(e=>{ console.error('FAIL', e); process.exit(1); });
