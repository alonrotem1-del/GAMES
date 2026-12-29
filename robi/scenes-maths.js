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
  const M = MAT, P = matPlan(a, b, sub), cell = M.z + M.g, txt = (x, t, c) => `<g data-x="${x}" class="ml"><text y="5.5" text-anchor="middle" font-size="19" fill="${c}">${t}</text></g>`;
  const chip = (x, n) => n ? `<g data-x="${x}" class="ml chip"><rect x="${n > 9 ? -19 : -16.5}" y="-12.5" width="${n > 9 ? 38 : 33}" height="25" rx="12.5" fill="#c23f31"/><text y="6" text-anchor="middle" font-size="18" fill="#fff" direction="ltr">−${n}</text></g>` : '';
  const x1 = P.minus ? 48 : 70, x2 = P.minus ? 220 : 246;
  let o = `<rect width="${M.tw}" height="${M.h}" rx="20" fill="#ece8ff"/><rect x="${M.tw+6}" width="${M.w-M.tw-6}" height="${M.h}" rx="20" fill="#fff0c9"/><g class="mt">${txt(x1, 'עשרות', '#4a3fa8')}${txt(x2, 'אחדות', '#7a5600')}${P.minus ? chip(x1 + 56, P.minus[0]) + chip(x2 + 56, P.minus[1]) : ''}</g>
    <rect x="${M.fx-6}" y="${M.fy-6}" width="${5*cell-M.g+12}" height="${2*cell-M.g+12}" rx="14" fill="#fff" stroke="#e2bd5a" stroke-width="2.5"/>`;
  for(let i=0;i<10;i++){ const x = M.fx + (i%5)*cell, y = M.fy + Math.floor(i/5)*cell, n = P.need && i >= P.need[0]; o += `<rect x="${x+1.5}" y="${y+1.5}" width="${M.z-3}" height="${M.z-3}" rx="8" fill="#f7f0de"/>${n ? `<rect x="${x+1.5}" y="${y+1.5}" width="${M.z-3}" height="${M.z-3}" rx="8" fill="#fff3cd" stroke="#d99a0b" stroke-width="2.5" stroke-dasharray="5 4" class="m0"/>` : ''}`; }
  // the step to think of, before it is played: what will move glows, with a dotted arrow to where it goes
  if(P.lift){ const xs = P.lift.map(q => q[0]), ys = P.lift.map(q => q[1]), x = Math.min(...xs) - 6, w = Math.max(...xs) + M.z + 6 - x, y = Math.min(...ys) - 6, hh = Math.max(...ys) + M.z + 6 - y, cx = x + w/2;
    o += `<g class="m0"><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="14" fill="#ffc93c" opacity=".5"/><path d="M${cx} ${y-3} V${y-13}" stroke="#a87200" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 7"/><path d="M${cx-7} ${y-12} l7 -8 l7 8" stroke="#a87200" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`; }
  if(P.open) o += `<rect x="${P.open[0]-5}" y="${P.open[1]-5}" width="${P.tw+10}" height="${M.u*10+11}" rx="11" fill="#ffc93c" opacity=".5" class="m0"/><rect x="${P.open[0]+1}" y="${P.open[1]+1}" width="${P.tw-2}" height="${M.u*10-2}" rx="6" fill="#f6f3ff" stroke="#8f7cf0" stroke-width="2.5" stroke-dasharray="5 4"/>`;
  // the hand: its fingertip on the first block that a tap will move, its palm on the empty place under it (beside a rod of the lower row). Nothing will move: no hand
  const mv = P.B.filter(x => x.at.length > 1 && (x.at[1][0]!==x.at[0][0] || x.at[1][1]!==x.at[0][1] || x.at[1][2]!==x.at[0][2]) && x.at[0][2]), rod = x => x.w ? [x.at[0][0] + x.w/2, x.at[0][1] + (x.at[0][1] > 100 ? 40 : 62), x.at[0][1] > 100 ? x.w/2 - 4 : null] : null;
  const cubes = mv.filter(x => !x.w), first = cubes.length ? cubes.filter(x => x.at[0][1]===(sub ? Math.max : Math.min)(...cubes.map(y => y.at[0][1]))).sort((x, y) => y.at[0][0] - x.at[0][0])[0] : mv.filter(x => x.w).pop(), tip = first && (rod(first) || [first.at[0][0] + M.z/2, first.at[0][1] + M.z*.62, null]);
  o += P.B.map(b => `<g class="mb">${b.w ? matRod(b.k, b.w) : matCube(b.k)}</g>`).join('') + (!tip ? '' : `<g transform="translate(${(tip[0] + (tip[2] || 0)).toFixed(1)} ${tip[1].toFixed(1)})"><g class="mhand"><g transform="${tip[2]!=null ? 'rotate(-84) scale(.62)' : 'rotate(4) scale(.62)'}"><path d="M-7 8 Q-7 0 0 0 Q7 0 7 8 V28 Q10 24 15 26 Q19 27 19 32 Q24 30 28 33 Q31 35 31 40 Q38 39 38 47 V58 Q38 78 16 78 Q-2 78 -8 64 L-19 45 Q-22 38 -16 36 Q-11 34 -7 40Z" fill="#fff" stroke="#2a2350" stroke-width="3.5" stroke-linejoin="round"/><path d="M19 33 V44 M31 40 V47" stroke="#2a2350" stroke-width="3" stroke-linecap="round"/></g></g></g>`);
  const el = h('button', 'mat', `<svg viewBox="0 0 ${M.w} ${M.h}" direction="ltr" aria-hidden="true">${o}</svg>`);
  el.type = 'button'; el.setAttribute('aria-label', 'קוביות של עשרות ואחדות');
  // the two headings stay 14 pixels high on a small mat: they grow, and the red "how many go" moves off
  const heads = () => { const r = el.getBoundingClientRect(), k = Math.min(r.width/M.w, r.height/M.h), g = k ? Math.max(1, Math.min(1.42, 14.4/(18*k))) : 1; el.querySelectorAll('.ml').forEach(e => e.setAttribute('transform', `translate(${(+e.dataset.x + (P.minus ? (e.matches('.chip') ? 16 : -12)*(g - 1) : 0)).toFixed(1)} 20.5) scale(${g.toFixed(3)})`)); };
  heads(); if(window.ResizeObserver) new ResizeObserver((_, ro) => { heads(); if(!el.isConnected && el.dataset.on) ro.disconnect(); else el.dataset.on = 1; }).observe(el);
  const gs = [...el.querySelectorAll('.mb')]; let s = 0, t = 0;
  const set = n => { clearTimeout(t); s = n; el.dataset.s = n; gs.forEach((g, i) => { const at = P.B[i].at, [x, y, op] = at[Math.min(n, at.length-1)]; g.style.transform = `translate(${x}px,${y}px)`; g.style.opacity = op; });
    if(n && n < P.last) t = setTimeout(()=>{ if(el.isConnected) set(n + 1); }, 1100); };
  el.play = () => { if(!s) set(1); };
  el.onclick = () => { SFX.flip(); set(s ? 0 : 1); if(L) L.matSeen = true; };
  if(L && L.matSeen) el.classList.add('seen');      // the hand shows the tap until the child has done it once in the lesson
  set(0); return el;
}
/* the whole over its two parts: 63 is ? and 27. The missing part is empty until the child types (mirror). first: the known part is the sum's first number
   (36 + ? = 63), so it stands on the left in the first number's blue, as in the sum */
