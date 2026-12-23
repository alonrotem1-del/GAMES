/* Lists every Hebrew sentence the game can say that can be recorded, by asking the game itself, and writes
   tools/voice/he/phrases-he.json: { "<key>": { area, input, src } }.

   A key is a sentence exactly as the game's own heParts() (core.js) cuts a line, so a line plays from the recording only when every one of
   its keys is recorded. area is the pack the sentence goes in: t (the tour, tips and gift lines), c (every other fixed line: first-time
   coaching, instruction bubbles, arenas, lock messages, the paid and gold sheets, "נושא חדש:" and the skill names, the warm-up lines, the
   voice test) or m1..m6 (the maths sentences of that grade with no digit). A sentence of several areas goes in the first of t, c, m1..m6.
   input is what the voice model reads: fixes-he.json if it has the key, else the line's own vowel-marked words if it had them, else the key.

   What is walked, for a boy and a girl: tourLines (every value of a counted line) and tourSteps in all modes, coachLines (sp || t), the
   real instruction bubbles of every English exercise and arena (window.prompt is wrapped), the flip line of the real pack and card overlays,
   the real locked map stages, the paid and gold sheets, a real level-up in English (the last stage of level 1), the worked example's lines
   for every skill, the warm-up's end lines and the voice test. Maths: every skill of every grade (its warm-up skills at their levels) is sampled with a fixed seed; a question, hint, answer or
   worked example is kept when no sentence of it has a digit (sentences with numbers stay with the device voice for now).

   Usage (the tests folder's Playwright):
     cd tests && node ../tools/voice/he/collect-he.js                       -> writes phrases-he.json
     cd tests && node ../tools/voice/he/collect-he.js --check ../robi/voice/he.js   -> exit 1 and list every key that he.js lacks
     cd tests && node ../tools/voice/he/collect-he.js --list --n 1           -> writes nothing, prints every key as a JSON array (the tests)
   Options: --n N   maths samples per skill, level and gender (default 2000; the same N gives the same list) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const pw = (() => { for(const p of [path.join(__dirname, '..', '..', '..', 'tests'), '/opt/node-tools/node_modules', '/usr/local/lib/node_modules_global']){
  try{ return require(require.resolve('playwright', { paths:[p] })); }catch(e){} } return require('playwright'); })();
const ROBI = path.join(__dirname, '..', '..', '..', 'robi');
const OUT = path.join(__dirname, 'phrases-he.json');
const FIXES = path.join(__dirname, 'fixes-he.json');
const AREAS = ['t', 'c', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6'];
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const N = +(arg('--n') || 2000), CHECK = arg('--check'), LIST = process.argv.includes('--list');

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
          ['letterPic.x', { t:'letterPic', L:'X', pool:['X','B','C'] }] ];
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
           first card; listen: also with two look-alike words; read: a word or a sentence) */
        const done1 = new Set();
        for(const lv of Object.keys(typeof LEVELS === 'object' ? LEVELS : {}).filter(k => +k > 1))
          for(const n of LEVELS[lv].path){
            let items = []; try{ items = buildItems(n); }catch(e){ add('ERROR', 'build ' + n.id, e.message); }
            for(const it of items){
              const sig = [it.t, it.snd, it.pair ? 1 : '', it.text || (it.w && it.w.kind === 's') ? 's' : '', it.ask ? 'a' : ''].join('|');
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
      fresh(g); try{ englishMap(); }catch(e){} clickLocks('lock', 'english'); closeAll();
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

/* ---------- inside the game: maths, sampled with a fixed seed ---------- */
async function walkMath(page, N){
  return page.evaluate(N => {
    S = newProfile({ name:'ZZQX', gender:'m', grade:3, fav:'ball', tips:{ v143:true }, settings:Object.assign(newProfile().settings, { heAudio:true }) }); STORE = { profiles:[S], cur:S.id };
    const R0 = Math.random, seedOf = s => { let h = 2166136261; for(const c of s){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
    const prng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const box = document.createElement('div'), viaBox = html => { box.innerHTML = html; return heMathText(box.innerHTML); };
    const ANS_OK = /^[\p{L}\d][\p{L}\d\s,.׳״'"-]*$/u;
    // the texts the game says for one problem (EX.math, EX.mexample, mathCue, a tap on the question bubble)
    const texts = p => {
      const o = [['q', heMathText(p.q)], ['qtap', cleanHe(p.q)]];
      if(p.type === 'col') colSteps(p.a, p.b, p.op).steps.forEach(s => o.push(['hint', viaBox(`💡 ${s.hint}`)]));
      else o.push(['hint', viaBox(`<b>💡 רמז:</b> ${p.hint || 'קוראים שוב את השאלה לאט.'}`)]);
      const a = !p.pics ? heTime(cleanHe(ansHTML(p))) : ''; if(ANS_OK.test(a)) o.push(['answer', 'התשובה: ' + a]);
      const ea = /^(num|col|mc|yn)$/.test(p.type) && !p.pics ? heTime(cleanHe(ansHTML(p))) : '';
      if(!p.expr && cleanHe(p.q)) o.push(['example', `${heMathText(p.q)}${ANS_OK.test(ea) ? ' התשובה: ' + ea : ''}`]);
      return o;
    };
    const cache = {};      // skill|level -> Map(text -> {n, kind})
    const sample = (id, l, n) => {
      const k = id + '|' + l; if(cache[k] && cache[k].n >= n) return cache[k].m;
      const m = new Map();
      for(const g of ['m', 'f']){
        S.gender = g; Math.random = prng(seedOf(`${id}|${l}|${g}|${n}`));
        try{ for(let i = 0; i < n; i++){ let p; try{ p = SK[id].gen(l); }catch(e){ continue; }
          for(const [kind, t] of texts(p)){ if(!t) continue; const parts = heParts(t); if(!parts.length || parts.some(x => /\d/.test(x))) continue;
            const e = m.get(t); if(e) e.n++; else m.set(t, { n:1, kind }); } } }
        finally{ Math.random = R0; }
      }
      cache[k] = { n, m }; return m;
    };
    const res = {}, rare = [];
    for(const g of [1, 2, 3, 4, 5, 6]){
      const jobs = [];
      MUNITS[g].forEach(u => u.skills.forEach(s => { const [lo, hi] = u.warm ? u.lv[s] : [1, 3]; for(let l = lo; l <= hi; l++) jobs.push([s, l]); }));
      for(const [s, l] of jobs){
        let m = sample(s, l, N);
        if([...m.values()].some(e => e.n === 1)) m = sample(s, l, N * 4);           // a text seen once: there may be more, look harder
        m.forEach((e, t) => { if(e.n === 1) rare.push(`${s} L${l}: ${t}`);
          (res[t] = res[t] || { grades:[], src:`math:${s}.${e.kind}` }).grades.includes(g) || res[t].grades.push(g); });
      }
    }
    return { lines:res, rare:[...new Set(rare)] };
  }, N);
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

async function collect(){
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
  const ma = await walkMath(page, N);
  const statics = st.out.filter(x => x.fam !== 'ERROR');
  const mathList = Object.entries(ma.lines).map(([raw, o]) => ({ fam:'math', id:o.src, raw, grades:o.grades.sort() }));
  const sk = await keysOf(page, statics.concat(mathList));
  await browser.close();
  st.out.filter(x => x.fam === 'ERROR').forEach(e => errors.push(`${e.id}: ${e.raw}`));
  if(st.nameSeen) errors.push(`a spoken line has the child's name (${st.nameSeen})`);
  if(!st.warmSrcOk) console.warn('WARNING: the warm-up end line in math.js changed: update collect-he.js (walkStatic, the end of the warm-up)');
  /* each key: its areas (the first wins), where it was first heard, and the vowel-marked words if any */
  const K = new Map(), all = statics.concat(mathList);
  all.forEach((l, i) => {
    const areas = l.fam === 'math' ? l.grades.map(g => 'm' + g) : [/^(tour|tip|gift)$/.test(l.fam) ? 't' : 'c'];
    sk[i].keys.forEach((k, j) => {
      let e = K.get(k); if(!e){ e = { areas:new Set(), src:l.fam === 'math' ? l.id : `${l.fam}:${l.id}`, vow:null }; K.set(k, e); }
      areas.forEach(a => e.areas.add(a));
      if(sk[i].inputs && !e.vow && sk[i].inputs[j] !== k) e.vow = sk[i].inputs[j];
    });
  });
  return { K, errors, rare:ma.rare, nLines:all.length, nStatic:statics.length, nMath:mathList.length, all, sk };
}

function loadFixes(){
  if(!fs.existsSync(FIXES)) return {};
  const f = JSON.parse(fs.readFileSync(FIXES, 'utf8')); delete f._doc; delete f._words; return f;
}

(async () => {
  const { K, errors, rare, nLines, nStatic, nMath, all, sk } = await collect();
  if(errors.length){ console.error('page errors:\n  ' + errors.join('\n  ')); process.exit(2); }
  if(LIST){ process.stdout.write(JSON.stringify([...K.keys()])); return; }
  if(CHECK){
    const sb = { window:{} }; vm.runInNewContext(fs.readFileSync(path.resolve(CHECK), 'utf8'), sb);
    const H = sb.window.VOICE_HE, have = H && H.lines || {};
    const missing = [...K.keys()].filter(k => !have[k]);
    console.log(`voice he: ${K.size - missing.length}/${K.size} sentences recorded (${nLines} lines)`);
    if(missing.length){ console.log('not recorded:\n  ' + missing.map(k => `[${AREAS.find(a => K.get(k).areas.has(a))}] ${k}`).join('\n  ')); process.exit(1); }
    process.exit(0);
  }
  const fixes = loadFixes(), out = {};
  const rows = [...K].map(([k, e]) => ({ k, e, area:AREAS.find(a => e.areas.has(a)) }));
  rows.sort((a, b) => AREAS.indexOf(a.area) - AREAS.indexOf(b.area) || (a.k < b.k ? -1 : a.k > b.k ? 1 : 0));
  const needForm = [];
  for(const { k, e, area } of rows){
    const f = fixes[k], fi = typeof f === 'string' ? f : f && f.input;
    const input = fi || e.vow || k;
    if(/\d/.test(input)) needForm.push(k);
    out[k] = { area, input, src:e.src };
  }
  const unused = Object.keys(fixes).filter(k => !K.has(k));
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
  const per = {}; rows.forEach(r => per[r.area] = (per[r.area] || 0) + 1);
  console.log(`${rows.length} sentences from ${nLines} lines (${nStatic} fixed, ${nMath} maths): ` + AREAS.map(a => `${a} ${per[a] || 0}`).join(', '));
  /* the packs a grade's maths lines need (a sentence shared with a lower grade lives in that grade's pack) */
  const need = {};
  all.forEach((l, i) => { if(l.fam !== 'math') return; const packs = sk[i].keys.map(k => AREAS.find(a => K.get(k).areas.has(a)));
    l.grades.forEach(g => packs.forEach(p => (need[g] = need[g] || new Set()).add(p))); });
  console.log('maths lines of each grade use the packs: ' + Object.entries(need).map(([g, s]) => `${g}: ${AREAS.filter(a => s.has(a)).join('+')}`).join('; '));
  if(rare.length) console.log(`maths texts seen only once even at ${N * 4} samples (there may be more like them): ${rare.length}\n  ` + rare.slice(0, 20).join('\n  '));
  if(unused.length) console.log('fixes-he.json keys the game no longer says:\n  ' + unused.join('\n  '));
  if(needForm.length){ console.log('these sentences have digits: give them a spoken form in fixes-he.json\n  ' + needForm.join('\n  ')); process.exitCode = 1; }
})();
