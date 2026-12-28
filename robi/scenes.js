'use strict';
/* =========================================================
   ROBI SCENES — the look of a lesson: an evening landscape behind it, Robi in it with a mood that follows the exercise, and framed pictures
   drawn for the words. This file is the engine; the rest only registers with it, one part to a file, loaded after it:
     scenes-maths.js  the answer typed inside the sum, the mat of tens and ones, the order of the keypad (its layout: scenes-maths.css)
     looks-*.js       the landscapes (SC_LOOK) and their pieces (SCB)
     art-*.js         the drawings (WORD_ART), the place behind each (PIC_ON, PIC_BACK), and where things stand in a composed picture (PIC_AT)
   The other files of the game only ask ("is there a scene?") through lessonScene, sceneOn, sceneRobi, sceneMood, scenePic and sceneMaths; the layout
   is scenes.css, which applies only while the lesson's .lscene is on the page. Nothing here is needed to play: with a drawing, a landscape or a
   whole file missing the lesson goes on with the emoji, with the nearest landscape, or as it was before the scenes (check.js knows it too).
   All drawings are original and drawn in code (no picture files, so it works offline).
   ========================================================= */
let SCENE = null;      // the scene of the lesson on screen, { look: a key of SC_LOOK, kind: 'eng' | 'maths' }, or null
const sceneOn = () => !!SCENE;

/* ---------- what the packs fill ---------- */
const WORD_ART = {};      // a word (w.en), a level-3 sentence's id ('iam-4') or a name from PIC_EMO → () => the drawing, 200 x 200, standing on y = 182
const PIC_ON = {};        // the same key → the place behind the drawing (a key of PIC_BACK). None: the table
const PIC_EMO = {};       // an emoji that no word of the game has (a story's crab) → its drawing's key
const PIC_AT = {};        // a place's key → where another thing goes on it, in it, under it (scCompose)
const SC_LOOK = {};       // the landscapes (looks-a.js tells their shape)

/* ---------- drawing helpers ---------- */
let scUid = 0;
const scId = p => 'sc' + p + (++scUid);      // ids for gradients and clips: several drawings live on one page
const scRnd = n => { const x = Math.sin(n*12.9898 + 4.1)*43758.5453; return x - Math.floor(x); };      // fixed pseudo-random: the same sky every time
const scMix = (a, b, t) => { const v = s => [1,3,5].map(i => parseInt(s.slice(i, i+2), 16)), x = v(a), y = v(b); return '#' + x.map((c, i) => Math.round(c + (y[i]-c)*t).toString(16).padStart(2, '0')).join(''); };
const scEyes = (x1, x2, y, r) => [x1, x2].map(x => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*1.18}" fill="#2a2350"/><circle cx="${x+r*.34}" cy="${y-r*.42}" r="${r*.36}" fill="#fff"/><circle cx="${x-r*.3}" cy="${y+r*.45}" r="${r*.17}" fill="#fff" opacity=".7"/>`).join('');
const scCheeks = (x1, x2, y, r, c) => [x1, x2].map(x => `<circle cx="${x}" cy="${y}" r="${r||6}" fill="${c||'#ff8f8f'}" opacity=".45"/>`).join('');

/* ---------- the pictures of the words ----------
   The card behind a picture: a calm little place, the same light on every card, so nothing on it gives the answer away */
const PIC_BACK = {
  air: g => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dff3ff"/><stop offset="1" stop-color="#fdf6e4"/></linearGradient></defs><rect width="200" height="220" fill="url(#${g})"/>
    <g fill="#fff"><circle cx="34" cy="38" r="11"/><circle cx="49" cy="33" r="14"/><circle cx="65" cy="39" r="10"/><rect x="26" y="37" width="48" height="12" rx="6"/></g><path d="M0 172 Q50 148 110 164 T200 156 V220 H0Z" fill="#c4e8a4"/><path d="M0 192 Q60 178 120 190 T200 186 V220 H0Z" fill="#a4d982"/>`,
  sea: g => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9f3ff"/><stop offset="1" stop-color="#a9e0fb"/></linearGradient></defs><rect width="200" height="220" fill="url(#${g})"/>
    <path d="M0 30 q12 -9 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 V0 H0Z" fill="#fff" opacity=".75"/><path d="M0 196 Q50 180 100 194 T200 190 V220 H0Z" fill="#ffe3ad"/><path d="M168 194 q-9 -16 0 -30 q9 -14 0 -28 M182 196 q8 -14 0 -26 q-7 -12 1 -22" stroke="#4fc39a" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="30" cy="203" r="5" fill="#f3c987"/><circle cx="52" cy="207" r="3" fill="#f3c987"/>`,
  table: g => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6df"/><stop offset="1" stop-color="#ffe6bf"/></linearGradient></defs><rect width="200" height="220" fill="url(#${g})"/>
    <circle cx="100" cy="98" r="80" fill="#fffaf0" opacity=".75"/><path d="M0 168 H200 V220 H0Z" fill="#ffd0c2"/><g fill="#ffb7a6"><path d="M20 168 h20 v52 h-20Z M60 168 h20 v52 h-20Z M100 168 h20 v52 h-20Z M140 168 h20 v52 h-20Z M180 168 h20 v52 h-20Z" opacity=".55"/><path d="M0 182 h200 v13 h-200Z M0 208 h200 v12 h-200Z" opacity=".55"/></g><rect y="165" width="200" height="5" fill="#fff" opacity=".7"/>`,
  plain: g => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6f1ff"/><stop offset="1" stop-color="#fdf0e2"/></linearGradient></defs><rect width="200" height="220" fill="url(#${g})"/><circle cx="100" cy="112" r="82" fill="#fff" opacity=".7"/>`,
  sky: g => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ff"/><stop offset="1" stop-color="#f3fbff"/></linearGradient></defs><rect width="200" height="220" fill="url(#${g})"/>
    <g fill="#fff" opacity=".85"><circle cx="24" cy="186" r="20"/><circle cx="52" cy="178" r="26"/><circle cx="84" cy="188" r="20"/><rect x="0" y="186" width="104" height="34"/><circle cx="150" cy="200" r="16"/><circle cx="174" cy="192" r="22"/><rect x="134" y="198" width="66" height="22"/><circle cx="162" cy="30" r="8"/><circle cx="174" cy="26" r="11"/><circle cx="186" cy="31" r="8"/><rect x="155" y="29" width="38" height="9" rx="4.5"/></g>`,
  night: g => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f96"/><stop offset="1" stop-color="#8f86cf"/></linearGradient></defs><rect width="200" height="220" fill="url(#${g})"/>
    <circle cx="100" cy="108" r="86" fill="#fff" opacity=".1"/><g fill="#fff"><circle cx="22" cy="28" r="2.4"/><circle cx="58" cy="16" r="1.8"/><circle cx="178" cy="24" r="2.6"/><circle cx="146" cy="14" r="1.6"/><circle cx="14" cy="96" r="1.8"/><circle cx="188" cy="82" r="2"/><circle cx="18" cy="168" r="2.2"/><circle cx="184" cy="152" r="2.4"/><circle cx="170" cy="204" r="1.8"/><circle cx="40" cy="206" r="2"/></g>`,
  room: g => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdeedd"/><stop offset="1" stop-color="#ffe0cf"/></linearGradient></defs><rect width="200" height="220" fill="url(#${g})"/>
    <g fill="#f7cdbb" opacity=".5"><rect x="22" width="13" height="166"/><rect x="66" width="13" height="166"/><rect x="110" width="13" height="166"/><rect x="154" width="13" height="166"/></g><rect y="158" width="200" height="8" fill="#fff" opacity=".85"/><path d="M0 166 H200 V220 H0Z" fill="#e6b98a"/><path d="M0 183 H200 M0 202 H200" stroke="#d6a473" stroke-width="2.5"/>`,
  road: g => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfeaff"/><stop offset="1" stop-color="#fdf3e0"/></linearGradient></defs><rect width="200" height="220" fill="url(#${g})"/>
    <g fill="#bcd8ee"><rect x="10" y="84" width="34" height="80" rx="5"/><rect x="50" y="108" width="28" height="56" rx="5"/><rect x="126" y="100" width="30" height="64" rx="5"/><rect x="162" y="76" width="32" height="88" rx="5"/></g><path d="M0 156 Q50 146 100 155 T200 152 V180 H0Z" fill="#a4d982"/><rect y="170" width="200" height="50" fill="#8d93b8"/><rect y="170" width="200" height="4" fill="#fff" opacity=".6"/><path d="M8 203 h26 M56 203 h26 M104 203 h26 M152 203 h26" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>`
};
/* which drawing shows a picture: a sentence's own, its word's, or the word whose emoji it is (a story's 🐶 is the word dog's drawing). A sentence
   with a composed picture is always composed, like its wrong answers: a drawing of its own would point at the right one */
