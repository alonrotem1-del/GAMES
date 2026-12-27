/* Lists everything of the game's Hebrew speech that is recorded, by asking the game itself, and writes tools/voice/he/phrases-he.json:
     { "<sentence>": { area, input, src },                                    a sentence, recorded whole
       "n|<id>|M":   { kind:'num', area, input, ipa, take:'M'|'F'|'Q', src }, a number unit (docs/math-voice/plan.md §2.2)
       "x|<words>":  { kind:'frag', area, input, tpl:{ text, i0, i1 }, src } }  a fragment: the words between the numbers of a maths sentence

   A sentence key is a sentence exactly as the game's own heParts() (core.js) cuts a line, so a line plays from the recordings only when every one
   of its keys is recorded (or, in maths, stitched from parts). area is the pack it goes in: t (the tour, tips and gift lines), c (every other fixed
   line: first-time coaching, instruction bubbles, arenas, lock messages, the paid and gold sheets, "נושא חדש:" and the skill names, the warm-up
   lines, the voice test), m1..m6 (maths sentences and fragments of that grade), d1 / d2 (number units first used in grades 1-2 / in grades 3-6 or
   never). A sentence or fragment of several areas goes in the first of t, c, m1..m6. input is what the voice model reads: fixes-he.json if it has
   the key, else the line's own vowel-marked words if it had them, else the words the device voice gets (core.js heDev: π and unit abbreviations
   in words), else the key.
   - Number units: every key of the game's heNumVocab() (vocabulary closure: every unit its speller can make, not only the ones sampled), with
     the IPA of tools/voice/he/numbers-he.json (its "ipa", else its "ipa_g2p"; a unit missing there is an error).
   - Fragments: every x| clip id the maths walk meets, with a template sentence to cut it from (tpl): the shortest real sentence it was met in,
     its numbers replaced by a carrier word (תשעה / תשע with the number's prefix letter), so the cut after a fragment meets the stop of ת;
     i0..i1 are the fragment's words in it.

   What is walked, for a boy and a girl: tourLines (every value of a counted line) and tourSteps in all modes, coachLines (sp || t), the
   real instruction bubbles of every English exercise and arena and of Robi's tower's cards (window.prompt is wrapped), the flip line of the real pack and card overlays,
   the real locked map stages, the paid and gold sheets, a real level-up in English (the last stage of level 1), the worked example's lines
   for every skill, the warm-up's end lines and the voice test (all in the game page). Maths (in node, tests/lib/engine.js: the game's own
   math.js and maths speech): every skill and level a grade plays (its warm-up skills at their levels), both genders, walked like
   tests/math-voice.js: every choice path of the generator up to CAP, then N game draws and N edge draws; each problem's eight speech paths
   (mathSays: q, qtap, hint, colhint, answer, example, opts, begun). A sentence with no number (u null) is a sentence key; the units and fragments of the
   others are part keys.

   Usage (the tests folder's Playwright):
     cd tests && node ../tools/voice/he/collect-he.js                       -> writes phrases-he.json
     cd tests && node ../tools/voice/he/collect-he.js --check ../robi/voice/he.js   -> exit 1 and list what he.js lacks
     cd tests && node ../tools/voice/he/collect-he.js --list --n 1           -> writes nothing, prints every sentence key as a JSON array (the tests)
     cd tests && node ../tools/voice/he/collect-he.js --parts               -> writes nothing, prints every part key as a JSON array
     cd tests && node ../tools/voice/he/collect-he.js --lines FILE [--nlines 600]   -> writes nothing else: a stratified sample of maths lines
                                                                                    (every skill × level, kinds in turn, and the 8 prototype lines)
   --check: with a he.js that has a "parts" table (the stitched maths voice), every sentence key, every part key and every maths line the walk
   met must be recorded or plannable (hePlan's rule: a whole take, or every clip of the sentence in parts); without one (the voice before
   numbers were recorded), the sentences of lines with no number (what plays from the recordings there), and the rest is listed as to record.
   Options: --n N   game draws and edge draws per skill, level and gender (default 500; the walk's CAP is 20 N); the same N gives the same lists */
const fs = require('fs'), path = require('path'), vm = require('vm');
const pw = (() => { for(const p of [path.join(__dirname, '..', '..', '..', 'tests'), '/opt/node-tools/node_modules', '/usr/local/lib/node_modules_global']){
  try{ return require(require.resolve('playwright', { paths:[p] })); }catch(e){} } return require('playwright'); })();
const ENG = require(path.join(__dirname, '..', '..', '..', 'tests', 'lib', 'engine.js'));
const ROBI = path.join(__dirname, '..', '..', '..', 'robi');
const OUT = path.join(__dirname, 'phrases-he.json');
const FIXES = path.join(__dirname, 'fixes-he.json');
const NUMBERS = path.join(__dirname, 'numbers-he.json');
const AREAS = ['t', 'c', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'd1', 'd2'];
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const N = +(arg('--n') || 500), CAP = 20 * N, CHECK = arg('--check'), LIST = process.argv.includes('--list'), PARTS = process.argv.includes('--parts');
const LINES = arg('--lines'), NLINES = +(arg('--nlines') || 600);

