/* The text between the numbers of the spoken maths lines (heMath form), as a stitching system would need it recorded: distinct fragments
   per heParts sentence, with kid names and month names left in (they are finite). Prints counts and a duration estimate. */
const fs=require('fs'), path=require('path'), ROBI='/home/user/GAMES/robi';
const pre = `
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)); const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
let S={gender:'m',grade:5,math:{skills:{},done:{},stickers:{}}}; const G=(m,f)=>S&&S.gender==='f'?f:m; const EX={}; const GRADES=['א׳','ב׳','ג׳','ד׳','ה׳','ו׳'];
`;
const O = new Function(pre + fs.readFileSync(path.join(ROBI,'math.js'),'utf8') + '\n;return {SK, setS: v => { S = v; }};')();
const coreSrc = fs.readFileSync(path.join(ROBI,'core.js'),'utf8');
const heTime = new Function(coreSrc.match(/^const heTime = .*$/m)[0] + '\nreturn heTime;')();
const cleanHe = t => String(t).replace(/<[^>]+>/g,' ').replace(/[\p{Extended_Pictographic}️‍]/gu,'').replace(/[\u200e\u200f\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();
const HE_SIGN = {'+':'ועוד', '−':'פחות', '×':'כפול', ':':'חלקי', '=':'שווה'};
const heMath = html => { const t = String(html).replace(/<svg[\s\S]*?<\/svg>/g,' ').replace(/(?:<span class="mw">(\d+)<\/span>)?<span class="fr"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, (_, w, n, m) => ` ${w ? w + ' ו-' : ''}${n} חלקי ${m}`).replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ');
  return heTime(cleanHe(t)).replace(/(^|[\d+−×:=] )\?(?= |$)/g, '$1כמה').replace(/(^|\s)\?(?= [\d+−×:=])/g, '$1כמה').replace(/ ([+−×:=]) /g, (_, x) => ` ${HE_SIGN[x]} `); };
const heParts = t => cleanHe(t).replace(/[֑-ֽֿ-ׇ]/g,'').replace(/\s+([.,!?:;…])/g,'$1').replace(/\s+/g,' ').trim().split(/(?<=[.!?…:])\s+/).map(s=>s.trim()).filter(Boolean);
const frags = new Map(); let sentences = 0, withNum = 0; const sentSet = new Set();
const NUMTOK = /[^\s]*\d[^\s]*/g;
for(const id of Object.keys(O.SK)) for(const gender of ['m','f']) { O.setS({gender, grade:5, math:{skills:{},done:{},stickers:{}}});
 for(let l=1;l<=3;l++) for(let k=0;k<250;k++){ let p; try{ p=O.SK[id].gen(l);}catch(e){continue;}
  const parts=[p.q, p.hint, ...(p.sol||[])].filter(Boolean);     // what Robi reads aloud: the question, the hint, the solution lines
  for(const raw of parts) for(const s of heParts(heMath(raw))){ sentences++; if(!/\d/.test(s)) continue; withNum++; sentSet.add(s);
    const pieces = s.split(NUMTOK).map(x=>x.trim()).filter(x=>/[\u05d0-\u05ea]/.test(x));
    for(const f of pieces){ const o = frags.get(f) || {n:0, id}; o.n++; frags.set(f, o); } } } }
const L = [...frags.entries()].sort((a,b)=>b[1].n-a[1].n);
const letters = L.reduce((s,[f])=>s+(f.match(/[\u05d0-\u05ea]/g)||[]).length,0);
console.log('sentences read', sentences, 'with digits', withNum, 'distinct sentences with digits', sentSet.size);
console.log('distinct text fragments between numbers', L.length, 'letters', letters, 'est. minutes (2.6 letters/syllable, 4.3 syl/s, +0.12 s pads)', ((letters/2.6/4.3 + 0.12*L.length)/60).toFixed(1));
console.log('fragments seen >= 5 times', L.filter(x=>x[1].n>=5).length);
console.log(L.slice(0,60).map(([f,o])=>o.n+'\t'+f).join('\n'));
fs.writeFileSync('/tmp/claude-0/s/597170894939/scratchpad/mathvoice/logs/fragments.json', JSON.stringify(L.map(([f,o])=>({f, n:o.n, id:o.id})), null, 0));
