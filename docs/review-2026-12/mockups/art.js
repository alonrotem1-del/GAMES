/* PROTOTYPE art, all original, drawn for these mockups. Defines window.ART in the page. */
window.ART = (() => {
  const rnd = n => { const x = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
  /* smooth line through points (Catmull-Rom), closed down to y=b */
  const ridge = (p, b) => { let d = `M${p[0][0]} ${p[0][1]}`; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], c = p[i], e = p[i + 1], f = p[i + 2] || e; d += ` C${(c[0] + (e[0] - a[0]) / 6).toFixed(1)} ${(c[1] + (e[1] - a[1]) / 6).toFixed(1)} ${(e[0] - (f[0] - c[0]) / 6).toFixed(1)} ${(e[1] - (f[1] - c[1]) / 6).toFixed(1)} ${e[0]} ${e[1]}`; } return d + ` L${p[p.length - 1][0]} ${b} L${p[0][0]} ${b}Z`; };
  const line = p => ridge(p, 0).split(' L')[0];
  let uid = 0; const id = p => p + (++uid);

  /* ---------- Robi: the same character, with feelings. mood: happy | listen | think ---------- */
  function robi(o = {}) {
    const c = o.c || '#53a9ff', dk = o.dk || '#2f7fdc', lt = o.lt || '#8fcbff', m = o.mood || 'happy', g = id('rg'), g2 = id('rb');
    const eye = (x, dx, dy) => `<ellipse cx="${x}" cy="54" rx="8.4" ry="${m === 'think' ? 7.6 : 9}" fill="#7ff5ff"/><ellipse cx="${x + dx}" cy="${54 + dy}" rx="4.1" ry="4.8" fill="#1c7fa6" opacity=".55"/><circle cx="${x + dx + 1.8}" cy="${51 + dy}" r="2.7" fill="#fff"/>`;
    const look = m === 'listen' ? [-2.4, 2] : m === 'think' ? [-2, -2.4] : [0.6, 0];
    const armUp = (x, side, a, len) => `<g transform="rotate(${a} ${x} 101)"><rect x="${x - 8}" y="95" width="16" height="${len}" rx="8" fill="${c}"/><circle cx="${x}" cy="${95 + len - 6}" r="9.5" fill="${lt}"/></g>`;
    const armDn = x => `<rect x="${x - 8}" y="95" width="16" height="34" rx="8" fill="${c}"/><circle cx="${x}" cy="126" r="8.8" fill="${lt}"/>`;
    const L = m === 'happy' && o.wave ? armUp(20, -1, 148, 38) : armDn(20);
    const Rr = m === 'listen' ? '' : m === 'think' ? '' : armDn(100);
    const Rf = m === 'listen' ? armUp(100, 1, -157, 44) : '';
    const mouth = m === 'listen' ? `<path d="M50 67 Q60 75 70 67" stroke="#7ff5ff" stroke-width="4" fill="none" stroke-linecap="round"/>` : m === 'happy' ? `<path d="M48 66 Q60 80 72 66 Q60 69.5 48 66Z" fill="#7ff5ff" stroke="#7ff5ff" stroke-width="3" stroke-linejoin="round"/>` : `<path d="M52 69 Q60 73 68 68" stroke="#7ff5ff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    const thinkArm = m === 'think' ? `<path d="M99 103 L109 119 L84 92" stroke="${c}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="81" cy="89" r="9" fill="${lt}"/>` : '';
    return `<svg class="rb" viewBox="-6 -6 136 158" aria-hidden="true" style="overflow:visible"><defs>
      <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt}"/><stop offset=".28" stop-color="${c}"/><stop offset="1" stop-color="${dk}"/></linearGradient>
      <linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3079"/><stop offset="1" stop-color="#1b1d52"/></linearGradient></defs>
      ${o.shadow === false ? '' : `<ellipse cx="60" cy="148" rx="46" ry="7" fill="#0b2f33" opacity=".32"/>`}
      ${L}${Rr}
      <rect x="39" y="132" width="16" height="15" rx="6" fill="#8b90c9"/><rect x="65" y="132" width="16" height="15" rx="6" fill="#8b90c9"/>
      <rect x="32" y="88" width="56" height="48" rx="18" fill="url(#${g})"/>
      <rect x="40" y="99" width="40" height="23" rx="9" fill="url(#${g2})"/><circle cx="52" cy="110.500" r="4.200" fill="#38d88f"/><circle cx="68" cy="110.500" r="4.200" fill="#ff6f61"/>
      <g transform="rotate(${m === 'listen' ? 5 : m === 'think' ? -4 : 0} 60 86)">
        <line x1="60" y1="10" x2="60" y2="26" stroke="#cfd3ff" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="8" r="13" fill="#ffc93c" opacity=".22"/><circle cx="60" cy="8" r="7.500" fill="#ffc93c"/><circle cx="57.500" cy="5.500" r="2.200" fill="#fff" opacity=".85"/>
        <rect x="7" y="45" width="13" height="23" rx="6" fill="#8b90c9"/><rect x="100" y="45" width="13" height="23" rx="6" fill="#8b90c9"/>
        <rect x="15" y="23" width="90" height="67" rx="25" fill="url(#${g})"/><path d="M30 31 Q42 26.500 60 26.500" stroke="#fff" stroke-width="4.500" stroke-linecap="round" fill="none" opacity=".45"/>
        <rect x="25" y="34" width="70" height="46" rx="18" fill="url(#${g2})"/>
        ${eye(45, ...look)}${eye(75, ...look)}${mouth}
        <circle cx="33.500" cy="67" r="4.600" fill="#ff8fcf" opacity=".75"/><circle cx="86.500" cy="67" r="4.600" fill="#ff8fcf" opacity=".75"/>
      </g>${Rf}${thinkArm}</svg>`;
  }

  /* ---------- animals, one flat style (viewBox 200x200, standing on y=182) ---------- */
  const eyes = (x1, x2, y, r) => [x1, x2].map(x => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.18}" fill="#2a2350"/><circle cx="${x + r * .34}" cy="${y - r * .42}" r="${r * .36}" fill="#fff"/><circle cx="${x - r * .3}" cy="${y + r * .45}" r="${r * .17}" fill="#fff" opacity=".7"/>`).join('');
  const animals = {
    cat: () => { const g = id('c'); return `<defs><clipPath id="${g}"><path d="M52 84 Q52 40 100 40 Q148 40 148 84 Q148 122 100 122 Q52 122 52 84Z"/></clipPath></defs>
      <path d="M138 168 Q186 172 174 124" fill="none" stroke="#f08a2c" stroke-width="15" stroke-linecap="round"/><path d="M176.300 134 Q175.500 129 174 124" fill="none" stroke="#fff3e2" stroke-width="15" stroke-linecap="round"/>
      <path d="M62 182 Q54 112 100 108 Q146 112 138 182Z" fill="#ffa53d"/><path d="M62 182 Q59 158 64 140 Q74 158 73 182Z M138 182 Q141 158 136 140 Q126 158 127 182Z" fill="#f08a2c"/>
      <path d="M80 122 Q100 108 120 122 Q124 158 100 164 Q76 158 80 122Z" fill="#fff3e2"/>
      <path d="M78 184 Q74 164 87 162 Q100 164 97 184Z M122 184 Q126 164 113 162 Q100 164 103 184Z" fill="#fff3e2"/><path d="M84 184 v-6 M91 184 v-6 M109 184 v-6 M116 184 v-6" stroke="#e3c8a6" stroke-width="2.500" stroke-linecap="round"/>
      <path d="M57 72 L62 27 Q64 20 70 25 L94 46Z M143 72 L138 27 Q136 20 130 25 L106 46Z" fill="#ffa53d" stroke="#ffa53d" stroke-width="5" stroke-linejoin="round"/><path d="M66 56 L69 37 L82 49Z M134 56 L131 37 L118 49Z" fill="#ff9fb8" stroke="#ff9fb8" stroke-width="4" stroke-linejoin="round"/>
      <path d="M52 84 Q52 40 100 40 Q148 40 148 84 Q148 122 100 122 Q52 122 52 84Z" fill="#ffa53d"/>
      <g clip-path="url(#${g})"><path d="M100 36 V60 M86 38 L89 56 M114 38 L111 56" stroke="#e67a1c" stroke-width="7" stroke-linecap="round"/><path d="M48 88 L62 91 M50 102 L63 101 M152 88 L138 91 M150 102 L137 101" stroke="#e67a1c" stroke-width="6" stroke-linecap="round"/><ellipse cx="86" cy="106" rx="20" ry="17" fill="#fff3e2"/><ellipse cx="114" cy="106" rx="20" ry="17" fill="#fff3e2"/></g>
      ${eyes(79, 121, 82, 8.5)}<path d="M94 95 Q100 92 106 95 Q104 102 100 102 Q96 102 94 95Z" fill="#ff6f8f"/><path d="M100 102 Q99 110 90 109 M100 102 Q101 110 110 109" stroke="#2a2350" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M66 100 L42 96 M66 107 L43 109 M134 100 L158 96 M134 107 L157 109" stroke="#b98a5a" stroke-width="2.400" stroke-linecap="round"/><circle cx="68" cy="99" r="6" fill="#ff8f8f" opacity=".45"/><circle cx="132" cy="99" r="6" fill="#ff8f8f" opacity=".45"/>`; },
    dog: () => `<path d="M140 160 Q168 150 168 122" fill="none" stroke="#c98a52" stroke-width="15" stroke-linecap="round"/><path d="M168 124 V121" stroke="#fff3e2" stroke-width="15" stroke-linecap="round"/>
      <path d="M58 182 Q52 116 100 108 Q148 116 142 182Z" fill="#dfa266"/><path d="M58 182 Q56 158 62 142 Q72 160 71 182Z M142 182 Q144 158 138 142 Q128 160 129 182Z" fill="#c98a52"/>
      <path d="M78 122 Q100 110 122 122 Q126 160 100 166 Q74 160 78 122Z" fill="#fff3e2"/><path d="M76 184 Q72 164 86 162 Q100 164 97 184Z M124 184 Q128 164 114 162 Q100 164 103 184Z" fill="#fff3e2"/><path d="M83 184 v-6 M90 184 v-6 M110 184 v-6 M117 184 v-6" stroke="#dcc3a3" stroke-width="2.500" stroke-linecap="round"/>
      <path d="M68 120 Q100 138 132 120" stroke="#ff6f61" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="100" cy="136" r="8.500" fill="#ffc93c"/><circle cx="100" cy="136" r="3.200" fill="#d99a0b"/>
      <path d="M54 78 Q54 34 100 34 Q146 34 146 78 Q146 122 100 122 Q54 122 54 78Z" fill="#dfa266"/>
      <path d="M100 34 Q92 60 100 78 Q108 60 100 34Z" fill="#fff3e2"/><path d="M104 74 Q102 46 128 46 Q146 58 143 88 Q132 98 116 94 Q106 88 104 74Z" fill="#8a5a35" opacity=".92"/>
      <ellipse cx="100" cy="99" rx="29" ry="21" fill="#fff3e2"/>
      <path d="M66 38 Q34 40 34 78 Q34 106 48 106 Q60 104 61 80 Q61 56 74 44Z M134 38 Q166 40 166 78 Q166 106 152 106 Q140 104 139 80 Q139 56 126 44Z" fill="#8a5a35"/><path d="M46 60 Q42 74 45 92 M154 60 Q158 74 155 92" stroke="#6f4526" stroke-width="4" stroke-linecap="round" fill="none" opacity=".6"/>
      ${eyes(80, 120, 76, 8.2)}<path d="M89 107 Q100 113 111 107 Q112 127 100 127 Q88 127 89 107Z" fill="#ff7d93"/><path d="M100 110 V120" stroke="#e55f79" stroke-width="2.500" stroke-linecap="round"/>
      <path d="M100 98 Q100 109 86 108 M100 98 Q100 109 114 108" stroke="#2a2350" stroke-width="3.200" stroke-linecap="round" fill="none"/><path d="M89 88 Q100 82 111 88 Q110 99 100 99.500 Q90 99 89 88Z" fill="#2a2350"/><ellipse cx="96" cy="89" rx="4" ry="2" fill="#fff" opacity=".55"/>
      <circle cx="72" cy="94" r="6" fill="#ff8f8f" opacity=".4"/><circle cx="128" cy="96" r="6" fill="#ff8f8f" opacity=".5"/>`,
    fish: () => { const g = id('f'); return `<defs><clipPath id="${g}"><path d="M24 104 Q46 56 94 56 Q134 58 150 104 Q134 150 94 152 Q46 152 24 104Z"/></clipPath></defs>
      <path d="M140 104 Q160 66 184 66 Q190 68 184 82 Q176 104 184 126 Q190 140 184 142 Q160 142 140 104Z" fill="#ffb52e"/><path d="M150 104 L176 86 M150 104 L176 122 M150 104 H174" stroke="#e8921a" stroke-width="4" stroke-linecap="round"/>
      <path d="M72 62 Q88 28 122 40 Q128 44 122 64Z M84 146 Q96 172 118 168 Q124 164 118 144Z" fill="#ffb52e"/><path d="M92 54 Q98 44 108 42 M106 56 Q110 49 116 47" stroke="#e8921a" stroke-width="3.600" stroke-linecap="round" fill="none"/>
      <path d="M24 104 Q46 56 94 56 Q134 58 150 104 Q134 150 94 152 Q46 152 24 104Z" fill="#3fa9f0"/>
      <g clip-path="url(#${g})"><path d="M78 46 Q95 104 78 160 L10 160 V46Z" fill="#6cc6fc"/><path d="M16 120 Q80 148 156 114 V162 H16Z" fill="#d3eeff"/>
      ${[[98, 84], [98, 104], [116, 94], [116, 114], [132, 104], [98, 124]].map(([x, y]) => `<path d="M${x + 6} ${y - 8} Q${x - 6} ${y} ${x + 6} ${y + 8}" stroke="#2a86cc" stroke-width="3.600" stroke-linecap="round" fill="none"/>`).join('')}</g>
      <path d="M84 104 Q104 98 112 112 Q104 126 86 118Z" fill="#ffb52e"/><path d="M92 108 L104 111 M92 113 L102 116" stroke="#e8921a" stroke-width="3" stroke-linecap="round"/>
      <circle cx="54" cy="92" r="12.500" fill="#fff"/><ellipse cx="52" cy="93" rx="7.200" ry="8.200" fill="#2a2350"/><circle cx="54.500" cy="89.500" r="2.800" fill="#fff"/>
      <path d="M30 112 Q38 122 50 117" stroke="#2a2350" stroke-width="3.600" stroke-linecap="round" fill="none"/><circle cx="60" cy="112" r="6" fill="#ff8fb0" opacity=".55"/>
      <g fill="none" stroke="#5bbdf0" stroke-width="3.500"><circle cx="24" cy="70" r="7"/><circle cx="36" cy="50" r="4.500"/><circle cx="20" cy="46" r="3"/></g>`; },
  };
  const art = k => `<svg viewBox="0 0 200 200" aria-hidden="true">${animals[k]()}</svg>`;
  /* a card's picture: a calm little backdrop, the same light on every card, so nothing on it gives the answer away */
  function picCard(k) {
    const g = id('p'), w = k === 'fish';
    return `<span class="pc"><svg viewBox="0 0 200 220" preserveAspectRatio="xMidYMid slice" class="pbg" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w ? '#d9f3ff' : '#e3f5ff'}"/><stop offset="1" stop-color="${w ? '#a9e0fb' : '#fdf6e4'}"/></linearGradient></defs>
      <rect width="200" height="220" fill="url(#${g})"/>${w
        ? `<path d="M0 30 q12 -9 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 V0 H0Z" fill="#fff" opacity=".75"/><path d="M0 196 Q50 180 100 194 T200 190 V220 H0Z" fill="#ffe3ad"/><path d="M168 194 q-9 -16 0 -30 q9 -14 0 -28 M182 196 q8 -14 0 -26 q-7 -12 1 -22" stroke="#4fc39a" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="30" cy="203" r="5" fill="#f3c987"/><circle cx="52" cy="207" r="3" fill="#f3c987"/>`
        : `<g fill="#fff"><circle cx="34" cy="38" r="11"/><circle cx="49" cy="33" r="14"/><circle cx="65" cy="39" r="10"/><rect x="26" y="37" width="48" height="12" rx="6"/></g><path d="M0 172 Q50 148 110 164 T200 156 V220 H0Z" fill="#c4e8a4"/><path d="M0 192 Q60 178 120 190 T200 186 V220 H0Z" fill="#a4d982"/>`}</svg>
      <svg viewBox="8 14 184 178" class="pfg" aria-hidden="true">${w ? '' : '<ellipse cx="100" cy="183" rx="58" ry="8" fill="#3d7d3a" opacity=".28"/>'}${animals[k]()}</svg></span>`;
  }

  /* ---------- scenery pieces ---------- */
  const cloud = (x, y, s, op, c) => `<g class="cl" transform="translate(${x} ${y}) scale(${s})" fill="${c || '#fff'}" opacity="${op}"><circle cx="0" cy="0" r="15"/><circle cx="20" cy="-9" r="20"/><circle cx="44" cy="-3" r="16"/><rect x="-15" y="-2" width="75" height="17" rx="8.500"/></g>`;
  const flower = (x, y, s, c, stem) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q${stem || 3} 16 0 34" stroke="#17644f" stroke-width="3.600" fill="none" stroke-linecap="round"/><path d="M1 24 q11 -12 16 -3 q-6 7 -16 3Z M0 30 q-11 -10 -15 -1 q6 6 15 1Z" fill="#2f9a68"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-8.500" rx="5.800" ry="8" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#ffd257"/></g>`;
  const tuft = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-9 0 Q-9 -9 -13 -13 M-3 0 Q-4 -12 -4 -18 M3 0 Q4 -11 7 -16 M9 0 Q9 -7 13 -10" stroke="${c}" stroke-width="3.400" fill="none" stroke-linecap="round"/>`;
  const tree = (x, y, s, a, b, t) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0 Q-3 -20 -5 -44 H5 Q3 -20 6 0Z" fill="${t || '#5b3f63'}"/><circle cx="-19" cy="-54" r="22" fill="${b}"/><circle cx="20" cy="-56" r="21" fill="${b}"/><circle cx="0" cy="-76" r="27" fill="${a}"/><circle cx="-14" cy="-60" r="19" fill="${a}"/><circle cx="14" cy="-58" r="18" fill="${a}"/><path d="M-14 -88 Q-6 -98 6 -97" stroke="#fff" stroke-width="4" opacity=".25" fill="none" stroke-linecap="round"/></g>`;
  const bush = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 2 Q-54 -24 -28 -27 Q-20 -48 2 -46 Q24 -46 30 -27 Q54 -24 46 2Z" fill="${b}"/><path d="M-30 2 Q-36 -16 -16 -20 Q-8 -36 8 -34 Q24 -32 26 -18 Q42 -14 36 2Z" fill="${a}"/></g>`;
  const fly = (x, y, s, r, a, b) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0 Q-20 -24 -24 -6 Q-24 6 0 2Z M0 0 Q20 -24 24 -6 Q24 6 0 2Z" fill="${a}"/><path d="M0 2 Q-16 6 -13 15 Q-6 19 0 5Z M0 2 Q16 6 13 15 Q6 19 0 5Z" fill="${b}"/><path d="M0 -5 V9" stroke="#2a2350" stroke-width="3.600" stroke-linecap="round"/><path d="M0 -5 Q-3 -12 -7 -13 M0 -5 Q3 -12 7 -13" stroke="#2a2350" stroke-width="1.800" fill="none" stroke-linecap="round"/></g>`;
  const mush = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 0 Q-5 -12 -6 -18 H6 Q5 -12 7 0Z" fill="#fff3e2"/><path d="M-20 -15 Q-18 -37 0 -37 Q18 -37 20 -15 Q0 -9 -20 -15Z" fill="#ff7d6e"/><circle cx="-8" cy="-25" r="4" fill="#fff"/><circle cx="7" cy="-29" r="3.200" fill="#fff"/><circle cx="11" cy="-19" r="2.600" fill="#fff"/></g>`;
  const snail = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0 Q-26 -14 -19 -20 M-19 0 Q-16 -14 -11 -19" stroke="#f2c79a" stroke-width="3.500" fill="none" stroke-linecap="round"/><circle cx="-19" cy="-21" r="3" fill="#2a2350"/><circle cx="-10.500" cy="-20" r="3" fill="#2a2350"/><path d="M-27 0 Q-28 -10 -17 -9 Q-6 -8 6 -6 H24 Q30 -3 26 0Z" fill="#f2c79a"/><circle cx="8" cy="-15" r="14.500" fill="#a98bf0"/><path d="M8 -15 m0 5 a5 5 0 1 1 5 -5 a9.500 9.500 0 1 1 -9.500 -9" stroke="#7a5bd0" stroke-width="3.200" fill="none" stroke-linecap="round"/></g>`;
  const ring = (x, y, s, a, b, r) => { const g = id('rp'); return `<g transform="translate(${x} ${y}) scale(${s}) rotate(-16)"><defs><radialGradient id="${g}" cx=".34" cy=".3" r=".85"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><path d="M-46 0 A46 11 0 0 1 46 0" stroke="${r}" stroke-width="5" fill="none"/><circle r="26" fill="url(#${g})"/><path d="M-46 0 A46 11 0 0 0 46 0" stroke="${r}" stroke-width="5" fill="none"/></g>`; };
  const star4 = (x, y, r, op) => `<path d="M${x} ${y - r} Q${x + r * .16} ${y - r * .16} ${x + r} ${y} Q${x + r * .16} ${y + r * .16} ${x} ${y + r} Q${x - r * .16} ${y + r * .16} ${x - r} ${y} Q${x - r * .16} ${y - r * .16} ${x} ${y - r}Z" fill="#fff" opacity="${op}"/>`;
  const stars = (w, h, n, seed) => [...Array(n)].map((_, i) => i % 6 === 5 ? star4(rnd(i + seed) * w, rnd(i * 3 + seed + 9) * h, 4 + rnd(i) * 3, .75) : `<circle cx="${(rnd(i + seed) * w).toFixed(1)}" cy="${(rnd(i * 3 + seed + 9) * h).toFixed(1)}" r="${(.8 + rnd(i * 7 + seed) * 1.1).toFixed(2)}" fill="#fff" opacity="${(.45 + rnd(i * 5) * .4).toFixed(2)}"/>`).join('');

  /* ---------- the animals world at dusk ---------- */
  function animalsScene(o) {      // o: w, h, hz (horizon y), moon:[x,y,r], pieces: extra svg over the near ground, mid(x), items
    const { w, h, hz } = o, s = id('sk'), a = id('h1'), b = id('h2'), c = id('h3'), m = id('mo');
    const k = w / 393;
    return `<svg class="mk-scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
      <linearGradient id="${s}" x1="0" y1="0" x2="0" y2="${hz + 30}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1b1c69"/><stop offset=".34" stop-color="#393897"/><stop offset=".64" stop-color="#7660c4"/><stop offset=".85" stop-color="#d28fc4"/><stop offset="1" stop-color="#ffc9a3"/></linearGradient>
      <linearGradient id="${a}" x1="0" y1="${hz - 40}" x2="0" y2="${hz + 90}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8f86cf"/><stop offset="1" stop-color="#5f8fb0"/></linearGradient>
      <linearGradient id="${b}" x1="0" y1="${hz - 10}" x2="0" y2="${hz + 170}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7fd39a"/><stop offset=".4" stop-color="#46b183"/><stop offset="1" stop-color="#2f9273"/></linearGradient>
      <linearGradient id="${c}" x1="0" y1="${hz + 60}" x2="0" y2="${h}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3fae7e"/><stop offset=".5" stop-color="#298a6c"/><stop offset="1" stop-color="#1b6a5c"/></linearGradient>
      <radialGradient id="${m}"><stop offset="0" stop-color="#fff4cf" stop-opacity=".95"/><stop offset=".42" stop-color="#ffe9b8" stop-opacity=".42"/><stop offset="1" stop-color="#ffe9b8" stop-opacity="0"/></radialGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#${s})"/>${stars(w, hz * .62, o.stars || 26, 3)}
      <circle cx="${o.moon[0]}" cy="${o.moon[1]}" r="${o.moon[2] * 2.1}" fill="url(#${m})"/><circle cx="${o.moon[0]}" cy="${o.moon[1]}" r="${o.moon[2]}" fill="#fff0c4"/><g fill="#f5dca0" opacity=".7"><circle cx="${o.moon[0] - o.moon[2] * .5}" cy="${o.moon[1] - o.moon[2] * .42}" r="${o.moon[2] * .15}"/><circle cx="${o.moon[0] + o.moon[2] * .5}" cy="${o.moon[1] - o.moon[2] * .55}" r="${o.moon[2] * .11}"/><circle cx="${o.moon[0] - o.moon[2] * .68}" cy="${o.moon[1] + o.moon[2] * .2}" r="${o.moon[2] * .09}"/></g>
      ${o.sky || ''}
      <path d="${ridge(o.far, h)}" fill="url(#${a})"/>${o.farBits || ''}
      <path d="${ridge(o.mid, h)}" fill="url(#${b})"/><path d="${line(o.mid)}" stroke="#c9f2b6" stroke-width="3" fill="none" opacity=".6"/>${o.midBits || ''}
      <path d="${ridge(o.near, h)}" fill="url(#${c})"/><path d="${line(o.near)}" stroke="#8fe0a4" stroke-width="3" fill="none" opacity=".45"/>${o.nearBits || ''}</svg>`;
  }
  
  /* one toy cube, and a little tower of cubes */
  const cube = (x, y, s, c, d, l, t) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-20" y="-40" width="40" height="40" rx="8" fill="${c}"/><path d="M-20 -12 V-8 Q-20 0 -12 0 H12 Q20 0 20 -8 V-12 Q20 -5 12 -5 H-12 Q-20 -5 -20 -12Z" fill="${d}"/><rect x="-14" y="-35" width="20" height="5" rx="2.500" fill="${l}" opacity=".7"/>${t ? `<text x="0" y="-11" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="25" fill="#fff">${t}</text>` : ''}</g>`;
  /* the numbers world at dusk (maths) */
  function mathScene(o) {
    const { w, h, hz } = o, s = id('sk'), a = id('h1'), b = id('h2'), c = id('h3'), m = id('mo');
    return `<svg class="mk-scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
      <linearGradient id="${s}" x1="0" y1="0" x2="0" y2="${hz + 30}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1b1c69"/><stop offset=".4" stop-color="#3a3ea6"/><stop offset=".75" stop-color="#6f7fe0"/><stop offset="1" stop-color="#b9d3ff"/></linearGradient>
      <linearGradient id="${a}" x1="0" y1="${hz - 30}" x2="0" y2="${hz + 90}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8f9cf0"/><stop offset="1" stop-color="#6d7be0"/></linearGradient>
      <linearGradient id="${b}" x1="0" y1="${hz}" x2="0" y2="${h}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7a6fe6"/><stop offset=".35" stop-color="#5a50c8"/><stop offset="1" stop-color="#37319a"/></linearGradient>
      <linearGradient id="${c}" x1="0" y1="${o.nearY}" x2="0" y2="${h}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#443cae"/><stop offset="1" stop-color="#2a2580"/></linearGradient>
      <radialGradient id="${m}"><stop offset="0" stop-color="#fff4cf" stop-opacity=".9"/><stop offset=".45" stop-color="#ffe9b8" stop-opacity=".35"/><stop offset="1" stop-color="#ffe9b8" stop-opacity="0"/></radialGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#${s})"/>${stars(w, hz * .7, 20, 5)}
      <circle cx="${o.moon[0]}" cy="${o.moon[1]}" r="${o.moon[2] * 2}" fill="url(#${m})"/><circle cx="${o.moon[0]}" cy="${o.moon[1]}" r="${o.moon[2]}" fill="#fff0c4"/>${o.sky || ''}
      <path d="${ridge(o.far, h)}" fill="url(#${a})"/><path d="${ridge(o.mid, h)}" fill="url(#${b})"/><path d="${line(o.mid)}" stroke="#c8c2ff" stroke-width="3" fill="none" opacity=".5"/>${o.midBits || ''}
      <path d="${ridge(o.near, h)}" fill="url(#${c})"/><path d="${line(o.near)}" stroke="#a49cf5" stroke-width="3" fill="none" opacity=".4"/>${o.nearBits || ''}</svg>`;
  }
  /* base-ten blocks: a ten is ten joined cubes */
  const COL = { a: ['#36b4e6', '#1b86b8', '#9fe2fb'], b: ['#ff7f70', '#d4513f', '#ffc3ba'] };
  const ten = (x, y, u, k, w) => { const [c, d, l] = COL[k]; w = w || u * 2; return `<g transform="translate(${x} ${y})"><rect width="${w}" height="${u * 10 + 2}" rx="6" fill="${d}"/><rect width="${w}" height="${u * 10 - 1}" rx="6" fill="${c}"/>${[...Array(9)].map((_, i) => `<path d="M0 ${(i + 1) * u} H${w}" stroke="${d}" stroke-width="2.200"/>`).join('')}${[...Array(10)].map((_, i) => `<path d="M${w * .24} ${i * u + 3.400} H${w * .56}" stroke="${l}" stroke-width="2.200" stroke-linecap="round" opacity=".9"/>`).join('')}</g>`; };
  const one = (x, y, z, k, x2) => { const [c, d, l] = COL[k]; return `<g transform="translate(${x} ${y})"${x2 || ''}><rect width="${z}" height="${z}" rx="${z * .26}" fill="${d}"/><rect width="${z}" height="${z - 3.500}" rx="${z * .26}" fill="${c}"/><rect x="${z * .2}" y="${z * .17}" width="${z * .42}" height="3.200" rx="1.600" fill="${l}"/></g>`; };
  const hand = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(-14)"><path d="M-7 2 Q-7 -6 0 -6 Q7 -6 7 2 V22 Q10 18 15 20 Q19 21 19 26 Q24 24 28 27 Q31 29 31 34 Q38 33 38 41 V52 Q38 72 16 72 Q-2 72 -8 58 L-19 39 Q-22 32 -16 30 Q-11 28 -7 34Z" fill="#fff" stroke="#2a2350" stroke-width="3.500" stroke-linejoin="round"/><path d="M19 27 V38 M31 34 V41" stroke="#2a2350" stroke-width="3" stroke-linecap="round"/></g>`;
  return { cube, mathScene, ten, one, hand, COL, robi, animals, art, picCard, cloud, flower, tuft, tree, bush, fly, mush, snail, ring, star4, stars, ridge, line, animalsScene, id, rnd };
})();