const scBare = e => String(e).replace(/\ufe0f/g, '');
let scWords = null;      // emoji → word, once, from every level's words, the sounds', the letters' and the sentences'
function scWordOf(e){
  if(!scWords){ scWords = new Map(); const add = (en, x) => { x = scBare(x); if(!/</.test(x) && !scWords.has(x)) scWords.set(x, en); };
    Object.keys(PIC_EMO).forEach(x => add(PIC_EMO[x], x)); ALLWORDS.forEach(w => add(w.en, w.e)); Object.values(LETTERS).forEach(l => add(l[0], l[1])); S3MAP.forEach(s => add(s.id, s.e)); }
  return scWords.get(scBare(e)) || null;
}
const scKey = w => !w.sc && !w.cnt && [w.id, w.en, scWordOf(w.e)].find(k => k && hasKey(WORD_ART, k)) || null;
const scText = (t, day) => `<text x="100" y="${day ? 104 : 106}" font-size="${day ? 132 : 124}" text-anchor="middle" dominant-baseline="central"${day ? ' class="dy" fill="#3b2f90"' : ''}>${t}</text>`;
const scTight = s => s.replace(/>\s+</g, '><');      // no line breaks between the shapes: a picture's text is its hidden name alone
/* a drawing by its key; one with a mistake in it must not stop a lesson */
const scArt = (k, e) => { if(k) try { return scTight(WORD_ART[k]()); } catch(x){ console.error('drawing ' + k, x); } return scText(e); };
/* a composed picture: a thing on, in, under or next to a place (english-levels.js SC), or a thing one to five times (CNT). Its parts stand with no
   frame of their own. PIC_AT says where things go in a place's own 200 x 200 box, and every part of it may be left out:
     on: the height (y) of the top things stand on; onx: where along it (100: the middle); shut: how the place is drawn then, when that is not as its word is (a shut box)
     rim: the height of the edge a thing peeps out of (a bath, a box, a bag): the thing is drawn behind the place; or in: [x, y, scale], in front of it (a tree's leaves)
     under: [x, y, scale]: in front of its foot (a tree); with none the place stands higher and the thing is below it; legs: [x, x] and leg: colour: its legs then reach the floor.
     top: the highest point of the drawing, when that is over "on" (a sofa's back) */
const scParts = e => { const m = /^<span class="scn (\w+)"><i class="a">(.*?)<\/i><i class="b">(.*?)<\/i>/.exec(e), c = !m && /^<span class="scount n([1-5])"><i>(.*?)<\/i>/.exec(e);
  return m ? { rel:m[1], a:m[2], b:m[3] } : c ? { n:+c[1], a:c[2] } : null; };
const SC_COUNT = [0, [[100,182,.92]], [[52,178,.5],[148,178,.5]], [[100,98,.48],[52,182,.48],[148,182,.48]], [[54,96,.46],[146,96,.46],[54,182,.46],[146,182,.46]], [[64,98,.4],[136,98,.4],[36,180,.36],[100,180,.36],[164,180,.36]]];
function scCompose(p){
  const kind = k => k && hasKey(WORD_ART, k) ? k : null, ka = scWordOf(p.a), kb = p.b && scWordOf(p.b), a = () => scArt(kind(ka), p.a), b = () => scArt(kind(kb), p.b);
  const put = (art, x, y, s) => `<g transform="translate(${(x-100*s).toFixed(1)} ${(y-182*s).toFixed(1)}) scale(${s.toFixed(3)})">${art}</g>`;      // standing at x, y
  if(p.n) return { art:SC_COUNT[p.n].map(([x, y, s]) => put(a(), x, y, s)).join(''), back: PIC_ON[ka]==='sea' ? 'sea' : 'plain' };
  const at = kb && hasKey(PIC_AT, kb) ? PIC_AT[kb] : {}, s = p.rel==='on' ? Math.min(.92, 90/(182 - (at.on || 50))) : p.rel==='in' && at.rim ? Math.min(.95, 118/(182 - at.rim)) : .92, to = (x, y) => [100 + (x-100)*s, 182 - (182-y)*s];
  const up = Math.min(.74, 96/(182 - (at.top || at.on || (kind(kb) ? 14 : 36))));      // over a thing that is under it: as big as fits
  let art;
  if(p.rel==='on') art = put(at.shut ? scTight(at.shut()) : b(), 100, 182, s) + put(a(), ...to(at.onx || 100, (at.on || 50) + 3), .47);
  else if(p.rel==='in') art = at.rim ? put(a(), 100, to(100, at.rim)[1] + 34, .5) + put(b(), 100, 182, s) : put(b(), 100, 182, s) + put(a(), ...to(...(at.in || [100, 158])), (at.in || [])[2] || .42);
  else if(p.rel==='next') art = put(a(), 48, 182, .46) + put(b(), 138, 182, .58);
  else if(at.under) art = put(b(), 100, 182, s) + put(a(), ...to(...at.under), at.under[2] || .4);
  else art = (at.legs || []).map(x => `<rect x="${100 + (x-100)*up - 5}" y="100" width="10" height="82" rx="4" fill="${at.leg || '#a8692f'}"/>`).join('') + put(b(), 100, 112, up) + put(a(), 100, 182, .4);
  return { art, back: kind(kb) ? PIC_ON[kb] || 'table' : 'plain' };
}
/* a word's picture in its frame (english.js picOf); the exercises ask for it in place of the bare emoji. With no scene it is the emoji, as before.
   A word with no drawing yet keeps its emoji, in the same frame. bare: with no frame (inside a bubble, in a line) */
