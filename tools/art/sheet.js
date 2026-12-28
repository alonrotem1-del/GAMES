/* Contact sheets for the drawings and the landscapes of the lessons (robi/art-*.js, robi/looks-*.js), made by the game itself.
     node tools/art/sheet.js <word word ... | pack | --all> --out file.png [--names off]
        every drawing three times: in its frame at 220 px, at 96 px, and with no frame at 64 px (as in a bubble). The two approved animals come first,
        to compare with. A pack: animals home people doing things signs (what the file registers now, or "missing" words with --todo).
        A key is a word ("dog", "ice cream"), a sentence's id (iam-4), a name of PIC_EMO, or a composed picture: "cat:on:box", "apple*3"
        --names off: numbers in place of names, in a mixed order, with the key in <file>.key.txt beside it (for a blind naming test; then the two animals are left out)
     node tools/art/sheet.js --look <world id | maths unit id | tower | review> --out file.png [--kind listen]
        a real lesson of that world on a phone (393x851), an upright iPad (820x1086) and a sideways one (1180x726), side by side
     node tools/art/sheet.js --list [pack]
        the pictures the lessons need: which have a drawing and which still show their emoji
   Needs playwright, as the tests do (tests/README.md). ROBI_DIR: another copy of the game */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ROBI = path.resolve(process.env.ROBI_DIR || path.join(__dirname, '..', '..', 'robi')), GAME = 'file://' + ROBI + '/index.html';
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); if(i < 0) return d; const v = args[i+1]; args.splice(i, 2); return v; }, flag = n => { const i = args.indexOf('--' + n); if(i < 0) return false; args.splice(i, 1); return true; };
const out = opt('out'), names = opt('names', 'on'), look = opt('look'), kind = opt('kind', 'listen'), all = flag('all'), list = flag('list');
const PACKS = ['animals', 'home', 'people', 'doing', 'things', 'signs'], REF = ['dog', 'cat'];
const packKeys = f => { const at = {}; require('vm').runInNewContext(fs.readFileSync(path.join(ROBI, `art-${f}.js`), 'utf8'), new Proxy({ Object, Math, WORD_ART:at }, { has:() => true, get:(o, k) => k in o ? o[k] : k === Symbol.unscopables ? undefined : new Proxy(function(){}, { get:() => () => '', apply:() => '' }) })); return Object.keys(at); };
const die = m => { console.error(m); process.exit(2); };
if(!list && !out) die('give --out file.png (and words, a pack, --all, or --look <world>)');

