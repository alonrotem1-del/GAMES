const { chromium, open, still, listen, DIR } = require('./lib.js');
const css = `
 body{background:#1b1c69!important}
 .mk-scene{position:fixed;inset:0;width:100%;height:100%;z-index:0}
 #app{z-index:1;max-width:none!important}
 .pad{padding-inline:32px}
 .head{display:flex;align-items:center;gap:20px;padding:18px 32px 0;flex:none}
 .head .ltop{flex:1;padding:0;gap:20px} .head .pwbar{padding:0;min-height:0;order:2;gap:12px}
 .iconbtn{width:60px;height:60px;background:rgba(20,22,92,.78);box-shadow:0 5px 0 rgba(8,9,50,.6)} .iconbtn svg{width:32px!important;height:32px!important}
 .bar{height:24px;background:#14155a;box-shadow:inset 0 0 0 2px rgba(255,255,255,.14)} .bar .rk{font-size:36px;inset-inline-start:calc(var(--p,0%) - 22px)}
 .bar .fill{background:linear-gradient(270deg,#ffc93c,#ffdf83);box-shadow:inset 0 -5px 0 rgba(217,154,11,.35)}
 .pw{background:#14155a;font-size:24px;padding:10px 18px;gap:7px} .pw b{font-size:22px} .pw:disabled{opacity:1;color:rgba(255,255,255,.55)} .pw:disabled b{color:rgba(255,255,255,.6)}
 .stage{display:grid!important;grid-template-columns:360px minmax(0,1fr);gap:36px!important;padding-block:22px 34px!important;overflow:visible;min-height:0}
 .top{position:relative}
 .top .bubble{position:absolute;right:0;left:0;top:4px;font:600 28px/1.3 var(--display);padding:18px 24px 20px;border-radius:28px;box-shadow:0 7px 0 rgba(27,28,105,.28);text-align:center;text-wrap:balance}
 .top .bubble::before{top:auto;bottom:-20px;inset-inline-start:50%;margin:0;border:0;width:34px;height:22px;background:var(--paper);clip-path:polygon(0 0,100% 0,38% 100%)}
 .top .rb{position:absolute;left:50%;margin-left:-146px;top:150px;width:300px;height:auto}
 .top .saybig{position:absolute;left:50%;margin-left:-74px;bottom:14px;width:148px!important;height:148px!important;background:linear-gradient(#ffd863,#ffc12e);box-shadow:0 9px 0 var(--sun-deep),0 0 0 12px rgba(255,201,60,.26),0 0 0 26px rgba(255,201,60,.13)}
 .top .saybig .ic{width:72px;height:72px}
 .choices{gap:22px!important;align-self:center;grid-template-columns:1fr 1fr}
 .choices.c3 .choice:last-child{width:calc(50% - 11px)}
 .choice{min-height:0!important;height:318px;padding:11px;border-radius:42px;background:#fffaf0;box-shadow:0 10px 0 #e4d3b4,0 20px 26px rgba(9,50,48,.28);display:block}
 .pc{position:relative;display:block;width:100%;height:100%;border-radius:32px;overflow:hidden}
 .pc svg{position:absolute;left:0;top:0;width:100%;height:100%} .pc .pfg{left:4%;width:92%;top:4%;height:94%}
`;
(async () => {
  const W = 1180, H = 820, b = await chromium.launch();
  const a = await open(b, W, H); await a.evaluate(listen); await still(a); await a.waitForTimeout(500); await a.screenshot({ path: DIR + '/p2-before.png' });
  const p = await open(b, W, H); await p.evaluate(listen); await still(p); await p.addStyleTag({ content: css });
  await p.evaluate(({ W, H }) => { const A = ART;
    const near = [[-10, 640], [200, 606], [480, 650], [760, 612], [980, 600], [1190, 628]], fg = [[-10, 772], [180, 748], [420, 786], [700, 770], [960, 790], [1190, 760]];
    document.body.insertAdjacentHTML('afterbegin', A.animalsScene({ w: W, h: H, hz: 420, moon: [968, 318, 142], stars: 54,
      sky: A.cloud(18, 330, 1.3, .3, '#ffe6ee') + A.cloud(330, 128, .8, .22, '#fff') + A.cloud(1090, 236, 1, .3, '#ffe6ee') + A.cloud(748, 382, 1.1, .32, '#ffe6ee'),
      far: [[-10, 432], [150, 384], [330, 428], [560, 380], [800, 436], [1010, 396], [1190, 430]],
      mid: [[-10, 478], [180, 446], [420, 492], [700, 470], [960, 500], [1190, 466]],
      near,
      midBits: A.tree(22, 520, 1.25, '#4cc08a', '#2f9d78') + A.tree(778, 512, .92, '#4cc08a', '#2f9d78') + A.tree(1146, 520, 1.15, '#4cc08a', '#2f9d78') + A.bush(396, 506, .8, '#5fcf96', '#3aa57d'),
      nearBits: A.tuft(150, 690, 1.3, '#1f7a62') + A.tuft(640, 700, 1.3, '#1d7560') + A.tuft(1120, 690, 1.3, '#1d7560')
        + `<path d="${A.ridge(fg, H)}" fill="#17614f"/><path d="${A.line(fg)}" stroke="#6fd198" stroke-width="3" fill="none" opacity=".35"/>`
        + A.flower(44, 660, 1.5, '#ff9fd0', 4) + A.flower(98, 706, 1.2, '#fff', -3) + A.flower(26, 742, 1.15, '#ffc93c', 3) + A.flower(152, 744, 1, '#bda6ff', 3) + A.flower(724, 690, 1.3, '#bda6ff', -4) + A.flower(676, 738, 1.15, '#ff9f8f', 3) + A.flower(758, 746, 1.1, '#fff', 2)
        + A.mush(112, 806, 1.2) + A.mush(148, 810, .8) + A.snail(640, 812, 1.1) + A.tuft(210, 812, 1.2, '#2a8a69') + A.tuft(560, 812, 1.2, '#2a8a69') + A.tuft(860, 812, 1.2, '#2a8a69') + A.tuft(1130, 806, 1.3, '#2a8a69') + A.flower(1150, 738, 1.2, '#ff9fd0', 3) + A.flower(1112, 764, .95, '#fff', -3) + A.flower(820, 752, 1, '#ffc93c', 3)
        + A.fly(176, 596, 1, 18, '#ffd257', '#ff9f4d') + A.fly(704, 588, .8, -20, '#ff9fd0', '#bda6ff') }));
    const st = document.getElementById('stage'), pr = st.querySelector('.prompt'), say = st.querySelector('.saybig'), top = document.createElement('div'); top.className = 'top';
    pr.querySelector('.robi').outerHTML = A.robi({ mood: 'listen' }); top.append(...pr.childNodes); top.append(say); st.prepend(top); pr.remove();
    st.querySelectorAll('.choice').forEach(b => { b.innerHTML = A.picCard(b._o.en); });
    const hd = document.createElement('div'); hd.className = 'head'; const lt = document.querySelector('.ltop'), pw = document.getElementById('pwbar'); lt.classList.remove('pad'); pw.classList.remove('pad'); lt.before(hd); hd.append(lt, pw);
  }, { W, H });
  await p.waitForTimeout(400); await p.screenshot({ path: DIR + '/p2-after.png' }); await b.close();
})();
