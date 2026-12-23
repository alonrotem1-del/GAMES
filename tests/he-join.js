/* heJoin, the rule a stitched maths sentence is played by (robi/core.js, docs/math-voice/plan.md §4.3), in Node, through
   tools/voice/he/hejoin.js (the loader the voice pipeline renders with): the speech span (10 ms windows, the threshold, the guards, by the
   clip's kind), a gap after a join (num, word, comma, '+same'), the fades at every span edge, an overlap with its equal-power crossfade,
   the join kinds of a Say's u (heJoinKinds) with the game's own words, the command form, and the same results as tests/lib/engine.js
   (the game's maths speech in Node). The real he.js join table, when there is one, has the keys the rule reads.
   Usage: node he-join.js   ("he join ok" at the end) */
const fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm');
const { execFileSync } = require('child_process');
const HJ = require(path.join(__dirname, '..', 'tools', 'voice', 'he', 'hejoin.js'));
const { heJoin, heSpan, heJoinKinds, HE_JOIN0 } = HJ;
const errs = [], fail = m => errs.push(m), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const near = (a, b) => Math.abs(a - b) < 1e-9;

// the defaults of plan.md §2.6, used when he.js has no join table
if(!eq(HE_JOIN0, { num:0, word:30, comma:140, same:30, guard:[15, 25], fade:4, db:-45 })) fail('HE_JOIN0: ' + JSON.stringify(HE_JOIN0));

// at 1000 Hz a sample is a millisecond and a window 10 samples. A: 400 samples, speech (0.5) in 100..299; B: 300, speech (0.25) in 50..149;
// a low floor (0.001, -60 dBFS) elsewhere, so the fades show at the span edges
const R = 1000, BG = Math.fround(0.001);
const clip = (n, a, b, v) => { const x = new Float32Array(n).fill(BG); x.fill(v, a, b); return x; };
const A = clip(400, 100, 300, 0.5), B = clip(300, 50, 150, 0.25), J = Object.assign({}, HE_JOIN0);
const fin = (k, F) => 0.5 - 0.5 * Math.cos(Math.PI * (k + 0.5) / F);

// the speech span: the first and last window at or over db, the guards around it, clamped to the clip
if(!eq(heSpan(A, R, J), [85, 325]) || !eq(heSpan(B, R, J), [35, 175])) fail(`heSpan: ${JSON.stringify([heSpan(A, R, J), heSpan(B, R, J)])}, want [85,325] [35,175]`);
const Jd = db => Object.assign({}, J, { db });
if(!eq(heSpan(B, R, Jd(-11)), [0, 300])) fail('heSpan: a clip with no window over the threshold is kept whole: ' + JSON.stringify(heSpan(B, R, Jd(-11))));
if(!eq(heSpan(B, R, Jd(-12.05)), [35, 175])) fail('heSpan: 0.25 (-12.04 dBFS) is over -12.05');
if(!eq(heSpan(A, R, Jd(-6)), [0, 400]) || !eq(heSpan(A, R, Jd(-6.03)), [85, 325])) fail('heSpan: the threshold at -6.02 dBFS');
const part = clip(400, 103, 297, 0.5);      // speech that starts and ends inside a window: that window counts (its level is over -45)
if(!eq(heSpan(part, R, J), [85, 325])) fail('heSpan: a window with some speech in it: ' + JSON.stringify(heSpan(part, R, J)));
const quiet = clip(400, 100, 300, Math.fround(0.0056));      // -45.04 dBFS: under the threshold
if(!eq(heSpan(quiet, R, J), [0, 400]) || !eq(heSpan(clip(400, 100, 300, Math.fround(0.0057)), R, J), [85, 325])) fail('heSpan: the threshold at -45 dBFS');
if(!eq(heSpan(new Float32Array(5), R, J), [0, 5])) fail('heSpan: a clip shorter than a window is kept whole');
// guards: by the clip's kind when he.js has a guards table, else guard; clamped to the clip
const Jg = Object.assign({}, J, { guards:{ n:[0, 0], x:[5, 40] } });
if(!eq(heSpan(A, R, Jg, 'n'), [100, 300]) || !eq(heSpan(A, R, Jg, 'x'), [95, 340]) || !eq(heSpan(A, R, Jg, 'q'), [85, 325]) || !eq(heSpan(A, R, Jg), [85, 325]))
  fail('heSpan: guards by kind: ' + JSON.stringify([heSpan(A, R, Jg, 'n'), heSpan(A, R, Jg, 'x'), heSpan(A, R, Jg, 'q')]));
