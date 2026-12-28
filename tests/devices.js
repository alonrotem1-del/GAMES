// Design audit: capture the main screens at several phone/tablet sizes and flag horizontal overflow or clipped text.
const GAME = 'file://' + require('path').join(__dirname, '..', 'robi', 'index.html');
const { chromium } = require('playwright'), { touch, IPAD, IPAD_SIDE } = require('./lib/device.js');
const OUT = require('path').join(__dirname, 'out', 'devices'); require('fs').mkdirSync(OUT, {recursive:true});
const SIZES = { small:{width:360,height:640}, phone:{width:405,height:760}, big:{width:412,height:915}, tablet:{width:800,height:1280}, ipad:IPAD, ipadside:IPAD_SIDE, ipadapp:{width:1180,height:820,screen:{width:1180,height:820}} };      // ipadapp: opened from its icon, with no bars of the browser
const SCREENS = {
  '01-profiles': async p => { await p.evaluate(()=>splash()); },
  '02-hub':      async p => { await p.click('.pbtn'); await p.waitForSelector('.hub'); },
  // (a child of grade 3 from before the tower: the home screen's card is Robi's tower, 02-hub; here it is climbed, so the English door opens the map)
  '03-en-map':   async p => { await p.evaluate(()=>{ S.eng = { lv:1, sk:0, pl:1, by:'test', at:Date.now(), f:[1,-1,-1] }; englishMap(); }); },
  '04-math-map': async p => { await p.evaluate(()=>mathMap()); },
  '05-en-card':  async p => { await p.evaluate(()=>runEnglish(PATH.find(n=>n.id==='animals-0'))); },
  '06-kick':     async p => { await p.evaluate(()=>{ L.items=[{t:'kick', w:UNITS[2].words[0], prefer:UNITS[2].words.slice(0,4)}]; L.i=0; nextItem(); }); },
  '07-math':     async p => { await p.evaluate(()=>{ L=null; runMath(mathPath(3)[3]); }); },
  // "חנות ואוספים": the home button's screen of six tiles, then its parts, each with the shop's one tab row (the slime lab too: 13-slime)
  '07b-shophub': async p => { await p.evaluate(()=>{ L=null; hub(); }); await p.click('#h-shop'); await p.waitForSelector('.shophub'); },
  '08-cards':    async p => { await p.evaluate(()=>{ L=null; shop('cards'); }); },
  '09-ship':     async p => { await p.evaluate(()=>shop('ship')); },
  '10-pet':      async p => { await p.evaluate(()=>shop('pet')); },
  '11-team':     async p => { await p.evaluate(()=>teamScreen()); },
  '12-parents':  async p => { await p.evaluate(()=>parents()); },
  '13-slime':    async p => { await p.evaluate(()=>slimeLab()); },
  '14-creatures': async p => { await p.evaluate(()=>creatureHome()); },
  // Robi's tour, as the parents' "?" replays it across the real screens (steps 1, 3, 5, 9 and 13), and the team tip
  '15-tour1':    async p => { await p.evaluate(()=>{ hub(); tourRun('replay'); }); },
  '16-tour3':    async p => { await tourNext(p, 2); },
  '17-tour5':    async p => { await tourNext(p, 2); },
  '18-tour9':    async p => { await tourNext(p, 4); },
  '19-tour13':   async p => { await tourNext(p, 4); },
  '20-team-tip': async p => { await p.evaluate(()=>{ tourClose(); delete S.tips.team; teamScreen(); }); },
  // Robi's first-time line over an exercise, with the hand: a word to hear (English) and a sum to type (maths)
  '21-coach-listen': async p => { await p.evaluate(()=>{ L=null; hub(); delete S.tips['c.listen']; runEnglish(PATH.find(n=>n.id==='animals-0')); L.items=[{t:'listen', w:UNITS[2].words[0], n:3, prefer:UNITS[2].words.slice(0,4)}]; L.i=0; nextItem(); }); },
  '22-coach-num':    async p => { await p.evaluate(()=>{ L=null; delete S.tips['c.num']; SK['t.num'] = Object.assign({}, SK['g1.add10'], { id:'t.num', gen:()=>num('כמה זה?', '2 + 3 = ?', 5) });
                       runLesson({ id:'t.node', grade:1, kind:'learn' }, [{ t:'math', skill:'t.num', lvl:1 }], { finish:()=>hub(), back:()=>hub() }); }); },
  // English level 2 (english-levels.js), chosen by a parent: the one road at its start, its new exercises, a sounds stage's first card,
  // and the parents' level control. The level is taken away again at the end, so the screens after these are as before
  '23-en-map-l2':  async p => { await p.evaluate(()=>{ L=null; S.eng = { lv:2, sk:0, pl:1, by:'parent' }; englishMap(); }); },
  '24-read':       async p => { await p.evaluate(()=>{ runEnglish(PATH2[0]); L.items=[{t:'read', w:UNITS2[0].words[1], prefer:UNITS2[0].words.slice(0,4)}]; L.i=0; nextItem(); }); },
  '25-sound':      async p => { await p.evaluate(()=>{ L.items=[{t:'sound', w:WORDMAP.get('cheese')}]; L.i=0; nextItem(); }); },
  '26-spell':      async p => { await p.evaluate(()=>{ L.items=[{t:'spell', w:WORDMAP.get('pencil')}]; L.i=0; nextItem(); }); },
  '27-order':      async p => { await p.evaluate(()=>{ const w = WORDMAP.get('firefighter'); L.items=[{t:'order', w, text:frameOf(w)}]; L.i=0; nextItem(); }); },
  '28-snd-intro':  async p => { await p.evaluate(()=>{ L.items=[{t:'intro', words:['cat','map','van'].map(x=>WORDMAP.get(x)), snd:0, noStar:true}]; L.i=0; nextItem(); }); },
  '29-parents-level': async p => { await p.evaluate(()=>{ L=null; PSEC='set'; parents(); document.querySelector('.lv-row').scrollIntoView(); delete S.eng; save(); }); },
};
const tourNext = async (p, n) => { for(let i=0;i<n;i++){ await p.click('.tour-next'); await p.waitForTimeout(120); } };
/* every one-time mark of Robi's tour, tips and first-time lines: the screens are seen as a child who saw them all (the tour has its own screens above, and tests/tour.js) */
const TIPS = { tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true, v143:true, cele:true, chooser:true, flip:true };
/* A name of 64 letters with no space (NAME_MAX: some keyboards pass the form's 16, and codes and old saves bring long names) and 4-digit stars,
   on every screen that shows the name: it wraps, or ends in … in the top bar, inside its own box. */
