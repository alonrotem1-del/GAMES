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
  // under file:// Chromium refuses fetch() of the recorded voice (the game then uses the device voice): not a game error
  page.on('console', m => { if (m.type() === 'error' && !/^Fetch API cannot load file:.*\/voice\/[ns]-[0-9a-f]+\.mp3/.test(m.text())) errors.push('console: ' + m.text()); });
  const shot = async n => { await page.waitForTimeout(350); await page.screenshot({ path: `${OUT}/${n}.png` }); };
  for(const n of ['m-hint', 'm-solution']) fs.rmSync(`${OUT}/${n}.png`, { force:true });      // the wrong-answer path must write them again
  await page.goto(GAME); await page.waitForTimeout(500);
  await shot('01-splash');
  await page.click('.plist .btn'); await page.waitForSelector('#pf');
  await page.fill('#pname', 'נועה'); await page.click('#pg [data-v="f"]'); await page.click('#pgr [data-v="5"]');
  await shot('02-form');
  await page.click('#pf button[type=submit]'); await page.waitForSelector('.hub'); await shot('03-hub');
  // ---------- Robi's tour (a new child): every step across the real screens, "מתחילים" starts the first lesson; this flow leaves it and plays on ----------
  const steps = await page.evaluate(()=>TOUR.list.length);
  for(let k=1; k<=steps; k++){ await page.waitForTimeout(120); if(k===1||k===3||k===steps) await shot('04-tour'+k); if(k<steps){ await page.click('.tour-next'); await page.waitForTimeout(80); } }
  await page.click('.tour-next'); await page.waitForTimeout(400);
  if(!await page.evaluate(()=>!!L && !document.querySelector('.tour'))) errors.push('the tour did not start the first lesson');
  await page.click('#x'); await page.click('#leave'); await page.waitForSelector('#map'); await page.click('#back'); await page.waitForSelector('.hub');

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
  // a new child's first lesson ends with Robi's gift pack: "ממשיכים" shows once its cards are revealed
  async function openGift(tag){
    if(!await page.$('#pk') || await page.evaluate(()=>S.tips.gift)) return;      // (a lesson's own pack opens on "ממשיכים", below)
    if(!await page.evaluate(()=>document.getElementById('cont').hidden)) errors.push('"ממשיכים" shows before the gift pack is opened');
    await shot(tag+'-gift'); await page.click('#pk'); await page.waitForSelector('.packov, .overlay [data-s]');
    if(await page.$('.overlay [data-s]')){ await shot(tag+'-giftchooser'); await page.locator('.overlay [data-s]').first().click(); await page.waitForSelector('.packov'); }
    const n = await page.locator('.packov .flipc').count(); for(let i=0;i<n;i++) await page.locator('.packov .flipc').nth(i).click();
    await page.waitForSelector('#pok:not([hidden])'); await shot(tag+'-giftpack'); await page.click('#pok'); await page.waitForSelector('#cont:not([hidden])');
    if(await page.evaluate(()=>!S.tips.gift)) errors.push('the gift pack was not marked as given');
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
    await openGift(tag);
    await page.click('#cont'); await page.waitForTimeout(400);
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
  for(const t of ['robi','cards','ship','pet','power']){ await page.click(({robi:'#h-robi',pet:'#h-pet'})[t] || `.shelf [data-t="${t}"]`); await page.waitForTimeout(300); await shot('20-shop-'+t); await page.click('#back'); await page.waitForSelector('.hub'); }
  await page.click('.shelf [data-t="cards"]'); await page.click('.packbtn[data-s="ball"]'); await page.waitForSelector('.packov');
  for(let i=0;i<3;i++) await page.locator('.flipc').nth(i).click(); await shot('21-pack'); await page.click('#pok');
  await page.click('.tabs [data-t="pet"]'); await page.locator('.pp').first().click(); await page.waitForTimeout(400); await shot('22-pet');
  await page.click('.tabs [data-t="ship"]'); await page.evaluate(()=>{ S.owned.ship=['plant','couch','fish','scope','rocketm','poster','console']; });
  await page.evaluate(()=>{ S.view='saturn'; S.owned.view.push('saturn'); shop('ship'); }); await shot('23-ship');
  await page.click('.tabs [data-t="robi"]'); await page.locator('.sitem', {hasText:'⭐30'}).first().click(); await page.waitForTimeout(300); await shot('24-robi');
  await page.click('#back'); await page.waitForSelector('.hub'); await shot('25-hub-after');

  // ---------- English ----------
  await page.click('#go-en'); await page.waitForSelector('#map'); await shot('30-enmap');
  await page.evaluate(()=>{ window.__spoken.length=0; });
  await page.click('.wnode.cur');
  for(let step=0; step<60; step++){
    await page.waitForTimeout(250);
    if(await page.$('.celebrate')) break;
    const t = await page.evaluate(() => L && L.items[L.i] && L.items[L.i].t);
    if(t==='intro'||t==='abcintro'||t==='robot'){ await page.click('.stage .btn-go'); await page.waitForTimeout(t==='robot'?800:120); continue; }
    if(t==='memory'){ const ids = await page.$$eval('.mcard', bs => bs.map(b => b.dataset.id)); const seen={}; ids.forEach((id,i)=>(seen[id]=seen[id]||[]).push(i));
      for(const k in seen){ await page.locator('.mcard').nth(seen[k][0]).click(); await page.locator('.mcard').nth(seen[k][1]).click(); await page.waitForTimeout(600); } await page.waitForTimeout(1400); continue; }
    if(t==='bubbles'){ await page.evaluate(()=>{ const w=L.items[L.i].w; [...document.querySelectorAll('.bub')].find(b=>b._o===w).click(); }); await page.waitForTimeout(1400); continue; }
    if(t==='kick'){ await shot('31-kick'); await page.evaluate(()=>{ const w=L.items[L.i].w; [...document.querySelectorAll('.target')].find(b=>b._o===w).click(); }); await page.waitForTimeout(2200); continue; }
    if(t==='yesno'){ await page.click('.yn .yes'); await page.waitForTimeout(900); if(await page.$('.yn .yes.dim')) await page.click('.yn .no'); await page.waitForTimeout(1500); continue; }
    if(step===3) await shot('32-listen');
    await page.evaluate(()=>{ const it=L.items[L.i]; const target=it.w||it.L; const b=[...document.querySelectorAll('.choice')].find(b=>b._o===target); if(b) b.click(); });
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