if(!eq(heSpan(A, R, Object.assign({}, J, { guard:[200, 500] })), [0, 400])) fail('heSpan: guards are clamped to the clip');
// at 24 kHz and 44.1 kHz: windows of 240 and 441 samples, guards rounded with Math.round (a half goes up)
const A24 = clip(9600, 2400, 7200, 0.5);
if(!eq(heSpan(A24, 24000, J), [2040, 7800])) fail('heSpan at 24 kHz: ' + JSON.stringify(heSpan(A24, 24000, J)));
const A44 = clip(17640, 4410, 13230, 0.5);
if(!eq(heSpan(A44, 44100, J), [4410 - 662, 13230 + 1103])) fail('heSpan at 44.1 kHz (15 ms = 661.5 -> 662, 25 ms = 1102.5 -> 1103): ' + JSON.stringify(heSpan(A44, 44100, J)));

// a gap: the spans with g ms of silence between them, a 4 ms raised-cosine fade at every span edge
const at = (out, i, want, what) => { if(!near(out[i], Math.fround(want))) fail(`${what}: sample ${i} is ${out[i]}, want ${Math.fround(want)}`); };
let o = heJoin([A, B], ['word'], R, J);
if(o.length !== 240 + 30 + 140) fail(`heJoin word: ${o.length} samples, want 410`);
else {
  if(Array.from(o.subarray(240, 270)).some(v => v !== 0)) fail('heJoin word: the 30 ms gap is not silent');
  at(o, 0, BG * fin(0, 4), 'heJoin word, the first span\'s fade-in'); at(o, 3, BG * fin(3, 4), 'heJoin word, fade-in'); at(o, 4, BG, 'heJoin word, after the fade');
  at(o, 15, 0.5, 'heJoin word, speech'); at(o, 239, BG * fin(0, 4), 'heJoin word, fade-out'); at(o, 236, BG * fin(3, 4), 'heJoin word, fade-out');
  at(o, 270, BG * fin(0, 4), 'heJoin word, the second span\'s fade-in'); at(o, 285, 0.25, 'heJoin word, speech of B'); at(o, 409, BG * fin(0, 4), 'heJoin word, the last span\'s fade-out');
}
for(const [j, g] of [['num', 0], ['comma', 140], ['word+same', 60], ['comma+same', 170], ['num+same', 30], ['odd', 30]]){
  const x = heJoin([A, B], [j], R, J);
  if(x.length !== 240 + g + 140) fail(`heJoin ${j}: ${x.length} samples, want ${240 + g + 140}`);
}
o = heJoin([A, B], ['num'], R, J);
at(o, 239, BG * fin(0, 4), 'heJoin num, fade-out'); at(o, 240, BG * fin(0, 4), 'heJoin num, fade-in');
o = heJoin([A, B], ['num'], R, Object.assign({}, J, { fade:0 }));
at(o, 0, BG, 'heJoin, no fade'); at(o, 239, BG, 'heJoin, no fade');
// a fade is at most half a span
o = heJoin([clip(6, 0, 6, 0.5)], [], R, Object.assign({}, J, { fade:10 }));
if(o.length !== 6) fail('heJoin: one clip is its span'); else { at(o, 0, 0.5 * fin(0, 3), 'heJoin, a fade of half a short span'); at(o, 5, 0.5 * fin(0, 3), 'heJoin, a fade of half a short span'); }

// an overlap (a gap under 0): the spans overlap by |g| ms with an equal-power crossfade and no other fade there
o = heJoin([A, B], ['num'], R, Object.assign({}, J, { num:-20 }));
if(o.length !== 240 + 140 - 20) fail(`heJoin overlap: ${o.length} samples, want 360`);
else {
  for(let k = 0; k < 20; k++){ const t = (k + 0.5) / 20, a = A[85 + 220 + k] * Math.cos(Math.PI / 2 * t), b = B[35 + k] * Math.sin(Math.PI / 2 * t);
    at(o, 220 + k, a + b, 'heJoin overlap, the crossfade'); }
  at(o, 219, BG, 'heJoin overlap, no fade before the crossfade'); at(o, 0, BG * fin(0, 4), 'heJoin overlap, the first fade-in'); at(o, 359, BG * fin(0, 4), 'heJoin overlap, the last fade-out');
}
o = heJoin([A, B], ['word'], R, Object.assign({}, J, { word:-1000 }));
if(o.length !== 240 + 140 - 70) fail(`heJoin: an overlap is at most half of each span (${o.length} samples, want 310)`);
// the same in a row of three, a gap and an overlap
o = heJoin([A, B, A], ['comma', 'num+same'], R, Object.assign({}, J, { num:-50 }));
if(o.length !== 240 + 140 + 140 + 240 - 20) fail(`heJoin three: ${o.length} samples, want 740`);
if(heJoin([], [], R, J).length !== 0) fail('heJoin: no clips is no sound');
// the spans given are used (the game finds them once per decoded part)
if(!eq(Array.from(heJoin([A, B], ['word'], R, J, null, [[100, 300], [50, 150]])), Array.from(heJoin([A, B], ['word'], R, Object.assign({}, J, { guard:[0, 0] })))))
  fail('heJoin: spans given are not used');