/* ---------- inside the game: the fixed lines ---------- */
async function walkStatic(page){
  return page.evaluate(async () => {
    const out = [], NAME = 'ZZQX';
    const add = (fam, id, raw) => { if(raw != null && String(raw).trim() !== '') out.push({ fam, id, raw:String(raw) }); };
    const rng = (a, b) => Array.from({ length:b - a + 1 }, (_, i) => a + i);
    const spokenSince = n => window.__spoken.slice(n).filter(x => /^he/.test(x.lang)).map(x => x.text);
    const tick = ms => new Promise(r => setTimeout(r, ms || 30));
    const fresh = (g, extra) => { S = Object.assign(newProfile({ name:NAME, gender:g, grade:3, fav:'ball', tips:{ v143:true },
      settings:Object.assign(newProfile().settings, { heAudio:true }) }), extra || {}); STORE = { profiles:[S], cur:S.id }; L = null; return S; };
    const closeAll = () => document.querySelectorAll('.overlay').forEach(o => o.remove());
    const TIPKEYS = ['offer','match5','match5Hub','team0','teamN','team5','played','slimeTip','petTip','crea','mtabs'];
    for(const g of ['m', 'f']){
      fresh(g);
      /* the tour's lines and the tips: a counted line, every value it can take */
      for(const [k, v] of Object.entries(tourLines())){
        const fam = TIPKEYS.includes(k) ? 'tip' : /^gift/.test(k) ? 'gift' : 'tour';
        if(k === 'gift') continue;                                         // never used by the game
        if(typeof v === 'function'){
          const ns = k === 'teamN' ? rng(1, MATCH_MIN - 1) : k === 'giftStars' ? rng(1, MIX_COST) : rng(1, 4);
          ns.forEach(n => add(fam, k + '.' + n, v(n)));
        } else add(fam, k, v);
      }
      /* the tour's steps in every mode and state (a step may join two lines) */
      for(const st of [{ stars:0, pet:null, done:{}, total:0 }, { stars:999, pet:{ k:'cat', st:0 }, done:{ x:true }, total:9 }])
        for(const mode of ['first', 'shop', 'replay', 'short']){
          fresh(g, st);
          try{ tourSteps(mode).forEach(s => add('tour', s.id, s.sp || s.t)); }catch(e){ add('ERROR', 'tourSteps ' + mode, e.message); }
        }
      fresh(g);
      /* first-time explanations: what is spoken is sp || t (mexample and flip are said inside other lines, below) */
      const C = coachLines();
      for(const [k, v] of Object.entries(C)){
        const l = typeof v === 'string' ? { t:v } : v, base = k.split('.')[0];
        if(base === 'mexample' || base === 'flip') continue;
        add('coach', k, l.sp || l.t);
        if(l.sp) add('coach', k + '.shown', l.t);                         // a tap on the bubble before cue() read it: the shown words
      }
      /* the first card flip: the overlay's own line */
      for(const one of [false, true]){
        fresh(g, { stars:999 }); const n0 = window.__spoken.length;
        try{ if(one) revealCard(CARDS.find(c => !c.leg) || CARDS[0], () => {}); else openPack(false, () => {}, SERIES[0].id); }catch(e){ add('ERROR', 'flip', e.message); }
        await tick(60);
        spokenSince(n0).forEach(t => add('coach', one ? 'flip.1' : 'flip', t));
        closeAll();
      }
      /* the English instruction bubbles: every prompt() of the real exercises */
      fresh(g); S.tips = Object.assign({ v143:true }, coachMarks());
      const real = window.prompt, calls = [];
      window.prompt = function(heText, enText, c){ calls.push({ heText, enText, c, ty:window.__ex }); return real.apply(this, arguments); };
      try{
        window.__ex = 'lesson-start'; runEnglish(PATH[0]); await tick(50); calls.length = 0;
        const st = () => document.getElementById('stage'), W0 = ALLWORDS[0], wq = ALLWORDS.find(w => unitOf(w).q) || W0, wt = ALLWORDS.find(w => unitOf(w).tpr) || W0;
        const items = [ ['intro', { t:'intro', words:[W0, ALLWORDS[1]] }], ['abcintro', { t:'abcintro', letters:['A', 'X'] }], ['listen', { t:'listen', w:W0 }],
          ['listen4', { t:'listen4', w:W0 }], ['picword', { t:'picword', w:W0 }], ['bubbles', { t:'bubbles', w:W0 }], ['yesno', { t:'yesno', w:wq }],
          ['memory', { t:'memory', words:[W0, ALLWORDS[1], ALLWORDS[2]] }], ['memory.abc', { t:'memory', letters:['A', 'B', 'C'] }], ['robot', { t:'robot', w:wt }],
          ['speak', { t:'speak', w:W0 }], ['letterListen', { t:'letterListen', L:'A', pool:['A','B','C'] }], ['letterPic', { t:'letterPic', L:'A', pool:['A','B','C'] }],
          ['letterPic.x', { t:'letterPic', L:'X', pool:['X','B','C'] }],
          ['placeintro', { t:'placeintro' }], ['floor', { t:'floor', n:2 }] ];      // Robi's tower (english-levels.js): its first card and the card between floors
        for(const [name, it] of items){
          if(!EX[it.t]) continue;
          window.__ex = name; st().innerHTML = '';
          try{ EX[it.t](st(), it, () => {}); }catch(e){ add('ERROR', 'EX ' + name, e.message); }
          if(/intro$/.test(name)){ const nb = st().querySelector('.btn-go'); if(nb){ window.__ex = name + '.next'; nb.click(); } }
          await tick(20);
        }
        for(const fav of Object.keys(ARENAS)){ S.fav = fav; window.__ex = 'kick.' + fav; st().innerHTML = ''; try{ EX.kick(st(), { t:'kick', w:W0 }, () => {}); }catch(e){ add('ERROR', 'kick', e.message); } }
        S.fav = 'ball';
        /* the other levels (english-levels.js): every stage's real lesson, one item of each kind of screen (a sounds stage's intro: each group's own
           first card; listen: also with two look-alike words; read: a word, a sentence or a story's question; intro: words or sentences; yes/no:
           a question, or a sentence true or false for its picture or its story) */
        const done1 = new Set();
        for(const lv of Object.keys(typeof LEVELS === 'object' ? LEVELS : {}).filter(k => +k > 1))
          for(const n of LEVELS[lv].path){
            let items = []; try{ items = buildItems(n); }catch(e){ add('ERROR', 'build ' + n.id, e.message); }
            for(const it of items){
              const sig = [it.t, it.snd, it.pair ? 1 : '', it.text || (it.w && it.w.kind === 's') || (it.words && it.words[0] && it.words[0].kind === 's') ? 's' : '',
                it.ask ? 'a' : '', it.tf ? 'tf' : '', it.story != null && it.t !== 'story' ? 'st' : ''].join('|');      // level 3: a sentence's intro, true or false (a picture's, a story's)
              if(done1.has(sig) || !EX[it.t]) continue; done1.add(sig);
              window.__ex = `L${lv} ${n.id} ${sig}`; st().innerHTML = '';
              try{ EX[it.t](st(), it, () => {}); }catch(e){ add('ERROR', 'EX ' + sig, e.message); }
              if(/intro$/.test(it.t)){ const nb = st().querySelector('.btn-go'); if(nb){ window.__ex += '.next'; nb.click(); } }
              await tick(20);
            }
          }
      }finally{ window.prompt = real; }
      calls.forEach(c => { add('bubble', c.ty, c.c ? (c.c.sp || c.c.t) : c.heText); if(c.c && c.c.sp) add('bubble', c.ty + '.shown', c.c.t); });
      hush(); L = null;
      /* the worked example: "נושא חדש: <skill>" (+ its first-time line), and a tap on its bubble */
      fresh(g);
      const mex = coachLines().mexample, MEX = typeof mex === 'string' ? mex : (mex.sp || mex.t);
      for(const [id, sk] of Object.entries(SK)){
        const dot = /[?!.]$/.test(sk.name) ? '' : '.';
        add('example', id, `נושא חדש: ${sk.name}`);
        add('example', id + '.first', `נושא חדש: ${sk.name}${dot} ${MEX}`);
        add('example', id + '.tap', `נושא חדש: <b>${sk.name}</b>${dot} קודם דוגמה פתורה 👀`);
      }
      add('example', 'step', 'יופי! זאת דוגמה פתורה.');      // (the next level's example, after right answers: math.js EX.mexample)
      add('example', 'again', `בוא${S.gender==='f'?'י':''} נסתכל שוב על דוגמה פתורה 👀 זה עוזר!`);
      add('hint', 'fallback', heMathText(`<b>💡 רמז:</b> קוראים שוב את השאלה לאט.`));
    }
    /* lock messages, the sheets, caught at the speech engine */
    for(const g of ['m', 'f']){
      fresh(g);
      const said = (fam, id, f) => { const n0 = window.__spoken.length; try{ f(); }catch(e){ add('ERROR', fam, e.message); } return () => spokenSince(n0).forEach(t => add(fam, id, t)); };
      const clickLocks = (fam, id) => document.querySelectorAll('#map .wnode.lock').forEach(b => { const n0 = window.__spoken.length; b.click(); spokenSince(n0).forEach(t => add(fam, id, t)); });
      for(const gr of [1, 2, 3, 4, 5, 6]){ fresh(g, { grade:gr }); try{ mathMap(gr); }catch(e){} clickLocks('lock', 'math'); closeAll(); }
      fresh(g, { grade:4 }); mathPath(4).filter(n => n.track==='warm').slice(0, 4).forEach(n => S.math.done[n.id] = true);
      try{ mathMap(4); }catch(e){} clickLocks('lock', 'math.warm'); closeAll();
      fresh(g, { grade:2 }); try{ englishMap(); }catch(e){} clickLocks('lock', 'english'); closeAll();      // (grade 2: in grade 3 and up, Robi's tower opens first)
      fresh(g); let done = said('sheet', 'paid', () => paidSheet()); await tick(20); done(); closeAll();
      fresh(g); done = said('sheet', 'gold', () => goldSheet(() => {})); await tick(20); done(); closeAll();
      done = said('sheet', 'gold.again', () => goldSheet(() => {})); await tick(20); done(); closeAll();
      /* the level-up (english.js englishFinish): the last stage of level 1 finished, said after "You did it!" */
      fresh(g, { tips:Object.assign({ v143:true, tour:true, gift:true }, coachMarks()) }); PATH.slice(0, -1).forEach(n => S.done[n.id] = true);
      done = said('levelup', 'news', () => { runEnglish(PATH[PATH.length - 1]); englishFinish(L); }); await tick(2500); done(); closeAll(); L = null;
      hush();
    }
    /* the end of the warm-up (math.js mathFinish: said), its three spoken forms */
    const src = String(typeof mathFinish === 'function' ? mathFinish : '');
    [0, 1].forEach(fin => [0, 1].forEach(now => { if(!(now || fin)) return;
      add('warmup', 'done', !now ? 'סיימת את כל החימום!' : `${fin ? 'סיימת את החימום!' : 'כל הכבוד על החימום!'} עכשיו נפתחו שני מסלולים: מספרים, וצורות ומדידות.`); }));
    add('voicetest', 'test', 'שלום! אני רובי.');
    return { out, nameSeen:out.filter(x => x.raw.includes(NAME)).length, warmSrcOk:/סיימת את כל החימום!/.test(src) && /מספרים, וצורות ומדידות\./.test(src) };
  });
}

