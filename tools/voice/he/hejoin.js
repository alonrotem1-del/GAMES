/* heJoin in Node: the game's rule for a stitched sentence (docs/math-voice/plan.md §4.3), loaded from robi/core.js itself (the block from
   "a stitched sentence" to "end of heJoin"), so a render here is exactly what the game plays. core.js documents the rule.

   In a Node script:
     const HJ = require('<repo>/tools/voice/he/hejoin.js');
     HJ.heJoin(clips, joins, rate, J, kinds, spans) -> Float32Array      // J: he.js join; HJ.joinTable(he) fills the keys it lacks from HE_JOIN0
     HJ.heSpan(x, rate, J, kind) -> [a, b]
     HJ.heJoinKinds(u, HJ.unitText) -> { keys, joins, kinds }            // a Say sentence's u; unitText: the game's words of a clip id
   unitText loads the game's maths speech (tests/lib/engine.js) on first use.

   As a command (for scripts in other languages, such as check-he.py):
     node tools/voice/he/hejoin.js <job.json> <out.f32>
   job.json: { "rate": 24000, "join": {he.js join, or null for HE_JOIN0}, "clips": ["<raw float32 little-endian mono file>", ...],
               and either "joins": ["word", "num+same", ...] with "kinds": ["x", "n", ...], or "u": [a Say sentence's u] }
   It writes the sentence as raw float32 little-endian mono, and prints {"samples", "joins", "kinds", "spans"} as JSON. */
const fs = require('fs'), path = require('path');
const CORE = path.join(__dirname, '..', '..', '..', 'robi', 'core.js');

function load(src){
  const m = String(src).match(/^\/\* -{10} a stitched sentence[\s\S]*?^\/\* end of heJoin \*\/$/m);
  if(!m) throw new Error('core.js: the heJoin block was not found');
  return new Function(m[0] + '\nreturn { HE_JOIN0, heSpan, heJoin, heJoinKinds };')();
}
const H = load(fs.readFileSync(CORE, 'utf8'));
let game = null;
const unitText = k => (game || (game = require(path.join(__dirname, '..', '..', '..', 'tests', 'lib', 'engine.js')).load())).heUnitText(k);
const joinTable = j => j && typeof j === 'object' ? Object.assign({}, H.HE_JOIN0, j) : H.HE_JOIN0;
module.exports = Object.assign({ load, unitText, joinTable, CORE }, H);

if(require.main === module){
  const [job, out] = process.argv.slice(2);
  if(!job || !out){ console.error('usage: node hejoin.js <job.json> <out.f32>'); process.exit(2); }
  const J0 = JSON.parse(fs.readFileSync(job, 'utf8')), J = joinTable(J0.join), rate = +J0.rate;
  const clips = J0.clips.map(f => { const b = fs.readFileSync(path.resolve(path.dirname(job), f)); return new Float32Array(b.buffer, b.byteOffset, b.length >> 2).slice(); });
  const k = J0.u ? H.heJoinKinds(J0.u, unitText) : { joins:J0.joins || [], kinds:J0.kinds || null };
  if(k.joins.length !== clips.length - 1) throw new Error(`${clips.length} clips need ${clips.length - 1} joins, not ${k.joins.length}`);
  const spans = clips.map((c, i) => H.heSpan(c, rate, J, k.kinds && k.kinds[i]));
  const pcm = H.heJoin(clips, k.joins, rate, J, k.kinds, spans);
  fs.writeFileSync(out, Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength));
  console.log(JSON.stringify({ samples:pcm.length, joins:k.joins, kinds:k.kinds, spans }));
}
