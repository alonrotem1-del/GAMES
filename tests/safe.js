/* Quiet in the background, and what keeps the children's progress safe (core.js, parents.js).
   (a) the app in the background: the voice and the sounds stop, nothing starts there, and only the last line asked for waits for the return
   (b) the slime lab: nobody touches it, so it draws less and then rests; a touch wakes it
   Usage: node safe.js   ("safe ok" at the end) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const GAME = 'file://' + path.join(__dirname, '..', 'robi', 'index.html');
const OUT = path.join(__dirname, 'out', 'safe'); fs.mkdirSync(OUT, { recursive:true });
const errs = [], fail = m => errs.push(m);

(async () => {
  const browser = await chromium.launch();
  /* a device: the speech engine is a list of what was said (__said); init runs before the game's scripts */
  const mk = async (o, init, arg) => { const ctx = await browser.newContext(Object.assign({ viewport:{ width:393, height:851 }, isMobile:true, hasTouch:true }, o));
    await ctx.addInitScript(() => { window.__said = []; window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => [{ name:'Samantha', lang:'en-US' }]; ss.speak = u => { if(u.text) window.__said.push(u.text); setTimeout(() => u.onend && u.onend(), 10); }; ss.cancel = () => { window.__cut = (window.__cut || 0) + 1; }; }
      window.__hide = v => { Object.defineProperty(document, 'hidden', { get:() => v, configurable:true }); document.dispatchEvent(new Event('visibilitychange', { bubbles:true })); }; });
    if(init) await ctx.addInitScript(init, arg);
    const p = await ctx.newPage(); p.on('pageerror', e => fail('pageerror: ' + e.message)); await p.goto(GAME); await p.waitForTimeout(250); return p; };
  const check = async (what, f) => { try{ await f(); }catch(e){ fail(`${what}: stopped: ${e.message.split('\n')[0]}`); } };
  /* children on the device, with every tip seen, and a reload */
  const kids = async (p, list) => { await p.evaluate(list => { localStorage.clear();
      const tips = Object.assign({ tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true, cele:true, mtabs:true, v143:true, shop:true }, coachMarks());
      STORE = { profiles:list.map(o => Object.assign(newProfile({ gender:'m', grade:2, fav:'ball', visits:3, tips }), o)), cur:null }; S = null; save(); }, list);
    await p.reload(); await p.waitForTimeout(250); };
  const kid = async (p, name) => { await p.locator('.pbtn', { hasText:name }).first().click(); await p.waitForSelector('.hub'); await p.waitForTimeout(150); };

  await check('(a) the app in the background', async () => {
    const p = await mk(); await kids(p, [{ name:'דני' }]); await kid(p, 'דני');
    // "coming home" is asked for in the background: nothing sounds there, and only the last line is said after the return
    const r = await p.evaluate(async () => { const T = ms => new Promise(r => setTimeout(r, ms)), o = {};
      window.VOICE_INDEX = null; ac(); try{ await AC.resume(); }catch(e){} await T(50); o.before = AC.state; await T(100); window.__said = []; window.__cut = 0;
      __hide(true); await T(300); o.audio = AC.state; o.cut = window.__cut; o.ac = ac() === null;
      let done = 0; say('The first line.').then(() => done++); say('The last line.').then(() => done++); SFX.win(); await deviceSpeak('Not now.', 'en'); await T(400);
      o.hidden = window.__said.slice(); o.audio2 = AC.state; o.done = done;
      __hide(false); await T(400); o.back = window.__said.slice(); o.done2 = done; ac(); await T(200); o.audio3 = AC.state; return o; });
    if(r.before !== 'running') fail('(a) the audio did not start: ' + r.before);
    if(r.audio !== 'suspended' || r.audio2 !== 'suspended' || !r.ac) fail('(a) the audio runs in the background: ' + JSON.stringify(r));
    if(!r.cut) fail('(a) the line being said was not stopped');
    if(r.hidden.length || r.done) fail('(a) something was said in the background: ' + JSON.stringify(r));
    if(r.back.join() !== 'The last line.' || r.done2 !== 2) fail('(a) after the return: ' + JSON.stringify(r));
    if(r.audio3 !== 'running') fail('(a) the audio did not wake up: ' + r.audio3);
    await p.context().close(); });

  await check('(b) the slime lab at rest', async () => {
    const p = await mk(); await kids(p, [{ name:'דני' }]); await kid(p, 'דני');
    const r = await p.evaluate(async () => { const T = ms => new Promise(r => setTimeout(r, ms)), o = {}; SLIME.REST.slow = 500; SLIME.REST.stop = 1500; slimeLab(); await T(300);
      const cv = document.querySelector('.sl-cv'), x = cv.getContext('2d'), clear = x.clearRect; let n = 0; x.clearRect = function(){ n++; return clear.apply(this, arguments); };
      const count = async ms => { n = 0; await T(ms); return n; };
      document.body.click(); o.full = await count(400); await T(250); o.slow = await count(400); await T(900); o.rest = await count(500);
      const d = cv.toDataURL().length; o.drawn = d > 5000;
      document.querySelector('.sl-chip').dispatchEvent(new PointerEvent('pointerdown', { bubbles:true })); o.woke = await count(300);
      await T(1700); o.rest2 = await count(300); document.querySelector('.sl-chip').click(); o.woke2 = await count(300); hub(); await T(100); document.body.click(); o.left = await count(300); return o; });
    if(!(r.full > 8) || !(r.slow > 1 && r.slow < r.full * .75)) fail('(b) an untouched slime does not slow down: ' + JSON.stringify(r));
    if(r.rest || r.rest2) fail('(b) an untouched slime goes on drawing: ' + JSON.stringify(r));
    if(!r.drawn) fail('(b) the resting slime is not on the table');
    if(r.woke < 3 || r.woke2 < 3) fail('(b) a touch did not wake the slime: ' + JSON.stringify(r));
    if(r.left) fail('(b) the lab still draws after leaving it');
    await p.context().close(); });

  await browser.close();
  console.log(errs.length ? errs.join('\n') : 'safe ok');
  process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
