/* A maths lesson from the inside, with no waiting for luck: every exercise is given its problem, and the answers are typed as a child types them.
   1. the number pad: after a wrong answer the next digit replaces the old one (8, wrong, then 7 is 7 and not 87), ⌫ still takes one digit
      off, a right half of a fraction or of a two-box answer stays, and an answer that is only not in the asked form is written again too;
   2. a computer's keyboard: digits, the point, Backspace, Tab, Enter; not under a dialog, not after the exercise.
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

  await browser.close();
  console.log(errs.length ? `${errs.length} errors` : 'math lesson ok');
  process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
