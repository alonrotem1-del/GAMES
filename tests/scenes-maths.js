/* The look of a maths lesson (robi/scenes-maths.js, scenes-maths.css, looks-maths.js): every skill of grades 1-6, levels 1-3, on eight screens.
   (a) an exercise as it opens, with its hint, with its solution, as a kick at the goal, the worked example before it and the half-solved start after it: every part is in
       view without scrolling (but a long example or solution on a short phone), nothing off the side, no part over another, nothing cut
       inside its card, keys and answers at least 44 px
   (b) one question mark at most, in the box the child types into; the digits stand in the sum (or on the answer's own card), the solution writes
       the answer there, and a bar or an angle with a missing number is empty until something is typed
   (c) the hint does not cover the exercise, and does not move the keypad
   (d) the seven landscapes: every world of every grade has its theme's own
   (e) every text at 4.5:1 at least on what is behind it
   (f) what is shown after an answer: only the wrong part of a fraction is red, and nothing once it is right; a mixed number reads whole first; the known part
       of a bar stands on its side of the sum; things to count are as many as asked, all drawn or all emoji; the numbers in a drawing are 12 px high or more;
       the message of a first mistake covers no part
   Usage: node scenes-maths.js [draws of each exercise, 1]   ("scenes-maths ok" at the end). Every skill is on every
   screen, each time at one of its three levels, so all levels are seen in about a minute; ALL=1 (four minutes), or SIZE=phone,side, for all three on each.
   ROBI_DIR=... for another copy of the game; OVER=1 prints what scrolls, and does not judge */
const path = require('path');
const { chromium } = require('playwright');
const ROBI = process.env.ROBI_DIR || path.join(__dirname, '..', 'robi'), N = +process.argv[2] || 1, OVER = !!process.env.OVER, ALL = OVER || !!process.env.SIZE || !!process.env.ALL;
const SIZES = [['small', 320, 568, 320, 568], ['s360', 360, 640, 360, 640], ['phone', 393, 851, 393, 851], ['big', 412, 915, 412, 915], ['upright', 820, 1086, 820, 1180], ['mini', 744, 1026, 744, 1133], ['side', 1180, 726, 1180, 820], ['side2', 1080, 700, 1080, 810], ['app', 1180, 820, 1180, 820], ['app2', 1024, 768, 1024, 768]].filter(s => !process.env.SIZE || process.env.SIZE.split(',').includes(s[0]));

const errs = [], fail = m => { if(!errs.includes(m)) errs.push(m); }, over = {};

