'use strict';
/* Exact distinct counts (texts and digit sentences, by kind) for the jobs too big for enumerate.js's full walk: the same exhaustive DFS,
   but only 53-bit hashes are kept. One gender only: these skills have no gendered word (checked: stage A found every text in both genders).
   Usage: node exactcount.js g4.big|1 [cap]   -> ../exact/<id>_L<l>.json */
const fs = require('fs'), path = require('path');
const { load, texts } = require('./engine.js');
const [job, capS] = process.argv.slice(2); const [id, ls] = job.split('|'), l = +ls, CAP = +(capS || 60e6);
const E = load(); const OUT = '/tmp/claude-0/s/597170894939/scratchpad/mathvoice/exact'; fs.mkdirSync(OUT, { recursive:true });
const h53 = s => { let a = 2166136261, b = 0x811c9dc5 ^ 0x5bd1e995; for(let i = 0; i < s.length; i++){ const c = s.charCodeAt(i); a ^= c; a = Math.imul(a, 16777619); b ^= c; b = Math.imul(b, 0x01000193) ^ (b >>> 13); }
  return (a >>> 0) * 2097152 + ((b >>> 0) & 0x1FFFFF); };
const T = {}, Sn = {}; let leaves = 0, prunes = 0, done = false; const t0 = Date.now();
E.setGender('m'); E.setShufFull(id === 'g5.mean'); E.setMode('dfs'); E.dfsReset();
for(;;){
  E.dfsStart();
  try{ const p = E.SK[id].gen(l); leaves++;
    for(const [kind, , t] of texts(E, p)){ if(!/\d/.test(t)) continue;
      (T[kind] || (T[kind] = new Set())).add(h53(t));
      const ss = Sn[kind] || (Sn[kind] = new Set()); for(const x of E.heParts(t)) if(/\d/.test(x)) ss.add(h53(x)); } }
  catch(err){ if(E.isPrune(err)) prunes++; else throw err; }
  if(!E.dfsNext()){ done = true; break; }
  if(leaves + prunes >= CAP) break;
  if(leaves % 1e6 === 0) process.stdout.write(`${id} L${l} ${leaves / 1e6}M ${(Date.now() - t0) / 1000}s\n`);
}
const r = { id, level:l, done, leaves, prunes, secs:(Date.now() - t0) / 1000, kinds:Object.fromEntries(Object.keys(T).map(k => [k, { texts:T[k].size, sentences:Sn[k].size }])) };
fs.writeFileSync(path.join(OUT, `${id}_L${l}.json`), JSON.stringify(r));
console.log(JSON.stringify(r));