function barNode(whole, part, first){
  const w = 345, k = Math.max(.24, Math.min(.76, part/whole)), pw = Math.round((w - 6)*k), t = (x, y, s, c, a) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="30" fill="${c}"${a||''}>${s}</text>`;
  return h('div', 'mat bar', `<svg viewBox="0 0 ${w} 150" direction="ltr" aria-hidden="true"><g class="mt"><rect width="${w}" height="66" rx="18" fill="#6f5bd8"/><rect width="${w}" height="61" rx="18" fill="#a18df7"/>${t(w/2, 41, whole, '#1f1650')}
    <rect x="${first ? pw + 7.5 : 1.5}" y="80" width="${w-pw-9}" height="63" rx="18" fill="#fff3cd" stroke="#d99a0b" stroke-width="3" stroke-dasharray="7 5"/>${t(first ? pw + 6 + (w-pw-6)/2 : (w-pw-6)/2, 122, '', '#6f4e00', ' class="mir"')}<rect x="${first ? 0 : w-pw}" y="78" width="${pw}" height="68" rx="18" fill="${first ? '#2f9dca' : '#d4513f'}"/><rect x="${first ? 0 : w-pw}" y="78" width="${pw}" height="63" rx="18" fill="${first ? '#5cc6f0' : '#ff9a8d'}"/>${t(first ? pw/2 : w-pw/2, 120, part, first ? '#0c3a52' : '#4a120b')}</g></svg>`);
}
/* ---------- the parts of an exercise ---------- */
/* a picture as big as its card: the drawing is not touched, only the window on it, which closes in on what is drawn (a label that stood out of the
   window comes in). --ra: its height for its width; --w0, --h0: its own size, which it outgrows only so far (--mz), or the lines of a small drawing get fat */
function mathPic(card){
  const s = card && card.querySelector(':scope > svg.vsvg'); if(!s || s.dataset.fit) return;
  let b; try{ b = s.getBBox(); }catch(e){ return; } if(!(b.width > 4)) return;
  let [x, y, w, hh] = [b.x - 5, b.y - 5, b.width + 10, b.height + 10]; if(hh < w*.24){ y -= (w*.24 - hh)/2; hh = w*.24; }
  s.dataset.fit = 1; s.setAttribute('viewBox', [x, y, w, hh].map(v => +v.toFixed(1)).join(' ')); s.removeAttribute('width'); s.removeAttribute('height');
  card.classList.add('fit'); card.style.setProperty('--ra', (hh/w).toFixed(3)); card.style.setProperty('--w0', Math.round(w) + 'px'); card.style.setProperty('--h0', Math.round(hh) + 'px');
}
/* the numbers in a drawing are read at 14 pixels or more, however small the drawing is on this screen: they grow, a label beside a shape moves off it as it grows, and
   the window on the drawing opens for them. Neighbours in a row (a ruler) grow only until they would touch */
function picText(card){
  const svgs = [...card.querySelectorAll('svg')].map(s => {
    const T = [...s.querySelectorAll('text:not(.vdigit,.vplus)')].filter(t => t.textContent.trim()); if(!T.length || s.closest('.mat')) return null;
    const box = e => { try{ return e.getBBox(); }catch(x){ return { x:0, y:0, width:0, height:0 }; } }, solid = [...s.querySelectorAll('polygon,rect:not(.vask),circle:not(.vdot),ellipse')], all = [...s.querySelectorAll('polygon,rect:not(.vask),circle,ellipse,line,path,polyline')].map(box);
    const X = Math.min(...all.map(b => b.x)), Y = Math.min(...all.map(b => b.y)), X2 = Math.max(...all.map(b => b.x + b.width)), Y2 = Math.max(...all.map(b => b.y + b.height));
    const within = (e, x, y) => { if(!e.matches('polygon')){ const b = box(e); return x > b.x && x < b.x + b.width && y > b.y && y < b.y + b.height; }
      const p = e.getAttribute('points').trim().split(/\s+/).map(q => q.split(',').map(Number)); return p.reduce((c, [ax, ay], i) => { const [bx, by] = p[(i || p.length) - 1]; return (ay > y)!==(by > y) && x < (bx - ax)*(y - ay)/(by - ay) + ax ? !c : c; }, false); };
    return { s, T: T.map(t => { const b = box(t), cx = b.x + b.width/2, cy = b.y + b.height/2, num = t.matches('.num'), inside = num || !solid.length || solid.some(e => within(e, cx, cy)), beside = cy > Y && cy < Y2;
      return { t, f:parseFloat(getComputedStyle(t).fontSize), x:+t.getAttribute('x'), y:+t.getAttribute('y'), num, mx: inside || !beside ? 0 : Math.sign(cx - (X + X2)/2)*b.width/2, my: inside || beside ? 0 : Math.sign(cy - (Y + Y2)/2)*b.height*(t.matches('.vnote') ? 1.9 : .4) }; }) };
  }).filter(Boolean);
  if(!svgs.length) return; let last = '';
  const go = () => { const r = card.getBoundingClientRect(), key = Math.round(r.width) + ' ' + Math.round(r.height); if(key===last) return; last = key;
    for(const { s, T } of svgs) for(let i = 0; i < 4; i++){
      const m = s.getScreenCTM(), k = m && Math.hypot(m.a, m.b); if(!k) break;
      const put = need => T.forEach(o => { const f = Math.max(o.f, Math.min(need, o.f*(o.num ? 1.3 : 2.1))), g = f/o.f - 1, q = o.t.previousElementSibling; o.t.style.fontSize = f.toFixed(2) + 'px'; o.t.setAttribute('x', (o.x + o.mx*g).toFixed(1)); o.t.setAttribute('y', (o.y + o.my*g + (o.num || !o.my ? (f - o.f)*.33 : 0)).toFixed(1));
        if(q && q.matches('.vask')){ const x = o.x + o.mx*g, y = o.y + o.my*g - 4, w = 26*(1 + g), h = 18*(1 + g); for(const [a, v] of Object.entries({ x:x - w/2, y:y - h/2, width:w, height:h })) q.setAttribute(a, v.toFixed(1)); } });
      let need = 14.3/k; put(need);
      for(const base = Math.min(...T.map(o => o.f)); need > base && T.length > 5; need -= .6, put(need)){ const B = T.map(o => o.t.getBBox()); if(!B.some((b, j) => j && Math.abs(b.y - B[j-1].y) < 2 && Math.min(b.x + b.width, B[j-1].x + B[j-1].width) - Math.max(b.x, B[j-1].x) > -2.6)) break; }
      if(!s.dataset.fit) break; const was = s.getAttribute('viewBox'); delete s.dataset.fit; mathPic(card); const now = s.getAttribute('viewBox').split(' '); if(was.split(' ').every((v, j) => Math.abs(v - now[j]) < 1)) break; } };
  go(); if(window.ResizeObserver) new ResizeObserver((_, ro) => { if(card.isConnected) go(); else ro.disconnect(); }).observe(card);
}
/* what is counted is drawn like the rest of the game, where every kind in the picture has a drawing (one that has none keeps the whole picture in emoji: two styles side
   by side read as two groups). A green apple is the apple in green. The emoji stays as the hidden name; each thing is one <i>, as many as math.js made */
const scGreen = s => { let n = 0; const t = s.replace(/#([0-9a-f]{6})\b/gi, (m, x) => { const [r, g, b] = [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16)); if(r < g + 60 || r < b + 40) return m; n++; return '#' + [g*.9 + r*.28, r*.8, b*.85].map(v => Math.min(255, Math.round(v)).toString(16).padStart(2, '0')).join(''); }); return n ? t : null; };
function dotsArt(d){
  const gs = [...d.querySelectorAll('.dg')].filter(g => !g.querySelector('.dg')), of = g => g.children.length ? [...g.children].map(i => i.textContent) : [...new Intl.Segmenter('en').segment(g.textContent)].map(x => x.segment), art = {};
  const all = gs.map(of); for(const e of new Set(all.flat())){ const k = e==='🍏' ? 'apple' : scWordOf(e), s = k && hasKey(WORD_ART, k) ? e==='🍏' ? scGreen(scArt(k, e)) : scArt(k, e) : null; art[e] = s; }
  const drawn = Object.values(art).every(Boolean);
  gs.forEach((g, i) => { if(!g.children.length) g.innerHTML = all[i].map(e => `<i>${e}</i>`).join('');
    [...g.children].forEach((x, j) => { const e = all[i][j]; x.innerHTML = drawn ? `<span class="vd"><svg class="pcb" viewBox="20 22 160 164" aria-hidden="true">${art[e]}</svg></span><span class="pce">${e}</span>` : `<span class="vd">${e}</span>`; }); });
}
/* things to count, as big as their card has room for: they are few, or many; at most five to a row, and a group of up to five is never broken */
function dotsFit(card){
  const d = card.querySelector('.vdots'); if(!d) return; dotsArt(d); let last = '';
  const many = [...d.querySelectorAll('.dg')].map(g => g.children.length), across = Math.max(...many.map(n => Math.min(5, n))), rows = many.reduce((s, n) => s + Math.ceil(n/5), 0), op = d.querySelector('b') ? 1.2 : 0;
  const go = () => { const W = card.clientWidth - 30, wide = innerWidth > innerHeight, key = W + ' ' + innerHeight; if(key===last || W < 40) return; last = key;
    const one = many.reduce((s, n) => s + Math.min(5, n)*1.42, op), f = Math.min(wide ? 74 : 62, W/(across*1.42 + op)), H = innerHeight*(wide ? .4 : .2), side = (W - (op ? 24 : 0))/one, stack = !!op && side < 35;      // one: all the groups beside each other
    const px = Math.floor(Math.max(20, Math.min(f, stack || !op ? Math.max(side, H/((rows + (stack ? .35 : 0))*1.35)) : side))); d.style.fontSize = px + 'px';
    d.classList.toggle('stack', stack && px > side); d.style.setProperty('--ac', across); };      // two groups that do not fit beside each other: one over the other, from the same edge, the plus beside the second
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
  const own = card.closest('#stage'); if(own) own.classList.add('sized'); for(let i = 0; i < 3; i++) go(); if(own) own.classList.remove('sized');      // (its boxes have a least width: the size settles in a step or two)
  if(window.ResizeObserver){ const ro = new ResizeObserver(() => { if(!row.isConnected) return ro.disconnect(); go(); const st = card.closest('#stage'); if(st && st.dataset.mx && stageRows(st) > st.clientHeight + 1) requestAnimationFrame(() => tighten(st)); }); ro.observe(card); ro.observe(row); }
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
/* a question in words with no sum and no picture ("כמה עשרות יש במספר 73?"): the numbers it asks about stand large before the box, for a child who does not read
   yet. Only what the question says, with no digit marked: the way to the answer stays the child's. Nothing here is said (aria-hidden): the question is */
function askLead(p){
  if(p.type!=='num') return null; const q = p.q.replace(/<span class="n"[^>]*>(.*?)<\/span>/g, '$1').trim(), N = '([\\d,]+(?:\\.\\d+)?)', m = r => new RegExp(r).exec(q), t = (...xs) => ({ html: xs.map(x => `<b>${x}</b>`).join('') });
  let r; if((r = m(`במספר ${N}\\?$`)) || (r = m(`^${N} הם \\d+ עשרות`)) || (r = m(`^${N} = כמה מאות`)) || (r = m(`^כמה \\S+ יש ב-${N}\\?$`)) || (r = m(`גדול ב-[\\d,]+ מ-${N}\\?$`))) return t(r[1]);
  if((r = m(`^עגלו את ${N}`))) return { html:`${r[1]} ≈` };
  if((r = m(`^כמה זה ([\\d.]+%|<span class="fr">.*?</span></span>) מ-${N}\\?$`))) return t(r[1], r[2]);
  if((r = m('של המספרים: ([\\d, ]+)\\?$'))) return t(...r[1].split(/, */));
  if((r = m(`^מחלקים ${N} ביחס ([\\d:]+)`))) return t(r[1], r[2]);
  if((r = /^([^=?<]+) = כמה \S+\?$/.exec(q)) && p.unit) return { html:`<span>${r[1]}</span> <span>=</span>`, rtl:true };      // "3 ק״מ ו-20 מ׳ = כמה מ׳?": its own line, with the box in it
  return null;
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
function tighten(st){ st.classList.add('sized'); st.classList.remove('over'); delete st.dataset.tight; for(let i = 1; i < 4 && stageRows(st) > st.clientHeight + 1; i++) st.dataset.tight = '1 2 3'.slice(0, i*2 - 1);
  st.querySelectorAll('.sl').forEach(e => { e.style.fontSize = ''; const w = e.scrollWidth; if(w > e.clientWidth + 1) e.style.fontSize = (parseFloat(getComputedStyle(e).fontSize)*(e.clientWidth - 18)/(w - 18)).toFixed(1) + 'px'; });      // a line of numbers too long for its card
  st.classList.toggle('over', stageRows(st) > st.clientHeight + 1); void st.offsetHeight; st.classList.remove('sized'); }      // over: the page goes on under its button
/* held sideways the way to the answer starts where the exercise does, beside it, or higher when it is long */
function solBeside(st){ const s = st.querySelector(':scope > .sol'), e = s && [...st.children].filter(x => x.matches('.mexpr,.mvis,.mat,.nlwrap,.choices') && x.offsetHeight).sort((a, b) => a.offsetTop - b.offsetTop)[0], go = s && st.querySelector('.sol-go,.sol~.dock'); if(!s) return; s.style.top = '';
  if(innerWidth < innerHeight || innerWidth < 640) return; const y = s.offsetTop, end = go && go.offsetHeight ? go.offsetTop - 14 : st.clientHeight - 14, room = end - s.offsetHeight - y; s.style.top = Math.max(0, e ? Math.min(e.offsetTop - y, room) : room/2) + 'px'; }
addEventListener('resize', () => { const st = document.getElementById('stage'); if(st && st.dataset.mx){ tighten(st); solBeside(st); } });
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
  st.querySelectorAll(':scope > .mvis:not(.colcard),:scope > .choices.pics .choice').forEach(picText);
  if(colv && box) colv.replaceWith(box);      // a column sum with one box for all of its answer: it is typed under its line
  else if(box){
    if(!ex){ ex = h('div', 'mexpr ask', '<span class="ex" dir="ltr"><span class="qb">?</span></span>'); st.querySelector(':scope > .prompt').after(ex); if(p.unit!=='°' && p.type!=='frac') box.dir = 'rtl';
      const lead = askLead(p); if(lead){ const row = ex.firstChild; if(lead.rtl){ row.dir = 'rtl'; row.style.direction = 'rtl'; } row.insertAdjacentHTML('afterbegin', `<span class="lh lead" aria-hidden="true">${lead.html}</span>`); ex.classList.add('led'); } }      // no sum: the box has a card of its own, with its unit after it as Hebrew is read
    const m = p.type==='num' && /^(\d+|\?) ([+−]) (\d+|\?) = (\d+|\?)$/.exec(p.expr || '');
    if(m){ const [, a, op, b, c] = m, sub = op==='−', dots = !!(vis && vis.querySelector('.vdots')), cell = (v, k) => v==='?' ? '<span class="qb">?</span>' : `<span class="n${k}">${v}</span>`;
      ex.querySelector('.ex').innerHTML = `${cell(a, 'a')}<span>${op}</span>${cell(b, dots && !sub ? 'g' : 'b')}<span>=</span>${cell(c, 'c')}`; if(dots) ex.classList.add('dots');      // the numbers in the colours of what they count: the blocks, the red and the green apples
      if(!vis) mat = a==='?' || b==='?' ? barNode(+c, +(a==='?' ? b : a), a!=='?') : +a > 99 || +b > 99 ? null : matNode(+a, +b, sub);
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
  const hint = input.hint, reveal = input.reveal, own = /^(קודם \d+ \+|כפולים)/.test(p.hint || '');      // own: "8 + 8, and 1 more" is another way than the mat's (fill a ten): the mat waits for a tap
  input.hint = () => { if(swap) line.classList.add('off'); if(mat && mat.play && !own) mat.play(); requestAnimationFrame(() => { tighten(st); mathGround(); }); return hint ? hint() : undefined; };
  // the solution: the answer stands in its place in the exercise too
  const show = (b, v) => { b.classList.remove('on','ph','bad','stale'); b.classList.add('shown'); b.querySelector('.v').textContent = v; };
  input.reveal = () => { reveal(); line.classList.remove('off'); if(mat && mat.play && !own) mat.play(); sceneMood('try'); requestAnimationFrame(() => { tighten(st); solBeside(st); mathGround(); });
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
  if(vis){ mathPic(vis); dotsFit(vis); boxPic(vis); picText(vis); } if(ex){ sumParts(ex); ex.classList.add('gap'); sumFit(ex); }
  tighten(st);
}
