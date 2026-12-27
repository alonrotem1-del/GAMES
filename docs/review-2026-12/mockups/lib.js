const path = require('path'), fs = require('fs');
const { chromium } = require(require.resolve('playwright', { paths: ['/home/user/GAMES/tests'] }));
const GAME = 'file:///home/user/GAMES/robi/index.html', DIR = __dirname;
const src = fs.readFileSync('/tmp/claude-0/s/597170894939/scratchpad/scripts/atlas.js', 'utf8');
const seed = eval('(' + src.slice(src.indexOf('const seed = ') + 13, src.indexOf('const E = src')).trim().replace(/;$/, '') + ')');
async function open(b, W, H, dsf) {
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dsf || 2, isMobile: true, hasTouch: true });
  await c.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } }; const ss = window.speechSynthesis; if (ss) { ss.getVoices = () => []; ss.speak = u => setTimeout(() => u.onend && u.onend(), 10); ss.cancel = () => {}; } });
  const p = await c.newPage(); p.on('pageerror', e => console.log('pageerror', e.message));
  await p.goto(GAME); await p.waitForTimeout(300); await p.evaluate(seed); await p.reload(); await p.waitForTimeout(400); await p.click('.pbtn'); await p.waitForTimeout(400);
  await p.evaluate(fs.readFileSync(path.join(DIR, 'art.js'), 'utf8'));
  return p;
}
const still = p => p.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
/* the same listening exercise in both pictures: dog, fish, cat in the same order */
const listen = `(()=>{ document.querySelectorAll('.overlay').forEach(o=>o.remove()); L=null; const A=UNITS[2].words, W=['dog','fish','cat'].map(k=>A.find(w=>w.en===k));
  runEnglish(PATH.find(n=>n.id==='animals-0')); L.items=[...Array(8)].map(()=>({t:'listen', w:W[2], opts:W})); L.i=3; nextItem();
  const g=document.querySelector('#stage .choices'), by=en=>[...g.children].find(b=>b._o&&b._o.en===en); ['dog','fish','cat'].forEach(k=>{ const b=by(k); if(b) g.appendChild(b); }); })()`;
module.exports = { chromium, open, still, listen, DIR, path, fs };
