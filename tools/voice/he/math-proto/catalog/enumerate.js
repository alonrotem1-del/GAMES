'use strict';
/* Stage A: for every skill and level (and gender), every spoken maths text with a digit, by kind, with its template.
   - exhaustive enumeration of the generator (DFS over every R / pick / coin choice; shuffles that are never spoken are not enumerated;
     retries of rejection loops pruned) up to CAP choice paths per gender;
   - then NS seeded samples per gender (the game's own draws) for the frequency statistics, and PROBES random probes of the pruned tree
     (Knuth's estimator) for the number of choice paths.
   Writes one JSON per job to ../jobs/ (resumable).  Usage: node enumerate.js [worker/of]   env: CAP NS PROBES ONLY=g4.big|2 */
const fs = require('fs'), path = require('path');
const { load, texts, prng, seedOf } = require('./engine.js');
const BASE = '/tmp/claude-0/s/597170894939/scratchpad/mathvoice', JOBDIR = path.join(BASE, 'jobs');
fs.mkdirSync(JOBDIR, { recursive:true });
const CAP = +(process.env.CAP || 200000), NS = +(process.env.NS || 30000), PROBES = +(process.env.PROBES || 5000);
const SMALL = 3000, VCAP = 4000;
const [WI, WN] = (process.argv[2] || '0/1').split('/').map(Number);
const E = load();
const LINES = E.MATH_SRC.split('\n');
const RANGES = {};
LINES.forEach((ln, i) => { const m = ln.match(/^skill\('([^']+)'/); if(m){ let j = i; while(j < LINES.length && !/^\}\);/.test(LINES[j])) j++; RANGES[m[1]] = [i + 1, j + 1]; } });

/* ---------- templates ---------- */
const SENT = i => `77${String(i).padStart(3, '0')}77`, SENT_RE = /77(\d{3})77/g;
const NUM_RE = /(\d{1,2}):(\d\d)(?!\d)|\d+(?:,\d{3})*(?:\.\d+)?/g;
const sentinelize = (raw, vals) => String(raw).split(/(<[^>]+>)/).map(seg => seg.startsWith('<') ? seg : seg.replace(NUM_RE, m => { vals.push(m); return SENT(vals.length - 1); })).join('');
function roles(s, r){
  s.replace(/<span class="mw">77(\d{3})77<\/span><span class="fr"><span>77(\d{3})77<\/span><span>77(\d{3})77<\/span><\/span>/g, (_, a, b, c) => { r[+a] = 'mixed.whole'; r[+b] = 'mixed.num'; r[+c] = 'mixed.den'; });
  s.replace(/<span class="fr"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, (_, a, b) => {
    const A = a.match(/^77(\d{3})77$/), B = b.match(/^77(\d{3})77$/);
    if(A && /^(int|dec)$/.test(r[+A[1]])) r[+A[1]] = 'frac.num'; if(B && /^(int|dec)$/.test(r[+B[1]])) r[+B[1]] = 'frac.den'; });
  return r;
}
const NAMES = [...new Set([...E.NAMES_M, ...E.NAMES_F, 'מאיה', 'נועם'])];
const GP = [...E.MATH_SRC.matchAll(/G\('([^']*)','([^']*)'\)/g)].map(m => [m[1], m[2]]);
const HEB = '\\u0590-\\u05FF';
const GFORMS = new Map(); GP.forEach(([m, f]) => { GFORMS.set(m, `{G:${m}/${f}}`); GFORMS.set(f, `{G:${m}/${f}}`); });
const GRE = new RegExp(`(?<![${HEB}])(${[...GFORMS.keys()].sort((a, b) => b.length - a.length).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![${HEB}])`, 'g');
const NAME_RE = new RegExp(`(ו?ל)(${NAMES.join('|')})(?=[\\s,.?!:]|$)`, 'g');
function normalize(t, id){
  let s = t.replace(NAME_RE, '$1{שם}');
  s = s.replace(GRE, m => GFORMS.get(m));
  s = s.replace(/יום (ראשון|שני|שלישי|רביעי|חמישי|שישי|שבת)(?![\u0590-\u05FF])/g, 'יום {יום}');
  s = s.replace(new RegExp(`ב(${E.MONTHS.map(m => m[0]).join('|')})(?![\\u0590-\\u05FF])`, 'g'), 'ב{חודש}');
  s = s.replace(/אחר הצהריים|(?<![\u0590-\u05FF])(בבוקר|בצהריים|בערב|בלילה)(?![\u0590-\u05FF])/g, '{חלק היום}');
  if(id === 'g2.dur') s = s.replace(/(?<![\u0590-\u05FF])(הסרט|החוג|המשחק|הטיול)(?![\u0590-\u05FF])/g, '{פעילות}');
  return s;
}
const TF = { q:s => E.heMath(s), hint:s => E.heMath(s), colhint:s => E.heMath(s), qtap:s => E.cleanHe(s), answer:s => 'התשובה: ' + E.heTime(E.cleanHe(s)) };
const tcache = new Map();
function templ(id, kind, raw, spoken, ansRaw){
  const vals = []; const s1 = sentinelize(raw, vals); const s2 = ansRaw != null ? sentinelize(ansRaw, vals) : null;
  const ck = id + '\u0001' + kind + '\u0001' + s1 + '\u0001' + (s2 == null ? '' : s2);
  let c = tcache.get(ck);
  if(!c){
    const spokenT = kind === 'example' ? E.heMath(s1) + (s2 != null ? ' התשובה: ' + E.heTime(E.cleanHe(s2)) : '') : TF[kind](s1);
    const r = roles(s1, vals.map(v => /:/.test(v) ? 'time' : /\./.test(v) ? 'dec' : 'int')); if(s2 != null) roles(s2, r);
    const order = []; const tstr = spokenT.replace(SENT_RE, (m, i) => { order.push(+i); return `{${order.length}}`; });
    const rawT = (s1 + (s2 != null ? ' ‖ ' + s2 : '')).replace(SENT_RE, (m, i) => `{${order.indexOf(+i) + 1}}`);
    c = { spokenT, order, roles:order.map(i => r[i]), tstr, rawT, key:normalize(tstr.replace(/\{\d+\}/g, '{#}'), id), disp:normalize(tstr, id) };
    tcache.set(ck, c);
  }
  const ht = kind !== 'qtap';
  const rebuilt = c.spokenT.replace(SENT_RE, (m, i) => /:/.test(vals[+i]) && ht ? E.heTime(vals[+i]) : vals[+i]);
  if(rebuilt !== spoken){      // fall back to the spoken text itself: every digit run a slot
    const v2 = []; const t = spoken.replace(/\d+(?:,\d{3})*(?:\.\d+)?/g, m => { v2.push(m); return `{${v2.length}}`; });
    return { key:'UNVERIFIED ' + normalize(t.replace(/\{\d+\}/g, '{#}'), id), disp:normalize(t, id), rawT:raw, roles:v2.map(() => '?'), values:v2, verified:false };
  }
  return { key:c.key, disp:c.disp, rawT:c.rawT, roles:c.roles, values:c.order.map(i => vals[i]), verified:true };
}

/* ---------- where the problem was made ---------- */
function genLine(id, p){
  if(!p.__e) return null; const [a, b] = RANGES[id];
  for(const m of String(p.__e.stack).matchAll(/math\.js:(\d+):\d+/g)){ const n = +m[1]; if(n >= a && n <= b) return n; }
  return null;
}

/* ---------- one job ---------- */
function runJob(id, l){
  const fam = {};      // kind -> { texts:Map(text -> {d, s, g:Set}), tm:Map(key -> T), samp:Map(text -> n), sents:Set }
  const F = k => fam[k] || (fam[k] = { texts:new Map(), tm:new Map(), samp:new Map(), sents:new Set(), unver:0 });
  const addT = (T, t, gender) => {
    let x = T; if(!x) return;
    x.n++; x.g.add(gender);
    t.values.forEach((v, j) => { const S = x.slots[j] || (x.slots[j] = { role:t.roles[j], roles:new Set(), vals:new Map(), over:false, min:Infinity, max:-Infinity });
      S.roles.add(t.roles[j]);
      const num = /:/.test(v) ? (() => { const [h, m] = v.split(':'); return +h * 60 + +m; })() : +v.replace(/,/g, '');
      if(num < S.min) S.min = num; if(num > S.max) S.max = num;
      if(S.vals.has(v)) S.vals.set(v, S.vals.get(v) + 1); else if(S.vals.size < VCAP) S.vals.set(v, 1); else S.over = true; });
  };
  const onProblem = (p, gender, sampled) => {
    const site = { gen:null };
    for(const [kind, raw, spoken, extra] of texts(E, p)){
      if(!/\d/.test(spoken)) continue;
      const f = F(kind);
      if(sampled) f.samp.set(spoken, (f.samp.get(spoken) || 0) + 1);
      let e = f.texts.get(spoken);
      if(e){ if(sampled) e.s++; else e.d++; e.g.add(gender); if(e.T) e.T.g.add(gender); continue; }
      e = { d:sampled ? 0 : 1, s:sampled ? 1 : 0, g:new Set([gender]) }; f.texts.set(spoken, e);
      E.heParts(spoken).forEach(x => { if(/\d/.test(x)) f.sents.add(x); });
      const t = templ(id, kind, raw, spoken, kind === 'example' ? extra : undefined);
      if(!t.verified) f.unver++;
      let T = f.tm.get(t.key);
      if(!T){ if(site.gen === null) site.gen = genLine(id, p) || 0;
        T = { key:t.key, disp:t.disp, rawT:t.rawT, n:0, g:new Set(), slots:[], ex:spoken, gen:site.gen, verified:t.verified, expr:!!p.expr, type:p.type, unit:p.unit || null, step:kind === 'colhint' ? extra : null };
        f.tm.set(t.key, T); }
      addT(T, t, gender); e.T = T;
    }
  };
  const out = { id, level:l, range:RANGES[id], dfs:{}, probe:{}, ns:NS };
  for(const g of ['m', 'f']){
    E.setGender(g); E.setShufFull(id === 'g5.mean');
    /* the number of choice paths of the pruned tree (Knuth's estimator), then the exhaustive walk when it is small enough */
    E.setMode('probe', prng(seedOf(`${id}|${l}|${g}|probe`))); let sum = 0, sum2 = 0;
    for(let i = 0; i < PROBES; i++){ E.dfsStart(); let v = 0; try{ E.SK[id].gen(l); v = E.prod(); }catch(err){ if(!E.isPrune(err)) throw err; } sum += v; sum2 += v * v; }
    const mean = sum / PROBES; out.probe[g] = { paths:mean, se:Math.sqrt(Math.max(0, sum2 / PROBES - mean * mean) / PROBES), exact:false };
    let leaves = 0, prunes = 0, done = false, maxDepth = 0; const t0 = Date.now();
    if(mean <= CAP * 1.5){
      E.setMode('dfs'); E.dfsReset();
      for(;;){
        E.dfsStart();
        try{ const p = E.SK[id].gen(l); leaves++; onProblem(p, g, false); }
        catch(err){ if(E.isPrune(err)) prunes++; else throw err; }
        maxDepth = Math.max(maxDepth, E.dfsDepth());
        if(!E.dfsNext()){ done = true; break; }
        if(leaves + prunes >= CAP * 2) break;
      }
    }
    out.dfs[g] = { done, skipped:mean > CAP * 1.5, leaves, prunes, maxDepth, secs:(Date.now() - t0) / 1000 };
    if(done) out.probe[g] = { paths:leaves, est:mean, exact:true };
    if(done) continue;
    /* the game's own draws */
    E.setMode('rand', prng(seedOf(`${id}|${l}|${g}|est`)));
    for(let i = 0; i < NS; i++){ let p; try{ p = E.SK[id].gen(l); }catch(err){ continue; } onProblem(p, g, true); }
  }
  /* serialise */
  out.families = {};
  for(const [kind, f] of Object.entries(fam)){
    const fr = [...f.samp.values()], f1 = fr.filter(x => x === 1).length, f2 = fr.filter(x => x === 2).length, ns = fr.reduce((a, b) => a + b, 0);
    const all = [...f.texts.entries()];
    out.families[kind] = {
      texts:f.texts.size, sentences:f.sents.size, unverified:f.unver,
      samp:{ n:ns, d:f.samp.size, f1, f2 },
      genders:{ m:all.filter(([, e]) => e.g.has('m')).length, f:all.filter(([, e]) => e.g.has('f')).length, both:all.filter(([, e]) => e.g.size === 2).length },
      list:f.texts.size <= SMALL ? all.map(([t, e]) => [t, [...e.g].join('')]) : null,
      sentList:f.sents.size <= 60000 ? [...f.sents] : null,
      templates:[...f.tm.values()].map(T => ({ key:T.key, disp:T.disp, rawT:T.rawT, n:T.n, g:[...T.g].join(''), ex:T.ex, gen:T.gen, verified:T.verified, expr:T.expr, type:T.type, unit:T.unit, step:T.step,
        slots:T.slots.map(S => ({ role:S.role, roles:[...S.roles], min:S.min, max:S.max, distinct:S.over ? null : S.vals.size, over:S.over,
          values:S.vals.size <= 60 ? [...S.vals.keys()] : null, sample:[...S.vals.keys()].slice(0, 12) })) })).sort((a, b) => b.n - a.n)
    };
  }
  return out;
}

/* ---------- jobs ---------- */
const seen = new Set(), jobs = [];
for(const g of [1, 2, 3, 4, 5, 6]) E.MUNITS[g].forEach(u => u.skills.forEach(s => { if(!seen.has(s)){ seen.add(s); for(let l = 1; l <= 3; l++) jobs.push([s, l]); } }));
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
jobs.forEach(([id, l], i) => {
  if(i % WN !== WI) return;
  if(only && !only.includes(`${id}|${l}`)) return;
  const file = path.join(JOBDIR, `${id}_L${l}.json`);
  if(fs.existsSync(file) && !only) return;
  const t0 = Date.now(); const r = runJob(id, l); r.secs = (Date.now() - t0) / 1000;
  fs.writeFileSync(file, JSON.stringify(r));
  console.log(`${id} L${l}: ${r.secs}s dfs ${r.dfs.m.done && r.dfs.f.done ? 'EXACT' : 'capped'} paths m=${Math.round(r.probe.m.paths)} ` +
    Object.entries(r.families).map(([k, f]) => `${k}:${f.texts}`).join(' '));
});
