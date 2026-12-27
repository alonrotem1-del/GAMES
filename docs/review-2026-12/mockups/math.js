const { chromium, open, still, DIR } = require('./lib.js');
const ex = `(()=>{ document.querySelectorAll('.overlay').forEach(o=>o.remove()); L=null; const sk='g2.as100';
  SK[sk].gen=()=>num('כמה זה?','28 + 35 = ?',63,{hint:'x',sol:['x']}); const it=()=>({ t:'math', skill:sk, lvl:2, key:sk, lo:2 });
  runLesson({ id:'t.'+sk, kind:'mlearn', grade:2, skill:sk, unit:MUNITS[2][1] }, [...Array(8)].map(it), { finish:()=>hub(), back:()=>hub(), restart:()=>{} });
  L.i=3; nextItem(); return document.querySelector('#stage .mexpr').textContent; })()`;
const css = `
 body{background:#1b1c69!important}
 .mk-scene{position:fixed;inset:0;width:100%;height:100%;z-index:0}
 #app{z-index:1}
 .ltop{gap:14px}
 .bar{height:18px;background:#14155a;box-shadow:inset 0 0 0 2px rgba(255,255,255,.14)}
 .bar .fill{background:linear-gradient(270deg,#ffc93c,#ffdf83);box-shadow:inset 0 -4px 0 rgba(217,154,11,.35)}
 .iconbtn{background:rgba(20,22,92,.72);box-shadow:0 4px 0 rgba(8,9,50,.6)}
 .pwbar{min-height:36px;padding-block:0}
 .pw{background:#24267f} .pw:disabled{opacity:1;color:rgba(255,255,255,.55)} .pw:disabled b{color:rgba(255,255,255,.6)}
 .stage{padding-block:0 0!important;gap:0!important;overflow:visible}
 .top{position:relative;height:124px;flex:none;z-index:1}
 .top .rb{position:absolute;right:6px;bottom:-9px;width:116px;height:auto}
 .top .bubble{position:absolute;right:142px;top:38px;flex:none;width:auto;font:600 22px/1.2 var(--display);padding:11px 20px 12px;border-radius:22px;box-shadow:0 5px 0 rgba(27,28,105,.28)}
 .top .bubble::before{top:15px;inset-inline-start:-13px;margin:0;border:0;width:16px;height:20px;background:var(--paper);clip-path:polygon(0 0,100% 55%,0 100%)}
 .top .cubes{position:absolute;left:18px;bottom:-1px;width:72px}
 .sum{flex:none;display:flex;align-items:center;justify-content:center;gap:12px;height:86px;border-radius:28px;background:#fffaf0;box-shadow:0 6px 0 #cfc3e6,0 14px 20px rgba(20,15,90,.3);font:700 44px/1 var(--display);color:var(--ink)}
 .sum .a{color:#14709f} .sum .b{color:#c23f31}
 .sum .ans{width:92px;height:64px;border-radius:20px;border:4px solid var(--sun);background:#fff3cd;box-shadow:0 0 0 5px rgba(255,201,60,.32);display:grid;place-items:center;color:#8a6a10}
 .mat{flex:none;margin-top:18px;border-radius:28px;background:#fffaf0;box-shadow:0 6px 0 #cfc3e6,0 14px 20px rgba(20,15,90,.3);padding:8px;display:block;width:100%}
 .kp{margin-top:20px;display:grid;grid-template-columns:repeat(5,1fr);gap:9px 8px;direction:ltr}
 .kp button{border:none;border-radius:20px;height:62px;font:700 32px/1 var(--display);background:#fffaf0;color:var(--ink);box-shadow:0 5px 0 #b9aede;display:grid;place-items:center}
 .kp .del{background:#cfc8ff;box-shadow:0 5px 0 #8f84da}
 .kp .ok{grid-column:span 4;background:var(--mint);color:var(--on-mint);box-shadow:0 5px 0 var(--mint-deep);font-size:27px;direction:rtl}
`;
(async () => {
  const W = 393, H = 851, b = await chromium.launch();
  const a = await open(b, W, H); console.log(await a.evaluate(ex)); await still(a); await a.waitForTimeout(500); await a.screenshot({ path: DIR + '/p3-before.png' });
  const p = await open(b, W, H); await p.evaluate(ex); await still(p); await p.addStyleTag({ content: css });
  await p.evaluate(({ W, H }) => { const A = ART;
    const near = [[-10, 566], [110, 546], [240, 572], [403, 548]];
    const C = [['#ffb52e', '#d98a10', '#ffe1a0'], ['#ff8fcf', '#cf5b9d', '#ffd0ea'], ['#38d88f', '#1f9e66', '#b4f5d6'], ['#53d3f5', '#2a9dbd', '#c9f3ff']];
    document.body.insertAdjacentHTML('afterbegin', A.mathScene({ w: W, h: H, hz: 206, nearY: 560, moon: [318, 142, 46],
      sky: A.ring(58, 92, .5, '#bff0d8', '#43b98c', '#ffe0a8') + A.cloud(12, 176, .7, .32, '#fff') + A.cloud(196, 118, .36, .22, '#fff'),
      far: [[-10, 222], [80, 196], [190, 220], [300, 194], [403, 214]], mid: [[-10, 244], [100, 228], [220, 246], [330, 226], [403, 240]], near,
      
      nearBits: '' }));
    const st = document.getElementById('stage'), bub = st.querySelector('.prompt .bubble'); const del = [...st.querySelectorAll('.key')].find(k => /⌫/.test(k.textContent) || k.querySelector('svg')).innerHTML;
    /* the mat */
    const w = 345, h = 262, u = 9.600, cx = 146, z = 31, g = 5; let o = '';
    o += `<rect x="0" y="0" width="${cx - 5}" height="${h}" rx="20" fill="#ece8ff"/><rect x="${cx + 1}" y="0" width="${w - cx - 1}" height="${h}" rx="20" fill="#fff0c9"/>`;
    o += `<text x="${(cx - 5) / 2}" y="26" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="19" fill="#4a3fa8">עשרות</text><text x="${(cx + w) / 2}" y="26" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="19" fill="#7a5600">אחדות</text>`;
    const y1 = 44, y2 = 152;
    [0, 1].forEach(i => o += A.ten(22 + i * 34, y1, u, 'a', 22)); [0, 1, 2].forEach(i => o += A.ten(22 + i * 34, y2, u, 'b', 22));
    const fx = cx + 11, fy = y1 + 2;
    o += `<rect x="${fx - 6}" y="${fy - 6}" width="${5 * z + 4 * g + 12}" height="${2 * z + g + 12}" rx="15" fill="#fff" stroke="#e2bd5a" stroke-width="2.500"/>`;
    for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) { const x = fx + c * (z + g), y = fy + r * (z + g), n = r * 5 + c; o += n < 8 ? A.one(x, y, z, 'a') : `<rect x="${x + 1.5}" y="${y + 1.5}" width="${z - 3}" height="${z - 3}" rx="8" fill="#fff3cd" stroke="#d99a0b" stroke-width="2.500" stroke-dasharray="5 4"/>`; }
    const by = y2 + 42;
    for (let c = 0; c < 5; c++) { const x = fx + c * (z + g); if (c < 3) o += A.one(x, by, z, 'b'); }
    /* two cubes on their way up to fill the ten */
    const mx = fx + 3 * (z + g), my = by - 16;
    o += `<rect x="${mx - 6}" y="${my - 6}" width="${2 * z + g + 12}" height="${z + 12}" rx="14" fill="#ffc93c" opacity=".45"/>` + A.one(mx, my, z, 'b') + A.one(mx + z + g, my, z, 'b');
    o += `<path d="M${mx + z + g / 2} ${my - 13} V${fy + 2 * z + g + 17}" stroke="#b67c00" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 8"/><path d="M${mx + z + g / 2 - 8} ${fy + 2 * z + g + 20} l8 -9 l8 9" stroke="#b67c00" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    o += A.hand(mx + z + 2, my + 25, .74);
    st.innerHTML = '';
    const top = document.createElement('div'); top.className = 'top'; top.innerHTML = A.robi({ mood: 'happy', wave: 1, shadow: false }) + `<svg class="cubes" viewBox="0 0 90 84" aria-hidden="true">${A.cube(24, 82, 1, ...C[0], '1') + A.cube(66, 82, 1, ...C[2], '2') + A.cube(44, 42, 1, ...C[1], '3')}</svg>`; top.append(bub);
    const sum = document.createElement('div'); sum.className = 'sum'; sum.dir = 'ltr'; sum.innerHTML = '<span class="a">28</span><span>+</span><span class="b">35</span><span>=</span><span class="ans">?</span>';
    const mat = document.createElement('div'); mat.className = 'mat'; mat.innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="display:block;width:100%;overflow:visible" direction="ltr">${o}</svg>`;
    const kp = document.createElement('div'); kp.className = 'kp'; kp.innerHTML = '1234567890'.split('').map(k => `<button>${k}</button>`).join('') + `<button class="del">${del}</button><button class="ok"><span>בדיקה ✓</span></button>`;
    st.append(top, sum, mat, kp);
  }, { W, H });
  await p.waitForTimeout(400); await p.screenshot({ path: DIR + '/p3-after.png' }); await b.close();
})();