// the join kinds of a Say's u: ',' a comma; two number units num; a fragment or a sign word (n|w:) on either side word; '+same' on a shared
// letter (final forms folded)
const T = { 'n|f:5|M':'חמש', 'n|frn:8|F':'שמיניות', 'n|w:ועוד|M':'ועוד', 'n|f:3|M':'שלוש', 'n|a|M':'שש', 'n|b|M':'מאות', 'n|c|M':'שלושים' };
const tx = k => k.startsWith('x|') ? k.slice(2) : T[k];
const K = u => heJoinKinds(u, tx);
const cases = [
  [['x|לדני היו', 'n|f:3|M', 'x|תפוחים.'], ['word', 'word']],
  [['n|f:5|M', 'n|frn:8|F'], ['num+same']],
  [['n|f:5|M', 'n|w:ועוד|M', 'n|f:3|M'], ['word', 'word']],
  [[',', 'n|a|M', ',', ',', 'n|b|M', ','], ['comma']],
  [['n|a|M', ',', 'n|f:3|M'], ['comma+same']],
  [['x|עשרים', 'x|מטבעות'], ['word+same']],
  [['n|c|M', 'x|מטרים.'], ['word+same']],
  [['x|"לדני"', 'x|(היו)'], ['word']], [['x|"לדני"', 'x|(יש)'], ['word+same']],
];
for(const [u, want] of cases){ const k = K(u);
  if(!eq(k.joins, want) || k.keys.length !== u.filter(x => x !== ',').length || k.kinds.join('') !== k.keys.map(x => x[0]).join('')) fail(`heJoinKinds ${JSON.stringify(u)}: ${JSON.stringify(k)}, want ${JSON.stringify(want)}`); }
if(!eq(K(null), { keys:[], joins:[], kinds:[] }) || !eq(K([]), { keys:[], joins:[], kinds:[] })) fail('heJoinKinds: no u');

// with the game's own words (tests/lib/engine.js: core.js's maths speech in Node), and the same rule as hejoin.js loads
const E = require('./lib/engine.js').load();
const FR = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
if(HJ.unitText('n|f:5|M') !== 'חמש' || HJ.unitText('n|frn:8|F') !== 'שמיניות' || HJ.unitText('x|תפוחים.') !== 'תפוחים.' || HJ.unitText('n|pv:עשרות:1|M') !== 'אחת עשרות')
  fail('unitText: ' + ['n|f:5|M', 'n|frn:8|F', 'n|pv:עשרות:1|M'].map(HJ.unitText).join(', '));
const say = h => E.heMath(h).sents.find(s => s.u).u;
const real = [[FR(5, 8), ['num+same']], ['6 מאות, 1 עשרות ו-6 אחדות.', ['comma', 'num']], ['<span class="ex">5 + 3 = 8</span>', ['word', 'word', 'word+same', 'word']],
  ['לדני היו 13 תפוחים.', ['word', 'word']], ['השעה 7:45.', ['word', 'num', 'num', 'word']]];
for(const [h, want] of real){ const k = heJoinKinds(say(h), HJ.unitText), k2 = E.heJoinKinds(say(h), E.heUnitText);
  if(!eq(k.joins, want)) fail(`heJoinKinds of "${h}": ${JSON.stringify(k.joins)}, want ${JSON.stringify(want)} (${JSON.stringify(k.keys)})`);
  if(!eq(k, k2)) fail(`heJoinKinds of "${h}": hejoin.js and engine.js differ`); }
