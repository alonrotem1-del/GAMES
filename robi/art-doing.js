'use strict';
/* =========================================================
   ART: DOING (the body, actions, and the level-3 sentences about what someone does),
   drawn for the lessons' framed pictures (scenes.js scenePic; the rules are at the top of art-animals.js)
   Everybody here is made of the same few pieces (a head, a shirt, arms and legs that bend), so a child looks the same in every pose
   ========================================================= */
{
const n1 = v => Math.round(v*10)/10, lerp = (a, b, t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t], ang = (a, b) => Math.atan2(b[1]-a[1], b[0]-a[0])*180/Math.PI, P = p => n1(p[0]) + ' ' + n1(p[1]);
const at = (x, y, r, s, art) => `<g transform="translate(${n1(x)} ${n1(y)})${r ? ` rotate(${n1(r)})` : ''}${s === 1 ? '' : ` scale(${s})`}">${art}</g>`;
const ln = (d, w, c, x) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x||''}/>`;
const sh = (d, c, x) => `<path d="${d}" fill="${c}"${x||''}/>`;
/* who: s skin, k its shade, h hair, st its style, t shirt (and its shade), p trousers, f shoes, l lashes */
const WHO = {
  maya: { s:'#c98a5e', k:'#a86a45', h:'#33264a', st:'puffs', b:'#ff6f61', t:['#ffd23f','#f0b31c'], p:['#4f8be8','#3a6fc9'], f:'#ff6f61', l:1 },
};
/* a limb from a over the joint b to c, with a soft bend */
const bend = (a, b, c, r = .34) => `M${P(a)} L${P(lerp(a, b, 1-r))} Q${P(b)} ${P(lerp(b, c, r))} L${P(c)}`;
/* a sleeve (or a short leg of trousers): round at the shoulder, wider and straight at its end */
const sleeve = (a, b, t, w1, w2, c) => { const e = lerp(a, b, t), l = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1, nx = -(b[1]-a[1])/l, ny = (b[0]-a[0])/l, q = (p, w) => P([p[0]+nx*w, p[1]+ny*w]);
  return `<circle cx="${n1(a[0])}" cy="${n1(a[1])}" r="${w1}" fill="${c}"/>` + sh(`M${q(a, w1)} L${q(e, w2)} Q${P(lerp(a, b, t+.08))} ${q(e, -w2)} L${q(a, -w1)}Z`, c); };
/* an arm: shoulder, elbow, hand. up: which side the thumb is on; long: a long sleeve */
const arm = (w, a, b, c, o = {}) => { const d = ang(b, c), u = o.up || 1, col = o.c || w.t[o.back ? 1 : 0], sk = o.back ? w.k : w.s;
  return ln(bend(a, b, c), 11.5, sk) + at(c[0], c[1], d, 1, `<ellipse cx="4" rx="8.4" ry="7.4" fill="${sk}"/>` + ln(`M2 ${-4*u} L7 ${-9*u}`, 5.2, sk)) +
    (o.long ? ln(bend(a, b, lerp(b, c, .8)), 14.5, col) : sleeve(a, b, .62, 7.6, 9.6, col)); };
/* a leg: hip, knee, ankle. r: the shoe's turn, toe: 1 to the right, -1 to the left */
const shoe = (c, toe) => `<g${toe < 0 ? ' transform="scale(-1 1)"' : ''}>` + sh('M-7 -7 H7 Q8 -1 15 1 Q23 3 22 10 H-8 Q-11 1 -7 -7Z', c) + sh('M-9.5 8 H22.5 Q23 13.5 18 13.5 H-6 Q-10 13.5 -9.5 8Z', '#fffdf8') + ln('M7.5 -1 L11 3', 2.4, '#fffdf8') + '</g>';
const leg = (w, a, b, c, o = {}) => { const col = o.c || w.p[o.back ? 1 : 0], e = lerp(b, c, .72);
  return ln(`M${P(e)} L${P(c)}`, 10, o.sock || '#fffdf8') + at(c[0], c[1], o.r || 0, 1, shoe(o.f || (o.back ? scMix(w.f, '#7a2348', .28) : w.f), o.toe || 1)) +
    `<path d="${bend(a, b, e)}" fill="none" stroke="${col}" stroke-width="16" stroke-linejoin="round"/>`; };
/* a shirt, hanging from the neck at (0,0), 46 high, and the trousers' top under it */
const body = (w, x, y, r, o = {}) => at(x, y, r, 1, (o.np ? sh('M-21 40 H21 V60 H-21Z', w.t[0]) + sh('M9 40 H21 V60 H5Z', w.t[1]) : sh('M-19 36 H19 Q21 50 17 55 Q0 59 -17 55 Q-21 50 -19 36Z', w.p[0])) + sh('M-12 -1 Q-22 1 -23 13 L-21.5 45 Q0 50 21.5 45 L23 13 Q22 1 12 -1 Q0 6 -12 -1Z', w.t[0]) +
    sh('M12 -1 Q22 1 23 13 L21.5 45 Q16 46.5 9 47 Q17 22 12 -1Z', w.t[1]) + (o.in || ''));
const neck = (w, x, y, r) => at(x, y, r, 1, sh('M-7 -8 H7 V2 Q0 7 -7 2Z', w.k));
/* hair: [behind the head, over the forehead]; d: how far the face is turned */
const HAIR = {
  cap: (w, d) => ['', sh('M-38 -6 Q-40 -41 0 -41.5 Q40 -41 38 -6 Q30 -16 0 -17 Q-30 -16 -38 -6Z', w.b) + sh('M14 -40 Q39 -34 38 -6 Q32 -13 21 -15 Q24 -30 14 -40Z', '#d94a58') + ln('M-26 -24 Q-19 -33 -9 -35', 4, '#ffb0a2')],
  puffs: (w, d) => [`<circle cx="${-31+d*.3}" cy="-28" r="16.5" fill="${w.h}"/><circle cx="${31+d*.3}" cy="-28" r="16.5" fill="${w.h}"/>` + ln(`M${-37+d*.3} -35 q3 -6 9 -6 M${25+d*.3} -35 q3 -6 9 -6`, 3.4, scMix(w.h, '#ffffff', .24)),
    sh(`M-37 6 Q-42 -39 0 -39.5 Q42 -39 37 6 Q34 -14 ${10+d} -23 Q${d} -29 ${-10+d} -23 Q-34 -14 -37 6Z`, w.h) + ln('M-25 -24 Q-18 -32 -8 -33', 3.8, scMix(w.h, '#ffffff', .24))],
};
const FACE = 'M-36 -4 Q-36 -36 0 -36 Q36 -36 36 -4 Q37 16 24 27 Q13 35 0 35 Q-13 35 -24 27 Q-37 16 -36 -4Z';
const MOUTH = {
  zz: c => ln('M-4 19 Q0 21.5 4 19', 2.8, c),
  smile: c => ln('M-8 18 Q0 25.5 8 18', 3, c),
  o: () => `<ellipse cx="0" cy="21" rx="6.5" ry="7" fill="#8a2a45"/>` + sh('M-4.6 25.6 Q0 21 4.6 25.6 Q0 30.5 -4.6 25.6Z', '#ff7d93'),
  open: () => sh('M-10.5 15.5 Q0 19 10.5 15.5 Q10 29 0 29 Q-10 29 -10.5 15.5Z', '#8a2a45') + sh('M-6.5 25 Q0 20.5 6.5 25 Q4 29 0 29 Q-4 29 -6.5 25Z', '#ff7d93') + sh('M-9 16 Q0 19 9 16 L8.4 19.4 Q0 22 -8.4 19.4Z', '#fffdf8'),
};
/* the head: its middle at (x, y), 72 wide. e: the eyes (open happy closed), m: the mouth, d: the face turned (minus: to the left), g: where the eyes look */
const head = (w, x, y, o = {}) => { const d = o.d || 0, hr = HAIR[o.st || w.st](w, d), [gx, gy] = o.g || [0, 0], L = -15.5 + d, R = 15.5 + d, ink = scMix(w.s, '#2a1238', .78), fx = Math.abs(d) > 5 ? Math.sign(d) : 0;
  const eyes = o.e === 'happy' ? ln(`M${L-6} 5 Q${L} -4 ${L+6} 5 M${R-6} 5 Q${R} -4 ${R+6} 5`, 3.6, '#2a2350') : o.e === 'closed' ? ln(`M${L-6.5} 3 Q${L} 9.5 ${L+6.5} 3 M${R-6.5} 3 Q${R} 9.5 ${R+6.5} 3`, 3.4, '#2a2350') :
    scEyes(L+gx, R+gx, 3+gy, 6.7) + (w.l ? ln((fx >= 0 ? `M${L-6} -2.5 l-4 -2.6 ` : '') + (fx <= 0 ? `M${R+6} -2.5 l4 -2.6` : ''), 2.6, '#2a2350') : '');
  return at(x, y, o.r || 0, o.s || 1, hr[0] + (o.behind || '') + (fx >= 0 ? `<circle cx="${-35.5+d*.3}" cy="6" r="7.5" fill="${w.s}"/><circle cx="${-35+d*.3}" cy="6.5" r="3.6" fill="${w.k}" opacity=".7"/>` : '') + (fx <= 0 ? `<circle cx="${35.5+d*.3}" cy="6" r="7.5" fill="${w.s}"/><circle cx="${35+d*.3}" cy="6.5" r="3.6" fill="${w.k}" opacity=".7"/>` : '') +
    sh(FACE, w.s) + scCheeks(-23.5+d*(d < 0 ? .5 : 1), 23.5+d*(d > 0 ? .5 : 1), 15, 6, o.ch || '#ff7d7d') + eyes + (o.nb ? '' : ln(`M${L-5} -9 q5 -3.5 10 -1 M${R-5} -10 q5 -2.5 10 1`, 2.8, scMix(w.h, w.s, .25))) + `<g transform="translate(${n1(d*1.12)} 0)">` + ln('M-2.6 10.5 Q0 13 2.6 10.5', 2.6, w.k) + (MOUTH[o.m || 'smile'] || (() => ''))(ink) + '</g>' + hr[1] + (o.over || '')); };

/* small things around a figure */
const note = (x, y, c, s = 1, r = 0) => at(x, y, r, s, ln('M0 0 V-24 L15 -28 V-4', 4, c) + ln('M0 -21 L15 -25', 6, c) + `<ellipse cx="-4" cy="1" rx="6.4" ry="5" fill="${c}"/><ellipse cx="11" cy="-3" rx="6.4" ry="5" fill="${c}"/>`);
const palm = (x, y, r, c, t) => at(x, y, r, 1.12, sh('M-7 5 Q-9 -8 -6.5 -20 Q-5 -27 0 -27 Q6 -27 7 -20 Q9 -6 7 5 Q0 11 -7 5Z', c) + (t ? ln('M5 -2 L13 -11', 6.4, c) : ''));
const goggles = d => ln(`M-36 0 L${-26+d} 2 M36 0 L${26+d} 2`, 4.5, '#ff6f61') + `<g fill="#bfe7ff" fill-opacity=".35" stroke="#ff6f61" stroke-width="4"><circle cx="${-15.5+d}" cy="3" r="12.5"/><circle cx="${15.5+d}" cy="3" r="12.5"/></g>`;

Object.assign(WORD_ART, {
  clap: () => { const w = WHO.maya; return leg(w, [109,132], [107,150], [104,169], { toe:-1 }) + leg(w, [127,132], [129,150], [132,169]) + neck(w, 118, 89) + body(w, 118, 88, 0) + head(w, 116, 58, { d:-7, m:'open', e:'happy' }) +
    ln(bend([102,98], [84,120], [60,106]), 11.5, w.k) + palm(56, 100, -42, w.k) + sleeve([102,98], [84,120], .7, 7.6, 9.6, w.t[0]) + ln(bend([133,97], [112,130], [66,114]), 11.5, w.s) + palm(64, 108, -8, w.s, 1) + sleeve([133,97], [112,130], .6, 7.6, 9.6, w.t[1]) +
    ln('M46 54 L42 40 M22 66 L12 58 M20 92 H9', 5.5, '#ff9635'); },
  jump: () => { const w = WHO.maya; return `<ellipse cx="100" cy="183" rx="34" ry="5" fill="#3f4468" opacity=".22"/>` +
    leg(w, [92,126], [72,136], [58,153], { r:42, toe:-1, back:1 }) + leg(w, [109,126], [130,132], [143,150], { r:-40 }) + arm(w, [83,86], [62,80], [48,56], { up:-1 }) + arm(w, [117,86], [138,80], [152,56]) +
    neck(w, 100, 81) + body(w, 100, 80, 0) + head(w, 100, 57, { m:'open' }) + ln('M88 162 V172 M100 158 V173 M112 162 V172', 4.5, '#9db4e6'); },
  sit: () => { const w = WHO.maya; return ln('M146 84 L152 182 M96 150 V182', 8, '#8a6bdc') + ln('M144 74 L148 146', 12, '#a98bf0') + leg(w, [122,138], [92,138], [90,169], { toe:-1, back:1 }) + `<rect x="88" y="146" width="66" height="10" rx="5" fill="#a98bf0"/>` +
    neck(w, 118, 91) + body(w, 118, 90, 0) + leg(w, [118,140], [80,140], [76,169], { toe:-1 }) + head(w, 112, 60, { d:-8 }) + arm(w, [116,98], [112,124], [88,130], { up:1 }); },
  sleep: () => { const w = WHO.maya; return sh('M142 34 A24 24 0 1 0 166 66 A20 20 0 0 1 142 34Z', '#ffd23f') + `<circle cx="112" cy="40" r="3.4" fill="#ffc93c"/><circle cx="176" cy="38" r="4" fill="#ffc93c"/><rect x="14" y="84" width="14" height="98" rx="7" fill="#8a6bdc"/><rect x="172" y="120" width="14" height="62" rx="7" fill="#8a6bdc"/><rect x="20" y="146" width="160" height="22" rx="4" fill="#a98bf0"/><rect x="26" y="134" width="150" height="18" rx="7" fill="#fffdf8"/>` +
    sh('M28 134 Q20 98 44 94 H88 Q108 98 102 134 Q64 142 28 134Z', '#fffdf8') + sh('M28 134 Q26 122 29 112 Q60 130 104 120 Q104 128 102 134 Q64 142 28 134Z', '#dfe3f7') + head(w, 70, 98, { r:-24, e:'closed', m:'zz' }) +
    sh('M88 152 Q86 116 114 112 Q162 106 176 134 V160 H88Z', '#6cc6fc') + sh('M130 160 Q134 128 158 114 Q170 120 176 134 V160Z', '#4fa8f0') + sh('M88 152 Q86 116 114 112 L122 111 Q104 124 104 160 H88Z', '#d8f2ff') + `<ellipse cx="100" cy="124" rx="8.4" ry="7.4" fill="${w.s}"/>`; },
  eat: () => { const w = WHO.maya; return ln('M34 164 V182 M166 164 V182', 10, '#c98a52') + neck(w, 100, 98) + body(w, 100, 97, 0, { np:1 }) + head(w, 100, 66, { m:'open', e:'happy' }) + arm(w, [82,105], [54,126], [58,142], { up:-1 }) + `<rect x="16" y="152" width="168" height="14" rx="7" fill="#dfa266"/>` +
    sh('M62 128 H124 Q122 154 104 154 H82 Q64 154 62 128Z', '#ff6f61') + sh('M104 128 H124 Q122 154 104 154 H98 Q106 144 104 128Z', '#d94a58') + `<ellipse cx="93" cy="128" rx="31" ry="7" fill="#fff3e2"/><ellipse cx="93" cy="129" rx="26" ry="5" fill="#ffc93c"/><ellipse cx="61" cy="141" rx="7" ry="5" fill="${w.s}"/>` +
    ln('M146 104 L116 91', 4.5, '#8b90c9') + `<ellipse cx="111" cy="89" rx="9" ry="6" fill="#cfd3ff" transform="rotate(20 111 89)"/><ellipse cx="110" cy="86" rx="7.4" ry="5" fill="#ffc93c"/>` + arm(w, [118,105], [150,132], [144,108], { up:-1 }); },
  swim: () => { const w = WHO.maya, g = scId('d'); return `<defs><clipPath id="${g}"><ellipse cx="100" cy="146" rx="84" ry="31"/></clipPath></defs><ellipse cx="100" cy="149" rx="93" ry="35" fill="#dfe3f7"/><ellipse cx="100" cy="145" rx="93" ry="35" fill="#fffdf8"/><ellipse cx="100" cy="146" rx="84" ry="31" fill="#8fd6ff"/>` +
    leg(w, [146,126], [162,118], [172,104], { r:-90, toe:-1, back:1 }) + arm(w, [116,112], [140,74], [104,46], { up:1, long:1, back:1 }) + body(w, 104, 116, -76) + head(w, 84, 96, { d:-9, m:'open', st:'cap', over:goggles(-9) }) +
    `<g clip-path="url(#${g})">` + sh('M10 134 q11 -7 22 0 t22 0 t22 0 t22 0 t22 0 t22 0 t22 0 t22 0 V190 H10Z', '#3fa9f0') + ln('M52 154 q9 -5 18 0 t18 0 M112 164 q9 -5 18 0 t18 0', 3.6, '#a9e0fb') + '</g>' +
    ln('M22 118 Q18 108 22 100 M168 126 Q170 116 178 112 M156 122 Q156 112 162 106', 5, '#6cc6fc'); },
  dance: () => { const w = WHO.maya; return note(28, 74, '#ff8fcf', 1, -10) + note(158, 132, '#5fc764', .9, 10) + leg(w, [107,134], [140,140], [146,160], { r:-20, back:0 }) + leg(w, [93,134], [90,152], [92,169], { toe:-1 }) + arm(w, [117,96], [138,84], [146,56]) + neck(w, 100, 90) + body(w, 100, 89, -5) + head(w, 98, 60, { r:-8, m:'open', e:'happy' }) + arm(w, [82,97], [58,110], [42,92], { up:1 }); },
  run: () => { const w = WHO.maya; return ln('M150 72 H178 M160 92 H184 M156 158 H180', 5, '#9db4e6') + leg(w, [104,132], [130,138], [144,120], { r:-70, toe:-1, back:1 }) + arm(w, [112,94], [132,106], [146,90], { back:1 }) + leg(w, [92,132], [68,138], [66,167], { r:16, toe:-1 }) +
    neck(w, 100, 89) + body(w, 101, 88, 10) + head(w, 90, 59, { d:-9, m:'open' }) + arm(w, [90,97], [72,116], [50,102], { up:1 }); },
});
/* the place behind each one (scenes.js PIC_BACK; with none here: the table) */
Object.assign(PIC_BACK, {
  gym: g => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcf3f6"/><stop offset="1" stop-color="#fdf6e4"/></linearGradient></defs><rect width="200" height="220" fill="url(#${g})"/><circle cx="100" cy="100" r="84" fill="#fff" opacity=".55"/>
    <path d="M0 166 H200 V220 H0Z" fill="#c9d3f5"/><rect y="163" width="200" height="6" fill="#fff" opacity=".85"/><path d="M0 194 H200" stroke="#b7c3ec" stroke-width="3"/>`
});
Object.assign(PIC_ON, { clap:'gym', jump:'gym', sit:'gym', sleep:'gym', eat:'gym', swim:'gym', dance:'gym', run:'gym' });
}