(async () => {
  const browser = await chromium.launch();
  const open = async (w, h, sw, sh, dsf) => { const c = await browser.newContext({ viewport:{ width:w, height:h }, screen:{ width:sw || w, height:sh || h }, deviceScaleFactor:dsf || 1, isMobile:!!sw, hasTouch:!!sw, reducedMotion:'reduce' }), p = await c.newPage();
    p.on('pageerror', e => { console.error('page error: ' + e.message); process.exitCode = 1; }); p.on('console', m => { if(m.type() === 'error' && /^drawing/.test(m.text())){ console.error(m.text()); process.exitCode = 1; } });
    await p.goto(GAME); await p.waitForTimeout(250);
    await p.evaluate(() => { localStorage.clear(); const q = newProfile({ name:'x', gender:'f', grade:5, stars:90, tips:{ tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true, v143:true, cele:true, chooser:true, flip:true } });
      q.tips = Object.assign({}, q.tips, coachMarks()); q.power = { hint:3, half:2, double:1 }; STORE = { profiles:[q], cur:q.id }; S = q; save(); EX.zz = () => {}; window.speechSynthesis && (speechSynthesis.speak = () => {}); });
    return p; };

  if(list){ const p = await open(400, 400), rows = await p.evaluate(() => { const o = [], add = (k, e, where, sc) => { const b = !sc && scKey({ id:k, e }); o.push([k, e, where, hasKey(WORD_ART, k) ? 'drawn' : sc ? 'composed' : b ? 'word' : '-', b]); };      // word: a sentence that shows the drawing of its emoji's word
      ALLWORDS.forEach(w => add(w.en, w.e, (w.lvl > 1 ? 'level 2 ' : 'level 1 ') + unitOf(w).id)); Object.values(LETTERS).forEach(l => { if(!WORDMAP.has(l[0])) add(l[0], l[1], 'letters'); });
      S3MAP.forEach(s => add(s.id, s.sc ? s.sc.join(' ') : s.cnt ? s.cnt.join(' x ') : s.e, `level 3 ${s.u.id}: ${s.en}`, s.sc || s.cnt)); return o; });
    const by = {}; PACKS.forEach(f => packKeys(f).forEach(k => by[k] = f)); const want = args[0];
    rows.filter(r => !want || by[r[0]] === want).forEach(r => console.log(`${r[3].padEnd(9)}${(by[r[0]] || by[r[4]] || '').padEnd(9)}${r[0].padEnd(12)}${r[1]}  ${r[2]}`));
    console.log(`${rows.filter(r => r[3] === 'drawn').length} drawn, ${rows.filter(r => r[3] === 'word').length} with the drawing of their word, ${rows.filter(r => r[3] === '-').length} still an emoji, ${rows.filter(r => r[3] === 'composed').length} composed from their parts`); await browser.close(); return; }

  const file = path.resolve(out); fs.mkdirSync(path.dirname(file), { recursive:true });
  if(look){ const shots = [];
    for(const [w, h, sw, sh] of [[393, 851, 393, 851], [820, 1086, 820, 1180], [1180, 726, 1180, 820]]){ const p = await open(w, h, sw, sh);
      const got = await p.evaluate(([id, kind]) => { const H = { finish:() => {}, back:() => {}, restart:() => {} }, go = (n, it) => { L = null; runLesson(n, [it, { t:'zz' }], H); return SCENE && SCENE.look; };
        for(const g in MUNITS) for(const u of MUNITS[g]) if(u.id === id) return go({ id:'t', kind:'mlearn', grade:+g, skill:u.skills[0], unit:u }, { t:'math', skill:u.skills[0], lvl:2, lo:1, key:'k' });
        if(id === 'tower') return go(Object.assign({}, PLACE_NODE), { t:'listen4', w:WORDMAP.get('dog'), prefer:UNITS[2].words, noStar:true });
        const n = [...PATH, ...PATH2, ...PATH3].find(n => n.id === id || (n.kind === 'learn' && unitOf(n).id === id) || n.kind === id); if(!n) return 'no world ' + id;
        const u = unitOf(n), W = n.kind === 'snd' ? SND[n.group].words.map(e => WORDMAP.get(e)).filter(Boolean) : u.words, s = W[0].kind === 's';
        return go(n, s ? { t:'listen', w:W[0], opts:picOpts(W[0]) } : { t:kind, w:W[0], words:W.slice(0, 4), prefer:W }); }, [look, kind]);
      if(/^no /.test(got || 'no scene')) die(got || 'no scene'); console.log(`${w}x${h}: the landscape "${got}"`);
      await p.waitForTimeout(500); shots.push([w, h, (await p.screenshot()).toString('base64')]); await p.context().close(); }
    const p = await (await browser.newContext({ viewport:{ width:1720, height:756 } })).newPage();
    await p.setContent(`<body style="margin:12px;display:flex;gap:14px;align-items:flex-start;background:#fff">${shots.map(([w, h, b]) => `<img src="data:image/png;base64,${b}" height="${w > h ? 480 : 730}">`).join('')}`);
    await p.waitForTimeout(150); await p.screenshot({ path:file }); console.log(file); await browser.close(); return; }

  const p = await open(1240, 800);
  let keys = all ? null : args.length === 1 && PACKS.includes(args[0]) ? packKeys(args[0]) : args;
  if(!keys) keys = await p.evaluate(() => Object.keys(WORD_ART)); if(!keys.length) die('nothing to draw');
  const blind = names === 'off'; let order = keys.slice(); if(blind){ let x = 7; order = order.map(k => [(x = (x*48271) % 2147483647), k]).sort((a, b) => a[0] - b[0]).map(a => a[1]); } else order = [...REF, ...order.filter(k => !REF.includes(k))];
  const bad = await p.evaluate(([order, blind]) => { SCENE = { look:'x', kind:'eng' }; const bad = [], emo = k => { const w = WORDMAP.get(k) || S3MAP.get(k); return w ? w.e : (Object.values(LETTERS).find(l => l[0] === k) || [])[1] || Object.keys(PIC_EMO).find(e => PIC_EMO[e] === k) || '❔'; };
    const of = k => { const r = k.split(':'), n = k.split('*'); if(r.length === 3) return { e:SC(emo(r[0]), r[1], emo(r[2])) }; if(n.length === 2) return { e:CNT(emo(n[0]), +n[1]) }; if(!hasKey(WORD_ART, k)) bad.push('no drawing: ' + k); return { en:k, id:k, e:emo(k) }; };
    document.body.innerHTML = `<div id="sheet" dir="ltr" style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding:16px;background:#2c8f72;width:1240px;box-sizing:border-box;position:absolute;inset:0 auto auto 0">${order.map((k, i) => { const w = of(k), f = (s, r) => `<span style="width:${s}px;height:${s}px;background:#fffaf0;border-radius:${r}px;padding:${Math.round(s*.032)}px;box-sizing:border-box;flex:none">${scenePic(w)}</span>`;
      return `<div style="display:flex;gap:10px;align-items:flex-end">${f(220, 30)}<div style="display:flex;flex-direction:column;gap:8px;align-items:center;color:#fff;font:700 19px sans-serif;max-width:120px;text-align:center"><span>${blind ? i + 1 : esc(k)}</span>${f(96, 18)}<span style="width:76px;height:76px;border-radius:50%;background:rgba(200,234,250,.95);display:grid;place-items:center">${/^<svg/.test(scenePic(w, true)) ? scenePic(w, true).replace('class="pcb"', 'width="64" height="64"') : `<b style="font-size:46px;font-weight:400">${w.e}</b>`}</span></div></div>`; }).join('')}</div>`;
    document.documentElement.style.cssText = document.body.style.cssText = 'height:auto;overflow:visible;background:#2c8f72'; return bad; }, [order, blind]);
  bad.forEach(m => { console.error(m); process.exitCode = 1; }); await p.waitForTimeout(150); await p.locator('#sheet').screenshot({ path:file }); console.log(file);
  if(blind){ const kf = file.replace(/\.png$/, '') + '.key.txt'; fs.writeFileSync(kf, order.map((k, i) => `${i + 1} ${k}`).join('\n') + '\n'); console.log(kf); }
  const size = await p.evaluate(ks => ks.filter(k => hasKey(WORD_ART, k)).map(k => [k, WORD_ART[k]().length]), keys); size.filter(s => s[1] > 3500).forEach(s => console.log(`${s[0]}: ${s[1]} characters, over the budget (GUIDE: about 2500)`));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