(async () => {
  const browser = await chromium.launch();
  const open = async (name, w, h, sw, sh) => {
    const p = await (await browser.newContext({ viewport:{ width:w, height:h }, screen:{ width:sw, height:sh }, deviceScaleFactor:1, isMobile:true, hasTouch:true, reducedMotion:'reduce' })).newPage();
    await p.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } }; const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => []; ss.speak = u => setTimeout(() => u.onend && u.onend(), 5); ss.cancel = () => {}; } });
    p.on('pageerror', e => fail(`${name}: page error: ${e.message}`)); await p.goto('file://' + ROBI + '/index.html'); await p.waitForTimeout(250);
    await p.evaluate(() => { localStorage.clear(); const q = newProfile({ name:'x', gender:'f', grade:4, tips:Object.assign(coachMarks(), { tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true, v143:true, cele:true, chooser:true, flip:true }) }); q.power = { hint:3, half:2, double:1 };
      STORE = { profiles:[q], cur:q.id }; S = q; save(); EX.zz = () => {}; message = toast; toast = () => {};
      LIST = []; for(const g in MUNITS) for(const u of MUNITS[g]) if(!u.warm) for(const s of u.skills) for(const l of [1, 2, 3]) LIST.push([+g, u, s, l]);
      const box = e => e.getBoundingClientRect(), $$ = (s, r) => [...(r || document.getElementById('stage')).querySelectorAll(s)], seen = e => { const r = box(e), c = getComputedStyle(e); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > .05; };
      const nm = e => (e.className.baseVal ?? e.className).toString().split(' ').slice(0, 3).join('.') + (e.textContent.trim() ? ` "${e.textContent.trim().slice(0, 14)}"` : '');
      start = ([g, u, s, l], how, k) => { L = null; let a = (k || 0)*7919 + [...(s + l)].reduce((x, c) => x*31 + c.charCodeAt(0) | 0, 7);      // the same exercises each time, so a failure can be seen again
        Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
        const n = { id:'t', kind:'mlearn', grade:g, skill:s, unit:u }, H = { finish(){}, back(){}, restart(){} }, it = { t:'math', skill:s, lvl:l, lo:1, key:'k', kick:how === 'kick' }, ex = { t:'mexample', skill:s, lo:l, ...(how === 'help' ? { help:1, again:true, lvl:l } : {}) };
        runLesson(n, how && how !== 'kick' ? [ex, it, { t:'zz' }] : [it, { t:'zz' }], H); };
      settle = () => document.getAnimations().forEach(a => { try{ a.finish(); }catch(e){} });
      const type = v => { for(const c of String(v)){ const b = $$('.key').find(k => k.textContent === c); if(b) b.click(); } };
      fill = right => { const P = L.curP, d = right ? 0 : 1; if(P.type === 'num') type(Math.abs(P.ans) + d); else if(P.type === 'fields') $$('.fbox').forEach((b, i) => { b.click(); type(P.fields[i].ans + d); });
        else if(P.type === 'frac'){ $$('.fbox').forEach(b => { if(b.matches('.whole')) return; b.click(); type(b.matches('.num') ? P.an + d*3 : P.ad + d); }); } };
      miss = () => { const P = L.curP; if(P.type === 'nl'){ const s = document.querySelector('.nlwrap svg'), r = box(s); s.dispatchEvent(new PointerEvent('pointerdown', { clientX:r.left + r.width*(P.ans < (P.nl.min + P.nl.max)/2 ? .9 : .1), clientY:r.top + 5, bubbles:true })); document.querySelector('.check').click(); }
        else if(document.querySelector('.check')){ for(let i = 0; i < 9; i++) $$('.key').filter(k => k.textContent === '⌫').forEach(k => k.click()); fill(false); document.querySelector('.check').click(); }
        else { const right = P.type === 'mc' ? P.ans : P.type === 'cmp' ? ['<', '=', '>'].indexOf(P.ans) : P.ans ? 0 : 1, b = $$('.mchoice').find(b => b._i !== right && !b.disabled); if(b) b.click(); } };
      const inside = (e, r, by) => { const q = box(e); return q.width < 1 || q.left >= r.left - by && q.right <= r.right + by && q.top >= r.top - by && q.bottom <= r.bottom + by; };
      look = (tag, rolls) => { const st = document.getElementById('stage'), out = [], W = innerWidth; st.style.paddingBottom = '40px'; void st.scrollHeight; st.style.paddingBottom = ''; const hi = st.scrollHeight - st.clientHeight;      // (laid out afresh: a finished animation leaves its room behind)
       
        st.scrollTop = 0; const parts = $$(':scope > .prompt > *,:scope > .mexpr,:scope > .mvis,:scope > .mat,:scope > .nlwrap,:scope > .mhint,:scope > .choices > .choice,.target,:scope > .pitch,:scope > .excard,:scope > .helpnote,:scope > .btn,.dock .key,.dock .btn').filter(seen);
        for(const e of parts){ const r = box(e); if(r.left < -1 || r.right > W + 1) out.push('off the side: ' + nm(e)); if(hi < 2 && r.bottom > innerHeight + 1) out.push('under the screen: ' + nm(e)); if(e.matches('.key,.choice,.btn,.target') && (r.height < 43.5 || r.width < 43.5)) out.push(`small to tap (${Math.round(r.width)}x${Math.round(r.height)}): ` + nm(e)); }
        for(let i = 0; i < parts.length; i++) for(let j = i + 1; j < parts.length; j++){ const a = parts[i], b = parts[j], p = box(a), q = box(b); if(a.matches('.robi') || a.matches('.pitch') && a.contains(b) || b.matches('.dock:not(:has(.numpad)) .btn') && rolls) continue;
          if(Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2) out.push(`${nm(a)} over ${nm(b)}`); }
        // nothing cut in its card: a sum, a picture, an answer, a line of a solution
        for(const c of $$('.mexpr,.mvis,.choice,.target,.sl,.ans,.bubble,.mhint,.excard,.bb,.fbox,.key,.btn')){ if(!seen(c)) continue; const r = box(c); if(c.scrollWidth > c.clientWidth + 2 && !c.matches('.mvis,.key') && getComputedStyle(c).display !== 'inline') out.push('cut: ' + nm(c));
          for(const k of c.matches('.mvis,.choice') ? $$('svg > *:not(defs),svg text,.vdots i,.blocks > *,.coin,.bb,.bl,.colv > *,.clk span', c) : c.matches('.mexpr') ? $$('.ex > *,.fbox,.fr > *', c) : c.matches('.target') ? $$('.kt', c) : []) if(seen(k) && !(k.matches('rect') && k.getAttribute('fill') === 'none') && !inside(k, r, 1.5)) { out.push(`${nm(k) || k.tagName} is cut by ${nm(c)}`); break; } }
        const asks = $$('.fbox .v,.qb,.mvis text,.mat text,.bb').filter(e => e.textContent.trim() === '?' && seen(e) && !e.closest('.mhint') && !(e.matches('.qb') && e.querySelector('.fbox')));
        const tiny = innerWidth < 350 || rolls ? [] : $$('.mvis svg text,.choice svg text,.mat text,.nlwrap text').filter(t => seen(t) && t.textContent.trim()).map(t => { const m = t.getScreenCTM(); return [parseFloat(getComputedStyle(t).fontSize)*Math.hypot(m.a, m.b), t.textContent.trim()]; }).filter(x => x[0] < 12).sort((a, b) => a[0] - b[0]);
        if(tiny.length) out.push(`small numbers in the drawing (${tiny[0][0].toFixed(1)} px): ${tiny[0][1]}`);
        if(asks.length > 1) out.push(`${asks.length} question marks: ` + asks.map(nm).join(' '));
        return { over:hi, out:[...new Set(out)] }; };
      // the darkest and the lightest of what can be behind the page: the landscape of this lesson
      const cv = document.createElement('canvas').getContext('2d', { willReadFrequently:true }); cv.canvas.width = cv.canvas.height = 1; const memo = {};
      const px = (c, on) => memo[c + on] || (cv.fillStyle = on, cv.fillRect(0, 0, 1, 1), cv.fillStyle = c, cv.fillRect(0, 0, 1, 1), memo[c + on] = `rgb(${[...cv.getImageData(0, 0, 1, 1).data].slice(0, 3)})`);
      const lum = c => { const [r, g, b] = c.match(/\d+/g).map(v => { v /= 255; return v <= .03928 ? v/12.92 : ((v + .055)/1.055)**2.4; }); return .2126*r + .7152*g + .0722*b; }, ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05)/(Math.min(x, y) + .05); };
      dim = () => { const out = [], k = SC_LOOK[SCENE.look], SKY = [...k.sky, ...k.mid, ...k.near, k.fg];
        const walk = document.createTreeWalker(document.getElementById('stage'), NodeFilter.SHOW_TEXT); for(let t = walk.nextNode(); t; t = walk.nextNode()){ const e = t.parentElement; if(!t.nodeValue.trim() || !/[\p{L}\d?%=+−×:<>]/u.test(t.nodeValue) || !seen(e) || e.closest('.spent,[disabled]')) continue; const svg = e.closest('svg');
          const chain = []; for(let n = svg ? svg.parentElement : e; n && n.id !== 'stage'; n = n.parentElement) chain.unshift(getComputedStyle(n)); if(getComputedStyle(e).visibility === 'hidden') continue; let worst = 99;
          for(const s of chain.some(c => /rgb\(/.test(c.backgroundColor)) ? [SKY[0]] : SKY){ let bg = s; for(const c of chain){ if(c.backgroundImage !== 'none'){ const m = c.backgroundImage.match(/rgba?\([^)]+\)/); if(m) bg = px(m[0], bg); } else bg = px(c.backgroundColor, bg); }
            const c = getComputedStyle(e); if(svg && (e.closest('.mat') || c.fill === 'rgb(255, 255, 255)' || e.matches('.vdigit'))) continue; worst = Math.min(worst, ratio(px(svg ? c.fill : c.color, bg), px(bg, bg))); }
          if(worst < 4.5) out.push(`"${t.nodeValue.trim().slice(0, 16)}" ${worst.toFixed(2)} in ${nm(e.closest('[class]'))}`); } return out; };
    });
    return p; };

  await Promise.all([0, 1].map(async lane => { for(const [i0, [name, w, h, sw, sh]] of SIZES.entries()){ if(i0%2 !== lane) continue; const p = await open(name, w, h, sw, sh), n = await p.evaluate(() => LIST.length);
    for(let i = 0; i < n; i += 9){ const res = await p.evaluate(async ([from, to, N, contrast, own, lane3]) => { const out = [], wait = ms => new Promise(r => setTimeout(r, ms)), frame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r)));
        for(const x of LIST.slice(from, to)) for(let k = 0; k < N; k++){ if(lane3 >= 0 && (LIST.indexOf(x) + (LIST.indexOf(x)/3 | 0) + lane3)%3) continue; const tag = x[2] + '@' + x[3], say = (state, rolls) => { settle(); const r = look(tag, rolls); if(own && contrast && !k) r.out.push(...dim().map(d => 'contrast: ' + d)); out.push([tag, state, r.over, r.out]); return r; };
          start(x, '', k); await frame(); settle(); const P = L.curP, st = document.getElementById('stage'), pad = () => { const d = document.querySelector('.numpad .key'); return d && Math.round(d.getBoundingClientRect().top); }; if(own) await frame(); say('');
          const top = pad(), bits = () => [...st.querySelectorAll('.mir,.vaskt,.bb.ask')].map(e => e.textContent).join('');
          if(own && /^(num|fields|frac)$/.test(P.type)){ if(st.querySelector('.dock .fbox') || !st.querySelector('.mexpr .fbox,.colv .fbox')) out.push([tag, '', 0, ['the answer is not typed in the exercise']]); if(bits()) out.push([tag, '', 0, ['the picture shows the missing number: ' + bits()]]); }
          // a hint, then a miss, then the solution
          if(L.pw && L.pw.hint){ L.pw.hint(); await frame(); say(' hint'); if(pad() !== top) out.push([tag, ' hint', 0, [`the keypad moved: ${top} > ${pad()}`]]); }
          if(P.type !== 'col'){ miss(); await wait(P.type === 'nl' || st.querySelector('.check') ? 30 : 10); miss(); await frame(); await frame(); say(' solution', true); const bs = [...st.querySelectorAll('.fbox .v')].map(v => v.textContent), q = [...st.querySelectorAll('.mexpr .qb,.fbox .v')].find(e => e.textContent === '?');
            if(own && (q || P.type === 'num' && bs[0] !== fmt(P.ans) || P.type === 'fields' && bs.join() !== P.fields.map(f => fmt(f.ans)).join() || P.type === 'frac' && !bs.length)) out.push([tag, ' solution', 0, [`the solution does not write the answer in the exercise: ${bs}`]]); }
          if(P.type === 'mc' && P.opts.length === 3 && !P.pics){ start(x, 'kick', k); await frame(); say(' kick'); }      // the same answers in a goal
          start(x, 'ex', k); await frame(); if(own) await frame(); say(' example', true); document.querySelector('#stage .btn-go').click(); await wait(20); for(let t = 0; t < 40 && !(L.curP && document.querySelector('#stage .dock .key,#stage .choice,#stage .nlwrap,#stage .pitch')); t++) await wait(20); await frame(); await frame(); say(' half'); const want = solStart(L.curP).length, got = document.querySelectorAll('.begun .sl').length; if(own && (want && !got || got < want && innerWidth > 390)) out.push([tag, ' half', 0, [`the half-solved start has ${got} lines, not ${want}`]]);
          if(x[3] === 2){ start(x, 'help', k); await frame(); if(own) await frame(); say(' help', true); } }
        return out; }, [i, Math.min(n, i + 9), N, /^(phone|side)$/.test(name), !OVER, ALL ? -1 : i0]);
      for(const [tag, state, hi, bad] of res){ const id = `${name} ${tag}${state}`; if(hi > 1) over[id] = Math.max(over[id] || 0, hi); if(!OVER) bad.forEach(m => fail(`${id}: ${m}`)); } }
    await p.context().close(); } }));

  // (d) the landscapes
  if(!OVER){ const p = await open('phone', 393, 851, 393, 851); (await p.evaluate(() => { const out = []; const T = ['mnum', 'maths', 'mmul', 'mgeo', 'mtime', 'mfrac', 'mwarm']; T.forEach(t => { if(!SC_LOOK[t]) out.push('no landscape: ' + t); });
      for(const g in MUNITS) for(const u of MUNITS[g]){ const id = lookOf({ kind:'mlearn', grade:+g, skill:u.skills[0], unit:u }), want = u.warm ? 'mwarm' : T.find(t => (SC_THEME[t] || '').split(' ').includes(u.id)); if(id !== want && id !== u.id) out.push(`${u.id}: the landscape is ${id}, not ${want}`); } return out; })).forEach(fail); await p.context().close(); }
  // (f) what is shown after an answer
  if(!OVER) for(const [name, w, h, sw, sh] of [['phone', 393, 851, 393, 851], ['side', 1180, 726, 1180, 820]]){ const p = await open(name, w, h, sw, sh); (await p.evaluate(async () => {
      const out = [], wait = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector('#stage ' + s), all = s => [...document.querySelectorAll('#stage ' + s)], box = e => e.getBoundingClientRect();
      const ex = async (s, l, k, ok) => { for(let j = k; j < k + 60; j++){ start(LIST.find(x => x[2] === s && x[3] === l), '', j); await wait(20); if(!ok || ok(L.curP)) return L.curP; } out.push(`no such exercise: ${s}@${l}`); return L.curP; };
      const key = t => all('.key').find(k => k.textContent === t), put = (c, v) => { $('.fbox.' + c).click(); for(let i = 0; i < 4; i++) key('⌫').click(); for(const d of String(v)) key(d).click(); }, check = async () => { $('.check').click(); await wait(30); };
      const red = () => all('.fbox').filter(b => b.matches('.bad:not(.right)')).map(b => b.className.match(/whole|num|den/)[0]).join(), frac = p => p.type === 'frac' && !/mixed|improper|simplest/.test(p.mode) && p.whole !== false && p.an < p.ad, before = () => box($('.fbox.whole')).right <= box($('.fbox.num')).left + 1;
      let P = await ex('g5.fracAS', 2, 0, frac); if(!$('.fbox.num.on')) out.push('a fraction does not start at its numerator'); if(!before()) out.push('the whole part is not on the left of its fraction');
      put('num', P.an + 1); put('den', P.ad); await check(); if(red() !== 'num') out.push('a wrong numerator: red is ' + red()); put('num', P.an); if(red()) out.push('red while it is being put right: ' + red()); await check(); if(red() || !$('.fbox.num.right')) out.push('red after the right answer: ' + red());
      P = await ex('g5.fracAS', 2, 7, p => frac(p) && p.an > 1); put('num', P.an); put('den', P.ad + 1); await check(); if(red() !== 'den') out.push('a wrong denominator: red is ' + red());
      P = await ex('g6.quot', 3, 0, p => p.an > p.ad && p.an % p.ad); if(!before()) out.push('a mixed number is written backwards'); put('whole', Math.floor(P.an/P.ad) + 1); put('num', P.an % P.ad); put('den', P.ad); await check(); if(red() !== 'whole') out.push('a wrong whole part: red is ' + red());
      for(const s of ['g1.tens', 'g1.add10']){ P = await ex(s, 3, 0, p => /^(\d+ \+ \?|\? \+ \d+) =/.test(p.expr || '')); const known = P.expr.match(/\d+/)[0], t = all('.mat.bar text').find(t => t.textContent === known), g = $('.mat.bar .mir'); if(!t || !g || +t.getAttribute('x') < +g.getAttribute('x') !== /^\d/.test(P.expr)) out.push(`the bar of ${P.expr}: its known part is on the wrong side`); }
      for(let k = 0; k < 6; k++) for(const s of ['g1.add10', 'g1.word']){ P = await ex(s, 1, k*9, p => /vdots/.test(p.vis || '')); const d = document.createElement('div'); d.innerHTML = P.vis; const n = [...d.querySelectorAll('.dg')].filter(g => !g.querySelector('.dg')).reduce((a, g) => a + (g.children.length || [...new Intl.Segmenter('en').segment(g.textContent)].length), 0), i = all('.vdots i'), art = i.filter(e => e.querySelector('svg')).length, x = d.querySelectorAll('.gone').length;
        if(i.length !== n || art && art !== n || all('.vdots i.gone').length !== x || i.some(e => !/\p{Extended_Pictographic}/u.test(e.textContent))) out.push(`${s}: ${i.length} things (${art} drawn, ${all('.vdots i.gone').length} crossed out), not ${n} (${x})`); }
      for(const [s, l] of [['g1.clock', 1], ['g2.time', 2], ['g4.cal', 2], ['g5.pct', 3], ['g1.shape', 3], ['g6.quot', 3], ['g4.comp', 2], ['g1.add20', 2]]){ await ex(s, l, 0); miss(); await wait(40); message('try', '<span class="big">💡</span><span>כמעט! הנה רמז</span>', 1600); await wait(30); settle(); const t = box(document.getElementById('toast'));
        for(const e of all('.bubble,.mhint,.choice,.key,.mexpr,.mvis,.mat')){ const r = box(e), x = Math.min(t.right, r.right) - Math.max(t.left, r.left), y = Math.min(t.bottom, r.bottom) - Math.max(t.top, r.top); if(getComputedStyle(e).visibility !== 'hidden' && x > 3 && y > 3){ out.push(`${s}@${l}: the message covers ${Math.round(y)} px of ${e.className}`); break; } } }
      return out; })).forEach(m => fail(name + ': ' + m)); await p.context().close(); }
  await browser.close();
  if(OVER){ console.log(JSON.stringify(over)); return; }
  // what may scroll: a long example or solution on a short phone (its button stays in view: math-lesson.js)
  for(const [k, v] of Object.entries(over)){ const [size, , state] = k.split(' '); if(/^(small|s360)$/.test(size) && /^(example|solution|help)$/.test(state)) continue; fail(`${k}: ${v} px have to be scrolled`); }
  errs.sort().forEach(e => console.log('X ' + e)); console.log(errs.length ? `scenes-maths: ${errs.length} problems` : 'scenes-maths ok'); process.exit(errs.length ? 1 : 0);
})();
