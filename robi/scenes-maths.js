'use strict';
/* ---------- maths in a scene ----------
   The exercises are the ones math.js builds; here their parts get their places. sceneMaths (EX.math, once the keypad or the choices are there): the
   boxes the keypad types into move into the sum, or onto a card of their own; a picture is drawn as big as its card; the mat of tens and ones joins
   the sums of grades 1 and 2. sceneExample does the same for a worked example. The parts are named on the stage (data-mx: "sum pic pad"...), and
   scenes-maths.css lays them out by these names.
   Nothing here changes an exercise: what a picture shows, and what the keypad accepts, is math.js's alone.

   ---------- the mat of tens and ones ----------
   The mat shows the two numbers as rods of ten and single cubes. It is one big button: a tap plays the step the child has to think of (the
   cubes that complete a ten move up and become a rod; a ten opens into ten cubes; what is taken away fades), the next tap puts it back.
   A hint (💡, or the first mistake) plays it too. Nothing to drag, so nothing can be dropped in the wrong place, and it never writes the
   answer: the child counts and types. Level 3 (a missing number) has the bar of the whole and its parts instead. */
const MAT = { w:345, h:236, tw:141, z:31, g:5, fx:158, fy:46, by:146, r1:40, r2:140, u:8.5,
  c:{ a:['#36b4e6','#1b86b8','#9fe2fb'], b:['#ff7f70','#d4513f','#ffc3ba'], n:['#9c86f5','#6f5bd8','#d8ceff'] } };
