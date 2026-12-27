/* Slime lab (מעבדת סליים): a soft-body slime toy bought with stars.
   Entry: slimeLab(back): back is where its Back leads (by default as from the shop's other parts: shopOut, core.js). At its top, the shop's
   tab row (shopTabs, rewards.js) with the slime on. Everything the child buys or saves lives in S.slime:
   { own:{colors,addins,charms}, cur:{color, mix, rot, addins, charms, seed}, shelf:[{name, ...cur}] }
   Colours 20⭐, add-ins 15⭐, charms 25⭐; bought once, then free forever. Mint is free. */
const SLIME = (() => {
  const TAU = Math.PI * 2, N = 48, MAX_SHELF = 6, SHELF_KEEP = 60;      // MAX_SHELF: a new slime is saved up to here. SHELF_KEEP: two devices joined (core.js joinKid) may have more, and all of them stay
  const REST = {slow:4000, stop:20000};      // ms with no touch: fewer pictures a second, then none (frame)
  const COLORS = [
    {id:'mint',  n:'מנטה',  c:'#4fe0a0', p:0},  {id:'pink',  n:'ורוד',  c:'#ff8fcf', p:20},
    {id:'sky',   n:'תכלת',  c:'#5fd0f5', p:20}, {id:'lilac', n:'סגול',  c:'#a99bff', p:20},
    {id:'lemon', n:'לימון', c:'#ffd84a', p:20}, {id:'peach', n:'אפרסק', c:'#ff9a76', p:20}];
  const ADDS = [{id:'glitter', n:'נצנצים', p:15}, {id:'beads', n:'חרוזים', p:15}, {id:'foam', n:'כדורי קצף', p:15}];
  const CHARMS = [{id:'berry', n:'תות', p:25, th:.62, rf:.5}, {id:'star', n:'כוכב', p:25, th:1.32, rf:.42}, {id:'donut', n:'דונאט', p:25, th:1.86, rf:.52}];
  const NAMES = ['ענן ורוד','גלקסיה','מרשמלו','בועת קסם','לימונדה','סוכריה','קשת','שמנת','זוהר','פיצי','גלידה','מנטה-תות'];
  /* the creatures' own colours (cr-…): never sold, a creature makes them in its workshop. Magic comes from a snack */
  const CRC = (typeof CREA !== 'undefined' ? CREA : []).map(c => ({id:c.id, n:c.n, c:crGenome(c.cr).pal.body, crea:true}));
  const MAGIC = [{id:'glow', n:'זוהר', snack:'עוגיית ירח', e:'🍪'}, {id:'bounce', n:'קופצני', snack:'סוכריית קפיץ', e:'🍬'}, {id:'eyes', n:'עיני מפלצת', snack:'ענבי מפלצת', e:'🍇'}];
  const SNACK = 10, MADE_MAX = 12, jarNeed = stage => stage === 3 ? 2 : 3;      // lessons that fill a jar: a creature at full power works faster
  const COL = Object.fromEntries(COLORS.concat(CRC).map(x => [x.id, x]));
  const ICON = {
    glitter:'<svg viewBox="0 0 30 30"><path d="M15 3 Q16.5 13.5 27 15 Q16.5 16.5 15 27 Q13.5 16.5 3 15 Q13.5 13.5 15 3Z" fill="#ffc93c"/><path d="M24 4 Q24.6 7.4 28 8 Q24.6 8.6 24 12 Q23.4 8.6 20 8 Q23.4 7.4 24 4Z" fill="#ff8fcf"/><circle cx="6" cy="24" r="2" fill="#a99bff"/></svg>',
    beads:'<svg viewBox="0 0 30 30"><circle cx="9" cy="11" r="6" fill="#ff8fcf"/><circle cx="20" cy="9" r="5" fill="#53d3f5"/><circle cx="16" cy="21" r="6" fill="#ffc93c"/><g fill="#22245e" opacity=".35"><circle cx="9" cy="11" r="1.6"/><circle cx="20" cy="9" r="1.4"/><circle cx="16" cy="21" r="1.6"/></g></svg>',
    foam:'<svg viewBox="0 0 30 30"><g stroke="#d9cfe8" stroke-width="1.2"><circle cx="10" cy="10" r="5" fill="#fff"/><circle cx="20" cy="13" r="4.5" fill="#ffe3f2"/><circle cx="12" cy="21" r="4.5" fill="#e3f7ff"/><circle cx="22" cy="22" r="3.5" fill="#fff"/></g></svg>',
    berry:'<svg viewBox="0 0 30 30"><path d="M15 27 C6 21 5 11 15 11 C25 11 24 21 15 27Z" fill="#ff4d6d"/><g fill="#ffe28a"><ellipse cx="11" cy="16" rx="1" ry="1.5"/><ellipse cx="16" cy="15" rx="1" ry="1.5"/><ellipse cx="19" cy="19" rx="1" ry="1.5"/><ellipse cx="13" cy="21" rx="1" ry="1.5"/></g><path d="M15 12 L9 7 L14 9 L15 4 L16 9 L21 7Z" fill="#38d88f"/></svg>',
    star:'<svg viewBox="0 0 30 30"><path d="M15 3 L18.5 11 L27 11.8 L20.6 17.4 L22.6 26 L15 21.4 L7.4 26 L9.4 17.4 L3 11.8 L11.5 11Z" fill="#ffd23f" stroke="#e0a500" stroke-width="1.4" stroke-linejoin="round"/><circle cx="12.6" cy="15" r="1.2" fill="#22245e"/><circle cx="17.4" cy="15" r="1.2" fill="#22245e"/></svg>',
    donut:'<svg viewBox="0 0 30 30"><path fill-rule="evenodd" d="M15 4a11 11 0 1 1 0 22a11 11 0 1 1 0-22zm0 7.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7z" fill="#e8b27a"/><path fill-rule="evenodd" d="M15 6.5a8.5 8.5 0 1 1 0 17a8.5 8.5 0 1 1 0-17zm0 5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7z" fill="#ff7fb6"/><g stroke-width="1.6" stroke-linecap="round"><path d="M9 12l2 1" stroke="#fff"/><path d="M20 10l1 2" stroke="#53d3f5"/><path d="M19 20l2-1" stroke="#ffd23f"/><path d="M10 19l1 2" stroke="#38d88f"/></g></svg>',
    glow:'<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="12" fill="#fff6b0" opacity=".45"/><circle cx="15" cy="15" r="7.5" fill="#ffe55c"/><g stroke="#ffc93c" stroke-width="2" stroke-linecap="round"><path d="M15 1.5v3.5M15 25v3.5M1.5 15H5M25 15h3.5M5.5 5.5l2.4 2.4M22.1 22.1l2.4 2.4M5.5 24.5l2.4-2.4M22.1 7.9l2.4-2.4"/></g></svg>',
    bounce:'<svg viewBox="0 0 30 30"><ellipse cx="15" cy="27" rx="8" ry="2" fill="#22245e" opacity=".2"/><circle cx="15" cy="11" r="7.5" fill="#53d3f5"/><circle cx="12.5" cy="8.5" r="2" fill="#fff" opacity=".8"/><path d="M8 21q3.5 2 7 0q3.5-2 7 0" stroke="#7d6bff" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
    eyes:'<svg viewBox="0 0 30 30"><circle cx="9.5" cy="15" r="7" fill="#fff" stroke="#22245e" stroke-width="1.4"/><circle cx="20.5" cy="15" r="7" fill="#fff" stroke="#22245e" stroke-width="1.4"/><circle cx="11" cy="16.5" r="3.2" fill="#22245e"/><circle cx="19" cy="13.5" r="3.2" fill="#22245e"/><circle cx="10" cy="15.5" r="1" fill="#fff"/><circle cx="18" cy="12.5" r="1" fill="#fff"/></svg>',
    lock:'<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3" fill="#22245e"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="#22245e" stroke-width="2.6" fill="none"/></svg>'
  };

  /* ---------- profile data ---------- */
  const fresh = () => ({color:'mint', mix:null, rot:.4, addins:[], charms:[], magic:[], seed:(Math.random() * 1e6) | 0});
  const okName = n => NAMES.includes(n) || /^סליים \d{1,2}$/.test(n);
  const known = (a, list) => (Array.isArray(a) ? a : []).filter(id => list.some(x => x.id === id));
  const LOOK = ['name','color','mix','rot','addins','charms','magic','seed'], trim = (o, keys) => Object.keys(o).forEach(k => { if(!keys.includes(k)) delete o[k]; });   // only the fields the lab uses
  function state(p){                      // p: a profile to check (an import, app start); the current child by default
    p = p || S;
    if(!isObj(p.slime)) p.slime = {};
    const s = p.slime; trim(s, ['own','cur','shelf','jar','made']);
    if(!isObj(s.own)) s.own = {}; trim(s.own, ['colors','addins','charms','magic']);
    for(const [k, list] of [['colors', COLORS.concat(CRC)], ['addins', ADDS], ['charms', CHARMS], ['magic', MAGIC]]) s.own[k] = [...new Set(known(s.own[k], list))];   // known ids, once each
    if(!s.own.colors.includes('mint')) s.own.colors.unshift('mint');
    if(!isObj(s.cur) || !hasKey(COL, s.cur.color)) s.cur = fresh();
    const c = s.cur; trim(c, LOOK);
    c.addins = known(c.addins, ADDS).filter(id => s.own.addins.includes(id));
    c.charms = known(c.charms, CHARMS).filter(id => s.own.charms.includes(id));
    c.magic = known(c.magic, MAGIC).filter(id => s.own.magic.includes(id));
    if(c.mix && (!hasKey(COL, c.mix) || c.mix === c.color)) c.mix = null;
    if(typeof c.seed !== 'number') c.seed = (Math.random() * 1e6) | 0;
    c.rot = +c.rot || 0;
    // the shelf: MAX_SHELF slimes, or more after two devices were joined; a name not from NAMES (or "סליים 3") gets a new one, as when saving
    if(!Array.isArray(s.shelf)) s.shelf = [];
    if(s.shelf.length > SHELF_KEEP || !s.shelf.every(isObj)) s.shelf = s.shelf.filter(isObj).slice(0, SHELF_KEEP);
    s.shelf.forEach((x, i) => { trim(x, LOOK);
      if(!okName(x.name)){ const used = new Set(s.shelf.map(y => y.name)); x.name = NAMES.find(n => !used.has(n)) || `סליים ${i + 1}`; }
      if(!hasKey(COL, x.color)) x.color = 'mint';
      if(x.mix && (!hasKey(COL, x.mix) || x.mix === x.color)) x.mix = null;
      x.addins = known(x.addins, ADDS); x.charms = known(x.charms, CHARMS); x.magic = known(x.magic, MAGIC); x.rot = +x.rot || 0;
      if(typeof x.seed !== 'number') x.seed = 1;
    });
    // the workshop: how full each creature's jar is (lessons), and the creatures' shelf (what they made, newest first)
    const jar = {}; CRC.forEach(x => { const v = isObj(s.jar) && hasKey(s.jar, x.id) ? Math.floor(+s.jar[x.id]) : 0; if(v > 0) jar[x.id] = Math.min(3, v); }); s.jar = jar;
    s.made = (Array.isArray(s.made) ? s.made : []).filter(x => isObj(x) && typeof x.cr === 'string' && CRC.some(y => y.id === x.cr)).slice(0, SHELF_KEEP)
      .map(x => ({cr:x.cr, magic:[...new Set(known(x.magic, MAGIC))], seed: typeof x.seed === 'number' ? x.seed : 1, rot: +x.rot || 0}));
    return s;
  }
  const owned = (kind, id) => state().own[kind].includes(id);

  /* ---------- helpers ---------- */
  function rng(seed){ let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const hex = h => [1,3,5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mixc = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const rgba = (c, al) => `rgba(${c[0]},${c[1]},${c[2]},${al})`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function area(p){ let s = 0; for(let i = 0; i < N; i++){ const a = p[i], b = p[(i + 1) % N]; s += a.x * b.y - b.x * a.y; } return s / 2; }
  function centroid(p, out){ let x = 0, y = 0; for(let i = 0; i < N; i++){ x += p[i].x; y += p[i].y; } out.x = x / N; out.y = y / N; return out; }

  /* ---------- soft body: a ring of mass points, edge and bending springs, an area (pressure) constraint, gentle shape matching ---------- */
  function makeBody(cx, cy, R, seed, wobble){
    const r = rng(seed), ph = [r() * TAU, r() * TAU], p = [], q = [], rest = [];
    for(let i = 0; i < N; i++){
      const a = i / N * TAU, k = 1 + (wobble || 0) * (Math.sin(2 * a + ph[0]) * .6 + Math.sin(3 * a + ph[1]) * .4);
      const x = cx + Math.cos(a) * R * 1.12 * k, y = cy + Math.sin(a) * R * (Math.sin(a) > 0 ? .78 : .95) * k;
      p.push({x, y}); q.push({x, y}); rest.push({x: x - cx, y: y - cy});
    }
    const b = {p, q, rest, R, home:{x:cx, y:cy}, L0:[], L2:[], A0:0, P0:0, c:{x:cx, y:cy}, tmp:{x:0, y:0}, g:new Float64Array(2 * N), grab:new Float32Array(N), snap:0};
    for(let i = 0; i < N; i++){ const d = Math.hypot(p[(i + 1) % N].x - p[i].x, p[(i + 1) % N].y - p[i].y); b.L0.push(d); b.P0 += d; b.L2.push(Math.hypot(p[(i + 2) % N].x - p[i].x, p[(i + 2) % N].y - p[i].y)); }
    b.A0 = area(p);
    return b;
  }
  const BM = {x:0, y:0, i:0};
  function bodyMap(b, th, rf, out){
    out = out || BM;
    const f = (((th / TAU) % 1) + 1) % 1 * N, i = Math.floor(f) % N, j = (i + 1) % N, t = f - Math.floor(f), c = b.c;
    const x = b.p[i].x + (b.p[j].x - b.p[i].x) * t, y = b.p[i].y + (b.p[j].y - b.p[i].y) * t;
    out.x = c.x + (x - c.x) * rf; out.y = c.y + (y - c.y) * rf; out.i = i; return out;
  }
  function twist(b, i){ const j = (i + 1) % N; return Math.atan2(b.p[j].y - b.p[i].y, b.p[j].x - b.p[i].x) - Math.atan2(b.rest[j].y - b.rest[i].y, b.rest[j].x - b.rest[i].x); }
  function step(b, drag, t, W, H){
    const p = b.p, q = b.q, g = b.g, grab = b.grab;
    for(let i = 0; i < N; i++){ const P = p[i], Q = q[i], vx = (P.x - Q.x) * .955, vy = (P.y - Q.y) * .955; Q.x = P.x; Q.y = P.y; P.x += vx; P.y += vy; }
    const breathe = reduced ? 1 : 1 + .014 * Math.sin(t * 1.7);
    const shape = .007 + .03 * b.snap;                       // stronger shape memory right after a release: it snaps back and jiggles
    b.snap *= .97;
    for(let it = 0; it < 6; it++){
      for(let i = 0; i < N; i++){
        const j = (i + 1) % N, A = p[i], B = p[j], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1e-6, k = (d - b.L0[i]) / d * .15;
        A.x += dx * k; A.y += dy * k; B.x -= dx * k; B.y -= dy * k;
      }
      for(let i = 0; i < N; i++){                            // bending: keeps the rim smooth, no spikes
        const j = (i + 2) % N, A = p[i], B = p[j], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1e-6, k = (d - b.L2[i]) / d * .06;
        A.x += dx * k; A.y += dy * k; B.x -= dx * k; B.y -= dy * k;
      }
      // pressure keeps the area; while pulling, it acts mostly where the child holds, so the far side doesn't puff up into a bump
      const C = area(p) - b.A0 * breathe; let s = 0;
      for(let i = 0; i < N; i++){ const a = p[(i + N - 1) % N], c = p[(i + 1) % N], gx = .5 * (c.y - a.y), gy = .5 * (a.x - c.x), w = drag ? .12 + .88 * grab[i] : 1; g[2 * i] = gx; g[2 * i + 1] = gy; s += w * (gx * gx + gy * gy); }
      const lam = -C / (s || 1) * .8;
      for(let i = 0; i < N; i++){ const w = drag ? .12 + .88 * grab[i] : 1; p[i].x += lam * w * g[2 * i]; p[i].y += lam * w * g[2 * i + 1]; }
      const c = centroid(p, b.tmp), hx = (b.home.x - c.x) * .018, hy = (b.home.y - c.y) * .018;
      for(let i = 0; i < N; i++){ p[i].x += (c.x + b.rest[i].x - p[i].x) * shape + hx; p[i].y += (c.y + b.rest[i].y - p[i].y) * shape + hy; }
      if(drag){
        // the side the child is NOT holding stays stuck to the mat, so a hard pull stretches the slime instead of dragging it away
        for(let i = 0; i < N; i++){ const hold = 1 - grab[i]; if(hold > 0){ const k = .07 * hold * hold; p[i].x += (b.home.x + b.rest[i].x - p[i].x) * k; p[i].y += (b.home.y + b.rest[i].y - p[i].y) * k; } }
        for(const G of drag.pts){ const tx = G.ox + drag.dx * G.w, ty = G.oy + drag.dy * G.w; p[G.i].x += (tx - p[G.i].x) * .3 * G.w; p[G.i].y += (ty - p[G.i].y) * .3 * G.w; }
      }
    }
    for(let i = 0; i < N; i++){ const P = p[i]; P.x = clamp(P.x, 8, W - 8); P.y = clamp(P.y, 8, H - 8); }
    centroid(p, b.c);
  }

  /* ---------- the look: colours and seeded add-ins ---------- */
  function genParts(seed){
    const r = rng(seed), out = {glitter:[], beads:[], foam:[], bubbles:[]};
    const GL = ['#ffd23f','#ffffff','#ff5fae','#c8b8ff','#7fe8ff'], BE = ['#ff6fae','#53d3f5','#ffd23f','#7d6bff','#38d88f','#ff9a76'], FO = ['#ffffff','#ffe3f2','#e3f7ff','#fff3c4'];
    for(let i = 0; i < 70; i++) out.glitter.push({th:r() * TAU, rf:Math.sqrt(r()) * .86, s:1 + r() * 1.7, c:GL[i % GL.length], ph:r() * TAU, rot:r() * TAU});
    for(let i = 0; i < 15; i++) out.beads.push({th:r() * TAU, rf:.15 + Math.sqrt(r()) * .66, s:.042 + r() * .02, c:BE[i % BE.length]});
    for(let i = 0; i < 28; i++) out.foam.push({th:r() * TAU, rf:Math.sqrt(r()) * .82, s:.022 + r() * .02, c:FO[i % FO.length]});
    for(let i = 0; i < 6; i++) out.bubbles.push({th:r() * TAU, rf:.2 + r() * .6, s:.012 + r() * .018});
    return out;
  }
  function smoothPath(p){
    const path = new Path2D();
    path.moveTo((p[N - 1].x + p[0].x) / 2, (p[N - 1].y + p[0].y) / 2);
    for(let i = 0; i < N; i++){ const P = p[i], Q = p[(i + 1) % N]; path.quadraticCurveTo(P.x, P.y, (P.x + Q.x) / 2, (P.y + Q.y) / 2); }
    path.closePath(); return path;
  }
  function drawStar(ctx, s){
    ctx.beginPath();
    for(let k = 0; k < 10; k++){ const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? s * .46 : s; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineJoin = 'round'; ctx.lineWidth = s * .12; ctx.strokeStyle = '#e09a00'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-s * .25, -s * .3, s * .18, s * .09, -.6, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
    ctx.fillStyle = '#22245e'; ctx.beginPath(); ctx.arc(-s * .17, s * .02, s * .07, 0, TAU); ctx.arc(s * .17, s * .02, s * .07, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0, s * .1, s * .1, .2, Math.PI - .2); ctx.lineWidth = s * .06; ctx.strokeStyle = '#22245e'; ctx.stroke();
  }
  const SEEDS = [[-.4,-.05],[0,-.15],[.4,-.05],[-.22,.3],[.22,.3],[0,.62],[-.5,.32],[.5,.32]];
  function drawBerry(ctx, s){
    const g = ctx.createLinearGradient(0, -s * .5, 0, s); g.addColorStop(0, '#ff6b81'); g.addColorStop(1, '#d81f4a');
    ctx.beginPath(); ctx.moveTo(0, s); ctx.bezierCurveTo(-s * .95, s * .35, -s * .85, -s * .55, 0, -s * .45); ctx.bezierCurveTo(s * .85, -s * .55, s * .95, s * .35, 0, s); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = '#ffe28a';
    for(const [x, y] of SEEDS){ ctx.beginPath(); ctx.ellipse(x * s, y * s, s * .05, s * .085, x * .6, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#2fbf75';
    for(let k = 0; k < 5; k++){ ctx.save(); ctx.translate(0, -s * .45); ctx.rotate(-Math.PI / 2 + (k - 2) * .55); ctx.beginPath(); ctx.ellipse(s * .26, 0, s * .26, s * .1, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.ellipse(-s * .38, s * .02, s * .1, s * .2, .3, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
  }
  function drawDonut(ctx, s){
    const r = rng(7), ring = (ro, ri, wav) => { ctx.beginPath(); for(let k = 0; k <= 48; k++){ const a = k / 48 * TAU, rr = ro + (wav ? Math.sin(a * 9) * s * .05 : 0); k ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.moveTo(ri, 0); ctx.arc(0, 0, ri, 0, TAU, true); };
    ring(s, s * .32, false); ctx.fillStyle = '#e8b27a'; ctx.fill('evenodd');
    ring(s * .82, s * .32, true); ctx.fillStyle = '#ff7fb6'; ctx.fill('evenodd');
    const SP = ['#ffffff','#53d3f5','#ffd23f','#38d88f','#7d6bff'];
    ctx.lineCap = 'round'; ctx.lineWidth = s * .08;
    for(let k = 0; k < 10; k++){ const a = r() * TAU, rr = s * (.45 + r() * .28), o = r() * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); ctx.lineTo(Math.cos(a) * rr + Math.cos(o) * s * .14, Math.sin(a) * rr + Math.sin(o) * s * .14); ctx.strokeStyle = SP[k % SP.length]; ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(-s * .45, -s * .45, s * .16, s * .07, -.8, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
  }
  const HL = {x:0, y:0, i:0}, HS = {x:0, y:0, i:0}, H2 = {x:0, y:0, i:0};
  function drawSlime(ctx, b, look, t, live){
    const p = b.p, c = b.c, R = b.R, base = hex(look.color), light = mixc(base, [255,255,255], .55), deep = mixc(base, [59,31,107], .38);
    let minX = 1e9, maxX = -1e9, maxY = -1e9; for(let i = 0; i < N; i++){ const P = p[i]; if(P.x < minX) minX = P.x; if(P.x > maxX) maxX = P.x; if(P.y > maxY) maxY = P.y; }
    ctx.beginPath(); ctx.ellipse(c.x, maxY + R * .02, (maxX - minX) * .47, R * .1, 0, 0, TAU); ctx.fillStyle = 'rgba(70,40,140,.2)'; ctx.fill();
    const path = smoothPath(p), g = ctx.createRadialGradient(c.x - R * .35, c.y - R * .42, R * .08, c.x, c.y, R * 1.3);
    if(look.magic && look.magic.has('glow')){      // a soft light around the slime, breathing while the lab is open
      const pulse = live && !reduced ? .7 + .3 * Math.sin(t * 2.2) : 1;
      const halo = mixc(base, [255,236,120], .45);
      ctx.save(); ctx.shadowColor = rgba(halo, 1); ctx.shadowBlur = R * .7 * pulse; ctx.fillStyle = rgba(halo, 1); ctx.fill(path); ctx.fill(path);
      ctx.lineWidth = R * .1 * pulse; ctx.strokeStyle = rgba(halo, .55); ctx.stroke(path); ctx.restore();
    }
    g.addColorStop(0, rgba(light, .97)); g.addColorStop(.5, rgba(base, .94)); g.addColorStop(1, rgba(deep, .96));
    ctx.fillStyle = g; ctx.fill(path);
    ctx.save(); ctx.clip(path);
    if(look.color2 && look.mix > 0){
      const c2 = hex(look.color2), c2l = mixc(c2, [255,255,255], .45); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for(let arm = 0; arm < 3; arm++){
        const steps = 44, len = Math.max(2, Math.round(steps * look.mix)); ctx.beginPath();
        for(let k = 0; k <= len; k++){ const u = k / steps, P = bodyMap(b, look.rot + arm * TAU / 3 + u * Math.PI * 2.1, .06 + u * .8); k ? ctx.lineTo(P.x, P.y) : ctx.moveTo(P.x, P.y); }
        ctx.strokeStyle = rgba(c2, .78); ctx.lineWidth = R * .12; ctx.stroke();
        ctx.strokeStyle = rgba(c2l, .5); ctx.lineWidth = R * .035; ctx.stroke();
      }
    }
    const parts = look.parts;
    ctx.lineWidth = 1.2;
    for(const B of parts.bubbles){ const P = bodyMap(b, B.th, B.rf); ctx.beginPath(); ctx.arc(P.x, P.y, R * B.s, 0, TAU); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.stroke(); ctx.beginPath(); ctx.arc(P.x - R * B.s * .35, P.y - R * B.s * .35, R * B.s * .3, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill(); }
    if(look.adds.has('foam')) for(const F of parts.foam){
      const P = bodyMap(b, F.th, F.rf), r = R * F.s, fg = ctx.createRadialGradient(P.x - r * .35, P.y - r * .35, r * .1, P.x, P.y, r);
      fg.addColorStop(0, '#fff'); fg.addColorStop(1, F.c === '#ffffff' ? '#e9e2f3' : F.c);
      ctx.beginPath(); ctx.arc(P.x, P.y, r, 0, TAU); ctx.fillStyle = fg; ctx.globalAlpha = .9; ctx.fill(); ctx.globalAlpha = 1;
    }
    if(look.adds.has('beads')) for(const D of parts.beads){
      const P = bodyMap(b, D.th, D.rf), r = R * D.s, bc = hex(D.c), bg = ctx.createRadialGradient(P.x - r * .4, P.y - r * .4, r * .1, P.x, P.y, r);
      bg.addColorStop(0, rgba(mixc(bc, [255,255,255], .6), 1)); bg.addColorStop(1, rgba(mixc(bc, [40,20,90], .2), 1));
      ctx.beginPath(); ctx.arc(P.x, P.y, r, 0, TAU); ctx.fillStyle = bg; ctx.fill();
      ctx.beginPath(); ctx.ellipse(P.x, P.y, r * .32, r * .26, 0, 0, TAU); ctx.fillStyle = rgba(mixc(bc, [40,20,90], .45), .8); ctx.fill();
    }
    if(look.adds.has('glitter')) for(const G of parts.glitter){
      const P = bodyMap(b, G.th, G.rf), s = G.s * R / 110, a = live && !reduced ? .45 + .55 * Math.abs(Math.sin(t * 2.4 + G.ph)) : .9;
      ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(G.rot); ctx.globalAlpha = a; ctx.fillStyle = G.c;
      ctx.beginPath(); ctx.moveTo(0, -s * 2.2); ctx.lineTo(s * .7, 0); ctx.lineTo(0, s * 2.2); ctx.lineTo(-s * .7, 0); ctx.closePath();
      ctx.moveTo(-s * 1.6, 0); ctx.lineTo(0, s * .5); ctx.lineTo(s * 1.6, 0); ctx.lineTo(0, -s * .5); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    for(const C of CHARMS) if(look.charms.has(C.id)){
      const P = bodyMap(b, C.th * Math.PI, C.rf), s = R * .19;
      ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(twist(b, P.i) + (C.id === 'star' ? -.15 : .2));
      if(C.id === 'berry') drawBerry(ctx, s); else if(C.id === 'star') drawStar(ctx, s); else drawDonut(ctx, s);
      ctx.restore();
    }
    if(look.magic && look.magic.has('eyes')) for(const k of [-1, 1]){      // two googly monster eyes that look around
      const P = bodyMap(b, -Math.PI / 2 + k * .55, .5), r = R * .2, lx = live && !reduced ? Math.sin(t * 1.3 + k) : .3, ly = live && !reduced ? Math.cos(t * .9) : .3;
      ctx.beginPath(); ctx.arc(P.x, P.y, r, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = R * .02; ctx.strokeStyle = rgba(deep, .7); ctx.stroke();
      ctx.beginPath(); ctx.arc(P.x + lx * r * .38, P.y + ly * r * .38, r * .48, 0, TAU); ctx.fillStyle = '#22245e'; ctx.fill();
      ctx.beginPath(); ctx.arc(P.x + lx * r * .38 - r * .16, P.y + ly * r * .38 - r * .16, r * .14, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
    }
    ctx.fillStyle = rgba(base, .16); ctx.fill(path);
    const now = performance.now();
    for(const D of look.dimples){
      const age = (now - D.t0) / 1100; if(age > 1) continue;
      const P = bodyMap(b, D.th, D.rf), r = R * (.26 + .12 * age), dg = ctx.createRadialGradient(P.x + r * .15, P.y + r * .2, r * .05, P.x, P.y, r);
      dg.addColorStop(0, rgba(deep, .62 * (1 - age))); dg.addColorStop(1, rgba(deep, 0));
      ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(P.x, P.y, r, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(P.x, P.y, r * .7, Math.PI * 1.05, Math.PI * 1.6); ctx.lineWidth = R * .035; ctx.strokeStyle = `rgba(255,255,255,${.7 * (1 - age)})`; ctx.stroke();
    }
    ctx.lineJoin = 'round'; ctx.lineWidth = R * .3; ctx.strokeStyle = rgba(deep, .2); ctx.stroke(path);
    ctx.lineWidth = R * .1; ctx.strokeStyle = rgba(deep, .16); ctx.stroke(path);
    const hl = bodyMap(b, Math.PI * 1.25, .6, HL), hs = bodyMap(b, Math.PI * 1.12, .82, HS), h2 = bodyMap(b, Math.PI * 1.62, .74, H2);
    ctx.save(); ctx.translate(hl.x, hl.y); ctx.rotate(-.62);
    const gg = ctx.createLinearGradient(0, -R * .17, 0, R * .17); gg.addColorStop(0, 'rgba(255,255,255,.85)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.beginPath(); ctx.ellipse(0, 0, R * .36, R * .15, 0, 0, TAU); ctx.fillStyle = gg; ctx.fill(); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.arc(hs.x, hs.y, R * .045, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(h2.x, h2.y, R * .025, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.lineWidth = 1.5; ctx.strokeStyle = rgba(deep, .4); ctx.stroke(path);
  }
  const lookOf = s => ({color:COL[s.color].c, color2:s.mix ? COL[s.mix].c : null, mix:s.mix ? 1 : 0, rot:s.rot || 0, adds:new Set(s.addins || []), charms:new Set(s.charms || []), magic:new Set(s.magic || []), dimples:[], parts:genParts(s.seed || 1)});

  /* ---------- sounds: the game's WebAudio helpers, only ever called from a tap ---------- */
  const safe = f => () => { try{ f(); }catch(e){} };
  const SND = {
    squish: safe(() => { noiseFx(.28, 'lowpass', 900, 160, .3); slideFx(210, 85, 0, .26, 'sine', .25); }),
    pop:    safe(() => { slideFx(520, 1150, 0, .07, 'sine', .22); noiseFx(.05, 'lowpass', 3000, 900, .08); }),
    boing:  safe(() => { slideFx(180, 520, 0, .16, 'sine', .2); slideFx(520, 240, .16, .2, 'sine', .14); }),
    tinkle: safe(() => { [1568, 2093, 2637].forEach((f, i) => slideFx(f, f * 1.02, i * .06, .25, 'triangle', .07)); }),
    swirl:  safe(() => { slideFx(260, 640, 0, .6, 'triangle', .08); noiseFx(.6, 'lowpass', 600, 1800, .08); })
  };

  const SLSND = (() => {
    let nb = null;
    const A = () => { try{ return ac(); }catch(e){ return null; } };
    const noise = a => { if(nb && nb.sampleRate === a.sampleRate) return nb; const n = a.sampleRate | 0; nb = a.createBuffer(1, n, a.sampleRate); const d = nb.getChannelData(0); for(let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return nb; };
    const out = (a, node, t, end) => { node.connect(a.destination); };
    function crackle(a, t, vol, lo){                     // one tiny click: a few ms of bright noise
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), d = .004 + Math.random() * .007;
      src.buffer = noise(a); f.type = 'highpass'; f.frequency.value = lo;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      src.connect(f); f.connect(g); out(a, g); src.start(t, Math.random() * .9, d + .01);
    }
    function bubble(a, t, f0, vol){                      // a wet little "plop": a sine that drops in pitch
      const o = a.createOscillator(), g = a.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * .5, t + .04);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + .05);
      o.connect(g); out(a, g); o.start(t); o.stop(t + .06);
    }
    function squelch(a, t, dur, vol){                    // the "פצצצ": band-passed noise whose loudness flutters like air escaping
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = noise(a); f.type = 'bandpass'; f.Q.value = 1.6;
      f.frequency.setValueAtTime(420 + Math.random() * 160, t); f.frequency.exponentialRampToValueAtTime(1300 + Math.random() * 500, t + dur);
      g.gain.setValueAtTime(.0001, t);
      for(let k = t; k < t + dur; k += .009 + Math.random() * .016) g.gain.setValueAtTime(vol * (.15 + Math.random() * .85) * (1 - (k - t) / dur * .7), k);
      g.gain.setValueAtTime(.0001, t + dur);
      src.connect(f); f.connect(g); out(a, g); src.start(t, Math.random() * .5, dur + .02);
      for(let i = 0; i < 3; i++) bubble(a, t + Math.random() * dur, 380 + Math.random() * 520, vol * .45);
    }
    const crunchOf = look => (look.adds.has('beads') ? 1 : 0) + (look.adds.has('foam') ? 1.3 : 0) + (look.adds.has('glitter') ? .15 : 0) + look.charms.size * .2;
    const go = f => (...x) => { const a = A(); if(!a) return; try{ f(a, a.currentTime, ...x); }catch(e){} };
    return {
      grab: go((a, t, look) => { squelch(a, t, .2, .32); const c = crunchOf(look); for(let i = 0; i < Math.round(c * 7); i++) crackle(a, t + Math.random() * .18, .05 + Math.random() * .09, 2200 + Math.random() * 3500); }),
      // called every frame while pulling: the faster the pull, the more pops and crackles
      pull: go((a, t, look, speed, stretch) => {
        const c = crunchOf(look), wet = Math.min(3, speed * .05 + (stretch > .25 && Math.random() < .06 ? 1 : 0)), dry = Math.min(6, speed * c * .09);
        for(let i = 0; i < Math.floor(wet + Math.random()); i++) bubble(a, t + Math.random() * .016, 500 + Math.random() * 900, .05 + Math.random() * .05);
        for(let i = 0; i < Math.floor(dry + Math.random()); i++) crackle(a, t + Math.random() * .016, .04 + Math.random() * .08, 2000 + Math.random() * 4000);
        if(speed > 14 && Math.random() < .12) squelch(a, t, .12, .2);
      }),
      release: go((a, t, look, stretch) => { squelch(a, t, .1 + stretch * .14, .28); bubble(a, t + .02, 300, .2); const c = crunchOf(look); for(let i = 0; i < Math.round(c * 5 * (.4 + stretch)); i++) crackle(a, t + Math.random() * .2, .05 + Math.random() * .08, 2500 + Math.random() * 3000); }),
      poke: go((a, t, look) => { squelch(a, t, .08, .26); bubble(a, t, 620 + Math.random() * 200, .16); const c = crunchOf(look); for(let i = 0; i < Math.round(c * 4); i++) crackle(a, t + Math.random() * .08, .05 + Math.random() * .07, 2500 + Math.random() * 3000); })
    };
  })();

  /* a still picture of a slime on a small canvas (the shelves, the workshop) */
  function thumb(c, s){
    const r = c.getBoundingClientRect(); if(!r.width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), x = c.getContext('2d');
    c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const b = makeBody(r.width / 2, r.height * .52, Math.min(r.width * .3, r.height * .38), s.seed || 1, .07);
    try{ drawSlime(x, b, lookOf(s), 0, false); }catch(e){}
  }
  const madeLook = m => ({color:m.cr, mix:null, rot:m.rot, addins:[], charms:[], magic:[...m.magic], seed:m.seed});
  const madeName = m => { const mg = MAGIC.find(x => x.id === m.magic[0]); return `הסליים של ${COL[m.cr].n}${mg ? ' · ' + mg.n : ''}`; };

  /* ---------- the creatures' workshop: a grown creature fills a jar as lessons end, and a full jar becomes slime ----------
     No snack: the creature's own slime, in its colour. A snack (bought with stars) adds magic. A creature is never hungry. */
  const crStage = id => typeof creaStage === 'function' ? creaStage(id) : 1;
  function jar(id){
    if(!COL[id] || !COL[id].crea || !(S.cards[id] > 0) || crStage(id) < 2) return null;
    const need = jarNeed(crStage(id)), have = Math.min(need, state().jar[id] || 0);
    return {have, need, full: have >= need};
  }
  function jarSVG(id, f){
    const c = COL[id] ? COL[id].c : '#4fe0a0', y = 44 - Math.max(0, Math.min(1, f)) * 30;
    return `<svg viewBox="0 0 40 48" aria-hidden="true"><rect x="10" y="3" width="20" height="7" rx="2.5" fill="#b9a8ff"/><path d="M9 11h22a5 5 0 0 1 5 5v24a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V16a5 5 0 0 1 5-5z" fill="rgba(255,255,255,.7)"/>`
      + (f > 0 ? `<rect x="6" y="${y}" width="28" height="${46 - y}" rx="6" fill="${c}"/><ellipse cx="13" cy="${y + 4}" rx="3" ry="1.6" fill="#fff" opacity=".6"/>` : '')
      + `<path d="M9 11h22a5 5 0 0 1 5 5v24a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V16a5 5 0 0 1 5-5z" fill="none" stroke="#22245e" stroke-opacity=".4" stroke-width="2"/><path d="M10 18v16" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/></svg>`;
  }
  function make(id, magic){
    const s = state(), m = {cr:id, magic: magic ? [magic] : [], seed:(Math.random() * 1e6) | 0, rot:Math.random() * TAU};
    s.jar[id] = 0;
    if(!s.own.colors.includes(id)) s.own.colors.push(id);
    if(magic && !s.own.magic.includes(magic)) s.own.magic.push(magic);
    s.made.unshift(m); if(s.made.length > MADE_MAX) s.made.pop();      // the newest ones; a longer shelf (two devices joined) only stays as long
    save(); return m;
  }
  function workshop(id, back){
    const c = cardById(id), j = jar(id); if(!c || !j || !j.full) return;
    const o = h('div', 'overlay sl-sheet ws', `<div class="sl-card ws-card" role="dialog" aria-modal="true" aria-label="הסדנה של ${c.n}"></div>`), card = o.firstChild;
    const close = () => { SFX.tap(); o.remove(); back(); };
    function choose(){
      card.innerHTML = `<div class="ws-top"><span class="ws-cr">${creatureSVG(c.cr, crStage(id))}</span><span class="ws-jar full">${jarSVG(id, 1)}</span></div>
        <h3>הסדנה של ${c.n}</h3>
        <p>הצנצנת מלאה! ${c.n} יכין ממנה סליים. אפשר לתת לו חטיף, וחטיף עושה סליים עם קסם.</p>
        <div class="ws-opts">
          <button class="ws-opt" type="button" data-m=""><span class="ws-e">🫙</span><b>בלי חטיף</b><small>הסליים של ${c.n}</small><span class="pr">חינם</span></button>
          ${MAGIC.map(m => `<button class="ws-opt" type="button" data-m="${m.id}"><span class="ws-e">${m.e}</span><b>${m.snack}</b><small>סליים ${m.n}</small><span class="pr">⭐${SNACK}</span></button>`).join('')}
        </div>
        <div class="sl-row"><button class="sl-btn ghost" type="button" data-x>אחר כך</button></div>`;
      card.querySelector('[data-x]').onclick = close;
      card.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
        const mg = b.dataset.m;
        if(mg){ if(!buy(SNACK, () => {})) return; } else SFX.tap();
        work(make(id, mg || null));
      });
    }
    function work(m){
      card.innerHTML = `<div class="ws-top"><span class="ws-cr hop">${creatureSVG(c.cr, crStage(id))}</span></div><h3>${c.n} עובד...</h3><div class="ws-res"><canvas role="img" aria-label="${esc(madeName(m))}"></canvas></div>`;
      try{ SND.swirl(); }catch(e){}
      setTimeout(() => {
        if(!o.isConnected) return;
        try{ if(typeof creaSound === 'function') creaSound(true); }catch(e){}
        card.innerHTML = `<div class="ws-res big"><canvas role="img" aria-label="${esc(madeName(m))}"></canvas></div>
          <h3>יצא ${esc(madeName(m))}!</h3>
          <p>הוא עלה למדף היצורים במעבדת הסליים${m.magic.length ? ', והקסם נשאר במעבדה לתמיד' : ''}.</p>
          <div class="sl-col"><button class="sl-btn save" type="button" data-play>לשחק בו עכשיו</button><button class="sl-btn ghost" type="button" data-x>סגירה</button></div>`;
        requestAnimationFrame(() => { const cv = card.querySelector('canvas'); if(cv) thumb(cv, madeLook(m)); });
        if(typeof confetti === 'function') confetti(40);
        card.querySelector('[data-x]').onclick = close;
        card.querySelector('[data-play]').onclick = () => { SFX.tap(); o.remove(); const s = state(); s.cur = madeLook(m); state(); save(); open(back); };
      }, reduced ? 300 : 1500);
    }
    choose(); app.appendChild(o);
  }
  /* the jars fill as a lesson ends (after creatures.js has counted it, so a creature that just grew starts working at once) */
  let jarsFull = [];
  AFTER_LESSON.push(() => {
    const s = state();
    (typeof CREA !== 'undefined' ? CREA : []).forEach(c => {
      const j = jar(c.id); if(!j || j.full) return;
      s.jar[c.id] = j.have + 1; if(j.have + 1 >= j.need) jarsFull.push(c);
    });
  });
  CELEBRATE_EXTRA.push(() => {
    if(!jarsFull.length) return '';
    const list = jarsFull.splice(0), names = list.length === 1 ? `הצנצנת של ${list[0].n} מלאה` : list.length === 2 ? `הצנצנות של ${list[0].n} ושל ${list[1].n} מלאות` : `${list.length} צנצנות מלאות`;
    return `<p class="note jar-tip">🫙 ${names}! אפשר להכין סליים בבית היצורים.</p>`;
  });

  /* ---------- the screen ---------- */
  let live = null;                          // the open lab, so a re-open stops the old loop first
  function open(back){
    if(live) live.stop();
    clearFx(); L = null; app.innerHTML = '';
    const goBack = back || (typeof shopOut === 'function' ? shopOut : hub);      // opened as a part of the shop: Back as from its other parts
    app.appendChild(topbar('חנות ואוספים', () => { if(live) live.stop(); goBack(); }));      // a part of the shop: its title, and the tab row names the part
    // the shop's tab row (rewards.js), the same as on its other parts, with the slime on: any other part is one tap away
    const row = typeof shopTabs === 'function' ? shopTabs('slime', () => { if(live) live.stop(); }) : null;
    if(row) app.appendChild(row);
    const st = state();
    const wrap = h('div', 'sl-wrap pad', `
      <section class="sl-mat" aria-label="שולחן הסליים">
        <canvas class="sl-cv" role="img" aria-label="סליים שאפשר למתוח וללחוץ"></canvas>
        <p class="sl-hint"><span>${G('משוך את הסליים, או גע בו','משכי את הסליים, או געי בו')}</span></p>
      </section>
      <div class="sl-meter"><span class="lab">מד מתיחה</span><div class="sl-track"><i></i></div><b>רגוע</b></div>
      <section class="sl-panel" aria-label="מרכיבים">
        <div class="sl-grp"><h3>צבע</h3><div class="sl-chips"></div>
          <div class="sl-row"><button class="sl-btn" data-act="mix" type="button">ערבוב</button><span class="sl-note sl-mixnote"></span></div></div>
        <div class="sl-grp"><h3>תוספות</h3><div class="sl-adds" data-kind="addins"></div>
          <h3>קמעות</h3><div class="sl-adds" data-kind="charms"></div>
          <div class="sl-magic"><h3>קסם מהיצורים</h3><div class="sl-adds" data-kind="magic"></div></div></div>
        <div class="sl-foot"><span class="sl-count"></span>
          <div class="sl-row"><button class="sl-btn save" data-act="save" type="button">שמירה למדף</button><button class="sl-btn ghost" data-act="new" type="button">סליים חדש</button></div></div>
      </section>
      <section class="sl-shelf"><h3>המדף של ${S.name ? esc(S.name) : G('האלוף','האלופה')}</h3><div class="sl-slots"></div>
        <p class="sl-how">צבעים, תוספות וקמעות קונים פעם אחת בכוכבים, ואז הם שלך לתמיד. כל שיעור שמסיימים נותן עוד כוכבים.</p></section>
      <section class="sl-shelf sl-crshelf"><h3>מדף היצורים</h3><div class="sl-slots" data-made></div>
        <p class="sl-how">סליים שהיצורים הכינו בסדנה. כל צבע וכל קסם מהסדנה נשארים במעבדה לתמיד.</p></section>`);
    app.appendChild(wrap);
    const $ = s => wrap.querySelector(s);
    const cv = $('.sl-cv'), ctx = cv.getContext('2d');
    let W = 0, H = 0, body = null, drag = null, downAt = 0, downP = null, stretch = 0, best = 0, shown = -1, raf = 0, prev = null, stopped = false;
    let look = lookOf(st.cur);
    look.mixT0 = -1;

    const pill = () => { const s = app.querySelector('.ptitle .pill span'); if(s) s.textContent = S.stars; };
    function fit(){
      const r = cv.getBoundingClientRect(); if(!r.width) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      body = makeBody(W / 2, H * .5, Math.min(W * .29, H * .34), 11, 0); start();
    }
    const roMat = new ResizeObserver(fit); roMat.observe(cv);
    const loc = e => { const r = cv.getBoundingClientRect(); return {x:e.clientX - r.left, y:e.clientY - r.top}; };
    function inside(x, y){
      if(!body) return false; let ins = false; const p = body.p;
      for(let i = 0, j = N - 1; i < N; j = i++){ if((p[i].y > y) !== (p[j].y > y) && x < (p[j].x - p[i].x) * (y - p[i].y) / (p[j].y - p[i].y) + p[i].x) ins = !ins; }
      return ins || p.some(P => Math.hypot(P.x - x, P.y - y) < 22);
    }
    const hideHint = () => $('.sl-hint').classList.add('gone');
    // a touch that starts on the slime doesn't scroll the page; anywhere else on the mat scrolls as usual
    cv.addEventListener('touchstart', e => { const r = cv.getBoundingClientRect(), t = e.touches[0]; if(t && inside(t.clientX - r.left, t.clientY - r.top)) e.preventDefault(); }, {passive:false});
    cv.addEventListener('pointerdown', e => {
      const pt = loc(e); if(!inside(pt.x, pt.y)) return;
      try{ cv.setPointerCapture(e.pointerId); }catch(err){}
      downAt = performance.now(); downP = pt;
      const pts = []; body.grab.fill(0);
      body.p.forEach((P, i) => { const d = Math.hypot(P.x - pt.x, P.y - pt.y), w = Math.exp(-((d / (body.R * .7)) ** 2)); body.grab[i] = w; if(w > .22) pts.push({i, w, ox:P.x, oy:P.y}); });
      drag = {sx:pt.x, sy:pt.y, dx:0, dy:0, lx:0, ly:0, pts}; SLSND.grab(look); hideHint(); start();
    });
    cv.addEventListener('pointermove', e => {
      if(!drag) return; const pt = loc(e); let dx = pt.x - drag.sx, dy = pt.y - drag.sy; const m = Math.hypot(dx, dy), lim = body.R * 1.55;
      if(m > lim){ dx *= lim / m; dy *= lim / m; }
      const pad = body.R * .22;                                   // the pulled tip stays on the mat instead of flattening against its edge
      dx = clamp(drag.sx + dx, pad, W - pad) - drag.sx; dy = clamp(drag.sy + dy, pad, H - pad) - drag.sy;
      drag.dx = dx; drag.dy = dy;
    });
    function dimple(pt){
      const c = body.c, th = Math.atan2(pt.y - c.y, pt.x - c.x), E = bodyMap(body, th, 1), rf = Math.min(.85, Math.hypot(pt.x - c.x, pt.y - c.y) / (Math.hypot(E.x - c.x, E.y - c.y) || 1));
      const now = performance.now(); look.dimples = look.dimples.filter(D => now - D.t0 < 1100); look.dimples.push({th, rf, t0:now});
      for(const P of body.p){ const d = Math.hypot(P.x - pt.x, P.y - pt.y), w = Math.exp(-((d / (body.R * .55)) ** 2)); P.x += (c.x - P.x) * .22 * w + (P.x - c.x) * .04; P.y += (c.y - P.y) * .22 * w - (P.y - c.y) * .05; }
      SLSND.poke(look);
    }
    function release(e){
      if(!drag) return; const pt = loc(e), quick = performance.now() - downAt < 240 && Math.hypot(pt.x - downP.x, pt.y - downP.y) < 10;
      drag = null; body.snap = 1;
      if(quick) dimple(pt); else SLSND.release(look, stretch);
    }
    cv.addEventListener('pointerup', release);
    cv.addEventListener('pointercancel', () => { drag = null; if(body) body.snap = 1; });

    const fill = $('.sl-track i'), mv = $('.sl-meter b'), meter = $('.sl-meter');
    function updateMeter(){
      let per = 0; for(let i = 0; i < N; i++){ const a = body.p[i], b = body.p[(i + 1) % N]; per += Math.hypot(b.x - a.x, b.y - a.y); }
      const raw = clamp((per / body.P0 - 1.02) / .5, 0, 1); stretch += (raw - stretch) * .25; if(stretch > best) best = stretch;
      const pct = Math.round(stretch * 100); if(pct === shown) return; shown = pct;
      fill.style.width = pct + '%';
      const label = stretch < .08 ? 'רגוע' : stretch < .35 ? 'נמתח' : stretch < .72 ? 'סופר-נמתח!' : 'מתיחת-על!';
      mv.innerHTML = `${label}<small>שיא ${Math.round(best * 100)}%</small>`;
      meter.classList.toggle('max', stretch >= .72);
    }
    function frame(now){
      raf = 0;
      if(!cv.isConnected){ stop(); return; }                       // the child left the lab
      if(document.hidden) return;                                   // resumes on visibilitychange
      const t = now / 1000;
      if(look.mixT0 >= 0){ const u = reduced ? 1 : Math.min(1, (now - look.mixT0) / 1400), e = 1 - (1 - u) ** 3; look.mix = e; look.rot = look.rot0 - (1 - e) * 2.6; if(u >= 1) look.mixT0 = -1; }
      if(drag){ const sp = Math.hypot(drag.dx - drag.lx, drag.dy - drag.ly); drag.lx = drag.dx; drag.ly = drag.dy; SLSND.pull(look, sp, stretch); }
      if(body && look.magic.has('bounce') && !drag && !reduced){      // a bouncy slime hops by itself every two seconds or so
        if(!look.hopAt) look.hopAt = now + 700;
        if(now >= look.hopAt){ look.hopAt = now + 1700 + Math.random() * 900; for(const P of body.p) P.y -= body.R * .035; body.snap = 1; }
      }
      if(body){ step(body, drag, t, W, H); updateMeter(); ctx.clearRect(0, 0, W, H); drawSlime(ctx, body, look, t, true); }
      // nobody touches: after a few seconds the slime breathes at a lower rate, and then it rests until the next touch (a phone on the table keeps its battery)
      const idle = drag ? 0 : now - touched;
      if(idle < REST.slow) raf = requestAnimationFrame(frame);
      else if(idle < REST.stop) nap = setTimeout(() => { nap = 0; if(!stopped) raf = requestAnimationFrame(frame); }, 45);
    }
    let nap = 0, touched = performance.now();
    function start(){ touched = performance.now(); if(nap){ clearTimeout(nap); nap = 0; } if(!raf && !stopped) raf = requestAnimationFrame(frame); }
    const onVis = () => { if(!document.hidden && cv.isConnected) start(); }, WAKE = ['pointerdown', 'click', 'keydown'];
    document.addEventListener('visibilitychange', onVis);
    WAKE.forEach(k => document.addEventListener(k, start, true));      // any touch in the lab: the colours and the buttons change the slime too
    function stop(){
      stopped = true; if(raf) cancelAnimationFrame(raf); raf = 0; clearTimeout(nap); nap = 0;
      roMat.disconnect(); roShelf.disconnect(); document.removeEventListener('visibilitychange', onVis); WAKE.forEach(k => document.removeEventListener(k, start, true));
      if(live && live.stop === stop) live = null;
    }

    /* ---------- controls ---------- */
    const ownedN = () => st.own.colors.filter(id => !COL[id].crea).length + st.own.addins.length + st.own.charms.length;
    function persist(){ st.cur.addins = [...look.adds]; st.cur.charms = [...look.charms]; st.cur.magic = [...look.magic]; save(); }
    function renderChips(){
      $('.sl-chips').innerHTML = COLORS.concat(CRC.filter(x => owned('colors', x.id))).map(x => { const have = owned('colors', x.id);
        return `<button class="sl-chip${have ? '' : ' locked'}${x.crea ? ' crea' : ''}" type="button" style="--c:${x.c}" data-c="${x.id}" aria-pressed="${x.id === st.cur.color}" aria-label="${x.crea ? 'הסליים של ' + x.n : x.n}${have ? '' : `, ${x.p} כוכבים`}">${have ? '' : `<span class="sl-lock">${ICON.lock}</span><span class="sl-price">⭐${x.p}</span>`}</button>`; }).join('');
      const others = st.own.colors.filter(id => id !== st.cur.color);
      $('.sl-mixnote').textContent = st.cur.mix ? `${COL[st.cur.color].n} מעורבב עם ${COL[st.cur.mix].n}` : others.length ? `יתערבב עם ${COL[pickMix()].n}` : 'כדי לערבב צריך עוד צבע';
      $('[data-act=mix]').classList.toggle('off', !others.length);
    }
    function pickMix(){ const others = st.own.colors.filter(id => id !== st.cur.color); return prev && others.includes(prev) ? prev : others[0]; }
    function renderAdds(){
      $('.sl-magic').hidden = !st.own.magic.length;      // magic is never sold: it shows once a creature has made it
      for(const [kind, list, set] of [['addins', ADDS, look.adds], ['charms', CHARMS, look.charms], ['magic', MAGIC.filter(m => owned('magic', m.id)), look.magic]]){
        wrap.querySelector(`.sl-adds[data-kind=${kind}]`).innerHTML = list.map(a => { const have = owned(kind, a.id);
          return `<button class="sl-add${have ? '' : ' locked'}" type="button" data-id="${a.id}" aria-pressed="${set.has(a.id)}">${ICON[a.id]}<span>${a.n}</span><span class="pr">${have ? (set.has(a.id) ? '✓ בפנים' : 'שלי') : '⭐' + a.p}</span></button>`; }).join('');
      }
    }
    const renderCount = () => { $('.sl-count').textContent = `יש לך ${ownedN()} מתוך ${COLORS.length + ADDS.length + CHARMS.length} מרכיבים`; };
    function renderAll(){ renderChips(); renderAdds(); renderCount(); }

    function setColor(id){ if(id === st.cur.color) return; prev = st.cur.color; st.cur.color = id; st.cur.mix = null; look.color = COL[id].c; look.color2 = null; look.mix = 0; look.mixT0 = -1; save(); SND.pop(); renderChips(); }
    $('.sl-chips').addEventListener('click', e => {
      const b = e.target.closest('.sl-chip'); if(!b) return; const x = COL[b.dataset.c];
      if(owned('colors', x.id)) setColor(x.id); else buySheet('colors', x, () => setColor(x.id));
    });
    $('[data-act=mix]').addEventListener('click', () => {
      const other = pickMix(); if(!other){ SND.pop(); toastLite('כדי לערבב צריך עוד צבע. אפשר לקנות צבע בכוכבים!'); return; }
      st.cur.mix = other; st.cur.rot = Math.random() * TAU; prev = other;
      look.color2 = COL[other].c; look.rot0 = st.cur.rot; look.mixT0 = performance.now(); look.mix = .01; save(); SND.swirl(); renderChips(); start();
    });
    wrap.querySelectorAll('.sl-adds').forEach(el => el.addEventListener('click', e => {
      const b = e.target.closest('.sl-add'); if(!b) return; const kind = el.dataset.kind, id = b.dataset.id, list = kind === 'addins' ? ADDS : CHARMS, set = kind === 'addins' ? look.adds : kind === 'magic' ? look.magic : look.charms;
      const turnOn = () => { set.add(id); persist(); if(id === 'bounce') SND.boing(); else SND.tinkle(); renderAdds(); };
      if(kind === 'magic' && !owned(kind, id)) return;
      if(!owned(kind, id)){ buySheet(kind, list.find(a => a.id === id), turnOn); return; }
      if(set.has(id)){ set.delete(id); persist(); SND.pop(); renderAdds(); } else turnOn();
    }));
    $('[data-act=new]').addEventListener('click', () => {
      st.cur = fresh(); look = lookOf(st.cur); look.mixT0 = -1; best = 0; shown = -1; save();
      if(body) body = makeBody(W / 2, H * .5, body.R, 11, 0);
      renderAll(); SLSND.poke(look);
    });
    $('[data-act=save]').addEventListener('click', () => {
      // (a shelf that a join made longer: how many places, and the way that costs one slime only)
      const over = st.shelf.length - MAX_SHELF + 1;
      if(over > 0){ SFX.soft(); toastLite(over===1 ? `המדף מלא! ${G('גע','געי')} בסליים במדף כדי לפנות מקום` : `המדף מלא! צריך לפנות ${heNum(over, false, true)} מקומות, או להחליף סליים אחד מהמדף`); return; }
      const used = new Set(st.shelf.map(s => s.name)), name = NAMES.find(n => !used.has(n)) || `סליים ${st.shelf.length + 1}`;
      st.shelf.push({name, ...copyCur()}); save(); SND.tinkle(); renderShelf(); toastLite(`"${name}" נשמר במדף!`);
    });
    const copyCur = () => ({color:st.cur.color, mix:st.cur.mix, rot:st.cur.rot, addins:[...look.adds], charms:[...look.charms], magic:[...look.magic], seed:st.cur.seed});

    /* ---------- buying: a small sheet inside the page (the Android back button closes it) ---------- */
    function sheet(html){
      const o = h('div', 'overlay sl-sheet', `<div class="sl-card" role="dialog" aria-modal="true">${html}</div>`);
      o.addEventListener('click', e => { if(e.target === o) o.remove(); });
      app.appendChild(o); return o;
    }
    function buySheet(kind, item, after){
      const pic = kind === 'colors' ? `<span class="sl-bigchip" style="--c:${item.c}"></span>` : `<span class="sl-bigicon">${ICON[item.id]}</span>`;
      const short = item.p - S.stars;
      const o = sheet(`${pic}<h3>${item.n}</h3>
        ${short > 0 ? `<p>חסרים לך עוד ⭐${short}. כל שיעור שמסיימים נותן כוכבים!</p><div class="sl-row"><button class="sl-btn" data-x>הבנתי</button></div>`
                    : `<p>${kind === 'colors' ? 'צבע חדש לסליים' : kind === 'addins' ? 'תוספת לסליים' : 'קמע שנכנס לתוך הסליים'}. קונים פעם אחת, ואז ${kind === 'colors' ? 'הוא' : 'היא'} שלך לתמיד.</p>
                       <div class="sl-row"><button class="sl-btn save" data-buy>${G('קנה','קני')} · ⭐${item.p}</button><button class="sl-btn ghost" data-x>לא עכשיו</button></div>`}`);
      o.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { SFX.tap(); o.remove(); });
      const bb = o.querySelector('[data-buy]');
      if(bb) bb.onclick = () => { o.remove(); if(buy(item.p, () => { st.own[kind].push(item.id); })){ pill(); renderAll(); after(); renderCount(); } };
    }

    /* ---------- the shelf ---------- */
    function renderShelf(){
      const slots = $('.sl-slots');
      slots.innerHTML = st.shelf.map((s, i) => `<button class="sl-slot" type="button" data-i="${i}"><canvas role="img" aria-label="${esc(s.name)}"></canvas><b>${esc(s.name)}</b></button>`).join('')
        + Array.from({length:MAX_SHELF - st.shelf.length}, () => `<button class="sl-slot empty" type="button" data-empty>מקום פנוי</button>`).join('');
      requestAnimationFrame(() => slots.querySelectorAll('canvas').forEach(c => { const s = st.shelf[+c.parentNode.dataset.i]; if(s) thumb(c, s); }));
    }
    $('.sl-slots').addEventListener('click', e => {
      const b = e.target.closest('.sl-slot'); if(!b) return;
      if(b.hasAttribute('data-empty')){ $('[data-act=save]').click(); return; }
      const i = +b.dataset.i, s = st.shelf[i]; SFX.tap();
      const o = sheet(`<h3>${esc(s.name)}</h3>
        <div class="sl-col"><button class="sl-btn save" data-load>לשים על השולחן</button><button class="sl-btn" data-swap>להחליף בסליים שעל השולחן</button><button class="sl-btn ghost" data-del>למחוק מהמדף</button><button class="sl-btn ghost" data-x>סגירה</button></div>`);
      o.querySelector('[data-x]').onclick = () => { SFX.tap(); o.remove(); };
      o.querySelector('[data-load]').onclick = () => {
        o.remove(); putOnTable({color:s.color, mix:s.mix, rot:s.rot, addins:[...(s.addins || [])], charms:[...(s.charms || [])], magic:[...(s.magic || [])], seed:s.seed});
      };
      o.querySelector('[data-swap]').onclick = () => { o.remove(); st.shelf[i] = {name:s.name, ...copyCur()}; save(); renderShelf(); SND.tinkle(); toastLite(`"${s.name}" עודכן במדף`); };
      o.querySelector('[data-del]').onclick = () => {
        o.querySelector('.sl-card').innerHTML = `<h3>למחוק את "${esc(s.name)}"?</h3><p>אי אפשר להחזיר אותו אחר כך.</p><div class="sl-row"><button class="sl-btn danger" data-yes>כן, למחוק</button><button class="sl-btn ghost" data-no>לא</button></div>`;
        o.querySelector('[data-no]').onclick = () => { SFX.tap(); o.remove(); };
        o.querySelector('[data-yes]').onclick = () => { o.remove(); st.shelf.splice(i, 1); save(); renderShelf(); SND.pop(); };
      };
    });
    function putOnTable(x){
      st.cur = x; state();
      look = lookOf(st.cur); look.mixT0 = -1; save(); if(body) body = makeBody(W / 2, H * .5, body.R, 11, 0); renderAll(); SLSND.poke(look); start();
      window.scrollTo({top:0, behavior: reduced ? 'auto' : 'smooth'}); wrap.scrollTo({top:0, behavior: reduced ? 'auto' : 'smooth'});
    }
    /* ---------- the creatures' shelf: what they made in the workshop ---------- */
    function renderMade(){
      const sec = $('.sl-crshelf'), slots = $('[data-made]');
      sec.hidden = !st.made.length; if(!st.made.length) return;
      slots.innerHTML = st.made.map((m, i) => `<button class="sl-slot" type="button" data-m="${i}"><canvas role="img" aria-label="${esc(madeName(m))}"></canvas><b>${esc(madeName(m))}</b></button>`).join('');
      requestAnimationFrame(() => slots.querySelectorAll('canvas').forEach(c => { const m = st.made[+c.parentNode.dataset.m]; if(m) thumb(c, madeLook(m)); }));
    }
    $('[data-made]').addEventListener('click', e => {
      const b = e.target.closest('.sl-slot'); if(!b) return; const m = st.made[+b.dataset.m]; if(!m) return;
      SFX.tap(); putOnTable(madeLook(m));
    });
    let shelfW = 0;
    const roShelf = new ResizeObserver(en => { const w = Math.round(en[0].contentRect.width); if(w !== shelfW){ shelfW = w; renderShelf(); renderMade(); } });
    roShelf.observe($('.sl-slots'));

    live = {stop};
    renderAll(); renderMade();
    if(row) shopTabsShow(row);
    start();
  }
  return {open, state, COLORS, ADDS, CHARMS, MAGIC, jar, jarSVG, workshop, SNACK, REST};
})();
function slimeLab(back){ SLIME.open(back); if(typeof tourAt==='function') tourAt('slime'); }
STORE.profiles.forEach((p,i)=>{ try{ if(p.slime !== undefined) SLIME.state(p); }catch(e){ STORE.profiles[i] = recheckProfile(p); } });     // first load: check the saved shelves, each player on its own
