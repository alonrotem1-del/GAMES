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

/* the body: a big face so pale that only the part we ask about is seen (PS its skin, PK its lines) */
const SK = '#f8c49a', PS = '#fbdcc6', PK = '#e6b699', PH = '#edcdb6';
const pale = () => `<circle cx="24" cy="112" r="14" fill="${PS}"/><circle cx="176" cy="112" r="14" fill="${PS}"/><circle cx="24" cy="113" r="6.5" fill="${PK}" opacity=".6"/><circle cx="176" cy="113" r="6.5" fill="${PK}" opacity=".6"/>` + sh('M26 96 Q26 26 100 26 Q174 26 174 96 Q176 138 150 162 Q128 182 100 182 Q72 182 50 162 Q24 138 26 96Z', PS) +
  sh('M22 104 Q12 18 100 18 Q188 18 178 104 Q172 62 146 50 Q128 60 104 44 Q78 66 48 56 Q30 72 22 104Z', PH);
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
  eyes: () => pale() + ln('M94 150 Q100 154 106 150 M84 166 Q100 174 116 166', 4, PK) + ln('M42 68 Q56 55 80 64 M158 68 Q144 55 120 64', 7, '#7a3f26') + [64, 136].map(x => { const f = x < 100 ? -1 : 1, c = x - f*3; return `<ellipse cx="${x}" cy="110" rx="28" ry="30" fill="#fffdf8"/><circle cx="${c}" cy="112" r="21" fill="#3f9be8" stroke="#2f7fd0" stroke-width="4"/><circle cx="${c}" cy="112" r="12.5" fill="#2a2350"/><circle cx="${c+7}" cy="103" r="6.8" fill="#fff"/><circle cx="${c-7}" cy="122" r="3.2" fill="#fff" opacity=".8"/>` +
    ln(`M${x-28} 108 Q${x-25} 80 ${x} 80 Q${x+25} 80 ${x+28} 108`, 6.5, '#2a2350') + ln(`M${x+f*24} 93 l${f*9} -8 M${x+f*28} 104 l${f*10} -3`, 5, '#2a2350'); }).join(''),
  nose: () => pale() + ln('M44 92 Q57 103 70 92 M130 92 Q143 103 156 92 M82 162 Q100 173 118 162', 5, PK) + sh('M87 80 Q88 68 100 68 Q112 68 113 80 Q114 90 122 96 Q142 100 142 121 Q140 137 124 136 Q114 147 100 147 Q86 147 76 136 Q60 137 58 121 Q58 100 78 96 Q86 90 87 80Z', '#f5ab80') +
    sh('M104 68 Q112 69 113 80 Q114 90 122 96 Q142 100 142 121 Q140 137 124 136 Q114 147 100 147 Q122 134 118 114 Q106 98 104 68Z', '#e2905f') + sh('M76 130 Q82 121 90 130 Q89 138 83 138 Q77 137 76 130Z M124 130 Q118 121 110 130 Q111 138 117 138 Q123 137 124 130Z', '#9a4a3a') + '<ellipse cx="90" cy="107" rx="11" ry="8" fill="#fff" opacity=".6" transform="rotate(-20 90 107)"/>',
  mouth: () => pale() + ln('M44 84 Q57 95 70 84 M130 84 Q143 95 156 84 M94 98 Q100 103 106 98', 5, PK) + sh('M42 114 Q72 108 88 110 Q100 114 112 110 Q128 108 158 114 Q154 170 100 171 Q46 170 42 114Z', '#f2566a') + sh('M50 119 Q100 126 150 119 Q144 163 100 164 Q56 163 50 119Z', '#7d1f3f') +
    sh('M64 151 Q82 136 100 144 Q118 136 136 151 Q124 164 100 164 Q76 164 64 151Z', '#ff8fa3') + ln('M100 146 V156', 3.5, '#e0607c') + sh('M52 119.5 Q100 126 148 119.5 Q147 130 141 138 Q100 144 59 138 Q53 130 52 119.500Z', '#fffdf8') + ln('M84 124.5 V140 M100 125 V141 M116 124.5 V140', 2.4, '#d5d9ee'),
  ear: () => sh('M84 150 V184 H146 V140Z', '#f3cdb3') + sh('M48 50 Q34 70 35 92 Q22 106 24 113 Q27 118 36 117 Q34 142 46 156 Q64 170 92 162 Q140 150 158 118 L150 50Z', PS) + sh('M52 88 Q30 70 40 48 Q30 34 46 28 Q56 8 84 14 Q112 4 134 20 Q160 22 168 48 Q186 66 180 92 Q184 124 160 146 Q150 154 142 148 L104 100 Q84 100 80 74 Q68 88 52 88Z', PH) +
    ln('M50 108 Q58 116 66 108 M46 140 Q58 148 68 138', 5, PK) + sh('M94 100 Q92 60 128 60 Q164 62 162 102 Q160 122 148 133 Q142 143 136 153 Q126 166 111 158 Q100 150 102 135 Q94 118 94 100Z', '#f5ab80') + sh('M106 102 Q106 75 128 75 Q150 77 148 103 Q146 117 137 124 Q129 133 125 143 Q119 150 114 143 Q112 135 119 127 Q106 118 106 102Z', '#dd8a58') +
    ln('M119 99 Q122 86 133 92 Q139 103 127 113', 6.5, '#f5ab80') + ln('M104 82 Q111 69 126 68', 5, '#ffdcc2'),
  hair: () => sh('M20 152 Q6 60 56 28 Q100 2 146 28 Q194 60 180 152 Q178 164 184 172 Q174 186 158 180 Q146 188 134 178 H66 Q54 188 42 180 Q26 186 16 172 Q22 164 20 152Z', '#a8542c') + sh('M146 28 Q194 60 180 152 Q178 164 184 172 Q174 186 158 180 Q150 186 140 181 Q172 120 146 28Z', '#873c1f') + sh('M82 144 H118 V170 Q100 184 82 170Z', PK) + sh('M50 98 Q50 52 100 52 Q150 52 150 98 Q151 128 133 142 Q118 154 100 154 Q82 154 67 142 Q49 128 50 98Z', PS) +
    ln('M68 106 Q77 114 86 106 M114 106 Q123 114 132 106 M97 119 Q100 121 103 119 M88 131 Q100 140 112 131', 4, PK) + sh('M42 124 Q30 52 88 38 Q130 30 150 58 Q166 84 158 124 Q150 94 128 82 Q110 74 104 58 Q92 86 64 94 Q50 100 42 124Z', '#c0683a') +
    ln('M56 78 Q62 56 86 50', 7, '#ea9f62') + ln('M31 100 Q28 128 34 146 Q37 158 32 168 M47 132 Q46 146 50 156 Q52 164 49 172 M153 132 Q155 146 151 156 Q149 166 153 172', 5, '#d98548') + ln('M167 100 Q171 128 166 146 Q163 158 168 168', 5, '#a8542c'),
  hand: () => sh('M70 152 H132 V184 H70Z', '#4fa8f0') + sh('M112 152 H132 V184 H112Z', '#2f7fd0') + ln('M80 96 L64 48 M98 88 L95 32 M117 90 L126 40 M133 104 L151 66', 19.5, '#d79a6c') + ln('M76 128 L42 100', 20.5, '#d79a6c') + sh('M71 94 Q100 78 142 100 Q147 130 132 152 H76 Q62 124 71 94Z', '#d79a6c') +
    sh('M142 104 Q146 132 132 152 H110 Q136 136 142 104Z', '#bd7d52') + `<rect x="64" y="146" width="74" height="16" rx="8" fill="#8fc9f8"/>` + ln('M82 110 Q102 101 128 114 M84 136 Q89 114 108 126', 3.6, '#a86a45'),
  foot: () => sh('M112 20 H168 V60 H112Z', '#4fa8f0') + sh('M150 20 H168 V60 H150Z', '#2f7fd0') + `<rect x="106" y="50" width="68" height="17" rx="8.5" fill="#8fc9f8"/>` + sh('M114 66 H166 Q164 96 174 126 Q184 160 164 176 Q152 184 128 181 Q104 176 88 180 Q48 186 30 176 Q18 166 28 152 Q46 140 74 132 Q108 118 114 66Z', SK) +
    sh('M152 66 H166 Q164 96 174 126 Q184 160 164 176 Q152 184 128 181 Q104 176 88 180 Q58 184.5 40 180 Q96 172 122 164 Q164 150 152 66Z', '#eba877') + [[24, 163, 13], [38, 150, 9.5], [52, 143, 8.5], [66, 137.5, 7.5], [79, 132, 6.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${SK}"/><ellipse cx="${x-r*.35}" cy="${n1(y-r*.4)}" rx="${n1(r*.5)}" ry="${n1(r*.38)}" fill="#fff0e4"/>`).join('') + ln('M134 118 Q142 112 150 118', 4, '#dd9464') + ln('M38 164 Q40 158 46 156 M56 154 Q60 150 65 150', 3.2, '#dd9464'),
  leg: () => sh('M60 16 H132 Q138 40 136 64 H56 Q54 40 60 16Z', '#4fa8f0') + sh('M112 16 H132 Q138 40 136 64 H108 Q116 40 112 16Z', '#2f7fd0') + sh('M64 64 H128 Q126 84 121 98 Q132 118 123 142 Q117 154 117 162 H86 Q85 132 76 112 Q64 90 64 64Z', '#a9714b') + sh('M108 64 H128 Q126 84 121 98 Q132 118 123 142 Q117 154 117 162 H105 Q115 128 107 104 Q111 84 108 64Z', '#8d5a3b') +
    ln('M82 106 Q92 114 104 108', 4, '#7a4a30') + at(93, 92, -14, 1, '<rect x="-17" y="-7" width="34" height="14" rx="7" fill="#ff8f7a"/><rect x="-6" y="-7" width="12" height="14" fill="#ffd5c9"/>') + `<rect x="83" y="146" width="37" height="16" rx="5" fill="#fffdf8"/>` + sh('M84 158 H119 Q124 168 121 180 H42 Q38 164 60 162 Q74 160 84 158Z', '#ffb0a5') + ln('M66 164 l6 6 M77 161 l6 6', 3.4, '#fffdf8') + `<rect x="38" y="174" width="86" height="10" rx="5" fill="#fffdf8"/>`,
});
/* the place behind each one (scenes.js PIC_BACK; with none here: the table) */
Object.assign(PIC_BACK, {
  gym: g => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcf3f6"/><stop offset="1" stop-color="#fdf6e4"/></linearGradient></defs><rect width="200" height="220" fill="url(#${g})"/><circle cx="100" cy="100" r="84" fill="#fff" opacity=".55"/>
    <path d="M0 166 H200 V220 H0Z" fill="#c9d3f5"/><rect y="163" width="200" height="6" fill="#fff" opacity=".85"/><path d="M0 194 H200" stroke="#b7c3ec" stroke-width="3"/>`
});
Object.assign(PIC_ON, { eyes:'plain', nose:'plain', mouth:'plain', ear:'plain', hand:'plain', foot:'plain', leg:'plain', hair:'plain' });
Object.assign(PIC_ON, { clap:'gym', jump:'gym', sit:'gym', sleep:'gym', eat:'gym', swim:'gym', dance:'gym', run:'gym' });
}
