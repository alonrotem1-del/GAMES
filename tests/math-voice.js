/* Coverage of the maths speech (docs/math-voice/plan.md §5.5, design H): every line Robi can say in a maths exercise can be said in words.
   For every skill × level × gender it runs the real generators (robi/math.js) and the real compiler (core.js heMath) through mathSays(p), the
   functions the game itself speaks from, on all its speech paths: q, qtap, hint, colhint, answer, example, and in grades 1-2 opts (answers in
   words) and begun (the lines of the half-solved box after a worked example).
   A. In node (tests/lib/engine.js, the game's own files in a vm):
      - exhaustive: a depth-first walk over every choice of the generator (each R, pick and coin) up to CAP choice paths. By the catalog's
        counts 434 of the 486 skill-level-gender runs end before CAP=10,000, so for those every problem is seen (the options of a multiple
        choice are not shuffled: their order is never said);
      - sampled, for every run: NS draws exactly like the game's (seeded), and NE edge draws (each choice its lowest value, its highest or a
        random one). The 52 runs the walk does not finish (g4.big, g3.col, g5.mean, g4.div39 L2-L3, g2.wordCmp, g2.order L2, g1.cmp L3, g3.ops L2,
        g2.place L3) are covered by the start of the walk and by these samples only: that part is sampling, not proof.
      A problem made again (by another path, the other gender with the same words, or a sample) is checked once.
   B. In the game page (Chromium):
      - the node copy is the game: the same seeded draws give the same Says (words and clips) in the page, with its real DOM, as in node;
      - the game says what mathSays says: real exercises with Hebrew instructions on (the question, a tap on its bubble, the hint after a miss,
        the answer after a second miss, a column's hint) and worked examples, heard at the speech engine (the question, the tap and the hint
        handed over as their very Say, clips and all: what a stitched line plays from).
   FAIL on: a Say that is not ok; a digit left in its words; its sentences not heParts(words); a number clip not in heNumVocab(); a line that
   played from the recordings before and does not now. Printed: skill, level, gender, kind, the screen text and why.
   WARNING only (counted): sentences with numbers, which have no recorded clips yet (no "parts" table in voice/he.js: plan.md phase 2), and
   sentences with no number that are not recorded. Their words go to the device voice.
   Usage: node math-voice.js   (env CAP NS NE to change the budget; "math voice ok" at the end; about 2-3 minutes) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ENG = require('./lib/engine.js');
const CAP = +(process.env.CAP || 10000), NS = +(process.env.NS || 500), NE = +(process.env.NE || 500), PAGE_N = 40;
const GAME = 'file://' + path.join(__dirname, '..', 'robi', 'index.html');
const t0 = Date.now();
const errs = [], fail = m => errs.push(m), shown = new Map();
const once = (k, m) => { const n = shown.get(k) || 0; shown.set(k, n + 1); if(n < 3) fail(m); else if(n === 3) fail(`  … (${k}: more of the same)`); };

const E = ENG.load();
const H = vm.runInNewContext(fs.readFileSync(path.join(ENG.ROBI, 'voice', 'he.js'), 'utf8') + '\n;window.VOICE_HE', { window:{} });
const LINES = H.lines || {}, PARTS = H.parts || null;
const VOC = new Set(E.heNumVocab().map(x => x.key));
const rec = t => { const ks = E.heParts(String(t)); return !!ks.length && ks.every(k => Object.prototype.hasOwnProperty.call(LINES, k)); };

/* the game's lines before the compiler (math.js and core.js at a6ee638), for what played from the recordings then: a line with a digit never
   did (no digit sentence is recorded), and the question, hint and column hint of a line with no digit are today's words exactly (heMathText),
   so only the tap, the answer and the worked example of a line with no digit can differ */
