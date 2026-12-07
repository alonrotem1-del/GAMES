// Design audit: capture the main screens at several phone/tablet sizes and flag horizontal overflow or clipped text.
const GAME = 'file://' + require('path').join(__dirname, '..', 'robi', 'index.html');
const { chromium } = require('playwright');
const OUT = require('path').join(__dirname, 'out', 'devices'); require('fs').mkdirSync(OUT, {recursive:true});
const SIZES = { small:{width:360,height:640}, phone:{width:405,height:760}, big:{width:412,height:915}, tablet:{width:800,height:1280} };
const SCREENS = {
  '01-profiles': async p => { await p.evaluate(()=>splash()); },
  '02-hub':      async p => { await p.click('.pbtn'); await p.waitForSelector('.hub'); },
  '03-en-map':   async p => { await p.evaluate(()=>englishMap()); },
  '04-math-map': async p => { await p.evaluate(()=>mathMap()); },
  '05-en-card':  async p => { await p.evaluate(()=>runEnglish(PATH.find(n=>n.id==='animals-0'))); },
  '06-kick':     async p => { await p.evaluate(()=>{ L.items=[{t:'kick', w:UNITS[2].words[0], prefer:UNITS[2].words.slice(0,4)}]; L.i=0; nextItem(); }); },
  '07-math':     async p => { await p.evaluate(()=>{ L=null; runMath(mathPath(3)[3]); }); },
  '08-cards':    async p => { await p.evaluate(()=>{ L=null; shop('cards'); }); },
  '09-ship':     async p => { await p.evaluate(()=>shop('ship')); },
  '10-pet':      async p => { await p.evaluate(()=>shop('pet')); },
  '11-team':     async p => { await p.evaluate(()=>teamScreen()); },
  '12-parents':  async p => { await p.evaluate(()=>parents()); },
  '13-slime':    async p => { await p.evaluate(()=>slimeLab()); },
  '14-creatures': async p => { await p.evaluate(()=>creatureHome()); },
  // Robi's tour, as the parents' "?" replays it across the real screens (steps 1, 3, 5, 9 and 13), and the team tip
  '15-tour1':    async p => { await p.evaluate(()=>{ hub(); tourRun('replay'); }); },
  '16-tour3':    async p => { await tourNext(p, 2); },
  '17-tour5':    async p => { await tourNext(p, 2); },
  '18-tour9':    async p => { await tourNext(p, 4); },
  '19-tour13':   async p => { await tourNext(p, 4); },
  '20-team-tip': async p => { await p.evaluate(()=>{ tourClose(); delete S.tips.team; teamScreen(); }); },
  // Robi's first-time line over an exercise, with the hand: a word to hear (English) and a sum to type (maths)
  '21-coach-listen': async p => { await p.evaluate(()=>{ L=null; hub(); delete S.tips['c.listen']; runEnglish(PATH.find(n=>n.id==='animals-0')); L.items=[{t:'listen', w:UNITS[2].words[0], n:3, prefer:UNITS[2].words.slice(0,4)}]; L.i=0; nextItem(); }); },
  '22-coach-num':    async p => { await p.evaluate(()=>{ L=null; delete S.tips['c.num']; SK['t.num'] = Object.assign({}, SK['g1.add10'], { id:'t.num', gen:()=>num('כמה זה?', '2 + 3 = ?', 5) });
                       runLesson({ id:'t.node', grade:1, kind:'learn' }, [{ t:'math', skill:'t.num', lvl:1 }], { finish:()=>hub(), back:()=>hub() }); }); },
};
const tourNext = async (p, n) => { for(let i=0;i<n;i++){ await p.click('.tour-next'); await p.waitForTimeout(120); } };
/* every one-time mark of Robi's tour, tips and first-time lines: the screens are seen as a child who saw them all (the tour has its own screens above, and tests/tour.js) */
const TIPS = { tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true, v143:true, cele:true, chooser:true, flip:true };
/* A name of 64 letters with no space (NAME_MAX: some keyboards pass the form's 16, and codes and old saves bring long names) and 4-digit stars,
   on every screen that shows the name: it wraps, or ends in … in the top bar, inside its own box. */