const SC_SHADE = { air:['#3d7d3a',58], table:['#b0604a',62], room:['#8a5a33',62], road:['#3f4468',66], plain:['#6a6fa6',56] };      // the soft shadow a drawing stands on (the sea and the sky have none)
function scenePic(w, bare){
  if(!SCENE || !w || w.e==null) return w ? w.e : '';
  const k = scKey(w), p = k ? null : scParts(w.e), c = p && scCompose(p), html = !k && !p && /</.test(w.e);      // html: a picture of another kind stays as it is
  if(html) return w.e;
  if(bare && !k && !p) return w.e;
  const art = c ? c.art : k ? scArt(k, w.e) : scText(w.e, w.day);
  const name = k || p ? `<b class="pce">${p ? p.n ? p.a.repeat(p.n) : p.a + p.b : w.e}</b>` : '';      // the emoji stays as hidden text: a button's name for a screen reader
  if(bare) return `<svg class="pcb" viewBox="8 14 184 178" aria-hidden="true">${art}</svg>${name}`;
  let back = c ? c.back : k ? PIC_ON[k] || 'table' : 'plain'; if(!hasKey(PIC_BACK, back)) back = 'plain';
  const sh = (k || c) && hasKey(SC_SHADE, back) ? SC_SHADE[back] : null;
  return `<span class="spc" data-art="${k || (p ? p.n ? p.a + ' x' + p.n : [p.a, p.rel, p.b].join(' ') : '')}"><svg class="pbg" viewBox="0 0 200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${scTight(PIC_BACK[back](scId('p')))}</svg>` +
    `<svg class="pfg" viewBox="8 14 184 178" preserveAspectRatio="xMidYMax meet"${name ? ' aria-hidden="true"' : ''}>${sh ? `<ellipse cx="100" cy="183" rx="${sh[1]}" ry="7" fill="${sh[0]}" opacity=".26"/>` : ''}${art}</svg>${name}</span>`;
}

/* ---------- Robi in the scene: the child's own Robi (colour, hat, glasses), with a mood ----------
   The arms and mouths he may need are in the drawing, and a class (m-listen...) shows one set: a change of mood redraws nothing. Glasses can
   cover the eyes, so each mood also reads from the mouth, the arms and the tilt of the head.
   listen: a hand at the ear · think: a hand at the chin · happy: a wave · cheer: arms up (a right answer) · help: an open hand towards
   the answers, a soft smile (after a mistake: never sad) · act: "Robi says", he does it himself, and act-<word> can change how (scenes.css) */
const SC_MOOD = { listen:'listen', kick:'listen', bubbles:'listen', letterListen:'listen', speak:'listen', sound:'listen', spell:'listen', hear:'listen', story:'listen', chat:'listen',
  picword:'think', yesno:'think', memory:'think', letterPic:'think', math:'think', read:'think', order:'think', gap:'think', robot:'act' };
const SC_FACE = { listen:'a-l0 a-re e-open o-smile', think:'a-l0 a-rt e-open o-hm', happy:'a-lw a-r0 e-open o-open', cheer:'a-lw a-rw e-joy o-open', help:'a-lh a-r0 e-open o-smile', act:'a-lw a-rw e-joy o-open' };      // as the moods in scenes.css
/* "Robi says: make an angry face!": his face is the one he asks for, or a calm one when he has none for it; the words that are not here, he dances. These are drawn with nothing else
   (class own), so what he shows never changes in the middle */
const SC_ACT = { sleep:'a-l0 a-r0 e-shut o-smile', eyes:'a-l0 a-r0 e-shut o-smile', angry:'a-l0 a-r0 e-mad o-frown', sad:'a-l0 a-r0 e-sad o-frown', scared:'a-le a-re e-wide o-wave', cold:'a-l0 a-r0 e-sad o-wave', hot:'a-l0 a-re e-sad o-pant',
  funny:'a-lw a-rw e-wink o-pant', mouth:'a-l0 a-r0 e-open o-oh', ear:'a-l0 a-re e-open o-smile', nose:'a-l0 a-r0 e-open o-smile', sit:'a-l0 a-r0 e-open o-smile', cool:'a-l0 a-r0 e-open o-smile', eat:'a-l0 a-rt e-joy o-open', hand:'a-lw a-r0 e-open o-open' };