const matRod = (k, w) => { const [c, d, l] = MAT.c[k], u = MAT.u; return `<rect width="${w}" height="${u*10+2}" rx="6" fill="${d}"/><rect width="${w}" height="${u*10-1}" rx="6" fill="${c}"/>${[...Array(9)].map((_, i) => `<path d="M0 ${((i+1)*u).toFixed(1)} H${w}" stroke="${d}" stroke-width="2"/>`).join('')}${[...Array(10)].map((_, i) => `<path d="M${(w*.24).toFixed(1)} ${(i*u+3.2).toFixed(1)} H${(w*.56).toFixed(1)}" stroke="${l}" stroke-width="2" stroke-linecap="round" opacity=".9"/>`).join('')}`; };
const matCube = k => { const [c, d, l] = MAT.c[k], z = MAT.z; return `<rect width="${z}" height="${z}" rx="8" fill="${d}"/><rect width="${z}" height="${z-3.5}" rx="8" fill="${c}"/><rect x="6" y="5" width="13" height="3.2" rx="1.6" fill="${l}"/>`; };
/* the plan of a mat: its blocks, each with a place in every step ([x, y, opacity]) */
function matPlan(a, b, sub){
  const M = MAT, At = Math.floor(a/10), Ao = a%10, Bt = Math.floor(b/10), Bo = b%10, B = [], cell = M.z + M.g;
  const slot = i => [M.fx + (i%5)*cell, M.fy + Math.floor(i/5)*cell, 1], low = i => [M.fx + (i%5)*cell, M.by + Math.floor(i/5)*cell, 1];
  const rows = n => { const p = Math.min(34, 119/Math.max(3, n)), w = Math.min(22, p - 5); return { w:+w.toFixed(1), x:i => +(11 + (119 - (n*p - (p - w)))/2 + i*p).toFixed(1) }; };
  if(!sub){
    const c = Ao + Bo >= 10, k = c ? 10 - Ao : Bo, up = At < Bt, T = rows(Math.max(At, Bt, c ? Math.min(At, Bt) + 1 : 0));
    for(let i=0;i<At;i++) B.push({ k:'a', w:T.w, at:[[T.x(i), M.r1, 1]] });
    for(let i=0;i<Bt;i++) B.push({ k:'b', w:T.w, at:[[T.x(i), M.r2, 1]] });
    for(let i=0;i<Ao;i++) B.push({ k:'a', at: c ? [slot(i), slot(i), [T.x(up ? At : Bt), up ? M.r1 : M.r2, 0]] : [slot(i)] });
    const ord = [...Array(Bo).keys()].sort((x, y) => Math.floor(x/5) - Math.floor(y/5) || y - x), mv = ord.slice(0, k).sort((x, y) => x%5 - y%5 || x - y);      // the cubes that move: from the right of the upper row
    let rest = 0; for(let i=0;i<Bo;i++){ const m = mv.indexOf(i); B.push({ k:'b', mv:m >= 0, at: m >= 0 ? (c ? [low(i), slot(Ao + m), [T.x(up ? At : Bt), up ? M.r1 : M.r2, 0]] : [low(i), slot(Ao + m)]) : [low(i), low(i), slot(rest++)] }); }
    if(c) B.push({ k:'n', w:T.w, at:[[M.fx + 40, M.fy, 0], [M.fx + 40, M.fy, 0], [T.x(up ? At : Bt), up ? M.r1 : M.r2, 1]] });
    return { B, need: c ? [Ao, 10] : null, lift: c ? mv.map(low) : null, last: c ? 2 : 1 };
  }
  const br = Bo > Ao, T = rows(5), rod = i => [T.x(i%5), i < 5 ? M.r1 : M.r2, 1], left = At - (br ? 1 : 0), out = p => [p[0], p[1], .2], op = br ? 1 : 0, n1 = br ? 10 : Ao;
  for(let i=0;i<At;i++){ const r = rod(i), open = br && i===At-1, go = !open && i >= left - Bt; B.push({ k:'a', w:T.w, at: open ? [r, [r[0], r[1], 0], [r[0], r[1], 0]] : go ? [...Array(op + 1).fill(r), out(r)] : [r] }); }
  if(br) for(let i=0;i<Ao;i++) B.push({ k:'a', at:[low(i)] });
  for(let i=0;i<n1;i++){ const s = slot(i), go = i >= n1 - Bo, r = rod(At - 1); B.push({ k:'a', at: br ? [[r[0], r[1] + i*5, 0], s, go ? out(s) : s] : go ? [s, out(s)] : [s] }); }
  return { B, need: br ? [0, 10] : null, open: br ? rod(At - 1) : null, tw:T.w, last: br ? 2 : 1, minus:[Bt, Bo] };
}
function matNode(a, b, sub){
  const M = MAT, P = matPlan(a, b, sub), cell = M.z + M.g, txt = (x, t, c) => `<text x="${x}" y="26" text-anchor="middle" font-size="19" fill="${c}">${t}</text>`;
  const chip = (x, n) => n ? `<rect x="${x-19}" y="8" width="38" height="25" rx="12.5" fill="#c23f31"/><text x="${x}" y="26.5" text-anchor="middle" font-size="18" fill="#fff" direction="ltr">−${n}</text>` : '';
  const x1 = P.minus ? 48 : 70, x2 = P.minus ? 220 : 246;
  let o = `<rect width="${M.tw}" height="${M.h}" rx="20" fill="#ece8ff"/><rect x="${M.tw+6}" width="${M.w-M.tw-6}" height="${M.h}" rx="20" fill="#fff0c9"/><g class="mt">${txt(x1, 'עשרות', '#4a3fa8')}${txt(x2, 'אחדות', '#7a5600')}${P.minus ? chip(x1 + 56, P.minus[0]) + chip(x2 + 56, P.minus[1]) : ''}</g>
    <rect x="${M.fx-6}" y="${M.fy-6}" width="${5*cell-M.g+12}" height="${2*cell-M.g+12}" rx="14" fill="#fff" stroke="#e2bd5a" stroke-width="2.5"/>`;
  for(let i=0;i<10;i++){ const x = M.fx + (i%5)*cell, y = M.fy + Math.floor(i/5)*cell, n = P.need && i >= P.need[0]; o += `<rect x="${x+1.5}" y="${y+1.5}" width="${M.z-3}" height="${M.z-3}" rx="8" fill="${n ? '#fff3cd' : '#f7f0de'}"${n ? ' stroke="#d99a0b" stroke-width="2.5" stroke-dasharray="5 4"' : ''}/>`; }
  // the step to think of, before it is played: what will move glows, with a dotted arrow to where it goes
  if(P.lift){ const xs = P.lift.map(q => q[0]), ys = P.lift.map(q => q[1]), x = Math.min(...xs) - 6, w = Math.max(...xs) + M.z + 6 - x, y = Math.min(...ys) - 6, hh = Math.max(...ys) + M.z + 6 - y, cx = x + w/2;
    o += `<g class="m0"><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="14" fill="#ffc93c" opacity=".5"/><path d="M${cx} ${y-3} V${y-13}" stroke="#a87200" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 7"/><path d="M${cx-7} ${y-12} l7 -8 l7 8" stroke="#a87200" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`; }
  if(P.open) o += `<rect x="${P.open[0]-5}" y="${P.open[1]-5}" width="${P.tw+10}" height="${M.u*10+11}" rx="11" fill="#ffc93c" opacity=".5" class="m0"/><rect x="${P.open[0]+1}" y="${P.open[1]+1}" width="${P.tw-2}" height="${M.u*10-2}" rx="6" fill="#f6f3ff" stroke="#8f7cf0" stroke-width="2.5" stroke-dasharray="5 4"/>`;
  const hand = P.open ? [P.open[0] + P.tw*.6, P.open[1] + M.u*7] : P.lift ? [M.fx + 3.9*cell, M.by + M.z*.95] : [M.fx + 3.6*cell, M.by + (sub ? -M.z*.4 : M.z*.9)];      // the fingertip: on what a tap will move
  o += P.B.map(b => `<g class="mb">${b.w ? matRod(b.k, b.w) : matCube(b.k)}</g>`).join('') + `<g transform="translate(${hand[0]} ${hand[1]})"><g class="mhand"><g transform="rotate(-14) scale(.8)"><path d="M-7 8 Q-7 0 0 0 Q7 0 7 8 V28 Q10 24 15 26 Q19 27 19 32 Q24 30 28 33 Q31 35 31 40 Q38 39 38 47 V58 Q38 78 16 78 Q-2 78 -8 64 L-19 45 Q-22 38 -16 36 Q-11 34 -7 40Z" fill="#fff" stroke="#2a2350" stroke-width="3.5" stroke-linejoin="round"/><path d="M19 33 V44 M31 40 V47" stroke="#2a2350" stroke-width="3" stroke-linecap="round"/></g></g></g>`;
  const el = h('button', 'mat', `<svg viewBox="0 0 ${M.w} ${M.h}" direction="ltr" aria-hidden="true">${o}</svg>`);
  el.type = 'button'; el.setAttribute('aria-label', 'קוביות של עשרות ואחדות');
  const gs = [...el.querySelectorAll('.mb')]; let s = 0, t = 0;
  const set = n => { clearTimeout(t); s = n; el.dataset.s = n; gs.forEach((g, i) => { const at = P.B[i].at, [x, y, op] = at[Math.min(n, at.length-1)]; g.style.transform = `translate(${x}px,${y}px)`; g.style.opacity = op; });
    if(n && n < P.last) t = setTimeout(()=>{ if(el.isConnected) set(n + 1); }, 1100); };
  el.play = () => { if(!s) set(1); };
  el.onclick = () => { SFX.flip(); set(s ? 0 : 1); if(L) L.matSeen = true; };
  if(L && L.matSeen) el.classList.add('seen');      // the hand shows the tap until the child has done it once in the lesson
  set(0); return el;
}
/* the whole over its two parts: 63 is ? and 27. The missing part is empty until the child types (mirror) */
function barNode(whole, part){
  const w = 345, k = Math.max(.24, Math.min(.76, part/whole)), pw = Math.round((w - 6)*k), t = (x, y, s, c, a) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="30" fill="${c}"${a||''}>${s}</text>`;
  return h('div', 'mat bar', `<svg viewBox="0 0 ${w} 150" direction="ltr" aria-hidden="true"><g class="mt"><rect width="${w}" height="66" rx="18" fill="#6f5bd8"/><rect width="${w}" height="61" rx="18" fill="#a18df7"/>${t(w/2, 41, whole, '#1f1650')}
    <rect x="1.5" y="80" width="${w-pw-9}" height="63" rx="18" fill="#fff3cd" stroke="#d99a0b" stroke-width="3" stroke-dasharray="7 5"/>${t((w-pw-6)/2, 122, '', '#6f4e00', ' class="mir"')}<rect x="${w-pw}" y="78" width="${pw}" height="68" rx="18" fill="#d4513f"/><rect x="${w-pw}" y="78" width="${pw}" height="63" rx="18" fill="#ff9a8d"/>${t(w-pw/2, 120, part, '#4a120b')}</g></svg>`);
}
/* ---------- the parts of an exercise ---------- */
/* a picture as big as its card: the drawing is not touched, only the window on it, which closes in on what is drawn (a label that stood out of the
   window comes in). --ra: its height for its width; --w0, --h0: its own size, which it outgrows only so far (--mz), or the lines of a small drawing get fat */
function mathPic(card){
  const s = card && card.querySelector(':scope > svg.vsvg'); if(!s || s.dataset.fit) return;
  let b; try{ b = s.getBBox(); }catch(e){ return; } if(!(b.width > 4)) return;
  let [x, y, w, hh] = [b.x - 5, b.y - 5, b.width + 10, b.height + 10]; if(hh < w*.3){ y -= (w*.3 - hh)/2; hh = w*.3; }
  s.dataset.fit = 1; s.setAttribute('viewBox', [x, y, w, hh].map(v => +v.toFixed(1)).join(' ')); s.removeAttribute('width'); s.removeAttribute('height');
  card.classList.add('fit'); card.style.setProperty('--ra', (hh/w).toFixed(3)); card.style.setProperty('--w0', Math.round(w) + 'px'); card.style.setProperty('--h0', Math.round(hh) + 'px');
}
/* things to count, as big as their card has room for: they are few, or many; at most five to a row, and a group of up to five is never broken */
function dotsFit(card){
  const d = card.querySelector('.vdots'); if(!d) return; let last = '';
  const many = [...d.querySelectorAll('.dg')].map(g => g.children.length || [...new Intl.Segmenter('en').segment(g.textContent)].length), across = Math.max(...many.map(n => Math.min(5, n))), rows = many.reduce((s, n) => s + Math.ceil(n/5), 0), op = d.querySelector('b') ? 1.2 : 0;
  const go = () => { const W = card.clientWidth - 30, wide = innerWidth > innerHeight, key = W + ' ' + innerHeight; if(key===last || W < 40) return; last = key;
    const one = many.reduce((s, n) => s + Math.min(5, n)*1.42, op) , f = Math.min(wide ? 74 : 62, W/(across*1.42 + op)), H = innerHeight*(wide ? .4 : .2);      // one: all the groups beside each other
    d.style.fontSize = Math.max(20, Math.min(f, Math.max(W/one, H/(rows*1.35)))).toFixed(1) + 'px'; };
  go(); if(window.ResizeObserver) new ResizeObserver((_, ro) => { if(card.isConnected) go(); else ro.disconnect(); }).observe(card);
}
/* the sum's numbers as big as its card has room for (--fit), again when what is typed makes the box wider. Too small in one line: the answer goes
   under the sum */
function sumFit(card, least){
  const row = card.querySelector('.ex'), split = card.querySelector('.ex > .lh'); if(!row) return;
  const seq = row.querySelector(':scope > .lp'), nums = seq && !seq.children.length && !split ? seq.textContent.split(/, +/).filter(x => x.trim()) : [];
  const go = () => { if(!row.isConnected) return; const c = getComputedStyle(card), W = card.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - 2, one = () => W/(row.offsetWidth/parseFloat(getComputedStyle(row).fontSize)); if(!(W > 40)) return;
    let f = one(); if(split && f < (least || 27) && !card.classList.contains('two')){ card.classList.add('two'); f = one(); }
    if(nums.length > 2 && f < 25 && !card.classList.contains('two')){ const k = nums.length >> 1, a = document.createElement('span'), b = document.createElement('span'); a.textContent = nums.slice(0, k + 1).join(', ') + ','; b.className = 'ln'; b.append(nums.slice(k + 1).join(', ') + (nums.length > k + 1 ? ',' : ''), ...[...row.childNodes].filter(n => n!==seq)); row.replaceChildren(a, b); card.classList.add('two'); f = one(); }      // a row of long numbers goes on in a second line
    const was = parseFloat(card.style.getPropertyValue('--fit')) || 0; if(Math.abs(was - f) > .6) card.style.setProperty('--fit', f.toFixed(1) + 'px'); };
  go(); if(window.ResizeObserver){ const ro = new ResizeObserver(() => { if(!row.isConnected) return ro.disconnect(); go(); const st = card.closest('#stage'); if(st && st.dataset.mx && stageRows(st) > st.clientHeight + 1) requestAnimationFrame(() => tighten(st)); }); ro.observe(card); ro.observe(row); }
}
/* the digits of the answer's box, also where the picture has its own place for them (the missing part of a bar, the angle that is asked) */
function mirror(box, els){
  const f = box.querySelector('.fbox'), v = f.querySelector('.v'), set = () => { const t = f.classList.contains('ph') ? '' : v.textContent; els.forEach(e => { if(e.textContent !== t) e.textContent = t; }); };
  set(); new MutationObserver(set).observe(f, { subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['class'] });
}
/* the "?" of a picture is the same yellow box as the one that is typed into, so the child sees one question and where its answer belongs */
function picAsk(vis, box){
  const els = [];
  vis.querySelectorAll('.bb').forEach(e => { if(e.textContent==='?'){ e.classList.add('ask'); els.push(e); } });
  vis.querySelectorAll('svg text').forEach(e => { if(e.textContent!=='?') return; const x = +e.getAttribute('x'), y = +e.getAttribute('y'), r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    for(const [k, v] of Object.entries({ x:x - 13, y:y - 13, width:26, height:18, rx:5, class:'vask' })) r.setAttribute(k, v); e.before(r); e.classList.add('vaskt'); els.push(e); });
  if(els.length) mirror(box, els);
}
/* the sum of an exercise: what stands before the box, the box, what comes after it (scenes-maths.css) */
function sumParts(ex, box){
  const row = ex.querySelector('.ex'), q = ex.querySelector('.qb'); if(!row || !q) return false;
  if(q.parentElement===row){ const part = (list, cls) => { if(!list.some(n => n.textContent.trim())) return; const s = document.createElement('span'); s.className = cls; list[0].before(s); s.append(...list); };
    const all = [...row.childNodes], i = all.indexOf(q); part(all.slice(0, i), /=\s*$/.test(all.slice(0, i).map(n => n.textContent).join('')) ? 'lh' : 'lp'); part(all.slice(i + 1), 'rp'); }
  if(box) q.replaceWith(box);
  return true;
}
/* Robi's place is not the same in every kind of exercise: the hills move with his feet (scenes.js moves them only when he goes far), and the small
   pieces beside him show only where his words leave them the room */
function mathGround(){
  const st = document.getElementById('stage'), b = st && st.querySelector('.bubble'), r = st && st.querySelector('.srobi'), el = document.querySelector('#app > .lscene'); if(!b || !r || !el || !SCENE) return;
  const bb = b.getBoundingClientRect(), rr = r.getBoundingClientRect(), hh = 160*Math.min(rr.width/136, rr.height/160), foot = rr.bottom - el.getBoundingClientRect().top - hh*.05;
  if(el.dataset.foot && Math.abs(foot - el.dataset.foot) > 5) sceneDraw(el);
  const sol = st.querySelector(':scope > .sol'), toys = el.querySelector('.sc-toys');
  el.classList.toggle('full', !!sol && !!toys && sol.getBoundingClientRect().top < toys.getBoundingClientRect().bottom + 12 || bb.bottom > rr.bottom - hh*.42 || !!st.querySelector('.excard,.prompt .coach,:scope > .mhint:not(.sol,.begun,.spent):not([hidden])'));
}
function groundWatch(st){ const ro = new ResizeObserver(() => { if(b.isConnected) mathGround(); else ro.disconnect(); }), b = st.querySelector('.bubble'), r = st.querySelector('.srobi'); if(b && r){ ro.observe(b); ro.observe(r); } }
/* pies, clocks and tens-and-ones blocks follow the height of their card (class box), by how many they are */
function boxPic(card){
  const p = card.querySelector('.pies'), b = card.querySelector('.blocks'); if(!p && !b) return; card.classList.add('box');
  if(p) card.style.setProperty('--n', p.children.length); else { const t = b.querySelectorAll('.ten').length, o = b.querySelector('.one'); b.style.setProperty('--bw', t + (o ? 3 : 0)); b.style.setProperty('--bg', t*7 + 24 + 'px'); }
}
function colRows(st){ const g = st.querySelector('.colg'), d = g && g.querySelector('.cd'); if(d) g.style.setProperty('--rows', (g.offsetHeight/parseFloat(getComputedStyle(d).height)).toFixed(2)); }      // how high the grid of a column exercise is, in digits
/* what does not fit is drawn tighter, a step at a time (data-tight: "1", "1 2", "1 2 3": scenes-maths.css), so a long example or a solution comes into
   view whole where it can, and a short one stays big */
const stageRows = st => { const c = getComputedStyle(st), t = c.gridTemplateRows.split(' ').map(parseFloat); return t.reduce((a, b) => a + (b || 0), 0) + (t.length - 1)*(parseFloat(c.rowGap) || 0) + parseFloat(c.paddingTop) + parseFloat(c.paddingBottom); };      // (not scrollHeight: what is still popping in counts there)
function tighten(st){ st.classList.add('sized'); delete st.dataset.tight; for(let i = 1; i < 4 && stageRows(st) > st.clientHeight + 1; i++) st.dataset.tight = '1 2 3'.slice(0, i*2 - 1);
  st.querySelectorAll('.sl').forEach(e => { e.style.fontSize = ''; const w = e.scrollWidth; if(w > e.clientWidth + 1) e.style.fontSize = (parseFloat(getComputedStyle(e).fontSize)*(e.clientWidth - 18)/(w - 18)).toFixed(1) + 'px'; });      // a line of numbers too long for its card
  void st.offsetHeight; st.classList.remove('sized'); }
addEventListener('resize', () => { const st = document.getElementById('stage'); if(st && st.dataset.mx) tighten(st); });
function mathNames(st, names){ delete st.dataset.tight; st.dataset.mx = names.filter(Boolean).join(' '); }
/* a maths exercise in the scene (EX.math, once its keypad or its choices are there) */
function sceneMaths(st, p, input, cb){
  if(typeof SCENE==='undefined' || !SCENE || SCENE.kind!=='maths'){ delete st.dataset.mx; return; }
  const bad = cb.bad; cb.bad = () => { sceneMood('try'); bad(); };      // the keypad and the choices ask cb for it at each mistake
  const pad = st.querySelector('.dock .numpad');
  if(pad) pad.querySelectorAll('.key').forEach(b => { const k = b.textContent;      // the light keypad's order (scenes-maths.css draws it five in a row): 0 after 9
    b.style.order = !k ? 13 : k==='⌫' ? 11 : k==='.' ? 12 : +k || 10;
    if(k==='⌫'){ b.classList.add('del'); b.setAttribute('aria-label', 'מחיקה'); b.innerHTML = '<svg viewBox="0 0 34 26" aria-hidden="true"><path d="M11 3 H29 Q32 3 32 6 V20 Q32 23 29 23 H11 L2 13Z M16 9 L25 17 M25 9 L16 17" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span hidden>⌫</span>'; } });
  const ch = st.querySelector(':scope > .choices:not(.words,.pics,.cmp3),:scope > .pitch');      // the longest word of the answers sets the size of their letters (a date: "5 בספטמבר")
  if(ch) ch.style.setProperty('--ln', Math.max(1, ...[...ch.querySelectorAll('.choice,.target')].flatMap(b => { const t = b.textContent.trim(); return [...t.split(/\s+|-/).map(w => w.length), ch.matches('.choices') && t.length < 12 ? t.length*.78 : 0]; })));
  const vis = st.querySelector(':scope > .mvis:not(.colcard)'), box = st.querySelector('.dock .mfields'), line = st.querySelector('.bubble'), colv = vis && vis.querySelector('.colv .qb');
  let ex = st.querySelector(':scope > .mexpr'), mat = null;
  if(line) line.querySelectorAll('.fr').forEach(f => { const t = f.nextSibling, m = t && t.nodeType===3 && /^[?.,:!]+/.exec(t.nodeValue); if(m){ t.splitText(m[0].length); const w = h('span','nb'); f.before(w); w.append(f, t); } });      // a "?" stays with its fraction at the end of a line
  if(vis){ mathPic(vis); dotsFit(vis); boxPic(vis); }
  colRows(st);
  if(vis && box && !colv) picAsk(vis, box);
  if(colv && box) colv.replaceWith(box);      // a column sum with one box for all of its answer: it is typed under its line
  else if(box){
    if(!ex){ ex = h('div', 'mexpr ask', '<span class="ex" dir="ltr"><span class="qb">?</span></span>'); st.querySelector(':scope > .prompt').after(ex); if(p.unit!=='°') box.dir = 'rtl'; }      // no sum: the box has a card of its own, with its unit after it as Hebrew is read
    const m = p.type==='num' && /^(\d+|\?) ([+−]) (\d+|\?) = (\d+|\?)$/.exec(p.expr || '');
    if(m){ const [, a, op, b, c] = m, sub = op==='−', dots = !!(vis && vis.querySelector('.vdots')), cell = (v, k) => v==='?' ? '<span class="qb">?</span>' : `<span class="n${k}">${v}</span>`;
      ex.querySelector('.ex').innerHTML = `${cell(a, 'a')}<span>${op}</span>${cell(b, dots && !sub ? 'g' : 'b')}<span>=</span>${cell(c, 'c')}`; if(dots) ex.classList.add('dots');      // the numbers in the colours of what they count: the blocks, the red and the green apples
      if(!vis) mat = a==='?' || b==='?' ? barNode(+c, +(a==='?' ? b : a)) : +a > 99 || +b > 99 ? null : matNode(+a, +b, sub);
      ex.querySelector('.qb').replaceWith(box); }
    else sumParts(ex, box);
    ex.classList.add('insum');
    if(mat){ ex.after(mat); if(mat.matches('.bar')) mirror(box, [...mat.querySelectorAll('.mir')]); }
  }
  else if(ex){ sumParts(ex); ex.classList.add('gap'); }      // the sign, or the number, comes from the choices
  // the question stays beside Robi, with a hint under it. A sum says it all by itself: its hint takes the question's place
  const swap = !!p.expr && !/:$|\(/.test(p.q);
  mathNames(st, [p.expr ? 'sum' : ex ? 'ask' : '', vis || mat ? 'pic' : '', mat && 'mat', st.querySelector('.colcard') && 'col', st.querySelector('.nlwrap') && 'nl', st.querySelector('.pitch') && 'kick',
    pad ? 'pad' : st.querySelector('.choices') ? 'pick' : '', swap && 'swap', !p.expr && !vis && !/^(col|nl)$/.test(p.type) && 'bare', p.q.replace(/<[^>]+>/g, '').length > 70 && 'long']);
  if(ex) sumFit(ex, p.type==='frac' || p.type==='fields' ? 30 : 0);
  tighten(st); groundWatch(st);
  const hint = input.hint, reveal = input.reveal;
  input.hint = () => { if(swap) line.classList.add('off'); if(mat && mat.play) mat.play(); requestAnimationFrame(() => { tighten(st); mathGround(); }); return hint ? hint() : undefined; };
  // the solution: the answer stands in its place in the exercise too
  const show = (b, v) => { b.classList.remove('on','ph','bad','stale'); b.classList.add('shown'); b.querySelector('.v').textContent = v; };
  input.reveal = () => { reveal(); line.classList.remove('off'); if(mat && mat.play) mat.play(); sceneMood('try'); requestAnimationFrame(() => { tighten(st); mathGround(); });
    const bs = box ? [...box.querySelectorAll('.fbox')] : [];
    if(p.type==='num') show(bs[0], fmt(p.ans)); else if(p.type==='fields') bs.forEach((b, i) => show(b, fmt(p.fields[i].ans)));
    else if(p.type==='frac'){ const w = p.whole!==false && p.mode!=='improper' ? Math.floor(p.an/p.ad) : 0, n = p.an - w*p.ad, put = (c, v) => { const b = box.querySelector('.fbox.' + c); if(b) v==='' ? b.remove() : show(b, v); }; put('whole', w || ''); if(n){ put('num', n); put('den', p.ad); } else box.querySelector('.fstack').remove(); }
    else sign('shown'); };
  const sign = cls => { const q = ex && ex.querySelector('.qb'); if(q){ q.textContent = ''; q.insertAdjacentHTML('beforeend', p.type==='cmp' ? p.ans : p.opts[p.ans]); q.classList.add(cls); } }, ok = cb.ok;
  if(ex && !box) cb.ok = el => { sign('right'); return ok(el); };      // the right sign goes into its place
}
/* the worked example before an exercise, in the scene (EX.mexample, once its button is there) */
function sceneExample(st){
  if(typeof SCENE==='undefined' || !SCENE || SCENE.kind!=='maths'){ delete st.dataset.mx; return; }
  const c = st.querySelector('.excard'), ex = c.querySelector(':scope > .mexpr'), vis = c.querySelector(':scope > .mvis:not(.colcard)');
  mathNames(st, ['example', vis && 'pic', c.querySelector('.colcard') && 'col', st.querySelector('.helpnote') && 'help']);
  // two halves: the exercise, and how it is solved (side by side on a screen held sideways, the tip under the exercise)
  const a = h('div', 'exq'), b = h('div', 'exs'), sol = c.querySelector(':scope > .mhint'), tip = c.querySelector(':scope > .tipline'); [...c.children].forEach(e => e!==tip && (e===sol ? b : a).append(e)); c.prepend(a, b);
  groundWatch(st); colRows(st);
  if(vis){ mathPic(vis); dotsFit(vis); boxPic(vis); } if(ex){ sumParts(ex); ex.classList.add('gap'); sumFit(ex); }
  tighten(st);
}