const ANS_OK = /^[\p{L}\d][\p{L}\d\s,.׳״'"-]*$/u, D = /\d/;
const before = p => { const o = {};
  if(!D.test(p.q)) o.qtap = E.cleanHe(p.q);
  const A = E.ansHTML(p), a = !p.pics && !D.test(A) ? E.heTime(E.cleanHe(A)) : ''; if(ANS_OK.test(a)) o.answer = 'התשובה: ' + a;
  const ea = /^(num|col|mc|yn)$/.test(p.type) && !p.pics ? E.heTime(E.cleanHe(A)) : '';
  if(!p.expr && E.cleanHe(p.q) && !D.test(p.q) && !(ANS_OK.test(ea) && D.test(ea))) o.example = `${E.heMathText(p.q)}${ANS_OK.test(ea) ? ' התשובה: ' + ea : ''}`;
  return o; };
const input = (p, kind, i) => kind === 'q' || kind === 'qtap' ? p.q : kind === 'answer' ? 'התשובה: ' + E.ansHTML(p) : kind === 'example' ? p.q + ' ‖ ' + E.ansHTML(p)
  : kind === 'opts' ? p.opts[i] : kind === 'begun' ? E.solStart(p)[i] : kind === 'colhint' ? E.colSteps(p.a, p.b, p.op).steps[i].hint : E.mathHintHTML(p);

/* ---------- A. node: every skill × level × gender, walked and sampled ---------- */
const st = { generated:0, problems:0, says:0, dfsDone:0, dfsRuns:0, sents:new Set(), numSents:new Set(), plainSents:new Set(), units:new Set(), frags:new Set(), whole:new Set(),
  plainMissing:new Map(), byKind:{}, exAlone:new Set(), counts:new Map(), devPlain:0 };
/* the words the device voice gets (core.js heDev): no sign and no unit abbreviation, also in a sentence with no digit that keeps its recorded key */
const ABBR_W = /(^|[\s("'])(?:ומ|[ובלמה])?(?:ס״מ|מ׳|ק״מ|מ״מ|דצ״מ|ק״ג|מ״ל|סמ״ר|מ״ר|סמ״ק|דצמ״ר)(?=$|[\s.,?!:;)"'])/;
/* elliptic counts, at each site the generators make them (the site is read from the screen text, not from the tag): said in the gender of the
   noun left out, "הוא נתן לחברים חמישה" (תפוחים). And a whole-number answer that counts the question's noun is said in its gender too:
   "כמה עפרונות יש לדני עכשיו? התשובה: שבעה" (the X of "כמה X", the noun of a g1.word question, בעלי חיים). Each site must be seen */
const COUNT_SITES = ['g1.word add', 'g1.word sub', 'g1.word missing', 'g2.wordCmp more', 'g2.wordCmp less', 'g5.mixed L3', 'g6.ratio L1',
  'answer g1.word L1', 'answer g1.word L2', 'answer g1.word L3', 'answer g1.shape L1', 'answer g1.shape L2', 'answer g2.div L1', 'answer g2.solid L2', 'answer g3.pi L1', 'answer g3.pi L2'];
const FRN_PL = ['', '', 'חצאים', 'שלישים', 'רבעים', 'חמישיות', 'שישיות', 'שביעיות', 'שמיניות', 'תשיעיות', 'עשיריות'];
const counted = (n, noun, lead) => E.heMath((lead ? lead + '-' : '') + E.N(n, noun)).text;
const countSites = (id, l, p, S, where) => {
  const seen = k => st.counts.set(k, (st.counts.get(k) || 0) + 1), q = E.cleanHe(p.q), bad = (k, m) => once(where + ' count ' + k, `${where}: ${k}: ${m}`);
  const has = (k, s, w) => { seen(k); if(!s || !s.text.includes(w)) bad(k, `"${w}" is not in "${s ? s.text : '(not said)'}" (${q})`); };
  let m, noun = null;
  if(id === 'g1.word'){
    if((m = /^ל\S+ יש (\d+) (\S+)\. (?:הוא קיבל|היא קיבלה) עוד (\d+)\./.exec(q))) has('g1.word add', S.q, `עוד ${counted(+m[3], m[2])}.`);
    else if((m = /^ל\S+ היו (\d+) (\S+)\. (?:הוא נתן|היא נתנה) לחברים (\d+)\./.exec(q))) has('g1.word sub', S.q, `לחברים ${counted(+m[3], m[2])}.`);
    else if((m = /^ל\S+ היו (\d+) (\S+)\. אחרי ש\S+ עוד, יש ל[הו] (\d+)\./.exec(q))) has('g1.word missing', S.q, ` ${counted(+m[3], m[2])}.`);
    noun = m ? m[2] : /^בגינה יש/.test(q) ? 'בעלי חיים' : null; }
  if(id === 'g2.wordCmp' && (m = /, ול\S+ יש (\d+)\. בכמה מדבקות/.exec(q))) has('g2.wordCmp more', S.q, `יש ${counted(+m[1], 'מדבקות')}.`);
  if(id === 'g2.wordCmp' && (m = /ל\S+ יש (\d+) פחות\./.exec(q))) has('g2.wordCmp less', S.q, `יש ${counted(+m[1], 'מדבקות')} פחות.`);
  if(id === 'g5.mixed' && l === 3 && (m = /מוסיפים עוד (\d+)\./.exec(E.cleanHe(p.hint)))){ const d = /<span class="fr"><span>\d+<\/span><span>(\d+)<\/span>/.exec(p.expr);
    has('g5.mixed L3', S.hint, `עוד ${counted(+m[1], FRN_PL[d ? +d[1] : 0] || '?')}.`); }
  if(id === 'g6.ratio' && l === 1 && (m = /זה פי \d+ מ-(\d+)\./.exec(E.cleanHe(p.hint)))) has('g6.ratio L1', S.hint, ` ${counted(+m[1], 'בנים', 'מ')}.`);
  // the answer
  if(p.type !== 'num' || p.unit || !Number.isInteger(p.ans)) return;
  noun = noun || ((/(?:^|\s)ב?כמה ([\u05d0-\u05ea׳״]+)/.exec(q) || [])[1]);
  if(!noun || !Object.prototype.hasOwnProperty.call(E.HEN.N, noun)) return;
  const want = E.heMath('התשובה: ' + E.XP(E.N(p.ans, noun))), sig = x => x ? x.text + JSON.stringify(x.sents) : '-';
  if(E.HEN.N[noun].g === 'm') seen(`answer ${id} L${l}`);
  if(sig(S.answer) !== sig(want)) bad('answer', `said "${S.answer ? S.answer.text : '-'}", want "${want.text}" (a count of ${noun}: ${q})`);
  const tail = want.sents.slice(-2), ex = S.example && S.example.sents ? S.example.sents.slice(-2) : null;
  if(S.example && JSON.stringify(ex) !== JSON.stringify(tail)) bad('example', `the worked example ends ${JSON.stringify(ex)}, want ${JSON.stringify(tail)}`);
};
const check = (id, l, g, p, mode) => {
  st.problems++;
  const S = E.mathSays(p, id), B = before(p);
  const all = [['q', S.q], ['qtap', S.qtap], ['hint', S.hint], ['answer', S.answer], ['example', S.example], ...(S.colhint || []).map((s, i) => ['colhint', s, i]), ...(S.opts || []).map((s, i) => ['opts', s, i]), ...(S.begun || []).map((s, i) => ['begun', s, i])];
  // grades 1-2: the half-solved box can be said, every line of it; and answers in words are read aloud, all of them (a child who cannot read yet)
  if(/^g[12]\./.test(id) && (S.begun || []).length !== E.solStart(p).length) once(`${id} L${l} begun`, `${id} L${l}: the half-solved box is not said: ${E.solStart(p).join(' | ')}`);
  if(/^g[12]\./.test(id) && p.type === 'mc' && !p.pics && p.opts.some(o => /[א-ת]/.test(E.cleanHe(o))) !== !!S.opts) once(`${id} L${l} opts`, `${id} L${l}: answers in words that are not read aloud: ${p.opts.map(E.cleanHe).join(' / ')}`);
  for(const [kind, s, i] of all){
    if(!s) continue; st.says++; st.byKind[kind] = (st.byKind[kind] || 0) + 1;
    const where = `${id} L${l} ${g} ${kind}`, scr = () => E.cleanHe(input(p, kind, i));
    if(!E.isSay(s)){ once(where + ' say', `${where}: not a Say (${mode}): ${scr()}`); continue; }
    if(!s.ok){ E.heMath(kind === 'answer' ? 'התשובה: ' + E.ansHTML(p) : kind === 'example' ? p.q : input(p, kind, i));
      once(where + ' ok ' + (E.HEN.BAD.why || ''), `${where}: cannot be said (${E.HEN.BAD.why || '?'}; ${mode}): ${scr()}  →  "${s.text}"`); continue; }
    if(/\d/.test(s.text)) once(where + ' digit', `${where}: a digit left in the words (${mode}): ${scr()}  →  "${s.text}"`);
    const dv = E.HEN.dev(s.text); if(dv !== s.text) st.devPlain++;
    if(/[π₪%°<>≈+−×=]/.test(dv) || ABBR_W.test(dv)) once(where + ' dev', `${where}: a sign or an abbreviation in the device's words (${mode}): ${scr()}  →  "${dv}"`);
    // a worked example: its question ends with a mark before "התשובה:", which is a sentence of its own (mathExSay)
    if(kind === 'example' && E.mathAnsSaid(p) && (!/[.?!:…] התשובה: /.test(s.text) || !(s.sents || []).some(x => x.t === 'התשובה:')))
      once(where + ' ex end', `${where}: the question runs into its answer (${mode}): ${scr()}  →  "${s.text}"`);
    const ks = E.heParts(s.text);
    if(!Array.isArray(s.sents) || s.sents.length !== ks.length || s.sents.some((x, j) => x.t !== ks[j]))
      once(where + ' split', `${where}: the sentences are not heParts of the words (${mode}): ${scr()}  →  ${JSON.stringify(s.sents)} / ${JSON.stringify(ks)}`);
    for(const x of s.sents || []){
      st.sents.add(x.t);
      if(!x.u){ st.plainSents.add(x.t); if(!LINES[x.t] && !st.plainMissing.has(x.t)) st.plainMissing.set(x.t, where); continue; }
      st.numSents.add(x.t); if(LINES[x.t]) st.whole.add(x.t);
      for(const k of x.u){ if(k[0] === 'n'){ st.units.add(k); if(!VOC.has(k)) once(where + ' vocab ' + k, `${where}: the clip ${k} is not in heNumVocab() (${mode}): ${scr()}`); }
        else if(k[0] === 'x') st.frags.add(k); }
    }
  }
  countSites(id, l, p, S, `${id} L${l} ${g}`);
  // what played from the recordings before must play from them now (a recorded sentence the game says keeps its key: 773 of the 774
  // keys of today's he.js; the tap on a units question says "שעתיים שווה כמה דקות?", the take of the old key "שעתיים = כמה דקות?")
  // (a worked example whose answer now has numbers in words plays its question alone from the recording where there is no Hebrew voice: EX.mexample)
  for(const kind of ['qtap', 'answer', 'example']){ const b = B[kind]; if(!b || !rec(b) || S[kind] && rec(S[kind])) continue;
    if(kind === 'example' && S.example && S.example.sents && S.example.sents.some(x => x.u) && rec(S.q)){ st.exAlone.add(S.q.text); continue; }
    once(`${id} L${l} lost ${kind}`, `${id} L${l} ${g} ${kind}: played from the recordings as "${b}", now "${S[kind] ? S[kind].text : '(not said)'}"`); }
};
// a problem is checked once: what mathSays reads of it (its question, hint, answer, type, expression line, pictures and column sums, in grades 1-2 the start of its solution) makes a key
const keyOf = (p, id) => [/^g[12]\./.test(id) ? E.solStart(p).join('|') : '', p.q, p.hint || '', E.ansHTML(p), p.type, p.expr ? 1 : 0, p.pics ? 1 : 0, p.type === 'col' ? `${p.a}${p.op}${p.b}` : p.type === 'mc' && !p.pics ? p.opts.slice().sort().join('|') : ''].join('\u0001');
const ids = Object.keys(E.SK);
for(const id of ids) for(const l of [1, 2, 3]){
  const seen = new Set(), try1 = (g, p, mode) => { st.generated++; const k = keyOf(p, id); if(seen.has(k)) return; seen.add(k); check(id, l, g, p, mode); };
  for(const g of ['m', 'f']){
    E.setGender(g);
    // the walk: every choice path, up to CAP
    E.setMode('dfs'); E.dfsReset(); let n = 0, done = false;
    for(;;){ E.dfsStart(); let p = null;
      try{ p = E.SK[id].gen(l); }catch(e){ if(!E.isPrune(e)) { fail(`${id} L${l} ${g}: the generator threw (walk): ${e.message}`); break; } }
      if(p) try1(g, p, 'walk');
      if(++n >= CAP){ break; } if(!E.dfsNext()){ done = true; break; } }
    st.dfsRuns++; if(done) st.dfsDone++;
    // the game's own draws, then the edges
    for(const [mode, k] of [['rand', NS], ['edge', NE]]){
      E.setMode(mode, ENG.prng(ENG.seedOf(`${id}|${l}|${g}|${mode}`)));
      for(let i = 0; i < k; i++){ let p; try{ p = E.SK[id].gen(l); }catch(e){ if(!E.isPrune(e)) fail(`${id} L${l} ${g}: the generator threw (${mode}): ${e.message}`); continue; } try1(g, p, mode); }
    }
  }
}
E.setMode('rand', Math.random);
COUNT_SITES.forEach(k => { if(!st.counts.get(k)) fail(`the count site "${k}" was never seen: its check checks nothing`); });
// the topic line of a worked example ("נושא חדש: <skill>", math.js EX.mexample): it plays from its recording as written, so it must stay
// recorded; where it does not play from the recording, a name with a number goes to the device voice in words (mathTopicDev)
let topics = 0;
for(const id of ids){ const name = E.SK[id].name, dot = /[?!.]$/.test(name) ? '' : '.';
  for(const t of [`נושא חדש: ${name}`, `נושא חדש: ${name}${dot} קודם דוגמה פתורה.`]){
    if(!rec(t.replace(/ קודם דוגמה פתורה\.$/, ''))) fail(`${id}: the topic line "${t}" is not recorded`);
    const D = E.mathTopicDev(t); if(!/\d/.test(t)) { if(D !== t) fail(`${id}: a topic line with no number changed: "${D}"`); continue; }
    topics++; const ks = E.heParts(t), dk = D.sents ? D.sents.map(x => x.t) : [];
    if(!E.isSay(D) || !D.ok || /\d/.test(D.text) || ABBR_W.test(D.text) || dk[0] !== 'נושא חדש:' || D.sents[0].u !== null || ks[ks.length - 1] === 'קודם דוגמה פתורה.' && dk[dk.length - 1] !== ks[ks.length - 1])
      fail(`${id}: the topic line "${t}" goes to the device voice as ${JSON.stringify(D)}`); } }
const tA = Date.now();

/* ---------- B. the game page ---------- */
(async () => {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport:{ width:390, height:844 } });
  await ctx.addInitScript(() => { window.__spoken = []; window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
    const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => [{ name:'Carmit', lang:'he-IL' }, { name:'Samantha', lang:'en-US' }];
      ss.speak = u => { window.__spoken.push(u.lang + ': ' + u.text); setTimeout(() => u.onend && u.onend(), 15); }; ss.cancel = () => {}; } });
  const p = await ctx.newPage();
  p.on('pageerror', e => fail('pageerror: ' + e.message));
  await p.goto(GAME); await p.waitForFunction(() => typeof mathSays === 'function' && typeof heMath === 'function');
  await p.evaluate(() => { S = newProfile({ name:'ZZQX', gender:'m', grade:3, fav:'ball', tips:{ v143:true }, settings:Object.assign(newProfile().settings, { heAudio:true }) });
    STORE = { profiles:[S], cur:S.id };
    // every Hebrew line the game hands to the speech engine, at once (no sound, no waiting): its words, and a Say's sentences and clips
    // (what it plays from the recordings)
    window.__heard = []; window.speak = (t, lang) => { if(lang === 'he') window.__heard.push({ w:heWords(t), s:isSay(t) ? JSON.stringify(t.sents) : null }); return Promise.resolve(true); }; });

  // B1. the same seeded draws give the same Says in the page as in node (the node copy, its DOM stand-in included, is the game)
  const sig = s => s ? s.text + '\u0001' + JSON.stringify(s.sents) : '-';
  const nodeRuns = [];
  for(const id of ids) for(const l of [1, 2, 3]) for(const g of ['m', 'f']){ E.setGender(g); E.setMode('rand', ENG.prng(ENG.seedOf(`${id}|${l}|${g}|page`)));
    const o = []; for(let i = 0; i < PAGE_N; i++){ const P = E.SK[id].gen(l); const S = E.mathSays(P, id); o.push([S.q, S.hint, S.answer, S.example, ...(S.colhint || []), ...(S.opts || []), ...(S.begun || [])].map(sig).join('\u0002')); }
    nodeRuns.push([id, l, g, o]); }
  E.setMode('rand', Math.random);
  const pageRuns = await p.evaluate(({ runs, N }) => {
    const seedOf = s => { let h = 2166136261; for(const c of s){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
    const prng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const sig = s => s ? s.text + '\u0001' + JSON.stringify(s.sents) : '-', R0 = Math.random;
    try{ return runs.map(([id, l, g]) => { S.gender = g; Math.random = prng(seedOf(`${id}|${l}|${g}|page`));
      const o = []; for(let i = 0; i < N; i++){ const P = SK[id].gen(l); const X = mathSays(P, id); o.push([X.q, X.hint, X.answer, X.example, ...(X.colhint || []), ...(X.opts || []), ...(X.begun || [])].map(sig).join('\u0002')); }
      return o; }); }
    finally{ Math.random = R0; }
  }, { runs:nodeRuns.map(r => r.slice(0, 3)), N:PAGE_N });
  let same = 0;
  nodeRuns.forEach(([id, l, g, o], r) => { const q = pageRuns[r]; const i = o.findIndex((x, j) => x !== q[j]);
    if(i < 0) same++; else once('page ' + id, `${id} L${l} ${g}: problem ${i} is said differently in the page and in node:\n    page: ${q[i].slice(0, 300)}\n    node: ${o[i].slice(0, 300)}`); });
  if(same !== nodeRuns.length) fail(`B1: ${nodeRuns.length - same} of ${nodeRuns.length} runs differ between the page and node`);

  // B2. the game says what mathSays says: real exercises (Hebrew instructions on) and worked examples, heard at the speech engine
  const LIVE = [['g1.word', 2], ['g2.wordCmp', 1], ['g2.place', 1], ['g6.ratio', 1], ['g5.decAS', 3], ['g6.circle', 1], ['g4.units', 3], ['g3.time', 2], ['g2.dur', 1],
    ['g5.mixed', 3], ['g4.fracAdd', 3], ['g5.fracNL', 3], ['g4.div39', 2], ['g3.col', 2], ['g4.vmul', 1], ['g1.cmp', 1], ['g3.rem', 1], ['g6.units', 3], ['g1.clock', 1], ['g1.day', 1], ['g1.day', 2], ['g2.parity', 2], ['g2.tri', 2]];
  let live = 0;
  for(const [sk, lvl] of LIVE){
    const r = await p.evaluate(async ([sk, lvl]) => {
      let hs = []; const out = [], w = ms => new Promise(f => setTimeout(f, ms)), txt = s => s ? s.text : null;
      const heard = () => { const x = window.__heard.splice(0); hs = x.map(y => y.s); return x.map(y => y.w); }, clips = s => JSON.stringify([JSON.stringify(s.sents)]);
      Object.assign(S.tips, coachMarks()); S.settings.heAudio = true; S.math.skills[sk] = { s:1, n:3, ok:3, due:0, up:'' }; window.__heard = [];
      runLesson({ id:'mv-' + sk, kind:'mlearn', grade:1, skill:sk, unit:MUNITS[1][0] }, [{ t:'math', skill:sk, lvl, key:sk, lo:lvl }], { finish:()=>{}, back:()=>{}, restart:()=>{} });
      await w(600); const P = L.curP, M = mathSays(P, sk), opts = (M.opts || []).map(txt); if(M.opts) await w(1200);      // the answers in words follow the question
      let h = heard(); if(M.opts && JSON.stringify(h) !== JSON.stringify([M.q.text, ...opts])) out.push(`the question and its answers were heard as ${JSON.stringify(h)}, mathSays: "${M.q.text}" ${opts.join(' / ')}`);
      else if(!M.opts && !P.expr && JSON.stringify(h) !== JSON.stringify([M.q.text])) out.push(`the question was heard as ${JSON.stringify(h)}, mathSays: "${M.q.text}"`);
      else if(!P.expr && JSON.stringify(hs.slice(0, 1)) !== clips(M.q)) out.push(`the question was said from other clips: ${hs}, mathSays: ${JSON.stringify(M.q.sents)}`);
      document.querySelector('#stage .prompt .bubble').click(); await w(M.opts ? 1500 : 50); h = heard();
      if(JSON.stringify(h) !== JSON.stringify([M.qtap.text, ...opts])) out.push(`a tap on the bubble said ${JSON.stringify(h)}, mathSays: "${M.qtap.text}"`);
      else if(JSON.stringify(hs.slice(0, 1)) !== clips(M.qtap)) out.push(`a tap on the bubble was said from other clips: ${hs}, mathSays: ${JSON.stringify(M.qtap.sents)}`);
      const keys = v => { for(const ch of String(v)) [...document.querySelectorAll('.numpad .key')].find(k => k.textContent === ch).click(); };
      const pad = () => { [...document.querySelectorAll('.numpad .key')].filter(k => k.textContent === '⌫').forEach(k => { for(let i = 0; i < 12; i++) k.click(); }); };
      const right = P.type === 'cmp' ? ['<', '=', '>'].indexOf(P.ans) : P.type === 'yn' ? (P.ans ? 0 : 1) : P.ans;
      const wrongs = [...document.querySelectorAll('#stage .mchoice')].filter(b => b._i !== right);
      let ans = false;
      if(P.type === 'col'){ const st = colSteps(P.a, P.b, P.op).steps[0];
        [...document.querySelectorAll('.numpad .key')].find(k => k.textContent === String((st.d + 1) % 10)).click(); await w(100); h = heard();
        if(JSON.stringify(h) !== JSON.stringify([M.colhint[0].text])) out.push(`a wrong digit: the column's hint was heard as ${JSON.stringify(h)}, mathSays: "${M.colhint[0].text}"`); }
      else if(P.type === 'num'){ const bad = String(Math.round(P.ans) + 1);
        document.querySelector('.fbox') && document.querySelector('.fbox').click(); keys(bad); document.querySelector('.btn.check').click(); await w(300); h = heard();
        if(JSON.stringify(h) !== JSON.stringify([M.hint.text])) out.push(`a miss: the hint was heard as ${JSON.stringify(h)}, mathSays: "${M.hint.text}"`);
        else if(JSON.stringify(hs) !== clips(M.hint)) out.push(`a miss: the hint was said from other clips: ${hs}, mathSays: ${JSON.stringify(M.hint.sents)}`);
        pad(); keys(bad); document.querySelector('.btn.check').click(); await w(300); h = heard(); ans = true; }
      else if(wrongs.length >= 2){ wrongs[0].click(); await w(300); h = heard();
        if(JSON.stringify(h) !== JSON.stringify([M.hint.text])) out.push(`a wrong choice: the hint was heard as ${JSON.stringify(h)}, mathSays: "${M.hint.text}"`);
        else if(JSON.stringify(hs) !== clips(M.hint)) out.push(`a wrong choice: the hint was said from other clips: ${hs}, mathSays: ${JSON.stringify(M.hint.sents)}`);
        wrongs[1].click(); await w(300); h = heard(); ans = true; }
      else { L.pw.hint(); await w(100); h = heard();
        if(JSON.stringify(h) !== JSON.stringify([M.hint.text])) out.push(`the hint power: the hint was heard as ${JSON.stringify(h)}, mathSays: "${M.hint.text}"`); }
      if(ans){ const want = M.answer && M.answer.ok ? [M.answer.text] : [];
        if(JSON.stringify(h) !== JSON.stringify(want)) out.push(`the second miss: the answer was heard as ${JSON.stringify(h)}, mathSays: ${JSON.stringify(txt(M.answer))}`); }
      L = null;
      // the worked example of the same skill: the problem it shows is caught where the generator makes it
      const g0 = SK[sk].gen; let last = null; SK[sk].gen = l => (last = g0(l));
      try{ runLesson({ id:'mvx-' + sk, kind:'mlearn', grade:1, skill:sk, unit:MUNITS[1][0] }, [{ t:'mexample', skill:sk, lvl, lo:lvl }], { finish:()=>{}, back:()=>{}, restart:()=>{} });
        await w(500); h = heard(); const X = mathSays(last), want = X.example ? [X.example.text] : [];
        if(JSON.stringify(h.slice(1)) !== JSON.stringify(want)) out.push(`the worked example was heard as ${JSON.stringify(h)}, mathSays: ${JSON.stringify(txt(X.example))}`); }
      finally{ SK[sk].gen = g0; L = null; }
      return { out, q:P.q.replace(/<[^>]+>/g, ''), type:P.type };
    }, [sk, lvl]).catch(e => ({ out:['error ' + e.message], q:'' }));
    if(r.out.length) r.out.forEach(m => fail(`B2 ${sk} L${lvl} (${r.type}: ${r.q}): ${m}`)); else live++;
  }
  // B3. where the topic line does not play from its recording (here: no voice/he.js), a skill name with a number is said in words
  const b3 = await p.evaluate(async () => { const H = window.VOICE_HE, w = ms => new Promise(f => setTimeout(f, ms)), out = [];
    try{ window.VOICE_HE = null;
      for(const sk of ['g2.mul', 'g6.d10', 'g1.word']){ window.__heard = [];
        runLesson({ id:'mvt-' + sk, kind:'mlearn', grade:1, skill:sk, unit:MUNITS[1][0] }, [{ t:'mexample', skill:sk, lvl:1, lo:1 }], { finish:()=>{}, back:()=>{}, restart:()=>{} });
        await w(500); const t = 'נושא חדש: ' + SK[sk].name, want = /\d/.test(t) ? mathTopicDev(t).text : t;
        const h0 = window.__heard[0] && window.__heard[0].w;
        if(h0 !== want || /\d/.test(h0)) out.push(`${sk}: the topic line was heard as "${h0}", want "${want}"`); L = null; } }
    finally{ window.VOICE_HE = H; }
    return out; }).catch(e => ['error ' + e.message]);
  b3.forEach(m => fail('B3 ' + m));
  await browser.close();

  /* ---------- report ---------- */
  const secs = x => ((x) / 1000).toFixed(0) + ' s';
  console.log(`A (node): ${st.generated} problems made, ${st.problems} different ones checked (walk ${st.dfsDone} of ${st.dfsRuns} skill-level-gender runs complete at CAP ${CAP}; ${NS} game draws and ${NE} edge draws each), ${st.says} Says (${Object.entries(st.byKind).map(([k, v]) => k + ' ' + v).join(', ')}) in ${secs(tA - t0)}`);
  console.log(`   distinct sentences ${st.sents.size}: ${st.numSents.size} with numbers, ${st.plainSents.size} with none; distinct clip ids ${st.units.size + st.frags.size}: ${st.units.size} number takes (all in heNumVocab: ${[...st.units].every(k => VOC.has(k))}), ${st.frags.size} fragments`);
  console.log(`   elliptic counts and counted answers checked at their sites: ${COUNT_SITES.map(k => k + ' ' + (st.counts.get(k) || 0)).join(', ')}`);
  console.log(`   ${topics} topic lines with a number go to the device voice in words where they do not play from their recording; ${st.devPlain} Says read with π or a unit in words by the device (heDev)`);
  console.log(`B (page): ${same} of ${nodeRuns.length} runs of ${PAGE_N} seeded problems said the same in the page and in node; ${live} of ${LIVE.length} real exercises and worked examples said what mathSays says; B3 ${b3.length ? 'FAILED' : 'ok'} (topic lines without the recordings)`);
  const toStitch = [...st.numSents].filter(t => !LINES[t]).length;
  console.log(`WARNING (not a failure): ${toStitch} sentences with numbers have no recording ` + (PARTS ? `(voice/he.js has ${Object.keys(PARTS).length} parts)` : '(voice/he.js has no "parts" table yet: their words go to the device voice)') +
    `; ${st.whole.size} sentences with numbers already have a whole take; ${st.plainMissing.size} sentences with no number are not recorded`);
  [...st.plainMissing].slice(0, 8).forEach(([t, w]) => console.log(`   not recorded: "${t}"  (${w})`));
  console.log(`   the sentences with numbers that have a whole take: ${[...st.whole].map(x => '"' + x + '"').join(', ')}`);
  console.log(`   ${st.exAlone.size} worked-example questions that played from the recordings now have their answer read in words: the device voice says the line, and where there is none the question plays alone from its recording, as before (e.g. ${[...st.exAlone].slice(0, 3).map(x => '"' + x + '"').join(', ')})`);
  console.log(`${secs(Date.now() - t0)} in all`);
  console.log(errs.length ? errs.join('\n') : 'math voice ok');
  process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
