/* "חנות ואוספים": the home screen's one button for the shop and the collections, its screen of six tiles, and the one tab row that every
   part has (the slime lab too), so a child moves from any part to any other.
   (a) the home button opens the hub; its six tiles, in order, each open their part, and Back leads to the hub, then home
   (b) from every part (the slime lab too) the tab row reaches every other part (6 x 6), and Back still leads to the hub
   (c) Robi and the pet on the home screen open their part, and Back leads home, after moving between the parts too
   (d) Android's back button (androidBack, core.js) does the same
   (e) the cards part's own screens (the team, the squish shelf, a pack, the creatures' home) come back to the cards part, and Back to the hub;
       the slime lab opened from the creatures' home goes back there
   (f) a squish fan sees the slime first: on the home button, the tiles and the tab row
   (g) ⚽ on the home button and on the cards tile when the team is ready, and not otherwise
   (h) at 320 px nothing goes sideways (home, hub, every part); the home screen never scrolls at 320x568, 393x852 and 820x1180
   (i) the continue card, for every stage there is (English levels 1-3, maths grades 1-6, the real nextStep): its title in two lines at most
       inside the card, its small line in one, and no scrolling, from 320x568 to a tablet; a name with " · " in it (the sounds stage
       "sh · ch · th") stays whole, and an English lesson says its world, then "אנגלית · שיעור N"
   (j) a door's name never runs under its mark (abc, 123), on every phone and tablet size
   (k) the hub's tiles: every name in one line; the pet as big on its tile whatever its stage, and inside it (a grown pet's sparkle too)
   (l) the tab row: all six tabs in view on a phone, none under 44 px; each tab's picture is its tile's (the aids' bulb, the ship's porthole)
   (m) the open part's tab does nothing: tapped, the screen and its Back stay (the slime lab opened from the creatures' home goes back there)
   (n) the hub's six tiles are in view with no scrolling on a tablet; a pack is one low row (under 70 px), so the child's cards are near; the
       wardrobe's three states, all in full colour: a yellow price for what the child has the stars for; a muted price and a bar (as long as the
       child's part of the price) for what is still too dear; a mint outline and a tick for what is his; a price on yellow has a dark drawn star,
       not the yellow emoji. The same three states on the ship's, the packs' and the aids' shelves
   (o) a tablet on its side: the home screen, the hub, the maps and every part fill the width, with nothing cut and no sideways scrolling
   Usage: node shop-hub.js   (prints "shop hub ok" when every check passes) */
const path = require('path');
const { chromium } = require('playwright'), { touch, IPAD, IPAD_SMALL, IPAD_SIDE } = require('./lib/device.js');
const GAME = 'file://' + path.join(__dirname, '..', 'robi', 'index.html');
const OUT = path.join(__dirname, 'out', 'shop-hub'); require('fs').mkdirSync(OUT, { recursive:true });
const TIPS = { tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true, v143:true, cele:true, chooser:true, flip:true };
const ORDER = ['cards', 'slime', 'pet', 'power', 'ship', 'robi'];
const TABS = ['קלפים', 'סליים', 'חיות', 'עזרים', 'חללית', 'רובי'];
const NAMES = ['קלפים', 'סליים', 'חיות', 'עזרים', 'חללית', 'תלבושות לרובי'];
const TITLE = 'חנות ואוספים';
let fails = 0;
const fail = m => { fails++; console.error('FAIL', m); };