/* ---------- maths, in node: the game's own generators and speech (tests/lib/engine.js), walked like tests/math-voice.js ---------- */
const NUMRUN = k => k[0] === 'n' && !/^n\|w:/.test(k);      // a number unit (a sign word, n|w:, is a word of the sentence)
// a run of number units is said in the template as one carrier word: תשעה before a masculine noun of the speller's table (HEN.N), or after
// a masculine unit; else תשע
const MASC = /^n\|(m|m\.u|p\.[^:|]+\.m|pi|mil|mil\.u|c(\.u)?:שני|pv(\.u)?:שלמים|frn:[234]|fr(\.u)?:(2\/3|3\/4)|fr\.c(\.u)?)[:|]/;
const leadOf = k => { const m = /^n\|p\.(ב|ל|מ|ה|ומ)[.:]/.exec(k); return m ? m[1] : /^n\|[^|:]*\.u[:|]/.test(k) ? 'ו' : ''; };
const END = /[.?!:;…]$/;
/* the template sentence of a fragment: its sentence (u) with every run of number units said as one carrier word; i0..i1 its words */
function template(E, u, j, t){
  const w = []; let i0 = -1, i1 = -1;
  for(let i = 0; i < u.length;){
    const k = u[i];
    if(k === ','){ if(w.length && !/[,.?!:;…]$/.test(w[w.length - 1])) w[w.length - 1] += ','; i++; continue; }
    if(NUMRUN(k)){ let e = i; while(e + 1 < u.length && NUMRUN(u[e + 1])) e++;
      const nx = e + 1 < u.length && u[e + 1][0] === 'x' ? E.heUnitText(u[e + 1]).split(/\s+/)[0].replace(/[.,?!:;…]+$/, '') : '';
      const g = Object.prototype.hasOwnProperty.call(E.HEN.N, nx) ? E.HEN.N[nx].g : MASC.test(u[e]) ? 'm' : 'f';
      w.push(leadOf(u[i]) + (g === 'm' ? 'תשעה' : 'תשע')); i = e + 1; continue; }
    const ws = E.heUnitText(k).split(/\s+/).filter(Boolean);
    if(i === j){ i0 = w.length; i1 = i0 + ws.length; }
    w.push(...ws); i++;
  }
  if(!END.test(w[w.length - 1])) w[w.length - 1] += END.test(t) ? t.slice(-1) : '.';
  return { text:w.join(' '), i0, i1 };
}
const PROTO = E => [      // the 8 lines of the listening prototype (docs/math-voice/prototype.md; tests/he-say.js)
  `לדני היו 13 תפוחים. הוא נתן לחברים ${E.N(5, 'תפוחים')}. כמה תפוחים נשארו לו?`, '6 מאות, 1 עשרות ו-6 אחדות. איזה מספר זה?', 'התשובה: 616',
  'השעה 7:55. כמה דקות נשארו עד 8:00?', 'מהי ספרת הרבבות במספר 316,629?', `<b>💡 רמז:</b> ${E.FR(3, 2)} = ${E.MX(1, 1, 2)}. מוצאים קודם את השלמים.`,
  'קנית משהו ב-12.30 ₪ ושילמת 20 ₪. כמה עודף תקבל?', 'קוטר המעגל 6 ס״מ. מה ההיקף? (π ≈ 3.14) התשובה: 18.84 ס״מ'];