let scMoodT = 0;
function sceneRobi(){
  if(!SCENE) return '';
  requestAnimationFrame(() => { sceneBar(); sceneMoon(); sceneRoom(); });      // once this exercise is laid out
  const it = L && L.items[L.i], sc = document.querySelector('#app > .lscene'); if(sc && it) sc.dataset.x = it.t + (it.tf ? ' tf' : '') + (it.ctx!=null ? ' ctx' : '');      // which exercise is on: its layout (scenes.css)
  const mood = it && SC_MOOD[it.t.replace(/4$/, '')] || 'happy'; return scRobi(mood, mood==='act' ? `act-${String(it.w.en).replace(/\W/g, '')}` : '');
}
/* he blinks while he is on the screen: two paints every few seconds, where an animation would cost one in every frame */
let scWinkT = 0;
function scWink(){
  clearTimeout(scWinkT); if(reduced) return;
  scWinkT = setTimeout(() => { const e = document.querySelectorAll('.srobi .lids'); if(!e.length) return; if(!document.hidden){ e.forEach(x => x.classList.add('wink')); setTimeout(() => e.forEach(x => x.classList.remove('wink')), 130); } scWink(); }, 3600 + Math.random()*2600);
}
/* the rocket and the gold behind it glide to their new place: the bar has it already (setProgress), this only plays the way there */
function sceneBar(){
  const f = document.getElementById('fill'), r = document.getElementById('rk'), w = f && f.parentElement.clientWidth, to = f ? parseFloat(f.style.width) || 0 : 0, was = f && f._p || 0; if(!w || !r || to===was) return; f._p = to;
  if(reduced || !f.animate) return; const o = { duration:450, easing:'ease' };
  f.animate([{ transform:`scaleX(${was/to})` }, { transform:'none' }], o); r.animate([{ translate:`${(to - was)/100*(w - r.offsetWidth)}px 0` }, { translate:'0 0' }], o);
}
function scRobi(mood, cls){
  scWink(); const p = S || {}, c = (COLORS[p.color] || COLORS.blue)[0], dk = scMix(c, '#0d1f6e', .3), lt = scMix(c, '#ffffff', .36), hk = p.hat || 'none', fk = p.face || 'none', g = scId('r'), g2 = scId('r');
  // only the arms, eyes and mouths he can need here: his mood's, and those of a right answer and of a mistake. A drawing is as slow to open as it has shapes
  const act = mood==='act' && SC_ACT[String(cls).replace(/^act-/, '')], need = new Set((act || (SC_FACE[mood] || SC_FACE.happy) + ' ' + SC_FACE.cheer + ' ' + SC_FACE.help).split(' ')), on = k => need.has(k);
  const arm = (cls, x, a, len) => !on(cls) ? '' : `<g class="p ${cls}" transform="rotate(${a} ${x} 101)"><rect x="${x-8}" y="95" width="16" height="${len}" rx="8" fill="${c}"/><circle cx="${x}" cy="${95+len-6}" r="9.5" fill="${lt}"/></g>`;
  const down = (cls, x) => !on(cls) ? '' : `<g class="p ${cls}"><rect x="${x-8}" y="95" width="16" height="34" rx="8" fill="${c}"/><circle cx="${x}" cy="126" r="8.8" fill="${lt}"/></g>`;
  // eyes and mouths of "Robi says" alone: (part, its shapes), the left eye and the same one turned over
  const own = (cls, s) => on(cls) ? `<g class="p ${cls}">${s}</g>` : '', two = s => s + `<g transform="translate(120 0) scale(-1 1)">${s}</g>`, line = (d, w) => `<path d="${d}" stroke="#7ff5ff" stroke-width="${w||4.4}" stroke-linecap="round" fill="none"/>`;
  const eyes = own('e-mad', two(`<path d="M36.5 48.5 L54 56 Q53 64 45.5 64 Q36.5 63 36.5 48.5Z" fill="#7ff5ff"/><circle cx="47.5" cy="58" r="3.2" fill="#1b1d52"/>` + line('M34.5 41.5 L54.5 50'))) + own('e-sad', two(`<path d="M36.5 57 L53.5 49.5 Q54.5 64 45.5 64 Q37.5 64 36.5 57Z" fill="#7ff5ff"/><circle cx="46" cy="59" r="3" fill="#1b1d52"/>` + line('M35.5 48.5 L51.5 41.5')) + (/sad/.test(cls) ? '<path d="M38 66 q-6 8 0 10.5 q6 -2.5 0 -10.5Z" fill="#bff3ff"/>' : '')) +
    own('e-wide', two('<ellipse cx="45" cy="52" rx="10.5" ry="12" fill="#7ff5ff"/><circle cx="46.5" cy="53" r="3.6" fill="#1b1d52"/>')) + (on('e-wink') ? `<g class="p e-wink"><ellipse cx="45" cy="52" rx="10" ry="11" fill="#7ff5ff"/><circle cx="48" cy="55" r="4" fill="#1b1d52"/>${line('M66 57 L74 52 L66 47.5', 4.6)}</g>` : '');
  const mouths = own('o-frown', line('M50 74.5 Q60 65.5 70 74.5')) + own('o-wave', line('M47 72 q3.25 -6 6.5 0 t6.5 0 t6.5 0 t6.5 0', 3.8)) + own('o-oh', '<ellipse cx="60" cy="70" rx="10" ry="8" fill="#0d0f3a" stroke="#7ff5ff" stroke-width="3.6"/><path d="M54 74.5 Q60 69 66 74.5 Q60 78 54 74.5Z" fill="#ff8fa8"/>') +
    own('o-pant', '<path d="M48 65.5 Q60 79 72 65.5 Q60 69 48 65.5Z" fill="#0d0f3a" stroke="#7ff5ff" stroke-width="3.2" stroke-linejoin="round"/><path d="M57 71 H67 V77.5 Q67 82.5 62 82.5 Q57 82.5 57 77.5Z" fill="#ff8fa8"/><path d="M62 72 V77" stroke="#e0607f" stroke-width="1.8" stroke-linecap="round"/>');
  const sweat = /hot/.test(cls) ? '<path d="M22 30 q-7 9 0 12 q7 -3 0 -12Z M32 17 q-5 7 0 9.5 q5 -2.5 0 -9.5Z" fill="#bff3ff" stroke="#5ab6e8" stroke-width="1.5"/>' : '';
  const eye = x => `<ellipse cx="${x}" cy="54" rx="8.4" ry="9" fill="#7ff5ff"/><g class="pup"><ellipse cx="${x}" cy="54" rx="4.1" ry="4.8" fill="#1c7fa6" opacity=".55"/><circle cx="${x+1.8}" cy="51" r="2.7" fill="#fff"/></g>`, arc = (cls, y) => x => !on(cls) ? '' : `<path class="p ${cls}" d="M${x-8} ${y[0]} Q${x} ${y[1]} ${x+8} ${y[0]}" stroke="#7ff5ff" stroke-width="5" stroke-linecap="round" fill="none"/>`, joy = arc('e-joy', [57, 44]), shut = arc('e-shut', [52, 62]);
  const covered = ['tophat','helmet','grad','rocket','crown'].includes(hk);      // as robiSVG (core.js): these sit where the antenna is
  const stick = '<line x1="60" y1="10" x2="60" y2="26" stroke="#cfd3ff" stroke-width="4" stroke-linecap="round"/>', ball = '<circle cx="60" cy="8" r="13" fill="#ffc93c" opacity=".22"/><circle cx="60" cy="8" r="7.5" fill="#ffc93c"/><circle cx="57.5" cy="5.5" r="2.2" fill="#fff" opacity=".85"/>';
  return `<svg class="robi srobi m-${mood}${act ? ' own' : ''}${cls ? ' ' + cls : ''}" data-mood="${mood}" viewBox="-6 -6 136 160" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>
    <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt}"/><stop offset=".28" stop-color="${c}"/><stop offset="1" stop-color="${dk}"/></linearGradient>
    <linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3079"/><stop offset="1" stop-color="#1b1d52"/></linearGradient></defs>
    <ellipse cx="60" cy="147" rx="46" ry="6.5" fill="#0b1c40" opacity=".3"/>
    ${down('a-l0', 20)}${arm('a-lw', 20, 148, 38)}${arm('a-lh', 20, 104, 42)}${down('a-r0', 100)}${arm('a-rw', 100, -148, 38)}
    <rect x="39" y="132" width="16" height="15" rx="6" fill="#8b90c9"/><rect x="65" y="132" width="16" height="15" rx="6" fill="#8b90c9"/>
    <rect x="32" y="88" width="56" height="48" rx="18" fill="url(#${g})"/><rect x="40" y="99" width="40" height="23" rx="9" fill="url(#${g2})"/><circle cx="52" cy="110.5" r="4.2" fill="#38d88f"/><circle cx="68" cy="110.5" r="4.2" fill="#ff6f61"/>
    <g class="head">${covered || hk==='headphones' ? '' : hk==='cap' ? stick : stick + ball}
      <rect x="7" y="45" width="13" height="23" rx="6" fill="#8b90c9"/><rect x="100" y="45" width="13" height="23" rx="6" fill="#8b90c9"/>
      <rect x="15" y="23" width="90" height="67" rx="25" fill="url(#${g})"/><path d="M30 31 Q42 26.5 60 26.5" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none" opacity=".45"/>
      <rect x="25" y="34" width="70" height="46" rx="18" fill="url(#${g2})"/>${on('e-open') ? `<g class="p e-open"><g class="lids">${eye(45)}${eye(75)}</g></g>` : ''}${joy(45)}${joy(75)}${shut(45)}${shut(75)}${eyes}
      ${on('o-smile') ? '<path class="p o-smile" d="M50 67 Q60 75 70 67" stroke="#7ff5ff" stroke-width="4" fill="none" stroke-linecap="round"/>' : ''}${on('o-open') ? '<path class="p o-open" d="M48 66 Q60 80 72 66 Q60 69.5 48 66Z" fill="#7ff5ff" stroke="#7ff5ff" stroke-width="3" stroke-linejoin="round"/>' : ''}${on('o-hm') ? '<path class="p o-hm" d="M52 69 Q60 73 68 68" stroke="#7ff5ff" stroke-width="4" fill="none" stroke-linecap="round"/>' : ''}
      ${mouths}<circle cx="33.5" cy="67" r="4.6" fill="#ff8fcf" opacity=".75"/><circle cx="86.5" cy="67" r="4.6" fill="#ff8fcf" opacity=".75"/>${robiFace(fk)}${robiHat(hk, p.color)}${hk==='cap' ? ball : hk==='headphones' ? stick + ball : ''}${sweat}</g>
    ${arm('a-le', 20, 157, 44)}${arm('a-re', 100, -157, 44)}${on('a-rt') ? `<g class="p a-rt"><path d="M99 103 L109 119 L84 92" stroke="${c}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="81" cy="89" r="9" fill="${lt}"/></g>` : ''}</svg>`;
}
/* the picture on the card of "Robi says": the word's own, but for "Close your eyes!" (the word's shows them wide open) Robi's face with his eyes shut */
function sceneSays(w){
  if(!SCENE || w.en!=='eyes') return picOf(w);
  return `<span class="spc"><svg class="pbg" viewBox="0 0 200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${scTight(PIC_BACK.plain(scId('p')))}</svg>${scRobi('act', 'act-eyes').replace(/^<svg class="[^"]*" data-mood="\w+" viewBox="[^"]*"/, '<svg class="pfg" viewBox="0 -4 120 100"')}</span>`;
}
/* the small pictures on the buttons, drawn like the rest; with no scene the emoji they stand for. The thumb is one drawing: down, it is turned over */
const SC_THUMB = '<path d="M9 28 Q9 25 12 25 H18 V50 H12 Q9 50 9 47Z" fill="#5b8cf0" stroke="#2a2a6e" stroke-width="3" stroke-linejoin="round"/><path d="M18 27 Q27 22 28 11 Q28.500 5 34 6 Q40 7.500 38.500 17 L37.500 23 H49 Q54.500 23.500 54 28.500 Q53.500 31.500 51 32.500 Q54.500 35 52.500 39 Q51.500 41 49 41.500 Q51 45 48 47.500 Q46.500 49 45 49 Q44.500 53 39 53 H28 Q22 53 18 49.500Z" fill="#ffd257" stroke="#2a2a6e" stroke-width="3" stroke-linejoin="round"/><path d="M42 32.500 H50 M41.500 41.500 H48.500 M40.500 49 H45" stroke="#c98a10" stroke-width="2.600" stroke-linecap="round" fill="none"/>';
const SC_ICONS = {
  hint: '<circle cx="30" cy="25" r="18" fill="#ffd257"/><path d="M21 38 H39 L37 45 H23Z" fill="#ffb52e"/><path d="M20 18 Q23 12 29 11.500" stroke="#fff6d8" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M25 42 L26 28 L30 32 L34 28 L35 42" stroke="#c98a10" stroke-width="2.600" stroke-linejoin="round" fill="none"/><rect x="22.500" y="44" width="15" height="6" rx="2.500" fill="#cfd6f5"/><rect x="24.500" y="50" width="11" height="6" rx="2.500" fill="#a4afe0"/>',
  half: '<path d="M18 5 L33 34 M42 5 L27 34" stroke="#e3e8ff" stroke-width="6.500" stroke-linecap="round"/><circle cx="30" cy="29" r="3" fill="#7f8ad0"/><g fill="none" stroke="#ff7a6b" stroke-width="6"><ellipse cx="19" cy="45" rx="8" ry="9" transform="rotate(24 19 45)"/><ellipse cx="41" cy="45" rx="8" ry="9" transform="rotate(-24 41 45)"/></g>',
  double: '<path d="M25 8 Q28 27 46 31 Q28 35 25 54 Q22 35 4 31 Q22 27 25 8Z" fill="currentColor"/><path d="M47 5 Q48.500 13 56 15 Q48.500 17 47 25 Q45.500 17 38 15 Q45.500 13 47 5Z" fill="currentColor"/>',
  up: SC_THUMB, down: `<g transform="matrix(1 0 0 -1 0 60)">${SC_THUMB}</g>` };
