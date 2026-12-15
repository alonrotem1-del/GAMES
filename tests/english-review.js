/* English "תרגול עם רובי": the button is there once a word is known. With fewer than 3 words due it strengthens the weakest known words
   (up to 6 in all), and a word practised early and answered right keeps its schedule; a wrong answer brings it back soon.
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
    // s and how many days overdue: the 6 weakest are s 1 (3 words), then s 2 (the earliest due first)
    const b = await setup([[3, -1], [1, -1], [2, -1], [1, -2], [4, -5], [2, -4], [1, -1], [2, -2]]);
    if(!b || b.sub !== '8 מילים מחכות לחזרה') return fail('8 words due: the button ' + JSON.stringify(b));
    await p.screenshot({ path:path.join(OUT, 'eight-due.png') });
    const l = await lesson(), want = await Promise.all([1, 3, 6, 5, 7, 2].map(en));
    if(!same(l.words, want) || l.early.length) fail('8 words due: the lesson used ' + JSON.stringify(l) + ' (want the 6 weakest: ' + want + ')');
    await p.evaluate(() => { L = null; });
  });

  await browser.close();
  console.log(errs.length ? errs.join('\n') : 'english review ok');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