/* every skill and level a grade plays, both genders: each problem's eight speech paths. plan(say) -> null or why the line cannot be played */
function walkMath(plan){
  const E = ENG.load(), jobs = new Map();
  for(const g of [1, 2, 3, 4, 5, 6]) E.MUNITS[g].forEach(u => u.skills.forEach(s => { const [lo, hi] = u.warm ? u.lv[s] : [1, 3];
    for(let l = lo; l <= hi; l++){ const k = s + '|' + l; jobs.set(k, (jobs.get(k) || 0) | 1 << g); } }));
  const sents = new Map(), nums = new Map(), frags = new Map(), bad = [], unplanned = new Map(), cands = new Map(), planned = new Set();
  let problems = 0, says = 0, lines = 0, stitched = 0;
  const low = m => Math.log2(m & -m);
  const keyOf = (p, id) => [/^g[12]\./.test(id) ? E.solStart(p).join('|') : '', p.q, p.hint || '', E.ansHTML(p), p.type, p.expr ? 1 : 0, p.pics ? 1 : 0, p.type === 'col' ? `${p.a}${p.op}${p.b}` : p.type === 'mc' && !p.pics ? p.opts.slice().sort().join('|') : ''].join('\u0001');
  const say1 = (s, mask, src, where, mode) => {
    says++;
    if(!s.ok){ bad.push(`${where}: cannot be said: ${s.text}`); return; }
    const plain = s.sents.every(x => !x.u); lines++;
    s.sents.forEach(x => {
      if(!x.u){ const e = sents.get(x.t); if(e){ e.mask |= mask; e.plain = e.plain || plain; } else sents.set(x.t, { mask, src, plain }); return; }
      stitched++;
      x.u.forEach((k, j) => {
        if(k[0] === 'n'){ const e = nums.get(k); if(e) e.mask |= mask; else nums.set(k, { mask, src }); }
        else if(k[0] === 'x'){ let e = frags.get(k); if(!e) frags.set(k, e = { mask:0, src, best:null }); e.mask |= mask;
          const sc = [x.u.length, x.t.length, x.t]; if(!e.best || sc[0] < e.best.sc[0] || sc[0] === e.best.sc[0] && (sc[1] < e.best.sc[1] || sc[1] === e.best.sc[1] && sc[2] < e.best.sc[2])) e.best = { sc, u:x.u, j, t:x.t }; }
      });
    });
    if(plan){ const sig = s.text + '\u0001' + s.sents.map(x => x.u ? x.u.join(' ') : '').join('\u0001');
      if(!planned.has(sig)){ planned.add(sig); const why = plan(s); if(why && !unplanned.has(s.text)) unplanned.set(s.text, `${where}: ${why}: ${s.text}`); } }
  };
  for(const [job, mask] of jobs){
    const [id, ls] = job.split('|'), l = +ls, seen = new Set();
    const one = (p, g, mode) => { const k = keyOf(p, id); if(seen.has(k)) return; seen.add(k); problems++;
      const S = E.mathSays(p, id);
      [['q', S.q], ['qtap', S.qtap], ['hint', S.hint], ['answer', S.answer], ['example', S.example], ...(S.colhint || []).map(s => ['colhint', s]), ...(S.opts || []).map(s => ['opts', s]), ...(S.begun || []).map(s => ['begun', s])].forEach(([kind, s]) => {
        if(!s) return; say1(s, mask, `math:${id}.${kind}`, `${id} L${l} ${g} ${kind}`, mode);
        if(s.ok && s.sents.some(x => x.u)){ const ck = `${job}|${kind}`; if(!cands.has(ck) || mode === 'rand' && cands.get(ck).mode !== 'rand')
          cands.set(ck, { id, l, g, kind, mode, grade:low(mask), text:s.text, sents:s.sents, screen:E.cleanHe(kind === 'answer' ? 'התשובה: ' + E.ansHTML(p) : p.q) }); } });
    };
    for(const g of ['m', 'f']){
      E.setGender(g);
      E.setMode('dfs'); E.dfsReset(); let n = 0;
      for(;;){ E.dfsStart(); let p = null; try{ p = E.SK[id].gen(l); }catch(e){ if(!E.isPrune(e)) throw e; } if(p) one(p, g, 'walk'); if(++n >= CAP || !E.dfsNext()) break; }
      for(const [mode, k] of [['rand', N], ['edge', N]]){ E.setMode(mode, ENG.prng(ENG.seedOf(`${id}|${l}|${g}|${mode}`)));
        for(let i = 0; i < k; i++){ let p; try{ p = E.SK[id].gen(l); }catch(e){ if(!E.isPrune(e)) throw e; continue; } one(p, g, mode); } }
    }
  }
  E.setMode('rand', Math.random);
  // the prototype's 8 lines: real lines of the game (worked examples and answers), said here from their screen text
  const proto = PROTO(E).map((h, i) => { const s = E.heMath(h); say1(s, 1 << 6, `proto:${i + 1}`, `prototype line ${i + 1}`, 'proto');
    return { id:`proto${i + 1}`, l:0, g:'m', kind:'proto', grade:0, text:s.text, sents:s.sents, screen:E.cleanHe(h) }; });
  return { E, jobs, sents, nums, frags, bad, unplanned:[...unplanned.values()], nplanned:planned.size, cands, proto, problems, says, lines, stitched, low };
}

