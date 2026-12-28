/* Words that can be read, on every screen outside the lessons (the lessons' own check: scenes.js).
   (a) contrast: at least 4.5 to 1 (3 to 1 for large words: 24 px, or 18.66 px and bold), measured on the picture itself: the screen is drawn
       once more with its words left out, and the colour under every word is read from there (a gradient, a landscape, a dimmed world too)
   (b) size: at least 14 px for what a child reads, 12 px for the small details of a card in the album and for the parents' zone
   (c) no yellow star on a yellow pill: a price's star is drawn dark
   (d) every quiet button (not the green, the yellow, the red) stands out from what is behind it: its fill or its edge, 3 to 1
   What cannot be used yet (a disabled button) is let off (a).
   Usage: node contrast.js [screen,screen]   (all: list what is there, not only what is wrong)   (prints "contrast ok" when every check passes) */
const path = require('path');
const { chromium } = require('playwright'), { touch, IPAD, IPAD_SIDE } = require('./lib/device.js');
const GAME = 'file://' + path.join(process.env.ROBI || path.join(__dirname, '..', 'robi'), 'index.html');
const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
let fails = 0; const seen = new Set();
const fail = (m, key) => { if(key && seen.has(key)) return; if(key) seen.add(key); fails++; console.error('FAIL', m); };

/* one child with a little of everything: some cards, a pet, a few stars (some things can be bought and some not yet) */
const seed = () => { localStorage.clear();
  const q = newProfile({ name:'נועה', gender:'f', grade:3, stars:55, pet:{ type:'fox', xp:30, name:'שועלי' }, tips:{ tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true, v143:true, cele:true, chooser:true, flip:true, goldx:true, mtabs:true } });
  q.fav = 'ball'; q.visits = 3; q.eng = { lv:1, sk:0, pl:1, by:'test', at:Date.now(), f:[1, -1, -1] }; q.cardsV2 = true; q.power = { hint:3, half:1, double:0 };
  q.owned.hat = ['none', 'cap']; q.owned.color = ['blue', 'green']; q.owned.ship = SHIP.slice(0, 2).map(x => x.id);
  CARDS.filter((c, i) => i % 5 === 0).slice(0, 24).concat(LEGENDS.slice(0, 6)).forEach(c => { q.cards[c.id] = 1; });
  PATH.slice(0, 9).forEach(n => { q.done[n.id] = true; }); UNITS.slice(0, 4).flatMap(u => u.words).forEach((w, i) => { q.words[w.en] = { s:1 + i % 5, n:2, due:Date.now() + 1e8 }; });
  q.stickers = { hello:true, 'abc-0':true }; q.math.stickers = { g3a:true }; q.league = { lvl:2, cups:1 }; Object.assign(q.tips, coachMarks());
  const two = newProfile({ name:'איתי', gender:'m', grade:1, stars:12, color:'green', tips:Object.assign({}, q.tips) });
  STORE = { profiles:[q, two], cur:q.id }; S = q; save(); };
const RESET = "document.querySelectorAll('.overlay,.tour,.tour-tip,.toast').forEach(o => o.remove()); L = null; S = STORE.profiles[0]; STORE.cur = S.id;";
const end = "{ const n = PATH.find(x => x.id === 'animals-0'); runEnglish(n); L.items = L.items.slice(0, 1); L.scored = 8; L.firstOk = L.stars = 8; L.res = {}; n.idx.map(i => unitOf(n).words[i]).forEach(v => { L.res[v.en] = true; }); L.i = 1; englishFinish(L); }";
const SCREENS = {
  splash:'splash()', 'the new child form':'splash(); profileForm()', home:"hub('tour')", 'the favourites':"hub('tour'); favChooser()",
  'the English map':'englishMap()', 'the whole road':"PATH.concat(PATH2).forEach(n => { S.done[n.id] = true; }); S.eng.lv = 3; englishMap()", 'the maths map':'mathMap(3)', 'the maths map, open':'mathPath(3).forEach(n => { S.math.done[n.id] = true; }); mathMap(3)', 'grade 5':'mathMap(5)',
  shop:'shopHub()', cards:"shop('cards')", outfits:"shop('robi')", ship:"shop('ship')", pet:"shop('pet')", eggs:"S.pet = null; shop('pet')", 'one more egg':"shop('pet'); document.getElementById('newegg').click()", aids:"shop('power')", 'aids, no stars':"S.stars = 3; shop('power')", slime:'slimeLab()', 'a slime colour':"slimeLab(); document.querySelector('.sl-chip.locked').click()",
  team:'teamScreen()', shelf:'shelfScreen()', creatures:'creatureHome()', 'a card':"shop('cards'); showCard(CARDS.find(c => S.cards[c.id] && c.leg), () => {})", 'a card of an old series':"shop('cards'); showCard(CARDS.find(c => S.cards[c.id] && c.s === 'myth'), () => {})", 'a card to buy':"shop('cards'); showCard(CARDS.find(c => !S.cards[c.id] && c.r === 1), () => {})", 'a pack':"S.stars = 90; shop('cards'); openPack(false, () => {}, 'ball')",
  words:"album('words')", stickers:"album('stickers')", 'maths stickers':"album('math')", 'the end of a lesson':end, 'the gold sheet':"hub('tour'); goldSheet(() => {})", 'the break':"hub('tour'); breakTime(() => {})", 'the full game':"hub('tour'); paidSheet()",
  "the parents' gate":"hub('tour'); parentGate(true)", "parents: progress":"PSEC = 'prog'; parents()", "parents: settings":"PSEC = 'set'; parents()", tour:"hub('tour'); tourRun('replay')" };

