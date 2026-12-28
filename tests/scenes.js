/* The look of a lesson (robi/scenes*.js and .css, looks-*.js, art-*.js).
   (a) every stage of every English level, the tower, every maths world of every grade (its warm-up, challenge and mixed practice too) opens with a
       scene and one Robi, with no page error; the scene goes when the lesson ends; an engine without :has() shows none; and the game plays on
       when a pack, or all of the scenes' files, did not come
   (b) whole lessons played by tapping, right and wrong, on a small phone, a phone, an iPad in Safari upright and on its side: every kind of
       exercise that comes up keeps its buttons on the screen and apart, the answers in view without scrolling, and Robi's mood follows
   (c) every drawing is sound: it parses, stands in the box, its ids are its own, its place exists; its key is a word or a sentence of the game. Every
       landscape draws on every screen. A picture finds its drawing by word, by sentence and by emoji, composed ones from their parts, and a word
       with no drawing keeps its emoji in the frame
   (d) maths: the digits are typed inside the sum, a hint keeps the sum, the mat and the keypad in view, the mat never writes the answer and
       shows the right number of tens and ones in every step
   (f) every kind of exercise of the three levels, the tower and every maths skill: one Robi, nothing off the side, every button can be reached
   (g) English, every kind and what stands around a lesson (the X, a right answer and a mistake, the help round, the break, every celebration) on
       eight screens: nothing on another thing, nothing cut or to scroll, no words straight on the landscape or under 14 px or 4.5:1 (3:1 when
       large), buttons for a finger (48 px), and the button that goes on in view; also for a boy without translations, and with the first-time lines
   (i) the page itself never scrolls, so the top bar stays; a message closes with its question; Robi's own face when he says "make a sad face"
   (h) a phone held sideways is asked to turn, and nothing is lost; not a tablet, not in the parents' screen
   (e) every text reads at 4.5:1 at least on what is behind it; with reduced motion nothing in the scene moves, and without it nothing moves that
       must be laid out or painted again, answers never fade in and out for ever, and nothing moves in an exercise that a question covers
   Usage: node scenes.js   ("scenes ok" at the end; screenshots in tests/out) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const { setup, look } = require('./lib/lesson-look');
const ROBI = process.env.ROBI_DIR || path.join(__dirname, '..', 'robi');
const GAME = 'file://' + ROBI + '/index.html';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive:true });
const errs = [], fail = m => { if(!errs.includes(m)) errs.push(m); };
const TIPS = { tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true, v143:true, cele:true, chooser:true, flip:true };
const SIZES = [['small', 320, 568, 320, 568], ['phone', 393, 851, 393, 851], ['upright', 820, 1086, 820, 1180], ['side', 1180, 726, 1180, 820], ['app', 1180, 820, 1180, 820], ['app2', 1024, 768, 1024, 768], ['appUp', 820, 1180, 820, 1180]];      // app: opened from an icon on the home screen, with no bars of the browser: higher than in Safari

(async () => {
  const browser = await chromium.launch();
  const open = async (w, h, sw, sh, o = {}) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, screen:{ width:sw, height:sh }, deviceScaleFactor:1, isMobile:true, hasTouch:true, reducedMotion:o.motion ? 'no-preference' : 'reduce' });
    await ctx.addInitScript(([old, fast]) => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => []; ss.speak = u => setTimeout(() => u.onend && u.onend(), 5); ss.cancel = () => {}; }
      if(old === 'has') CSS.supports = () => false; if(old === 'ro') delete window.ResizeObserver;
      if(fast){ const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, Math.min(ms || 0, 60), ...a); } }, [o.old, !!o.fast]);      // fast: the pauses of a lesson are cut
    const p = await ctx.newPage(); if(o.gone) await p.route(u => o.gone.test(u.pathname), r => r.abort()); p.on('pageerror', e => o.gone || fail(`pageerror ${w}x${h}: ${e.message}`)); p.on('console', m => { if(/^drawing /.test(m.text())) fail(m.text()); });
    await p.goto(GAME); await p.waitForTimeout(250);
    // what comes in or fades has done so (on a busy machine even the .01ms of reduced motion waits for its frame)
    await p.evaluate(() => { settle = () => document.getAnimations().forEach(a => { try{ a.finish(); }catch(e){} }); });
    await p.evaluate(tips => { localStorage.clear(); const q = newProfile({ name:'x', gender:'f', grade:2, stars:90, tips:{ ...tips } });
      q.tips = Object.assign({}, q.tips, coachMarks()); q.power = { hint:3, half:2, double:1 };
      STORE = { profiles:[q], cur:q.id }; S = q; save(); EX.zz = () => {};
      one = (node, it) => { L = null; runLesson(node, [it, { t:'zz' }], { finish:()=>{}, back:()=>{}, restart:()=>{} }); };
      mnode = (g, u, s) => ({ id:'t', kind:'mlearn', grade:g, skill:s, unit:MUNITS[g].find(x => x.id === u) });
    }, TIPS);
    return p;
  };

  // ---------- (a) where the scene is ----------
  // the scene's stylesheet is on every screen: a rule that is not under the scene must not touch a class the rest of the game uses
  { const commas = t => { let d = 0, a = ['']; for(const c of t){ if('(['.includes(c)) d++; if(')]'.includes(c)) d--; if(c===',' && !d) a.push(''); else a[a.length-1] += c; } return a.map(x => x.trim()); };      // the selectors of a rule: not the commas inside :not(a, b)
    const css = f => fs.readFileSync(path.join(ROBI, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), rest = fs.readdirSync(ROBI).filter(f => /\.(css|js)$/.test(f) && !/^(scenes|looks-|art-)/.test(f)).map(css).join('\n');
    for(const m of (css('scenes.css') + css('scenes-maths.css')).matchAll(/([^{}]+)\{/g)) for(const s of commas(m[1])){ if(!s || /^(@|from|to\b|[\d.]+%)/.test(s) || /\.sc-(ov|box)\b/.test(s) || /^(\.(lscene|k-|sc-)|#app:has\(> (\.lscene|#stage > [^)]*)\))/.test(s)) continue;
      const c = (s.match(/^\.([\w-]+)/) || [])[1]; if(!c || new RegExp('(\\.|(class(Name)?=|h\\(\'\\w+\', *)["\'`][^"\'`<>]*(?<![\\w-]))' + c + '(?![\\w-])').test(rest)) fail('the scenes\' css reaches the rest of the game: ' + s); } }
  { const p = await open(393, 851, 393, 851);
    const r = await p.evaluate(() => { const out = [], n = { en:0, maths:0 }, H = { finish:() => {}, back:() => {}, restart:() => {} };
      const look = (id, kind, tower) => { const e = document.querySelectorAll('#app > .lscene'), r = document.querySelectorAll('#stage .robi').length; n[kind === 'maths' ? 'maths' : 'en']++;
        if(e.length !== 1 || !SCENE || SCENE.kind !== kind || !hasKey(SC_LOOK, SCENE.look)) out.push(id + ': no scene'); else if(document.querySelectorAll('#stage .srobi').length !== 1 || r !== 1 + (tower ? 1 : 0)) out.push(`${id}: ${r} Robis`); };
      for(const x of [...PATH, ...PATH2, ...PATH3]){ L = null; const its = buildItems(x); runLesson(x, its, H); look(x.id, 'eng');
        // a level-2 or level-3 world has its own landscape, or that of the world it is drawn like
        if(x.lvl > 1 && x.kind !== 'snd' && x.kind !== 'story' && SCENE && !hasKey(SC_LOOK, x.u.id) && hasKey(SC_LOOK, x.u.look) && SCENE.look !== x.u.look) out.push(`${x.id}: the landscape ${SCENE.look}, not ${x.u.look}`); if(hasKey(SC_LOOK, (UNITS[x.unit] || {}).id) && !x.u && x.kind !== 'abc' && SCENE.look !== UNITS[x.unit].id) out.push(`${x.id}: the landscape ${SCENE.look}`); }
      L = null; const rv = { id:'review', kind:'review', name:'x' }; runLesson(rv, [{ t:'listen', w:WORDMAP.get('apple') }, { t:'zz' }], H); look('review', 'eng'); if(hasKey(SC_LOOK, 'food') && SCENE.look !== 'food') out.push('a review: not the world of its first word');
      L = null; runLesson(Object.assign({}, PLACE_NODE), [{ t:'placeintro', noStar:true }, { t:'zz' }], H); look('the tower', 'eng', true);
      for(const g in MUNITS){ for(const x of mathPath(+g)){ L = null; runLesson(x, buildMath(x), H); look('maths ' + x.id, 'maths'); }
        L = null; const m = { id:'mix-' + g, kind:'mmix', grade:+g, skills:MUNITS[g][1].skills }; runLesson(m, buildMath(m), H); look('maths ' + m.id, 'maths'); }
      L = null; hub(); if(document.querySelector('.lscene')) out.push('the scene stays after the lesson');
      return { out, n }; });
    r.out.slice(0, 8).forEach(m => fail('where the scene is: ' + m)); if(r.n.en < 90 || r.n.maths < 60) fail('the stages opened: ' + JSON.stringify(r.n));
    // (c) the drawings and the landscapes
    const art = await p.evaluate(() => { const bad = [], keys = new Set([...ALLWORDS.map(w => w.en), ...Object.values(LETTERS).map(l => l[0]), ...S3MAP.keys(), ...Object.values(PIC_EMO)]);
      const sound = (what, f) => { let a, b; try{ a = f(); b = f(); }catch(e){ bad.push(`${what}: ${e.message}`); return; }
        const d = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${a}</svg>`, 'image/svg+xml'); if(d.querySelector('parsererror')) return bad.push('broken: ' + what);
        if(/NaN|undefined|null|\[object/.test(a)) bad.push(`${what}: ${a.match(/NaN|undefined|null|\[object/)[0]} in it`); if(d.querySelector('image,style,script,foreignObject,filter,animate,animateTransform') || /https?:|data:/.test(a)) bad.push(`${what}: only plain shapes`);
        const ids = [...d.querySelectorAll('[id]')].map(e => e.id), again = [...b.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); if(new Set(ids).size !== ids.length || ids.some(i => again.includes(i))) bad.push(`${what}: an id that is not its own (scId)`);
        for(const m of a.matchAll(/url\(#([^)]+)\)/g)) if(!ids.includes(m[1])) bad.push(`${what}: no #${m[1]} in it`); };
      const box = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); box.setAttribute('viewBox', '0 0 200 200'); box.style.cssText = 'position:fixed;left:0;top:0;width:200px;height:200px'; document.body.append(box);
      for(const k in WORD_ART){ sound('drawing ' + k, WORD_ART[k]); if(!keys.has(k)) bad.push(`drawing ${k}: no word, sentence or PIC_EMO has this name`); if(/^(where|thereis)-/.test(k)) bad.push(`drawing ${k}: a composed picture is made of its parts`);
        if(hasKey(PIC_ON, k) && !hasKey(PIC_BACK, PIC_ON[k])) bad.push(`drawing ${k}: no place "${PIC_ON[k]}"`); if(WORD_ART[k]().length > 6500) bad.push(`drawing ${k}: ${WORD_ART[k]().length} characters`);
        box.innerHTML = WORD_ART[k](); const b = box.getBBox(); if(b.x < -12 || b.y < -12 || b.x + b.width > 212 || b.y + b.height > 200 && !box.querySelector('clipPath') || b.width < 60 && b.height < 60) bad.push(`drawing ${k}: out of its box, or small: ${[b.x, b.y, b.width, b.height].map(Math.round)}`); }
      box.remove(); for(const k in PIC_BACK) sound('the place ' + k, () => PIC_BACK[k](scId('t')));
      for(const k in SC_LOOK){ const l = SC_LOOK[k]; if(!(l.sky.length > 2 && l.far.length > 1 && l.mid.length > 1 && l.near.length > 1 && l.line.length === 3 && /^#/.test(l.fg))) bad.push('landscape ' + k + ': its colours');
        for(const [w, h] of [[320, 568], [393, 851], [598, 792], [1180, 726], [844, 390]]) for(const f of ['sky2', 'mids', 'fgs']) if(l[f]) sound(`landscape ${k} ${f} ${w}x${h}`, () => l[f]({ w, h, hz:Math.round(h*.24), k:1.1, wide:w > h, foot:Math.round(h*.33), px:x => +(x*w).toFixed(1), up:v => +(h - v*1.1).toFixed(1) })); }
      // which drawing shows a picture
      const n = PATH.find(x => x.id === 'animals-0'), pic = w => { const d = h('div', '', scenePic(w)); return d; }, was = WORD_ART.robot; delete WORD_ART.robot; one(n, { t:'listen', w:WORDMAP.get('dog'), prefer:UNITS[2].words });
      if(pic(WORDMAP.get('robot')).querySelector('.spc text').textContent !== WORDMAP.get('robot').e) bad.push('a word with no drawing: its emoji is not in the frame'); if(was) WORD_ART.robot = was;
      if(pic(WORDMAP.get('dog')).textContent !== '🐶' || pic({ e:CNT('🐶', 3) }).textContent !== '🐶🐶🐶') bad.push('a drawing has no name for a screen reader');
      if(!pic(WORDMAP.get('dog')).querySelector('.spc[data-art="dog"]') || !pic({ e:'🐶' }).querySelector('.spc[data-art="dog"]')) bad.push('a drawing is not found by its word, or by its emoji');
      WORD_ART['ican-3'] = WORD_ART['ican-3'] || WORD_ART.frog; if(!pic(S3MAP.get('ican-3')).querySelector('.spc[data-art="ican-3"]')) bad.push('a drawing is not found by its sentence');
      for(const [e, n] of [[SC('🐱', 'on', '📦'), 2], [SC('🐱', 'in', '📦'), 2], [SC('🐱', 'under', '📦'), 2], [SC('🐱', 'next', '📦'), 2], [CNT('🍎', 3), 3], [CNT('🐶', 5), 5]]){ const d = pic({ e }), gs = d.querySelectorAll('.pfg > g'); if(gs.length !== n || !d.querySelector('.pfg path') || d.querySelector('.scn,.scount')) bad.push('a composed picture: ' + e); if(!/^<svg class="pcb"/.test(scenePic({ e }, true))) bad.push('a composed picture with no frame'); }
      one(n, { t:'robot', w:WORDMAP.get('jump') }); if(!document.querySelector('.srobi.m-act')) bad.push('"Robi says": he does not act');
      one(PATH2[0], { t:'spell', w:WORDMAP.get('dog') }); if(!document.querySelector('.tpic .spc[data-art="dog"]')) bad.push('the spelling picture is not the drawing');
      return [...new Set(bad)]; });
    art.forEach(fail); await p.context().close(); }
  // a file of the look that did not come: the lesson goes on, and check.js does not stop the game
  for(const [tag, gone, scene] of [['no drawings', /art-\w+\.js$/, true], ['no landscapes', /looks-\w+\.js$/, false], ['no maths scene', /scenes-maths\.js$/, true], ['no scenes at all', /(scenes[\w-]*|looks-\w+|art-\w+)\.(js|css)$/, false]]){ const p = await open(393, 851, 393, 851, { gone });
    await p.waitForTimeout(150); if(await p.evaluate(() => !!document.getElementById('cantrun'))) fail(tag + ': "the game did not load"');
    const r = await p.evaluate(() => { const at = () => [!!document.querySelector('.lscene'), document.querySelectorAll('#stage .robi').length, document.querySelectorAll('#stage .choice,#stage .key').length > 2]; one(PATH.find(x => x.id === 'animals-0'), { t:'listen', w:WORDMAP.get('dog'), prefer:UNITS[2].words }); const a = at(); one(mnode(2, 'g2b', 'g2.as100'), { t:'math', skill:'g2.as100', lvl:2, key:'k', lo:1 }); return [a, at()]; });
    if(r[0][0] !== scene || r[0][1] !== 1 || !r[0][2] || r[1][1] !== 1 || !r[1][2]) fail(`${tag}: ${JSON.stringify(r)}`); await p.context().close(); }
  for(const old of ['has', 'ro']){ const p = await open(393, 851, 393, 851, { old });
    const r = await p.evaluate(() => { const w = UNITS.find(u => u.id === 'animals').words; one(PATH.find(x => x.id === 'animals-0'), { t:'listen', w:w[0], prefer:w }); return [!!document.querySelector('.lscene'), !!document.querySelector('.srobi'), document.querySelector('.choice').textContent.length > 0]; });
    if(r.join() !== 'false,false,true') fail(`an engine without ${old} gets a scene: ${r}`);
    const o = await p.evaluate(async () => { confirmExit(); await new Promise(r => setTimeout(r, 40)); const e = document.querySelector('.exitov'), b = e && [...e.querySelectorAll('button')].every(b => b.getBoundingClientRect().height > 40); return [!!e, !!document.querySelector('.sc-ov,.sc-box'), b]; });
    if(o.join() !== 'true,false,true') fail(`an engine without ${old}: the question at the X is ${o}`); await p.context().close(); }

  // what is on the screen now: nothing out of it, no two buttons on each other, the answers in view with the stage at its top
  const check = (p, tag, scrollOk) => p.evaluate(([tag, scrollOk]) => { const out = [], st = document.getElementById('stage'); if(!st || document.querySelector('.overlay')) return out;
    settle();
    const box = e => e.getBoundingClientRect(), vis = e => { const r = box(e); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; }, name = e => (e.className.baseVal || e.className) + ' "' + e.textContent.trim().slice(0, 12) + '"';
    if(!document.querySelector('#app > .lscene')) out.push('no scene');
    const els = [...st.querySelectorAll('.bubble,.saybig,.choice,.mcard,.target,.btn,.key,.bigpic,.mexpr,.mat,.mvis,.mhint,.misses,.fbox,.pitch,.pond,.card,.srobi')].filter(vis);
    for(const e of els){ const r = box(e); if(r.left < -1 || r.right > innerWidth + 1) out.push('off the side: ' + name(e)); if(!scrollOk && r.bottom > innerHeight + 1 && !e.closest('.pond')) out.push('under the screen: ' + name(e)); }
    if(!scrollOk && st.scrollHeight > st.clientHeight + 2) out.push('the exercise scrolls by ' + (st.scrollHeight - st.clientHeight));
    const bs = els.filter(e => e.matches('.bubble,.saybig,.choice,.mcard,.btn,.key,.bigpic,.mexpr,.mat,.mvis,.mhint,.misses,.pitch,.pond,.srobi') && !e.closest('.card,.exfoot'));      // (a worked example's button is pinned over it)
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
    // one question mark: the bar's missing part is empty, and takes the digits as they are typed
    await p.evaluate(() => [...document.querySelectorAll('.numpad .key')].find(k => k.textContent === '4').click()); await p.waitForTimeout(30);
    const typed = await p.evaluate(() => [...document.querySelectorAll('.mat.bar text')].map(t => t.textContent).join());
    if(!mis[1] || mis[2].split(',').length !== 3 || mis[2].split(',')[1] !== '' || typed.split(',')[1] !== '4') fail(`${name}: a missing number: ${mis} | ${typed}`);
    await p.context().close(); }

  // ---------- (f) every kind of exercise, on every size (and a phone on its side): one Robi, nothing off the side, every button reached ----------
  await Promise.all([...SIZES, ['flat', 844, 390, 1180, 820]].map(async ([name, w, h, sw, sh]) => { const p = await open(w, h, sw, sh);
    const n = await p.evaluate(() => { const nd = id => [...PATH, ...PATH2, ...PATH3].find(n => n.id === id), W = e => WORDMAP.get(e), s = i => S3MAP.get(i), A = UNITS[2].words, abc = PATH.find(n => n.kind === 'abc'), snd = PATH2.find(n => n.kind === 'snd'), st = PATH3.find(n => n.kind === 'story'), tw = Object.assign({}, PLACE_NODE), T = STORIES[0], q = T.qs[2], a = { id:'a', e:q.a }, so = [a, ...q.no.map((e, i) => ({ id:'n' + i, e }))];
      KINDS = []; const k = (tag, node, it) => KINDS.push([tag, node, it]), an = nd('animals-0'), wh = nd('where-0'), sc = nd('school-0');
      for(const t of ['intro', 'listen', 'listen4', 'picword', 'kick', 'bubbles', 'memory', 'yesno', 'speak']) k(t, an, { t, w:A[0], words:A.slice(0, 4), prefer:A });
      for(const c of ['jump', 'sleep', 'run', 'eyes', 'dance']) k('robot ' + c, nd('actions-0'), { t:'robot', w:W(c) });
      for(const t of ['abcintro', 'letterListen', 'letterPic']) k(t, abc, { t, letters:['D', 'A'], L:'D', pool:['D', 'A', 'C', 'F'] });
      k('days', nd('days-0'), { t:'listen', w:W('Sunday'), prefer:W('Sunday').u.words }); k('sounds intro', snd, { t:'intro', words:[W('cat')], snd:0 }); k('sound', snd, { t:'sound', w:W('cat') });
      k('read', sc, { t:'read', w:W('cat'), prefer:A }); k('read a line', sc, { t:'read', w:W('pencil'), text:'This is my pencil.', prefer:W('pencil').u.words }); k('read a place', wh, { t:'read', w:s('where-0'), opts:picOpts(s('where-0')) }); k('read a count', nd('thereis-0'), { t:'read', w:s('thereis-5'), opts:picOpts(s('thereis-5')) });
      k('spell', sc, { t:'spell', w:W('horse') }); k('spell long', sc, { t:'spell', w:W('helicopter') }); k('order', sc, { t:'order', w:W('scissors'), text:'These are my scissors.' }); k('order long', wh, { t:'order', w:s('where-5') }); k('gap', wh, { t:'gap', w:s('where-0') }); k('gap question', nd('wh-0'), { t:'gap', w:s('wh-1') }); k('chat', nd('wh-0'), { t:'chat', w:s('wh-1') });
      k('sentences', wh, { t:'intro', words:[s('where-2'), s('where-3')] }); k('listen to a sentence', wh, { t:'listen', w:s('where-0'), opts:picOpts(s('where-0')) }); k('true or false', wh, { t:'yesno', tf:1, w:s('where-5'), yes:true });
      k('story', st, { t:'story', story:0 }); k('letter', st, { t:'story', story:5 }); k('hear', st, { t:'hear', story:0, ask:q.pic, ans:a, w:a, opts:so }); k('story picture', st, { t:'read', ctx:0, story:0, ask:q.pic, ans:a, w:a, opts:so }); k('story chat', st, { t:'chat', ctx:0, story:0, w:{ en:T.qs[1].q, a:T.qs[1].a }, foils:T.qs[1].no }); k('story true or false', st, { t:'yesno', tf:1, ctx:0, story:0, w:{ en:T.qs[0].tf }, shown:{ e:T.icon }, yes:false });
      k('tower card', tw, { t:'placeintro', noStar:true }); k('tower floor', tw, { t:'floor', n:1, noStar:true }); for(const f of [1, 2, 3]) PLACE[f]().forEach((x, i) => k(`tower ${f}.${i}`, tw, Object.assign({ fl:f, pl:1, noStar:true }, x)));
      for(const g in MUNITS) for(const u of MUNITS[g]) if(!u.warm) for(const sk of u.skills){ const nn = { id:'t', kind:'mlearn', grade:+g, skill:sk, unit:u }; for(const lvl of [1, 2, 3]) k(`${sk} ${lvl}`, nn, { t:'math', skill:sk, lvl, lo:1, key:'k' }); k(sk + ' hint', nn, { t:'math', skill:sk, lvl:2, lo:1, key:'k', hint:1 }); k(sk + ' example', nn, { t:'mexample', skill:sk, lo:1 }); }
      return KINDS.length; });
    for(let i = 0; i < n; i += 40) (await p.evaluate(([from, to]) => KINDS.slice(from, to).flatMap(([tag, node, it]) => { const out = []; try{ one(node, Object.assign({}, it)); }catch(e){ return [`${tag}: ${e.message}`]; } if(it.hint && L.pw.hint) L.pw.hint(); settle();
        const st = document.getElementById('stage'), box = e => e.getBoundingClientRect(), vis = e => { const r = box(e); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; }, name = e => (e.className.baseVal || e.className) + ' "' + e.textContent.trim().slice(0, 12) + '"';
        if(!document.querySelector('.lscene') || st.querySelectorAll('.robi').length !== (st.querySelector('.tower') ? 2 : 1)) out.push(tag + ': no scene, or a second Robi');
        for(const e of st.querySelectorAll('.prompt > *,.choice,.btn,.tile,.key,.saybig,.fbox,.card,.excard,.mat,.mvis,.story,.readme,.nlwrap')){ if(!vis(e)) continue; const r = box(e); if(r.left < -1 || r.right > innerWidth + 1) out.push(`${tag}: off the side: ${name(e)}`); }
        for(const e of st.querySelectorAll('button:not([disabled]),.nlwrap')){ if(!vis(e) || e.closest('.pond')) continue; e.scrollIntoView({ block:'center' }); const r = box(e), t = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2); if(!t || !(e.contains(t) || t.contains(e))) out.push(`${tag}: cannot be reached: ${name(e)}, under ${t ? name(t) : 'nothing'}`); }
        return out; }), [i, i + 40])).slice(0, 10).forEach(m => fail(`${name} ${m}`));
    await p.context().close(); }));

  // ---------- (g) English: every kind of exercise and what stands around a lesson, on eight screens ----------
  { const all = [...SIZES, ['phone 360', 360, 640, 360, 640], ['phone 412', 412, 915, 412, 915], ['mini upright', 744, 1026, 744, 1133], ['tablet side', 1080, 700, 1080, 810]], jobs = [];
    for(const z of all) jobs.push([z, {}]); for(const z of [all[0], all[1], all[2], all[6], all[3]]) jobs.push([z, { coach:true }]); for(const z of [all[0], all[3]]) jobs.push([z, { g:'m', noHe:true }]);
    const work = async () => { for(let j; (j = jobs.shift());){ const [[name, w, h, sw, sh], o] = j, p = await open(w, h, sw, sh); await p.evaluate(`(${setup})(${JSON.stringify(o)})`);
      const list = await p.evaluate(o => o.coach ? ENG.filter(k => !/^(tower|gold|story [35])/.test(k)) : [...ENG, ...(o.noHe ? [] : AROUND)], o);
      for(const k of list){ await p.evaluate(k => { KIND[k](); settle(); }, k); await p.waitForTimeout(/end|break|exit|story again/.test(k) ? 90 : 25);
        (await p.evaluate(`(${look})()`)).slice(0, 4).forEach(m => fail(`${name}${o.coach ? ' first time' : ''}${o.noHe ? ' boy, no translations' : ''} ${k}: ${m}`)); }
      await p.context().close(); } };
    await Promise.all([work(), work(), work()]); }

  // ---------- (i) the top bar never leaves: whatever tries to scroll the page, and a message goes with its question. "Robi says": the face he asks for ----------
  for(const [name, w, h, sw, sh] of [SIZES[0], SIZES[1], SIZES[3]]){ const p = await open(w, h, sw, sh); await p.evaluate(`(${setup})({})`);
    await p.evaluate(() => { const nd = id => PATH.find(n => n.id === id); for(const en of ['happy', 'sad', 'angry', 'scared', 'eyes', 'sleep']) KIND['says ' + en] = () => { L = null; runLesson(nd('feelings-0'), [{ t:'robot', w:WORDMAP.get(en) }, { t:'zz' }], {}); }; });
    (await p.evaluate(async () => { const out = [], d = document.scrollingElement, wait = ms => new Promise(r => setTimeout(r, ms)), bar = async t => { await wait(60); const y = document.querySelector('.ltop').getBoundingClientRect().top; if(y < -.5 || d.scrollTop || app.scrollTop) out.push(`${t}: the top bar is ${Math.round(-y)} px out of the screen`); };
      for(const k of ['listen4', 'order of seven', 'robot']){ KIND[k](); toast('good', '<span class="big">x</span><span>' + 'מילה ארוכה '.repeat(9) + '</span>', 99999); d.scrollTop = 60; await bar(k + ', scrolled');
        [...document.querySelectorAll('#stage button')].pop().scrollIntoView({ block:'start' }); await bar(k + ', its last button brought up'); document.getElementById('toast').scrollIntoView({ block:'start' }); await bar(k + ', the message brought up'); }
      nextItem(); await wait(30); if(document.getElementById('toast').classList.contains('show')) out.push('the message stays over the next question');
      for(const [en, eyes] of [['happy', 'e-joy'], ['sad', 'e-sad'], ['angry', 'e-mad'], ['scared', 'e-wide'], ['eyes', 'e-shut'], ['sleep', 'e-shut']]){ KIND['says ' + en](); const on = [...new Set([...document.querySelectorAll('#stage .prompt .srobi .p')].filter(e => getComputedStyle(e).display !== 'none' && /(^| )e-/.test(e.getAttribute('class'))).map(e => e.getAttribute('class').replace('p ', '')))]; if(on.join() !== eyes) out.push(`"Robi says", ${en}: his eyes are ${on.join() || 'gone'}`); }
      return out; }).catch(e => [e.message])).forEach(m => fail(`${name} ${m}`)); await p.context().close(); }

  // ---------- (h) a phone held sideways ----------
  { const p = await open(844, 390, 844, 390), on = async () => { await p.waitForTimeout(120); return p.evaluate(() => { const e = document.querySelector('.sc-turn'), r = e && e.getBoundingClientRect(); return !!r && r.left <= 0 && r.top <= 0 && r.right >= innerWidth && r.bottom >= innerHeight && !!e.querySelector('.srobi') && document.elementFromPoint(innerWidth/2, innerHeight/2).closest('.sc-turn') === e; }); };
    if(!await on()) fail('a phone on its side is not asked to turn');
    await p.setViewportSize({ width:390, height:844 }); if(await on()) fail('the card stays when the phone is turned');
    await p.evaluate(() => { const n = PATH.find(x => x.id === 'animals-0'); runLesson(n, buildItems(n), { finish:()=>{}, back:()=>{}, restart:()=>{} }); L.i = 2; nextItem(); MARK = document.getElementById('stage').firstElementChild; });
    await p.setViewportSize({ width:844, height:390 }); if(!await on()) fail('a phone on its side in a lesson is not asked to turn');
    await p.setViewportSize({ width:390, height:844 }); if(await on() || !await p.evaluate(() => L.i === 2 && MARK.isConnected && MARK === document.getElementById('stage').firstElementChild)) fail('the lesson does not go on from where it was');
    await p.setViewportSize({ width:844, height:390 }); await p.evaluate(() => { L = null; PSEC = 'set'; parents(S.id); }); if(await on() || !await p.evaluate(() => !!document.querySelector('.parents'))) fail('the card is over the parents\' screen');
    await p.context().close(); const t = await open(1180, 480, 1180, 820); if(await t.evaluate(() => !!document.querySelector('.sc-turn'))) fail('a low window of a tablet is asked to turn'); await t.context().close(); }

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
  { const p = await open(393, 851, 393, 851, { motion:true }); await p.evaluate(`(${setup})({})`);
    // only transform and opacity, and never a part inside a drawing: the rest is laid out or painted again in every frame, too much for a slow phone
    (await p.evaluate(async () => { const out = new Set(), wait = ms => new Promise(r => setTimeout(r, ms)), see = k => document.getAnimations().forEach(a => { const t = a.effect.target, on = String(t.className.baseVal == null ? t.className : t.className.baseVal), bad = [...new Set(a.effect.getKeyframes().flatMap(Object.keys))].filter(x => !/^(offset|computedOffset|easing|composite|transform|translate|opacity|visibility)$/.test(x)); if(bad.length || t.ownerSVGElement || !t.getClientRects().length) out.add(`${k}: "${on}" moves by ${bad.join() || (t.ownerSVGElement ? 'a part of a drawing' : 'an animation with no box, which keeps the page busy in every frame')}`); });
      for(const k of [...ENG, 'exit', 'end', 'the break']){ KIND[k](); await wait(30); see(k); } const tap = ok => [...document.querySelectorAll('#stage .choice,#stage .target,#stage .bub')].find(b => (b._o === L.items[0].w) === ok).click();
      for(const k of ['listen', 'kick']) for(const ok of [false, true]){ KIND[k](); await wait(60); tap(ok); for(let i = 0; i < 6; i++){ await wait(90); see(k + (ok ? ' right' : ' wrong')); } }
      return [...out]; })).slice(0, 12).forEach(fail);
    // the first time a child meets an exercise its answers glow: they never fade out again and again. And behind a question or a break the exercise rests
    await p.evaluate(`(${setup})({ coach:true })`);
    (await p.evaluate(async () => { const out = []; KIND.compare = () => { L = null; delete S.tips['c.cmp']; runLesson({ id:'t', kind:'mlearn', grade:1, skill:'g1.cmp', unit:MUNITS[1][0] }, [{ t:'math', skill:'g1.cmp', lvl:1, key:'k' }, { t:'zz' }], {}); }; const on = s => document.getAnimations().filter(a => a.playState === 'running' && a.effect.getTiming().iterations === Infinity && a.effect.target.closest(s));
      for(const k of [...ENG, 'compare']){ KIND[k](); if(on('#stage').some(a => a.effect.target.querySelector('button') && a.effect.getKeyframes().some(f => f.opacity !== undefined && f.opacity < .9))) out.push(k + ', the first time: its answers fade out and in for ever'); }
      if(!document.querySelector('#stage .tour-glow')) out.push('the first time the answers do not glow'); KIND.bubbles(); confirmExit(); await new Promise(r => setTimeout(r, 60)); if(on('#stage').length) out.push(`behind the question at the X ${on('#stage').length} things still move`);
      return out; })).slice(0, 12).forEach(fail); await p.context().close(); }
  await browser.close();
  errs.forEach(e => console.log('X ' + e)); console.log(errs.length ? `scenes: ${errs.length} problems` : 'scenes ok'); process.exit(errs.length ? 1 : 0);
})();
