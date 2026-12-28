/* The new look of a lesson (robi/scenes.js, scenes.css): the animals and food worlds, and maths tens and ones.
   (a) only those worlds have the scene: the lesson of every other world and maths unit is drawn as before (no landscape, Robi and the emoji
       pictures as they were), and an engine without :has() shows no scene at all
   (b) whole lessons played by tapping, right and wrong, on a small phone, a phone, an iPad in Safari upright and on its side: every kind of
       exercise that comes up keeps its buttons on the screen and apart, the answers in view without scrolling, and Robi's mood follows
   (c) every word of the two worlds has its drawing; a review word from another world keeps its emoji in the same frame
   (d) maths: the digits are typed inside the sum, a hint keeps the sum, the mat and the keypad in view, the mat never writes the answer and
       shows the right number of tens and ones in every step
   (e) every text reads at 4.5:1 at least on what is behind it; with reduced motion nothing in the scene moves
   Usage: node scenes.js   ("scenes ok" at the end; screenshots in tests/out) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ROBI = process.env.ROBI_DIR || path.join(__dirname, '..', 'robi');
const GAME = 'file://' + ROBI + '/index.html';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive:true });
const errs = [], fail = m => { if(!errs.includes(m)) errs.push(m); };
const TIPS = { tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true, v143:true, cele:true, chooser:true, flip:true };
const SIZES = [['small', 320, 568, 320, 568], ['phone', 393, 851, 393, 851], ['upright', 820, 1086, 820, 1180], ['side', 1180, 726, 1180, 820]];

(async () => {
  const browser = await chromium.launch();
  const open = async (w, h, sw, sh, o = {}) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, screen:{ width:sw, height:sh }, deviceScaleFactor:1, isMobile:true, hasTouch:true, reducedMotion:o.motion ? 'no-preference' : 'reduce' });
    await ctx.addInitScript(([old, fast]) => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => []; ss.speak = u => setTimeout(() => u.onend && u.onend(), 5); ss.cancel = () => {}; }
      if(old) CSS.supports = () => false;
      if(fast){ const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, Math.min(ms || 0, 60), ...a); } }, [!!o.old, !!o.fast]);      // fast: the pauses of a lesson are cut
    const p = await ctx.newPage(); p.on('pageerror', e => fail(`pageerror ${w}x${h}: ${e.message}`));
    await p.goto(GAME); await p.waitForTimeout(250);
    // what comes in or fades has done so (on a busy machine even the .01ms of reduced motion waits for its frame)
    await p.evaluate(() => { settle = () => document.getAnimations().forEach(a => { try{ a.finish(); }catch(e){} }); });
    await p.evaluate(([tips, coach]) => { localStorage.clear(); const q = newProfile({ name:'x', gender:'f', grade:2, stars:90, tips:{ ...tips } });
      if(!coach) q.tips = Object.assign({}, q.tips, coachMarks()); q.power = { hint:3, half:2, double:1 };
      STORE = { profiles:[q], cur:q.id }; S = q; save(); EX.zz = () => {};
      one = (node, it) => { L = null; runLesson(node, [it, { t:'zz' }], { finish:()=>{}, back:()=>{}, restart:()=>{} }); };
      mnode = (g, u, s) => ({ id:'t', kind:'mlearn', grade:g, skill:s, unit:MUNITS[g].find(x => x.id === u) });
    }, [TIPS, !!o.coach]);
    return p;
  };

  // ---------- (a) where the scene is ----------
  // the scene's stylesheet is on every screen: a rule that is not under the scene must not touch a class the rest of the game uses
  { const css = f => fs.readFileSync(path.join(ROBI, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), rest = fs.readdirSync(ROBI).filter(f => /\.(css|js)$/.test(f) && !/^scenes/.test(f)).map(css).join('\n');
    for(const m of css('scenes.css').matchAll(/([^{}]+)\{/g)) for(const s of m[1].split(/,(?![^()]*\))/).map(x => x.trim())){ if(!s || /^(@|from|to\b|[\d.]+%)/.test(s) || /^(\.(lscene|k-|sc-)|#app:has\(> (\.lscene|#stage > \.insum)\))/.test(s)) continue;
      const c = (s.match(/^\.([\w-]+)/) || [])[1]; if(!c || new RegExp('(\\.|(class(Name)?=|h\\(\'\\w+\', *)["\'`][^"\'`<>]*(?<![\\w-]))' + c + '(?![\\w-])').test(rest)) fail('scenes.css reaches the rest of the game: ' + s); } }
  { const p = await open(393, 851, 393, 851);
    const r = await p.evaluate(() => { const out = [], look = () => ({ s:!!document.querySelector('#app > .lscene'), r:!!document.querySelector('.srobi'), pc:!!document.querySelector('.spc') });
      const seen = {};
      for(const n of [...PATH, ...PATH2, ...PATH3]){ const u = n.lvl > 1 ? null : UNITS[n.unit], id = u && u.id; L = null; runLesson(n, buildItems(n), { finish:()=>{}, back:()=>{}, restart:()=>{} });
        const want = id === 'animals' || id === 'food', g = look(); if(g.s !== want || g.r !== want || (!want && g.pc)) out.push(n.id + ' ' + JSON.stringify(g)); if(want) seen[id] = (seen[id] || 0) + 1; }
      for(const g in MUNITS) for(const u of MUNITS[g]){ L = null; runLesson({ id:'t', kind:'mlearn', grade:+g, skill:u.skills[0], unit:u }, [{ t:'math', skill:u.skills[0], lvl:1, key:'k', lo:1 }], { finish:()=>{}, back:()=>{}, restart:()=>{} });
        const x = look(); if(x.s !== (u.id === 'g2b')) out.push('maths ' + u.id); }
      L = null; hub(); if(document.querySelector('.lscene')) out.push('the scene stays after the lesson');
      return { out, seen }; });
    r.out.slice(0, 6).forEach(m => fail('the scene is where it should not be, or missing: ' + m));
    if(!(r.seen.animals >= 3 && r.seen.food >= 3)) fail('the scene\'s worlds: ' + JSON.stringify(r.seen));
    // (c) the drawings
    const art = await p.evaluate(() => { const bad = []; for(const id of ['animals', 'food']) for(const w of UNITS.find(u => u.id === id).words){ if(!hasKey(WORD_ART, w.en)){ bad.push('no drawing: ' + w.en); continue; }
        const d = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${WORD_ART[w.en]()}</svg>`, 'image/svg+xml'); if(d.querySelector('parsererror')) bad.push('broken drawing: ' + w.en); }
      const n = PATH.find(x => x.id === 'animals-0'), rv = UNITS[0].words; one(n, { t:'listen4', w:rv[0], prefer:rv });
      const c = [...document.querySelectorAll('.choice')]; if(c.length !== 4 || !c.every(b => b.querySelector('.spc text') && b.querySelector('.spc text').textContent === b._o.e)) bad.push('a review word without its emoji in the frame');
      return bad; });
    art.forEach(fail); await p.context().close(); }
  { const p = await open(393, 851, 393, 851, { old:true });
    const r = await p.evaluate(() => { const w = UNITS.find(u => u.id === 'animals').words; one(PATH.find(x => x.id === 'animals-0'), { t:'listen', w:w[0], prefer:w }); return [!!document.querySelector('.lscene'), !!document.querySelector('.srobi'), document.querySelector('.choice').textContent.length > 0]; });
    if(r.join() !== 'false,false,true') fail('an engine without :has() gets a scene: ' + r); await p.context().close(); }

  // what is on the screen now: nothing out of it, no two buttons on each other, the answers in view with the stage at its top
  const check = (p, tag, scrollOk) => p.evaluate(([tag, scrollOk]) => { const out = [], st = document.getElementById('stage'); if(!st || document.querySelector('.overlay')) return out;
    settle();
    const box = e => e.getBoundingClientRect(), vis = e => { const r = box(e); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; }, name = e => (e.className.baseVal || e.className) + ' "' + e.textContent.trim().slice(0, 12) + '"';
    if(!document.querySelector('#app > .lscene')) out.push('no scene');
    const els = [...st.querySelectorAll('.bubble,.saybig,.choice,.mcard,.target,.btn,.key,.bigpic,.mexpr,.mat,.mvis,.mhint,.misses,.fbox,.pitch,.pond,.card,.srobi')].filter(vis);
    for(const e of els){ const r = box(e); if(r.left < -1 || r.right > innerWidth + 1) out.push('off the side: ' + name(e)); if(!scrollOk && r.bottom > innerHeight + 1 && !e.closest('.pond')) out.push('under the screen: ' + name(e)); }
    if(!scrollOk && st.scrollHeight > st.clientHeight + 2) out.push('the exercise scrolls by ' + (st.scrollHeight - st.clientHeight));
    const bs = els.filter(e => e.matches('.bubble,.saybig,.choice,.mcard,.btn,.key,.bigpic,.mexpr,.mat,.mvis,.mhint,.misses,.pitch,.pond,.srobi') && !e.closest('.card'));
    for(let i = 0; i < bs.length; i++) for(let j = i + 1; j < bs.length; j++){ const a = box(bs[i]), b = box(bs[j]); if(bs[i].contains(bs[j]) || bs[j].contains(bs[i])) continue;
      if(Math.min(a.right, b.right) - Math.max(a.left, b.left) > 5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 5) out.push('on each other: ' + name(bs[i]) + ' and ' + name(bs[j])); }
    for(const e of st.querySelectorAll('.choice.word,.bubble,.insum,.mhint')) if(vis(e) && e.scrollWidth > e.clientWidth + 2) out.push('cut text: ' + name(e));
    return out.map(m => tag + ': ' + m); }, [tag, scrollOk]).then(a => a.forEach(fail));

  // ---------- (b) whole lessons, tapped ----------
  const TYPES = { animals:new Set(), food:new Set(), maths:new Set() };
  const play = async (p, size, world, id) => {
    await p.evaluate(([world, id]) => { document.querySelectorAll('.overlay').forEach(o => o.remove()); L = null; END = false;
      const done = { finish:() => { END = true; L = null; app.innerHTML = ''; }, back:()=>{}, restart:()=>{} };
      if(world === 'maths'){ const u = MUNITS[2].find(x => x.id === 'g2b'), n = mathPath(2).find(x => x.id === id); runLesson(n, buildMath(n), done); if(!u) throw new Error('no g2b'); }
      else { const n = PATH.find(x => x.id === id); runLesson(n, buildItems(n), done); } }, [world, id]);
    let wrongs = 0, last = '';
    for(let step = 0; step < 260; step++){
      const s = await p.evaluate(() => END ? null : L && { i:L.i, t:L.items[L.i].t, r:L.round, dots:document.querySelectorAll('.dots .on').length, sol:!!document.querySelector('.sol-go') });
      if(!s) return wrongs;
      const key = [s.i, s.dots, s.r].join();
      if(key !== last){ last = key; await p.waitForTimeout(60); TYPES[world].add(s.t); await check(p, `${size} ${id} ${s.t}`, s.t === 'mexample'); }
      // one mistake in every third exercise, then the right answer
      const r = await p.evaluate(bad => { if(!L || END) return 'wait'; const st = document.getElementById('stage'), it = L.items[L.i], c = e => { e.click(); return true; }, mood = () => (st.querySelector('.srobi') || { getAttribute:() => '' }).getAttribute('class').match(/m-(\w+)/)[1];
        const go = st.querySelector('.sol-go') || (/intro|mexample/.test(it.t) && st.querySelector('.btn-go')); if(go){ go.click(); return 'go'; }
        if(it.t === 'memory'){ const m = [...st.querySelectorAll('.mcard:not(.open)')]; if(!m.length) return 'wait'; if(st.querySelectorAll('.mcard.open:not(.matched)').length % 2) return 'wait'; const a = m[0], b = m.find(x => x !== a && x.dataset.id === a.dataset.id); if(!b) return 'wait'; a.click(); b.click(); return 'mem'; }
        if(it.t === 'yesno'){ const y = st.querySelector('.yes'), n = st.querySelector('.no'), q = st.querySelector('.bigpic').querySelector('.pfg').innerHTML.replace(/sc\w+/g, '') === (() => { const d = h('div', '', scenePic(it.w)); return d.querySelector('.pfg').innerHTML.replace(/sc\w+/g, ''); })(); c(q ? y : n); return 'ok'; }
        if(it.t === 'math'){ const q = L.curP, press = v => { for(const ch of String(v)) [...st.querySelectorAll('.key')].find(k => k.textContent === ch).click(); };
          if(q.type === 'num'){ const del = [...st.querySelectorAll('.key')].find(k => k.textContent === '⌫'); for(let i = 0; i < 5; i++) del.click();
            press(bad ? q.ans + 1 : q.ans); const v = st.querySelector('.fbox .v').textContent; if(v !== String(bad ? q.ans + 1 : q.ans)) return 'typed ' + v; st.querySelector('.check').click(); return bad ? 'bad ' + mood() : 'ok ' + mood(); }
          const idx = q.type === 'mc' ? q.ans : q.type === 'cmp' ? ['<', '=', '>'].indexOf(q.ans) : q.ans ? 0 : 1, bs = [...st.querySelectorAll('.mchoice,.target')], ok = b => (b._i != null ? b._i : b._o.i) === idx; if(!bs.length) return 'a kind the test does not know: ' + q.type;
          if(bs.every(b => b.disabled)) return 'wait'; bs.find(ok).click(); return 'ok ' + mood(); }
        const bs = [...st.querySelectorAll('.choice,.target,.bub')].filter(b => !b.disabled && !b.classList.contains('popped')), w = it.w || it.L; if(!bs.length || bs.some(b => b.matches('.right'))) return 'wait';
        const b = bs.find(b => (b._o === w) !== bad); if(!b) return 'wait'; b.click(); if(b.matches('.target')) return bad ? 'badkick' : 'ok'; return (bad ? 'bad ' : 'ok ') + mood(); }, step % 3 === 1 && !['memory', 'yesno', 'intro', 'abcintro', 'mexample'].includes(s.t) && !s.sol && wrongs < 4 && s.r === 0);
      if(/^(typed|a kind)/.test(r)) fail(`${size} ${id}: ${r}`);
      if(/^bad/.test(r)){ wrongs++; if(r !== 'badkick' && r !== 'bad help') fail(`${size} ${id} ${s.t}: after a mistake Robi's mood is ${r}`); await p.waitForTimeout(r === 'badkick' ? 900 : 120); await check(p, `${size} ${id} ${s.t} after a mistake`, world === 'maths'); }
      else if(/^ok /.test(r) && r !== 'ok cheer') fail(`${size} ${id} ${s.t}: after a right answer Robi's mood is ${r}`);
      await p.waitForTimeout(r === 'wait' ? 120 : 60);
      if(/^ok|^mem|^bad/.test(r)) await p.waitForFunction(k => END || !L || L.i !== k || !document.querySelector('.choice.right,.target.right,.bub.popped'), s.i, { timeout:6000 }).catch(() => fail(`${size} ${id}: stuck at ${s.t}`));
    }
    fail(`${size} ${id}: the lesson does not end`);
  };
  await Promise.all(SIZES.map(async ([name, w, h, sw, sh]) => { const p = await open(w, h, sw, sh, { fast:true }); await p.evaluate(() => { window.END = false; });
    for(const [world, id] of [['animals', 'animals-0'], ['animals', 'animals-x'], ['food', 'food-1'], ['food', 'food-x'], ['maths', 'm-g2.as100'], ['maths', 'm-g2b-x']]) await play(p, name, world, id);
    await p.context().close(); }));
  for(const [k, need] of [['animals', 'intro listen memory kick picword listen4 bubbles yesno'], ['food', 'intro listen memory kick picword listen4 bubbles'], ['maths', 'math']]) for(const t of need.split(' ')) if(!TYPES[k].has(t)) fail(`the lessons played have no "${t}" in ${k}`);

  // the longest screens: Robi's first-time line in the bubble, and every kind of exercise by itself (also the letters and the microphone)
  for(const coach of [true, false]) for(const [name, w, h, sw, sh] of SIZES){ const p = await open(w, h, sw, sh, { coach });
    const one = async (tag, src, scrollOk) => { await p.evaluate(src); await p.waitForTimeout(coach ? 40 : 30); await check(p, `${name} ${tag}${coach ? ' first time' : ''}`, scrollOk); };
    for(const world of ['animals', 'food']) for(const t of ['intro', 'listen', 'listen4', 'picword', 'kick', 'bubbles', 'yesno', 'memory', 'speak', 'abcintro', 'letterListen', 'letterPic']) await one(world + ' ' + t, `(() => { const u = UNITS.findIndex(u => u.id === '${world}'), W = UNITS[u].words, ls = ['D', 'A', 'C', 'F'];
      const tips = JSON.stringify(S.tips); one({ id:'${world}-0', kind:'learn', unit:u, idx:[0,1,2,3] }, { t:'${t}', w:W[${world === 'food' ? 1 : 5}], words:W.slice(0,4), letters:${/abc/.test(t) ? 'ls' : 'null'}, L:'D', pool:ls, prefer:W, noStar:true }); if(${coach}) S.tips = JSON.parse(tips); })()`, (t === 'speak' || (coach && /yesno|abcintro|intro|kick|memory|letterPic/.test(t))) && name === 'small');
    if(!coach && name === 'phone') await p.screenshot({ path:path.join(OUT, 'scene-letters.png') });
    await p.context().close(); }

  // ---------- (d) maths: the sum, the mat ----------
  for(const [name, w, h, sw, sh] of SIZES){ const p = await open(w, h, sw, sh);
    const sum = (a, op, b, lvl) => p.evaluate(([a, op, b, lvl]) => { const s = SK['g2.as100'], g = s.gen; if(a) s.gen = () => ({ q:'כמה זה?', expr:`${a} ${op} ${b} = ?`, type:'num', ans:op === '+' ? a + b : a - b, sol:[`${a} ${op} ${b} = ${op === '+' ? a + b : a - b}`], hint:g(2).hint }); else s.gen = () => g(3);
      try{ one(mnode(2, 'g2b', 'g2.as100'), { t:'math', skill:'g2.as100', lvl:lvl || 2, key:'k', lo:1 }); }finally{ s.gen = g; } }, [a, op, b, lvl]);
    for(const [a, op, b] of [[36, '+', 27], [52, '−', 27], [58, '+', 36], [70, '−', 34], [30, '+', 45], [87, '−', 43], [9, '+', 5], [99, '−', 99], [40, '+', 50]]){
      await sum(a, op, b); await p.waitForTimeout(30); await check(p, `${name} ${a}${op}${b}`);
      const r = await p.evaluate(([a, op, b]) => { const st = document.getElementById('stage'), out = [], M = MAT, sub = op !== '+', want = sub ? a - b : a + b, P = matPlan(a, b, sub);
        if(!st.querySelector('.insum .fbox') || st.querySelector('.dock .fbox')) out.push('the answer box is not in the sum');
        if(/=\s*\d/.test(st.querySelector('.insum').textContent)) out.push('the sum shows its answer');
        const m = st.querySelector('.mat'); if(!m) return ['no mat'];
        const digits = [...m.querySelectorAll('text')].map(t => t.textContent).filter(t => /\d/.test(t)).map(t => +t.replace(/\D/g, '')); if(digits.includes(want) && want > 9) out.push('the mat writes the answer');
        // in every step the blocks are the number the step stands for, inside the mat, and no two on each other
        for(let s = 0; s <= P.last; s++){ const on = P.B.map(x => ({ x, at:x.at[Math.min(s, x.at.length - 1)] })).filter(o => o.at[2] === 1), v = on.reduce((n, o) => n + (o.x.w ? 10 : 1), 0), exp = sub ? (s === P.last ? want : a) : want;
          if(v !== exp) out.push(`step ${s} shows ${v}, not ${exp}`);
          for(const o of on){ const W = o.x.w || M.z, H = o.x.w ? M.u*10 + 2 : M.z; if(o.at[0] < 0 || o.at[0] + W > M.w || o.at[1] < 30 || o.at[1] + H > M.h) out.push(`step ${s}: a block out of the mat`); if(o.x.w ? o.at[0] + W > M.tw : o.at[0] < M.tw) out.push(`step ${s}: a block in the wrong half`); }
          for(let i = 0; i < on.length; i++) for(let j = i + 1; j < on.length; j++){ const f = o => [o.at[0], o.at[1], o.x.w || M.z, o.x.w ? M.u*10 : M.z], [x, y, W, H] = f(on[i]), [x2, y2, W2, H2] = f(on[j]); if(Math.min(x + W, x2 + W2) - Math.max(x, x2) > 1 && Math.min(y + H, y2 + H2) - Math.max(y, y2) > 1) out.push(`step ${s}: blocks on each other`); } }
        m.click(); if(m.dataset.s !== '1') out.push('a tap does not play the mat'); m.click(); if(m.dataset.s !== '0') out.push('a second tap does not put it back');
        return [...new Set(out)]; }, [a, op, b]);
      r.forEach(m => fail(`${name} ${a}${op}${b}: ${m}`)); }
    await sum(36, '+', 27); await p.evaluate(() => { const k = t => [...document.querySelectorAll('.key')].find(x => x.textContent === t).click(); k('5'); k('3'); document.querySelector('.check').click(); }); await p.waitForTimeout(80);
    const hint = await p.evaluate(() => { settle(); const b = document.querySelector('.mhint'), r = b.getBoundingClientRect(), s = document.querySelector('.insum').getBoundingClientRect(), c = document.querySelector('.check').getBoundingClientRect(); return { on:!b.hidden && r.height > 10, over:r.bottom <= s.top + 2, sum:s.top >= 0, key:c.bottom <= innerHeight + 1, mat:document.querySelector('.mat').dataset.s, bubble:getComputedStyle(document.querySelector('.bubble')).visibility }; });
    if(!(hint.on && hint.over && hint.sum && hint.key && +hint.mat >= 1 && hint.bubble === 'hidden')) fail(`${name}: the hint of a sum: ${JSON.stringify(hint)}`); await check(p, name + ' hint');
    await p.screenshot({ path:path.join(OUT, `scene-hint-${name}.png`) });
    await p.evaluate(() => document.querySelector('.check').click()); await p.waitForTimeout(80);
    if(await p.evaluate(() => document.querySelector('.insum .fbox .v').textContent) !== '63') fail(`${name}: the solution does not put the answer in the sum`);
    await sum(0, '', 0); await p.waitForTimeout(30); await check(p, name + ' a missing number');
    const mis = await p.evaluate(() => { const q = L.curP; return [q.expr, !!document.querySelector('.insum .fbox'), [...document.querySelectorAll('.mat.bar text')].map(t => t.textContent).join()]; });
    if(!mis[1] || !/\?/.test(mis[2]) || mis[2].split(',').length !== 3) fail(`${name}: a missing number: ${mis}`);
    await p.context().close(); }

  // ---------- (e) contrast and movement ----------
  { const p = await open(393, 851, 393, 851);
    const low = await p.evaluate(async () => { const out = [], cv = document.createElement('canvas').getContext('2d', { willReadFrequently:true }); cv.canvas.width = cv.canvas.height = 1;
      const px = (c, on) => { cv.fillStyle = on; cv.fillRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`; };
      const lum = c => { const [r, g, b] = c.match(/\d+/g).map(v => { v /= 255; return v <= .03928 ? v/12.92 : ((v + .055)/1.055)**2.4; }); return .2126*r + .7152*g + .0722*b; }, ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05)/(Math.min(x, y) + .05); };
      const SKY = ['#1b1c69', '#ffc9a3', '#7fd39a', '#17614f', '#ffe2a6', '#4d2657', '#b9d3ff', '#241f73'];      // what can be behind the page: the darkest and the lightest of every landscape
      const look = tag => { for(const e of document.querySelectorAll('.bubble,.bubble .en,.choice.word .en,.choice.letter .en,.pw,.pw b,.misses,.misses small,.card .word,.card .he,.card .tr,.btn .en,.btn-go,.key,.fbox .v,.ex span,.mhint,.mexpr,.heard,.skip,.goldbar,.excard .mq,.tipline,.mcard .txt')){
          if(!e.textContent.trim() || !e.getBoundingClientRect().width) continue; const chain = []; for(let n = e; n && n.id !== 'stage' && n.id !== 'app' && n.tagName !== 'BODY'; n = n.parentElement) chain.push(getComputedStyle(n)); let worst = 99;
          for(const s of SKY){ let bg = s; for(const c of chain.slice().reverse()){ if(c.backgroundImage !== 'none'){ const m = c.backgroundImage.match(/rgba?\([^)]+\)/); if(m) bg = m[0]; } else bg = px(c.backgroundColor, bg); } worst = Math.min(worst, ratio(px(getComputedStyle(e).color, bg), px(bg, bg))); }
          if(worst < 4.5) out.push(`${tag} ${e.className}: ${worst.toFixed(2)}`); } };
      const u = UNITS.findIndex(u => u.id === 'animals'), W = UNITS[u].words, n = { id:'animals-0', kind:'learn', unit:u, idx:[0,1,2,3] };
      for(const t of ['intro', 'listen', 'picword', 'yesno', 'memory', 'speak', 'abcintro', 'letterPic']){ one(n, { t, w:W[1], words:W.slice(0, 4), letters:t === 'abcintro' ? ['D', 'A'] : null, L:'D', pool:['D', 'A', 'C', 'F'], prefer:W }); document.querySelectorAll('.mcard').forEach(b => b.classList.add('open')); look(t); }
      S.power = { hint:0, half:0, double:0 }; one(n, { t:'listen', w:W[1], prefer:W }); look('no powers left');
      for(const l of [2, 3]){ one(mnode(2, 'g2b', 'g2.as100'), { t:'math', skill:'g2.as100', lvl:l, key:'k', lo:1 }); look('sum'); document.querySelector('.key').click(); look('typed'); }
      one(mnode(2, 'g2b', 'g2.as100'), { t:'mexample', skill:'g2.as100', lo:1 }); look('example');
      // the mat's own words and signs, in the drawing
      const mt = matNode(52, 27, true); for(const [c, bg] of [['#4a3fa8', '#ece8ff'], ['#7a5600', '#fff0c9'], ['#ffffff', (mt.innerHTML.match(/rx="12.5" fill="(#\w+)"/) || [])[1]], ['#8a5f00', '#fff3cd'], ['#4a120b', '#ff9a8d'], ['#1f1650', '#a18df7']]) if(!bg || ratio(px(c, bg), px(bg, bg)) < 4.5) out.push('the mat ' + c + ' on ' + bg);
      if(!/עשרות/.test(mt.textContent)) out.push('no words on the mat');
      return [...new Set(out)]; });
    low.forEach(m => fail('contrast: ' + m));
    const move = await p.evaluate(() => { one(PATH.find(x => x.id === 'animals-0'), { t:'listen', w:UNITS.find(u => u.id === 'animals').words[0], n:3 }); return document.getAnimations().filter(a => a.effect.target && a.effect.target.closest('.lscene,.srobi,.mat') && a.playState === 'running').length; });
    if(move) fail(`${move} things move with reduced motion`);
    await p.context().close(); }
  await browser.close();
  errs.forEach(e => console.log('X ' + e)); console.log(errs.length ? `scenes: ${errs.length} problems` : 'scenes ok'); process.exit(errs.length ? 1 : 0);
})();