/* a stratified sample of maths lines: every skill × level, its kinds in turn, until n; then the prototype's 8 */
function sampleLines(W, n){
  const byJob = new Map();
  for(const c of W.cands.values()){ const k = c.id + '|' + c.l; if(!byJob.has(k)) byJob.set(k, []); byJob.get(k).push(c); }
  const order = ['q', 'hint', 'answer', 'example', 'colhint', 'opts', 'begun', 'qtap'], out = [];
  const lists = [...byJob.values()].map((cs, i) => { cs.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind)); return cs.slice(i % cs.length).concat(cs.slice(0, i % cs.length)); });
  for(let r = 0; out.length < n - W.proto.length; r++){ let added = 0;
    for(const cs of lists){ if(r < cs.length && out.length < n - W.proto.length){ out.push(cs[r]); added++; } }
    if(!added) break; }
  return out.concat(W.proto);
}

/* ---------- the keys, by the game's own heParts; the vowel-marked words of the same sentence when the line had them ---------- */
async function keysOf(page, lines){
  return page.evaluate(lines => {
    const V = /[֑-ֽֿ-ׇ]/, VG = /[֑-ֽֿ-ׇ]/g;
    const vowelled = t => cleanHe(t).replace(/\s+([.,!?:;…])/g, '$1').replace(/\s+/g, ' ').trim().split(/(?<=[.!?…:])\s+/).map(s => s.trim()).filter(Boolean);
    return lines.map(l => { const keys = heParts(l.raw); let inputs = null;
      if(V.test(l.raw)){ const v = vowelled(l.raw); if(v.length === keys.length && v.every((x, i) => x.replace(VG, '') === keys[i])) inputs = v; }
      return { keys, inputs }; });
  }, lines);
}