const voc = E.heNumVocab(), noText = voc.filter(x => HJ.unitText(x.key) !== x.text);
if(noText.length) fail(`unitText: ${noText.length} number clips not as heNumVocab says them, e.g. ${JSON.stringify(noText.slice(0, 3))}`);
let seed = 11; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
for(let c = 0; c < 20; c++){
  const rate = [24000, 44100, 48000][c % 3], n = 1 + Math.floor(rnd() * 4), cl = [], jn = [], kd = [];
  for(let i = 0; i < n; i++){ const len = Math.floor(rate * (0.1 + rnd() * 0.4)), a = Math.floor(len * rnd() * 0.3), b = len - Math.floor(len * rnd() * 0.3), x = new Float32Array(len);
    for(let k = 0; k < len; k++) x[k] = k >= a && k < b ? 0.3 * Math.sin(k / 9 + i) : 0.003 * (rnd() - 0.5);
    cl.push(x); kd.push(rnd() < 0.5 ? 'n' : 'x'); if(i) jn.push(['num', 'word', 'comma'][Math.floor(rnd() * 3)] + (rnd() < 0.3 ? '+same' : '')); }
  const JJ = Object.assign({}, J, { num:[0, -20, 8][c % 3], fade:[4, 0, 6][c % 3] }, c % 4 === 1 ? { guards:{ n:[10, 20], x:[20, 35] } } : {});
  const a1 = heJoin(cl, jn, rate, JJ, kd), a2 = E.heJoin(cl, jn, rate, JJ, kd);
  if(a1.length !== a2.length || a1.some((v, i) => v !== a2[i])) { fail(`case ${c}: hejoin.js and engine.js render differently`); break; }
}

// the command form: raw float32 in and out
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'robi-hejoin-'));
try{
  const w = (f, x) => fs.writeFileSync(path.join(TMP, f), Buffer.from(x.buffer, x.byteOffset, x.byteLength));
  w('a.f32', A); w('b.f32', B);
  fs.writeFileSync(path.join(TMP, 'job.json'), JSON.stringify({ rate:R, join:{ word:45 }, clips:['a.f32', 'b.f32'], joins:['word+same'], kinds:['x', 'n'] }));
  const info = JSON.parse(execFileSync('node', [path.join(__dirname, '..', 'tools', 'voice', 'he', 'hejoin.js'), path.join(TMP, 'job.json'), path.join(TMP, 'out.f32')], { encoding:'utf8' }));
  const b = fs.readFileSync(path.join(TMP, 'out.f32')), got = new Float32Array(b.buffer, b.byteOffset, b.length >> 2);
  const want = heJoin([A, B], ['word+same'], R, Object.assign({}, J, { word:45 }), ['x', 'n']);
  if(got.length !== want.length || got.some((v, i) => v !== want[i]) || info.samples !== want.length || !eq(info.spans, [[85, 325], [35, 175]])) fail('hejoin.js as a command: ' + JSON.stringify(info));
  fs.writeFileSync(path.join(TMP, 'job2.json'), JSON.stringify({ rate:R, clips:['a.f32', 'b.f32'], u:['n|f:5|M', 'n|frn:8|F'] }));
  const info2 = JSON.parse(execFileSync('node', [path.join(__dirname, '..', 'tools', 'voice', 'he', 'hejoin.js'), path.join(TMP, 'job2.json'), path.join(TMP, 'out2.f32')], { encoding:'utf8' }));
  if(!eq(info2.joins, ['num+same']) || info2.samples !== 240 + 30 + 140) fail('hejoin.js as a command, with u: ' + JSON.stringify(info2));
} finally { fs.rmSync(TMP, { recursive:true, force:true }); }

// the real he.js: a join table, when there is one, has numbers where the rule reads numbers
const win = {}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'robi', 'voice', 'he.js'), 'utf8'), { window:win });
const RJ = win.VOICE_HE && win.VOICE_HE.join, pair = v => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite);
if(RJ !== undefined){
  if(!RJ || typeof RJ !== 'object') fail('he.js join is not a table');
  else {
    ['num', 'word', 'comma', 'same', 'fade', 'db'].forEach(k => { if(k in RJ && !Number.isFinite(RJ[k])) fail(`he.js join.${k} is not a number: ${JSON.stringify(RJ[k])}`); });
    if('guard' in RJ && !pair(RJ.guard)) fail('he.js join.guard is not [pre, post]');
    if('guards' in RJ && (!RJ.guards || typeof RJ.guards !== 'object' || !Object.values(RJ.guards).every(pair))) fail('he.js join.guards is not {kind: [pre, post]}');
    if(!(HJ.joinTable(RJ).fade >= 0)) fail('he.js join.fade under 0');
  }
}
console.log(`heJoin: ${cases.length + real.length} join-kind cases, 20 random renders against engine.js` + (RJ ? `, the real he.js join ${JSON.stringify(RJ)}` : ', the real he.js has no join table yet (HE_JOIN0)'));
if(errs.length){ errs.forEach(e => console.error('FAIL', e)); process.exitCode = 1; }
else console.log('he join ok');
