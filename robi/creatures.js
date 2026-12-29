'use strict';
/* =========================================================
   ROBI — יצורי כוכבים (star creatures): an original card series.
   Every creature is drawn from a number (its "seed"): the same seed always
   gives the same creature. An owned creature grows through 3 stages as the
   child finishes lessons. Loaded after rewards.js; adds itself to SERIES/CARDS.
   ========================================================= */

const CREA_STEPS = [3, 8];                      // finished lessons since the card was obtained → stage 2, stage 3
const CREA_STAGE = ['קטנטן', 'גדל', 'בשיא הכוח'];

/* ---------- generator ---------- */
const crRand = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const crf = n => Math.round(n * 10) / 10;
const CR_PAL = [
  {n:'מנטה',   body:'#7ee8b5', shade:'#3cbf86', light:'#d2fbe8', belly:'#fff6dc', line:'#1d6e52', acc:'#ff8fcf', iris:'#1d3b6e'},
  {n:'אפרסק',  body:'#ffb58c', shade:'#e9825a', light:'#ffe3d1', belly:'#fff7ea', line:'#8a3f22', acc:'#4fc6ee', iris:'#3a2a6e'},
  {n:'לילך',   body:'#b9a8ff', shade:'#8571ea', light:'#e8e2ff', belly:'#fff2fa', line:'#46358f', acc:'#ffc93c', iris:'#22245e'},
  {n:'שמיים',  body:'#84d4ff', shade:'#459fd8', light:'#d8f2ff', belly:'#fffbe6', line:'#1e5884', acc:'#ff7a8a', iris:'#22245e'},
  {n:'לימון',  body:'#ffe270', shade:'#e2b42a', light:'#fff7cc', belly:'#fffdf2', line:'#8a6508', acc:'#7c6cff', iris:'#3b2a10'},
  {n:'מסטיק',  body:'#ff9fd0', shade:'#e3649f', light:'#ffdcee', belly:'#fff6fb', line:'#8f2d5e', acc:'#34c9a3', iris:'#3b1838'},
  {n:'אלמוג',  body:'#ff8e7e', shade:'#da5a4e', light:'#ffd8d1', belly:'#fff4e8', line:'#8a2c24', acc:'#4fc6e0', iris:'#2a1f4e'},
  {n:'טורקיז', body:'#55d6c9', shade:'#25a094', light:'#cbf7f2', belly:'#fffbe2', line:'#12605a', acc:'#ff9f43', iris:'#173a4e'}
];
const CR_SYL1 = ['פי','בו','לו','מי','טו','קי','נו','רו','דו','בי','פו','צי','מו','לי','טי','גי'];
const CR_SYL2 = ['צי','לי','בי','מי','קו','פו','טי','ני','לול','בון','פיק','מוק','צוץ','ליל','שוש','גי'];
const CR_TWICE = ['פי','טו','מי','בי','פו','רו','מו'];
const CR_BAN = ['פופו','ציצי','בובי','קוקו','טוטי','לולול','גיגי','ליליל','מימי'];
function crName(R){
  const a = CR_SYL1[Math.floor(R() * CR_SYL1.length)]; let bi = Math.floor(R() * CR_SYL2.length); const x = R();
  if(x < .22 && CR_TWICE.includes(a)) return a + 'ל' + a + 'ל';
  let n = a + CR_SYL2[bi];
  for(let k = 0; CR_BAN.includes(n) && k < CR_SYL2.length; k++){ bi = (bi + 1) % CR_SYL2.length; n = a + CR_SYL2[bi]; }
  return n;
}
/* body outlines: [width, height, pear] — pear > 0 makes the bottom heavier */
const CR_SHAPES = { round:[1,1,0], pear:[1,.98,.09], tall:[.8,1.2,.03], wide:[1.15,.88,0], flat:[1.32,.7,0], drop:[.94,1.06,0] };
const crGenomes = {};
function crGenome(seed){
  if(crGenomes[seed]) return crGenomes[seed];
  const R = crRand(seed * 9301 + 49297);
  const pick = a => a[Math.floor(R() * a.length)];
  const wpick = (items, ws) => { let x = R() * ws.reduce((s, w) => s + w, 0); for(let i = 0; i < items.length; i++){ if((x -= ws[i]) < 0) return items[i]; } return items[0]; };
  const g = { seed, pal: CR_PAL[Math.floor(R() * CR_PAL.length)],
    ph: [R() * 6.28, R() * 6.28, R() * 6.28], amp: [.5 + R() * .5, .3 + R() * .6, .2 + R() * .5],
    shape: wpick(['round','pear','tall','wide','flat','drop'], [3,2,2,2,2,2]),
    lean: wpick([0,-1,1], [3,2,2]),
    eyes: wpick([2,1,3], [6,2.5,1.5]),
    eyeStyle: wpick(['round','lash','star'], [5,2,2]),
    mouth: pick(['smile','open','cat','tooth','o']),
    top: wpick(['ears','pointy','horns','antennae','leaf','bunny','unihorn','swirl','fluff','none'], [2,2,2,2,1,2,1,1,1,2]),
    pattern: pick(['spots','bands','belly','freckles','patch']),
    tail: wpick(['curl','tuft','fin','spike','star','none'], [2,2,1,2,1,2]),
    legs: R() < .35,
    fin: pick(['wings','crown','aura','halo']),
    spots: Array.from({length:7}, () => ({a: R() * 6.28, d: .2 + R() * .55, s: .07 + R() * .08})) };
  g.name = crName(R);
  if(g.fin === 'crown' && ['leaf','unihorn','swirl'].includes(g.top)) g.top = 'ears';
  if(g.shape === 'tall' || g.shape === 'drop') g.legs = false;      // keeps tall bodies inside the frame
  return crGenomes[seed] = g;
}
function crSmooth(p){
  const n = p.length; let d = `M${crf(p[0][0])} ${crf(p[0][1])}`;
  for(let i = 0; i < n; i++){
    const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    d += `C${crf(p1[0] + (p2[0] - p0[0]) / 6)} ${crf(p1[1] + (p2[1] - p0[1]) / 6)} ${crf(p2[0] - (p3[0] - p1[0]) / 6)} ${crf(p2[1] - (p3[1] - p1[1]) / 6)} ${crf(p2[0])} ${crf(p2[1])}`;
  }
  return d + 'Z';
}
function crBody(g, stage, ground){
  const [sx, sy, pear] = CR_SHAPES[g.shape];
  const r = [40, 52, 60][stage - 1] * (g.shape === 'tall' ? .92 : 1), k = [.35, .8, 1][stage - 1];
  const noise = t => k * (.05 * g.amp[0] * Math.sin(2 * t + g.ph[0]) + .035 * g.amp[1] * Math.sin(3 * t + g.ph[1]) + .025 * g.amp[2] * Math.sin(5 * t + g.ph[2]));
  const tip = t => g.shape === 'drop' ? .22 * Math.pow(Math.max(0, -Math.sin(t)), 10) : 0;   // a soft point on top, like a drop
  const rad = t => r * (1 + noise(t) + pear * Math.sin(t) + tip(t));
  const cx = 100, cy = ground - 2 - rad(Math.PI / 2) * sy * .9;
  const pt = t => { const R0 = rad(t); let y = R0 * Math.sin(t) * sy; if(y > 0) y *= .9; return [cx + R0 * Math.cos(t) * sx, Math.min(cy + y, ground - 1)]; };
  return { r, cx, cy, pt, ground, w: r * sx, h: r * sy, path: crSmooth(Array.from({length:24}, (_, i) => pt(i / 24 * Math.PI * 2))) };
}
const crSparkle = (x, y, s, fill) => `<path d="M${crf(x)} ${crf(y - s)}Q${crf(x)} ${crf(y)} ${crf(x + s)} ${crf(y)}Q${crf(x)} ${crf(y)} ${crf(x)} ${crf(y + s)}Q${crf(x)} ${crf(y)} ${crf(x - s)} ${crf(y)}Q${crf(x)} ${crf(y)} ${crf(x)} ${crf(y - s)}Z" fill="${fill}"/>`;