const LONG = 'א'.repeat(64);
const LONG_SCREENS = {
  'profiles': async p => { await p.evaluate(()=>splash()); },
  'hub':      async p => { await p.click('.pbtn'); await p.waitForSelector('.hub'); },
  'fav':      async p => { await p.evaluate(()=>favChooser()); },
  'math-map': async p => { await p.evaluate(()=>mathMap(S.grade===1?2:1)); },
  'parents':  async p => { await p.evaluate(()=>{ PSEC='prog'; parents(); }); },
  'settings': async p => { await p.evaluate(()=>{ PSEC='set'; parents(); }); },
  'reset':    async p => { await p.click('#reset'); },
  'move':     async p => { await p.evaluate(async ()=>{ const c = await progressCode(); PSEC='move'; parents(); const x = document.getElementById('xfer');
                x.querySelector('[data-x="in"]').value = c; x.querySelector('[data-x="get"]').click(); }); },
  'slime':    async p => { await p.evaluate(()=>slimeLab()); },
};
/* measured against the device width: a phone page that is too wide gets a wider layout, so innerWidth alone hides it (a tablet's page is laid out
   at the width the game asked for, core.js fitScreen) */
const spill = ([vw, part]) => { const out = [], de = document.documentElement, ask = /width=(\d+)/.exec(document.querySelector('meta[name=viewport]').content), W = ask ? +ask[1] : vw;
  if(de.scrollWidth > W + 1) out.push(`the page scrolls sideways by ${de.scrollWidth - W}px`);
  document.querySelectorAll('#app .panel').forEach(el=>{ if(el.scrollWidth > el.clientWidth + 1) out.push(`a panel scrolls sideways by ${el.scrollWidth - el.clientWidth}px`); });
  const tw = document.createTreeWalker(document.getElementById('app'), NodeFilter.SHOW_TEXT);
  for(let n; (n = tw.nextNode()); ){ if(!n.data.includes(part)) continue;
    let el = n.parentElement; while(el.parentElement && getComputedStyle(el).display === 'inline') el = el.parentElement;
    if(el.closest('[hidden]') || !el.getClientRects().length) continue;
    const cs = getComputedStyle(el), r = el.getBoundingClientRect(), cut = cs.textOverflow === 'ellipsis' && cs.overflowX === 'hidden';
    if((!cut && el.scrollWidth > el.clientWidth + 2) || r.left < -1 || r.right > W + 1) out.push(`the name spills out of ${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`); }
  document.querySelectorAll('.hud > *').forEach(el=>{ const r = el.getBoundingClientRect(); if(r.left < -1 || r.right > W + 1) out.push(`the top bar does not fit: #${el.id || el.className} at ${Math.round(r.left)}..${Math.round(r.right)}`); });
  return [...new Set(out)]; };
/* the maths tracks at 320, 360 and 412 px: the grade-ב׳ map on both tabs, the clock and shapes pictures, and the hub's "continue" line.
   The child: grade ב׳, the warm-up done and one numbers stage, so "continue" goes to shapes */
const MATH_SIZES = { w320:{width:320,height:568}, w360:{width:360,height:740}, w412:{width:412,height:915} };
const item = (sk, lvl) => async p => { await p.evaluate(([sk, lvl])=>{ L=null; runLesson({ id:'t.'+sk, kind:'mlearn', grade:+sk[1], skill:sk, unit:MUNITS[+sk[1]][0] },
  [{ t:'math', skill:sk, lvl, key:sk, lo:1 }], { finish:()=>hub(), back:()=>hub(), restart:()=>{} }); }, [sk, lvl]); };
const MATH_SCREENS = {
  'hub':      async p => { await p.evaluate(()=>{ L=null; S.lastSubj='ma'; hub(); }); },
  'map-num':  async p => { await p.evaluate(()=>{ MTAB[S.id+':2']='num'; mathMap(2); }); },
  'map-geo':  async p => { await p.evaluate(()=>{ MTAB[S.id+':2']='geo'; mathMap(2); }); },
  'time2':    item('g2.time', 2),
  'dur1':     item('g2.dur', 1),
  'dur2':     item('g2.dur', 2),
  'solid2':   item('g2.solid', 2),
  'comp':     item('g4.comp', 1),
  'shophub':  async p => { await p.evaluate(()=>{ L=null; hub(); shopHub(); }); },
  'slime':    async p => { await p.evaluate(()=>{ shopHub(); slimeLab(); }); },
  'robi':     async p => { await p.evaluate(()=>shop('robi')); },
};
/* a grade-א׳ picture on small and big phones and on an iPad in Safari, held both ways (the bars take part of the screen): a rod is ten cubes, as
   high as ten single ones, and the apples stand in the order of the sum, the plus never alone at the end of a row */
const PIC_SIZES = { w320:{ viewport:{width:320,height:568} }, w390:{ viewport:{width:390,height:664} }, w393:{ viewport:{width:393,height:851} },
  ipad:{ viewport:{width:820,height:1086}, screen:{width:820,height:1180} }, ipadl:{ viewport:{width:1180,height:726}, screen:{width:1180,height:820} }, ipadapp:{ viewport:{width:1180,height:820}, screen:{width:1180,height:820} } };
const pictures = () => { const out = [], box = e => e.getBoundingClientRect(), node = { id:'t', kind:'mlearn', grade:1, skill:'t.pic', unit:MUNITS[1][0] };
  const show = p => { L = null; SK['t.pic'] = { id:'t.pic', name:'ציור', icon:'🧊', gen:() => p }; runLesson(node, [{ t:'math', skill:'t.pic', lvl:1, key:'t.pic', lo:1 }], { finish:()=>{}, back:()=>{}, restart:()=>{} }); };
  for(const [t, o] of [[4, 2], [9, 9]]){ show(num('כמה קוביות יש בסך הכול?', null, t*10+o, { vis:visBlocks(t, o), hint:'x', sol:['x'] }));
    const ten = [...document.querySelectorAll('.blocks .ten')], one = [...document.querySelectorAll('.blocks .one')];
    if(ten.length !== t || one.length !== o) out.push(`${t}${o}: ${ten.length} rods and ${one.length} cubes`);
    ten.forEach(r => { const cells = [...r.children], k = box(r).height / box(one[0]).height; if(cells.length !== 10 || cells.some(c => Math.abs(box(c).height - box(one[0]).height) > .5) || Math.abs(k - 10) > .3) out.push(`${t}${o}: a rod of ${cells.length} cells, ${k.toFixed(2)} cubes high`); }); }
  for(const [a, b] of [[6, 3], [1, 7], [5, 5], [8, 2], [2, 8]]){ show(Object.assign(num('כמה זה?', `${a} + ${b} = ?`, a+b), { vis:visDots(a, b, '🍎', 0, '🍏'), hint:'x', sol:['x'] }));
    const g = [...document.querySelectorAll('.vdots .dg')], i = g.map(x => x.children.length), r = g.map(box), plus = box(document.querySelector('.vdots b'));
    const first = r[0].left < r[1].left - 1 || r[0].bottom <= r[1].top + 1;      // the first number's group is on the left, or above when the row wraps
    if(i.join() !== [a, b].join() || !first) out.push(`${a} + ${b}: the apples show ${i.join(' + ')}${first ? '' : ', the other way round'}`);
    if(plus.right > r[1].left + 1 || plus.top > r[1].bottom || plus.bottom < r[1].top) out.push(`${a} + ${b}: the plus is not beside the second group`); }
  delete SK['t.pic']; L = null; hub(); return [...new Set(out)]; };
