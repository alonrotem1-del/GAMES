/* A lesson on a tall screen (app.css, "tall screens: a lesson grows into the height it has"): it grows, but never past what the child needs.
   (a) a maths picture (dots to count, apples, a clock...) never goes under the keypad: every maths skill, levels 1-3, on tall phones and
       tablets, its whole picture above the docked keypad and every answer on the screen, with the stage at its top
   (b) an older WebView (no :has(), so none of the rules that hold an exercise back) shows the lessons exactly as they were before the lessons
       grew: the CSS as such an engine reads it (every :has() rule dropped, an @supports test of :has() or of container units false) lays
       out every kind of exercise the same as that CSS without the growth part
   Usage: node lesson-fill.js   ("lesson fill ok" at the end) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright'), { touch, IPAD, IPAD_SMALL } = require('./lib/device.js');
const ROBI = process.env.ROBI_DIR || path.join(__dirname, '..', 'robi');
const GAME = 'file://' + ROBI + '/index.html';
const CSS = fs.readFileSync(path.join(ROBI, 'app.css'), 'utf8');
const MARK = '/* ---------- tall screens: a lesson grows into the height it has';      // where the growth part starts (to the end of the file)
fs.mkdirSync(path.join(__dirname, 'out'), { recursive:true });
const errs = [], fail = m => errs.push(m);
const TIPS = { tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true, v143:true, cele:true, chooser:true, flip:true };

/* the CSS as an engine without :has() reads it (Chrome before 105): a rule whose selector has :has( is dropped, and so is an @supports block
   that tests :has() or container units (both came in Chrome 105) or dvh */