/* the words in view: where, their colour as painted (see-through parents and a dimming filter counted), size and weight; and the buttons */
const list = () => {
  document.getAnimations().forEach(a => { try{ const t = a.effect.getComputedTiming(); if(t.iterations === Infinity) a.cancel(); else a.finish(); }catch(e){} });
  const fx = document.getElementById('fx'); if(fx) fx.innerHTML = '';
  const css = getComputedStyle, tops = [...document.querySelectorAll('.overlay')], over = document.querySelector('.tour') || tops[tops.length - 1], root = over || document.getElementById('app');
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently:true }); cv.canvas.width = cv.canvas.height = 1;
  const paint = (c, f) => { cv.clearRect(0, 0, 1, 1); cv.filter = f || 'none'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); cv.filter = 'none'; const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const words = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), PIC = /[\p{Extended_Pictographic}\u200d\ufe0f\u20e3\s\u{1f3fb}-\u{1f3ff}]/gu;
  const clip = (r, e) => { let b = { l:Math.max(0, r.left), t:Math.max(0, r.top), r:Math.min(innerWidth, r.right), b:Math.min(innerHeight, r.bottom) };
    for(let p = e; p && p !== document.body; p = p.parentElement){ const o = css(p); if(o.overflowX === 'visible' && o.overflowY === 'visible') continue; const q = p.getBoundingClientRect(); b = { l:Math.max(b.l, q.left), t:Math.max(b.t, q.top), r:Math.min(b.r, q.right), b:Math.min(b.b, q.bottom) }; } return b; };
  const path = e => { const o = []; for(let p = e; p && p !== root && o.length < 3; p = p.parentElement){ const c = typeof p.className === 'string' ? p.className.trim().split(/\s+/).filter(Boolean).slice(0, 3).join('.') : ''; o.unshift(p.tagName.toLowerCase() + (c ? '.' + c : '')); } return o.join(' > '); };
  for(let n; (n = w.nextNode());){ const e = n.parentElement, t = n.textContent.replace(PIC, ''), star = n.textContent.includes('⭐'); if(!t && !star || e.closest('svg,.pce,.wname,[hidden]')) continue;
    const s = css(e), fs = parseFloat(s.fontSize); if(s.visibility === 'hidden' || !fs) continue; const g = document.createRange(); g.selectNodeContents(n);
    let op = 1, flt = ''; for(let p = e; p; p = p.parentElement){ const c = css(p); op *= +c.opacity; if(c.filter !== 'none' && /brightness|saturate|grayscale/.test(c.filter)) flt += ' ' + c.filter; } if(op < .02) continue;
    for(const r of g.getClientRects()){ const b = clip(r, e); if(b.r - b.l < 3 || b.b - b.t < r.height * .7) continue;
      const x = (b.l + b.r) / 2, y = (b.t + b.b) / 2, at = document.elementFromPoint(x, y); if(!at || !(at === e || e.contains(at) || at.contains(e))) continue;
      const c = paint(s.color, flt.trim()); words.push({ t:n.textContent.trim().slice(0, 22), only:!t, star, x:b.l, y:b.t, w:b.r - b.l, h:b.b - b.t, c:[c[0], c[1], c[2]], a:c[3] * op, fs, big:/^[★\s]+$/.test(n.textContent) || fs >= 23.9 || fs >= 18.6 && +s.fontWeight >= 700, off:!!e.closest(':disabled,.off,[disabled]'),
        low: e.closest('.parents,.gate') ? 12 : e.closest('.tcard') ? 12 : 14, p:path(e) }); break; } }
  const btns = [...root.querySelectorAll('.btn,.sl-btn')].filter(e => !e.disabled && !e.matches('.btn-go,.btn-sun,.save,.danger') && css(e).visibility !== 'hidden').map(e => { const r = e.getBoundingClientRect(), b = clip(r, e.parentElement); return b.b - b.t < r.height - 1 || b.r - b.l < r.width - 1 || !r.width ? null : { t:e.textContent.trim().slice(0, 22), x:r.left, y:r.top, w:r.width, h:r.height, p:path(e) }; }).filter(Boolean);
  return { words, btns, vw:innerWidth };      // (a tablet's page is drawn larger than it is laid out)
};
const BLANK = '*,*::before,*::after{-webkit-text-fill-color:transparent!important;text-shadow:none!important;-webkit-text-stroke-color:transparent!important;caret-color:transparent!important} *{pointer-events:auto!important} .fx,#fx{pointer-events:none!important}';