const scIcon = k => SCENE && hasKey(SC_ICONS, k) ? `<svg class="sci sci-${k}" viewBox="0 0 60 60" aria-hidden="true">${SC_ICONS[k]}</svg>` : '';
const scGuard = e => SCENE && e==='🐙' && hasKey(WORD_ART, 'octopus') ? `<svg class="pcb" viewBox="8 14 184 178" aria-hidden="true">${scArt('octopus', e)}</svg>` : e;      // the goalkeeper
/* what just happened: 'good' (a right answer) or 'try' (a mistake, a hint). Then back to the exercise's own mood */
function sceneMood(kind, ms){
  if(!SCENE) return;
  const r = document.querySelector('#stage .srobi'); if(!r) return;
  const set = m => { r.classList.remove('m-listen','m-think','m-happy','m-cheer','m-help','m-act'); r.classList.add('m-' + m); };
  clearTimeout(scMoodT); set(kind==='good' ? 'cheer' : 'help');
  scMoodT = setTimeout(()=>set(r.dataset.mood), ms || (kind==='good' ? 2600 : 3200));
}

/* ---------- the evening landscapes ----------
   Drawn once for the screen's real size around the place Robi stands (the moon behind his head, the horizon behind his body), and again only
   when the screen turns. The big drawing never moves; a cloud and a butterfly are small pieces of their own, moved by the compositor alone,
   so a slow phone paints nothing while a child thinks. */
const scRidge = (p, b) => { let d = `M${p[0][0]} ${p[0][1]}`; for(let i=0;i<p.length-1;i++){ const a = p[i-1]||p[i], c = p[i], e = p[i+1], f = p[i+2]||e;
  d += ` C${(c[0]+(e[0]-a[0])/6).toFixed(1)} ${(c[1]+(e[1]-a[1])/6).toFixed(1)} ${(e[0]-(f[0]-c[0])/6).toFixed(1)} ${(e[1]-(f[1]-c[1])/6).toFixed(1)} ${e[0]} ${e[1]}`; } return b==null ? d : d + ` L${p[p.length-1][0]} ${b} L${p[0][0]} ${b}Z`; };
