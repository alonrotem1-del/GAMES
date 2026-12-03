const { chromium } = require('playwright');
require('fs').mkdirSync(require('path').join(__dirname, 'out'), {recursive:true});
// Moving players to another device: copy the code on one, paste on a fresh one, leave one player behind.
(async () => {
  const b = await chromium.launch(); const errs = [];
  const mk = async () => { const ctx = await b.newContext({ viewport:{width:405,height:760}, isMobile:true, hasTouch:true });
    await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text=t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices=()=>[]; ss.speak=u=>setTimeout(()=>u.onend&&u.onend(),10); ss.cancel=()=>{}; } });
    const p = await ctx.newPage(); p.on('pageerror', e=>errs.push(e.message)); await p.goto('file://' + require('path').join(__dirname, '..', 'robi', 'index.html')); await p.waitForTimeout(300); return p; };
  const A = await mk();
  await A.evaluate(()=>{ localStorage.clear(); const mkp=(n,g,gr,st)=>{ const q=newProfile({name:n, gender:g, grade:gr, stars:st}); q.fav='ball'; q.visits=4; return q; };
    const a=mkp('ליאו','m',2,410), r=mkp('רומי','f',1,95), y=mkp('יולי','f',5,30); STORE={profiles:[a,r,y],cur:a.id}; save(); });
  await A.reload(); await A.waitForTimeout(300); await A.click('.pbtn'); await A.waitForSelector('.hub');
  await A.evaluate(()=>parents()); await A.click('[data-sec="move"]'); await A.click('[data-x="copy"]'); await A.waitForTimeout(400);
  const code = await A.$eval('[data-x="out"]', t=>t.value);
  const B = await mk();
  await B.evaluate(()=>{ localStorage.clear(); STORE={profiles:[],cur:null}; save(); splash(); });
  await B.click('.linkbtn'); await B.fill('.overlay [data-x="in"]', code); await B.click('.overlay [data-x="get"]'); await B.waitForTimeout(300);
  await B.locator('.overlay .xpick label', {hasText:'יולי'}).locator('input').uncheck();
  await B.screenshot({ path: require('path').join(__dirname, 'out', 'xfer-pick.png') });
  await B.click('.overlay [data-x="yes"]'); await B.waitForTimeout(1300);
  const got = await B.evaluate(()=>STORE.profiles.map(p=>p.name+' '+p.stars).join(', ')); console.log('imported:', got); if(got !== 'ליאו 410, רומי 95') errs.push('wrong players moved: ' + got);
  console.log(errs.length?errs:'no errors'); await b.close();
})();
