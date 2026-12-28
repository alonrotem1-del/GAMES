/* A maths lesson from the inside, with no waiting for luck: every exercise is given its problem, and the answers are typed as a child types them.
   1. the number pad: after a wrong answer the next digit replaces the old one (8, wrong, then 7 is 7 and not 87), ⌫ still takes one digit
      off, a right half of a fraction or of a two-box answer stays, and an answer that is only not in the asked form is written again too;
   2. a computer's keyboard: digits, the point, Backspace, Tab, Enter; not under a dialog, not after the exercise;
   3. a lesson that adapts, played to its end on real stages: two right in a row go one level up and a miss one down, inside the stage's range;
      the next lesson starts where this one ended (skills[id].lv), an old save by its strength; six right at the top end the lesson two
      exercises early, for the same stars, and the celebration says so; under 60% right on a new stage bring one round of help (an example,
      four easier exercises, no correction round), the stage is done after it, once; a done stage, a gold replay, a challenge and mixed
      practice are as they were; the rocket never goes back; the parents' day record counts every first try; the levels go on in a lesson
      that was put away and brought back as plain data; a lesson left after every question and gone on with gives what it gives in one go;
   4. the exercise after an example starts half solved: every line but the last, as many as fit above the keypad, never the answer, gone when
      the whole solution comes; none in a gold replay and none in the next exercise;
   5. grades 1-2, Hebrew instructions on: answers in words are read after the question, in the order on the screen, each card lit alike as it is
      read; a tap, a pick and a hint stop it; a tap on the question reads all of it again; with one answer that cannot be said, none is read.
      The half-solved box is read before them when it has words, and at a tap; in grade 1 a box of words that cannot be said is not shown;
   6. the worked example of a column exercise is like the child's own: nothing carried at level 1, the sign of the exercise that was missed, and the
      first carry and the first borrow come after an example of them, which says "a level up" and praises (never "let's look again, it helps"). Its green button is in view on every screen, however long the example is.
   Usage: node math-lesson.js   (prints "math lesson ok") */