/* English level 3 (english-levels.js) at 320, 360 and 412 px (plan 16's 26-scenes and 27-story, numbered after level 2's shots): a girl of
   grade 5 on level 3 with the Hebrew under the English shown (the longest case), its first two worlds done so a story is next. The road with
   a story stage; a scene heard (where-0) and a count; a sentence read; the gap; Robi asks; true or false; a sentence built; a story heard
   first (three pictures, no text), then to read, plain, with a line's Hebrew and with all of it open, with and without Robi's first-time
   line; a story's question with its 📜 button and the story opened again; the story's celebration; the album */
const L3_SIZES = MATH_SIZES;
const l3item = it => async p => { await p.evaluate(it=>{ document.querySelectorAll('.overlay').forEach(o=>o.remove()); if(!L || L.node.lvl!==3) runEnglish(PATH3[7]);
  const S3 = id => S3MAP.get(id), w = it.w && S3(it.w); L.items=[Object.assign({}, it, w ? { w, key:'s.'+w.id } : {}, it.pics ? { opts:picOpts(w) } : {})]; L.i=0; nextItem(); }, it); };
const L3_SCREENS = {
  'l3-map':        async p => { await p.evaluate(()=>{ L=null; englishMap(); const b = document.querySelector('#map .wnode.cur'); b.scrollIntoView({ block:'center' }); }); },
  'l3-26-scenes':  l3item({ t:'listen', w:'where-0', pics:1 }),
  'l3-26b-count':  l3item({ t:'listen', w:'thereis-5', pics:1 }),
  'l3-read':       l3item({ t:'read', w:'where-4', pics:1 }),
  'l3-gap':        l3item({ t:'gap', w:'where-3' }),
  'l3-gap-wh':     l3item({ t:'gap', w:'wh-6' }),
  'l3-chat':       l3item({ t:'chat', w:'wh-4' }),
  'l3-tf':         l3item({ t:'yesno', tf:1, w:'iam-3', yes:true }),
  'l3-tf-long':    l3item({ t:'yesno', tf:1, w:'doing-3', yes:true }),      // a sentence in two lines
  'l3-order':      l3item({ t:'order', w:'past-1' }),
  'l3-27-hear':    async p => { await p.evaluate(()=>{ document.querySelectorAll('.overlay').forEach(o=>o.remove()); L=null; runEnglish(PATH3[6]); }); },
  'l3-27-story':   async p => { await p.evaluate(()=>{ L.i=1; nextItem(); }); },
  'l3-27a-he-story': async p => { await p.evaluate(()=>{ document.querySelectorAll('#stage .slhe')[1].click(); }); },
  'l3-27a-all-story': async p => { await p.evaluate(()=>{ document.querySelector('#stage .sheall').click(); }); },
  'l3-27b-story-mail': async p => { await p.evaluate(()=>{ L.items=[{ t:'story', story:5, noStar:true }]; L.i=0; nextItem(); }); },
  'l3-27c-story-coach': async p => { await p.evaluate(()=>{ delete S.tips['c.story']; L.items=[{ t:'story', story:2, noStar:true }]; L.i=0; nextItem(); }); },
  'l3-story-q':    async p => { await p.evaluate(()=>{ S.tips['c.story'] = true; const qs = buildStory(PATH3.find(n=>n.kind==='story' && n.group===3)); L.items=[qs.find(it=>it.t==='chat')]; L.i=0; nextItem(); }); },
  'l3-story-again': async p => { await p.click('#stage .ctxbtn'); },
  'l3-story-tf':   async p => { await p.evaluate(()=>{ document.querySelectorAll('.overlay').forEach(o=>o.remove()); const qs = buildStory(PATH3.find(n=>n.kind==='story' && n.group===4)); L.items=[qs.find(it=>it.t==='yesno')]; L.i=0; nextItem(); }); },
  'l3-story-cele': async p => { await p.evaluate(()=>{ document.querySelectorAll('.overlay').forEach(o=>o.remove()); L=null; runEnglish(PATH3[6]); L.items=L.items.slice(0,1); englishFinish(L); }); },
  'l3-album':      async p => { await p.evaluate(()=>{ document.querySelectorAll('.overlay').forEach(o=>o.remove()); L=null; album('stickers'); document.querySelector('.album .slot.got').scrollIntoView({ block:'center' }); }); },
};
/* Robi's tower (english-levels.js) at 320x568 and 393x851: a new girl of grade 5 (the longest lines: "לא יודעת", "מוכנה"), as the climb shows
   it: the home screen's card, the first card, the warm-up, floor 2's three questions with "don't know", the card between floors, floor 3's
   three (a missing word, a scene read, Robi asks), and the top. Its buttons are tapped as elements (a page click scrolls the stage first).
   Then the parents' settings with the "tower again" row (29-parents-level, above, shows the level note) */
const TOWER_SIZES = { w320:{width:320,height:568}, w393:{width:393,height:851} };
/* what a tower screen must show without scrolling: the card's button (the first card, between floors), "don't know" (a question), the
   continue button (the top); and every answer reachable */
const towerView = () => { const H = innerHeight, W = innerWidth, it = L && L.items[L.i], cel = document.querySelector('.celebrate'), out = [];
  const inView = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.top >= -1 && r.bottom <= H + 1 && r.left >= -1 && r.right <= W + 1; };
  if(cel){ const c = cel.querySelector('#cont'); if(!c || !inView(c)) out.push('the continue button is not in view'); return out; }
  if(!it) return ['no tower item'];
  if(it.t === 'placeintro' || it.t === 'floor'){ const b = document.querySelector('#stage .btn-go'); if(!b || !inView(b)) out.push('the card\'s button is not in view'); }
  else if(it.pl){ const b = document.querySelector('#pwbar .idk'); if(!b || !inView(b)) out.push('"don\'t know" is not in view');
    const st = document.getElementById('stage'), cs = [...st.querySelectorAll('.choice, .yn .btn')];
    if(!cs.length) out.push('no answers'); else if(cs.some(c => !inView(c)) && st.scrollHeight <= st.clientHeight + 1) out.push('an answer is out of reach'); }
  return out; };
