/* A lesson from its start to its end: leaving in the middle, coming back, the browser's Back.
   (a) a late answer of a lesson that was left (the praise is still being said, a timer) never counts in the next lesson
   (b) leaving asks first, says the truth (how many stars are kept), Robi stops talking, and both buttons have a picture. The stars so far are the
       child's at once, with the results of the words asked so far and only of those
   (c) the same stage goes on from the same question: after a reload, and some days later. Its end gives the rest of the stars: together exactly what
       the lesson gives a child who never left, words and maths skills too. After a week it starts again, and no star is lost or given twice
   (d) the page closed in the middle of a lesson: the stars are given when the child comes back, once, and the stage goes on
   (e) every stage of the game can be kept as plain data and comes back the same, and it moves to another device with the transfer code
   (f) a kept lesson from a damaged or hand-made save never breaks the game and brings no markup; the stage just starts from its beginning
   (g) a gold challenge goes on only as a gold challenge; Robi's tower always starts again
   (h) the browser's Back (an iPad's edge swipe) is the game's own Back: it asks in a lesson, goes home from a map, and leaves only from the
       players' screen; from an iPad's home screen no history is added
   (i) a new child's form chooses neither boy or girl nor a grade in advance: the green button waits and says what is missing; editing keeps what is there
   Usage: node lesson-flow.js   ("lesson flow ok" at the end) */
