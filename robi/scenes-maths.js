'use strict';
/* ---------- maths: the answer inside the sum, and the mat of tens and ones ----------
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
/* the whole over its two parts: 63 is ? and 27 */
function barNode(whole, part){
  const w = 345, k = Math.max(.24, Math.min(.76, part/whole)), pw = Math.round((w - 6)*k), t = (x, y, s, c) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="30" fill="${c}">${s}</text>`;
  return h('div', 'mat bar', `<svg viewBox="0 0 ${w} 150" direction="ltr" aria-hidden="true"><g class="mt"><rect width="${w}" height="66" rx="18" fill="#6f5bd8"/><rect width="${w}" height="61" rx="18" fill="#a18df7"/>${t(w/2, 41, whole, '#1f1650')}
    <rect x="1.5" y="80" width="${w-pw-9}" height="63" rx="18" fill="#fff3cd" stroke="#d99a0b" stroke-width="3" stroke-dasharray="7 5"/>${t((w-pw-6)/2, 122, '?', '#8a5f00')}<rect x="${w-pw}" y="78" width="${pw}" height="68" rx="18" fill="#d4513f"/><rect x="${w-pw}" y="78" width="${pw}" height="63" rx="18" fill="#ff9a8d"/>${t(w-pw/2, 120, part, '#4a120b')}</g></svg>`);
}
/* a maths exercise in the scene (EX.math, once its keypad is there): the box of the answer moves into the sum, and the mat joins it */
function sceneMaths(st, p, input, cb){
  if(!SCENE || SCENE.kind!=='maths') return;
  const bad = cb.bad; cb.bad = () => { sceneMood('try'); bad(); };      // the keypad and the choices ask cb for it at each mistake
  const pad = st.querySelector('.dock .numpad');
  if(pad) pad.querySelectorAll('.key').forEach(b => { const k = b.textContent;      // the light keypad's order (scenes.css draws it five in a row): 0 after 9
    b.style.order = !k ? 13 : k==='⌫' ? 11 : k==='.' ? 12 : +k || 10;
    if(k==='⌫'){ b.classList.add('del'); b.setAttribute('aria-label', 'מחיקה'); b.innerHTML = '<svg viewBox="0 0 34 26" aria-hidden="true"><path d="M11 3 H29 Q32 3 32 6 V20 Q32 23 29 23 H11 L2 13Z M16 9 L25 17 M25 9 L16 17" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span hidden>⌫</span>'; } });
  const ch = st.querySelector(':scope > .choices:not(.words,.pics,.cmp3)');      // the longest word of the answers sets the size of their letters (a date: "5 בספטמבר")
  if(ch) ch.style.setProperty('--ln', Math.max(1, ...[...ch.querySelectorAll('.choice')].flatMap(b => b.textContent.trim().split(/\s+/)).map(w => w.length)));
  const ex = st.querySelector(':scope > .mexpr'), m = p.expr && p.type==='num' && /^(\d+|\?) ([+−]) (\d+) = (\d+|\?)$/.exec(p.expr), box = st.querySelector('.dock .mfields');
  if(!ex || !m || !box) return;
  const [, a, op, b, c] = m, sub = op==='−', cell = (v, k) => v==='?' ? '<i></i>' : `<span class="n${k}">${v}</span>`;
  ex.classList.add('insum'); ex.innerHTML = `<span class="ex" dir="ltr">${cell(a, 'a')}<span>${op}</span>${cell(b, 'b')}<span>=</span>${cell(c, 'c')}</span>`;
  ex.querySelector('i').replaceWith(box);      // the very box the keypad types into: its marks (right, wrong, empty) come with it
  const own = st.querySelector(':scope > .mvis'), mat = own ? null : a==='?' ? barNode(+c, +b) : +a > 99 || +b > 99 ? null : matNode(+a, +b, sub); if(mat) ex.after(mat);      // (an exercise with a picture of its own keeps it)
  const hint = input.hint, reveal = input.reveal, line = st.querySelector('.bubble');
  input.hint = () => { line.classList.add('off'); if(mat && mat.play) mat.play(); return hint ? hint() : undefined; };
  input.reveal = () => { reveal(); line.classList.remove('off'); if(mat && mat.play) mat.play(); const v = box.querySelector('.fbox'); v.classList.remove('on','ph','bad'); v.classList.add('shown'); v.querySelector('.v').textContent = p.ans; sceneMood('try'); };
}