const LONG = 'א'.repeat(64);
const LONG_SCREENS = {
  'profiles': async p => { await p.evaluate(()=>splash()); },
  'hub':      async p => { await p.click('.pbtn'); await p.waitForSelector('.hub'); },
  'fav':      async p => { await p.evaluate(()=>favChooser()); },
  'math-map': async p => { await p.evaluate(()=>mathMap(S.grade===1?2:1)); },
  'parents':  async p => { await p.evaluate(()=>{ PSEC='prog'; parents(); }); },
  'settings': async p => { await p.evaluate(()=>{ PSEC='set'; parents(); }); },
  'reset':    async p => { await p.click('#reset'); },
  'move':     async p => { await p.evaluate(async ()=>{ const c = await progressCode(); PSEC='move'; parents(); const x = document.getElementById('xfer');
                x.querySelector('[data-x="in"]').value = c; x.querySelector('[data-x="get"]').click(); }); },
  'slime':    async p => { await p.evaluate(()=>slimeLab()); },
};
/* measured against the device width: a phone page that is too wide gets a wider layout, so innerWidth alone hides it */
const spill = ([W, part]) => { const out = [], de = document.documentElement;
  if(de.scrollWidth > W + 1) out.push(`the page scrolls sideways by ${de.scrollWidth - W}px`);
  document.querySelectorAll('#app .panel').forEach(el=>{ if(el.scrollWidth > el.clientWidth + 1) out.push(`a panel scrolls sideways by ${el.scrollWidth - el.clientWidth}px`); });
  const tw = document.createTreeWalker(document.getElementById('app'), NodeFilter.SHOW_TEXT);
  for(let n; (n = tw.nextNode()); ){ if(!n.data.includes(part)) continue;
    let el = n.parentElement; while(el.parentElement && getComputedStyle(el).display === 'inline') el = el.parentElement;
    if(el.closest('[hidden]') || !el.getClientRects().length) continue;
    const cs = getComputedStyle(el), r = el.getBoundingClientRect(), cut = cs.textOverflow === 'ellipsis' && cs.overflowX === 'hidden';
    if((!cut && el.scrollWidth > el.clientWidth + 2) || r.left < -1 || r.right > W + 1) out.push(`the name spills out of ${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`); }
  document.querySelectorAll('.hud > *').forEach(el=>{ const r = el.getBoundingClientRect(); if(r.left < -1 || r.right > W + 1) out.push(`the top bar does not fit: #${el.id || el.className} at ${Math.round(r.left)}..${Math.round(r.right)}`); });
  return [...new Set(out)]; };
(async () => {
  const browser = await chromium.launch(); const issues = [];
  for (const [sz, vp] of Object.entries(SIZES)) {
    const ctx = await browser.newContext({ viewport:vp, deviceScaleFactor:1, isMobile:sz!=='tablet', hasTouch:true });
    await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text=t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices=()=>[]; ss.speak=u=>setTimeout(()=>u.onend&&u.onend(),10); ss.cancel=()=>{}; } });
    const page = await ctx.newPage(); page.on('pageerror', e=>issues.push(`${sz}: pageerror ${e.message}`));
    await page.goto(GAME); await page.waitForTimeout(300);
    await page.evaluate(tips=>{ localStorage.clear(); const p = newProfile({name:'נועה', gender:'f', grade:3, stars:240, pet:{type:'fox', xp:30, name:'שועלי'}, tips:{...tips}});
      p.fav='ball'; p.owned.ship = SHIP.slice(0,6).map(i=>i.id); LEGENDS.slice(0,7).forEach(l=>p.cards[l.id]=1); ['c10','c12','c21'].forEach(id=>p.cards[id]=1); p.cardsV2=true; p.visits=3;
      for(let i=0;i<5;i++) p.done[PATH[i].id]=true; const q=newProfile({name:'אורי', gender:'m', grade:2, tips:{...tips}}); q.fav='ball'; [p,q].forEach(x=>Object.assign(x.tips, coachMarks())); STORE={profiles:[p,q],cur:p.id}; save(); }, TIPS);
    await page.reload(); await page.waitForTimeout(400);
    for (const [name, go] of Object.entries(SCREENS)) {
      try { await go(page); } catch(e) { issues.push(`${sz} ${name}: ${e.message.split('\n')[0]}`); continue; }
      await page.waitForTimeout(700);
      const bad = await page.evaluate(() => { const W = innerWidth, out = []; const hasScrollParent = el => { for(let p=el.parentElement;p;p=p.parentElement){ const o=getComputedStyle(p).overflowX; if(o==='auto'||o==='scroll') return true; } return false; };
        for (const el of document.querySelectorAll('#app *')) { const r = el.getBoundingClientRect(); if (!r.width || getComputedStyle(el).visibility==='hidden') continue;
          if ((r.right > W + 1 || r.left < -1) && !el.closest('.pitch,.ship2,#fx,.ballfly') && !hasScrollParent(el)) out.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} x:${Math.round(r.left)}..${Math.round(r.right)}`);
          if (el.children.length===0 && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow==='hidden') out.push(`clipped ${el.tagName.toLowerCase()}.${[...el.classList].join('.')} "${el.textContent.slice(0,20)}"`); }
        return [...new Set(out)].slice(0,6); });
      bad.forEach(b => issues.push(`${sz} ${name}: ${b}`));
      await page.screenshot({ path:`${OUT}/${sz}-${name}.png` });
    }
    await page.evaluate(([n, tips])=>{ localStorage.clear(); const p = newProfile({name:n, gender:'f', grade:3, stars:1234, visits:3, tips:{...tips}}); p.fav='ball'; p.slime = {shelf:[{name:'קשת', color:'pink'}]};
      const q = newProfile({name:'אורי', grade:2, tips:{...tips}}); q.fav='ball'; [p,q].forEach(x=>Object.assign(x.tips, coachMarks())); STORE={profiles:[p,q],cur:p.id}; save(); }, [LONG, TIPS]);
    await page.reload(); await page.waitForTimeout(400);
    for (const [name, go] of Object.entries(LONG_SCREENS)) {
      try { await go(page); } catch(e) { issues.push(`${sz} long name ${name}: ${e.message.split('\n')[0]}`); continue; }
      await page.waitForTimeout(500);
      (await page.evaluate(spill, [vp.width, LONG.slice(0, 12)])).forEach(b => issues.push(`${sz} long name ${name}: ${b}`));
      await page.screenshot({ path:`${OUT}/${sz}-long-${name}.png` });
    }
    await ctx.close();
  }
  console.log(issues.length ? issues.join('\n') : 'no issues');
  await browser.close();
})();