/* the screen shown: home, the hub, a part (its open tab, its title, the tabs in order, whether the open tab is in view), or another screen */
const where = () => {
  if(document.querySelector('.hub')) return { scr:'home' };
  const title = (document.querySelector('.ptitle h2') || {}).textContent || '';
  if(document.querySelector('.shophub')) return { scr:'hub', title, tiles:[...document.querySelectorAll('.shophub .item')].map(b => b.dataset.t),
    names:[...document.querySelectorAll('.shophub .item b')].map(b => b.textContent), dots:[...document.querySelectorAll('.shophub .item')].filter(b => b.querySelector('.tour-dot')).map(b => b.dataset.t) };
  const row = document.querySelector('.shoptabs');
  if(!row) return { scr:'other', title };
  const on = [...row.querySelectorAll('button.on')], r = on[0] && on[0].getBoundingClientRect(), b = row.getBoundingClientRect();
  return { scr:'part', title, on:on.map(x => x.dataset.t), tabs:[...row.querySelectorAll('button')].map(x => x.dataset.t), labels:[...row.querySelectorAll('button')].map(x => x.textContent.trim()),
    current:on[0] && on[0].getAttribute('aria-current'), inView:!!r && r.left >= b.left - 1 && r.right <= b.right + 1,
    // what is under the row: the slime lab's table, or the shop's panel
    body: document.querySelector('.sl-cv') ? 'slime' : document.querySelector('#pn.shop') ? 'shop' : 'none', rows: document.querySelectorAll('.shoptabs').length };
};
/* sideways overflow: the page, a panel, or a box past the screen's edge (not inside a row that scrolls, as the tab row does) */
const sideways = () => { const W = innerWidth, out = [], de = document.documentElement;
  const scrolls = el => { for(let p = el.parentElement; p; p = p.parentElement){ const o = getComputedStyle(p).overflowX; if(o === 'auto' || o === 'scroll') return true; } return false; };
  if(de.scrollWidth > W + 1) out.push(`the page scrolls sideways by ${de.scrollWidth - W}px`);
  document.querySelectorAll('#app .panel').forEach(el => { if(el.scrollWidth > el.clientWidth + 1) out.push(`a panel scrolls sideways by ${el.scrollWidth - el.clientWidth}px`); });
  for(const el of document.querySelectorAll('#app *')){ const r = el.getBoundingClientRect(); if(!r.width || getComputedStyle(el).visibility === 'hidden') continue;
    if((r.right > W + 1 || r.left < -1) && !el.closest('#fx') && !scrolls(el)) out.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} x:${Math.round(r.left)}..${Math.round(r.right)}`); }
  return [...new Set(out)].slice(0, 6); };

(async () => {
  const browser = await chromium.launch();
  const open = async (vp, fav, team) => {
    const ctx = await browser.newContext(touch(vp));
    await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => []; ss.speak = u => setTimeout(() => u.onend && u.onend(), 10); ss.cancel = () => {}; } });
    const p = await ctx.newPage(); p.on('pageerror', e => fail(`pageerror (${fav}): ${e.message}`));
    await p.goto(GAME); await p.waitForTimeout(300);
    await p.evaluate(([tips, fav, team]) => { localStorage.clear();
      const q = newProfile({ name:'נועה', gender:'f', grade:3, stars:900, pet:{ type:'fox', xp:30, name:'שועלי' }, tips:{ ...tips } });
      q.fav = fav; q.visits = 3; q.owned.ship = SHIP.slice(0, 4).map(i => i.id); ['c10', 'c12', 'c21'].forEach(id => q.cards[id] = 1); q.cardsV2 = true;
      if(team) LEGENDS.slice(0, 7).forEach(l => q.cards[l.id] = 1);
      Object.assign(q.tips, coachMarks()); STORE = { profiles:[q], cur:q.id }; save(); }, [TIPS, fav, team]);
    await p.reload(); await p.waitForTimeout(300); await p.click('.pbtn'); await p.waitForSelector('.hub');
    return { ctx, p };
  };
  const at = p => p.evaluate(where);
  const tap = async (p, sel) => { await p.click(sel); await p.waitForTimeout(120); };
  const expectPart = (w, id, ctx) => {
    if(w.scr !== 'part') return fail(`${ctx}: not a part of the shop (${JSON.stringify(w)})`);
    if(w.on.join() !== id || w.current !== 'page') fail(`${ctx}: the open tab is ${w.on.join()} (aria-current ${w.current}), not ${id}`);
    if(w.body !== (id === 'slime' ? 'slime' : 'shop') || w.rows !== 1) fail(`${ctx}: the screen under the row is ${w.body} (${w.rows} rows)`);
    if(w.title !== TITLE) fail(`${ctx}: the title is "${w.title}"`);
    if(!w.inView) fail(`${ctx}: the open tab is not in view`);
  };

  try {
    // ---------- a football fan whose team is ready, on a 320 px phone ----------
    let { ctx, p } = await open({ width:320, height:568 }, 'ball', true);
    // (g) and (f) on the home screen: one button, the shelf gone, the pictures in order, ⚽ on it
    const home = await p.evaluate(() => { const b = document.querySelector('#h-shop');
      return { n:document.querySelectorAll('#h-shop').length, shelf:!!document.querySelector('.shelf'), name:b && b.querySelector('b').textContent,
        peek:b ? [...b.querySelectorAll('.peek > *')].map(x => x.className) : [], dot:!!(b && b.querySelector('.tour-dot')) }; });
    if(home.n !== 1 || home.shelf || home.name !== TITLE) fail('(a) the home screen: ' + JSON.stringify(home));
    if(home.peek.join() !== 'fan,goo,port') fail('(f) the home button\'s pictures for a football fan: ' + home.peek.join());
    if(!home.dot) fail('(g) no ⚽ on the home button when the team is ready');
    (await p.evaluate(sideways)).forEach(b => fail(`(h) 320 home: ${b}`));
    await p.screenshot({ path:path.join(OUT, '320-home.png') });

    // (a) the hub: six tiles in order, then each tile opens its part and Back leads to the hub; Back from the hub leads home
    await tap(p, '#h-shop'); let w = await at(p);
    if(w.scr !== 'hub' || w.title !== TITLE) fail('(a) the home button did not open the hub: ' + JSON.stringify(w));
    if(w.tiles.join() !== ORDER.join() || w.names.join() !== NAMES.join()) fail('(a) the tiles: ' + JSON.stringify([w.tiles, w.names]));
    if(w.dots.join() !== 'cards') fail('(g) ⚽ on the tiles: ' + JSON.stringify(w.dots));
    (await p.evaluate(sideways)).forEach(b => fail(`(h) 320 hub: ${b}`));
    await p.screenshot({ path:path.join(OUT, '320-hub.png') });
    for(const id of ORDER){
      await tap(p, `.shophub .item[data-t="${id}"]`); w = await at(p);
      expectPart(w, id, `(a) the ${id} tile`);
      if(w.tabs && (w.tabs.join() !== ORDER.join() || w.labels.join() !== TABS.join())) fail(`(a) the tab row on ${id}: ` + JSON.stringify([w.tabs, w.labels]));
      (await p.evaluate(sideways)).forEach(b => fail(`(h) 320 ${id}: ${b}`));
      await p.screenshot({ path:path.join(OUT, `320-${id}.png`) });
      await tap(p, '#back'); w = await at(p);
      if(w.scr !== 'hub') fail(`(a) Back from ${id} (opened from the hub) led to ${w.scr}`);
    }
    await tap(p, '#back'); if((await at(p)).scr !== 'home') fail('(a) Back from the hub did not lead home');

    // (b) every part to every other part, then Back to the hub
    for(const from of ORDER){
      for(const to of ORDER){ if(to === from) continue;
        await tap(p, '#h-shop'); await tap(p, `.shophub .item[data-t="${from}"]`);
        await tap(p, `.shoptabs [data-t="${to}"]`); w = await at(p);
        expectPart(w, to, `(b) ${from} -> ${to}`);
        await tap(p, '#back'); w = await at(p);
        if(w.scr !== 'hub') fail(`(b) Back after ${from} -> ${to} led to ${w.scr}`);
        await tap(p, '#back');
      }
    }
    // a slime lab left by its tab row stops its drawing loop: after it, no frame of it is drawn (its canvas is gone)
    if(await p.evaluate(() => !!document.querySelector('.sl-cv'))) fail('(b) the slime lab is still on the screen');

    // (c) Robi and the pet from the home screen: their part, and Back home, after a move between the parts too
    for(const [btn, id] of [['#h-robi', 'robi'], ['#h-pet', 'pet']]){
      await tap(p, btn); expectPart(await at(p), id, `(c) ${btn}`);
      await tap(p, '#back'); w = await at(p); if(w.scr !== 'home') fail(`(c) Back from ${id} (opened from home) led to ${w.scr}`);
      await tap(p, btn); await tap(p, '.shoptabs [data-t="slime"]'); expectPart(await at(p), 'slime', `(c) ${btn} then the slime tab`);
      await tap(p, '.shoptabs [data-t="cards"]'); await tap(p, '#back'); w = await at(p);
      if(w.scr !== 'home') fail(`(c) Back after ${id} -> slime -> cards (opened from home) led to ${w.scr}`);
    }
    // a part opened by a tip or the tour (shop(id) straight from the home screen) also leads home
    await p.evaluate(() => shop('power')); await tap(p, '#back'); if((await at(p)).scr !== 'home') fail('(c) Back from shop("power") opened on the home screen did not lead home');

    // (d) Android's back button
    const back = async () => { await p.evaluate(() => androidBack()); await p.waitForTimeout(150); return at(p); };
    await tap(p, '#h-shop'); await tap(p, '.shophub .item[data-t="slime"]');
    w = await back(); if(w.scr !== 'hub') fail(`(d) Android back from the slime lab (from the hub) led to ${w.scr}`);
    await tap(p, '.shophub .item[data-t="ship"]'); await tap(p, '.shoptabs [data-t="slime"]'); await tap(p, '.shoptabs [data-t="robi"]');
    w = await back(); if(w.scr !== 'hub') fail(`(d) Android back after ship -> slime -> robi (from the hub) led to ${w.scr}`);
    w = await back(); if(w.scr !== 'home') fail(`(d) Android back from the hub led to ${w.scr}`);
    await tap(p, '#h-pet'); await tap(p, '.shoptabs [data-t="slime"]');
    w = await back(); if(w.scr !== 'home') fail(`(d) Android back from the slime lab (from the pet on the home screen) led to ${w.scr}`);
    await tap(p, '#h-robi'); w = await back(); if(w.scr !== 'home') fail(`(d) Android back from Robi's part led to ${w.scr}`);

    // (e) the cards part's own screens come back to the cards part; then Back to the hub
    await tap(p, '#h-shop'); await tap(p, '.shophub .item[data-t="cards"]');
    for(const [btn, name] of [['#team', 'the team'], ['#shelf', 'the squish shelf']]){
      await tap(p, btn); w = await at(p); if(w.scr !== 'other') fail(`(e) ${name} did not open: ${JSON.stringify(w)}`);
      await tap(p, '#back'); expectPart(await at(p), 'cards', `(e) Back from ${name}`);
    }
    await tap(p, '.packbtn[data-s=""]'); await p.waitForSelector('.packov');
    for(let i = 0; i < 3; i++) await p.locator('.flipc').nth(i).click();
    await tap(p, '#pok'); await p.waitForTimeout(300); expectPart(await at(p), 'cards', '(e) after a pack');
    await p.evaluate(() => creatureHome()); await p.waitForTimeout(150);
    await tap(p, '#back'); expectPart(await at(p), 'cards', '(e) Back from the creatures\' home');
    await p.evaluate(() => slimeLab(creatureHome)); await p.waitForTimeout(150); expectPart(await at(p), 'slime', '(e) the slime lab from the creatures\' home');
    await tap(p, '#back'); w = await at(p); if(w.scr !== 'other' || w.title !== 'בית היצורים') fail('(e) Back from the slime lab opened in the creatures\' home: ' + JSON.stringify(w));
    await tap(p, '#back'); await tap(p, '#back'); w = await at(p); if(w.scr !== 'hub') fail(`(e) Back from the cards part after its own screens led to ${w.scr}`);
    await ctx.close();

    // ---------- a squish fan whose team is not ready ----------
    ({ ctx, p } = await open({ width:320, height:568 }, 'squish', false));
    const sq = await p.evaluate(() => { const b = document.querySelector('#h-shop'); return { peek:[...b.querySelectorAll('.peek > *')].map(x => x.className), dot:!!b.querySelector('.tour-dot') }; });
    if(sq.peek.join() !== 'goo,fan,port') fail('(f) the home button\'s pictures for a squish fan: ' + sq.peek.join());
    if(sq.dot) fail('(g) ⚽ on the home button when the team is not ready');
    const SQ = ['slime', 'cards', 'pet', 'power', 'ship', 'robi'];
    await tap(p, '#h-shop'); w = await at(p);
    if(w.tiles.join() !== SQ.join()) fail('(f) the tiles for a squish fan: ' + w.tiles.join());
    if(w.dots.length) fail('(g) ⚽ on a tile when the team is not ready: ' + w.dots.join());
    for(const id of ['cards', 'slime']){ await tap(p, `.shophub .item[data-t="${id}"]`); w = await at(p);
      if(w.tabs.join() !== SQ.join() || w.labels[0] !== 'סליים') fail(`(f) the tab row on ${id} for a squish fan: ` + w.tabs.join());
      (await p.evaluate(sideways)).forEach(b => fail(`(h) 320 squish ${id}: ${b}`));
      await tap(p, '#back'); }
    await ctx.close();

    // (h) the home screen never scrolls, with and without a team, for both favourites
    for(const vp of [{ width:320, height:568 }, { width:393, height:852 }, { width:600, height:960 }, { width:820, height:1180 }, IPAD, IPAD_SMALL]){
      for(const [fav, team] of [['ball', true], ['squish', false]]){
        ({ ctx, p } = await open(vp, fav, team));
        const s = await p.evaluate(() => { const de = document.scrollingElement, hub = document.querySelector('.hub');
          return { page:de.scrollHeight - innerHeight, hub:hub.scrollHeight - hub.clientHeight, wide:de.scrollWidth - innerWidth }; });
        if(s.page > 1 || s.hub > 1 || s.wide > 1) fail(`(h) the home screen at ${vp.width}x${vp.height} (${fav}) scrolls: ${JSON.stringify(s)}`);
        (await p.evaluate(sideways)).forEach(b => fail(`(h) ${vp.width} home (${fav}): ${b}`));
        await p.screenshot({ path:path.join(OUT, `${vp.width}-home-${fav}.png`) });
        await ctx.close();
      }
    }

    // (i) the continue card for every stage: the real nextStep, steered to each stage in turn (English: the road's level and index; maths:
    // mathNext; Robi's tower, due for this girl of grade 3 with no English level yet: placeDue, held off for every other card), drawn by the
    // real home screen
    const CARDS = () => {
      const R = { roadLv, currentIndex, freeStage, mathNext, placeDue }, last = S.lastSubj, nodes = [['place', PLACE_NODE]], bad = [], seen = new Set();
      for(const lv of [1, 2, 3]) levelPath(lv).forEach((n, i) => nodes.push(['en', n, lv, i]));
      for(let g = 1; g <= 6; g++) mathPath(g).filter(n => n.kind==='mlearn' || n.kind==='mchal').forEach(n => nodes.push(['ma', n]));
      // the lines a text takes: its boxes' tops, a line apart (Latin and Hebrew letters on one line may sit a pixel or two apart)
      const lines = el => { const r = new Range(); r.selectNodeContents(el); const half = parseFloat(getComputedStyle(el).fontSize) / 2;
        return [...r.getClientRects()].filter(x => x.width).map(x => x.top).sort((a, b) => a - b).reduce((n, t, i, a) => n + (i === 0 || t - a[i - 1] > half ? 1 : 0), 0); };
      const out = { sh:null, learn:null, tower:null };
      try {
        for(const [subj, n, lv, i] of nodes){
          placeDue = subj === 'place' ? R.placeDue : () => false;
          if(subj === 'place'){ mathNext = () => null; S.lastSubj = 'en'; }
          else if(subj === 'en'){ roadLv = () => lv; currentIndex = () => i; freeStage = () => true; mathNext = () => null; S.lastSubj = 'en'; }
          else { roadLv = R.roadLv; currentIndex = R.currentIndex; freeStage = R.freeStage; mathNext = () => n; S.lastSubj = 'ma'; }
          const nx = nextStep(); if(!nx || nx.node !== n){ bad.push(`no card for ${n.id}`); continue; }
          if(seen.has(nx.title + '|' + nx.sub)) continue; seen.add(nx.title + '|' + nx.sub);
          hub('tour');
          const go = document.getElementById('h-go'), b = go.querySelector('b'), sm = go.querySelector('small'), r = go.getBoundingClientRect();
          const hb = document.querySelector('.hub'), t = b.getBoundingClientRect(), st = sm.getBoundingClientRect();
          const o = { title:b.textContent, small:sm.textContent, lines:lines(b), smallLines:lines(sm), out:Math.round(Math.max(r.top - st.top, t.bottom - r.bottom, r.left - t.left, t.right - r.right, 0)),
            scroll:hb.scrollHeight - hb.clientHeight };
          if(o.lines > 2 || o.smallLines > 1 || o.out > 0 || o.scroll > 1) bad.push(JSON.stringify(o));
          if(n.kind === 'snd' && SND[n.group].name === 'sh · ch · th') out.sh = o;
          if(subj === 'place') out.tower = o;
          if(subj === 'en' && lv === 1 && n.kind === 'learn' && !out.learn) out.learn = { ...o, world:unitOf(n).name, nth:levelPath(1).filter(p => p.unit === n.unit && p.kind === 'learn').indexOf(n) + 1 };
        }
      } finally { Object.assign(window, R); S.lastSubj = last; }
      // the other things the card offers: a review of words, a mix of topics, a gold stage, next year's maths, a stage again, a lesson left in the middle. The same lines, and Robi's own words
      const keep = S, past = Date.now() - 9e8, more = [], all = g => { S.flow = { n:0, k:'new', d:'', r:{} }; [1, 2, 3].forEach(k => levelPath(k).forEach(n => S.done[n.id] = true)); mathPath(g).forEach(n => S.math.done[n.id] = true); [...PATH, ...PATH2, ...PATH3, ...mathPath(g)].forEach(n => goldRec().at[n.id] = Date.now()); };
      const kid = (g, f) => { S = newProfile({ name:'נועה', gender:'f', grade:g, fav:'ball', tips:keep.tips }); if(g >= 3) S.eng = { lv:gradeLevel(g), sk:0, pl:1, by:'test' }; S.lastSubj = 'en'; f(); };
      const mid = (ns, name) => { const n = ns.sort((a, b) => name(b).length - name(a).length)[0]; S.pause = [{ id:n.id, gold:false, at:Date.now(), i:1, stars:1, paid:1, items:[{}, {}] }]; };      // the longest name
      try{ for(const [want, g, f] of [['מרעננים את מה שכבר למדת · אנגלית', 2, () => ALLWORDS.slice(0, 6).forEach(w => S.words[w.en] = { s:1, due:past, up:'' })],
          ['מרעננים את מה שכבר למדת · חשבון', 6, () => MUNITS[6].flatMap(u => u.skills).slice(0, 5).forEach(x => S.math.skills[x] = { s:1, due:past, up:'', n:8, ok:7 })],
          ['אתגר זהב · אנגלית', 6, () => { all(6); PATH3.forEach(n => goldRec().at[n.id] = 1); }], ['אתגר זהב · חשבון', 6, () => { all(6); S.lastSubj = 'ma'; mathPath(6).forEach(n => goldRec().at[n.id] = 1); }],
          ['רוצה להציץ לכיתה ד׳? · חשבון', 3, () => { all(3); S.lastSubj = 'ma'; }], ['משחקים שוב · אנגלית', 6, () => all(6)], ['משחקים שוב · חשבון', 6, () => { all(6); S.lastSubj = 'ma'; }],
          ['ממשיכים מאיפה שעצרנו · אנגלית', 6, () => mid(levelPath(gradeLevel(6)).filter(n => n.kind === 'learn'), n => unitOf(n).name)], ['ממשיכים מאיפה שעצרנו · חשבון', 6, () => { S.lastSubj = 'ma'; mid(mathPath(6).filter(n => n.skill), n => SK[n.skill].name); }]]){
        kid(g, f); const nx = nextStep(); hub('tour'); const go = document.getElementById('h-go'); if(!go || !nx){ bad.push(`no card: ${want}`); continue; }
        const b = go.querySelector('b'), sm = go.querySelector('small'), r = go.getBoundingClientRect(), t = b.getBoundingClientRect(), st = sm.getBoundingClientRect(), hb = document.querySelector('.hub');
        const o = { want, small:sm.textContent, title:b.textContent, lines:lines(b), smallLines:lines(sm), out:Math.round(Math.max(r.top - st.top, t.bottom - r.bottom, r.left - t.left, t.right - r.right, 0)), scroll:hb.scrollHeight - hb.clientHeight };
        if(o.small !== want || o.lines > 2 || o.smallLines > 1 || o.out > 0 || o.scroll > 1 || !b.textContent || /undefined/.test(go.textContent)) bad.push(JSON.stringify(o)); more.push(want); }
      } finally { S = keep; }
      return { n:seen.size, bad, more:more.length, ...out };
    };
    for(const vp of [{ width:320, height:568 }, { width:360, height:800 }, { width:375, height:812 }, { width:393, height:852 }, { width:412, height:915 }, { width:820, height:1180 }, IPAD]){
      ({ ctx, p } = await open(vp, 'ball', false));
      await p.evaluate(() => document.fonts.ready);
      const c = await p.evaluate(CARDS), sz = `${vp.width}x${vp.height}`;
      if(c.n < 150) fail(`(i) ${sz}: only ${c.n} continue cards drawn`); if(c.more !== 9) fail(`(i) ${sz}: ${c.more} of the 9 other cards drawn (reviews, gold stages, next year, a stage again, a lesson left in the middle)`);
      c.bad.slice(0, 5).forEach(x => fail(`(i) ${sz}: the continue card ${x}`)); if(c.bad.length > 5) fail(`(i) ${sz}: ${c.bad.length - 5} more continue cards`);
      if(!c.sh || c.sh.title !== 'sh · ch · th' || c.sh.small !== 'ממשיכים במסע · אנגלית · צלילים') fail(`(i) ${sz}: the sh · ch · th card ` + JSON.stringify(c.sh));
      if(!c.tower || c.tower.title !== 'המגדל של רובי' || c.tower.small !== 'ממשיכים במסע · אנגלית') fail(`(i) ${sz}: Robi's tower's card ` + JSON.stringify(c.tower));
      if(!c.learn || c.learn.title !== c.learn.world || c.learn.small !== `ממשיכים במסע · אנגלית · שיעור ${c.learn.nth}`) fail(`(i) ${sz}: an English lesson's card ` + JSON.stringify(c.learn));
      if(vp.width === 360){ // the long maths challenge of the review: two lines, inside the card
        await p.evaluate(() => { const n = mathPath(2).find(x => x.kind === 'mchal' && /עשרות, אחדות/.test(x.unit.name)); const m = mathNext; mathNext = () => n; S.lastSubj = 'ma'; hub('tour'); mathNext = m; });
        await p.screenshot({ path:path.join(OUT, `${sz}-long-card.png`) });
      }
      await ctx.close();
    }

    // (j) a door's name and its mark: the name's text is never wider than its own cell (so it never runs under the mark)
    for(const vp of [{ width:320, height:568 }, { width:360, height:640 }, { width:360, height:800 }, { width:375, height:812 }, { width:380, height:800 }, { width:390, height:844 },
                     { width:393, height:852 }, { width:412, height:915 }, { width:428, height:926 }, { width:768, height:1024 }, { width:820, height:1180 }, IPAD, IPAD_SMALL, IPAD_SIDE]){
      ({ ctx, p } = await open(vp, 'ball', false));
      await p.evaluate(() => document.fonts.ready);
      const d = await p.evaluate(() => [...document.querySelectorAll('.door')].map(x => { const b = x.querySelector('b'), g = x.querySelector('.dg'), r = new Range(); r.selectNodeContents(b);
        const t = r.getBoundingClientRect(), c = b.getBoundingClientRect(), m = g.getBoundingClientRect();
        return { id:x.id, over:Math.round(t.width - c.width), gap:Math.round(Math.min(t.left - m.right, m.left - t.right) < 0 ? Math.max(t.left - m.right, m.left - t.right) : Math.min(t.left - m.right, m.left - t.right)) }; }));
      d.forEach(x => { if(x.over > 0 || x.gap < 6) fail(`(j) ${vp.width}x${vp.height}: the door ${x.id}'s name runs ${x.over}px past its cell, ${x.gap}px from its mark`); });
      await ctx.close();
    }

    // (k) the hub's tiles: one line per name; the pet's picture the same size for a baby and a grown pet, and inside its tile
    const TILES = () => { const out = { wrap:[], outside:[] };
      for(const b of document.querySelectorAll('.shophub .item')){ const lab = b.querySelector('b'), lh = parseFloat(getComputedStyle(lab).lineHeight);
        if(Math.round(lab.getBoundingClientRect().height / lh) > 1) out.wrap.push(lab.textContent);
        const r = b.getBoundingClientRect(); for(const e of b.querySelectorAll('.art *')){ const q = e.getBoundingClientRect(); if(q.width && (q.top < r.top || q.bottom > r.bottom || q.left < r.left || q.right > r.right)) { out.outside.push(b.dataset.t); break; } } }
      const pet = document.querySelector('.shophub .item[data-t="pet"] .psvg'); out.pet = pet ? Math.round(pet.getBoundingClientRect().width) : 0;
      return out; };
    for(const vp of [{ width:320, height:568 }, { width:360, height:800 }, { width:393, height:852 }, { width:768, height:1024 }, { width:820, height:1180 }, IPAD, IPAD_SMALL]){
      const sizes = [];
      for(const xp of [5, 30]){      // a baby fox, a grown one (with its sparkle)
        ({ ctx, p } = await open(vp, 'ball', false));
        await p.evaluate(xp => { S.pet.xp = xp; save(); shopHub(); }, xp); await p.evaluate(() => document.fonts.ready);
        const t = await p.evaluate(TILES); sizes.push(t.pet);
        if(t.wrap.length) fail(`(k) ${vp.width}x${vp.height}: a tile's name takes two lines: ${t.wrap.join(', ')}`);
        if(t.outside.length) fail(`(k) ${vp.width}x${vp.height} (pet xp ${xp}): a picture out of its tile: ${t.outside.join(', ')}`);
        if(vp.width === 360 && xp === 5) await p.screenshot({ path:path.join(OUT, '360x800-hub.png') });
        await ctx.close();
      }
      if(!sizes[0] || Math.abs(sizes[0] - sizes[1]) > 1) fail(`(k) ${vp.width}x${vp.height}: the pet's picture is ${sizes[0]}px for a baby and ${sizes[1]}px grown`);
    }

    // (l) the tab row on a phone: all six in view, none under 44 px; each tab's picture is its tile's
    for(const vp of [{ width:320, height:568 }, { width:360, height:800 }, { width:393, height:852 }, { width:412, height:915 }, { width:820, height:1180 }, IPAD]){
      ({ ctx, p } = await open(vp, 'ball', false));
      await tap(p, '#h-shop');
      const tiles = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.shophub .item')].map(b => [b.dataset.t, b.querySelector('.art').innerHTML])));
      for(const id of ['cards', 'slime']){
        await tap(p, `.shophub .item[data-t="${id}"]`);
        const t = await p.evaluate(() => { const row = document.querySelector('.shoptabs'), rr = row.getBoundingClientRect();
          return [...row.querySelectorAll('button')].map(b => { const r = b.getBoundingClientRect(); return { t:b.dataset.t, w:Math.round(r.width), h:Math.round(r.height), seen:r.left >= rr.left - 1 && r.right <= rr.right + 1 && r.right <= innerWidth && r.left >= 0, pic:b.innerHTML }; }); });
        t.forEach(x => { if(!x.seen || x.w < 44 || x.h < 44) fail(`(l) ${vp.width}x${vp.height} ${id}: the ${x.t} tab ${x.w}x${x.h}${x.seen ? '' : ', not in view'}`); });
        const tab = Object.fromEntries(t.map(x => [x.t, x.pic]));
        if(!/class="help"/.test(tab.power) || !/M9 18h6/.test(tab.power) || !/M9 18h6/.test(tiles.power)) fail(`(l) the aids tab's picture is not its tile's bulb`);
        if(!/class="port"/.test(tab.ship) || !/class="port"/.test(tiles.ship)) fail(`(l) the ship tab's picture is not its tile's porthole`);
        if(vp.width === 320) await p.screenshot({ path:path.join(OUT, `320-tabs-${id}.png`) });
        await tap(p, '#back');
      }
      await ctx.close();
    }

    // (n) a tablet's hub in view, the packs' rows, the wardrobe's three states, the star on yellow
    for(const vp of [{ width:820, height:1180 }, IPAD, IPAD_SMALL, { width:600, height:960 }]){
      ({ ctx, p } = await open(vp, 'ball', false)); await tap(p, '#h-shop'); await p.evaluate(() => document.fonts.ready);
      const low = await p.evaluate(() => Math.round(Math.max(...[...document.querySelectorAll('.shophub .item')].map(b => b.getBoundingClientRect().bottom)) - innerHeight));
      if(low > 0) fail(`(n) ${vp.width}x${vp.height}: the hub's last tiles end ${low}px under the screen`);
      await ctx.close();
    }
    for(const vp of [{ width:320, height:568 }, { width:393, height:852 }, IPAD]){
      ({ ctx, p } = await open(vp, 'ball', false)); const sz = `${vp.width}x${vp.height}`;
      const n = await p.evaluate(async () => { const o = {}; shop('cards'); await document.fonts.ready;
        const rows = [...document.querySelectorAll('.packbtn')]; o.rows = rows.length; o.tall = Math.round(Math.max(...rows.map(r => r.getBoundingClientRect().height)));
        S.stars = 60; const all = [], YEL = 'rgb(255, 201, 60)', MINT = 'rgb(56, 216, 143)';
        for(const t of ['robi', 'ship', 'cards', 'power']){ shop(t); all.push(...[...document.querySelectorAll('.sitem, .shrow, .packbtn, .prow')].map(b => { const m = b.querySelector('.mini'), tag = b.querySelector('.ptag, .prow .btn'), bar = b.querySelector('.nbar i'), S1 = getComputedStyle(b);
          let dim = 1, flt = 0; for(const e of [b, m].filter(Boolean)){ dim *= +getComputedStyle(e).opacity; flt += getComputedStyle(e).filter !== 'none' ? 1 : 0; }
          return { t, dim:dim < 1 || flt > 0, cost:tag ? +tag.textContent.match(/\d+/)[0] : 0, yellow:!!tag && getComputedStyle(tag).backgroundColor === YEL, bar:bar ? parseFloat(bar.style.width) : null, tick:!!b.querySelector('.otick'), mint:S1.boxShadow.includes(MINT) }; })); }
        const can = all.filter(x => x.cost && x.cost <= 60), near = all.filter(x => x.cost > 60), own = all.filter(x => !x.cost);
        o.kinds = [can.length, near.length, own.length]; o.dim = all.filter(x => x.dim).length; o.can = can.filter(x => !x.yellow || x.bar != null || x.tick || x.mint).length;
        o.near = near.filter(x => x.yellow || x.bar == null || Math.abs(x.bar - 6000/x.cost) > 1 || x.tick || x.mint).length; o.own = own.filter(x => !x.tick || !x.mint).length;
        S.stars = 900; const star = []; for(const t of ['cards', 'robi', 'power', 'ship']){ shop(t); star.push(...document.querySelectorAll('.packbtn .pc, .sitem.can .cost, .prow .btn-sun')); }
        o.star = star.length; o.emoji = star.filter(e => /⭐/.test(e.textContent) || !e.querySelector('.price svg')).length; return o; });
      if(n.rows !== 7 || n.tall >= 70) fail(`(n) ${sz}: ${n.rows} packs, the tallest row ${n.tall}px`);
      if(n.can || n.near || n.own || n.dim || n.kinds.some(x => !x)) fail(`(n) ${sz}: the shelves' three states: ` + JSON.stringify(n));
      if(!n.star || n.emoji) fail(`(n) ${sz}: ${n.emoji} of ${n.star} prices on yellow with no dark star`);
      await ctx.close();
    }

    // (o) a tablet on its side: the full width, nothing cut
    for(const vp of [IPAD_SIDE, { width:1024, height:650 }, { width:960, height:520 }, { width:1440, height:900 }]){
      ({ ctx, p } = await open(vp, 'ball', false)); const sz = `${vp.width}x${vp.height}`;
      await p.evaluate(() => { PATH.slice(0, 6).forEach(n => { S.done[n.id] = true; }); ALLWORDS.slice(0, 30).forEach(w => { S.words[w.en] = { s:2, due:today(), up:'' }; }); placeDue = () => false; });      // (the map, not Robi's tower)
      for(const s of ["hub('tour')", 'shopHub()', 'englishMap()', 'mathMap(3)', "shop('cards')", "shop('robi')", "shop('ship')", "shop('pet')", "shop('power')", 'slimeLab()', 'teamScreen()', 'shelfScreen()', 'creatureHome()', "album('words')", "album('stickers')"]){
        const r = await p.evaluate(async s => { document.querySelectorAll('.overlay').forEach(o => o.remove()); (0, eval)(s); await document.fonts.ready; await new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)));
          const W = innerWidth, H = innerHeight, box = document.querySelector('.hub,.shophub,.wmap,.sl-wrap,.panel'), kids = [...box.querySelectorAll('*')].map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width && r.height), out = [];
          if(document.documentElement.scrollWidth > W) out.push('the page scrolls sideways');
          const main = kids.filter(([e]) => !e.closest('svg')); if(Math.min(...main.map(([, r]) => r.left)) > W*.12 || Math.max(...main.map(([, r]) => r.right)) < W*.88) out.push('does not reach both sides');
          for(const [e, r] of kids) if(e.matches('button') && (r.left < -1 || r.right > W + 1)) out.push('cut: ' + e.className);
          if(box.matches('.hub,.shophub')){ if(box.scrollHeight > box.clientHeight + 1 && !box.matches('.hub')) out.push('scrolls'); for(const [e, r] of kids) if(e.matches('button') && r.bottom > H + 1) out.push('under the screen: ' + e.className);
            const b = kids.filter(([e]) => e.matches('.go,.door,.shopbtn,.item')); b.forEach(([x, q], i) => b.slice(i + 1).forEach(([y, w]) => { if(q.left < w.right - 1 && w.left < q.right - 1 && q.top < w.bottom - 1 && w.top < q.bottom - 1) out.push(x.className + ' lies on ' + y.className); })); }
          return out; }, s);
        if(r.length) fail(`(o) ${sz} ${s}: ${[...new Set(r)].slice(0, 4).join('; ')}`);
      }
      await ctx.close();
    }

    // (m) the open tab does nothing: the screen and its Back stay
    ({ ctx, p } = await open({ width:393, height:852 }, 'ball', false));
    await p.evaluate(() => { S.crea = S.crea || {}; CREA.forEach(c => { S.cards[c.id] = 1; S.crea[c.id] = 0; }); S.slime = { jar:{}, made:[{ cr:CREA[0].id, magic:[], seed:1, rot:0 }] }; save(); });
    await tap(p, '#h-shop'); await tap(p, '.shophub .item[data-t="cards"]');
    await tap(p, '.shoptabs .on'); expectPart(await at(p), 'cards', '(m) the open cards tab, tapped');
    await tap(p, '#back'); if((await at(p)).scr !== 'hub') fail('(m) Back after tapping the open cards tab did not lead to the hub');
    await tap(p, '.shophub .item[data-t="cards"]'); await p.evaluate(() => creatureHome()); await p.waitForTimeout(150);
    if(!await p.$('.crshelfbtn')) fail('(m) no slime-lab button in the creatures\' home');
    else {
      await tap(p, '.crshelfbtn'); expectPart(await at(p), 'slime', '(m) the slime lab from the creatures\' home');
      await tap(p, '.shoptabs .on'); expectPart(await at(p), 'slime', '(m) the open slime tab, tapped');
      await tap(p, '#back'); w = await at(p); if(w.title !== 'בית היצורים') fail('(m) Back after tapping the open slime tab: ' + JSON.stringify(w));
    }
    await ctx.close();
  } catch(e) { fail('the run stopped: ' + e.message.split('\n')[0]); }
  await browser.close();
  console.log(fails ? `${fails} failed` : 'shop hub ok');
  if(fails) process.exitCode = 1;
})();