/* in a page of its own: the picture without the words, and what is under each of them */
const measure = async ({ png, words, btns, vw }) => {
  const bmp = await createImageBitmap(await (await fetch('data:image/png;base64,' + png)).blob()), cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height;
  const g = cv.getContext('2d', { willReadFrequently:true }); g.drawImage(bmp, 0, 0); const D = g.getImageData(0, 0, cv.width, cv.height).data, W = cv.width, H = cv.height;
  const z = W / vw, px = (x, y) => { x *= z; y *= z; const i = (Math.min(H - 1, Math.max(0, Math.round(y))) * W + Math.min(W - 1, Math.max(0, Math.round(x)))) * 4; return [D[i], D[i + 1], D[i + 2]]; };
  const lum = d => { const [r, gg, b] = d.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * gg + .0722 * b; }, ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const hex = d => '#' + d.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const out = words.map(o => { const all = []; for(let y = o.y + 1; y < o.y + o.h - 1; y += 2) for(let x = o.x + 1; x < o.x + o.w - 1; x += 3){ const b = px(x, y); all.push([ratio(o.c.map((v, i) => v * o.a + b[i] * (1 - o.a)), b), ratio([255, 201, 60], b), b]); }
    all.sort((a, b) => a[0] - b[0]); const k = all[Math.floor(all.length * .15)] || [21, 21, [0, 0, 0]], y = all.map(a => a[1]).sort((a, b) => a - b)[Math.floor(all.length / 2)]; return { ...o, k:+k[0].toFixed(2), on:hex(k[2]), fg:hex(o.c), sun:y }; });
  const edge = btns.map(o => { let best = 0; const y = o.y + o.h / 2, inn = [[o.x + 1, y], [o.x + 5, y], [o.x + 10, y]], bg = px(Math.max(0, o.x - 5), y); for(const [x, yy] of inn) best = Math.max(best, ratio(px(x, yy), bg)); return { ...o, k:+best.toFixed(2), on:hex(bg) }; });
  return { words:out, btns:edge };
};

(async () => {
  const browser = await chromium.launch(), t0 = Date.now(), dec = await browser.newPage();
  const SIZES = [['360x640', { width:360, height:640 }, null], ['a tablet on its side', IPAD_SIDE, null], ['a tablet upright', IPAD, ['home', 'outfits', 'pet', 'cards', 'the English map']]];
  let count = 0;
  for(const [sz, vp, some] of SIZES){
    const ctx = await browser.newContext(touch(vp)); await ctx.addInitScript(() => { try{ speechSynthesis.getVoices = () => []; speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend({}), 20); }catch(e){} });
    const p = await ctx.newPage(); p.on('pageerror', e => fail(`${sz}: ${e.message}`)); await p.goto(GAME); await p.evaluate(seed); const saved = await p.evaluate(() => localStorage.getItem('robi-app-v2'));
    for(const [name, code] of Object.entries(SCREENS)){ if(some && !some.includes(name) || ONLY.length && ONLY[0] !== 'all' && !ONLY.includes(name)) continue;
      await p.evaluate(s => { STORE = JSON.parse(s); }, saved); await p.evaluate(RESET + code); await p.waitForTimeout(60); const st = await p.addStyleTag({ content:BLANK });
      // a long screen: piece by piece, down to its end (a long album's pieces look alike: six are enough)
      for(let step = 0; step < 6; step++){
        const o = await p.evaluate(list); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); const png = (await p.screenshot()).toString('base64'), m = await dec.evaluate(measure, { png, ...o }); count += m.words.length;
        for(const w of m.words){ const min = w.big ? 3 : 4.5, tag = `${name} (${sz}): "${w.t}" [${w.p}]`;
          if(!w.only && !w.off && w.k < min) fail(`${tag} contrast ${w.k}, ${w.fg} on ${w.on}`, name + w.p + 'k'); if(!w.only && w.fs < w.low - .05) fail(`${tag} is ${w.fs.toFixed(1)} px`, name + w.p + 's'); if(w.star && w.sun < 1.5) fail(`${tag} a yellow star on yellow`, name + w.p + 'y');
          if(ONLY[0] === 'all') console.log(w.k, w.fs, tag); }
        for(const b of m.btns) if(b.k < 3) fail(`${name} (${sz}): the button "${b.t}" [${b.p}] hardly stands out: ${b.k} on ${b.on}`, name + b.p + 'b');
        const more = await p.evaluate(() => { const all = [...document.querySelectorAll('.overlay')], over = all[all.length - 1], root = over ? over.querySelector('.sc-box') || over : document.querySelector('.splash,.panel,.map,.sl-wrap,.parents'); if(!root || document.querySelector('.tour') || root.scrollTop + root.clientHeight >= root.scrollHeight - 4) return false; root.style.scrollBehavior = 'auto'; root.scrollTop += root.clientHeight * .8; return true; });
        if(!more) break; }
      await st.evaluate(e => e.remove()); }
    await ctx.close(); }
  await browser.close();
  console.log(fails ? `${fails} problems` : 'contrast ok', `(${count} pieces of text, ${Math.round((Date.now() - t0) / 1000)} s)`); process.exitCode = fails ? 1 : 0;
})();