const crCache = {};
function creatureSVG(seed, stage, cls){
  const key = seed + '-' + stage;
  if(!crCache[key]) crCache[key] = crDraw(crGenome(seed), stage);
  return cls ? crCache[key].replace('<svg ', `<svg class="${cls}" `) : crCache[key];
}
function crDraw(g, stage){
  const id = `cr${g.seed}s${stage}`, P = g.pal, GROUND = 178;
  const legLen = g.legs && stage > 1 ? (stage === 2 ? 9 : 13) : 0;
  const B = crBody(g, stage, GROUND - legLen), {cx, cy, w, h, pt} = B, bodyGround = B.ground;
  const sf = [.55, 1, 1.22][stage - 1], sm = [.85, 1, 1.1][stage - 1], lean = g.lean;
  const L = `stroke="${P.line}" stroke-linejoin="round" stroke-linecap="round"`;
  const at = (t, inset = 0) => { const [x, y] = pt(t); return [x - Math.cos(t) * inset, y - Math.sin(t) * inset]; };
  // babies are drawn small; frame them closer so they still read on a small card (they stay visibly smaller)
  let s = `<svg viewBox="${['30 58 140 132', '10 24 180 168', '0 0 200 194'][stage - 1]}" aria-hidden="true"><defs><clipPath id="${id}c"><path d="${B.path}"/></clipPath>`;
  if(stage === 3 && g.fin === 'aura') s += `<radialGradient id="${id}a"><stop offset="0" stop-color="${P.acc}" stop-opacity=".6"/><stop offset=".55" stop-color="${P.acc}" stop-opacity=".2"/><stop offset="1" stop-color="${P.acc}" stop-opacity="0"/></radialGradient>`;
  s += `</defs>`;
  if(stage === 3 && g.fin === 'aura') s += `<circle cx="${cx}" cy="${crf(cy - 4)}" r="${crf(Math.min(96, w * 1.5))}" fill="url(#${id}a)"/>`;
  s += `<ellipse cx="${cx}" cy="${GROUND + 2}" rx="${crf(Math.max(w * .9, 30))}" ry="5.5" fill="#22245e" opacity=".16"/><g transform="rotate(${lean * 7} ${cx} ${GROUND})">`;

  // wings (behind)
  if(stage === 3 && g.fin === 'wings') [-1, 1].forEach(side => {
    const t = -Math.PI / 2 + side * 1.05, [x, y] = at(t, 9), room = side < 0 ? x - 6 : 194 - x, ws = Math.min(1, room / 47);
    s += `<g transform="translate(${crf(x)} ${crf(y)}) scale(${crf(-side * ws)} ${crf(ws)})"><path d="M0 0C-10 -28 -40 -34 -46 -16C-49 -6 -38 0 -30 -2C-34 8 -20 14 -6 8Z" fill="${P.light}" ${L} stroke-width="2.4"/><path d="M-8 -2C-18 -10 -28 -14 -38 -14M-10 4C-16 2 -22 2 -27 0" fill="none" stroke="${P.acc}" stroke-width="2.2" stroke-linecap="round" opacity=".8"/></g>`;
  });
  // tail (behind, on the side the creature is turning away from)
  if(g.tail !== 'none'){
    const ts = lean > 0 ? -1 : 1, [x, y] = at(ts > 0 ? .32 : Math.PI - .32, 5);
    s += `<g transform="translate(${crf(x)} ${crf(y)}) scale(${crf(ts * sf)} ${sf})">`;
    if(g.tail === 'curl') s += `<path d="M0 0C16 2 26 -10 22 -22C19 -30 9 -28 10 -20" fill="none" stroke="${P.line}" stroke-width="13" stroke-linecap="round"/><path d="M0 0C16 2 26 -10 22 -22C19 -30 9 -28 10 -20" fill="none" stroke="${P.body}" stroke-width="8" stroke-linecap="round"/>`;
    if(g.tail === 'tuft') s += `<circle cx="9" cy="-3" r="10" fill="${P.light}" ${L} stroke-width="2.4"/><circle cx="6" cy="-6" r="3" fill="#fff" opacity=".7"/>`;
    if(g.tail === 'fin') s += `<path d="M-2 2Q18 0 30 -20Q14 -16 -2 -8Z" fill="${P.acc}" ${L} stroke-width="2.4"/>`;
    if(g.tail === 'spike') s += `<path d="M-2 4Q16 6 30 -12Q20 -6 -2 -8Z" fill="${P.body}" ${L} stroke-width="2.4"/><path d="M8 -6L11 -14L15 -5M17 -8L22 -16L24 -10" fill="${P.acc}" ${L} stroke-width="1.8"/>`;
    if(g.tail === 'star') s += `<path d="M0 0Q14 0 19 -15" fill="none" stroke="${P.line}" stroke-width="7" stroke-linecap="round"/><path d="M0 0Q14 0 19 -15" fill="none" stroke="${P.body}" stroke-width="3.6" stroke-linecap="round"/><path d="M19 -27L22 -20L29 -19L24 -14L25 -7L19 -11L13 -7L14 -14L9 -19L16 -20Z" fill="#ffd23f" stroke="#a86f00" stroke-width="1.6" stroke-linejoin="round"/>`;
    s += `</g>`;
  }
  // top pieces (behind the body, base sunk into it)
  const kit = {
    ears: `<ellipse cx="0" cy="-6" rx="11" ry="14" fill="${P.body}" ${L} stroke-width="2.6"/><ellipse cx="0" cy="-5" rx="5.5" ry="8" fill="${P.acc}" opacity=".55"/>`,
    pointy: `<path d="M-11 8Q-10 -12 -1 -24Q2 -26 4 -22Q10 -6 11 8Z" fill="${P.body}" ${L} stroke-width="2.6"/><path d="M-5 6Q-4 -8 0 -15Q5 -6 5 6Z" fill="${P.acc}" opacity=".5"/>`,
    horns: `<path d="M-6 8Q-8 -8 3 -22Q1 -6 7 8Z" fill="${P.belly}" ${L} stroke-width="2.4"/><path d="M-5 -2Q0 -3 4 -1M-4 -9Q-1 -10 2 -8" fill="none" stroke="${P.line}" stroke-width="1.6" opacity=".45"/>`,
    antennae: `<path d="M0 8Q5 -8 0 -22" fill="none" stroke="${P.line}" stroke-width="2.6" stroke-linecap="round"/><circle cx="0" cy="-25" r="5.5" fill="${P.acc}" ${L} stroke-width="2.2"/><circle cx="-1.6" cy="-26.6" r="1.6" fill="#fff"/>`,
    bunny: `<path d="M-8 8Q-12 -24 -1 -38Q10 -24 8 8Z" fill="${P.body}" ${L} stroke-width="2.6"/><path d="M-3.5 4Q-5 -18 -1 -29Q4 -18 3.5 4Z" fill="${P.acc}" opacity=".5"/>`
  };
  if(kit[g.top]) [-1, 1].forEach(side => {
    const sp = g.top === 'bunny' ? .38 : .6, t = -Math.PI / 2 + side * sp, [x, y] = at(t, 2), deg = side * (g.top === 'bunny' ? 14 : 28);
    s += `<g transform="translate(${crf(x)} ${crf(y)}) rotate(${deg}) scale(${crf(side > 0 ? -sf : sf)} ${sf})">${kit[g.top]}</g>`;
  });
  const [tx, ty] = at(-Math.PI / 2, 3);
  if(g.top === 'leaf') s += `<g transform="translate(${crf(tx)} ${crf(ty)}) scale(${sf})"><path d="M0 8Q-1 -6 2 -14" fill="none" stroke="#2a7a48" stroke-width="2.6" stroke-linecap="round"/><path d="M2 -14Q14 -26 24 -16Q14 -8 2 -14Z" fill="#6fdc8c" stroke="#2a7a48" stroke-width="2" stroke-linejoin="round"/><path d="M1 -12Q-10 -24 -18 -14Q-9 -7 1 -12Z" fill="#8be6a2" stroke="#2a7a48" stroke-width="2" stroke-linejoin="round"/></g>`;
  if(g.top === 'unihorn') s += `<g transform="translate(${crf(tx)} ${crf(ty)}) scale(${sf})"><path d="M-7 8L0 -28L7 8Z" fill="#fff3b0" ${L} stroke-width="2.4"/><path d="M-4.5 -4L4 -1M-3 -12L3 -9.5M-1.6 -19L1.8 -17.5" stroke="${P.acc}" stroke-width="2" stroke-linecap="round"/></g>`;
  if(g.top === 'swirl') s += `<g transform="translate(${crf(tx)} ${crf(ty)}) scale(${sf})"><path d="M-2 8C-6 -8 12 -18 16 -8C19 0 9 3 7 -3" fill="none" stroke="${P.line}" stroke-width="11" stroke-linecap="round"/><path d="M-2 8C-6 -8 12 -18 16 -8C19 0 9 3 7 -3" fill="none" stroke="${P.body}" stroke-width="6.5" stroke-linecap="round"/></g>`;
  if(g.top === 'fluff') s += `<g transform="translate(${crf(tx)} ${crf(ty)}) scale(${sf})">${[[-9,0,7],[9,0,7],[0,-7,8.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${P.light}" ${L} stroke-width="2.2"/>`).join('')}<circle cx="-2" cy="-10" r="2.4" fill="#fff" opacity=".8"/></g>`;

  // face layout (also used to keep patterns off the face); a leaning creature looks to that side
  const fcx = cx + lean * w * .17;
  const er = [12.5, 12, 12.5][stage - 1] * (g.eyes === 1 ? 1.45 : g.eyes === 3 ? .9 : 1);
  const fy = cy - h * (stage === 1 ? .08 : g.shape === 'flat' ? .04 : .14);
  const dx = g.eyes === 1 ? 0 : Math.min(w * (stage === 1 ? .36 : .34), 26);
  const eye = side => lean === 0 ? [fcx + side * dx, er] : side === lean ? [fcx + side * dx * .78, er * .86] : [fcx + side * dx, er];
  const eyes = g.eyes === 1 ? [[fcx, fy, er]] : [-1, 1].map(sd => { const [x, r] = eye(sd); return [x, g.eyes === 3 ? fy + 2 : fy, r]; });
  if(g.eyes === 3) eyes.push([fcx, fy - er * 1.55, er * .72]);
  const my = (g.eyes === 3 ? fy + 2 : fy) + er * (g.eyes === 1 ? 1.15 : 1.3) + 3;

  // legs (stage 2+): lift the body, which changes the silhouette a lot
  if(legLen) [-1, 1].forEach(sd => { const x = cx + sd * w * .34;
    s += `<rect x="${crf(x - 6 * sf)}" y="${crf(bodyGround - 12)}" width="${crf(12 * sf)}" height="${crf(GROUND - bodyGround + 10)}" rx="${crf(5 * sf)}" fill="${P.shade}" ${L} stroke-width="2.4"/>`; });

  // body: shade base, lit volume clipped to it, pattern, highlight, outline
  s += `<path d="${B.path}" fill="${P.shade}"/><g clip-path="url(#${id}c)"><ellipse cx="${crf(cx - w * .14)}" cy="${crf(cy - h * .16)}" rx="${crf(w)}" ry="${crf(h * 1.02)}" fill="${P.body}"/>`;
  if(g.pattern === 'belly') s += `<ellipse cx="${cx}" cy="${crf(cy + h * .52)}" rx="${crf(w * .56)}" ry="${crf(h * .42)}" fill="${P.belly}"/>`;
  if(g.pattern === 'spots') g.spots.slice(0, [3, 5, 7][stage - 1]).forEach(p => {
    const x = cx + Math.cos(p.a) * p.d * w * 1.25, y = cy + Math.sin(p.a) * p.d * h;
    if(Math.abs(x - fcx) < dx + er + 4 && Math.abs(y - fy) < er * 1.7) return;
    s += `<circle cx="${crf(x)}" cy="${crf(y)}" r="${crf(p.s * B.r)}" fill="${P.light}" opacity=".8"/>`;
  });
  // bands go across the lower body, under the mouth, so they read as stripes and never sit beside the eyes
  if(g.pattern === 'bands') for(let i = 0; i < stage; i++){
    const y = my + 13 + i * 11;
    if(y < bodyGround - 4) s += `<path d="M${crf(cx - w * 1.3)} ${crf(y)}Q${cx} ${crf(y + 9)} ${crf(cx + w * 1.3)} ${crf(y)}" fill="none" stroke="${P.shade}" stroke-width="6" opacity=".7"/>`;
  }
  if(g.pattern === 'patch'){ const [x, y, r] = eyes[0]; s += `<ellipse cx="${crf(x)}" cy="${crf(y + 1)}" rx="${crf(r * 1.6)}" ry="${crf(r * 1.45)}" fill="${P.shade}" opacity=".75"/>`; }
  s += `<ellipse cx="${crf(cx - w * .45)}" cy="${crf(cy - h * .52)}" rx="${crf(w * .2)}" ry="${crf(h * .1)}" transform="rotate(-35 ${crf(cx - w * .45)} ${crf(cy - h * .52)})" fill="#fff" opacity=".6"/><circle cx="${crf(cx - w * .2)}" cy="${crf(cy - h * .7)}" r="${crf(w * .05)}" fill="#fff" opacity=".6"/></g>`;
  s += `<path d="${B.path}" fill="none" ${L} stroke-width="3.2"/>`;

  // arms (stage 2+) and feet
  if(stage > 1) [-1, 1].forEach(side => {
    const [x, y] = at(side < 0 ? Math.PI - .35 : .35, 4);
    s += `<ellipse cx="${crf(x)}" cy="${crf(y)}" rx="${crf(5.5 * sf)}" ry="${crf(9 * sf)}" transform="rotate(${-side * 28} ${crf(x)} ${crf(y)})" fill="${P.body}" ${L} stroke-width="2.4"/>`;
  });
  [-1, 1].forEach(side => s += `<ellipse cx="${crf(cx + side * (legLen ? w * .34 + 2 : w * .4))}" cy="${GROUND - 2}" rx="${[6.5, 8.5, 9.5][stage - 1]}" ry="${[4.5, 5.5, 6][stage - 1]}" fill="${P.shade}" ${L} stroke-width="2.4"/>`);

  // face: blush, eyes, mouth
  const bx = g.eyes === 1 ? er * 1.15 : dx + er * .55, by = fy + er * (g.eyes === 1 ? .75 : .95);
  [-1, 1].forEach(side => {
    const x = fcx + side * bx * (lean && side === lean ? .8 : 1);
    s += `<ellipse cx="${crf(x)}" cy="${crf(by)}" rx="5.5" ry="3.2" fill="#ff5d8f" opacity=".35"/>`;
    if(g.pattern === 'freckles') [[-3, -1], [1, 1.5], [3.5, -1.5]].forEach(([a, b]) => s += `<circle cx="${crf(x + a)}" cy="${crf(by + b)}" r="1.2" fill="${P.line}" opacity=".5"/>`);
  });
  eyes.forEach(([x, y, r], i) => {
    s += `<g class="eye"><ellipse cx="${crf(x)}" cy="${crf(y)}" rx="${crf(r)}" ry="${crf(r * 1.08)}" fill="#fff" ${L} stroke-width="2.4"/><circle cx="${crf(x + r * .08 + lean * r * .18)}" cy="${crf(y + r * .12)}" r="${crf(r * .62)}" fill="${P.iris}"/>`;
    s += g.eyeStyle === 'star' ? crSparkle(x - r * .12 + lean * r * .18, y - r * .1, r * .34, '#fff') : `<circle cx="${crf(x - r * .1 + lean * r * .18)}" cy="${crf(y - r * .12)}" r="${crf(r * .26)}" fill="#fff"/>`;
    s += `<circle cx="${crf(x + r * .28)}" cy="${crf(y + r * .38)}" r="${crf(r * .11)}" fill="#fff"/>`;
    if(g.eyeStyle === 'lash' && i < 2){ const side = g.eyes === 1 ? 0 : (x < fcx ? -1 : 1);
      (side ? [side] : [-1, 1]).forEach(sd => [150, 128, 106].forEach(a => { const t = (sd < 0 ? -a : a - 180) * Math.PI / 180, c = Math.cos(t), sn = Math.sin(t);
        s += `<path d="M${crf(x + c * r * 1.02)} ${crf(y + sn * r * 1.1)}L${crf(x + c * (r + 4.5))} ${crf(y + sn * (r * 1.08 + 4.5))}" stroke="${P.line}" stroke-width="2" stroke-linecap="round"/>`; })); }
    s += `</g>`;
  });
  const m = sm, mx = fcx;
  s += {
    smile: `<path d="M${crf(mx - 7 * m)} ${crf(my)}Q${crf(mx)} ${crf(my + 7 * m)} ${crf(mx + 7 * m)} ${crf(my)}" fill="none" ${L} stroke-width="2.6"/>`,
    open: `<path d="M${crf(mx - 7 * m)} ${crf(my)}Q${crf(mx)} ${crf(my + 12 * m)} ${crf(mx + 7 * m)} ${crf(my)}Z" fill="#7a2438" ${L} stroke-width="2.2"/><ellipse cx="${crf(mx)}" cy="${crf(my + 5 * m)}" rx="${crf(3.6 * m)}" ry="${crf(2 * m)}" fill="#ff8fa3"/>`,
    cat: `<path d="M${crf(mx - 7 * m)} ${crf(my - 1)}Q${crf(mx - 3.5 * m)} ${crf(my + 4 * m)} ${crf(mx)} ${crf(my)}Q${crf(mx + 3.5 * m)} ${crf(my + 4 * m)} ${crf(mx + 7 * m)} ${crf(my - 1)}" fill="none" ${L} stroke-width="2.4"/>`,
    tooth: `<path d="M${crf(mx - 8 * m)} ${crf(my)}Q${crf(mx)} ${crf(my + 7 * m)} ${crf(mx + 8 * m)} ${crf(my)}" fill="none" ${L} stroke-width="2.6"/><path d="M${crf(mx + 1.5 * m)} ${crf(my + 3.2 * m)}L${crf(mx + 2.8 * m)} ${crf(my + 6.8 * m)}L${crf(mx + 4.6 * m)} ${crf(my + 2.6 * m)}Z" fill="#fff" ${L} stroke-width="1.2"/>`,
    o: `<ellipse cx="${crf(mx)}" cy="${crf(my + 2)}" rx="${crf(3.2 * m)}" ry="${crf(3.8 * m)}" fill="#7a2438" ${L} stroke-width="2"/>`
  }[g.mouth];

  // full form: crown / halo / sparkles
  if(stage === 3){
    const [, top] = pt(-Math.PI / 2);
    if(g.fin === 'crown') s += `<g transform="translate(${crf(tx)} ${crf(top + 5)})"><path d="M-15 0L-17 -17L-8 -9L0 -22L8 -9L17 -17L15 0Z" fill="#ffd23f" stroke="#a86f00" stroke-width="2.4" stroke-linejoin="round"/><circle cx="0" cy="-6" r="3.2" fill="${P.acc}" stroke="#a86f00" stroke-width="1.4"/><circle cx="-17" cy="-17" r="2" fill="#fff3b0"/><circle cx="17" cy="-17" r="2" fill="#fff3b0"/><circle cx="0" cy="-22" r="2" fill="#fff3b0"/></g>`;
    if(g.fin === 'halo'){ const hy = top - 22 - (['antennae','leaf','pointy','ears','bunny','unihorn','swirl','fluff'].includes(g.top) ? 14 : 0);
      s += `<ellipse cx="${crf(tx)}" cy="${crf(Math.max(9, hy))}" rx="21" ry="6" fill="none" stroke="#ffd23f" stroke-width="4.5"/><ellipse cx="${crf(tx)}" cy="${crf(Math.max(9, hy))}" rx="21" ry="6" fill="none" stroke="#fff6c4" stroke-width="1.4"/>`; }
    s += crSparkle(cx - w * 1.15, cy - h * .9, 6, '#ffd23f') + crSparkle(cx + w * 1.1, cy - h * 1.05, 4.5, P.acc) + crSparkle(cx + w * 1.2, cy + h * .25, 5, '#ffd23f');
  }
  return s + `</g></svg>`;
}

/* ---------- the series: 12 hand-picked creatures ---------- */
const CREA = [ // seed, rarity (6 רגיל, 3 נדיר, 2 אפי, 1 אגדי), name (hand-picked so no two sound alike)
  [108,0,'נבטי'], [62,0,'לופו'], [88,0,'גיבון'], [83,0,'דוגי'], [109,0,'לימוני'], [7,0,'קיבי'],
  [61,1,'בוני'], [63,1,'טופי'], [93,1,'רובון'],
  [110,2,'רולרול'], [33,2,'טוגי'],
  [92,3,'קיצי']
].map(([seed, r, n]) => ({ id:'cr-' + seed, s:'crea', n, r, cr:seed }));
SERIES.push({ id:'crea', name:'יצורי כוכבים', e:'🌟' });
CARDS.push(...CREA);

/* ---------- shiny creatures: never sold; every few gold crowns brings the next one (gold stages, core.js) ---------- */
const SHINY = [[116,'זהבון'], [114,'ניצי'], [126,'ברקי'], [147,'זוהרון'], [158,'כוכבי'], [179,'פזי'], [176,'נוצי'], [145,'שמשי']]
  .map(([cr, n]) => ({ id:'sh-' + cr, n, cr }));
const shinyOwned = () => { const g = isObj(S.gold) && Array.isArray(S.gold.shiny) ? S.gold.shiny : []; return SHINY.filter(c => g.includes(c.id)); };
const shinyNext = () => SHINY.find(c => !shinyOwned().includes(c));

/* ---------- growing up ---------- */
function creaInit(){ if(!S.crea) S.crea = {}; if(!S.lessonCount) S.lessonCount = 0; }
/* lessons finished since this creature joined (a card counts from the first time we see it owned) */
function creaSince(id){
  creaInit();
  if(S.crea[id] === undefined){ if(!S.cards[id]) return 0; S.crea[id] = S.lessonCount; save(); }
  return S.lessonCount - S.crea[id];
}
const creaStageAt = n => n >= CREA_STEPS[1] ? 3 : n >= CREA_STEPS[0] ? 2 : 1;
const creaStage = id => creaStageAt(creaSince(id));
function creaLeft(id){ const n = creaSince(id); return n < CREA_STEPS[0] ? CREA_STEPS[0] - n : n < CREA_STEPS[1] ? CREA_STEPS[1] - n : 0; }
const creaLeftText = n => `עוד ${n === 1 ? 'שיעור אחד' : n + ' שיעורים'} להתפתחות`;
function creaSound(big){
  if(big){ [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * .08, .3, 'triangle', .11)); return; }
  tone(700, 0, .08, 'sine', .12); tone(1050, .07, .12, 'sine', .1); tone(1400, .15, .08, 'triangle', .06);
}

let creaEvolved = [];
AFTER_LESSON.push(() => {
  creaInit();
  const owned = CREA.filter(c => S.cards[c.id]);
  owned.forEach(c => { if(S.crea[c.id] === undefined) S.crea[c.id] = S.lessonCount; });
  const before = owned.map(c => creaStage(c.id));
  S.lessonCount++;
  owned.forEach((c, i) => { const to = creaStage(c.id); if(to > before[i]) creaEvolved.push({ c, from: before[i], to }); });
});
CELEBRATE_EXTRA.push(() => {
  if(!creaEvolved.length) return '';
  const list = creaEvolved.splice(0);
  setTimeout(() => { try{ creaSound(true); }catch(e){} }, 900);
  return `<div class="crevo">${list.slice(0, 2).map(({c, from, to}) => `<div class="crevo-row">
      <span class="crevo-art">${creatureSVG(c.cr, from)}</span><span class="crevo-ar" aria-hidden="true">←</span><span class="crevo-art big">${creatureSVG(c.cr, to)}</span></div>
      <p class="crevo-t"><b>${c.n}</b> ${to === 3 ? 'הגיע לשיא הכוח!' : 'התפתח!'} ✨</p>`).join('')}
    ${list.length > 2 ? `<p class="crevo-t">ועוד ${list.length - 2} יצורים התפתחו!</p>` : ''}</div>`;
});

/* ---------- card face (called by cardHTML in rewards.js) ---------- */
function creatureCardHTML(c, opts, count){
  const own = (S.cards[c.id] || 0) > 0, st = own ? creaStage(c.id) : 1, left = own ? creaLeft(c.id) : CREA_STEPS[0];
  const tint = crGenome(c.cr).pal.light;
  const dots = `<span class="cr-dots" aria-label="שלב ${st} מתוך 3">${[1,2,3].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</span>`;
  const art = `<div class="cr-art" style="--tint:${tint}">${creatureSVG(c.cr, st)}</div>`;
  if(opts.small) return `<div class="tcard crc small r${c.r}">${art}<div class="tc-n">${c.n}</div>${dots}${count > 1 ? `<b class="tc-x">×${count}</b>` : ''}</div>`;
  const span = st === 1 ? CREA_STEPS[0] : CREA_STEPS[1] - CREA_STEPS[0], pct = st === 3 ? 100 : Math.round(100 * (span - left) / span);
  return `<div class="tcard crc r${c.r}">${art}<div class="tc-n">${c.n}</div>
    <div class="cr-st">${dots}<span>${CREA_STAGE[st - 1]}</span></div>
    <div class="cr-bar"><i style="width:${pct}%"></i></div>
    <div class="cr-next">${st === 3 ? 'בשיא הכוח! ✨' : creaLeftText(left)}</div>
    <div class="tc-r">${RARITY[c.r].name}</div></div>`;
}

/* the shiny creatures' corner: shown once the child has a gold crown (gold stages are explained when the first one glows) */
function shinyHTML(){
  const g = isObj(S.gold) ? S.gold : {}, crowns = isObj(g.crown) ? Object.keys(g.crown).length : 0, have = shinyOwned();
  if(!crowns && !have.length) return '';
  const left = GOLD_PER_SHINY - crowns % GOLD_PER_SHINY;
  return `<h3 class="shhead">✨ יצורים נוצצים <small>${have.length}/${SHINY.length}</small></h3>
    <div class="crhome shhome">${SHINY.map(c => have.includes(c)
      ? `<button class="crnest shnest" type="button" data-sh="${c.id}" aria-label="${c.n}, יצור נוצץ"><span class="crn-art shiny">${creatureSVG(c.cr, 3)}</span><b>${c.n}</b><small>יצור נוצץ ✨</small></button>`
      : `<div class="crnest egg shegg"><span class="cregg">👑</span><small>${c === shinyNext() ? (left === 1 ? 'עוד כתר זהב אחד' : `עוד ${left} כתרי זהב`) : 'נוצץ ומסתורי'}</small></div>`).join('')}</div>
    <p class="note">כל ${GOLD_PER_SHINY} כתרי זהב מביאים יצור נוצץ. כתר זהב מקבלים בשלב זהב: שלב שנוצץ במפה, ש${G('עובר','עוברת')} אותו כמעט בלי טעויות.</p>`;
}

/* ---------- the creatures' home: every creature, how big it is, and what comes next ---------- */
const crJar = id => { try{ return typeof SLIME !== 'undefined' && SLIME.jar ? SLIME.jar(id) : null; }catch(e){ console.warn(e); return null; } };      // the workshop (slime.js)
function creatureHome(){
  clearFx();
  const have = CREA.filter(c => S.cards[c.id]), top = have.filter(c => creaStage(c.id) === 3).length;
  app.innerHTML = ''; app.appendChild(topbar('בית היצורים', () => shop('cards')));
  app.insertAdjacentHTML('beforeend', `<div class="panel pad wide p-crea">
    <div class="teamhead"><div><b>${have.length}/${CREA.length}</b><small>יצורים</small></div><div><b>${top}</b><small>בשיא הכוח</small></div><div><b>${+S.lessonCount || 0}</b><small>שיעורים יחד</small></div></div>
    <div class="crhome">${CREA.map(c => {
      if(!S.cards[c.id]) return `<button class="crnest egg r${c.r}" data-id="${c.id}" aria-label="יצור מסתורי"><span class="cregg">?</span><b>${RARITY[c.r].name}</b><small>${G('גע','געי')} כדי לקנות</small></button>`;
      const st = creaStage(c.id), left = creaLeft(c.id), tint = crGenome(c.cr).pal.light, j = crJar(c.id);
      return `<button class="crnest r${c.r}${j && j.full ? ' jarfull' : ''}" data-id="${c.id}" style="--tint:${tint}" aria-label="${c.n}${j && j.full ? ', הצנצנת מלאה' : ''}">
        <span class="crn-art">${creatureSVG(c.cr, st)}</span>
        ${st < 3 ? `<span class="crn-next" title="מה ${c.n} יהיה?">${creatureSVG(c.cr, st + 1)}<i>?</i></span>` : ''}
        ${j ? `<span class="crn-jar">${SLIME.jarSVG(c.id, j.have / j.need)}</span>` : ''}
        ${teachSmart(c.id) ? '<span class="crn-cap" aria-hidden="true">🎓</span>' : ''}
        <b>${c.n}</b><span class="cr-dots">${[1,2,3].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</span>
        <small>${st === 3 ? 'בשיא הכוח! ✨' : creaLeftText(left)}</small>
        ${j ? `<small class="crn-ws">${j.full ? `🫙 מוכן! ${G('גע','געי')} להכנת סליים` : `🫙 צנצנת: ${j.have} מתוך ${j.need}`}</small>` : ''}</button>`;
    }).join('')}</div>
    <p class="note">כל שיעור שמסתיים מקרב את היצורים להתפתחות: אחרי ${CREA_STEPS[0]} שיעורים הם גדלים, ואחרי ${CREA_STEPS[1]} הם מגיעים לשיא הכוח. ${G('אסוף','אספי')} יצורים מחבילות "יצורי כוכבים" או ${G('קנה','קני')} יצור מסתורי בכוכבים.</p>
    ${typeof SLIME !== 'undefined' ? `<p class="note">🫙 יצור שגדל עובד בסדנה: כל שיעור ממלא לו צנצנת, ומצנצנת מלאה הוא מכין סליים בצבעים שלו. חטיף בכוכבים מוסיף לסליים קסם.</p>` : ''}
    ${typeof SLIME !== 'undefined' && SLIME.state().made.length ? `<button class="btn btn-ghost crshelfbtn" type="button">🧪 מדף היצורים במעבדה</button>` : ''}
    ${have.length ? `<button class="btn btn-ghost quizbtn" type="button">🧑‍🏫 בחן את ההורים</button>` : ''}
    ${shinyHTML()}</div>`);
  app.querySelectorAll('.crnest').forEach(b => b.onclick = () => {
    const c = cardById(b.dataset.id);
    if(!S.cards[c.id]){ SFX.flip(); showCard(c, creatureHome); return; }
    const j = crJar(c.id);
    if(j && j.full){ SFX.tap(); SLIME.workshop(c.id, creatureHome); return; }
    creaSound(); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
    const kw = teachSmart(c.id) && typeof known === 'function' ? known() : [];
    if(kw.length){ const w = kw[Math.floor(Math.random() * kw.length)]; say(w.en); toastLite(`${c.n} 🎓: "${w.en}" זה ${w.e}!`); return; }      // a graduate says what it learnt
    if(j) toastLite(`${c.n} ממלא צנצנת סליים: ${j.need - j.have === 1 ? 'עוד שיעור אחד' : `עוד ${j.need - j.have} שיעורים`}`);
    else if(typeof SLIME !== 'undefined' && creaStage(c.id) < 2) toastLite(`כש${c.n} יגדל, הוא יכין סליים בסדנה`);
  });
  app.querySelectorAll('.shnest[data-sh]').forEach(b => b.onclick = () => { creaSound(true); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); });
  const qb = app.querySelector('.quizbtn'); if(qb) qb.onclick = () => { SFX.tap(); quizParents(creatureHome); };
  const sb = app.querySelector('.crshelfbtn');
  if(sb) sb.onclick = () => { SFX.tap(); slimeLab(creatureHome); setTimeout(() => { const el = document.querySelector('.sl-crshelf'); if(el) el.scrollIntoView({behavior: reduced ? 'auto' : 'smooth', block:'start'}); }, 60); };
  if(typeof tourAt==='function') tourAt('crea');      // Robi's one-time tip (tour.js)
}

/* ---------- teaching a creature: after a lesson, a creature tries three things from it and gets some wrong.
   The child says if it is right, and fixes what isn't. A creature taught a few times wears a graduate's cap.
   "בחן את ההורים" (creatures' home): the creature asks a parent three questions, and the child sees who was right ---------- */
const TEACH_MARK = 4, TEACH_STARS = 3;
const teachRec = () => { if(!isObj(S.teach)) S.teach = {}; return S.teach; };
const teachN = id => +teachRec()[id] || 0;
const teachSmart = id => teachN(id) >= TEACH_MARK;
function teachWho(){      // the creature taught least so far (the youngest first on a tie)
  const own = CREA.filter(c => S.cards[c.id]);
  return own.length ? own.slice().sort((a, b) => teachN(a.id) - teachN(b.id) || creaStage(a.id) - creaStage(b.id))[0] : null;
}
const tShuf = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
/* three tries: English words from the lesson (or known words), or number facts for the grade; one is right, two are wrong */
function teachTries(lesson){
  const en = typeof ALLWORDS !== 'undefined' && lesson && lesson.res ? Object.keys(lesson.res).map(k => ALLWORDS.find(w => w.en === k)).filter(Boolean) : [];
  const pool = tShuf(en.length >= 3 ? en : en.concat(typeof known === 'function' ? tShuf(known()).filter(w => !en.includes(w)) : []));
  const rightAt = Math.floor(Math.random() * 3), out = [];
  for(let i = 0; i < 3; i++){
    const ok = i === rightAt;
    if(pool.length >= 3 && S.lastSubj !== 'ma'){      // after a maths lesson: number facts
      // the wrong answers are words the child has met first (a 🟢 before the colours lesson only confuses); other words only when too few are known
      // the others come from the child's own levels (a child on level 1: level 1's, as before level 2), and none looks like w or another option
      const w = pool[i], not = x => x.e !== w.e && x.en !== w.en, met = [...new Set(pool.concat(typeof known === 'function' ? known() : []))].filter(not);
      const all = typeof roadWords === 'function' ? roadWords() : ALLWORDS, far = l => typeof noLook === 'function' ? noLook([w].concat(l), Infinity).slice(1) : l;
      const others = far(tShuf(met).concat(tShuf(all.filter(x => not(x) && !met.includes(x)))));
      const said = ok ? w : others[0], opts = tShuf([w, ok ? others[1] : said, others[2]]);
      out.push({ show:`<span class="en">${w.en}</span>`, en:w.en, says:`<span class="en">${w.en}</span> זה... ${wordPic(said)}!`, ok, right:w.e, fix:`<span class="en">${w.en}</span> זה ${wordPic(w)}`, opts: opts.map(x => x.e), pics: opts.map(wordPic) });
    } else {
      const q = typeof drillQ === 'function' ? drillQ('ma') : null; if(!q) continue;
      const ans = +q.opts[q.ans], g = S.grade;
      let bad = ans + (Math.random() < .5 ? 1 : -1) * (g <= 2 ? 1 + Math.floor(Math.random() * 2) : 1);
      if(g >= 3 && ans >= 10 && Math.random() < .5) bad = ans - 10;                                      // a carry forgotten
      else if(g >= 3 && ans >= 12 && ans % 10 !== Math.floor(ans / 10) % 10 && ans < 100) bad = +String(ans).split('').reverse().join('');   // digits swapped
      if(bad < 0 || bad === ans) bad = ans + 1;
      out.push({ show:q.q, says:'לדעתי ' + q.q.replace('?', ok ? ans : bad), ok, right:String(ans), fix:q.q.replace('?', ans), opts: tShuf([String(ans), String(bad), String(ans + (bad > ans ? -1 : 2))].filter((x, k, a) => a.indexOf(x) === k)) });
    }
  }
  return out;
}
function teachCreature(c, lesson, done){
  const tries = teachTries(lesson); if(tries.length < 3){ done && done(); return; }
  const st = creaStage(c.id), o = h('div', 'overlay pad teach', `<div class="teach-card" role="dialog" aria-modal="true" aria-label="ללמד את ${c.n}">
    <h2>🎓 ${G('מלמד','מלמדת')} את ${c.n}</h2><div class="teach-cr">${creatureSVG(c.cr, st)}<div class="teach-bub" id="tb"></div></div><div class="teach-box" id="tx"></div></div>`);
  app.appendChild(o);
  const bub = o.querySelector('#tb'), box = o.querySelector('#tx'), cr = o.querySelector('.teach-cr');
  const hop = () => { cr.classList.remove('hop'); void cr.offsetWidth; cr.classList.add('hop'); };
  let i = 0, good = 0;
  function step(){
    if(!o.isConnected) return;
    if(i >= tries.length){ finish(); return; }
    const t = tries[i];
    bub.innerHTML = t.says; hop(); creaSound();
    if(t.en) say(t.en);
    box.innerHTML = `<p class="teach-q">${c.n} ${G('צודק? מה אתה אומר?','צודק? מה את אומרת?')}</p>
      <div class="teach-yn"><button class="btn btn-go" data-a="1">👍 נכון</button><button class="btn btn-coral" data-a="0">👎 לא נכון</button></div>`;
    box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const yes = b.dataset.a === '1';
      if(yes === t.ok){ good++; SFX.good(); }
      if(t.ok){ bub.innerHTML = yes ? `יש! תודה! ${t.fix} ✨` : `דווקא צדקתי! ${t.fix} 😄`; if(t.en) say(t.en); box.innerHTML = ''; setTimeout(() => { i++; step(); }, 1600); return; }
      if(!yes){      // the child caught the mistake: now the right one
        bub.innerHTML = `אוי! אז מה נכון?`;
        box.innerHTML = `<p class="teach-q">${G('בחר','בחרי')} את התשובה הנכונה:</p><div class="teach-opts">${t.opts.map((x, k) => `<button class="btn btn-ghost" data-o="${esc(x)}">${t.pics ? t.pics[k] : x}</button>`).join('')}</div>`;
        box.querySelectorAll('[data-o]').forEach(ob => ob.onclick = () => {
          const right = ob.dataset.o === t.right;
          if(right){ SFX.good(); ob.classList.add('right'); bub.innerHTML = `אה! ${t.fix}! למדתי! 🤩`; }
          else { SFX.soft(); ob.classList.add('wrong'); bub.innerHTML = `הממ... אני חושב ש${t.fix}`; }
          if(t.en) say(t.en);
          box.querySelectorAll('[data-o]').forEach(x => x.disabled = true); hop();
          setTimeout(() => { i++; step(); }, 1700);
        });
        return;
      }
      SFX.soft(); bub.innerHTML = `רגע... בדקתי שוב: ${t.fix} 🤔`; if(t.en) say(t.en); box.innerHTML = ''; setTimeout(() => { i++; step(); }, 2000);
    });
  }
  function finish(){
    const r = teachRec(), was = teachSmart(c.id); r[c.id] = teachN(c.id) + 1;
    S.stars += TEACH_STARS; S.total += TEACH_STARS; save();
    const smart = !was && teachSmart(c.id);
    bub.innerHTML = smart ? `אני כבר חכם! ${G('תראה','תראי')} את הכובע! 🎓` : 'תודה! למדתי ממך המון!'; hop(); creaSound(true);
    if(smart){ cr.insertAdjacentHTML('beforeend', '<span class="teach-cap" aria-hidden="true">🎓</span>'); confetti(60); }
    box.innerHTML = `<p class="teach-end">${good === 3 ? 'שלוש מתוך שלוש! מורה מעולה! 🌟' : `צדקת ב-${good} מתוך 3.`} ${gain(TEACH_STARS)}</p>
      ${smart ? `<p class="teach-q">✨ ${c.n} נהיה חכם וקיבל כובע חכמים! בבית היצורים הוא יגיד מה למד.</p>` : `<p class="teach-q">${teachSmart(c.id) ? `${c.n} חכם, וממשיך ללמוד.` : `עוד ${TEACH_MARK - teachN(c.id) === 1 ? 'שיעור לימוד אחד' : (TEACH_MARK - teachN(c.id)) + ' שיעורי לימוד'} עד כובע החכמים 🎓`}</p>`}
      <button class="btn btn-sun" id="tok">סיימנו ⬅</button>`;
    o.querySelector('#tok').onclick = () => { SFX.tap(); hush(); o.remove(); done && done(); };
  }
  step();
}
/* the button under the stars, once a lesson (only a child with a creature, and only after a real lesson) */
CELEBRATE_EXTRA.push(Object.assign(() => {
  if(!L || !L.rating || L.taught) return '';
  const c = teachWho(); if(!c) return '';
  return `<button class="btn btn-ghost teachbtn" id="teach" type="button">🎓 ללמד את ${c.n} <small>${gain(TEACH_STARS, true)}</small></button>`;
}, { last:true }));
app.addEventListener('click', e => {
  const b = e.target.closest('#teach'); if(!b || !L) return;
  const c = teachWho(); if(!c) return;
  SFX.tap(); hush(); L.taught = true; b.remove();
  teachCreature(c, L, () => { const pill = document.querySelector('.celebrate .stars'); if(pill) pill.insertAdjacentHTML('beforeend', ` <small>${gain(TEACH_STARS)} 🎓</small>`); });
});
/* "בחן את ההורים": the creature asks a parent three questions; the child holds the answers */
function quizParents(back){
  const c = teachWho() || CREA[0], own = !!S.cards[c.id];
  const o = h('div', 'overlay pad teach', `<div class="teach-card" role="dialog" aria-modal="true" aria-label="בחן את ההורים">
    <h2>🧑‍🏫 בחן את ההורים</h2><div class="teach-cr">${creatureSVG(c.cr, own ? creaStage(c.id) : 1)}<div class="teach-bub" id="tb"></div></div><div class="teach-box" id="tx"></div></div>`);
  app.appendChild(o);
  const bub = o.querySelector('#tb'), box = o.querySelector('#tx');
  const words = typeof known === 'function' && known().length >= 4;
  let i = 0, score = 0;
  function step(){
    if(!o.isConnected) return;
    if(i >= 3){
      bub.innerHTML = score === 3 ? 'ההורה יודע הכול! 🤩' : score ? 'לא רע בכלל!' : 'ההורה צריך עוד קצת תרגול! 😄';
      box.innerHTML = `<p class="teach-end">ההורה ענה נכון על ${score} מתוך 3</p><button class="btn btn-sun" id="tok">סיימנו ⬅</button>`;
      o.querySelector('#tok').onclick = () => { SFX.tap(); hush(); o.remove(); back && back(); };
      return;
    }
    const q = drillQ(words && i !== 1 ? 'en' : 'ma');
    bub.innerHTML = `שאלה ${i + 1}: ${q.he}`;
    box.innerHTML = `<div class="drill-q">${q.q}</div><p class="teach-q">${G('תן','תני')} להורה לבחור:</p><div class="teach-opts">${q.opts.map((x, k) => `<button class="btn btn-ghost${q.big ? ' big' : ''}" data-k="${k}">${q.pics ? q.pics[k] : x}</button>`).join('')}</div>`;
    if(q.say) say(q.say);
    box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const ok = +b.dataset.k === q.ans; if(ok) score++;
      box.querySelectorAll('[data-k]').forEach(x => x.disabled = true);
      b.classList.add(ok ? 'right' : 'wrong'); if(!ok) box.querySelector(`[data-k="${q.ans}"]`).classList.add('right');
      if(ok) SFX.good(); else SFX.soft();
      bub.innerHTML = ok ? 'ההורה צדק! ✔' : 'ההורה טעה! ✘ הנה התשובה הנכונה';
      i++; setTimeout(step, ok ? 1300 : 2000);
    });
  }
  bub.innerHTML = `${G('אתה','את')} ${G('הבוחן','הבוחנת')}! אני שואל, וההורה עונה.`;
  setTimeout(step, 1500);
}