const path = require('path');
const { chromium } = require('playwright');
const GAME = 'file://' + path.join(__dirname, '..', 'robi', 'index.html');
const errs = [], fail = m => { if(errs.length < 40) console.log('✗', m); errs.push(m); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport:{ width:360, height:740 }, deviceScaleFactor:1, isMobile:true, hasTouch:true });
  await ctx.addInitScript(() => { window.__spoken = []; window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
    const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => [{ name:'Carmit', lang:'he-IL' }]; ss.cancel = () => {};
      ss.speak = u => { window.__spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 15); }; } });
  const p = await ctx.newPage();
  p.on('pageerror', e => fail('pageerror: ' + e.message));
  p.on('console', m => { if(m.type()==='error' && !/Fetch API cannot load file:/.test(m.text()) && !/\/voice\/he\.js$/.test(m.location().url)) fail('console: ' + m.text()); });
  await p.goto(GAME); await p.waitForTimeout(300);
  await p.evaluate(() => { localStorage.clear(); const q = newProfile({ name:'נועה', gender:'f', grade:3, tips:{ tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true, mtabs:true, v143:true } }); q.settings.heAudio = false; Object.assign(q.tips, coachMarks()); STORE = { profiles:[q], cur:q.id }; save(true); });
  await p.reload(); await p.waitForTimeout(300); await p.locator('.pbtn').first().click(); await p.waitForSelector('.hub');
  const wait = ms => p.waitForTimeout(ms || 60);
  const check = async (what, f) => { try{ await f(); }catch(e){ fail(`${what}: stopped: ${e.message.split('\n')[0]}`); } };

  /* ---------- 1-2. the number pad ---------- */
  // one exercise with a problem of its own, answered through the real keypad
  const one = prob => p.evaluate(prob => { document.querySelectorAll('.overlay').forEach(o => o.remove()); window.__fin = null; SK['t.one'] = { id:'t.one', name:'בדיקה', icon:'🔢', gen:() => prob };
    runLesson({ id:'t', kind:'mlearn', grade:3, skill:'t.one' }, [{ t:'math', skill:'t.one', lvl:1, key:'t.one', retry:2 }], { finish:l => { window.__fin = { ok:l.firstOk, missed:l.res ? l.res.length : 0 }; }, back:() => {}, restart:() => {} }); }, prob);
  const NUM = (ans, o) => Object.assign({ type:'num', q:'כמה זה?', expr:'5 + 2', ans, sol:['5 + 2 = 7'], hint:'סופרים.' }, o);
  const FIELDS = { type:'fields', q:'כמה זה?', expr:'23 : 4', fields:[{ label:'מנה', ans:5 }, { label:'שארית', ans:3 }], sol:['x'], hint:'x' };
  const FRAC = (an, ad, mode, whole) => ({ type:'frac', q:'כמה זה?', expr:'x', an, ad, mode, whole, sol:['x'], hint:'x' });
  const key = async s => { for(const k of s) await p.evaluate(k => [...document.querySelectorAll('.numpad .key')].find(b => b.textContent === k).click(), k); };
  const tapBox = i => p.evaluate(i => document.querySelectorAll('.fbox')[i].click(), i);
  const go = async () => { await p.evaluate(() => document.querySelector('.btn.check').click()); await wait(); };
  const look = () => p.evaluate(() => ({ v:[...document.querySelectorAll('.fbox .v')].map(b => b.textContent.trim()), stale:[...document.querySelectorAll('.fbox')].map(b => b.classList.contains('stale')),
    on:[...document.querySelectorAll('.fbox')].findIndex(b => b.classList.contains('on')), right:!!document.querySelector('.fbox.right'), hint:!document.querySelector('.stage .mhint').hidden, sol:!!document.querySelector('.stage .mhint.sol') }));
  const is = (what, got, want) => { if(JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, should be ${JSON.stringify(want)}`); };

  await check('one number', async () => {
    await one(NUM(7)); await key('8'); await go(); let s = await look();
    if(!s.hint || s.sol) fail('8 for 7: no hint'); is('the wrong 8 stays, pale', [s.v, s.stale], [['8'], [true]]);
    await key('7'); s = await look(); is('7 after a wrong 8', [s.v, s.stale], [['7'], [false]]);
    await go(); s = await look(); if(!s.right || s.sol) fail('7 after a wrong 8 is not taken as right');
    await one(NUM(126)); await key('125'); await go(); await key('⌫'); is('⌫ after a wrong 125', (await look()).v, ['12']); await key('6'); is('then 6', (await look()).v, ['126']); await go(); if(!(await look()).right) fail('125 made 126 is not taken as right');
    await one(NUM(42)); await key('24'); await go(); await key('42'); is('two digits after a wrong answer', (await look()).v, ['42']);
    await one(NUM(3.5, { dec:true })); await key('3'); await go(); await key('.5'); is('a point after a wrong 3', (await look()).v, ['3.5']); await go(); if(!(await look()).right) fail('3 made 3.5 is not taken as right');
    await one(NUM(0.7, { dec:true })); await key('1.7'); await go(); await key('.7'); is('a point after a wrong 1.7', (await look()).v, ['0.7']);
    // the second miss is still a second miss: the worked solution
    await one(NUM(7)); await key('8'); await go(); await key('9'); await go(); if(!(await look()).sol) fail('a second wrong answer did not bring the solution');
  });
  await check('two boxes', async () => {
    await one(FIELDS); await key('5'); await tapBox(1); await key('2'); await go(); let s = await look();
    is('right quotient, wrong remainder: the frame', s.on, 1); await key('3'); s = await look(); is('the remainder is replaced, the quotient stays', s.v, ['5', '3']); await go(); if(!(await look()).right) fail('5 and 3 is not taken as right');
    await one(FIELDS); await key('6'); await tapBox(1); await key('3'); await go(); s = await look(); is('wrong quotient, right remainder: the frame', s.on, 0); await key('5'); is('the quotient is replaced', (await look()).v, ['5', '3']); await go(); if(!(await look()).right) fail('5 and 3 (2) is not taken as right');
  });
  await check('a fraction', async () => {
    await one(FRAC(3, 5, 'any', false)); await key('3'); await tapBox(1); await key('4'); await go(); await key('5'); is('a wrong denominator is replaced, the numerator stays', (await look()).v, ['3', '5']); await go(); if(!(await look()).right) fail('3/5 is not taken as right');
    await one(FRAC(3, 5, 'any', false)); await key('2'); await tapBox(1); await key('5'); await go(); await tapBox(0); await key('3'); is('a wrong numerator is replaced, the denominator stays', (await look()).v, ['3', '5']);
    // "right, but": the number is written again; a box that is missing gets the frame and the other one stays as it is
    await one(FRAC(1, 2, 'simplest', false)); await key('2'); await tapBox(1); await key('4'); await go(); let s = await look(); if(s.hint) fail('2/4 for 1/2 counted as a miss');
    await tapBox(0); await key('1'); await tapBox(1); await key('2'); is('2/4 written again as 1/2', (await look()).v, ['1', '2']); await go(); if(!(await look()).right) fail('1/2 is not taken as right');
    await one(FRAC(12, 5, 'any', false)); await key('1'); await go(); s = await look(); is('no denominator: the frame goes to it', s.on, 1); is('and nothing is to be rewritten', s.stale, [false, false]); await key('5'); await tapBox(0); await key('2'); is('the numerator goes on from 1', (await look()).v, ['12', '5']);
  });
  await check('a keyboard', async () => {
    const kb = async (...ks) => { for(const k of ks) await p.keyboard.press(k); await wait(); };
    await one(NUM(7)); await kb('8', 'Enter'); let s = await look(); if(!s.hint) fail('keyboard: 8 and Enter did not check'); await kb('9', 'Backspace', '7'); is('keyboard: 9, Backspace, 7', (await look()).v, ['7']); await kb('Enter'); if(!(await look()).right) fail('keyboard: 7 and Enter is not right');
    await one(NUM(2.5, { dec:true })); await kb('2', '.', '5'); is('keyboard: a point', (await look()).v, ['2.5']);
    await one(NUM(25)); await kb('2', '.', 'a', '5'); is('keyboard: no point in whole numbers, no letters', (await look()).v, ['25']);
    await one(FIELDS); await kb('5', 'Tab', '3'); is('keyboard: Tab goes to the next box', (await look()).v, ['5', '3']); await kb('Enter'); if(!(await look()).right) fail('keyboard: two boxes');
    await one(NUM(7)); await p.evaluate(() => { const o = h('div', 'overlay', '<p>שאלה</p>'); app.appendChild(o); }); await kb('7'); is('keyboard: nothing is typed under a dialog', (await look()).v, ['?']);
    await p.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.remove()); L = null; hub(); }); await wait(); if(await p.evaluate(() => padKeys)) fail('keyboard: the listener stayed after the lesson');
  });

  /* ---------- 3-4. a lesson that adapts ---------- */
  // plays a stage to the celebration through the real keypad. The problems of every skill are "level + 1 = ?", so the level is seen on the screen.
  // `right` (a function's text) says how each question goes: (level, k: which question it is, it) => right at the first try?
  const play = (id, right, o) => p.evaluate(async ([id, right, o]) => {
    document.querySelectorAll('.overlay').forEach(x => x.remove()); L = null; o = o || {}; const f = eval(right), tick = () => new Promise(r => setTimeout(r, 0)), $ = q => document.querySelector(q), log = [], bar = [];
    if(!window.__gens){ window.__gens = {}; for(const k of Object.keys(SK)){ window.__gens[k] = SK[k].gen; SK[k].gen = l => ({ type:'num', q:'כמה זה?', expr:`${l} + 1 = ?`, ans:l + 1, sol:[`${l*10} + 10 = ${l*10 + 10}`, `${l} + 1 = ${l + 1}`], hint:'סופרים.' }); } }
    successHe = async () => {}; const type = async v => { [...document.querySelectorAll('.numpad .key')].find(b => b.textContent === String(v)).click(); $('.btn.check').click(); await tick(); await tick(); };
    if(o.grade) S.grade = o.grade; if(o.skills) S.math.skills = o.skills; if(o.done) S.math.done = Object.fromEntries(o.done.map(x => [x, true])); S.days = {}; S.stars = 0; S.math.stickers = {}; delete S.pause; delete S.flow;
    const node = o.node || mathPath(o.g || S.grade).find(n => n.id === id); GOLD_NEXT = !!o.gold; runMath(node); GOLD_NEXT = false;
    let k = 0; for(let n = 0; n < 80 && !$('.celebrate'); n++){ const it = L.items[L.i]; bar.push(+$('#fill').style.width.replace('%', ''));
      if(it.t === 'mexample'){ log.push({ ex:$('.excard .mexpr').textContent.trim(), help:!!$('.helpnote'), note:($('.helpnote') || {}).textContent || '' }); $('.stage .btn-go').click(); await tick(); continue; }
      const lvl = +$('.stage .mexpr').textContent.trim()[0], ok = !!f(lvl, k, it), beg = $('.begun'); if(!it.retry) k++;
      log.push({ s:it.skill, l:lvl, ok, retry:it.retry || 0, help:!!it.help, begun:beg ? [...beg.querySelectorAll('.sl')].map(x => x.textContent).join('|') : '' });
      if(ok) await type(lvl + 1); else { await type(9); const kept = !!$('.begun'); await type(9); if(beg && (!kept || $('.begun'))) log[log.length-1].begunBad = true; $('.sol-go').click(); await tick(); }
      if(o.pack && L){ L.items = JSON.parse(JSON.stringify(L.items)); L.missed = JSON.parse(JSON.stringify(L.missed)); if(L.i < L.items.length) nextItem(); }      // put away and brought back
      if(o.away && L && !$('.celebrate')){ $('#x').click(); $('#leave').click(); S = STORE.profiles[0] = loadProfile(JSON.parse(JSON.stringify(S))); runMath(node); } }      // left through the door after every question
    const r = S.math.skills[node.skill] || {}, day = S.days[today()] || {};
    return { log, bar, lv:r.lv, s:r.s, soon:r.due - Date.now() < 13*36e5, n:r.n, done:!!S.math.done[id], stars:L.stars, got:S.stars, left:!!S.pause, first:[L.firstOk, L.scored], m:day.m, cele:!!$('.celebrate'), short:/עבדת כל כך יפה שקיצרנו את השיעור!/.test(($('.celebrate')||{}).textContent || '') };
  }, [id, right, o]);
  const own = (r, s) => r.log.filter(x => x.l && !x.retry && !x.help && (!s || x.s === s)).map(x => x.l).join(''), exs = r => r.log.filter(x => x.ex).length, helped = r => r.log.filter(x => x.l && x.help), again = r => r.log.filter(x => x.retry).length;
  const YES = '() => true', NO = '() => false', rec = (s, o) => Object.assign({ s, n:9, ok:8, due:1, up:'' }, o), ST = 'm-g3.round', SKL = 'g3.round';
  const base = r => { if(!r.cele) fail('the lesson did not reach its celebration'); if(!r.done) fail('the stage is not marked done'); if(r.bar.some((x, i) => i && x < r.bar[i-1])) fail('the rocket goes back: ' + r.bar.join(' ')); };

  await check('a strong child', async () => {
    const part = { 'g3.place':rec(2), 'g3.col':rec(2) };
    let r = await play(ST, YES, { grade:3, skills:part, done:[] }); base(r);
    is('new stage, all right: the levels', own(r, SKL), '112233'); is('... the two exercises of other stages are left out', own(r), '112233'); is('... for the same eight stars, all right', [r.stars, r.first], [8, [6, 6]]);
    is('... the next lesson starts at', r.lv, 3); if(!r.short) fail('the celebration does not say the lesson was shorter');
    r = await play(ST, YES, {}); base(r); is('the next lesson: the levels', own(r, SKL), '333333'); is('... and one of two others; nine stars, as for all nine', [own(r).length, r.stars], [7, 9]); if(exs(r)) fail('an example in the second lesson');
    r = await play(ST, '(l, k) => k !== 1', { skills:{ [SKL]:rec(4) }, done:[ST] }); base(r); is('an old save, a strong skill: from level 2, a miss at the second', [own(r), r.short, r.lv], ['22112233', false, 3]);
    r = await play(ST, YES, { skills:{ [SKL]:rec(1) }, done:[ST] }); is('an old save, a weak skill: from level 1, up to 3', [own(r).slice(0, 6), own(r).length, r.stars], ['112233', 6, 7]);
  });
  await check('up and down', async () => {
    let r = await play(ST, 'l => l < 2', { skills:{}, done:[] }); base(r); is('level 2 is too hard: the levels', own(r), '112112'); is('... no round of help at 4 of 6', helped(r).length, 0); is('... and the two come back at the level they were missed, one easier right after a miss', r.log.filter(x => x.retry === 1).map(x => x.l).join(''), '12');
    is('... the next lesson starts at', r.lv, 1); is('... the day record', r.m, { [SKL]:[6, 4] });
    r = await play(ST, '(l, k) => k !== 5', { skills:{ [SKL]:rec(2, { lv:2 }) }, done:[ST] }); base(r); is('from the saved level 2: 2 2 3 3 3 and a miss', own(r), '2233332'); is('... ends at', r.lv, 2);
    r = await play(ST, '(l, k) => ![2, 3].includes(k)', { skills:{ [SKL]:rec(2, { lv:3 }) }, done:[ST], pack:1 }); is('put away after every exercise: 3 3 3 2 1 1 2', own(r), '3332112');
  });
  await check('a round of help', async () => {
    let r = await play(ST, '(l, k) => k < 2 || k > 5', { skills:{}, done:[] }); base(r); const hp = helped(r);
    is('2 of 6 right: an example, then four exercises at the lowest level', [r.log.filter(x => x.ex && x.help).length, hp.map(x => x.l).join('')], [1, '1111']); is('... with no correction round', again(r), 0); is('... stars for the two and the four', r.stars, 6);
    is('... the day record has every first try', r.m, { [SKL]:[10, 6] }); if(!r.soon) fail('a hard stage is not due again within half a day'); const note = r => (r.log.find(x => x.help && x.ex) || {}).note; is('... misses at the lowest level too: nobody says these are easier', note(r), '🤝 עוד סיבוב קצר ביחד: דוגמה, ואחריה 4 תרגילים');
    { const h = await play(ST, '(l, k) => l < 2', { skills:{ [SKL]:rec(2, { lv:3 }) }, done:[] }); is('a child who missed only the harder ones: easier ones', [helped(h).length, note(h), helped(h).every(x => h.log.filter(y => y.l && !y.help && !y.ok).every(y => y.l > x.l))], [4, '🤝 עוד סיבוב קצר ביחד: דוגמה, ואחריה 4 תרגילים קלים יותר', true]); }
    is('... the next lesson starts at', r.lv, 1);
    r = await play(ST, NO, { skills:{}, done:[] }); base(r); is('nothing right at all: one round of help, and the stage is done', [helped(r).length, r.done, r.m], [4, true, { [SKL]:[10, 0] }]); if(r.log.length > 22) fail(`a lesson of ${r.log.length} steps`);
    r = await play(ST, NO, { skills:{ [SKL]:rec(1) }, done:[ST] }); is('a stage that is done: no round of help, the misses come back', [helped(r).length, again(r) > 6], [0, true]);
    // the lesson ends with exercises of other stages: the help waits for them
    r = await play(ST, '(l, k, it) => it.skill !== "g3.round" || it.help', { skills:{ 'g3.place':rec(2), 'g3.col':rec(2) }, done:[] }); base(r); is('... after the exercises of the other stages', [r.log.findIndex(x => x.ex && x.help) > r.log.map(x => x.s && x.s !== SKL).lastIndexOf(true), helped(r).length], [true, 4]);
  });
  await check('left after every question', async () => {
    // the same answers in one go and with the child leaving and coming back all the time (a new visit each time: the save is read again)
    const old = { 'g3.place':rec(2), 'g3.col':rec(2) };
    for(const [what, id, right, o] of [['a strong child: the lesson ends early', ST, YES, { skills:old, done:[] }], ['ups and downs, an example on the way, a correction round', ST, '(l, k, it) => it.retry || ![2, 3, 5].includes(k)', { skills:{ [SKL]:rec(2, { lv:3 }) }, done:[ST] }],
      ['the round of help', ST, '(l, k) => k < 2 || k > 5', { skills:{}, done:[] }], ['a challenge', 'm-g3a-x', YES, { skills:{}, done:[] }], ['mixed practice', 'mix-3', YES, { node:{ id:'mix-3', kind:'mmix', grade:3, skills:[SKL, 'g3.col', 'g3.place'] }, skills:{ ...old, [SKL]:rec(2) }, done:[] }]]){
      const a = await play(id, right, o), b = await play(id, right, { ...o, away:1 }), sum = r => ({ n:r.log.length, lv:r.lv, s:r.s, stars:r.stars, got:r.got, first:r.first, short:r.short, help:helped(r).length, again:again(r), left:r.left }), order = r => r.log.map(x => x.ex ? 'ex' : x.l + (x.ok ? '' : '-')).join(' ');
      if(!a.cele || !b.cele) fail(what + ': no celebration'); is(what + ': left again and again, against in one go', sum(b), sum(a)); if(id === ST) is(what + ': the exercises', [order(b), b.m], [order(a), a.m]);
      if(b.bar.some((x, i) => i && x < b.bar[i-1])) fail(what + ': the rocket goes back: ' + b.bar.join(' ')); }
  });
  await check('what does not adapt', async () => {
    let r = await play(ST, NO, { skills:{ [SKL]:rec(4, { lv:3 }) }, done:[ST], gold:1 }); is('a gold replay: the fixed ramp, one easier after a miss', [own(r), r.lv], ['21223232', 3]); if(r.log.some(x => x.begun)) fail('a gold replay is half solved');
    r = await play(ST, YES, { skills:{ [SKL]:rec(4, { lv:1 }) }, done:[ST], gold:1 }); is('a gold replay, all right: all of it', [own(r), r.short, r.lv], ['22233333', false, 1]);
    r = await play('m-g3a-x', YES, { skills:{ [SKL]:rec(4, { lv:1 }) }, done:[] }); is('a challenge: ten exercises, levels 2-3', [own(r).length, /1/.test(own(r)), r.short], [10, false, false]);
    r = await play('mix-3', YES, { node:{ id:'mix-3', kind:'mmix', grade:3, skills:[SKL, 'g3.col'] }, skills:{ [SKL]:rec(4, { lv:1 }), 'g3.col':rec(1) }, done:[] }); is('mixed practice: eight exercises, by strength', [...own(r)].sort().join(''), '22223333');
    // a warm-up stays in its range, and does not take a level away; quarter hours wait for a strong skill
    r = await play('m-g5w.g4.fracCmp', YES, { grade:5, g:5, skills:{ 'g4.fracCmp':rec(4, { lv:3 }) }, done:[] }); is('a warm-up: its own two levels', [/3/.test(own(r)), r.lv, r.short], [false, 3, true]);
    r = await play('m-g5w.g4.fracCmp', NO, { skills:{ 'g4.fracCmp':rec(4, { lv:3 }) }, done:[] }); is('... a hard one lowers it', r.lv, 1);
    r = await play('m-g2.time', YES, { grade:2, g:2, skills:{}, done:[] }); is('the clock, a new skill: no quarter hours', own(r), '112222');
  });
  await check('half solved', async () => {
    let r = await play(ST, '(l, k) => k !== 0', { grade:3, g:3, skills:{}, done:[] }); const q = r.log.filter(x => x.l);
    is('the exercise after the example shows its first line', q[0].begun, '10 + 10 = 20'); if(q.slice(1).some(x => x.begun)) fail('a later exercise is half solved too'); if(q[0].begunBad) fail('the start of the solution goes with the first miss, or stays with the whole solution');
    r = await play(ST, NO, { skills:{}, done:[] }); is('one more look at an example: the next one is half solved again', r.log.filter((x, i) => i && r.log[i-1].ex && x.l && x.s === SKL).every(x => x.begun), true);
    // the real problems: on small and large screens all of the shown lines are in view, with the exercise, and none says the answer
    await p.evaluate(() => { for(const k of Object.keys(window.__gens)) SK[k].gen = window.__gens[k]; });
    for(const [w, ht] of [[320, 568], [360, 740], [820, 1086]]){ await p.setViewportSize({ width:w, height:ht }); await wait(150);
      const bad = await p.evaluate(async () => { const out = [], fr = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 30))); let shown = 0;
        for(const [id, l] of [['g5.div2d', 2], ['g5.fracCmp', 3], ['g1.word', 1], ['g5.decAS', 3], ['g3.ops', 3], ['g4.box', 2], ['g2.time', 1], ['g5.fracAS', 2]]) for(let i = 0; i < 3; i++){
          document.querySelectorAll('.overlay').forEach(x => x.remove()); runLesson({ id:'t', kind:'mlearn', grade:5, skill:id }, [{ t:'mexample', skill:id, noStar:true }, { t:'math', skill:id, lvl:l, key:id }], { finish(){}, back(){} }); L.i = 1; nextItem(); await fr();
          const st = document.getElementById('stage'), b = st.querySelector('.begun'); if(!b) continue; shown++; const R = e => e.getBoundingClientRect(), d = st.querySelector('.dock'), x = st.querySelector('.mexpr') || [st.querySelector('.prompt'), ...st.querySelectorAll('.prompt > :not(.srobi)')].find(e => R(e).height > 2);      // (in a scene .prompt itself has no box: its question has)
         
          if(R(b).bottom > (d ? R(d).top : R(st).bottom) + 1 || R(x).top < R(st).top - 1) out.push(`${id} L${l}: ${Math.round(R(b).bottom)} / ${Math.round(d ? R(d).top : R(st).bottom)}, the exercise at ${Math.round(R(x).top)} / ${Math.round(R(st).top)}`); }
        L = null; hub(); return { out, shown }; });
      bad.out.forEach(x => fail(`${w}x${ht}: the start of the solution is not in view: ${x}`)); if(bad.shown < 6) fail(`${w}x${ht}: only ${bad.shown} exercises are half solved`); }
    await p.setViewportSize({ width:360, height:740 });
  });
  await check('answers read aloud', async () => {
    // the speech engine of this check: a line takes 150 ms, a cancel ends it, and each line is kept with the card that is lit while it is said
    await p.evaluate(() => { const ss = window.speechSynthesis; let cur = null; const end = u => { if(u && cur === u){ cur = null; if(u.onend) u.onend(); } }; window.__log = [];
      ss.speak = u => { cur = u; const c = [...document.querySelectorAll('.choice, .target')]; window.__log.push([u.text.replace(/[.?!…]+$/, ''), c.findIndex(b => b.classList.contains('said')), c.filter(b => b.classList.contains('said')).length]); setTimeout(() => end(u), 150); };
      ss.cancel = () => end(cur); S.settings.heAudio = true; Object.assign(S.tips, coachMarks()); });
    const Q = 'איזה יום בא אחרי יום שני?', DAY = { type:'mc', q:Q, opts:['יום רביעי', 'יום שלישי', 'יום ראשון'], ans:1, hint:'סופרים את הימים.', sol:['אחרי יום שני בא יום שלישי.'] };
    const start = async (prob, o, ms) => { await p.evaluate(([prob, o]) => { document.querySelectorAll('.overlay').forEach(x => x.remove()); L = null; hush(); window.__log.length = 0; window.__g1 = window.__g1 || SK['g1.day'].gen; SK['g1.day'].gen = () => prob;
      runLesson({ id:'t', kind:'mlearn', grade:1, skill:'g1.day' }, [Object.assign({ t:'math', skill:'g1.day', lvl:2, key:'g1.day' }, o)], { finish(){}, back(){}, restart(){} }); }, [prob, o || {}]); await wait(ms || 1900); };
    const log = () => p.evaluate(() => window.__log.map(x => x.slice())), said = l => l.map(x => x[0]), clear = () => p.evaluate(() => { window.__log.length = 0; });
    const ALL = [Q.replace('?', ''), ...DAY.opts];
    await start(DAY); let l = await log(); is('the question, then the three answers in their order', said(l), ALL); is('... each card lit alone, as it is read', l.map(x => x.slice(1)), [[-1, 0], [0, 1], [1, 1], [2, 1]]);
    is('... and no card stays lit', await p.$$eval('.said', e => e.length), 0);
    await clear(); await p.tap('.prompt .bubble'); await wait(1500); is('a tap on the question: all of it again', said(await log()), ALL);
    // a wrong pick while the answers are read: they stop, and the hint is heard
    await start(DAY, null, 800); await p.tap('.mchoice >> nth=2'); await wait(900); l = said(await log()); is('a pick stops the reading, and the hint comes', [l[0], l.filter(t => DAY.opts.includes(t)).length < 3, /רמז/.test(l[l.length-1])], [ALL[0], true, true]); is('... no card stays lit', await p.$$eval('.said', e => e.length), 0);
    await start(DAY, null, 400); await p.touchscreen.tap(180, 700); await wait(1200); is('a tap anywhere during the question: the answers are not read', said(await log()), [ALL[0]]);
    await p.evaluate(() => { L.i = 0; L.items = [L.items[0], L.items[0]]; });
    // the penalty-kick form, numbers with words, answers that are numbers, an older grade's skill, instructions off
    await start(DAY, { kick:1 }); is('the kick: read too', said(await log()), ALL); is('... its targets are lit', (await log()).slice(1).map(x => x[1]), [0, 1, 2]);
    await start(Object.assign({}, DAY, { opts:['4', '5', '6'] })); is('answers that are numbers are not read', said(await log()), [ALL[0]]);
    await p.evaluate(() => { S.settings.heAudio = false; }); await start(DAY); is('instructions off: silence', said(await log()), []); await p.evaluate(() => { S.settings.heAudio = true; });
    // no Hebrew voice on the device and one answer with no recording: none is read (the recorded ones would stand out)
    const lit = async prob => { await p.evaluate(() => { heVoice = null; Object.defineProperty(VOICE, 'failed', { get:() => ({}), set(){}, configurable:true });      // (a page from a file cannot load the sound files: as if it had)
      window.__lit = 0; window.__mo = new MutationObserver(m => m.forEach(x => { if(x.target.classList.contains('said')) window.__lit++; })); window.__mo.observe(document.body, { subtree:true, attributes:true, attributeFilter:['class'] }); }); await start(prob, null, 1500); return p.evaluate(() => { window.__mo.disconnect(); return window.__lit; }); };
    is('only recordings, all of them there: read', await lit(DAY), 3); is('... one missing: none is read', await lit(Object.assign({}, DAY, { opts:['יום רביעי', 'יום שלישי', 'יום הצב הסגול'] })), 0);
    await p.evaluate(() => { SK['g1.day'].gen = window.__g1; S.settings.heAudio = false; });
  });
  await check('the half-solved box read aloud', async () => {
    // (the speech engine of the last check) a word problem of grade 1 right after its example: the question, then the lines of the box, each lit as it is read
    const SOL = ['בסוף יש יותר ממה שהיה, אז מחברים.', '5 + 3 = 8'], Q = 'לנועה יש חמש סוכריות. היא קיבלה עוד. כמה עכשיו?', PROB = { type:'num', q:Q, ans:8, hint:'מוסיפים.', sol:SOL };
    const start = async (prob, o) => { await p.evaluate(([prob, o]) => { document.querySelectorAll('.overlay').forEach(x => x.remove()); L = null; hush(); S.grade = o.grade || 1; window.__g2 = window.__g2 || SK[o.id || 'g1.word'].gen; SK[o.id || 'g1.word'].gen = () => prob;
      const c = () => [...document.querySelectorAll('.begun .sl, .choice')], ss = window.speechSynthesis; let cur = null; const end = u => { if(u && cur === u){ cur = null; if(u.onend) u.onend(); } }; ss.speak = u => { cur = u; window.__log.push([u.text.replace(/[.?!…]+$/, ''), c().map(b => +b.classList.contains('said')).join('')]); setTimeout(() => end(u), 150); }; ss.cancel = () => end(cur);
      const id = o.id || 'g1.word'; runLesson({ id:'t', kind:'mlearn', grade:S.grade, skill:id }, [{ t:'mexample', skill:id, noStar:true }, { t:'math', skill:id, lvl:1, key:id }], { finish(){}, back(){}, restart(){} }); document.querySelector('.stage .btn-go').click(); window.__log.length = 0; }, [prob, o || {}]); await wait(o && o.ms || 1500); };
    const log = () => p.evaluate(() => window.__log.map(x => x.slice())), clear = () => p.evaluate(() => { window.__log.length = 0; }), box = () => p.evaluate(() => [...document.querySelectorAll('.begun .sl')].map(x => x.textContent)), noDot = t => t.replace(/[.?!…]+$/, '');
    await p.evaluate(() => { heVoice = { name:'Carmit', lang:'he-IL' }; S.settings.heAudio = true; });
    await start(PROB); is('the question, then the box', await log(), [[noDot(Q), '0'], [noDot(SOL[0]), '1']]); is('... the line with the answer is not in it', await box(), [SOL[0]]);
    await clear(); await p.tap('.begun'); await wait(500); is('a tap on the box reads it again', await log(), [[noDot(SOL[0]), '1']]); is('... and nothing stays lit', await p.$$eval('.said', e => e.length), 0);
    await clear(); await p.tap('.prompt .bubble'); await wait(900); is('a tap on the question: both', (await log()).map(x => x[0]), [noDot(Q), noDot(SOL[0])]);
    // a digit typed while Robi reads stops him; answers in words come after the box; sums alone are read only at a tap
    await start(PROB, { ms:380 }); await p.tap('.numpad .key'); await wait(700); is('a key stops the reading', (await log()).length, 1);
    await start({ type:'mc', q:'מה יותר ארוך?', opts:['החבל', 'השרוך', 'הסרט'], ans:0, hint:'משווים.', sol:['משווים את כל האורכים.', 'החבל יותר ארוך.'] }, { ms:2500 }); is('the box, then the answers', (await log()).map(x => x[1]), ['0000', '1000', '0100', '0010', '0001']);
    await start({ type:'num', q:'כמה זה?', expr:'13 + 4', ans:17, hint:'x', sol:['3 + 4 = 7', '10 + 7 = 17'] }); is('sums: only the question', (await log()).map(x => x[0]), ['כמה זה']); await clear(); await p.tap('.begun'); await wait(500); is('... and at a tap the sum', (await log()).map(x => x[0]), ['שלוש ועוד ארבע שווה שבע']);
    // nothing here can say it: a child of grade 1 does not see a box of words (a sum stays), in grade 2 it is shown; with the instructions off the child reads
    const mute = f => p.evaluate(f => { heVoice = f ? null : { name:'Carmit', lang:'he-IL' }; }, f); const ODD = Object.assign({}, PROB, { sol:['הצב הסגול אוהב לחבר מספרים.', '5 + 3 = 8'] });
    await p.evaluate(() => Object.defineProperty(VOICE, 'failed', { get:() => ({}), set(){}, configurable:true })); await mute(true);
    await start(ODD, { ms:300 }); is('grade 1, a box that cannot be said', await box(), []); await start({ type:'num', q:'כמה זה?', expr:'13 + 4', ans:17, hint:'x', sol:['3 + 4 = 7', '10 + 7 = 17'] }, { ms:300 }); is('... a sum', await box(), ['3 + 4 = 7']);
    await start(ODD, { grade:2, ms:300 }); is('... grade 2', await box(), [ODD.sol[0]]); await p.evaluate(() => { S.settings.heAudio = false; }); await start(ODD, { ms:300 }); is('... instructions off', await box(), [ODD.sol[0]]);
    await mute(false); await p.evaluate(() => { SK['g1.word'].gen = window.__g2; S.grade = 3; });
    // no line gives the answer away: a whole hour, a day or a week, and two of them, are 1 and 2
    const leak = await p.evaluate(() => { const out = [], one = { 'שעה':1, 'יום':1, 'שבוע':1, 'שעתיים':2, 'יומיים':2, 'שבועיים':2 }; let shown = 0; for(const id of ['g2.dur', 'g3.time']) if(SK[id]) for(const l of [1, 2, 3]) for(let i = 0; i < 150; i++){ const q = SK[id].gen(l), b = solStart(q), a = q.type === 'mc' && one[String(q.opts[q.ans])]; if(b.length) shown++; if(a && b.some(x => new RegExp('= ' + a + '$').test(x.replace(/<[^>]+>/g, '').trim()))) out.push(id + ' L' + l + ': ' + b.join(' | ') + ' for ' + q.opts[q.ans]); } return { out:out.slice(0, 3), shown }; });
    if(leak.out.length) fail('the box says the answer: ' + leak.out.join(', ')); if(leak.shown < 100) fail('the box is hardly shown: ' + leak.shown);
  });
  await check('the examples of a column exercise', async () => {
    // a lesson of the real skill, answered through the input's own reports: what each example and each exercise was
    const run = (id, right, skills) => p.evaluate(async ([id, right, skills]) => { document.querySelectorAll('.overlay').forEach(x => x.remove()); L = null; const f = eval(right), log = [], cinp = MATH_INPUT.col; let cb = null; const g = +id[3]; S.grade = g; S.math.skills = skills || {}; S.math.done = {}; delete S.pause; delete S.flow;
      const step = p => colSteps(p.a, p.b, p.op).steps.some(s => s.carry || (s.marks || []).length), sk = mathPath(g).find(n => n.id === id).skill, gen = SK[sk].gen; let last = null; SK[sk].gen = l => last = gen(l); MATH_INPUT.col = (st, p, c) => { cb = c; return { lock(){}, reveal(){} }; };
      try{ runMath(mathPath(g).find(n => n.id === id)); let k = 0; for(let n = 0; n < 60 && !document.querySelector('.celebrate'); n++){ const it = L.items[L.i];
          if(it.t === 'mexample'){ log.push(['ex', last.op, step(last) ? 'carry' : 'plain', it.step ? 'step' : it.help ? 'help' : it.again ? 'again' : 'first', document.querySelector('.prompt .bubble').textContent]); document.querySelector('.stage .btn-go').click(); await new Promise(r => setTimeout(r, 0)); continue; }
          if(it.skill !== sk){ L.items.splice(L.i, 1); L.i--; nextItem(); continue; }
          const ok = f(it.at, it.retry ? -1 : k++, it); log.push([it.at, L.curP.op, step(L.curP) ? 'carry' : 'plain', ok, it.retry || 0]);
          if(ok) await cb.ok(document.body); else { cb.solve(); document.querySelector('.sol-go').click(); } await new Promise(r => setTimeout(r, 0)); } } finally { MATH_INPUT.col = cinp; SK[sk].gen = gen; }
      return log; }, [id, right, skills]);
    const ups = '🚀 עולים רמה! קודם רואים איך עושים.', say = l => l.map(x => x[0] === 'ex' ? `[${x[3]} ${x[1]} ${x[2]}]` : x[0]).join(' '), bad = (l, what) => l.forEach((x, i) => { const n = l[i + 1];
      if(x[0] === 'ex' && n && n[0] !== 'ex' && (n[1] !== x[1] && !(x[3] === 'step' && n[0] < 2) || (x[2] === 'carry') !== (n[2] === 'carry') && n[0] > 1)) fail(`${what}: the example ${x.slice(1, 4)} and the exercise after it ${n.slice(0, 3)}: ${say(l)}`);
      const m = l[i - 1]; if(x[0] === 'ex' && x[3] === 'again' && (m[1] !== x[1] || m[2] === 'plain' && x[2] === 'carry')) fail(`${what}: after a missed ${m.slice(0, 3)} the example is ${x.slice(1, 4)}`); });
    // grade 2, all right: level 1 (nothing carried) after a plain example, and the carry and the borrow are shown before they are asked
    for(let i = 0; i < 4; i++){ const l = await run('m-g2.col', '() => true'); bad(l, 'all right'); const e = l.filter(x => x[0] === 'ex'); if(!/^\[first . plain\] 1 1 \[step \+ carry\] 2 2 \[step − carry\] 3 3$/.test(say(l))) fail('grade 2, all right: ' + say(l)); if(e.slice(1).some(x => x[4] !== ups) || e[0][4] === ups) fail('the bubbles of the examples: ' + e.map(x => x[4])); }
    // two misses in a row at level 1: one more look, at an example like the one that was missed; the round of help too
    for(let i = 0; i < 6; i++){ const l = await run('m-g2.col', '() => false'); bad(l, 'nothing right'); if(l.some(x => x[3] === 'again' && !/^בואי? נסתכל שוב/.test(x[4]))) fail('the example after a miss says: ' + l.map(x => x[4])); if(l.some(x => x[0] === 'ex' && x[2] !== 'plain') || !l.some(x => x[3] === 'help') || !l.some(x => x[3] === 'again')) fail('grade 2, nothing right: ' + say(l)); }
    // up, a miss, and up again: the example of a level once. A lesson that starts where the last one ended, and a strong topic: no example on the way
    { const l = await run('m-g2.col', '(l, k) => k !== 2'); bad(l, 'up and down'); is('the example of level 2 once', l.filter(x => x[3] === 'step' && x[1] === '+').length, 1); }
    is('level 2 seen in the last lesson', say(await run('m-g2.col', '() => true', { 'g2.col':{ s:1, n:9, ok:8, due:1, up:'', lv:2 } })), '2 2 [step − carry] 3 3 3 3');
    for(let i = 0; i < 6; i++){ const id = 'm-g3.col', l = await run(id, '() => true'); bad(l, id); if(l.filter(x => x[3] === 'step').length !== 2) fail(id + ': the examples on the way: ' + say(l)); }
  });
  await check('what is heard with an example', async () => {
    // after right answers: praise, from the recordings, and at a tap on the bubble too; after misses "let's look again"
    const r = await p.evaluate(async () => { const o = {}, T = ms => new Promise(r => setTimeout(r, ms)), ss = window.speechSynthesis, was = [ss.speak, heVoice, S.settings.heAudio]; let l = []; heVoice = { name:'Carmit', lang:'he-IL' }; S.settings.heAudio = true; ss.speak = u => { l.push(u.text); setTimeout(() => u.onend && u.onend(), 5); };
      for(const g of ['m', 'f']) for(const [k, x] of [['step', { step:1, lvl:2 }], ['again', {}]]){ document.querySelectorAll('.overlay').forEach(x => x.remove()); L = null; hush(); S.gender = g; l = []; runLesson({ id:'t', kind:'mlearn', grade:2, skill:'g2.col' }, [{ t:'mexample', skill:'g2.col', noStar:true, again:true, lo:1, ...x }], { finish(){}, back(){} });
          await T(800); const heard = l.join(' '); l = []; document.querySelector('.prompt .bubble').click(); await T(300); const tap = l.join(' '), want = x.step ? 'יופי! זאת דוגמה פתורה.' : G('בוא', 'בואי') + ' נסתכל שוב על דוגמה פתורה זה עוזר!'; o[g + ' ' + k] = [heard.startsWith(want + ' פתרו') || heard, tap === want || tap, heRec(want)]; }
      [ss.speak, heVoice, S.settings.heAudio] = was; S.gender = 'f'; L = null; hub(); return o; });
    for(const k of Object.keys(r)) is(`an example (${k}): what is said, said again at a tap, and recorded`, r[k], [true, true, true]);
  });
  await check('the button of an example', async () => {
    // in view over the longest example on every screen, and nothing of the example shows under it
    for(const [w, ht] of [[320, 568], [393, 851], [820, 1086], [1180, 726], [1180, 820]]){ await p.setViewportSize({ width:w, height:ht }); await wait(200);
      const r = await p.evaluate(async () => { S.grade = 3; const out = []; for(const [id, o] of [['g2.col', { lo:1 }], ['g3.col', { lo:1, again:true, help:1, lvl:3 }], ['g4.vmul', { lo:1, again:true, lvl:2 }], ['g1.word', { lo:1 }]]){ document.querySelectorAll('.overlay').forEach(x => x.remove()); runLesson({ id:'t', kind:'mlearn', grade:3, skill:id }, [{ t:'mexample', skill:id, noStar:true, ...o }], { finish(){}, back(){} });
          await new Promise(r => setTimeout(r, 450)); const b = document.querySelector('.stage .btn-go').getBoundingClientRect(), s = document.getElementById('stage'), at = document.elementFromPoint(b.left + b.width/2, b.bottom + 6); s.scrollTop = 9999; await new Promise(r => setTimeout(r, 30)); const c = document.querySelector('.excard').getBoundingClientRect(), b2 = document.querySelector('.stage .btn-go').getBoundingClientRect();
          out.push([id, b.top > 0 && b.bottom <= innerHeight, !(at && at.closest('.excard')), c.bottom <= b2.top + 2]); } L = null; hub(); return out; });
      r.forEach(([id, seen, clean, end]) => { if(!seen) fail(`${w}x${ht} ${id}: the green button is out of view`); if(!clean) fail(`${w}x${ht} ${id}: the example shows under the button`); if(!end) fail(`${w}x${ht} ${id}: the end of the example stays behind the button`); }); }
    await p.setViewportSize({ width:360, height:740 });
  });
  await check('the saved level', async () => {
    const r = await p.evaluate(() => { const q = newProfile({ name:'גל', grade:3 }); q.math.skills = { 'g3.col':{ s:2, n:9, ok:7, due:5, up:'', lv:2 }, 'g3.ops':{ s:2, n:9, ok:7, due:5, up:'', lv:'9' }, 'g3.pi':{ s:2, n:9, ok:7, due:5, up:'' }, 'g3.rem':{ s:1, n:1, ok:1, due:0, up:'', lv:'<b>' } };
      const f = fixProfile(JSON.parse(JSON.stringify(q))).math.skills; return Object.values(f).map(x => 'lv' in x ? x.lv : '-').join(' '); });
    is('a save is read: the level 1-3 or none', r, '2 3 - -');
  });

  await browser.close();
  console.log(errs.length ? `${errs.length} errors` : 'math lesson ok');
  process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
