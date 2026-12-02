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
};
(async () => {
  const browser = await chromium.launch(); const issues = [];
  for (const [sz, vp] of Object.entries(SIZES)) {
    const ctx = await browser.newContext({ viewport:vp, deviceScaleFactor:1, isMobile:sz!=='tablet', hasTouch:true });
    await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text=t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices=()=>[]; ss.speak=u=>setTimeout(()=>u.onend&&u.onend(),10); ss.cancel=()=>{}; } });
    const page = await ctx.newPage(); page.on('pageerror', e=>issues.push(`${sz}: pageerror ${e.message}`));
    await page.goto(GAME); await page.waitForTimeout(300);
    await page.evaluate(()=>{ localStorage.clear(); const p = newProfile({name:'נועה', gender:'f', grade:3, stars:240, pet:{type:'fox', xp:30, name:'שועלי'}});
      p.fav='ball'; p.owned.ship = SHIP.slice(0,6).map(i=>i.id); LEGENDS.slice(0,7).forEach(l=>p.cards[l.id]=1); ['c10','c12','c21'].forEach(id=>p.cards[id]=1); p.cardsV2=true; p.visits=3;
      for(let i=0;i<5;i++) p.done[PATH[i].id]=true; const q=newProfile({name:'אורי', gender:'m', grade:2}); q.fav='ball'; STORE={profiles:[p,q],cur:p.id}; save(); });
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
    await ctx.close();
  }
  console.log(issues.length ? issues.join('\n') : 'no issues');
  await browser.close();
})();