function oldEngine(css){
  const out = []; let i = 0;
  while(i < css.length){
    const m = /^(\s+|\/\*[\s\S]*?\*\/)/.exec(css.slice(i)); if(m){ out.push(m[0]); i += m[0].length; continue; }
    let j = i; while(j < css.length && css[j] !== '{' && css[j] !== ';') j++;
    if(css[j] === ';' || j >= css.length){ out.push(css.slice(i, j + 1)); i = j + 1; continue; }
    const pre = css.slice(i, j).trim(); let d = 1, k = j + 1; while(k < css.length && d){ if(css[k] === '{') d++; else if(css[k] === '}') d--; k++; }
    const body = css.slice(j + 1, k - 1); i = k;
    if(pre.startsWith('@supports') && /:has\(|\dcq[hiwb]\b|\ddvh\b/.test(pre)) continue;      // (dvh: Chrome 108)
    if(pre.startsWith('@media') || pre.startsWith('@supports')) out.push(pre + '{' + oldEngine(body) + '}');
    else if(pre.startsWith('@')) out.push(pre + '{' + body + '}');
    else if(!pre.includes(':has(')) out.push(pre + '{' + body + '}');
  }
  return out.join('');
}

const EN = {
  intro: `{t:'intro', words:UNITS[2].words.slice(0,3), noStar:true}`,
  abcintro: `{t:'abcintro', letters:ABC_GROUPS[0], noStar:true}`,
  listen: `{t:'listen', w:UNITS[2].words[0], n:3, prefer:UNITS[2].words.slice(0,4)}`,
  picword: `{t:'picword', w:UNITS[2].words[0], prefer:UNITS[2].words.slice(0,4)}`,
  kick: `{t:'kick', w:UNITS[2].words[0], prefer:UNITS[2].words.slice(0,4)}`,
  yesno: `{t:'yesno', w:UNITS.find(u=>u.q).words[0]}`,
  memory: `{t:'memory', words:UNITS[2].words.slice(0,4)}`,
  robot: `{t:'robot', w:(UNITS.find(u=>u.tpr)||UNITS[2]).words[0]}`,
  letterPic: `{t:'letterPic', L:ABC_GROUPS[0][0], pool:ABC_GROUPS[0].concat(ABC_GROUPS[1])}`,
  read: `{t:'read', w:UNITS2[0].words[1], prefer:UNITS2[0].words.slice(0,4)}`,
  spell: `{t:'spell', w:WORDMAP.get('pencil')}`,
  order: `(()=>{ const w = WORDMAP.get('firefighter'); return {t:'order', w, text:frameOf(w)}; })()`,
};
const MA = [['g1.add10', 1], ['g2.mul', 2], ['g3.table', 1], ['g5.equiv', 1], ['g5.mixed', 1], ['g2.time', 1], ['g3.col', 1], ['g4.rect', 1]];

(async () => {
  const browser = await chromium.launch();
  const open = async (vp, coach) => {
    const ctx = await browser.newContext(touch(vp, { reducedMotion:'reduce' }));
    await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => []; ss.speak = u => setTimeout(() => u.onend && u.onend(), 10); ss.cancel = () => {}; } });
    const p = await ctx.newPage(); p.on('pageerror', e => fail(`pageerror ${vp.width}x${vp.height}: ${e.message}`));
    await p.goto(GAME); await p.waitForTimeout(200);
    await p.evaluate(([tips, coach]) => { localStorage.clear(); const q = newProfile({ name:'x', gender:'f', grade:3, stars:90, tips:{ ...tips } });
      if(!coach) Object.assign(q.tips, coachMarks()); q.visits = 3; STORE = { profiles:[q], cur:q.id }; save(); }, [TIPS, coach]);
    await p.reload(); await p.waitForTimeout(200); await p.click('.pbtn'); await p.waitForSelector('.hub');
    return { ctx, p };
  };
  try {
    // (a) every maths skill with a picture: the picture above the keypad, the answers on the screen
    for(const vp of [{ width:360, height:800 }, { width:375, height:812 }, { width:390, height:844 }, { width:393, height:852 }, { width:412, height:846 },
                     { width:412, height:915 }, { width:600, height:960 }, { width:768, height:1024 }, { width:820, height:1180 }, IPAD, IPAD_SMALL]){
      const { ctx, p } = await open(vp, false);
      const r = await p.evaluate(async () => { const bad = []; let pics = 0;
        for(const sk of Object.keys(SK)){ if(!/^g\d\./.test(sk)) continue;
          for(const lvl of [1, 2, 3]){
            let s = 11; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
            try{ L = null; runLesson({ id:'t.' + sk, kind:'mlearn', grade:+sk[1], skill:sk, unit:MUNITS[+sk[1]][0] }, [{ t:'math', skill:sk, lvl, key:sk, lo:1 }], { finish:()=>{}, back:()=>{}, restart:()=>{} }); }catch(e){ continue; }
            const frame = () => new Promise(r => requestAnimationFrame(r)); await frame(); await frame();
            const st = document.getElementById('stage'); if(!st) continue; st.scrollTop = 0;
            // (in its first frames the stage may still have the bottom room of an exercise with no keypad: Chrome applies the :has(.dock) rule a little later)
            for(let k = 0; k < 30 && st.querySelector('.dock') && parseFloat(getComputedStyle(st).paddingBottom) > 20; k++) await frame();
            const dock = st.querySelector('.dock'), dt = dock ? dock.getBoundingClientRect().top : innerHeight;
            // the drawing itself (the dots, the apples, the clock), not the paper box's padding round it
            for(const e of st.querySelectorAll(':scope > .mvis:not(.colcard)')){ pics++;
              const b = [...e.querySelectorAll('*')].filter(x => x.getClientRects().length).reduce((m, x) => Math.max(m, x.getBoundingClientRect().bottom), 0) || e.getBoundingClientRect().bottom;
              if(b > dt + 1) bad.push(`${sk}@${lvl}: the picture ends ${Math.round(b - dt)}px under the keypad`); }
            const low = [...st.querySelectorAll('button')].filter(e => e.getClientRects().length && !e.closest('.mhint')).reduce((m, e) => Math.max(m, e.getBoundingClientRect().bottom), 0);
            if(low > innerHeight + 1) bad.push(`${sk}@${lvl}: an answer ends ${Math.round(low - innerHeight)}px under the screen`);
          } }
        L = null; return { bad, pics }; });
      if(r.pics < 40) fail(`(a) ${vp.width}x${vp.height}: only ${r.pics} maths pictures drawn`);
      r.bad.forEach(b => fail(`(a) ${vp.width}x${vp.height}: ${b}`));
      if(vp.width === 390) await p.evaluate(() => { let s = 11; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
        L = null; runLesson({ id:'t.g2.mul', kind:'mlearn', grade:2, skill:'g2.mul', unit:MUNITS[2][0] }, [{ t:'math', skill:'g2.mul', lvl:2, key:'g2.mul', lo:1 }], { finish:()=>{}, back:()=>{}, restart:()=>{} }); })
        .then(() => p.waitForTimeout(200)).then(() => p.screenshot({ path:path.join(__dirname, 'out', 'lesson-fill-mul-390x844.png') }));
      await ctx.close();
    }

    // (b) an older WebView: the lessons laid out exactly as without the growth part
    const at = CSS.indexOf(MARK); if(at < 0) throw new Error('the growth part of app.css (its first comment) is not found');
    const OLD = oldEngine(CSS), BEFORE = oldEngine(CSS.slice(0, at));
    for(const vp of [{ width:360, height:800 }, { width:393, height:851 }, { width:412, height:915 }, { width:820, height:1180 }, IPAD]){
      for(const coach of [false, true]){
        const { ctx, p } = await open(vp, coach);
        await p.evaluate(() => { const l = document.querySelector('link[href="app.css"]'), st = document.createElement('style'); st.id = 'sim'; l.replaceWith(st); });
        const look = async (css, ex) => { await p.evaluate(css => { document.getElementById('sim').textContent = css; return document.fonts.ready.then(() => 0); }, css);
          // the same child each time: the first-time lines not yet marked as heard
          await p.evaluate(([kind, src]) => { let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; L = null;
            window.__tips = window.__tips || JSON.stringify(S.tips); S.tips = JSON.parse(window.__tips); hub();
            if(kind === 'en'){ runEnglish(PATH.find(n => n.id === 'animals-0')); L.items = [eval('(' + src + ')')]; L.i = 0; nextItem(); }
            else runLesson({ id:'t.' + src[0], kind:'mlearn', grade:+src[0][1], skill:src[0], unit:MUNITS[+src[0][1]][0] }, [{ t:'math', skill:src[0], lvl:src[1], key:src[0], lo:1 }], { finish:()=>{}, back:()=>{}, restart:()=>{} }); }, ex);
          await p.waitForTimeout(120);
          // every box on the stage (not the shapes inside a drawing, which Robi's blinking moves)
          return p.evaluate(() => { document.getAnimations().forEach(a => { try{ a.finish(); }catch(e){} });      // (on a busy machine the short entrance may still be on its first frame)
            const st = document.getElementById('stage'); return st ? [st, ...st.querySelectorAll('*')].filter(e => e.getClientRects().length && !(e.parentElement.closest('svg'))).map(e => { const r = e.getBoundingClientRect();
            return { k:`${e.tagName}.${typeof e.className === 'string' ? e.className : ''}`, b:[r.left, r.top, r.width, r.height].map(Math.round) }; }) : [{ k:'no stage', b:[] }]; }); };
        const same = (x, y) => x && y && x.k === y.k && x.b.every((v, n) => Math.abs(v - y.b[n]) <= 1);      // (a pixel of rounding)
        const show = x => x ? `${x.k} ${x.b.join(',')}` : '(none)';
        for(const ex of [...Object.entries(EN).map(([k, v]) => ['en', v, k]), ...MA.map(m => ['ma', m, m[0]])]){
          const a = await look(OLD, ex.slice(0, 2)), b = await look(BEFORE, ex.slice(0, 2));
          const i = a.length !== b.length ? Math.min(a.length, b.length) : a.findIndex((x, n) => !same(x, b[n]));
          if(i >= 0) fail(`(b) ${vp.width}x${vp.height}${coach ? ' (Robi\'s first-time line)' : ''} ${ex[2]}: an older WebView lays it out differently: ${show(a[i])} | was ${show(b[i])}`);
        }
        await ctx.close();
      }
    }
  } catch(e) { fail('the run stopped: ' + e.message.split('\n')[0]); }
  await browser.close();
  errs.slice(0, 40).forEach(e => console.error('FAIL', e)); if(errs.length > 40) console.error(`... ${errs.length - 40} more`);
  console.log(errs.length ? `${errs.length} failed` : 'lesson fill ok');
  if(errs.length) process.exitCode = 1;
})();