async function walkPage(){
  const browser = await pw.chromium.launch();
  const ctx = await browser.newContext({ viewport:{ width:390, height:844 }, deviceScaleFactor:1, isMobile:true, hasTouch:true });
  await ctx.addInitScript(() => {      // a speech engine with a Hebrew voice that only listens: every sayHe() reaches speak() and is kept
    window.__spoken = [];
    window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
    const ss = window.speechSynthesis;
    if(ss){ ss.getVoices = () => [{ name:'FakeHebrew', lang:'he-IL' }, { name:'Samantha', lang:'en-US' }];
      ss.speak = u => { window.__spoken.push({ lang:u.lang, text:u.text }); setTimeout(() => u.onend && u.onend(), 5); };
      ss.cancel = () => {}; Object.defineProperty(ss, 'speaking', { get: () => false }); }
    Object.defineProperty(window, 'VOICE_HE', { get: () => undefined, set(){}, configurable:true });      // the device path: no recording is played while walking
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + path.join(ROBI, 'index.html'));
  await page.evaluate(() => { try{ localStorage.clear(); }catch(e){} });
  await page.reload(); await page.waitForTimeout(400);
  const st = await walkStatic(page);
  const statics = st.out.filter(x => x.fam !== 'ERROR');
  const sk = await keysOf(page, statics);
  await browser.close();
  st.out.filter(x => x.fam === 'ERROR').forEach(e => errors.push(`${e.id}: ${e.raw}`));
  if(st.nameSeen) errors.push(`a spoken line has the child's name (${st.nameSeen})`);
  if(!st.warmSrcOk) console.warn('WARNING: the warm-up end line in math.js changed: update collect-he.js (walkStatic, the end of the warm-up)');
  return { statics, sk, errors };
}

function loadFixes(){
  if(!fs.existsSync(FIXES)) return {};
  const f = JSON.parse(fs.readFileSync(FIXES, 'utf8')); delete f._doc; delete f._words; return f;
}
/* the IPA of every number unit id (numbers-he.json inventory: the hand "ipa", else the G2P's "ipa_g2p") */
function loadNumbers(){
  const d = JSON.parse(fs.readFileSync(NUMBERS, 'utf8')), m = new Map();
  (d.inventory || []).forEach(e => m.set(e.id, e.ipa || e.ipa_g2p || null));
  return m;
}
const heVoice = file => { const sb = { window:{} }; vm.runInNewContext(fs.readFileSync(path.resolve(file), 'utf8'), sb); return sb.window.VOICE_HE || {}; };
const has = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);

