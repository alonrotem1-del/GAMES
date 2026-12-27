const { chromium, open, still, listen, DIR } = require('./lib.js');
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
 .top{position:relative;height:234px;flex:none}
 .top .rb{position:absolute;right:-4px;bottom:0;width:150px;height:auto}
 .top .bubble{position:absolute;left:0;top:10px;width:212px;flex:none;font:600 20px/1.3 var(--display);padding:12px 16px 13px;border-radius:22px;box-shadow:0 5px 0 rgba(27,28,105,.28);text-wrap:balance}
 .top .bubble::before{top:44px;inset-inline-start:-13px;margin:0;border:0;width:16px;height:22px;background:var(--paper);clip-path:polygon(0 0,100% 62%,0 100%);transform:scaleX(1)}
 .top .saybig{position:absolute;left:54px;bottom:4px;width:106px!important;height:106px!important;font-size:48px!important;background:linear-gradient(#ffd863,#ffc12e);box-shadow:0 7px 0 var(--sun-deep),0 0 0 9px rgba(255,201,60,.26),0 0 0 19px rgba(255,201,60,.13)}
 .choices{gap:14px!important;margin-top:20px}
 .choices.c3 .choice:last-child{width:calc(50% - 7px)}
 .choice{min-height:0!important;height:190px;padding:7px;border-radius:30px;background:#fffaf0;box-shadow:0 7px 0 #e4d3b4,0 14px 18px rgba(9,50,48,.28);display:block}
 .pc{position:relative;display:block;width:100%;height:100%;border-radius:23px;overflow:hidden}
 .pc svg{position:absolute;left:0;top:0;width:100%;height:100%} .pc .pfg{left:1%;width:98%;top:5%;height:92%}
`;
(async () => {
  const W = 393, H = 851, b = await chromium.launch();
  const a = await open(b, W, H); await a.evaluate(listen); await still(a); await a.waitForTimeout(500); await a.screenshot({ path: DIR + '/p1-before.png' });
  const p = await open(b, W, H); await p.evaluate(listen); await still(p); await p.addStyleTag({ content: css });
  await p.evaluate(({ W, H }) => { const A = ART;
    const hz = 262;
    document.body.insertAdjacentHTML('afterbegin', A.animalsScene({ w: W, h: H, hz, moon: [302, 172, 58], stars: 22,
      sky: A.ring(62, 86, .5, '#ffb6d9', '#c46fc0', '#ffe0a8') + A.cloud(196, 212, .62, .34, '#ffe6ee') + A.cloud(6, 232, .8, .3, '#ffe6ee') + A.cloud(332, 118, .42, .28, '#fff'),
      far: [[-10, 268], [50, 246], [120, 264], [200, 244], [290, 262], [400, 240]],
      mid: [[-10, 292], [60, 278], [150, 296], [250, 300], [330, 292], [403, 300]],
      near: [[-10, 372], [90, 352], [200, 366], [310, 352], [403, 366]],
      farBits: '',
      midBits: A.tree(22, 300, .62, '#4cc08a', '#2f9d78') + A.bush(206, 310, .5, '#5fcf96', '#3aa57d') + A.tree(378, 306, .5, '#4cc08a', '#2f9d78'),
      nearBits: A.tuft(200, 548, .9, '#1f7a62') + A.tuft(60, 600, 1, '#1d7560') + A.tuft(340, 640, 1, '#1d7560')
        + `<path d="${A.ridge([[-10, 770], [70, 752], [170, 772], [280, 756], [403, 766]], H)}" fill="#17614f"/><path d="${A.line([[-10, 770], [70, 752], [170, 772], [280, 756], [403, 766]])}" stroke="#6fd198" stroke-width="3" fill="none" opacity=".35"/>`
        + A.flower(34, 700, 1.05, '#ff9fd0', 4) + A.flower(66, 730, .85, '#fff', -3) + A.flower(20, 756, .8, '#ffc93c', 3) + A.flower(358, 712, 1.05, '#bda6ff', -4) + A.flower(334, 744, .8, '#ff9f8f', 3) + A.flower(376, 760, .85, '#fff', 2)
        + A.mush(62, 806, .95) + A.mush(88, 812, .62) + A.snail(318, 818, .95) + A.tuft(140, 806, 1, '#2a8a69') + A.tuft(236, 822, 1.1, '#2a8a69') + A.tuft(20, 832, 1, '#2a8a69') + A.tuft(374, 838, 1, '#2a8a69')
        + A.fly(352, 668, .62, 18, '#ffd257', '#ff9f4d') }));
    const st = document.getElementById('stage'), pr = st.querySelector('.prompt'), say = st.querySelector('.saybig'), top = document.createElement('div'); top.className = 'top';
    pr.querySelector('.robi').outerHTML = A.robi({ mood: 'listen' }); top.append(...pr.childNodes); top.append(say); st.prepend(top); pr.remove();
    st.querySelectorAll('.choice').forEach(b => { b.innerHTML = A.picCard(b._o.en); });
  }, { W, H });
  await p.waitForTimeout(400); await p.screenshot({ path: DIR + '/p1-after.png' }); await b.close();
})();