const SCB = {      // the pieces: (x, y, scale, colours...)
  cloud: (x, y, s, op, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c||'#fff'}" opacity="${op}"><circle r="15"/><circle cx="20" cy="-9" r="20"/><circle cx="44" cy="-3" r="16"/><rect x="-15" y="-2" width="75" height="17" rx="8.5"/></g>`,
  flower: (x, y, s, c, k) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q${k||3} 16 0 34" stroke="#17644f" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M1 24 q11 -12 16 -3 q-6 7 -16 3Z M0 30 q-11 -10 -15 -1 q6 6 15 1Z" fill="#2f9a68"/>${[0,72,144,216,288].map(a => `<ellipse cy="-8.5" rx="5.8" ry="8" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#ffd257"/></g>`,
  tuft: (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-9 0 Q-9 -9 -13 -13 M-3 0 Q-4 -12 -4 -18 M3 0 Q4 -11 7 -16 M9 0 Q9 -7 13 -10" stroke="${c}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
  tree: (x, y, s, a, b, fruit) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0 Q-3 -20 -5 -44 H5 Q3 -20 6 0Z" fill="#5b3f63"/><circle cx="-19" cy="-54" r="22" fill="${b}"/><circle cx="20" cy="-56" r="21" fill="${b}"/><circle cy="-76" r="27" fill="${a}"/><circle cx="-14" cy="-60" r="19" fill="${a}"/><circle cx="14" cy="-58" r="18" fill="${a}"/><path d="M-14 -88 Q-6 -98 6 -97" stroke="#fff" stroke-width="4" opacity=".25" fill="none" stroke-linecap="round"/>${fruit ? [[-22,-62],[-6,-82],[12,-68],[24,-52],[-8,-52],[8,-92]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="${fruit}"/>`).join('') : ''}</g>`,
  bush: (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 2 Q-54 -24 -28 -27 Q-20 -48 2 -46 Q24 -46 30 -27 Q54 -24 46 2Z" fill="${b}"/><path d="M-30 2 Q-36 -16 -16 -20 Q-8 -36 8 -34 Q24 -32 26 -18 Q42 -14 36 2Z" fill="${a}"/></g>`,
  mush: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 0 Q-5 -12 -6 -18 H6 Q5 -12 7 0Z" fill="#fff3e2"/><path d="M-20 -15 Q-18 -37 0 -37 Q18 -37 20 -15 Q0 -9 -20 -15Z" fill="#ff7d6e"/><circle cx="-8" cy="-25" r="4" fill="#fff"/><circle cx="7" cy="-29" r="3.2" fill="#fff"/><circle cx="11" cy="-19" r="2.6" fill="#fff"/></g>`,
  snail: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0 Q-26 -14 -19 -20 M-19 0 Q-16 -14 -11 -19" stroke="#f2c79a" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="-19" cy="-21" r="3" fill="#2a2350"/><circle cx="-10.5" cy="-20" r="3" fill="#2a2350"/><path d="M-27 0 Q-28 -10 -17 -9 Q-6 -8 6 -6 H24 Q30 -3 26 0Z" fill="#f2c79a"/><circle cx="8" cy="-15" r="14.5" fill="#a98bf0"/><path d="M8 -10 a5 5 0 1 1 5 -5 a9.5 9.5 0 1 1 -9.5 -9" stroke="#7a5bd0" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>`,
  ring: (x, y, s, a, b, r) => { const g = scId('g'); return `<g transform="translate(${x} ${y}) scale(${s}) rotate(-16)"><defs><radialGradient id="${g}" cx=".34" cy=".3" r=".85"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><path d="M-46 0 A46 11 0 0 1 46 0" stroke="${r}" stroke-width="5" fill="none"/><circle r="26" fill="url(#${g})"/><path d="M-46 0 A46 11 0 0 0 46 0" stroke="${r}" stroke-width="5" fill="none"/></g>`; },
  cube: (x, y, s, c, t) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-20" y="-40" width="40" height="40" rx="8" fill="${c[0]}"/><path d="M-20 -12 V-8 Q-20 0 -12 0 H12 Q20 0 20 -8 V-12 Q20 -5 12 -5 H-12 Q-20 -5 -20 -12Z" fill="${c[1]}"/><rect x="-14" y="-35" width="20" height="5" rx="2.5" fill="${c[2]}" opacity=".7"/><path d="${['M0 -30 a8 8 0 1 0 .1 0Z','M0 -31 L9.5 -15 H-9.5Z','M-7.5 -29.5 H7.5 V-14.5 H-7.5Z'][t]}" fill="#fff" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" opacity=".92"/></g>`,
  berry: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-20 -10 -16 -27 Q-8 -36 0 -30 Q8 -36 16 -27 Q20 -10 0 0Z" fill="#f2473f"/><path d="M0 -29 L-11 -35 M0 -29 L0 -39 M0 -29 L11 -35" stroke="#4fae55" stroke-width="5" stroke-linecap="round"/><g fill="#ffd9a0"><circle cx="-7" cy="-20" r="1.8"/><circle cx="6" cy="-22" r="1.8"/><circle cx="0" cy="-13" r="1.8"/></g></g>`,
  basket: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-38 -34 Q-34 -86 0 -86 Q34 -86 38 -34" stroke="#a8692f" stroke-width="8" fill="none"/><circle cx="-18" cy="-44" r="14" fill="#f2473f"/><path d="M-18 -56 Q-14 -66 -6 -66" stroke="#5fc764" stroke-width="5" stroke-linecap="round" fill="none"/><rect x="-6" y="-74" width="15" height="44" rx="7" fill="#e8a35a" transform="rotate(14 0 -50)"/><path d="M2 -66 l9 3 M0 -56 l9 3" stroke="#c97f38" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="-42" r="12" fill="#ffd23f"/><path d="M-48 -38 H48 L40 -5 Q38 0 32 0 H-32 Q-38 0 -40 -5Z" fill="#d9924a"/><path d="M-45 -25 H45 M-42 -12 H42 M-26 -38 L-22 0 M-4 -38 L-3 0 M20 -38 L17 0" stroke="#b3702f" stroke-width="3.6"/><rect x="-51" y="-43" width="102" height="10" rx="5" fill="#eeb06a"/></g>`,
  cup: (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-17 -18 H17 L12 0 H-12Z" fill="#8f7cf0"/><path d="M-9 -18 L-7 0 M0 -18 V0 M9 -18 L7 0" stroke="#7564e0" stroke-width="2.6"/><path d="M-21 -18 Q-26 -30 -13 -33 Q-12 -45 0 -46 Q12 -45 13 -33 Q26 -30 21 -18 Q0 -11 -21 -18Z" fill="${c}"/><circle cy="-48" r="5.4" fill="#f2473f"/></g>`,
  ant: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 -5 L-14 0 M-2 -5 L-3 0 M6 -5 L9 0 M-20 -10 Q-25 -16 -28 -15 M-18 -11 Q-21 -18 -24 -19" stroke="#33204f" stroke-width="2.4" stroke-linecap="round" fill="none"/><ellipse cx="9" cy="-8" rx="9" ry="6" fill="#4a2f6b"/><circle cx="-4" cy="-7" r="4.6" fill="#4a2f6b"/><circle cx="-16" cy="-8" r="6.4" fill="#4a2f6b"/><circle cx="-18" cy="-9" r="1.8" fill="#fff"/><circle cx="4" cy="-19" r="6" fill="#ffe3b3"/></g>`
};
const scStar4 = (x, y, r, op) => `<path d="M${x} ${y-r} Q${x+r*.16} ${y-r*.16} ${x+r} ${y} Q${x+r*.16} ${y+r*.16} ${x} ${y+r} Q${x-r*.16} ${y+r*.16} ${x-r} ${y} Q${x-r*.16} ${y-r*.16} ${x} ${y-r}Z" fill="#fff" opacity="${op}"/>`;
const scStars = (w, h, n, seed) => [...Array(n)].map((_, i) => { const x = +(scRnd(i+seed)*w).toFixed(1), y = +(scRnd(i*3+seed+9)*h).toFixed(1); return i%6===5 ? scStar4(x, y, 4+scRnd(i)*3, .75) : `<circle cx="${x}" cy="${y}" r="${(.8+scRnd(i*7+seed)*1.1).toFixed(2)}" fill="#fff" opacity="${(.45+scRnd(i*5)*.4).toFixed(2)}"/>`; }).join('');
/* the moon stands behind Robi's head: his place is a little different in each exercise, and the moon slides after him behind the hills */
function sceneMoon(el){
  el = el || document.querySelector('#app > .lscene'); const over = [...document.querySelectorAll('#app > .sc-ov')].pop(), m = el && el.children[1], r = (over || document).querySelector(over ? '.srobi' : '#stage .srobi'), b = r && r.getBoundingClientRect();
  if(!m || !+m.dataset.r || !b || !b.width) return;
  const o = el.getBoundingClientRect(), rh = 160*Math.min(b.width/136, b.height/160);
  if(!over && Math.abs(b.bottom - o.top - rh*.05 - el.dataset.foot) > o.height*.22) return sceneDraw(el);      // he stands somewhere else altogether (sideways: a worked example, then a sum): the hills with him
  m.style.transform = `translate(${Math.round(b.left + b.width/2 - o.left - m.dataset.r)}px,${Math.round(b.bottom - o.top - rh*.7 - m.dataset.r)}px)`;
}
function sceneDraw(el){
  const w = el.clientWidth, h = el.clientHeight; if(!w || !h) return;
  if(!SCENE) return;
  const look = SC_LOOK[SCENE.look], wide = w > h, r = document.querySelector('#stage .srobi'), b = r && r.getBoundingClientRect(), o = el.getBoundingClientRect();
  // Robi stands at the bottom of his box (preserveAspectRatio xMidYMax): his real height and top
  const s = b && b.width ? Math.min(b.width/136, b.height/160) : w/393, rh = 160*s, top = (b && b.width ? b.bottom - o.top : h*.43) - rh;
  const hz = Math.round(top + rh*(SCENE.kind==='maths' ? .48 : .46)), k = +Math.min(1.7, Math.max(.8, Math.min(w, h)/(wide ? 560 : 393))).toFixed(2), mr = rh*(wide ? .43 : .34), [back, moon, front] = el.children;
  const q = { w, h, hz, k, wide, foot: Math.round(top + rh*.95), px: f => +(f*w).toFixed(1), up: v => +(h - v*k).toFixed(1) };
  const R = list => list.map(([x, y]) => [Math.round(x*w), Math.round(y)]), X = wide ? [-.01,.15,.36,.59,.81,1.01] : [-.03,.15,.38,.63,.84,1.03];
  const far = R(X.map((x, i) => [x, hz + [6,-18,2,-14,4,-20][i]*k])), mid = R(X.map((x, i) => [x, hz + [32,18,40,34,46,26][i]*k])), near = R(X.map((x, i) => [x, hz + [112,92,112,96,88,104][i]*k])), fg = R(X.map((x, i) => [x, h + [-81,-98,-76,-92,-86,-94][i]*k]));
  const G = (id, y1, y2, cs) => `<linearGradient id="${id}" x1="0" y1="${y1}" x2="0" y2="${y2}" gradientUnits="userSpaceOnUse">${cs.map((c, i) => `<stop offset="${(i/(cs.length-1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`, [a, c, d, e, m] = [1,2,3,4,5].map(()=>scId('g'));
  const crest = (p, i, op) => `<path d="${scRidge(p)}" stroke="${look.line[i]}" stroke-width="3" fill="none" opacity="${op}"/>`;
  back.setAttribute('viewBox', `0 0 ${w} ${h}`); front.setAttribute('viewBox', `0 0 ${w} ${h}`);
  back.innerHTML = `<defs>${G(a, 0, hz + 30, look.sky)}</defs><rect x="-6" y="-6" width="${w+12}" height="${h+12}" fill="url(#${a})"/>${scStars(w, hz*.62, wide ? 54 : 24, 3)}${look.sky2 ? look.sky2(q) : ''}`;
  moon.innerHTML = look.moon ? look.moon(m) : `<defs><radialGradient id="${m}"><stop offset="0" stop-color="#fff4cf" stop-opacity=".95"/><stop offset=".42" stop-color="#ffe9b8" stop-opacity=".42"/><stop offset="1" stop-color="#ffe9b8" stop-opacity="0"/></radialGradient></defs><circle r="210" fill="url(#${m})"/><circle r="100" fill="#fff0c4"/><g fill="#f5dca0" opacity=".7"><circle cx="-50" cy="-42" r="15"/><circle cx="50" cy="-55" r="11"/><circle cx="-68" cy="20" r="9"/></g>`;
  moon.style.width = moon.style.height = mr*4.2 + 'px'; moon.dataset.r = mr*2.1; el.dataset.foot = q.foot; sceneMoon(el);
  front.innerHTML = `<defs>${G(c, hz - 30*k, hz + 90*k, look.far)}${G(d, hz + 10*k, hz + 190*k, look.mid)}${G(e, hz + 90*k, h, look.near)}</defs>
    <path d="${scRidge(far, h)}" fill="url(#${c})"/><path d="${scRidge(mid, h)}" fill="url(#${d})"/>${crest(mid, 0, .6)}${look.mids ? `<g class="sc-mids">${look.mids(q)}</g>` : ''}
    <path d="${scRidge(near, h)}" fill="url(#${e})"/>${crest(near, 1, .45)}<path d="${scRidge(fg, h)}" fill="${look.fg}"/>${crest(fg, 2, .35)}${look.fgs ? `<g class="sc-front">${look.fgs(q)}</g>` : ''}`;
  el.style.setProperty('--sk', k); el.style.setProperty('--hz', hz + 'px'); if(el.parentElement) el.parentElement.style.setProperty('--sc-fg', look.fg);      // the ground in front: a long page's button stands on it
  sceneRoom(el);
}
/* An English exercise may stand over the landscape's front (sideways it always does). A small thing there (an owl, a snail) that a card or a button lies on would look out from under its
   edge: it leaves until the next exercise. What is wide (a path, a pond, the ground) stays */
function sceneRoom(el){
  el = el || document.querySelector('#app > .lscene'); const st = document.getElementById('stage'), front = el && el.querySelector('.sc-front'); if(!front || !st || !SCENE || SCENE.kind!=='eng' || document.querySelector('#app > .sc-ov')) return;
  const w = el.clientWidth, h = el.clientHeight, all = [...front.children].map(p => [p, p.tagName!=='defs' && p.getBoundingClientRect()]), solid = e => { for(; e && e!==st && st.contains(e); e = e.parentElement){ if(e.closest('.srobi')) return false; const c = getComputedStyle(e), a = c.backgroundColor.match(/[\d.]+/g); if(c.backgroundImage!=='none' || a.length < 4 || +a[3] > .5) return true; } return false; };
  const hid = all.map(([p, b]) => !!b && b.width > 0 && b.width < w*(w > h ? .25 : .34) && [.12, .37, .62, .88].some(x => [.1, .4, .7].some(y => solid(document.elementFromPoint(b.left + b.width*x, Math.min(h - 2, b.top + b.height*y))))));
  all.forEach(([p], i) => { if(hid[i]) p.setAttribute('visibility', 'hidden'); else if(p.hasAttribute('visibility')) p.removeAttribute('visibility'); });
}
/* ---------- which landscape ----------
   English: the world's own; a level-2 or level-3 world with none of its own takes the one of the level-1 world it is drawn like (its .look). The stages between the
   worlds (letters, sounds, stories, the tower) may have one of their own too, else their world's. Maths: by theme. A landscape that is not drawn
   yet: the nearest of the ones there are */
const SC_NEAR = { hello:'food', colors:'animals', football:'animals', numbers:'maths', space:'maths', body:'animals', family:'food', actions:'animals', wild:'animals', feelings:'food', go:'maths', tower:'space' };
const SC_THEME = { mnum:'g1a g1e g2a g3a g4a g4b g6b', maths:'g1b g2b', mmul:'g2c g3b g3c g5c', mgeo:'g1c g2e g3d g4d g5d g6d', mtime:'g1d g2d g3e g4e', mfrac:'g4c g5a g5b g6a g6c' };
const scHas = (...ids) => ids.find(id => id && hasKey(SC_LOOK, id));
const scNear = id => scHas(id, SC_NEAR[id], SC_NEAR[SC_NEAR[id]]);
function lookOf(node){
  if(/^m(learn|chal|mix)$/.test(node.kind)){ const sk = (node.skills || [])[0], u = node.unit || (MUNITS[node.grade] || []).find(x => x.skills.includes(sk)) || {};
    return scHas(u.id, u.warm ? 'mwarm' : Object.keys(SC_THEME).find(t => SC_THEME[t].split(' ').includes(u.id)), 'maths'); }
  if(node.place) return scNear('tower');
  const it = node.u || node.unit!=null ? null : ((L && L.items) || []).find(i => i.w || i.words), w = it && (it.w || it.words[0]);      // a review of mixed worlds: the world of its first word
  const u = it ? w && unitOf(w) : unitOf(node), of = x => x && (scHas(x.id) || scNear(x.look || x.id));
  return scHas(node.kind) || (u===SND_UNIT ? scHas('snd') || scNear('colors') : of(u));
}
/* the lesson's scene, or none (runLesson, before the first exercise). An engine without :has() (its lessons have no growth rules either), a style
   sheet or a landscape that did not come: the lesson as it was */
const SC_FLY = '<svg class="sc-mv sc-fly" viewBox="-28 -26 56 48"><path d="M0 0 Q-20 -24 -24 -6 Q-24 6 0 2Z M0 0 Q20 -24 24 -6 Q24 6 0 2Z" fill="#ffd257"/><path d="M0 2 Q-16 6 -13 15 Q-6 19 0 5Z M0 2 Q16 6 13 15 Q6 19 0 5Z" fill="#ff9f4d"/><path d="M0 -5 V9" stroke="#2a2350" stroke-width="3.6" stroke-linecap="round"/><path d="M0 -5 Q-3 -12 -7 -13 M0 -5 Q3 -12 7 -13" stroke="#2a2350" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>';      // a butterfly
function lessonScene(node){
  SCENE = null; clearTimeout(scMoodT);
  if(!node || !(window.CSS && CSS.supports && CSS.supports('selector(:has(a))')) || !window.ResizeObserver) return;
  const maths = /^m(learn|chal|mix)$/.test(node.kind), id = lookOf(node) || Object.keys(SC_LOOK)[0], look = SC_LOOK[id]; if(!look || maths && typeof sceneMaths!=='function') return;
  const cloud = (c, f) => look.clouds===0 ? '' : `<svg class="sc-mv sc-c${c}" viewBox="-20 -34 90 56">${SCB.cloud(0, 0, 1, 1, f)}</svg>`;
  const el = h('div', `lscene k-${maths ? 'maths' : 'eng'} lk-${id}`, `<svg class="sc-land"></svg><svg class="sc-moon" viewBox="-210 -210 420 420"></svg><svg class="sc-land"></svg>${cloud(1, '#fff')}${cloud(2, '#ffe6ee')}${look.mv || ''}`);
  el.setAttribute('aria-hidden', 'true'); el.style.background = look.base || look.mid[2]; app.prepend(el);      // the colour under the drawing, before its first frame
  const cs = getComputedStyle(el); if(cs.position!=='fixed' || maths && !cs.getPropertyValue('--mcss')){ el.remove(); return; }
  SCENE = { look:id, kind: maths ? 'maths' : 'eng' };
  new ResizeObserver(() => { if(el.isConnected && SCENE) sceneDraw(el); }).observe(el);      // the first call comes once the first exercise is laid out: Robi's place is known
}

/* ---------- around a lesson: the question at the X, a story opened again, the break, the celebration ----------
   core.js and english-levels.js open them over the lesson. In a scene the evening stays and the exercise makes room: .sc-ov is their look
   (scenes.css), what they say goes into one panel (.sc-box) with the buttons in view, and this Robi stands by it: a wave at the X, asleep
   at the break (his battery), a dance at the end. They are changed as they come in, before they are painted */
function sceneOver(o){
  const end = o.matches('.celebrate'), nap = !end && !!o.querySelector('#bye');
  if(!end && !nap && !o.matches('.exitov,.storyov')) return;
  o.classList.add('sc-ov'); requestAnimationFrame(() => sceneMoon()); if(o.matches('.storyov')) return o.prepend(h('div', 'row sc-who', scRobi('listen')));      // a story again: he listens
  const who = end ? o.firstElementChild : h('div', 'row'), old = o.querySelector(end ? ':scope > .row .robi' : ':scope > .robi'), foot = end ? o.querySelector('.celefoot') : null, box = h('div', 'sc-box'), at = document.activeElement;
  box.append(...[...o.children].filter(e => e!==who && e!==foot && e!==old)); if(!end && old) who.append(old); who.classList.add('sc-who');
  if(old) old.outerHTML = end ? scRobi('cheer', 'sc-party') : nap ? scRobi('act', 'act-sleep') : scRobi('happy');
  if(nap) o.classList.add('sc-nap'); o.prepend(who); o.insertBefore(box, foot); if(o.contains(at)) at.focus();
  if(end){      // more under the panel's edge: an arrow says so (.sc-below), until the child is there
    const see = () => o.classList.toggle('sc-below', box.scrollHeight - box.scrollTop - box.clientHeight > 14);
    box.addEventListener('scroll', see, { passive:true }); box.addEventListener('click', () => requestAnimationFrame(see)); new ResizeObserver(see).observe(box); requestAnimationFrame(see); }
}
/* ---------- a phone held sideways (the web only: the app stays upright) ----------
   The game is built upright: a phone, or a tablet that is not one, is told apart by the screen's short side. The card covers the game and touches nothing in it, so a lesson goes on from the same
   place. A form of the parents' (their gate, their zone) is never covered */
const scSide = !NATIVE && window.matchMedia && Math.min(screen.width, screen.height) < 500 ? matchMedia('(orientation:landscape) and (max-height:499px) and (min-width:520px)') : null;      // (520: an upright phone with its keyboard open is wide and low too)
let scTurnEl = null;
function sceneTurn(){
  const on = !!scSide && scSide.matches && !app.querySelector('.parents,.gate'); if(on===!!scTurnEl) return;
  if(!on){ scTurnEl.remove(); scTurnEl = null; return; }
  scTurnEl = h('div', 'sc-turn', `<svg class="sc-tl" viewBox="0 0 844 390" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${scStars(844, 230, 40, 5)}<path d="${scRidge([[-10,262],[150,232],[330,268],[520,236],[700,266],[854,240]], 392)}" fill="#6a55b4"/><path d="${scRidge([[-10,300],[170,318],[380,290],[600,322],[854,296]], 392)}" fill="#3f9d78"/><path d="${scRidge([[-10,346],[220,330],[460,352],[680,332],[854,348]], 392)}" fill="#1d6d57"/></svg>
    ${scRobi('happy')}<div class="sc-tt"><svg class="sc-ph" viewBox="0 0 120 120" aria-hidden="true"><path d="M20 38 A46 46 0 0 1 82 19" stroke="#ffd257" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M76 6 L92 23 L70 32Z" fill="#ffd257" stroke="#ffd257" stroke-width="4" stroke-linejoin="round"/><g class="sc-pt"><rect x="38" y="24" width="44" height="80" rx="10" fill="#fffaf0"/><rect x="43" y="33" width="34" height="58" rx="4" fill="#5b8cf0"/><circle cx="60" cy="97.5" r="3" fill="#b9a98a"/><circle cx="60" cy="58" r="10" fill="#ffd257"/><path d="M43 78 Q60 66 77 78 V87 Q77 91 73 91 H47 Q43 91 43 87Z" fill="#38d88f"/></g></svg>
    <h2>מסובבים את הטלפון</h2><p>וממשיכים בדיוק מאותו המקום</p></div>`);
  scTurnEl.setAttribute('role', 'alert'); document.body.append(scTurnEl);
}
/* what opens and closes in the game's page */
new MutationObserver(list => { try {
  const sc = SCENE && document.querySelector('#app > .lscene');
  if(sc) for(const m of list){ m.addedNodes.forEach(o => { if(o.classList && o.classList.contains('overlay') && !o.classList.contains('sc-ov')) sceneOver(o); }); if([...m.removedNodes].some(o => o.classList && o.classList.contains('sc-ov'))) sceneMoon(); }
  if(scSide) sceneTurn();
} catch(e){ console.warn(e); } }).observe(app, { childList:true });
if(scSide){ if(scSide.addEventListener) scSide.addEventListener('change', sceneTurn); else scSide.addListener(sceneTurn); sceneTurn(); }
