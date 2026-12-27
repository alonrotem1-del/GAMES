const { chromium, open, still, DIR } = require('./lib.js');
const go = `document.querySelectorAll('.overlay').forEach(o=>o.remove()); L=null; S=STORE.profiles[0]; STORE.cur=S.id; hub('tour'); document.querySelector('.scene .say').textContent='מוכן למסע, נועם?';`;
const css = `
 body{background:#1b1c69!important}
 .mk-scene{position:fixed;inset:0;width:100%;height:100%;z-index:0}
 #app{z-index:1;max-width:none!important}
 .hud{padding:20px 36px 0!important;gap:14px}
 .hud .pill,.hud button{background:#22247c!important;font-size:25px;padding:10px 20px;min-height:60px}
 .hud #b-prof{padding-left:24px!important;gap:12px} .hud #b-prof *{font-size:25px!important}
 .hub{display:grid!important;grid-template-columns:minmax(0,1fr) 520px;grid-template-rows:1.24fr 1fr .74fr;gap:22px 24px!important;padding:26px 36px 40px!important;flex:1;min-height:0;overflow:visible!important}
 .hub>*{margin:0!important;max-height:none!important}
 .hub>.scene{grid-row:1/4;grid-column:1;overflow:visible!important;container-type:normal!important;--u:2.1px!important;border-radius:0;background:none}
 .scene .planet{display:none}
 .hub>.go{grid-column:2;grid-row:1}.hub>.doors{grid-column:2;grid-row:2}.hub>.shopbtn{grid-column:2;grid-row:3}
 .who-robi{right:52px!important;bottom:62px!important;width:356px!important}
 .who-robi .rb{width:100%;height:auto;display:block}
 .who-pet{right:412px!important;bottom:44px!important;width:172px!important;min-height:0!important}
 .who-pet .pet.hubpet{width:172px!important;margin:0;filter:url(#rim)}
 .scene .say{overflow:visible!important;max-height:none!important;right:318px;left:auto!important;top:62px!important;max-width:270px!important;font:600 32px/1.25 var(--display)!important;padding:20px 24px 22px!important;text-align:center;border-radius:32px!important;box-shadow:0 7px 0 rgba(27,28,105,.35)}
 .scene .say .tl{position:absolute;right:-17px;bottom:26px;width:24px;height:30px;background:var(--paper);clip-path:polygon(0 0,100% 78%,0 100%)}
 .scene .tapme{top:70px!important;right:-14px!important;left:auto!important;inset-inline-end:auto!important;width:60px!important;height:60px!important}
 .scene .tapme .ic,.scene .tapme svg{width:36px!important;height:36px!important}
 .tour-q{right:auto!important;left:auto!important;inset-inline-start:0!important;bottom:0!important;width:66px!important;height:66px!important;font-size:36px!important;line-height:1!important;display:grid!important;place-items:center;padding:0!important;background:rgba(38,30,120,.6)!important;color:#fff!important}
 .go{position:relative;border-radius:38px!important;padding:24px 30px 28px!important;column-gap:22px!important;background:linear-gradient(#ffd45c,#ffc22f)!important;box-shadow:0 9px 0 var(--sun-deep),0 18px 26px rgba(12,10,70,.35)!important;overflow:hidden}
 .go small{font-size:22px!important;margin-bottom:16px!important;opacity:1!important;color:#6a4a00}
 .go b{font-size:46px!important} .go>*{position:relative}
 .go .gw i{width:116px!important;height:116px!important;background:none!important}
 .go .gw i svg{width:100%;height:100%;overflow:visible}
 .go .gp{width:104px!important;height:104px!important;box-shadow:0 6px 0 rgba(90,60,0,.35)} .go .gp svg{width:46px!important;height:46px!important}
 .doors{gap:22px!important}
 .door{border-radius:34px!important;padding:20px 24px 24px!important;gap:16px 10px!important;box-shadow:0 8px 0 var(--dd),0 16px 24px rgba(12,10,70,.3)!important}
 .door b{font-size:35px!important}
 .door .dg{background:none!important;padding:0!important;width:88px;height:56px}.door .dg svg{width:100%;height:100%;overflow:visible;display:block}
 .door .bar{height:22px!important}
 .shopbtn{border-radius:34px!important;padding:8px 26px 8px 22px!important;box-shadow:0 8px 0 #dccbae,0 16px 24px rgba(12,10,70,.3)!important;min-height:0!important}
 .shopbtn b{font-size:35px!important}
 .shopbtn .peek>*+*{margin-inline-start:6px!important}
 .shopbtn .fan{width:78px!important;height:76px!important}.shopbtn .fan .fc{width:46px!important;height:62px!important;margin-left:-23px!important}.shopbtn .port{width:66px!important;height:66px!important}.shopbtn .goo{width:72px!important;height:58px!important}
`;
(async () => {
  const W = 1180, H = 820, b = await chromium.launch();
  const a = await open(b, W, H); await a.evaluate(go); await still(a); await a.waitForTimeout(500); await a.screenshot({ path: DIR + '/p4-before.png' });
  const p = await open(b, W, H); await p.evaluate(go); await still(p); await p.addStyleTag({ content: css });
  await p.evaluate(({ W, H }) => { const A = ART, id = A.id;
    const s = id('s'), pl = id('pl'), gl = id('gl'), sd = id('sd');
    const X = 810, Y = 1150, R = 700;       // the planet
    const on = (deg, r) => [X + (r || R) * Math.sin(deg * Math.PI / 180), Y - (r || R) * Math.cos(deg * Math.PI / 180)];
    const crater = (x, y, rx, ry, r) => `<g transform="translate(${x} ${y}) rotate(${r || 0})"><ellipse rx="${rx}" ry="${ry}" fill="#6a58d6"/><ellipse cy="${ry * .2}" rx="${rx * .86}" ry="${ry * .74}" fill="#7a68e2"/><path d="M${-rx * .8} ${ry * .58} Q0 ${ry * 1.35} ${rx * .8} ${ry * .58}" stroke="#c4b8ff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/></g>`;
    const crystal = (x, y, k, r, c) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path d="M-22 4 L-30 -22 L-20 -40 L-9 -24 L-8 4Z" fill="${c[1]}"/><path d="M-22 4 L-30 -22 L-20 -40 L-18 -16Z" fill="${c[0]}"/><path d="M-12 6 L-15 -40 L2 -72 L18 -38 L14 6Z" fill="${c[1]}"/><path d="M-12 6 L-15 -40 L2 -72 L2 -34 L0 6Z" fill="${c[0]}"/><path d="M14 5 L12 -18 L24 -34 L34 -14 L28 5Z" fill="${c[1]}"/><path d="M14 5 L12 -18 L24 -34 L22 -10Z" fill="${c[0]}"/><path d="M-8 -38 L0 -54" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".7"/></g>`;
    const sprout = (x, y, k, r, c) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path d="M0 2 Q-3 -20 0 -40" stroke="#4a3cb0" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-1 -10 Q-22 -12 -24 -28 Q-6 -30 -1 -10Z M0 -16 Q18 -18 22 -34 Q4 -36 0 -16Z" fill="#5fd3b0"/><circle cy="-48" r="13" fill="${c}"/><circle cx="-4" cy="-52" r="4" fill="#fff" opacity=".6"/></g>`;
    const flag = (x, y, k, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><rect x="-4" y="-112" width="8" height="116" rx="4" fill="#d9dcff"/><circle cy="-114" r="7" fill="#ffc93c"/><path d="M4 -104 Q30 -114 52 -102 Q68 -94 82 -102 V-56 Q66 -48 50 -56 Q28 -66 4 -58Z" fill="#ffc93c"/><path d="M4 -66 Q28 -73 50 -64 Q66 -56 82 -63 V-56 Q66 -48 50 -56 Q28 -66 4 -58Z" fill="#e5a51d"/><g transform="translate(43 -81) rotate(4)"><path d="M0 -15 V-10" stroke="#22245e" stroke-width="3" stroke-linecap="round"/><circle cy="-16" r="3" fill="#ff6f61"/><rect x="-15" y="-11" width="30" height="22" rx="8" fill="#3f97f2"/><rect x="-11" y="-7" width="22" height="14" rx="5.500" fill="#22245e"/><circle cx="-5" cy="-1.500" r="2.600" fill="#7ff5ff"/><circle cx="5" cy="-1.500" r="2.600" fill="#7ff5ff"/><path d="M-3.500 3 Q0 5.500 3.500 3" stroke="#7ff5ff" stroke-width="1.600" fill="none" stroke-linecap="round"/></g></g>`;
    const [f1x, f1y] = on(-14.500), [c1x, c1y] = on(26), [s1x, s1y] = on(-13), [s2x, s2y] = on(-17), [s3x, s3y] = on(-34);
    document.body.insertAdjacentHTML('afterbegin', `<svg class="mk-scene" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
      <linearGradient id="${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17185f"/><stop offset=".45" stop-color="#2f2f94"/><stop offset=".8" stop-color="#6a4fb8"/></linearGradient>
      <radialGradient id="${pl}" cx=".5" cy=".5" r=".5"><stop offset=".62" stop-color="#6d5bdc"/><stop offset=".88" stop-color="#8d7bf0"/><stop offset="1" stop-color="#b3a4ff"/></radialGradient>
      <radialGradient id="${gl}" gradientUnits="userSpaceOnUse" cx="${X}" cy="${Y}" r="${R + 170}"><stop offset="${R / (R + 170)}" stop-color="#ff9fd0" stop-opacity=".55"/><stop offset="${(R + 60) / (R + 170)}" stop-color="#c58bf0" stop-opacity=".25"/><stop offset="1" stop-color="#8f7cf0" stop-opacity="0"/></radialGradient><filter id="rim" x="-10%" y="-10%" width="120%" height="120%"><feComponentTransfer in="SourceAlpha"><feFuncA type="discrete" tableValues="0 0 0 0 0 0 0 0 1 1"/></feComponentTransfer><feMorphology operator="dilate" radius="3"/><feGaussianBlur stdDeviation="1.100"/><feComponentTransfer result="a"><feFuncA type="linear" slope="3" intercept="-.8"/></feComponentTransfer><feFlood flood-color="#f3efff"/><feComposite in2="a" operator="in" result="r"/><feMerge><feMergeNode in="r"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <rect width="${W}" height="${H}" fill="url(#${s})"/>${A.stars(W, 330, 60, 11)}${A.star4(596, 250, 11, .9)}${A.star4(1120, 300, 9, .8)}
      ${A.ring(1098, 200, 1.55, '#9ff0d0', '#2fae86', '#ffe0a8')}<g><circle cx="690" cy="342" r="15" fill="#ffd257"/><circle cx="685" cy="337" r="3.500" fill="#f0b52e"/><circle cx="695" cy="347" r="2.800" fill="#f0b52e"/></g>
      <circle cx="${X}" cy="${Y}" r="${R + 170}" fill="url(#${gl})"/>
      ${crystal(c1x, c1y + 8, 1.05, 24, ['#8ff3ff', '#3fb9e0'])}${flag(f1x, f1y + 6, .92, -8)}${sprout(s2x - 4, s2y + 8, .8, -14, '#ffc93c')}
      <circle cx="${X}" cy="${Y}" r="${R}" fill="url(#${pl})"/><path d="M${on(-60, R - 5)} A${R - 5} ${R - 5} 0 0 1 ${on(60, R - 5)}" stroke="#d8cfff" stroke-width="8" fill="none" opacity=".75"/>
      ${crater(612, 560, 38, 12, -14)}${crater(1112, 590, 40, 14, 16)}${crater(700, 768, 62, 18)}${crater(1010, 756, 46, 13, 6)}${crater(596, 706, 24, 8, -10)}${crater(864, 794, 34, 10)}
      <ellipse cx="914" cy="700" rx="130" ry="16" fill="#4a3cb0" opacity=".5"/></svg>`);
    document.querySelector('.scene .say').insertAdjacentHTML('beforeend', '<i class="tl"></i>'); const rb = document.querySelector('.who-robi .robi'); rb.outerHTML = A.robi({ mood: 'happy', wave: 1, shadow: false });
    const tile = id('t'); document.querySelector('.go').insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 520 260" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"><g font-family="Fredoka" font-weight="700" fill="#fff" opacity=".24"><text x="170" y="246" font-size="74" transform="rotate(-12 170 246)">3</text><text x="40" y="64" font-size="50" transform="rotate(10 40 64)">8</text><text x="290" y="236" font-size="54" transform="rotate(12 290 236)">1</text></g></svg>`); document.querySelector('.go .gw i').innerHTML = `<svg viewBox="0 0 120 120"><defs><linearGradient id="${tile}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a594ff"/><stop offset="1" stop-color="#7a68e2"/></linearGradient></defs><rect x="4" y="10" width="112" height="108" rx="32" fill="#5a49bd"/><rect x="4" y="4" width="112" height="106" rx="32" fill="url(#${tile})"/><circle cx="24" cy="26" r="6" fill="#fff" opacity=".35"/><text x="60" y="84" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="78" fill="#fff">5</text></svg>`;
    const C = { y: ['#ffc93c', '#d99a0b', '#fff0b8'], c: ['#ff7f70', '#cf4a3c', '#ffd0ca'], l: ['#8f7cf0', '#6150cc', '#d4ccff'], n: ['#0f6fa0', '#084b70', '#7fd0f2'], g: ['#127a4d', '#07502f', '#80e0b2'] };
    const trio = (t, c) => `<svg viewBox="0 0 98 62">${A.cube(17, 61, .8, ...c[0], t[0])}${A.cube(81, 61, .8, ...c[2], t[2])}${A.cube(49, 58, .8, ...c[1], t[1])}</svg>`;
    document.querySelector('.d-en .dg').innerHTML = trio(['a', 'b', 'c'], [C.c, C.l, C.n]); document.querySelector('.d-ma .dg').innerHTML = trio(['1', '2', '3'], [C.l, C.c, C.g]);
  }, { W, H });
  await p.waitForTimeout(400); await p.screenshot({ path: DIR + '/p4-after.png' }); await b.close();
})();
