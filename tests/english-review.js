/* Coming back to what was learnt, and the yellow card that leads to it.
   1. English "תרגול עם רובי": the button is there once a word is known. With fewer than 3 words due it strengthens the weakest known words
      (up to 6 in all), and a word practised early and answered right keeps its schedule; a wrong answer brings it back soon. A lesson takes up
      to 10, the most overdue for their interval first; level 3's sentences come back too (half the lesson at most while words wait), heard,
      then a missing word, then built, as they grow stronger; a miss is counted (m)
   2. inside a lesson: due words come back in between the lesson's own, not at its end; a maths lesson's two old questions are the most overdue
   3. the yellow card (nextStep): a review once 5 words or 3 maths topics are due, never two in a row and one lesson in three at most (two
      weeks played by the card, at 1-3 lessons a day); it does not change the subject; Robi's tower first; a finished level goes on to a gold
      stage, the level below from its first unknown word (never hello or the letters in grade 3 and up), the other subject, next year's
      maths; in the full game there is always a card, in the free part it never leads to a stage of the full game, and after its last stage
      a review that is needed is offered once a day
   4. the stars: a review that was needed pays like a new stage, and more than an easy stage again; the third replay of a stage on one day
      pays only its right answers. The line of a review says what got stronger only when most of it was right
   5. the parents' report opens with what is hard now, by name (at most five: maths topics under 80%, then the words and sentences missed most),
      a button that says each English one, and one thing to do tonight, which is not repeated below
   6. the saved fields: S.sent, S.flow and the misses are checked, travel in the transfer code, and a broken one never drops a player
   Usage: node english-review.js   ("english review ok" at the end) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const GAME = 'file://' + path.join(__dirname, '..', 'robi', 'index.html');
const OUT = path.join(__dirname, 'out', 'english-review'); fs.mkdirSync(OUT, { recursive:true });
const errs = [], fail = m => errs.push(m);

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport:{ width:360, height:740 }, deviceScaleFactor:1, isMobile:true, hasTouch:true });
  await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
    const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => []; ss.speak = u => setTimeout(() => u.onend && u.onend(), 10); ss.cancel = () => {}; } });
  const p = await ctx.newPage();
  p.on('pageerror', e => fail('pageerror: ' + e.message));
  p.on('console', m => { if(m.type()==='error' && !/Fetch API cannot load file:.*\/voice\//.test(m.text()) && !/\/voice\/he\.js$/.test(m.location().url)) fail('console: ' + m.text()); });
  const check = async (what, f) => { try{ await f(); }catch(e){ fail(`${what}: stopped: ${e.message.split('\n')[0]}`); } };
  await p.goto(GAME); await p.evaluate(() => { localStorage.clear(); STORE = { profiles:[], cur:null }; save(); }); await p.reload(); await p.waitForTimeout(300);
  await p.evaluate(() => { const q = newProfile({ name:'מיה', gender:'f', grade:2, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
    STORE.profiles.push(q); save(); enterProfile(q); });
  await p.waitForSelector('.hub');
  /* words[i] = [s, due in days from now (negative: due)] for the first words of the course; then the English map, and the button's lines */
  const setup = words => p.evaluate(words => { const now = Date.now(); S.words = {};
    words.forEach(([s, d], i) => { S.words[ALLWORDS[i].en] = { s, due:now + d * 864e5, up:'2026-01-01' }; }); save(); L = null; englishMap();
    const b = document.querySelector('#map .practice'); return b && { title:b.querySelector('b').textContent, sub:b.querySelector('span:not(.pic)').textContent }; }, words);
  // the review lesson: the words its items use
  const lesson = () => p.evaluate(() => { document.querySelector('#map .practice').click();
    const w = new Set(); L.items.forEach(it => { if(it.w) w.add(it.w.en); (it.words || []).forEach(x => w.add(x.en)); });
    return { words:[...w], early:L.node.early || [] }; });
  const en = i => p.evaluate(i => ALLWORDS[i].en, i);
  const same = (a, b) => [...a].sort().join() === [...b].sort().join();

  await check('no known word', async () => {
    const b = await setup([]); if(b) fail('the practice button with no known word: ' + JSON.stringify(b));
  });

  await check('2 known words, none due', async () => {
    const b = await setup([[2, 2], [3, 5]]);
    if(!b || b.title !== 'תרגול עם רובי' || b.sub !== 'מחזקים מילים שכבר למדת') return fail('2 known words: the button ' + JSON.stringify(b));
    await p.screenshot({ path:path.join(OUT, 'two-known.png') });
    const was = await p.evaluate(() => JSON.parse(JSON.stringify(S.words)));
    const l = await lesson(), w0 = await en(0), w1 = await en(1);
    if(!same(l.words, [w0, w1]) || !same(l.early, [w0, w1])) fail('2 known words: the lesson used ' + JSON.stringify(l));
    // the first word right, the second wrong: the lesson ends
    const after = await p.evaluate(([a, b]) => { L.res = { [a]:true, [b]:false }; L.i = L.items.length; L.missed = []; nextItem();
      return { a:S.words[a], b:S.words[b] }; }, [w0, w1]);
    if(after.a.s !== was[w0].s || after.a.due !== was[w0].due) fail('an early word answered right changed its schedule: ' + JSON.stringify([was[w0], after.a]));
    if(after.b.s !== 1 || !(after.b.due < was[w1].due)) fail('an early word answered wrong did not come back soon: ' + JSON.stringify([was[w1], after.b]));
    await p.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.remove()); L = null; });
  });

  await check('one word due', async () => {
    const b = await setup([[1, -1], [3, 5]]); if(!b || b.sub !== 'מילה אחת מחכה לחזרה') fail('1 word due: the button ' + JSON.stringify(b));
    const l = await lesson(); if(!same(l.words, [await en(0), await en(1)]) || !same(l.early, [await en(1)])) fail('1 word due: the lesson used ' + JSON.stringify(l));
    await p.evaluate(() => { L = null; });
  });

  await check('4 due of 10 known', async () => {
    const b = await setup([[1, -1], [2, 3], [1, -2], [3, 4], [2, -1], [4, 9], [1, 1], [2, -3], [5, 20], [1, 2]]);
    if(!b || b.sub !== '4 מילים מחכות לחזרה') fail('4 words due: the button ' + JSON.stringify(b));
    const l = await lesson(), due = await Promise.all([0, 2, 4, 7].map(en));
    if(!same(l.words, due) || l.early.length) fail('4 words due: the lesson used ' + JSON.stringify(l) + ' (want ' + due + ')');
    await p.evaluate(() => { L = null; });
  });

  await check('8 due', async () => {
    const b = await setup([[3, -1], [1, -1], [2, -1], [1, -2], [4, -5], [2, -4], [1, -1], [2, -2]]);
    if(!b || b.sub !== '8 מילים מחכות לחזרה') return fail('8 words due: the button ' + JSON.stringify(b));
    await p.screenshot({ path:path.join(OUT, 'eight-due.png') });
    const l = await lesson(), want = await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map(en));
    if(!same(l.words, want) || l.early.length) fail('8 words due: the lesson used ' + JSON.stringify(l) + ' (want all 8)');
    await p.evaluate(() => { L = null; });
  });

  await check('13 due', async () => {
    // [s, days overdue]: late for the word's own interval (1, 3, 7, 14, 30 days). The three left out are the least late: 1/14, 1/7, 1/3
    await setup([[4, -1], [3, -1], [2, -1], [1, -1], [1, -2], [2, -3], [2, -4], [3, -8], [3, -9], [4, -20], [1, -3], [5, -40], [2, -5]]);
    const l = await lesson(), want = await Promise.all([3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(en));
    if(!same(l.words, want)) fail('13 words due: the lesson used ' + l.words + ' (want the 10 most overdue for their interval: ' + want + ')');
    const n = await p.evaluate(() => L.items.length); if(n < 11 || n > 13) fail('a review of 10 words has ' + n + ' items');
    await setup([[1, -1], [1, -1], [1, -2], [1, -1], [1, -1]]); await lesson(); const n5 = await p.evaluate(() => L.items.length); if(n5 < 10) fail('a review of 5 words has only ' + n5 + ' items (as long as a lesson: words come twice)');
    await p.evaluate(() => { L = null; });
  });

  await check('sentences of level 3', async () => {
    const r = await p.evaluate(() => { const keep = S, o = {}, now = Date.now(), D = 864e5; S = newProfile({ name:'נועה', gender:'f', grade:5, fav:'ball', tips:keep.tips }); S.eng = { lv:3, sk:0, pl:1, by:'test' };
      try{ const res = (r, early) => { applyLessonResults(r, early); return JSON.parse(JSON.stringify(S.sent || null)); }, sub = () => { englishMap(); const b = document.querySelector('#map .practice'); return b && b.querySelector('span:not(.pic)').textContent; };
        o.none = sub();
        o.first = res({ 's.where-1':true, 's.where-2':false, 'st.0.1':true, 's.nosuch':true, cat:false }); o.word = JSON.parse(JSON.stringify(S.words)); o.sub0 = sub();
        S.sent['where-1'] = { s:1, due:now - D, up:'2026-01-01' }; o.up = res({ 's.where-1':true })['where-1'];
        // the exercise by strength: heard, the missing word, built from its words, and round again; a question of the questions world is asked
        const kind = (id, s) => { S.sent[id] = { s, due:now - D, up:'' }; const it = sentItem(S3MAP.get(id)); return [it.t, it.key, !!it.review].join(); };
        o.kinds = [1, 2, 3, 4, 5].map(s => kind('where-1', s)); o.wh = kind('wh-1', 1);
        // 8 words and 7 sentences due: 5 and 5; one word: up to 9 sentences; the button counts both; the lesson's sentences are keyed, so they are kept
        const mix = (nw, ns) => { S.words = {}; S.sent = {}; UNITS[2].words.slice(0, nw).forEach((w, i) => S.words[w.en] = { s:1, due:now - D*(i + 1), up:'' }); [...S3MAP.keys()].slice(0, ns).forEach((id, i) => S.sent[id] = { s:1 + i%3, due:now - D*(i + 1), up:'' });
          const t = sub(), node = { id:'review', kind:'review' }, its = buildItems(node), ks = its.filter(it => it.w && it.w.kind === 's'); return { t, due:node.due, w:new Set(its.filter(it => it.w && it.w.kind !== 's').map(it => it.w.en)).size, s:new Set(ks.map(it => it.w.id)).size, keyed:ks.every(it => it.key === 's.' + it.w.id), at:its.findIndex(it => it.w && it.w.kind === 's'), n:its.length }; };
        o.m1 = mix(8, 7); o.m2 = mix(1, 12); o.m3 = mix(0, 1); o.m4 = mix(0, 4);
        // a child who finished lessons before sentences were remembered: those sentences count as due
        S.words = {}; delete S.sent; S.done[PATH3[0].id] = true; o.old = [dueSents().map(s => s.id).join(), PATH3[0].idx.map(i => UNITS3[0].words[i].id).join(), 'sent' in S];
        // later lessons bring them back: every kind of level-3 stage has due sentences of other worlds, and never of its own
        [...S3MAP.keys()].slice(0, 24).forEach(id => S.sent = Object.assign(S.sent || {}, { [id]:{ s:1, due:now - D, up:'' } }));
        o.later = ['learn', 'challenge', 'story'].map(k => { const n = PATH3.find(n => n.kind === k && n.unit === 2), rv = buildItems(n).filter(it => it.review && it.w.kind === 's'); return [k, rv.length, rv.some(it => it.w.u === n.u && k !== 'story')]; });
      } finally { S = keep; } return o; });
    if(r.none !== null) fail('a new child of level 3 has the practice button: ' + r.none);
    if(!r.first || Object.keys(r.first).sort().join() !== 'where-1,where-2' || r.first['where-1'].s !== 1 || r.first['where-1'].m || r.first['where-2'].m !== 1) fail('the sentences kept from a lesson: ' + JSON.stringify(r.first));
    if(Object.keys(r.word).join() !== 'cat' || r.word.cat.m !== 1) fail('the words kept from the same lesson: ' + JSON.stringify(r.word));
    if(r.sub0 !== 'מחזקים מילים שכבר למדת') fail('the button right after the lesson: ' + r.sub0);
    if(r.up.s !== 2) fail('a sentence answered right on another day did not grow stronger: ' + JSON.stringify(r.up));
    if(r.kinds.join(' ') !== ['listen', 'gap', 'order', 'listen', 'gap'].map(t => t + ',s.where-1,true').join(' ') || r.wh !== 'chat,s.wh-1,true') fail('how a sentence comes back: ' + r.kinds.join(' ') + ' ' + r.wh);
    if(r.m1.w !== 5 || r.m1.s !== 5 || !r.m1.keyed || r.m1.due !== 10 || r.m1.t !== '15 מילים ומשפטים מחכים לחזרה') fail('8 words and 7 sentences due: ' + JSON.stringify(r.m1));
    if(r.m1.at >= r.m1.n - 3) fail('the sentences all come at the end of the review: ' + JSON.stringify(r.m1));
    if(r.m2.w !== 1 || r.m2.s !== 9 || r.m2.t !== '13 מילים ומשפטים מחכים לחזרה') fail('1 word and 12 sentences due: ' + JSON.stringify(r.m2));
    if(r.m3.t !== 'משפט אחד מחכה לחזרה' || r.m4.t !== '4 משפטים מחכים לחזרה' || r.m4.s !== 4) fail('sentences only: ' + JSON.stringify([r.m3, r.m4]));
    if(r.old[0].split(',').sort().join() !== r.old[1].split(',').sort().join() || r.old[2]) fail('sentences learnt before they were remembered: ' + JSON.stringify(r.old));
    if(r.later.some(x => x[1] !== 2 || x[2])) fail('due sentences inside later lessons: ' + JSON.stringify(r.later));
  });

  await check('due words and topics inside a lesson', async () => {
    const r = await p.evaluate(() => { const keep = S, o = {}, now = Date.now(), D = 864e5; try{
      S = newProfile({ name:'דן', grade:2, fav:'ball' }); UNITS[1].words.forEach((w, i) => S.words[w.en] = { s:1, due:now - D*(i + 1), up:'' });
      const late = UNITS[1].words.slice(-4).map(w => w.en).sort().join(), n = PATH.find(n => n.id === 'animals-0'); o.en = [];
      for(let k = 0; k < 20; k++){ const its = buildItems(n), at = its.map((it, i) => it.review ? i : -1).filter(i => i >= 0); o.en.push(its.filter(it => it.review).map(it => it.w.en).sort().join() === late && at[0] > n.idx.length && at[at.length - 1] - at[0] >= 4 && at.some((x, i) => i && x - at[i-1] > 1)); }
      // maths: the two most overdue topics of the grade, from any of its worlds, each within its own world's levels; none due: this world's, as before
      const P2 = mathPath(2).filter(n => n.kind === 'mlearn'), target = P2[P2.length - 1], old = P2.slice(0, 3).map(n => n.skill); old.forEach((x, i) => S.math.skills[x] = { s:2, due:now - D*(9 - i), up:'', n:9, ok:8 });
      const tail = () => { const its = buildMath(target); return its.filter(it => it.t === 'math' && it.skill !== target.skill); };
      o.ma = tail().map(it => it.skill); o.want = old.slice(0, 2);
      o.lv = tail().every(it => { const u = MUNITS[2].find(u => u.skills.includes(it.skill)); return !u.lv || !u.lv[it.skill] || it.lvl >= u.lv[it.skill][0] && it.lvl <= u.lv[it.skill][1] && it.lo === u.lv[it.skill][0]; });
      old.forEach(x => S.math.skills[x].due = now + D); target.unit.skills.forEach(x => S.math.skills[x] = { s:2, due:now + D, up:'', n:9, ok:8 }); o.none = tail().every(it => target.unit.skills.includes(it.skill)) && tail().length === Math.min(2, target.unit.skills.length - 1);
      } finally { S = keep; } return o; });
    if(r.en.some(x => !x)) fail('due words inside a lesson: not the 4 most overdue, or all in one place at its end');
    if(r.ma.slice().sort().join() !== r.want.slice().sort().join() || !r.lv || !r.none) fail('a maths lesson\'s old topics: ' + JSON.stringify(r));
  });

  // the yellow card, asked of the game itself: child(grade, what to set) gives a clean child; the card as id and kind
  await p.evaluate(() => { window.__kid = (grade, f) => { S = newProfile({ name:'גל', grade, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) }); if(grade >= 3) S.eng = { lv:gradeLevel(grade), sk:0, pl:1, by:'test' }; S.lastSubj = 'en'; if(f) f(S); return S; };
    window.__due = n => ALLWORDS.slice(0, n).forEach((w, i) => S.words[w.en] = { s:1, due:Date.now() - 864e5*(i + 1), up:'' });
    window.__dueMa = (g, n) => [...new Set(MUNITS[g].flatMap(u => u.skills))].slice(0, n).forEach((x, i) => S.math.skills[x] = { s:1, due:Date.now() - 864e5*(i + 1), up:'', n:8, ok:7 });
    window.__sentsOk = () => knownSents().forEach(s => { (S.sent || (S.sent = {}))[s.id] = { s:2, due:Date.now() + 9e8, up:'' }; });      // the sentences learnt so far, not due yet
    window.__all = (...lv) => lv.forEach(k => levelPath(k).forEach(n => { S.done[n.id] = true; goldRec().at[n.id] = Date.now(); }));      // done today: no gold stage yet
    window.__allMa = g => mathPath(g).forEach(n => { S.math.done[n.id] = true; goldRec().at[n.id] = Date.now(); });
    window.__nx = () => { const x = nextStep(); return x ? x.node.kind + ':' + x.node.id + (x.gold ? ' gold' : '') : null; }; });

  await check('the card offers a review', async () => {
    const r = await p.evaluate(() => { const keep = S, o = {}; try{
      __kid(2, () => __due(4)); o.few = __nx(); __due(5); o.five = __nx(); S.flow = { n:0, k:'rev', d:'', r:{} }; o.after = __nx(); S.flow.n = 1; o.one = __nx(); S.flow.n = 2; o.two = __nx();
      S.lastSubj = 'ma'; o.maFirst = __nx(); __dueMa(2, 3); o.mix = __nx(); S.lastSubj = 'en'; o.enFirst = __nx(); S.words = {}; o.mixOther = __nx(); __dueMa(2, 0); S.math.skills = {}; __dueMa(2, 2); o.twoSkills = __nx();
      __kid(4, () => { __due(9); S.eng.pl = 0; }); o.tower = __nx();
      // sentences count with the words
      __kid(5, () => { S.sent = {}; [...S3MAP.keys()].slice(0, 5).forEach(id => S.sent[id] = { s:1, due:1, up:'' }); }); o.sents = __nx();
      // the home screen: the card says what it is, opens the review, and the subject played last stays as it was; leaving it saves nothing
      __kid(2, () => { __due(6); S.lastSubj = 'ma'; }); hub('tour'); const go = document.getElementById('h-go'); o.text = go.textContent; go.click(); o.L = [L.node.kind, L.node.due, S.lastSubj]; const re = L.hooks.restart; re(); o.again = [L.node.kind, S.lastSubj];
      L = null; __kid(2, () => { S.lastSubj = 'en'; __dueMa(2, 4); }); hub('tour'); const g2 = document.getElementById('h-go'); o.text2 = g2.textContent; g2.click(); o.L2 = [L.node.kind, L.node.skills.length, S.lastSubj]; L = null;
      // from the map's own button it is the child's choice of subject, as before
      __kid(2, () => { __due(6); S.lastSubj = 'ma'; }); englishMap(); document.querySelector('#map .practice').click(); o.map = S.lastSubj; L = null;
      } finally { S = keep; L = null; } return o; });
    const want = { few:'learn:hello-0', five:'review:review', after:'learn:hello-0', one:'learn:hello-0', two:'review:review', maFirst:'review:review', mix:'mmix:mix-2', enFirst:'review:review', mixOther:'mmix:mix-2', twoSkills:'learn:hello-0', tower:'mmix', sents:'review:review' };
    Object.entries(want).forEach(([k, v]) => { if(k !== 'tower' && r[k] !== v) fail(`the card, ${k}: ${r[k]} (want ${v})`); });
    if(r.tower !== 'place:place') fail('words due while Robi\'s tower waits: ' + r.tower);
    if(r.text !== 'מרעננים את מה שכבר למדת · אנגליתתרגול עם רובי' || r.L.join() !== 'review,6,ma' || r.again.join() !== 'review,ma') fail('a review from the card: ' + JSON.stringify([r.text, r.L, r.again]));
    if(r.text2 !== 'מרעננים את מה שכבר למדת · חשבוןתרגול מעורב' || r.L2.join() !== 'mmix,4,en') fail('a maths review from the card: ' + JSON.stringify([r.text2, r.L2]));
    if(r.map !== 'en') fail('a review from the map did not keep its subject: ' + r.map);
  });

  await check('the card of a finished level', async () => {
    const r = await p.evaluate(() => { const keep = S, o = {}, n = (k, r) => S.flow = { n:0, k, d:today(), r:r || {} }, old = id => { goldRec().at[id] = 1; }; try{
      // a grade-6 child whose own level is done: a gold stage that is ready; after it the level below, from the first lesson with an unknown word
      __kid(6, () => { __all(3); old('iam-0'); }); n('new'); o.gold = __nx(); n('gold'); o.notTwice = __nx(); n('again'); o.declined = __nx(); n('new', { 'iam-0':1 }); o.goldDone = __nx();
      UNITS2[0].words.slice(0, 5).forEach(w => S.words[w.en] = { s:1, due:Date.now() + 9e8, up:'' }); o.below2 = __nx();
      levelPath(2).forEach(x => S.done[x.id] = true); n('gold'); o.below1 = __nx(); PATH.filter(x => x.unit > 0 && x.kind !== 'abc').forEach(x => S.done[x.id] = true); o.noHello = __nx();
      __allMa(6); o.end = __nx();
      // grade 2: level 1 done goes on to level 2 (its road); maths done goes to English, and with both done to next year's maths
      __kid(2, () => { __all(1); }); n('new'); o.up = __nx(); __kid(2, () => { __allMa(2); S.lastSubj = 'ma'; }); n('new'); o.toEn = __nx(); __all(1, 2, 3); o.year = __nx(); o.yearCard = (x => [x.small, x.name, x.talk])(nextStep()); S.lastSubj = 'en'; o.yearEn = __nx();
      // next year's maths goes on once it is played, and its topics come back too
      S.math.done[mathNext(3).id] = true; S.lastSubj = 'ma'; o.year2 = __nx().startsWith('mlearn:m-g3') ; S.flow = { n:5, k:'new', d:'', r:{} }; ['g3.table', 'g3.div2510', 'g3.col'].forEach(x => S.math.skills[x] = { s:1, due:1, up:'', n:8, ok:7 }); o.yearMix = __nx();
      // everything there is, done: still a card, whatever was played last
      __kid(6, () => { __all(1, 2, 3); __allMa(6); }); ALLWORDS.forEach(w => S.words[w.en] = { s:4, due:Date.now() + 9e8, up:'' }); o.last = [null, { n:0, k:'rev', d:today(), r:{} }, { n:1, k:'again', d:today(), r:{} }, { n:3, k:'again', d:today(), r:{} }].map(f => { if(f) S.flow = f; else delete S.flow; return ['en', 'ma'].map(s => { S.lastSubj = s; hub('tour'); return document.getElementById('h-go') ? __nx() : null; }).join(' '); });
      S.rate = {}; [...PATH, ...PATH2, ...PATH3].forEach(x => S.rate[x.id] = 3); mathPath(6).forEach(x => S.rate[x.id] = 3); S.rate['food-1'] = 1; S.rate['past-0'] = 1; S.flow = { n:0, k:'rev', d:today(), r:{} }; o.weak = __nx(); S.flow.r['past-0'] = 1; o.weak2 = __nx(); o.weakCard = nextStep().small;
      // the gold card opens the gold sheet, and "to the challenge" starts a gold lesson
      __kid(2, () => { __all(1, 2, 3); old('food-0'); }); n('new'); hub('tour'); o.gtext = document.getElementById('h-go').textContent; document.getElementById('h-go').click(); o.sheet = !!document.querySelector('.goldsheet') && !L; document.getElementById('gGo').click(); o.glesson = L && [L.gold, L.node.id].join(); L = null;
      } finally { S = keep; L = null; document.querySelectorAll('.overlay').forEach(x => x.remove()); } return o; });
    const want = { gold:'learn:iam-0 gold', notTwice:'learn:school-0', declined:'learn:school-0', goldDone:'learn:school-0', up:'learn:school-0', toEn:'learn:hello-0', weak:'learn:past-0', weak2:'learn:food-1', weakCard:'משחקים שוב · אנגלית' };
    Object.entries(want).forEach(([k, v]) => { if(r[k] !== v) fail(`a finished level, ${k}: ${r[k]} (want ${v})`); });
    if(r.below2 !== 'learn:school-1') fail('the level below starts at a lesson with an unknown word: ' + r.below2);
    if(!/^learn:colors-0$/.test(r.below1) || !/^mlearn:m-g6/.test(r.noHello) || /hello|abc/.test(Object.values(r).join(' ').replace(r.toEn, ''))) fail('level 1 behind a grade-6 child: ' + JSON.stringify([r.below1, r.noHello]));
    if(!r.end) fail('a grade-6 child with everything done has no card');
    if(!/^mlearn:m-g3/.test(r.year) || r.yearEn !== r.year || !r.year2 || r.yearMix !== 'mmix:mix-3' || r.yearCard[0] !== 'רוצה להציץ לכיתה ג׳? · חשבון' || r.yearCard[2] !== 'נציץ לכיתה ג׳?') fail('next year\'s maths: ' + JSON.stringify([r.year, r.yearEn, r.year2, r.yearMix, r.yearCard]));
    if(r.last.some(x => /null/.test(x)) || !r.last[0].includes('review:review') || r.last[1].includes('review') || r.last[2].includes('review') || !r.last[3].includes('review:review')) fail('everything done: ' + JSON.stringify(r.last));
    if(!r.gtext.startsWith('אתגר זהב · אנגלית') || !r.sheet || r.glesson !== 'true,food-0') fail('the gold card: ' + JSON.stringify([r.gtext, r.sheet, r.glesson]));
  });

  await check('the free part', async () => {
    const r = await p.evaluate(() => { const keep = S, flag = window.ROBI_STORE, out = []; window.ROBI_STORE = true; try{
      // every child who only taps the card: each stage it offers is free, a review or the tower; at its end the other card is there
      for(const g of [1, 2, 3, 4, 5, 6]) for(const last of ['en', 'ma']){ __kid(g, () => { S.lastSubj = last; }); let n = 0, x; const seen = [];
        while((x = nextStep()) && n++ < 200){ const nd = x.node; if(!freeStage(nd) || x.gold) out.push(`grade ${g}: ${nd.id} is not free`); if(seen.includes(nd.id) && nd.kind !== 'review' && nd.kind !== 'mmix') { out.push(`grade ${g}: ${nd.id} twice`); break; } seen.push(nd.id);
          if(x.subj) S.lastSubj = x.subj; if(nd.kind === 'review'){ Object.values(S.words).forEach(w => w.due = Date.now() + 9e8); __sentsOk(); } else if(nd.kind === 'mmix') Object.values(S.math.skills).forEach(w => w.due = Date.now() + 9e8); else nd.grade ? (S.math.done[nd.id] = true, S.math.skills[nd.skill || 'x'] = { s:1, due:1, up:'', n:1, ok:1 }) : (S.done[nd.id] = true, (nd.idx || []).forEach(i => { const w = unitOf(nd).words[i]; if(w.kind !== 's') S.words[w.en] = { s:1, due:1, up:'' }; })); S.flow = { n:nd.kind === 'review' || nd.kind === 'mmix' ? 0 : ((S.flow || {}).n || 0) + 1, k:'new', d:'', r:{} }; }
        hub('tour'); const left = PATH.concat(PATH2, PATH3).filter(q => freeStage(q) && !S.done[q.id]).map(q => q.id);
        if(x || !document.getElementById('h-free') || document.getElementById('h-go')) out.push(`grade ${g}: the end of the free part has no crowns card (${n})`);
        // from here on the card is there whenever a review is needed, one a day, and with nothing to review the crowns card is back
        { const card = (d, f) => { S.words = {}; __sentsOk(); S.math.skills = {}; f(); S.flow = { n:0, k:'rev', d, r:{} }; const y = nextStep(); hub('tour'); return (y ? y.node.kind : '-') + (document.getElementById('h-go') ? ' go' : '') + (document.getElementById('h-free') ? ' free' : ''); };
          const got = [card('2026-01-01', () => __due(9)), card(today(), () => __due(9)), card('2026-01-01', () => __due(4)), card('2026-01-01', () => __dueMa(g, 3)), card('2026-01-01', () => {})].join();
          if(got !== 'review go,- free,- free,mmix go,- free') out.push(`grade ${g}: the card after the free part: ${got}`); }
        if(left.some(id => g < 3 || !/^(hello|abc)-/.test(id))) out.push(`grade ${g}: free stages never offered: ${left}`);
        if(!seen.includes('review') || !seen.some(id => /^mix-/.test(id))) out.push(`grade ${g}: no review on the way: ${seen}`); }
      } finally { S = keep; if(flag === undefined) delete window.ROBI_STORE; else window.ROBI_STORE = flag; } return out; });
    if(r.length) fail('the free part: ' + r.slice(0, 6).join(' | '));
  });

  await check('two weeks by the card', async () => {
    const r = await p.evaluate(() => { const keep = S, RD = Date, cel = celebrate, sv = save, sp = speak, out = []; let T = new RD(2026, 0, 4, 17).getTime(), seed = 7; const rnd = Math.random; Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      window.Date = class extends RD { constructor(...a){ if(a.length) super(...a); else super(T); } static now(){ return T; } }; celebrate = () => false; save = () => true; speak = async () => {}; const D0 = T;
      const play = (grade, lv, last, N) => { __kid(grade, () => { S.eng = { lv, sk:0, pl:1, by:'test' }; S.lastSubj = last; }); const kinds = []; let none = 0;
        for(let d = 0; d < 14; d++) for(let k = 0; k < N; k++){ T = D0 + d*864e5 + k*6e5; const x = nextStep(); if(!x){ none++; continue; } if(!x.node.card) S.lastSubj = x.subj; const items = x.subj === 'ma' ? buildMath(x.node) : buildItems(x.node), res = {}, ms = {}; let q = 0, ok1 = 0;
          items.forEach(it => { const ok = Math.random() < .88, key = it.key || it.w && it.w.en; if(key) res[key] = res[key] !== false && ok; (it.words || []).forEach(w => { if(res[w.en] === undefined) res[w.en] = true; }); if(!it.noStar){ q++; if(ok) ok1++; } if(it.t === 'math'){ const m = ms[it.skill] || (ms[it.skill] = { n:0, ok:0 }); m.n++; if(ok) m.ok++; } });
          L = { node:x.node, items, i:items.length, stars:ok1, scored:q, firstOk:ok1, res, mstat:ms, missed:[], start:T }; x.subj === 'ma' ? mathFinish(L) : englishFinish(L); L = null; kinds.push(x.node.card ? 'r' : '.'); }
        T = D0 + 14*864e5; const s = kinds.join(''), sk = Object.values(S.math.skills).filter(r => r.s > 0);
        return { grade, lv, last, N, s, none, known:known().length, due:dueWords().length, late:dueWords().filter(w => S.words[w.en].due < T - 7*864e5).length, sk:sk.length, skDue:sk.filter(r => r.due <= T).length }; };
      try{ for(const N of [1, 2, 3]) for(const [g, lv, last] of [[2, 1, 'en'], [4, 2, 'en'], [5, 3, 'en'], [3, 1, 'ma']]) out.push(play(g, lv, last, N)); }
      finally { window.Date = RD; Math.random = rnd; celebrate = cel; save = sv; speak = sp; S = keep; L = null; } return out; });
    r.forEach(x => { const id = `grade ${x.grade} level ${x.lv} ${x.last}, ${x.N} a day`, rev = (x.s.match(/r/g) || []).length;
      if(x.none) fail(`${id}: ${x.none} times no card`); if(/r\.?r/.test(x.s)) fail(`${id}: reviews too close: ${x.s}`); if(rev*3 > x.s.length + 2) fail(`${id}: more than one lesson in three is a review: ${x.s}`); if(!rev) fail(`${id}: no review in two weeks`);
      if(x.late > 1) fail(`${id}: ${x.late} words more than a week late (${x.due} due of ${x.known})`); if(x.last === 'en' && x.known > 20 && x.due > x.known/2) fail(`${id}: ${x.due} of ${x.known} words are due`); if(x.last === 'ma' && x.skDue > x.sk/2 + 1) fail(`${id}: ${x.skDue} of ${x.sk} maths topics are due`); });
  });

  await check('the stars', async () => {
    const r = await p.evaluate(() => { const keep = S, cel = celebrate, o = {}; let opts = null; try{ __kid(2);
      const fin = (node, right, q, res) => { celebrate = x => { opts = x; return false; }; const st = S.stars; L = { node, items:[], i:0, stars:right, scored:q, firstOk:right, res:res || {}, mstat:{}, missed:[], start:Date.now(), gold:false }; node.grade ? mathFinish(L) : englishFinish(L); const l = L, got = S.stars - st;
        celebrate = cel; document.querySelectorAll('.overlay').forEach(x => x.remove()); L = l; celebrate({ stars:got, title:'x', back:() => {} }); const t = document.querySelector('.celebrate').textContent; document.querySelectorAll('.overlay').forEach(x => x.remove()); L = null; return { got, t, k:S.flow.k, n:S.flow.n }; };
      const ms = mathPath(2)[0], rev = d => ({ id:'review', kind:'review', due:d }), mix = n => ({ id:'mix-2', kind:'mmix', grade:2, skills:MUNITS[2].flatMap(u => u.skills).slice(0, n), due:n });
      o.fresh = fin(PATH[0], 12, 12); o.again = [1, 2, 3, 4].map(() => fin(PATH[0], 12, 12)); o.other = fin(PATH[1], 12, 12); o.real = [1, 2, 3].map(() => fin(rev(6), 12, 12)); o.early = [1, 2, 3].map(() => fin(rev(2), 12, 12));
      o.hard = fin(rev(6), 3, 12, { cat:false }); o.sents = fin(rev(6), 9, 12, { 's.where-1':true, 's.where-2':false }); o.both = fin(rev(6), 9, 12, { 's.where-1':true, cat:true }); o.mixHard = fin(mix(3), 0, 8);
      S.done[PATH[2].id] = true; o.chal = [1, 2, 3].map(() => fin(PATH[2], 12, 12).got); o.maFresh = fin(ms, 8, 8); o.mix = [1, 2, 3].map(() => fin(mix(3), 8, 8)); o.mix2 = fin(mix(2), 8, 8); o.maAgain = [1, 2, 3].map(() => fin(ms, 8, 8).got);
      S.flow.d = '2020-01-01'; o.nextDay = fin(PATH[0], 12, 12).got; } finally { celebrate = cel; S = keep; L = null; } return o; });
    const g = x => x.map(y => y.got).join();
    if(r.fresh.got !== 25 || r.fresh.k !== 'new' || r.fresh.n !== 1) fail('a new stage: ' + JSON.stringify(r.fresh));
    if(g(r.again) !== '20,20,12,12' || r.again[2].t.includes('בונוס') || !r.again[2].t.includes('כבר תרגלנו את זה היום') || r.again[1].t.includes('כבר תרגלנו')) fail('one stage again and again: ' + JSON.stringify(r.again));
    if(g(r.real) !== '25,25,25' || !r.real[0].t.includes('המילים התחזקו! בונוס +5') || r.real[0].k !== 'rev' || r.real[0].n !== 0) fail('a review that was needed: ' + JSON.stringify(r.real));
    // what got stronger is said only when most of it was right, and by its own name; after a hard one the review itself is praised (and pays the same bonus)
    const line = x => (x.t.match(/🔁 (.*?!)/) || [])[1], lines = [r.hard, r.sents, r.both, r.mixHard].map(line).join('|'); if(lines !== 'עשית חזרה חשובה!|המשפטים התחזקו!|המילים התחזקו!|עשית חזרה חשובה!') fail('the line of a review: ' + lines);
    if(r.hard.got !== 12 || !r.hard.t.includes('עשית חזרה חשובה! בונוס +5')) fail('a hard review: ' + JSON.stringify(r.hard));
    if(!(r.real[0].got > r.again[0].got)) fail('a review pays less than an easy stage again');
    if(g(r.early) !== '20,20,12' || r.early[0].t.includes('התחזקו')) fail('a review with little due: ' + JSON.stringify(r.early));
    if(r.chal.join() !== '28,28,12') fail('a finished challenge again: ' + r.chal);
    if(g(r.mix) !== `${r.maFresh.got},${r.maFresh.got},${r.maFresh.got}` || !r.mix[0].t.includes('הנושאים התחזקו! בונוס +5') || r.mix2.got !== 16 || r.maAgain.join() !== '16,16,8') fail('maths: ' + JSON.stringify([r.maFresh.got, r.mix, r.mix2.got, r.maAgain]));
    if(r.nextDay !== 20) fail('the next day a stage pays again: ' + r.nextDay);
  });

  await check("the top of the parents' report", async () => {
    const r = await p.evaluate(() => { const keep = [S, STORE, PSEC, speak], o = {}, now = Date.now(), D = 864e5, said = []; speak = (t, l) => { said.push(l + ':' + t); return Promise.resolve(); };
      const show = (gender, f) => { const q = newProfile({ name:'נועה', gender, grade:5, fav:'ball', tips:Object.assign({}, S.tips) }); q.eng = { lv:3, sk:0, pl:1, by:'test' }; q.days[today()] = { lessons:2, en:1, ma:1, ms:6e5, q:20, ok:15 }; f(q); S = q; STORE = { profiles:[q], cur:q.id }; PSEC = 'prog'; parents(q.id);
        const c = document.querySelector('#pdash .pd-now'), heads = [...document.querySelectorAll('#pdash h3, #pdash h4')].map(x => x.textContent); if(!c) return null;
        return { first:!!(c.compareDocumentPosition(document.querySelector('#pdash .pd-tile')) & 4), hard:[...c.querySelectorAll('.pd-hard li')].map(li => [...li.querySelectorAll('b, small')].map(x => x.textContent).join('=')), acts:c.querySelectorAll('.pd-act h4').length, act:c.querySelector('.pd-act h4').textContent, twice:heads.filter(t => t === c.querySelector('.pd-act h4').textContent).length, text:c.textContent }; };
      const W = (q, en, s, m, due) => { q.words[en] = Object.assign({ s, due:now + (due || 9)*D, up:'2026-01-01' }, m ? { m } : {}); };
      try{
        // three words missed (the most missed first), one learnt well in spite of its misses, one never missed; a sentence missed
        o.words = show('f', q => { W(q, 'cat', 1, 2); W(q, 'dog', 2, 5); W(q, 'sun', 1, 1); W(q, 'red', 4, 9); W(q, 'blue', 1, 0); q.sent = { 'iam-0':{ s:1, due:now + D, up:'2026-01-01', m:3 } }; });
        document.querySelectorAll('.pd-now .pd-say').forEach(b => b.click()); o.said = said.slice();
        // two weak topics (of three) and then words, five in all; a boy
        o.both = show('m', q => { MUNITS[5].flatMap(u => u.skills).slice(0, 3).forEach((x, i) => q.math.skills[x] = { s:1, due:now + D, up:'', n:20, ok:8 + i }); ['cat', 'dog', 'sun', 'red', 'blue', 'fish'].forEach((w, i) => W(q, w, 1, 6 - i)); });
        // a save from before misses were counted: the words seen once whose review is due; nothing hard: still one thing to do
        o.old = show('f', q => { W(q, 'cat', 1, 0, -3); W(q, 'dog', 1, 0, -5); W(q, 'sun', 3, 0, -9); W(q, 'red', 1, 0, 5); });
        o.none = show('f', q => { W(q, 'cat', 4, 0); });
      } finally { [S, STORE, PSEC, speak] = keep; document.querySelectorAll('.overlay').forEach(x => x.remove()); hub('tour'); } return o; });
    if(!r.words || r.words.hard.map(x => x.split('=')[0]).join('|') !== 'dog|I am happy.|cat|sun' || r.words.hard[1] !== 'I am happy.=אני שמחה.' || !/^dog=כלב/.test(r.words.hard[0])) fail('the hard words: ' + JSON.stringify(r.words));
    if(r.said.length !== 4 || r.said[0] !== 'en:dog' || r.said[2] !== 'en:cat') fail('the listen buttons: ' + r.said);
    if(r.both.hard.length !== 5 || r.both.hard.filter(x => /% הצלחה$/.test(x)).length !== 2 || r.both.hard.slice(2).map(x => x.split('=')[0]).join() !== 'cat,dog,sun') fail('topics and words together: ' + JSON.stringify(r.both));
    if(r.old.hard.map(x => x.split('=')[0]).join() !== 'dog,cat') fail('a save with no misses counted: ' + JSON.stringify(r.old));
    if(!r.none || r.none.hard.length || /מה קשה/.test(r.none.text)) fail('nothing hard: ' + JSON.stringify(r.none));
    Object.entries({ words:r.words, both:r.both, old:r.old, none:r.none }).forEach(([k, x]) => { if(x && (!x.first || x.acts !== 1 || !x.act || x.twice !== 1 || !x.text.startsWith('הערב, 5 דקות'))) fail(`the top card, ${k}: ${JSON.stringify(x)}`); });
  });

  await check('the saved fields', async () => {
    const r = await p.evaluate(async () => { const o = {}, bad = JSON.parse('{"toString":1,"valueOf":2}');
      const q = newProfile({ name:'טל', grade:5 }); q.words.cat = { s:1, due:5, up:'2026-01-01', m:3 }; q.words.dog = { s:2, due:5, up:'' }; q.sent = { 'where-1':{ s:2, due:7, up:'2026-01-02', m:1 } }; q.flow = { n:2, k:'new', d:'2026-01-02', r:{ 'hello-0':2 } };
      const want = JSON.stringify([q.words, q.sent, q.flow]), f = fixProfile(JSON.parse(JSON.stringify(q))); o.good = JSON.stringify([f.words, f.sent, f.flow]) === want;
      const old = newProfile({ name:'טל', grade:5 }), fo = fixProfile(JSON.parse(JSON.stringify(old))); o.old = ['sent' in fo, 'flow' in fo];
      const was = STORE, cur = S; STORE = { profiles:[q], cur:q.id }; try{ const back = (await readProgressCode(await progressCode())).profiles[0], g = fixProfile(back); o.code = JSON.stringify([g.words, g.sent, g.flow]) === want; } finally { STORE = was; S = cur; }
      const F = x => { const p2 = newProfile({ name:'טל' }); Object.assign(p2, x); return fixProfile(p2); };
      o.bad = [F({ sent:[] }), F({ sent:'x', flow:[] }), F({ flow:7 })].every(x => !('sent' in x) && !('flow' in x) || Object.keys(x.sent || {}).length === 0);
      const b = F({ words:{ cat:{ s:bad, due:bad, up:bad, m:bad } }, sent:{ 'where-1':{ s:9, due:-4, up:'x', m:-2 }, '<b>':{ s:1 }, can:7, ok:{ s:'2', due:'9', up:'', m:5000 } }, flow:{ n:bad, k:'<b>', d:bad, r:{ a:bad, '<i>':3, ok:2.7, z:-1 }, x:1 } });
      o.clean = JSON.stringify([b.words, b.sent, b.flow]); return o; });
    if(!r.good || !r.code || r.old.some(Boolean)) fail('saved and moved: ' + JSON.stringify(r));
    if(!r.bad || r.clean !== '[{"cat":{"s":0,"due":0,"up":""}},{"where-1":{"s":6,"due":0,"up":""},"ok":{"s":2,"due":9,"up":"","m":999}},{"n":0,"k":"","d":"","r":{"ok":2}}]') fail('broken fields: ' + r.bad + ' ' + r.clean);
  });

  await browser.close();
  console.log(errs.length ? errs.join('\n') : 'english review ok');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