/* sideways overflow and clipped text on the screen shown */
const overflow = () => { const W = innerWidth, out = []; const hasScrollParent = el => { for(let p=el.parentElement;p;p=p.parentElement){ const o=getComputedStyle(p).overflowX; if(o==='auto'||o==='scroll') return true; } return false; };
  if(document.documentElement.scrollWidth > W + 1) out.push(`the page scrolls sideways by ${document.documentElement.scrollWidth - W}px`);
  for (const el of document.querySelectorAll('#app *')) { const r = el.getBoundingClientRect(); if (!r.width || getComputedStyle(el).visibility==='hidden') continue;
    if ((r.right > W + 1 || r.left < -1) && !el.closest('.pitch,.ship2,#fx,.ballfly,.lscene') && !hasScrollParent(el)) out.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} x:${Math.round(r.left)}..${Math.round(r.right)}`);
    // (a name that ends in … on purpose, as in the top bar of a 320 px phone, is not clipped)
    if (el.children.length===0 && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow==='hidden' && getComputedStyle(el).textOverflow!=='ellipsis') out.push(`clipped ${el.tagName.toLowerCase()}.${[...el.classList].join('.')} "${el.textContent.slice(0,20)}"`); }
  return [...new Set(out)].slice(0,6); };
/* the shop's tab row (rewards.js shopTabs): how many rows and tabs, the open one, and whether it is in view */
const tabRow = () => { const rows = document.querySelectorAll('.shoptabs'), row = rows[0]; if(!row) return null;
  const on = row.querySelector('.on'), r = on && on.getBoundingClientRect(), b = row.getBoundingClientRect();
  return { rows:rows.length, n:row.querySelectorAll('button').length, on:on && on.dataset.t, seen:!!r && r.left >= b.left - 1 && r.right <= b.right + 1 }; };
/* the lines a text takes: the distinct tops of its boxes */
const lines = () => { const n = (el, from) => { const r = document.createRange(); if(from) r.selectNodeContents(el); else { r.setStart(el, 0); r.setEnd(el, el.length); }
    return new Set([...r.getClientRects()].filter(x=>x.width).map(x=>Math.round(x.top))).size; };
  const g = document.querySelector('#h-go small'), tabs = [...document.querySelectorAll('.mtabs button')];
  return { tabs: tabs.map(b=>[b.firstChild.textContent.trim(), n(b.firstChild)]),
    go: g && { text:g.textContent, lines:n(g, true), cut:g.scrollWidth > g.clientWidth + 1 || g.getBoundingClientRect().left < g.closest('button').getBoundingClientRect().left - 1 } }; };
/* Checks with no pictures, on the tightest sizes (an iPhone and an iPad in Safari too, with its bars; side is a low window of a tablet: a phone held so is asked to turn, scenes.js):
   the players' list with 0-8 children, every button of it reachable; the end of every kind of lesson, its buttons in view with no scrolling and a
   bonus drawn "+5", its plus on the left; on a phone, the start bubble inside the map at every stage of level 1, boy and girl, with its tail on the
   stage; the rocket never on the X; a third short answer in the middle; and on an iPad upright, a lesson, the maps and the home screen from edge to edge */
const TIGHT = { w320:{width:320,height:568}, w360:{width:360,height:640}, iphone:{width:390,height:664}, phone:{width:393,height:851}, side:{width:851,height:393,screen:{width:1180,height:820}}, ipad:IPAD, ipadside:IPAD_SIDE, ipadapp:{width:1180,height:820,screen:{width:1180,height:820}} };      // ipadapp: opened from its icon, with no bars of the browser
const listCheck = n => { const N = ['נועם','יעל','איתי','נועה-לי','בנימין','דני','אבשלום הגדול','מאיה'], keep = STORE.profiles;
  STORE.profiles = N.slice(0, n).map((name, i) => newProfile({ name, grade:1 + i % 6, stars:340 * i })); splash();
  const s = document.querySelector('.splash'), all = [...s.querySelectorAll('button')], bad = all.filter(b => { b.scrollIntoView({ block:'nearest' }); const r = b.getBoundingClientRect(); return r.top < -1 || r.bottom > innerHeight + 1 || r.left < -1 || r.right > innerWidth + 1; }).map(b => b.textContent.slice(0, 16));
  if(s.querySelectorAll('.pbtn:not(.add)').length < n) bad.push('only ' + s.querySelectorAll('.pbtn').length + ' children'); STORE.profiles = keep; return bad; };
const ENDS = {
  regular:  () => { runEnglish(PATH[17]); L.scored = 8; L.firstOk = 8; L.stars = 8; englishFinish(L); },
  first:    () => { delete S.tips.gift; delete S.tips.cele; S.stars = 0; S.done = {}; runEnglish(PATH[0]); L.scored = 8; L.firstOk = 7; L.stars = 7; englishFinish(L); },
  challenge:() => { const n = PATH.find(n => n.kind === 'challenge'); runEnglish(n); L.scored = 12; L.firstOk = 11; L.stars = 11; unitOf(n).words.forEach(w => L.res[w.en] = true); englishFinish(L); },
  grown:    () => { S.crea = {}; CREA.slice(0, 3).forEach(c => S.cards[c.id] = 1); runEnglish(PATH[17]); L.scored = 8; L.firstOk = 8; L.stars = 8; unitOf(PATH[17]).words.slice(0, 4).forEach(w => L.res[w.en] = true); creaEvolved.push({ c:CREA[0], from:1, to:2 }, { c:CREA[1], from:2, to:3 }); englishFinish(L); },
  gold:     () => { GOLD_NEXT = true; runEnglish(PATH[3]); GOLD_NEXT = false; L.scored = 8; L.firstOk = 8; L.stars = 8; englishFinish(L); },
  resumed:  () => { runEnglish(PATH[17]); L.scored = 8; L.firstOk = 8; L.stars = 8; L.paid = 5; englishFinish(L); },
  maths:    () => { const n = mathPath(2).find(n => n.kind === 'mchal'); runMath(n); L.scored = 8; L.firstOk = 8; L.stars = 8; L.mstat = {}; n.unit.skills.forEach(k => L.mstat[k] = { n:2, ok:2 }); mathFinish(L); },
  tower:    () => { S.eng = undefined; runPlace(); placeFinish(L); },
  // what the lesson has just opened: the two tracks of the maths map, and the end of the warm-up (with a sticker and a chip for each topic)
  opened:   () => { S.grade = 2; S.math.done = {}; CREA.slice(0, 3).forEach(c => S.cards[c.id] = 1); let last = null; for(const n of mathPath(2)){ S.math.done[n.id] = true; if(!mathState(2).gate){ last = n; delete S.math.done[n.id]; break; } } runMath(last); L.scored = 8; L.firstOk = 7; L.stars = 7; L.mstat = { [last.skill]:{ n:8, ok:7 } }; mathFinish(L); },
  warmed:   () => { S.grade = 2; S.math.done = {}; S.math.stickers = {}; const w = mathPath(2).filter(n => n.track === 'warm'), n = w.pop(); w.forEach(x => S.math.done[x.id] = true); runMath(n); L.scored = 8; L.firstOk = 8; L.stars = 8; L.mstat = {}; n.unit.skills.forEach(k => L.mstat[k] = { n:2, ok:2 }); mathFinish(L); },
};
const endCheck = () => { const o = document.querySelector('.celebrate'), out = []; if(!o) return ['no celebration'];
  o.querySelectorAll('#pk, #cont').forEach(b => { const r = b.getBoundingClientRect(); if(!r.width || r.top < 0 || r.bottom > innerHeight + 1 || r.left < 0 || r.right > innerWidth + 1) out.push(`"${b.textContent.trim().slice(0, 20)}" is at ${Math.round(r.top)}..${Math.round(r.bottom)} of ${innerHeight}`); });
  // the news of the lesson is over the buttons without scrolling; from an iPad's height up, "to teach the creature" is too (when no sticker, creature or parents' game stands before it)
  const foot = o.querySelector('.celefoot').getBoundingClientRect().top, over = (q, room) => { const e = o.querySelector(q), r = e && e.getBoundingClientRect(); if(r && (r.top < 0 || r.bottom > foot + room)) out.push(`"${e.textContent.trim().slice(0, 30)}" is under the buttons (${Math.round(r.bottom)}, they start at ${Math.round(foot)})`); };
  over('.opened', 4); if(innerHeight >= 720 && !o.querySelector('.sticker, .crevo, .coplay')) over('.teachbtn', 26);
  if(!o.querySelector('#cont') || o.scrollTop) out.push('no button, or already scrolled'); if(o.scrollWidth > o.clientWidth + 1) out.push('scrolls sideways');
  // the plus and the number beside it, as they are drawn
  const tw = document.createTreeWalker(o, NodeFilter.SHOW_TEXT); let k = 0; for(let n; (n = tw.nextNode()); ){ const m = /\+\d/.exec(n.data); if(!m) continue; k++; const x = (i) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return r.getBoundingClientRect().left; };
    if(x(m.index) >= x(m.index + 1)) out.push(`"${n.parentElement.textContent}" is drawn with its plus on the wrong side`); }
  if(!k) out.push('no bonus shown'); return out; };
const mapCheck = () => { const out = [], g0 = S.gender, d0 = S.done;
  for(const g of ['m', 'f']) for(let i = 0; i < PATH.length; i++){ S.gender = g; S.done = {}; PATH.slice(0, i).forEach(n => S.done[n.id] = true); englishMap();
    const b = document.querySelector('.startbub'), c = document.querySelector('.wnode.cur'); if(!b || !c){ out.push(`${g} ${PATH[i].id}: no bubble`); continue; }
    const r = b.getBoundingClientRect(), w = b.closest('.world').getBoundingClientRect(), n = c.getBoundingClientRect(), tail = r.left + r.width/2 + parseFloat(getComputedStyle(b).getPropertyValue('--tail') || 0), mid = n.left + n.width/2;
    if(r.left < w.left + 6 || r.right > w.right - 6) out.push(`${g} ${PATH[i].id}: the bubble is cut (${Math.round(r.left)}..${Math.round(r.right)} in ${Math.round(w.left)}..${Math.round(w.right)})`);
    if(Math.abs(tail - mid) > 14) out.push(`${g} ${PATH[i].id}: the tail is ${Math.round(tail - mid)}px off its stage`); }
  S.gender = g0; S.done = d0; return out.slice(0, 5); };
const lessonCheck = () => { const out = [], hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, R = s => document.querySelector(s).getBoundingClientRect();
  L = null; runLesson({ id:'t.mc', kind:'mlearn', grade:2, skill:'g2.time', unit:MUNITS[2][0] }, [{ t:'math', skill:'g2.time', lvl:1, lo:1 }], { finish:()=>{}, back:()=>{}, restart:()=>{} });
  const bar = document.querySelector('.bar').getBoundingClientRect(), x = R('#x'), rk = document.getElementById('rk'); rk.style.transition = 'none';
  for(const p of ['0%', '100%']){ rk.style.setProperty('--p', p); const r = rk.getBoundingClientRect(); if(hit(r, x)) out.push(`the rocket is on the X at ${p}`); if(r.left < bar.left - 14 || r.right > bar.right + 14) out.push(`the rocket leaves its bar at ${p}`); }
  // three short answers: the third is in the middle of its row
  const st = document.getElementById('stage'); st.innerHTML = ''; MATH_INPUT.mc(st, { type:'mc', opts:['3:00', '6:30', '9:15'], ans:0 }, ()=>{});
  const g = R('.choices'), cs = [...document.querySelectorAll('.choices .choice')].map(e => e.getBoundingClientRect()), d = cs.length === 3 ? Math.abs((cs[2].left + cs[2].right) / 2 - (g.left + g.right) / 2) : 99;
  if(cs.length !== 3 || cs[2].top > cs[0].top + 5 && d > 2) out.push(`the third answer is ${Math.round(d)}px off the middle`);
  return out; };
const fullCheck = () => { const out = [], w = s => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().width / innerWidth : 0; }, need = (what, s) => { if(w(s) < .93) out.push(`${what} takes ${Math.round(100 * w(s))}% of the width`); };
  if(innerWidth > 700) out.push(`the page is laid out ${innerWidth}px wide`); need('a lesson', '#stage'); L = null; englishMap(); need('the map', '#map'); hub(); need('the home screen', '.hub'); return out; };
(async () => {
  const browser = await chromium.launch(); const issues = [];
  for (const [sz, vp] of Object.entries(TIGHT)) {
    const ctx = await browser.newContext(touch(vp, { reducedMotion:'reduce' }));
    await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text=t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices=()=>[]; ss.speak=u=>setTimeout(()=>u.onend&&u.onend(),10); ss.cancel=()=>{}; } });
    const page = await ctx.newPage(); page.on('pageerror', e=>issues.push(`${sz}: pageerror ${e.message}`));
    await page.goto(GAME); await page.waitForTimeout(300);
    await page.evaluate(tips=>{ localStorage.clear(); const q = newProfile({name:'נועה', gender:'f', grade:2, stars:340, fav:'ball', pet:{type:'cat', xp:30}, tips:Object.assign({}, tips, coachMarks())}); q.visits = 3; STORE={profiles:[q],cur:q.id}; save(); }, TIPS);
    await page.reload(); await page.waitForTimeout(300); await page.click('.pbtn'); await page.waitForSelector('.hub'); const s0 = await page.evaluate(()=>JSON.stringify(S));
    for(let n = 0; n <= 8; n++) (await page.evaluate(listCheck, n)).forEach(b => issues.push(`${sz} players' list with ${n}: "${b}" cannot be reached`));
    if(sz !== 'side') for(const [name, end] of Object.entries(ENDS)){ await page.evaluate(s=>{ document.querySelectorAll('.overlay').forEach(o=>o.remove()); L=null; S=JSON.parse(s); STORE.profiles=[S]; }, s0);
      await page.evaluate(end); await page.waitForTimeout(name === 'first' ? 900 : 150); (await page.evaluate(endCheck)).forEach(b => issues.push(`${sz} the end of a lesson (${name}): ${b}`));
      if(name === 'challenge' || name === 'first') await page.screenshot({ path:`${OUT}/${sz}-end-${name}.png` }); }
    await page.evaluate(s=>{ document.querySelectorAll('.overlay').forEach(o=>o.remove()); L=null; S=JSON.parse(s); STORE.profiles=[S]; }, s0);
    // (with the animations on: the bobbing one is what once pushed the bubble aside)
    await page.emulateMedia({ reducedMotion:'no-preference' });
    if(/^(w320|w360|phone)$/.test(sz)) (await page.evaluate(mapCheck)).forEach(b => issues.push(`${sz} map: ${b}`));
    (await page.evaluate(lessonCheck)).forEach(b => issues.push(`${sz} lesson: ${b}`));
    if(sz === 'ipad') (await page.evaluate(fullCheck)).forEach(b => issues.push(`${sz}: ${b}`));
    await ctx.close();
  }
  for (const [sz, vp] of Object.entries(MATH_SIZES)) {
    const ctx = await browser.newContext({ viewport:vp, deviceScaleFactor:1, isMobile:true, hasTouch:true });
    await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text=t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices=()=>[]; ss.speak=u=>setTimeout(()=>u.onend&&u.onend(),10); ss.cancel=()=>{}; } });
    const page = await ctx.newPage(); page.on('pageerror', e=>issues.push(`${sz}: pageerror ${e.message}`));
    await page.goto(GAME); await page.waitForTimeout(300);
    await page.evaluate(tips=>{ localStorage.clear(); const q = newProfile({name:'אורי', gender:'m', grade:2, stars:40, fav:'ball', tips:Object.assign({}, tips, coachMarks())});
      mathPath(2).filter(n=>n.track==='warm').forEach(n=>q.math.done[n.id]=true); q.math.done[mathState(2, q).T.num[0].id] = true; q.lastSubj='ma';
      STORE={profiles:[q],cur:q.id}; save(); }, TIPS);
    await page.reload(); await page.waitForTimeout(400); await page.click('.pbtn'); await page.waitForSelector('.hub');
    for (const [name, go] of Object.entries(MATH_SCREENS)) {
      try { await go(page); } catch(e) { issues.push(`${sz} ${name}: ${e.message.split('\n')[0]}`); continue; }
      await page.waitForTimeout(500);
      (await page.evaluate(overflow)).forEach(b => issues.push(`${sz} ${name}: ${b}`));
      const ln = await page.evaluate(lines);
      ln.tabs.forEach(([t, n]) => { if(n !== 1) issues.push(`${sz} ${name}: the tab "${t}" takes ${n} lines`); });
      if(name==='slime' || name==='robi'){ const t = await page.evaluate(tabRow); if(!t || t.rows !== 1 || t.n !== 6 || t.on !== name || !t.seen) issues.push(`${sz} ${name}: the shop's tab row ${JSON.stringify(t)}`); }
      if(name==='hub' && (!ln.go || ln.go.text !== 'ממשיכים במסע · חשבון · צורות ומדידות' || ln.go.lines !== 1 || ln.go.cut)) issues.push(`${sz} hub: the continue line ${JSON.stringify(ln.go)}`);
      await page.screenshot({ path:`${OUT}/${sz}-math-${name}.png` });
    }
    await ctx.close();
  }
  for (const [sz, o] of Object.entries(PIC_SIZES)) {
    const ctx = await browser.newContext(Object.assign({ deviceScaleFactor:1, isMobile:true, hasTouch:true }, o));
    const page = await ctx.newPage(); page.on('pageerror', e=>issues.push(`${sz} pictures: pageerror ${e.message}`));
    await page.goto(GAME); await page.waitForTimeout(300);
    await page.evaluate(tips=>{ localStorage.clear(); const q = newProfile({name:'אורי', gender:'m', grade:1, fav:'ball', tips:Object.assign({}, tips, coachMarks())}); q.settings.heAudio = false; STORE={profiles:[q],cur:q.id}; save(); }, TIPS);
    await page.reload(); await page.waitForTimeout(300); await page.click('.pbtn'); await page.waitForSelector('.hub');
    (await page.evaluate(pictures)).forEach(b => issues.push(`${sz} pictures: ${b}`));
    await ctx.close();
  }
  for (const [sz, vp] of Object.entries(L3_SIZES)) {
    const ctx = await browser.newContext({ viewport:vp, deviceScaleFactor:1, isMobile:true, hasTouch:true });
    await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text=t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices=()=>[]; ss.speak=u=>setTimeout(()=>u.onend&&u.onend(),10); ss.cancel=()=>{}; } });
    const page = await ctx.newPage(); page.on('pageerror', e=>issues.push(`${sz} l3: pageerror ${e.message}`));
    await page.goto(GAME); await page.waitForTimeout(300);
    await page.evaluate(tips=>{ localStorage.clear(); const q = newProfile({name:'נועה', gender:'f', grade:5, stars:40, fav:'ball', tips:Object.assign({}, tips, coachMarks())});
      q.settings.he = true; q.eng = { lv:3, sk:0, pl:1, by:'test' }; PATH3.slice(0, 6).forEach(n=>q.done[n.id]=true); q.stickers.iam = true; q.stickers['story-0'] = true;
      STORE={profiles:[q],cur:q.id}; save(); }, TIPS);
    await page.reload(); await page.waitForTimeout(400); await page.click('.pbtn'); await page.waitForSelector('.hub');
    for (const [name, go] of Object.entries(L3_SCREENS)) {
      try { await go(page); } catch(e) { issues.push(`${sz} ${name}: ${e.message.split('\n')[0]}`); continue; }
      await page.waitForTimeout(600);
      (await page.evaluate(overflow)).forEach(b => issues.push(`${sz} ${name}: ${b}`));
      // a story: every line at least 16 px, its green button reachable (in view, or below in a panel that scrolls to it)
      if(/story/.test(name) && !/cele|-q$|-tf$/.test(name)){ const st = await page.evaluate(()=>{ const root = document.querySelector('.storyov') || document.getElementById('stage');
          const ls = [...root.querySelectorAll('.story .sl .en')], go = root.querySelector('.btn-go'), sc = go && (go.closest('.storyov') || go.closest('#stage'));
          return { n: ls.length, small: ls.filter(x=>parseFloat(getComputedStyle(x).fontSize) < 16).length, go: !!go, reach: !!go && (go.getBoundingClientRect().bottom <= innerHeight + 1 || sc.scrollHeight > sc.clientHeight) }; });
        if(!st.n || st.small || !st.go || !st.reach) issues.push(`${sz} ${name}: the story ${JSON.stringify(st)}`); }
      // the story's speaker is a round button, in the stage and in the 📜 overlay (which is not in the stage: its tall-screen sizes need their own --g)
      if(/story$|story-again|story-mail|story-coach/.test(name)){ const sb = await page.evaluate(()=>{ const b = document.querySelector('.storyov .story .saybig') || document.querySelector('#stage .story .saybig'); if(!b) return null; const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
        if(!sb || sb[0] < 60 || Math.abs(sb[0] - sb[1]) > 2) issues.push(`${sz} ${name}: the story's speaker is ${JSON.stringify(sb)}`); }
      // a story heard first: its three pictures in one row, all in view (on a phone two and one, so that each is big)
      if(name === 'l3-27-hear'){ const hp = await page.evaluate(()=>[...document.querySelectorAll('#stage .choices.hear .choice')].map(e=>e.getBoundingClientRect()).map(r=>[Math.round(r.top), Math.round(r.bottom), innerHeight]));
        if(hp.length !== 3 || new Set(hp.map(x=>x[0])).size > (sz.startsWith("w") ? 2 : 1) || hp.some(x=>x[1] > x[2])) issues.push(`${sz} ${name}: the pictures ${JSON.stringify(hp)}`); }
      // true or false: the Yes and No words in view with no scroll (a two-line sentence, a story's 📜 button)
      if(/-tf/.test(name)){ const yn = await page.evaluate(()=>[...document.querySelectorAll('#stage .yn .en')].map(e=>Math.round(e.getBoundingClientRect().bottom)).concat(innerHeight));
        if(yn.length !== 3 || yn.slice(0, 2).some(b => b > yn[2])) issues.push(`${sz} ${name}: Yes / No below the screen ${JSON.stringify(yn)}`); }
      // the road: a level-3 world's name in two lines at most beside its pill
      if(name === 'l3-map'){ const t = await page.evaluate(()=>[...document.querySelectorAll('#map section.world.w3 .whead h2')].map(h=>[h.textContent, Math.round(h.getBoundingClientRect().height / (parseFloat(getComputedStyle(h).fontSize) || 27))]).filter(x=>x[1] > 2));
        if(t.length) issues.push(`${sz} ${name}: world names in more than two lines ${JSON.stringify(t)}`); }
      await page.screenshot({ path:`${OUT}/${sz}-${name}.png` });
    }
    await ctx.close();
  }
  for (const [sz, vp] of Object.entries(TOWER_SIZES)) {
    const ctx = await browser.newContext({ viewport:vp, deviceScaleFactor:1, isMobile:true, hasTouch:true });
    await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text=t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices=()=>[]; ss.speak=u=>setTimeout(()=>u.onend&&u.onend(),10); ss.cancel=()=>{}; } });
    const page = await ctx.newPage(); page.on('pageerror', e=>issues.push(`${sz} tower: pageerror ${e.message}`));
    await page.goto(GAME); await page.waitForTimeout(300);
    await page.evaluate(tips=>{ localStorage.clear(); const q = newProfile({name:'נועה', gender:'f', grade:5, stars:40, fav:'ball', tips:Object.assign({}, tips, coachMarks())});
      q.eng = { lv:3, sk:0, pl:0, by:'new' }; q.lastSubj = 'en'; q.visits = 3; STORE={profiles:[q],cur:q.id}; save(); }, TIPS);
    await page.reload(); await page.waitForTimeout(400); await page.click('.pbtn'); await page.waitForSelector('.hub');
    const seen = new Set(), shotT = async name => { await page.waitForTimeout(600);
      (await page.evaluate(overflow)).concat(name === 'tower-hub' ? [] : await page.evaluate(towerView)).forEach(b => issues.push(`${sz} ${name}: ${b}`));
      await page.screenshot({ path:`${OUT}/${sz}-${name}.png` }); };
    await page.evaluate(()=>typeof tipClose==='function' && tipClose()); await shotT('tower-hub');
    const card = await page.evaluate(()=>{ const g = document.getElementById('h-go'), b = g.querySelector('b'), r = g.getBoundingClientRect(), t = b.getBoundingClientRect();
      return { title:b.textContent, inside:t.left >= r.left - 1 && t.right <= r.right + 1 }; });
    if(card.title !== 'המגדל של רובי' || !card.inside) issues.push(`${sz} tower-hub: the continue card ${JSON.stringify(card)}`);
    await page.evaluate(()=>document.getElementById('h-go').click());
    for(let k = 0, f3 = 0; k < 80; k++){
      const at = await page.evaluate(()=>{ if(document.querySelector('.celebrate')) return 'top'; const it = L && L.node.place && L.items[L.i];
        if(!it || it === window.__tw) return 'wait'; return it.t === 'placeintro' ? 'intro' : it.t === 'floor' ? 'floor' : !it.fl ? 'warm' : `f${it.fl}-${it.t}`; });
      if(at === 'wait'){ await page.waitForTimeout(150); continue; }
      if(!seen.has(at)){ seen.add(at); await shotT('tower-' + at); }
      if(at === 'top') break;
      if(/^f3-/.test(at)) f3++;
      const r = await page.evaluate(idk=>{ const it = L.items[L.i], st = document.getElementById('stage'), go = b => { if(!b || b.disabled || tapTooSoon()) return 'wait'; window.__tw = it; b.click(); return 'ok'; };      // (a tower screen takes no tap in its first moments)
        if(it.t === 'placeintro' || it.t === 'floor') return go(st.querySelector('.btn-go'));
        if(it.t === 'yesno') return go(st.querySelector('.yn .no'));
        if(idk) return go(document.querySelector('#pwbar .idk'));
        const cs = [...st.querySelectorAll('.choice')]; if(!cs.length || cs.some(b => b.disabled)) return 'wait'; return go(cs.find(b => b._o === (it.ans || it.w))); }, f3 === 3);
      if(r === 'wait'){ if(/^f3-/.test(at)) f3--; await page.waitForTimeout(150); continue; }
      await page.waitForTimeout(at === 'warm' ? 1800 : 600);
    }
    const want = ['intro', 'warm', 'f2-read', 'f2-sound', 'f2-listen4', 'floor', 'f3-gap', 'f3-read', 'f3-chat', 'top'].filter(x => !seen.has(x));
    if(want.length) issues.push(`${sz} tower: screens not reached ${want.join(', ')}`);
    await page.evaluate(()=>{ document.querySelectorAll('.overlay').forEach(o=>o.remove()); fx.innerHTML = ''; L=null; PSEC='set'; parents(); document.querySelector('.tower-row').scrollIntoView({ block:'center' }); });
    await page.waitForTimeout(400); (await page.evaluate(overflow)).forEach(b => issues.push(`${sz} tower-parents: ${b}`));
    const row = await page.evaluate(()=>{ const b = document.getElementById('tower-again'), r = b && b.getBoundingClientRect(); return b && { text:b.textContent, fits:r.left >= -1 && r.right <= innerWidth + 1 }; });
    if(!row || row.text !== 'להפעיל שוב לנועה' || !row.fits) issues.push(`${sz} tower-parents: the button ${JSON.stringify(row)}`);
    await page.screenshot({ path:`${OUT}/${sz}-tower-parents.png` });
    await ctx.close();
  }
  for (const [sz, vp] of Object.entries(SIZES)) {
    const ctx = await browser.newContext({ ...touch(vp) });
    await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text=t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices=()=>[]; ss.speak=u=>setTimeout(()=>u.onend&&u.onend(),10); ss.cancel=()=>{}; } });
    const page = await ctx.newPage(); page.on('pageerror', e=>issues.push(`${sz}: pageerror ${e.message}`));
    await page.goto(GAME); await page.waitForTimeout(300);
    await page.evaluate(tips=>{ localStorage.clear(); const p = newProfile({name:'נועה', gender:'f', grade:3, stars:240, pet:{type:'fox', xp:30, name:'שועלי'}, tips:{...tips}});
      p.fav='ball'; p.owned.ship = SHIP.slice(0,6).map(i=>i.id); LEGENDS.slice(0,7).forEach(l=>p.cards[l.id]=1); ['c10','c12','c21'].forEach(id=>p.cards[id]=1); p.cardsV2=true; p.visits=3;
      for(let i=0;i<5;i++) p.done[PATH[i].id]=true; const q=newProfile({name:'אורי', gender:'m', grade:2, tips:{...tips}}); q.fav='ball'; [p,q].forEach(x=>Object.assign(x.tips, coachMarks())); STORE={profiles:[p,q],cur:p.id}; save(); }, TIPS);
    await page.reload(); await page.waitForTimeout(400);
    for (const [name, go] of Object.entries(SCREENS)) {
      try { await go(page); } catch(e) { issues.push(`${sz} ${name}: ${e.message.split('\n')[0]}`); continue; }
      await page.waitForTimeout(700);
      const bad = await page.evaluate(() => { const W = innerWidth, out = []; const hasScrollParent = el => { for(let p=el.parentElement;p;p=p.parentElement){ const o=getComputedStyle(p).overflowX; if(o==='auto'||o==='scroll') return true; } return false; };
        for (const el of document.querySelectorAll('#app *')) { const r = el.getBoundingClientRect(); if (!r.width || getComputedStyle(el).visibility==='hidden') continue;
          if ((r.right > W + 1 || r.left < -1) && !el.closest('.pitch,.ship2,#fx,.ballfly,.lscene') && !hasScrollParent(el)) out.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} x:${Math.round(r.left)}..${Math.round(r.right)}`);
          if (el.children.length===0 && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow==='hidden') out.push(`clipped ${el.tagName.toLowerCase()}.${[...el.classList].join('.')} "${el.textContent.slice(0,20)}"`); }
        return [...new Set(out)].slice(0,6); });
      bad.forEach(b => issues.push(`${sz} ${name}: ${b}`));
      // the shop's parts: one tab row of six, the open part's tab on and in view; its hub: six tiles
      const part = ({ '08-cards':'cards', '09-ship':'ship', '10-pet':'pet', '13-slime':'slime' })[name];
      if(part){ const t = await page.evaluate(tabRow); if(!t || t.rows !== 1 || t.n !== 6 || t.on !== part || !t.seen) issues.push(`${sz} ${name}: the shop's tab row ${JSON.stringify(t)}`); }
      if(name === '07b-shophub'){ const n = await page.evaluate(()=>document.querySelectorAll('.shophub .item').length); if(n !== 6) issues.push(`${sz} ${name}: ${n} tiles`); }
      await page.screenshot({ path:`${OUT}/${sz}-${name}.png` });
    }
    await page.evaluate(([n, tips])=>{ localStorage.clear(); const p = newProfile({name:n, gender:'f', grade:3, stars:1234, visits:3, tips:{...tips}}); p.fav='ball'; p.slime = {shelf:[{name:'קשת', color:'pink'}]};
      const q = newProfile({name:'אורי', grade:2, tips:{...tips}}); q.fav='ball'; [p,q].forEach(x=>Object.assign(x.tips, coachMarks())); STORE={profiles:[p,q],cur:p.id}; save(); }, [LONG, TIPS]);
    await page.reload(); await page.waitForTimeout(400);
    for (const [name, go] of Object.entries(LONG_SCREENS)) {
      try { await go(page); } catch(e) { issues.push(`${sz} long name ${name}: ${e.message.split('\n')[0]}`); continue; }
      await page.waitForTimeout(500);
      (await page.evaluate(spill, [vp.width, LONG.slice(0, 12)])).forEach(b => issues.push(`${sz} long name ${name}: ${b}`));
      await page.screenshot({ path:`${OUT}/${sz}-long-${name}.png` });
    }
    await ctx.close();
  }
  console.log(issues.length ? issues.join('\n') : 'no issues');
  await browser.close();
})();