/* hePlan's rule (core.js heMakePlan) on a he.js: null when the line plays from it, else why not */
function planner(E, H){
  const P = H.parts && typeof H.parts === 'object' ? H.parts : null, L = H.lines || {}, F = H.files || {};
  return s => {
    const ks = E.heParts(s.text), ss = s.ok && Array.isArray(s.sents) && s.sents.length === ks.length ? s.sents : null;
    if(!ks.length) return 'no sentence';
    for(let i = 0; i < ks.length; i++){
      const k = ks[i], u = ss && ss[i] && ss[i].t === k && Array.isArray(ss[i].u) && ss[i].u.length ? ss[i].u : null, r = has(L, k) && L[k];
      if(Array.isArray(r) && has(F, r[0]) && (!u || r[3] == null || r[3] === u.join(' '))) continue;
      if(!u) return `"${k}" is not recorded`;
      if(!P) return `"${k}" has numbers and he.js has no parts`;
      const j = E.heJoinKinds(u, E.heUnitText), miss = j.keys.filter(x => !(has(P, x) && Array.isArray(P[x]) && has(F, P[x][0])));
      if(!j.keys.length || miss.length) return `"${k}" lacks the parts ${miss.join(', ')}`;
    }
    return null;
  };
}

(async () => {
  const { statics, sk, errors } = await walkPage();
  if(errors.length){ console.error('page errors:\n  ' + errors.join('\n  ')); process.exit(2); }
  const H = CHECK ? heVoice(CHECK) : null, E0 = ENG.load();
  const W = walkMath(H && H.parts ? planner(E0, H) : null), E = W.E;
  /* sentences: the fixed lines' (their areas t or c) and the maths sentences with no number (m<grade>) */
  const K = new Map(), GR = m => [1, 2, 3, 4, 5, 6].filter(g => m & 1 << g);
  statics.forEach((l, i) => {
    const area = /^(tour|tip|gift)$/.test(l.fam) ? 't' : 'c';
    sk[i].keys.forEach((k, j) => {
      let e = K.get(k); if(!e){ e = { areas:new Set(), src:`${l.fam}:${l.id}`, vow:null, plain:true }; K.set(k, e); }
      e.areas.add(area);
      if(sk[i].inputs && !e.vow && sk[i].inputs[j] !== k) e.vow = sk[i].inputs[j];
    });
  });
  for(const [k, o] of W.sents){
    let e = K.get(k); if(!e){ e = { areas:new Set(), src:o.src, vow:null, plain:false }; K.set(k, e); }
    GR(o.mask).forEach(g => e.areas.add('m' + g)); e.plain = e.plain || o.plain;
  }
  const area = e => AREAS.find(a => e.areas.has(a));
  const voc = E.heNumVocab(), ipaOf = loadNumbers(), partKeys = voc.map(x => x.key).concat([...W.frags.keys()].sort());
  if(LIST){ process.stdout.write(JSON.stringify([...K.keys()])); return; }
  if(PARTS){ process.stdout.write(JSON.stringify(partKeys)); return; }
  if(LINES){
    const out = sampleLines(W, NLINES).map(c => ({ id:c.id, level:c.l, gender:c.g, kind:c.kind, grade:c.grade, mode:c.mode || 'proto', screen:c.screen, text:c.text, sents:c.sents }));
    fs.writeFileSync(path.resolve(LINES), JSON.stringify(out, null, 1) + '\n');
    console.log(`${out.length} maths lines (${out.filter(x => x.sents.some(s => s.u)).length} stitched) -> ${LINES}`); return;
  }
  const sum = `maths: ${W.problems} problems, ${W.says} lines said (${W.stitched} sentences with numbers)`;
  if(W.bad.length){ console.error('maths lines that cannot be said:\n  ' + W.bad.slice(0, 40).join('\n  ')); process.exit(2); }
  if(CHECK){
    const have = H.lines || {}, P = H.parts && typeof H.parts === 'object' ? H.parts : null;
    const need = [...K.keys()].filter(k => P || K.get(k).plain), missing = need.filter(k => !has(have, k));
    console.log(`voice he: ${need.length - missing.length}/${need.length} sentences recorded (${statics.length} fixed lines; ${sum})`);
    let bad = missing.length > 0;
    if(missing.length) console.log('not recorded:\n  ' + missing.map(k => `[${area(K.get(k))}] ${k}`).join('\n  '));
    if(P){
      const lack = partKeys.filter(k => !(has(P, k) && Array.isArray(P[k]) && has(H.files, P[k][0])));
      console.log(`voice he: ${partKeys.length - lack.length}/${partKeys.length} parts recorded (${voc.length} number units, ${W.frags.size} fragments)`);
      if(lack.length){ bad = true; console.log('parts not recorded:\n  ' + lack.slice(0, 200).join('\n  ') + (lack.length > 200 ? `\n  … ${lack.length - 200} more` : '')); }
      console.log(`voice he: ${W.nplanned - W.unplanned.length}/${W.nplanned} different maths lines play from the recordings`);
      if(W.unplanned.length){ bad = true; console.log('maths lines that cannot play:\n  ' + W.unplanned.slice(0, 100).join('\n  ') + (W.unplanned.length > 100 ? `\n  … ${W.unplanned.length - 100} more` : '')); }
    } else {
      const later = [...K.keys()].filter(k => !K.get(k).plain && !has(have, k));
      console.log(`he.js has no parts (the maths voice with numbers is not recorded yet): ${later.length} sentences of lines with numbers and `
        + `${partKeys.length} parts (${voc.length} number units, ${W.frags.size} fragments) to record; the lines with numbers go to the device voice`);
    }
    process.exit(bad ? 1 : 0);
  }
  const fixes = loadFixes(), out = {}, needForm = [], noIpa = [];
  const rows = [...K].map(([k, e]) => ({ k, e, area:area(e) }));
  rows.sort((a, b) => AREAS.indexOf(a.area) - AREAS.indexOf(b.area) || (a.k < b.k ? -1 : a.k > b.k ? 1 : 0));
  for(const { k, e, area } of rows){
    const f = fixes[k], fi = typeof f === 'string' ? f : f && f.input;
    const input = fi || e.vow || E.HEN.dev(k);
    if(/\d/.test(input)) needForm.push(k);
    out[k] = { area, input, src:e.src };
  }
  /* number units: first used in grades 1-2: d1; later or never (the vocabulary closure): d2 */
  const nrows = voc.map(x => { const o = W.nums.get(x.key), ipa = ipaOf.get(x.id); if(!ipa) noIpa.push(x.id);
    return { k:x.key, area:o && (o.mask & 6) ? 'd1' : 'd2', v:{ kind:'num', input:x.text, ipa:ipa || null, take:x.take, src:o ? o.src : 'vocab' } }; });
  nrows.sort((a, b) => a.area < b.area ? -1 : a.area > b.area ? 1 : a.k < b.k ? -1 : a.k > b.k ? 1 : 0);
  nrows.forEach(r => out[r.k] = Object.assign({ kind:'num', area:r.area }, r.v));
  const frows = [...W.frags].map(([k, o]) => ({ k, area:'m' + W.low(o.mask), o }));
  frows.sort((a, b) => AREAS.indexOf(a.area) - AREAS.indexOf(b.area) || (a.k < b.k ? -1 : a.k > b.k ? 1 : 0));
  frows.forEach(({ k, area, o }) => { const tpl = template(E, o.best.u, o.best.j, o.best.t);
    if(tpl.i0 < 0) noIpa.push(`${k}: not found in its sentence`);
    out[k] = { kind:'frag', area, input:E.heUnitText(k), tpl, src:o.src }; });
  const unused = Object.keys(fixes).filter(k => !has(out, k));      // a sentence or a part the game no longer says
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
  const per = {}; rows.forEach(r => per[r.area] = (per[r.area] || 0) + 1);
  const perP = {}; nrows.concat(frows).forEach(r => perP[r.area] = (perP[r.area] || 0) + 1);
  console.log(`${rows.length} sentences (${statics.length} fixed lines; ${sum}): ` + AREAS.filter(a => per[a]).map(a => `${a} ${per[a]}`).join(', '));
  console.log(`${nrows.length} number units (${W.nums.size} used) and ${frows.length} fragments: ` + AREAS.filter(a => perP[a]).map(a => `${a} ${perP[a]}`).join(', '));
  if(unused.length) console.log('fixes-he.json keys the game no longer says:\n  ' + unused.join('\n  '));
  if(needForm.length){ console.log('these sentences have digits: give them a spoken form in fixes-he.json\n  ' + needForm.join('\n  ')); process.exitCode = 1; }
  if(noIpa.length){ console.log('number units with no IPA in numbers-he.json (or fragments with no template):\n  ' + noIpa.join('\n  ')); process.exitCode = 1; }
})();
