const { chromium, DIR, fs } = require('./lib.js');
const F = 'file:///home/user/GAMES/robi/fonts/';
const PAIRS = [ ['p1', 'phone', 'mock1-lesson-phone', 440, 393 / 851], ['p2', 'tab', 'mock2-lesson-ipad', 900, 1180 / 820], ['p3', 'phone', 'mock3-maths-phone', 440, 393 / 851], ['p4', 'tab', 'mock4-home-ipad', 900, 1180 / 820] ];
(async () => {
  const b = await chromium.launch(); const only = process.argv[2];
  for (const [id, kind, out, w, r] of PAIRS) { if (only && id !== only) continue;
    const ph = kind === 'phone', gap = ph ? 96 : 72, pad = 64, W = 2 * (w + 24) + gap + 2 * pad;
    const html = `<!DOCTYPE html><html lang="he" dir="rtl"><meta charset="utf-8"><style>
      @font-face{font-family:Fr;font-weight:700;src:url(${F}fredoka-hebrew-700-normal.woff2)}
      *{box-sizing:border-box;margin:0} body{width:${W}px;padding:44px ${pad}px 60px;background:#f5f3fb;font-family:Fr,sans-serif;font-weight:700}
      .row{display:flex;gap:${gap}px;position:relative} .col{width:${w + 24}px;text-align:center}
      .lb{display:inline-block;font-size:42px;line-height:1;padding:14px 38px 17px;border-radius:99px;margin-bottom:30px}
      .t .lb{background:#dfdbee;color:#4d4a72} .n .lb{background:#ffc93c;color:#3d2a00}
      .dev{border:12px solid #191a35;border-radius:${ph ? 56 : 44}px;overflow:hidden;background:#191a35;box-shadow:0 22px 44px rgba(40,34,90,.22),0 4px 10px rgba(40,34,90,.14)}
      .dev img{display:block;width:100%;aspect-ratio:${r};border-radius:${ph ? 44 : 32}px}
      .ar{position:absolute;left:50%;top:22px;width:56px;margin-left:-28px}</style>
      <div class="row"><div class="col t"><span class="lb">היום</span><div class="dev"><img src="file://${DIR}/${id}-before.png"></div></div>
      <svg class="ar" viewBox="0 0 56 32"><path d="M52 16 H8 M20 4 L6 16 L20 28" stroke="#a49dca" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <div class="col n"><span class="lb">הצעה</span><div class="dev"><img src="file://${DIR}/${id}-after.png"></div></div></div></html>`;
    fs.writeFileSync(`${DIR}/${out}.html`, html);
    const p = await b.newPage({ viewport: { width: W, height: 800 }, deviceScaleFactor: 2 }); await p.goto(`file://${DIR}/${out}.html`); await p.waitForTimeout(500);
    await p.screenshot({ path: `${DIR}/${out}.png`, fullPage: true }); await p.close(); }
  await b.close();
})();