const path = require('path');
const { chromium } = require('playwright'), { touch } = require('./lib/device.js');
const GAME = 'file://' + (process.env.ROBI_DIR || path.join(__dirname, '..', 'robi')) + '/index.html';
const errs = [], fail = m => errs.push(m);
const eq = (what, got, want) => { if(JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`); };
const TIPS = { tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true, v143:true, cele:true, chooser:true, flip:true };

(async () => {
  const browser = await chromium.launch();
  const open = async (init) => {
    const ctx = await browser.newContext(touch({ width:393, height:851 }, { reducedMotion:'reduce' }));
    await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => []; ss.speak = u => setTimeout(() => u.onend && u.onend(), 10); ss.cancel = () => {}; } });
    if(init) await ctx.addInitScript(init);
    const p = await ctx.newPage(); p.on('pageerror', e => fail('pageerror: ' + e.message));
    await p.goto(GAME); await p.waitForTimeout(150);
    await p.evaluate(tips => { localStorage.clear(); const q = newProfile({ name:'דן', gender:'m', grade:2, stars:100, total:100, fav:'ball', tips:{ ...tips, ...coachMarks() } });
      q.visits = 3; STORE = { profiles:[q], cur:q.id }; save(); }, TIPS);
    await back(p); return { ctx, p };
  };
  // a new visit: the page is loaded again and the child is chosen
  const back = async p => { await p.reload(); await p.waitForTimeout(150); await p.click('.pbtn'); await p.waitForSelector('.hub'); await kit(p); };
  /* answers without playing: each exercise waits for ans(ok); a maths one counts in the lesson's skills as the real one does (EX.math) */
  const kit = p => p.evaluate(() => { window.real = Object.assign({}, EX); window.said = [];
    window.fake = () => Object.keys(EX).forEach(t => EX[t] = (st, it, done) => { st.innerHTML = `<p>${esc(it.t)}</p>`; window.ans = ok => {
      if(it.t === 'math'){ L.mstat = L.mstat || {}; const m = L.mstat[it.skill] || (L.mstat[it.skill] = { n:0, ok:0 }); m.n++; if(ok) m.ok++; } done(ok); }; });
    window.play = (oks, n) => { for(let k = 0; k < n && !document.querySelector('.celebrate'); k++) ans(oks(L.items[L.i], k)); };
    window.node = id => PATH.concat(mathPath(2)).find(n => n.id === id);
    window.go = id => { const n = node(id); n.skill || n.kind === 'mchal' ? runMath(n) : runEnglish(n); };
    window.names = () => L.items.map(it => [it.t, it.key || it.skill || (it.w && it.w.en) || (it.words || []).map(w => w.en).join('+'), it.retry||0].join(':'));
    window.leave = () => { document.getElementById('x').click(); const o = document.querySelector('.exitov'), t = o.querySelector('p').textContent; document.getElementById('leave').click(); return t; };
    window.end = () => { const c = document.querySelector('.celebrate'), r = { stars:S.stars, total:S.total, text:c.querySelector('.stars').textContent, kept:(c.querySelector('.kept')||{}).textContent||'' };
      document.querySelectorAll('.overlay').forEach(x => x.remove()); return r; }; });
  const later = (p, days) => p.evaluate(d => { const t0 = Date.now; Date.now = () => t0() + d*864e5; }, days);
  let ctx, p;
  try {
    // ---------- (a) ----------
    ({ ctx, p } = await open());
    const a = await p.evaluate(async () => { const o = {}, wait = ms => new Promise(r => setTimeout(r, ms));
      runEnglish(PATH[0]); L.items = [{ t:'listen', w:UNITS[0].words[0], n:3 }, { t:'listen', w:UNITS[0].words[1], n:3 }]; L.i = 0; nextItem(); await wait(60);
      [...document.querySelectorAll('.choice')].find(b => b._o === UNITS[0].words[0]).click();      // right: the praise starts, and the question ends after it
      L.hooks.back(); runMath(mathPath(2)[0]); const M = L, i0 = L.i; await wait(4500);
      o.next = [L === M, L.i - i0, L.stars, L.scored, L.missed.length];
      L = null; runMath(mathPath(2)[0]); L.items = [{ t:'math', skill:'g2.mul', lvl:1, key:'g2.mul', lo:1 }]; L.i = 0; let old = null; const f = EX.math; EX.math = (st, it, done) => { old = done; f(st, it, done); }; nextItem();
      L.hooks.back(); runEnglish(PATH[0]); old(true); old(false); o.late = [L.i, L.stars, L.scored, L.missed.length]; return o; });
    eq('(a) after a lesson was left while its praise was said, the next one', a.next, [true, 0, 0, 0, 0]);
    eq('(a) an old answer in the next lesson', a.late, [0, 0, 0, 0]);
    await ctx.close();

    // ---------- (b) ----------
    ({ ctx, p } = await open());
    const b = await p.evaluate(async () => { const o = {}, wait = ms => new Promise(r => setTimeout(r, ms)), id = PATH[0].id;
      fake(); go(id); o.items = names(); o.all = L.items.length;
      play((it, k) => k !== 3, 6); o.i = L.i; o.stars = L.stars; o.asked = L.items.slice(0, L.i).filter(it => !it.noStar).flatMap(it => it.words ? it.words.map(w => w.en) : it.w ? [it.w.en] : []);
      let stopped = 0; const vs = voiceStop; voiceStop = () => { stopped++; vs(); };
      document.getElementById('x').click(); o.stopped = stopped; const d = document.querySelector('.exitov'); o.text = d.querySelector('p').textContent; o.icons = ['#stay', '#leave'].map(q => !!d.querySelector(q + ' svg'));
      // a question that comes while the child reads (the praise had just ended) says nothing; "stay" asks it
      const s0 = speak; speak = t => { said.push(t); return Promise.resolve(); }; cue('apple'); await wait(600); o.behind = said.slice(); document.getElementById('stay').click(); o.again = said.slice(); speak = s0;
      o.gone = !document.querySelector('.exitov'); document.getElementById('x').click(); document.getElementById('leave').click();
      o.got = [S.stars, S.total]; o.map = !!document.querySelector('.map'); o.L = L; o.toast = document.querySelector('.toast.try').textContent; o.words = Object.keys(S.words).sort(); o.bub = document.querySelector('.startbub').textContent;
      o.saved = JSON.parse(localStorage.getItem('robi-app-v2')).profiles[0]; o.saved = [o.saved.stars, o.saved.pause.length, o.saved.pause[0].i]; return o; });
    if(b.stars !== 4 || !/^4 כוכבים שאספת נשמרים\. בפעם הבאה ממשיכים מאותה השאלה\.$/.test(b.text)) fail('(b) the question before leaving: ' + JSON.stringify([b.stars, b.text]));
    if(!b.stopped) fail('(b) Robi goes on talking behind the question');
    eq('(b) a picture on both buttons', b.icons, [true, true]);
    eq('(b) said behind the question, and after "stay"', [b.behind, b.again, b.gone], [[], ['apple'], true]);
    eq('(b) the stars after leaving', b.got, [104, 104]); eq('(b) the map', [b.map, b.L], [true, null]);
    if(!/4 כוכבים נשמרו/.test(b.toast)) fail('(b) the note on the map: ' + b.toast);
    if(!/ממשיכים/.test(b.bub)) fail('(b) the start bubble: ' + b.bub);
    eq('(b) the words with a result', b.words, [...new Set(b.asked)].sort()); eq('(b) saved', b.saved, [104, 1, b.i]);

    // ---------- (c) ----------
    await back(p); await later(p, 2);
    const c = await p.evaluate(() => { const o = {}, id = PATH[0].id, w0 = JSON.stringify(S.words); fake(); go(id);
      o.i = L.i; o.items = names(); o.paid = L.paid; o.toast = (document.querySelector('.toast.try')||{}).textContent||''; o.bar = document.getElementById('fill').style.width;
      play(() => true, 60); o.full = [L.firstOk, L.scored]; Object.assign(o, end()); o.pause = 'pause' in S; o.words = S.words; o.w0 = JSON.parse(w0);
      go(id); o.fresh = [L.i, L.paid||0]; return o; });
    eq('(c) the place and the questions two days later', [c.i, c.items.slice(0, b.items.length).join()], [b.i, b.items.join()]);
    if(!/ממשיכים/.test(c.toast) || c.bar === '0%') fail('(c) what the child sees: ' + JSON.stringify([c.toast, c.bar]));
    // what the same lesson gives with no leaving: the same answers, a new child
    const { ctx:cx2, p:p2 } = await open();
    const whole = await p2.evaluate(() => { fake(); go(PATH[0].id); play((it, k) => k !== 3, 60); return Object.assign({ full:[L.firstOk, L.scored] }, end(), { words:Object.keys(S.words).sort() }); });
    await cx2.close();
    eq('(c) the stars of a lesson that was left and finished, against one played in one go', [c.stars, c.total], [whole.stars, whole.total]);
    if(!/^\+/.test(c.text) || !/4 כוכבים/.test(c.kept) || whole.kept) fail('(c) the end of the lesson: ' + JSON.stringify([c.text, c.kept, whole.kept]));
    eq('(c) the words of the whole lesson', Object.keys(c.words).sort(), whole.words);
    eq('(c) nothing is kept after the end, and the next time starts from the first question', [c.pause, c.fresh], [false, [0, 0]]);
    // maths: the skills get the whole lesson's result once, at its end; and a week later a lesson starts again
    const m = await p.evaluate(() => { const o = {}, n = mathPath(2).find(x => x.kind === 'mlearn' && x.track === 'num'); mathPath(2).filter(x => x.track === 'warm').forEach(x => S.math.done[x.id] = true);
      runMath(n); const s0 = S.stars; play(() => true, 5); o.stars = L.stars; leave(); o.mid = S.math.skills[n.skill] || null; o.kept = S.stars - s0;
      runMath(n); o.i = L.i; o.ms = L.mstat && { ...L.mstat[n.skill] }; play(() => true, 60); o.end = S.math.skills[n.skill]; end(); o.sum = S.stars - s0;
      const s1 = S.stars; runMath(n); play(() => true, 4); leave(); const s2 = S.stars, t0 = Date.now; Date.now = () => t0() + 8*864e5; runMath(n); o.week = [L.i, L.stars, L.paid||0]; play(() => true, 3); leave(); o.weekStars = [s2 - s1, S.stars - s2]; Date.now = t0; return o; });
    eq('(c) maths: the skill waits for the end', [m.mid, m.i, m.ms && m.ms.n], [null, 5, 4]);
    if(!m.end || m.end.n < 6 || m.end.s !== 1) fail('(c) maths: the skill after the lesson: ' + JSON.stringify(m.end));
    if(m.kept !== m.stars) fail('(c) maths: the stars kept: ' + JSON.stringify([m.kept, m.stars]));
    eq('(c) more than a week later: from the first question, with new stars only', [m.week, m.weekStars[0] > 0, m.weekStars[1] > 0], [[0, 0, 0], true, true]);
    await ctx.close();

    // ---------- (d) ----------
    ({ ctx, p } = await open());
    const d1 = await p.evaluate(() => { fake(); go(PATH[0].id); play(() => true, 5); const o = { stars:L.stars, i:L.i };
      Object.defineProperty(document, 'hidden', { value:true, configurable:true }); document.dispatchEvent(new Event('visibilitychange', { bubbles:true })); o.S = S.stars; return o; });
    eq('(d) the page in the background: no stars yet', d1.S, 100);
    await back(p);
    const d2 = await p.evaluate(() => { const o = { stars:S.stars, toast:(document.querySelector('.toast')||{}).textContent||'' }; splash(); enterProfile(STORE.profiles[0]); o.again = S.stars; fake(); go(PATH[0].id); o.i = L.i; play(() => true, 60); o.end = end(); return o; });
    eq('(d) the stars of a lesson closed with the page', [d2.stars, d2.again, d2.i], [100 + d1.stars, 100 + d1.stars, d1.i]);
    if(!new RegExp(d1.stars + ' כוכבים').test(d2.toast)) fail('(d) the note: ' + d2.toast);
    const { ctx:cx3, p:p3 } = await open(); const w2 = await p3.evaluate(() => { fake(); go(PATH[0].id); play(() => true, 60); return end(); }); await cx3.close();
    eq('(d) the stars altogether', d2.end.stars, w2.stars);

    // ---------- (e) ----------
    const e = await p.evaluate(async () => { const bad = []; let n = 0, max = 0;
      ALLWORDS.slice(0, 60).forEach(w => { S.words[w.en] = { s:2, due:Date.now() - 1, up:'' }; }); PATH.forEach(x => S.done[x.id] = true); S.settings.mic = true;
      const nodes = PATH.concat(PATH2, PATH3, [{ id:'review', kind:'review' }]).map(x => [buildItems, x]);
      for(let g = 1; g <= 6; g++) mathPath(g).concat({ id:'mix-' + g, kind:'mmix', grade:g, skills:mathPath(g).filter(x => x.skill).map(x => x.skill).slice(0, 5) }).forEach(x => nodes.push([buildMath, x]));
      // the same question: its own words and pictures the very objects of the game, everything else equal
      const same = (a, b) => a === b || (!!a && !!b && typeof a === 'object' && typeof b === 'object' && WORDMAP.get(a.en) !== a && S3MAP.get(a.id) !== a && Object.keys(a).filter(k => a[k] !== undefined).length === Object.keys(b).length && Object.keys(b).every(k => same(a[k], b[k])));
      for(const [build, nd] of nodes) for(let t = 0; t < 2; t++){ const items = build(nd); n++;
        try{ const pk = items.map(packItem), js = JSON.stringify(pk), back = JSON.parse(js).map(unpackItem); max = Math.max(max, js.length); if(!plainData(pk, 0)) bad.push(nd.id + ': not plain');
          items.forEach((it, i) => { if(!same(it, back[i])) bad.push(`${nd.id}: ${it.t} comes back as ${JSON.stringify(pk[i]).slice(0, 90)}`);
            if(it.opts && it.ans && it.opts.includes(it.ans) && !back[i].opts.includes(back[i].ans)) bad.push(nd.id + ': the right answer is not one of its options any more'); }); }
        catch(x){ bad.push(`${nd.id}: ${x.message}`); } }
      // the transfer code
      fake(); L = null; go(PATH[0].id); play(() => true, 5); leave(); const sorted = a => JSON.stringify(a.map(x => Object.entries(x).sort((a, b) => a[0] < b[0] ? -1 : 1))), was = sorted(S.pause), o = await readProgressCode(await progressCode()); STORE.profiles = []; const q = mergeProgress(o)[0]; enterProfile(q); go(PATH[0].id);
      return { bad:[...new Set(bad)].slice(0, 8), n, max, code:sorted(q.pause) === was, i:L.i }; });
    if(e.bad.length || e.n < 300) fail('(e) questions kept as plain data: ' + JSON.stringify([e.n, e.bad]));
    if(e.max > 6000) fail('(e) a kept lesson takes ' + e.max + ' letters');
    eq('(e) the transfer code', [e.code, e.i], [true, 5]);

    // ---------- (f) ----------
    const f = await p.evaluate(() => { const bad = [], X = '<img src=x onerror=alert(1)>', id = PATH[0].id, ok = () => ({ id, gold:false, at:Date.now(), i:2, stars:2, paid:2, scored:2, ok:2, round:0, row:0, res:{}, app:{}, ms:{}, miss:[], early:[],
        items:[{ t:'listen', w:{ w:'dog' }, n:3 }, { t:'listen', w:{ w:'dog' }, n:3 }, { t:'listen', w:{ w:'dog' }, n:3 }] });
      const it = (v, k) => { const x = ok(); x.items[k == null ? 2 : k] = v; return x; }, wraps = { valueOf:1, toString:1 };
      const cases = { text:'x', none:null, num:5, object:{ a:1 }, list:[1, null, 'x', {}, []], markup:[it({ t:'order', w:{ w:'dog' }, text:X })], t:[it({ t:X })], proto:[it({ t:'toString' })], word:[it({ t:'listen', w:{ w:'nosuch' } })], sent:[it({ t:'listen', w:{ s:'where-99' } })],
        pic:[it({ t:'read', w:{ w:'dog' }, opts:[{ p:X }, { p:'where-0~' + X }] })], ref:[it({ t:'read', w:{ r:7 } })], skill:[it({ t:'math', skill:'g9.x', lvl:1 })], skill2:[it({ t:'math', skill:'constructor', lvl:1 })], story:[it({ t:'read', q:'st.99.0' })], story2:[it({ t:'read', q:wraps })],
        noItems:[Object.assign(ok(), { items:X })], place:[Object.assign(ok(), { i:99 })], res:[Object.assign(ok(), { res:{ [X]:true, dog:X }, ms:{ [X]:{ n:X } }, app:wraps, miss:[X, 77], early:[X], stars:wraps, items:null })], empty:[it({ t:'memory' })], noword:[it({ t:'listen' })], deep:[it({ t:'listen', w:{ o:{ a:{ o:{ a:{ o:{ a:{ o:{ a:1 } } } } } } } } })],
        many:Array.from({ length:40 }, (_, k) => Object.assign(ok(), { id:'x-' + k })), long:[Object.assign(ok(), { items:Array.from({ length:400 }, () => ({ t:'listen', w:{ w:'dog' } })) })] };
      Object.assign(EX, real);
      for(const [name, v] of Object.entries(cases)){ try{
          const q = fixProfile(JSON.parse(JSON.stringify({ name:'דן', gender:'m', grade:2, stars:50, fav:'ball', tips:S.tips, pause:v }))); if(q.pause.length > 4) bad.push(name + ': ' + q.pause.length + ' kept');
          if(/[<>]/.test(JSON.stringify(q.pause))) bad.push(name + ': markup passes');
          L = null; STORE.profiles = [q]; S = q; owedStars(); runEnglish(PATH[0]); if(!L || L.i !== 0 || L.items.length < 6 || !document.querySelector('#stage').children.length) bad.push(name + ': the stage does not start from its beginning ' + JSON.stringify(L && [L.i, L.items.length]));
          if(document.querySelector('#app img')) bad.push(name + ': markup on the screen'); }catch(x){ bad.push(name + ': ' + x.message); } }
      const good = fixProfile(JSON.parse(JSON.stringify({ name:'דן', grade:2, tips:S.tips, fav:'ball', pause:[ok()] }))); L = null; STORE.profiles = [good]; S = good; runEnglish(PATH[0]); if(L.i !== 2) bad.push('a good one does not go on: ' + L.i); return bad; });
    f.forEach(x => fail('(f) ' + x));

    // ---------- (g) ----------
    const g = await p.evaluate(() => { const o = {}; fake(); L = null; const n = PATH[1]; S.pause = undefined; delete S.pause; S.done[n.id] = true;
      GOLD_NEXT = true; runEnglish(n); play(() => true, 4); leave(); runEnglish(n); o.plain = [L.i, L.gold]; L = null; GOLD_NEXT = true; runEnglish(n); o.gold = [L.i, L.gold];
      L = null; hub(); delete S.pause; S.eng = { lv:2, sk:0, pl:0, by:'new' }; S.grade = 4; runPlace(); const st = S.stars; L.stars = 3; L.scored = 3; document.getElementById('x').click(); const d = document.querySelector('.exitov'); o.tower = [d.querySelector('h2').textContent, d.querySelector('p').textContent]; document.getElementById('leave').click(); o.after = [S.stars - st, 'pause' in S]; return o; });
    eq('(g) a gold challenge left in the middle: the regular lesson, the challenge', [g.plain, g.gold], [[0, false], [4, true]]);
    eq('(g) the tower', [g.tower, g.after], [['לצאת מהמגדל?', 'אפשר לחזור ולטפס מההתחלה מתי שרוצים.'], [0, false]]);
    await ctx.close();

    // ---------- (h) ----------
    ({ ctx, p } = await open());
    const at = () => p.evaluate(() => [location.protocol, !!document.querySelector('.exitov'), !!L, !!document.querySelector('.hub'), !!document.querySelector('.map'), !!document.querySelector('.splash')].map(x => x === 'file:' ? 1 : x ? 1 : 0).join(''));
    const goBack = async () => { await p.evaluate(() => history.back()).catch(() => {}); await p.waitForTimeout(250); };
    await p.click('#go-en'); await p.waitForSelector('.map'); await p.evaluate(() => { runEnglish(PATH[0]); }); await p.click('#app', { position:{ x:5, y:840 } });
    await goBack(); eq('(h) Back in a lesson asks (page, question, lesson, home, map, players)', await at(), '111000');
    await goBack(); eq('(h) Back again: the lesson goes on', await at(), '101000');
    await goBack(); await p.click('#leave'); await p.waitForSelector('.map'); await goBack(); eq('(h) Back from the map: home', await at(), '100100');
    await goBack(); eq('(h) Back from home: the players', await at(), '100001');
    await goBack(); if(!p.url().startsWith('about:')) fail('(h) Back from the players\' screen stays on ' + p.url());
    await ctx.close();
    ({ ctx, p } = await open(() => { Object.defineProperty(navigator, 'standalone', { value:true }); }));
    const n0 = await p.evaluate(() => history.length); await p.click('#go-en'); await p.waitForSelector('.map'); const n1 = await p.evaluate(() => [history.length, history.state]);
    eq('(h) opened from an iPad\'s home screen: the history stays as it was', n1, [n0, null]);
    await ctx.close();

    // ---------- (i) ----------
    ({ ctx, p } = await open());
    const i = await p.evaluate(() => { const o = {}, q = s => document.querySelector(s), miss = () => [q('#pmiss').hidden ? '' : q('#pmiss').textContent, ['#pg', '#pgr'].filter(s => q(s).classList.contains('miss')).join()], send = () => q('#pf [type=submit]').click(); splash(); const n = STORE.profiles.length;
      profileForm(); o.on = [...document.querySelectorAll('#pg .on, #pgr .on')].length; o.wait = q('#pf [type=submit]').classList.contains('wait'); o.rows = new Set([...document.querySelectorAll('#pgr button')].map(b => Math.round(b.getBoundingClientRect().top))).size;
      send(); o.a = miss(); q('#pg [data-v="f"]').click(); send(); o.b = miss(); q('#pgr [data-v="4"]').click(); o.c = [miss()[0], q('#pf [type=submit]').classList.contains('wait'), STORE.profiles.length - n]; send(); o.d = [S.gender, S.grade, STORE.profiles.length - n, S.name]; o.hub = !!q('.hub');
      document.querySelectorAll('.tour,.tour-tip,.overlay').forEach(x => x.remove()); profileForm(S); o.edit = [...document.querySelectorAll('#pg .on, #pgr .on')].map(b => b.dataset.v); return o; });
    eq('(i) chosen in advance, the button waits, grades in one row', [i.on, i.wait, i.rows], [0, true, 1]);
    eq('(i) what is missing', [i.a, i.b, i.c], [['עוד רגע: בוחרים בן או בת, ואיזו כיתה', '#pg,#pgr'], ['עוד רגע: בוחרים כיתה', '#pgr'], ['', false, 0]]);
    eq('(i) the new child', [i.d, i.hub, i.edit], [['f', 4, 1, 'שחקנית'], true, ['f', '4']]);
    await ctx.close();
  } catch(e){ fail('stopped: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')); }
  await browser.close();
  console.log(errs.length ? errs.map(e => 'FAIL ' + e).join('\n') : 'lesson flow ok');
  process.exit(errs.length ? 1 : 0);
})();
