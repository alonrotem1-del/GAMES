/* Every maths generator, 400 problems per level (2,000 for the new and changed skills), with Hebrew wording checks, the meaning of the
   clock and time items, the map's structure, the locking with tracks, the lesson levels, the migration of old saves, mixed practice, the
   hub ring, the spoken times and the parents' activity families. Loads math.js alone (no STORE): this also proves the migration guard. */
const fs=require('fs'), path=require('path'), ROBI = path.join(__dirname,'..','robi');
const pre = `
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)); const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
let S={gender:'m',grade:5,math:{skills:{},done:{},stickers:{}}}; const G=(m,f)=>S&&S.gender==='f'?f:m; const EX={}; const GRADES=['א׳','ב׳','ג׳','ד׳','ה׳','ו׳']; let L=null, GOLD_NEXT=false;
`;
const code = pre + fs.readFileSync(path.join(ROBI,'math.js'),'utf8') + `\n;return {SK, MUNITS, WARMUP, OLD_WARMUP, TRACKS, WARM_GATE, TRACK_OPEN, MATH_V, mathPath, mathState, mathNext, mathMigrate,
  mathProgress, buildMath, mathDue, checkFrac, fmt, colSteps, NAMES_M, NAMES_F, FR_PL, visDots, visBlocks, solLine, mathHintHTML, clockSVG, triSides, shapeArea, barSVG2, boxSVG, solStart, stairLv, mathEarly, mathHelp, setS: v => { S = v; }, setL: v => { L = v; }, setGold: v => { GOLD_NEXT = v; }};`;
const O = new Function(code)(), {SK, MUNITS, checkFrac, fmt, colSteps} = O;
// the real heTime (core.js) and PD_FAMILY / pdFamily (parents.js), taken from their files
const coreSrc = fs.readFileSync(path.join(ROBI,'core.js'),'utf8'), parSrc = fs.readFileSync(path.join(ROBI,'parents.js'),'utf8');
const heTime = new Function(coreSrc.match(/^const heTime = .*$/m)[0] + '\nreturn heTime;')();
const pdFamily = new Function(parSrc.match(/^const PD_FAMILY = \[[\s\S]*?^\];/m)[0] + '\n' + parSrc.match(/^const pdFamily = .*$/m)[0] + '\nreturn pdFamily;')();

let errors = 0, total = 0; const report = {};
const bad = (id, l, msg, p) => { errors++; const k = id+l+msg.slice(0,30); if((report[k]||0) < 2){ report[k]=(report[k]||0)+1; console.log('✗', id, l==null?'':'L'+l, msg, p ? JSON.stringify(p).slice(0,300) : ''); } };
const strip = s => String(s == null ? '' : s).replace(/<svg[\s\S]*?<\/svg>/g,'[pic]').replace(/<span class="fr"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, '$1/$2').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const words = p => strip([p.q, p.hint, ...(p.sol||[]), ...(p.opts||[]).filter(o=>!/<svg/.test(o))].join(' | '));
const PLURAL = 'שעות|ימים|דקות|שבועות|קוביות|ריבועים|שנתות|חלקים|חודשים|מעלות|תפוחים|כדורים|מדבקות|עפרונות|סוכריות|ציפורים|פרפרים|קודקודים|צלעות|משבצות' +
  '|פעמים|שלמים|ילדים|בנים|בנות|עוגיות|ממתקים|שקיות|פיצות|שקלים|מטרים|ליטרים|שיעורים|קבוצות|נקודות|ספרות|זוויות|צעדים|מקומות';
const ONE_PL = new RegExp(`(^|[^\\d.,:/])1 (${PLURAL})(?![\\u0590-\\u05ff])`), TWO_PL = /(^|[^\d.,:])2 (שעות|ימים|שבועות|חודשים|שנים)/;
/* a place-value count is always plural with its digit, also 1 ("1 עשרות", "1 מאות", "1 עשיריות": the owner's rule), never "עשרת אחת" (the rule "עשירית אחת = 10 מאיות" is not a count) */
const PV_ONE = w => /(עשרת|מאה|רבבה|עשירית|מאית|אלפית) אחת|(אלף|מיליון) אחד/.test(w);
/* an answer given away: the hint ends a sum on the answer ("… = 42", also at the end of a sentence: "= 10.") that the question does not already show, or names the right choice
   (a computed one, with a number in it: a time, an amount) and no wrong one. A rule word in a hint ("זוגי", "ראשוני") is not an answer */
const giveaway = p => { const h = strip(p.hint), q = strip([p.q, p.expr].join(' '));
  if(p.type==='num'){ const a = fmt(p.ans), re = new RegExp(`= ${a.replace(/[.,]/g,'\\$&')}(?!\\d|[.,]\\d)`); return re.test(h) && !re.test(q); }
  if(p.type==='mc' && !p.pics){ const o = p.opts.map(strip), has = (t, x) => new RegExp(`(^|[^\\d])${x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?![\\d])`).test(t);
    return /\d/.test(o[p.ans]) && has(h, o[p.ans]) && !has(q, o[p.ans]) && !o.some((x,i)=>i!==p.ans && has(h, x)); }
  if(p.type==='frac'){ return new RegExp(`(^|[^\\d])${p.an}/${p.ad}([^\\d]|$)`).test(h) && !q.includes(`${p.an}/${p.ad}`); }
  return false; };

/* ---------- 1. every skill on the map: the generator checks (2,000 per level for the new and changed skills) ---------- */
const NEW = ['g1.len','g1.clock','g1.day','g1.place','g1.tens','g1.word','g1.add20','g2.len','g2.solid','g2.tri','g2.time','g2.dur','g2.place','g2.as100','g2.col','g3.time','g3.dur','g4.comp','g4.box','g4.fracPart','g4.units','g4.cal','g5.deg','g5.quad'];
const all = [...new Set(Object.values(MUNITS).flat().flatMap(u=>u.skills))], onTrack = Object.values(MUNITS).flat().filter(u=>!u.warm).flatMap(u=>u.skills);
for(const id of Object.keys(SK)) if(!onTrack.includes(id)) bad(id, null, 'skill on no track');
for(const id of all) if(!SK[id]) bad(id, null, 'missing skill');
const twice = onTrack.filter((x,i)=>onTrack.indexOf(x)!==i); if(twice.length) bad('map', null, 'skill on two tracks: ' + twice.join());
NEW.forEach(id=>{ if(!SK[id]) bad(id, null, 'new skill missing'); });
const gave = {}; let sums = 0;
for(const id of all){
  for(let l=1;l<=3;l++) for(let k=0;k<(NEW.includes(id)?2000:400);k++){
    total++; let p;
    try{ p = SK[id].gen(l); }catch(e){ bad(id,l,'THROW '+e.message); continue; }
    const txt = [p.q,p.expr,p.hint,...(p.sol||[]),...(p.opts||[])].join(' | ');
    if(/undefined|NaN|Infinity|\[object/.test(txt)) bad(id,l,'bad text',p);
    if(!p.q) bad(id,l,'no q',p);
    if(!p.sol || !p.sol.length) bad(id,l,'no sol',p);
    if(!p.hint) bad(id,l,'no hint',p);
    // every sum written in a solution is right, whatever words stand round it
    for(const line of p.sol||[]) for(const m of strip(line).matchAll(/(?:^|[^\d.,\/:+−×] ?)((?:\d[\d,]*(?:\.\d+)?)(?: [+−×:] \d[\d,]*(?:\.\d+)?)+) = (\d[\d,]*(?:\.\d+)?)(?![\d%\/]|[.,]\d| [+−×:]| ושארית)/g)){
      const v = eval(m[1].replace(/,/g,'').replace(/−/g,'-').replace(/×/g,'*').replace(/:/g,'/').replace(/(^|[^\d.])0+(?=\d)/g,'$1')); sums++; if(Math.abs(v - m[2].replace(/,/g,'')) > 1e-6) bad(id,l,`a wrong sum in the solution: ${m[0]}`,p); }
    if(giveaway(p)) gave[id+' L'+l] = (gave[id+' L'+l]||0) + 1;
    { const w = words(p); if(ONE_PL.test(w)) bad(id,l,'"1" with a plural noun', w); if(PV_ONE(w)) bad(id,l,'a place-value count of 1 in the singular ("1 עשרות", not "עשרת אחת")', w); if(TWO_PL.test(w)) bad(id,l,'"2 שעות/ימים/שבועות" (Hebrew says שעתיים, יומיים, שבועיים)', w); }
    if(NEW.includes(id)){
      const w = words(p);
      if(p.type==='num' && p.unit && p.ans===1) bad(id,l,'answer 1 with a plural unit: '+p.unit,p);
      if(/ \+ 0 =|− 0 =/.test(w) || (id!=='g4.comp' && / × 1 =/.test(w))) bad(id,l,'empty step', w);
      if(/(^|[^\d,.])0\d/.test(w.replace(/\d+:\d\d/g,''))) bad(id,l,'a leading zero', w);
    }
    if(/כופלים ב-1\.|מזיזים את הנקודה 1 /.test(words(p))) bad(id,l,'an empty step in words ("כופלים ב-1", "1 מקומות")', words(p));
    switch(p.type){
      case 'num': {
        if(typeof p.ans!=='number' || !isFinite(p.ans)) bad(id,l,'ans',p);
        if(p.ans<0) bad(id,l,'negative',p);
        if(p.expr && /^[\d,.\s+−×:()]+= \?$/.test(p.expr)){
          const e = p.expr.replace(/= \?$/,'').replace(/,/g,'').replace(/−/g,'-').replace(/×/g,'*').replace(/:/g,'/');
          const v = eval(e); if(Math.abs(v-p.ans)>1e-6) bad(id,l,`expr ${e}=${v} vs ${p.ans}`,p);
        }
        if(!Number.isInteger(p.ans) && !p.dec) bad(id,l,'decimal answer but no dec key',p);
        if(Math.abs(Math.round(p.ans*1e6)/1e6 - p.ans) > 1e-9) bad(id,l,'float noise ans',p);
        break; }
      case 'fields': if(!p.fields.every(f=>Number.isInteger(f.ans)&&f.ans>=0)) bad(id,l,'fields',p);
        if(p.fields.length===2 && /שארית|נשארו/.test(p.fields[1].label) && p.expr){ const m=p.expr.replace(/,/g,'').match(/(\d+) : (\d+)/); if(m){ const n=+m[1], d=+m[2]; if(Math.floor(n/d)!==p.fields[0].ans || n%d!==p.fields[1].ans) bad(id,l,'rem wrong',p); } }
        break;
      case 'frac': if(!Number.isInteger(p.an)||!Number.isInteger(p.ad)||p.ad<=0||p.an<0) bad(id,l,'frac ints',p);
        else { // the shown answer must pass its own check
          const w=Math.floor(p.an/p.ad), r=p.an%p.ad;
          let vals = p.mode==='improper' ? {w:'',n:String(p.an),d:String(p.ad)} : (r? {w:w?String(w):'', n:String(r), d:String(p.ad)} : {w:String(w),n:'',d:''});
          if(p.whole===false && w && p.mode!=='improper') vals={w:'',n:String(p.an),d:String(p.ad)};
          const c = checkFrac(p, vals); if(c!==true) bad(id,l,'own answer rejected '+JSON.stringify(c)+' '+JSON.stringify(vals),p);
          if(p.mode==='mixed' && p.an<p.ad) bad(id,l,'mixed but <1',p);
        }
        break;
      case 'mc': if(!(p.opts.length>=2) || p.ans<0 || p.ans>=p.opts.length) bad(id,l,'mc',p);
        if(new Set(p.opts).size!==p.opts.length) bad(id,l,'dup opts',p); break;
      case 'cmp': if(!['<','=','>'].includes(p.ans)) bad(id,l,'cmp',p);
        // "4/5 ? 4/5": its hint does not apply. g1.cmp ("גדול, קטן או שווה") and g2.order L3 ask "9 ? 9" on purpose
        if(p.expr && id!=='g1.cmp' && !(id==='g2.order' && l===3)){ const [lh, rh] = strip(p.expr).split(' ? '); if(lh===rh) bad(id,l,'the same on both sides',p); }
        break;
      case 'yn': if(typeof p.ans!=='boolean') bad(id,l,'yn',p); break;
      case 'nl': { const n=p.nl; if(!(p.ans>=n.min-1e-9 && p.ans<=n.max+1e-9)) bad(id,l,'nl range',p);
        const snapped=Math.round(p.ans/n.snap)*n.snap; if(Math.abs(snapped-p.ans)>n.tol+1e-9) bad(id,l,'nl not reachable',p); break; }
      case 'col': { // a column exercise: the steps (one digit per box, from the ones) spell the answer, and it fits the grid
        if(!['+','−','×'].includes(p.op) || ![p.a,p.b].every(v=>Number.isInteger(v)&&v>0)){ bad(id,l,'col operands',p); break; }
        if(p.ans !== (p.op==='+' ? p.a+p.b : p.op==='−' ? p.a-p.b : p.a*p.b) || p.ans<0) bad(id,l,'col ans',p);
        if(p.op==='×' && p.b>9) bad(id,l,'col × by more than one digit',p);
        const k = colSteps(p.a,p.b,p.op);
        if(k.steps.map(s=>s.d).reverse().join('') !== String(p.ans)) bad(id,l,'col steps do not spell the answer',p);
        if(k.steps.some((s,i)=>s.c!==i || !(s.d>=0 && s.d<=9) || !s.hint || !s.line || /undefined|NaN/.test(s.hint+s.line))) bad(id,l,'col step',p);
        if(k.W > 5) bad(id,l,'col grid wider than 5 columns',p);
        break; }
      default: bad(id,l,'type '+p.type,p);
    }
  }
}
// a hint that gives the answer away: none in the new and changed skills, nor in the warm-up skills
Object.entries(gave).forEach(([k,n])=>{ const id = k.split(' ')[0]; if(NEW.includes(id) || Object.values(O.WARMUP).flat().some(x=>x[0]===id)) bad(k, null, `hint gives the answer away (${n} times)`); });
const gaveOther = Object.entries(gave).filter(([k])=>!NEW.includes(k.split(' ')[0])).map(([k,n])=>`${k} ${n}`);
if(gaveOther.length) console.log('hints that show a sum ending on the answer (older skills, for a look):', gaveOther.join(', '));

if(sums < 100000) bad('sol', null, `only ${sums} sums were found in the solutions`);
/* a solution shows a way: long division guesses with a round number, multiplies, takes away and puts a wrong guess right; decimals go by parts.
   Neither starts from its answer, and the spoken hint of the tens does not end on it */
{ const kinds = {};
  for(const l of [1,2,3]) for(let i=0;i<3000;i++){ const p = SK['g5.div2d'].gen(l), [n,d] = strip(p.expr).replace(/,/g,'').match(/\d+/g).map(Number), q = Math.floor(n/d), r = n%d, L = p.sol.map(s=>strip(s).replace(/(\d),(?=\d{3})/g,'$1'));
    if(l===1){ if(L.length!==2 || L[0]!==`מחלקים את שני המספרים ב-10: ${n/10} : ${d/10} = ${q}`) bad('g5.div2d', 1, 'solution', L); continue; }
    const D = Math.round(d/10)*10, T = q-q%10, has = x => L.includes(x), at = `${n} : ${d}`;
    if(L.length>11 || new RegExp(`(^|\\D)${q}(\\D|$)`).test(L[0].replace(String(d),'').replace(String(n),'')) && T!==q) bad('g5.div2d', l, 'the first line already has the answer, or it is too long: '+at, L);
    if(d%10 && !L[0].startsWith(`${d} קרוב ל-${D}. `)) bad('g5.div2d', l, 'no rounding: '+at, L);
    if(!has(`${T} × ${d} = ${T*d}`) || (q%10 && !(has(`${n} − ${T*d} = ${n-T*d}`) && has(`${q%10} × ${d} = ${q%10*d}`) && has(`${T} + ${q%10} = ${q}`)))) bad('g5.div2d', l, 'a step is missing: '+at, L);
    if(r && !has(`${r} קטן מ-${d}, אז השארית היא ${r}.`)) bad('g5.div2d', l, 'the remainder is not explained: '+at, L);
    for(const s of L){ let m; if((m = s.match(/(\d+) נכנס ב-(\d+) יותר מ-(\d+) פעמים, ופחות מ-(\d+)/)) && !(m[1]*m[3] < m[2] && m[1]*m[4] > m[2])) bad('g5.div2d', l, 'a wrong guess: '+at, s);
      if((m = s.match(/(\d+), יותר מ-(\d+)\. יורדים/)) && +m[1] <= +m[2]) bad('g5.div2d', l, 'a wrong correction: '+at, s);
      if(/יורדים|עולים/.test(s)) kinds[/יורדים/.test(s)?'down':'up'] = 1; else if(/בערך/.test(s)) kinds.near = 1; } }
  if(!kinds.down || !kinds.up || !kinds.near) bad('g5.div2d', null, 'no guess that is put right: '+JSON.stringify(kinds));
  for(const l of [1,2]) for(let i=0;i<3000;i++){ const p = SK['g5.decAS'].gen(l), a = fmt(p.ans); if(p.sol.length<2 && !/^\S* ?\d+ [+−] \d+/.test(strip(p.expr))) bad('g5.decAS', l, 'the solution only repeats the exercise', p); if(strip(p.sol[0]).endsWith(`= ${a}`) && p.sol.length>1) bad('g5.decAS', l, 'the solution starts from its answer', p); }
  for(let i=0;i<500;i++){ const p = SK['g1.tens'].gen(1); if(new RegExp(`(^|\\D)${p.ans/10}(\\D|$)`).test(strip(p.hint).replace(/^\d+ עשרות ועוד \d+ עשרות\. \d+ ועוד \d+/,''))) bad('g1.tens', 1, 'the hint gives the answer away', p); } }

// the columns of grade 2: two-digit numbers, up to 99; level 1 carries and borrows nothing, level 2 carries once, level 3 borrows once
{ const ops = {}; for(const l of [1,2,3]) for(let i=0;i<3000;i++){ const p = SK['g2.col'].gen(l), k = colSteps(p.a, p.b, p.op), n = k.steps.filter(s=>s.carry || (s.marks||[]).length).length; if(l===1) ops[p.op] = 1;
    if(p.type!=='col' || p.a<10 || p.a>99 || p.b<10 || p.b>99 || p.ans>99 || p.ans<1) bad('g2.col', l, 'not two-digit numbers up to 100', p);
    if(n !== (l===1 ? 0 : 1) || (l===2 && p.op!=='+') || (l===3 && p.op!=='−')) bad('g2.col', l, `carries or borrows ${n} times`, p); }
  if(!ops['+'] || !ops['−']) bad('g2.col', 1, 'not both adding and taking away'); }

/* the start of a solution that the child finishes (the first exercise after an example): lines of the solution, in order, never the last one, and
   never one that says the answer (in a comparison, a line with both sides in it); there is one for a good part of the skills, and none for a column or
   for a choice of two */
{ const val = t => strip(t).replace(/(\d),(?=\d{3})/g,'$1'), num = (t, a) => new RegExp(`(^|[^\\d.])${String(a).replace('.','\\.')}(?![\\d]|\\.\\d|\\/\\d)`).test(val(t)); let with_ = 0;
  for(const id of all) for(const l of [1,2,3]){ let n = 0; for(let i=0;i<400;i++){ const p = SK[id].gen(l), b = O.solStart(p); if(!b.length) continue; n++;
      if(b.some((x,j)=>x!==p.sol[j]) || b.length>=p.sol.length || b.length>4) bad(id, l, 'not the start of the solution', p);
      if(p.type==='col' || (p.type==='mc' && p.opts.length<3)) bad(id, l, 'a start where there should be none', p);
      if(p.type==='cmp' && b.some(t=>strip(p.expr).split('?').every(x=>num(t, x.trim())))) bad(id, l, 'the start says the sign: ' + b.map(strip).join(' / '), p);
      if(p.type==='num' && b.some(t=>num(t, p.ans))) bad(id, l, 'the start says the answer: ' + b.map(strip).join(' / '), p);
      if(p.type==='fields' && b.some(t=>p.fields.some(f=>num(t, f.ans)))) bad(id, l, 'the start says a part of the answer: ' + b.map(strip).join(' / '), p);
      if(p.type==='frac' && b.some(t=>new RegExp(`(^|\\D)${p.an}/${p.ad}(?!\\d)`).test(strip(t.replace(/<span class="mw">(\d+)<\/span>/g, '$1 '))))) bad(id, l, 'the start says the answer: ' + b.map(strip).join(' / '), p);
      if(p.type==='mc' && !p.pics && b.some(t=>strip(t).includes(strip(p.opts[p.ans])))) bad(id, l, 'the start says the right choice: ' + b.map(strip).join(' / '), p); }
    if(n > 40) with_++; }
  if(with_ < 80) bad('start', null, `only ${with_} levels have a start to show`); }

/* no skill can be passed with one button, or by learning a few exercises by heart: no answer is right in more than 60% of a level's exercises, no
   place among the choices either, and a level has at least 12 different exercises, but for those that are few by their nature (a shape with
   3-5 corners, the number line up to 10...). Yes and no come first and then the number, so each is near a half */
{ const FEW = ['g1.nl 1','g1.shape 1','g1.shape 2','g1.len 1','g1.len 2','g2.seq 1','g2.solid 2','g2.solid 3','g3.angle 3','g5.fracNL 1','g5.quad 1','g5.quad 2','g5.quad 3','g6.circle 1','g6.circle 2','g6.circle 3','g6.vol 1'];
  for(const id of Object.keys(SK)) for(const l of [1,2,3]){ const items = new Set(), ans = {}, at = {}, N = 4000; let tp;
    for(let i=0;i<N;i++){ const p = SK[id].gen(l); tp = p.type; items.add([p.q,p.expr,p.vis,p.a,p.op,p.b,...(p.opts||[]).slice().sort()].join('#'));
      const a = p.pics ? '' : p.type==='mc' ? p.opts[p.ans] : p.type==='frac' ? p.an+'/'+p.ad : p.type==='fields' ? p.fields.map(f=>f.ans).join() : p.type==='col' ? p.ans : String(p.ans); if(a!=='') ans[a] = (ans[a]||0)+1;
      if(p.type==='mc') at[p.ans] = (at[p.ans]||0)+1; }
    const most = o => Object.entries(o).sort((a,b)=>b[1]-a[1])[0] || ['', 0], [a, n] = most(ans), [k, m] = most(at);
    if(n/N > .6) bad(id, l, `the answer ${strip(a)} is right in ${Math.round(100*n/N)}%`); if(m/N > .6) bad(id, l, `the right answer is in place ${k} in ${Math.round(100*m/N)}%`);
    if(tp==='yn' && (n/N > .54)) bad(id, l, `${a} is right in ${Math.round(100*n/N)}% of the yes and no questions`);
    if(items.size < 12 && !FEW.includes(id+' '+l)) bad(id, l, `only ${items.size} different exercises`); }
  for(const l of [1,2,3]){ let sly = 0, comp = 0; for(let i=0;i<4000;i++){ const p = SK['g4.prime'].gen(l), n = +strip(p.q).match(/\d+/)[0]; if(p.opts[p.ans]==='פריק'){ comp++; if(n%2 && n%5) sly++; } } if(sly/comp < .4) bad('g4.prime', l, `only ${Math.round(100*sly/comp)}% of the composites look prime`); }
  let zero = 0; for(let i=0;i<4000;i++) if(/המספר 0 /.test(strip(SK['g2.parity'].gen(3).q))) zero++; if(zero < 200 || zero > 700) bad('g2.parity', 3, `0 is asked ${zero} times of 4000`);
  for(let i=0;i<1000;i++){ const p = SK['g5.decAS'].gen(3), m = strip(p.q).match(/ב-(\d+\.\d\d) ₪ ושילמת (\d+) ₪/); if(!m || !/\.(50|90)$/.test(m[1]) || ![20,50,100].includes(+m[2]) || Math.abs(m[2]-m[1]-p.ans)>1e-9) bad('g5.decAS', 3, 'a price that no shop has, or a wrong change', p);
    const q = SK['g5.area'].gen(3); if(new RegExp(`(^|[^\\d,])${fmt(q.ans)}(?![\\d,])`).test(strip(q.hint))) bad('g5.area', 3, 'the hint is the answer', q); } }

// a sum inside a Hebrew line stands left to right, the comma or full stop after it outside
{ const ex = h => (h.match(/<span class="ex" dir="ltr">[^]*?<\/span>(?=[^<]|<\/div>|$)/g)||[]).map(x=>x.replace(/<[^>]+>/g,''));
  for(const [f, want] of [[O.solLine('סכום הספרות: 2 + 5 = 7'), '2 + 5 = 7'], [O.solLine('20 × 12 = 240, יותר מ-225. יורדים ל-10.'), '20 × 12 = 240'], [O.mathHintHTML({hint:'29 : 6. מה הכפולה של 6?'}), '29 : 6'], [O.mathHintHTML({hint:'מתחילים מ-1,250 : 2.'}), '1,250 : 2'], [O.solLine('73 = 7 עשרות ו-3 אחדות'), undefined]])
    if(ex(f)[0] !== want) bad('sol', null, `the sum in a Hebrew line is "${ex(f)[0]}", should be "${want}"`, f); }

/* ---------- 1b. the pictures say what the exercise says, and not its answer ---------- */
{ const pts = svg => (svg.match(/<polygon points="([^"]+)"/)[1]).split(' ').map(x=>x.split(',').map(Number)), dist = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1]);
  const texts = svg => [...svg.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)"[^>]*>([^<]*)<\/text>/g)].map(m=>({x:+m[1], y:+m[2], t:m[3]})), view = svg => svg.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number);
  const inView = (id, what, svg) => { const [w,hh] = view(svg); if(texts(svg).some(t=>t.y>hh-4 || t.y<8 || t.x-t.t.length*3.2<0 || t.x+t.t.length*3.2>w)) bad(id, null, what + ': a label leaves the picture'); };
  // a clock's numbers are drawn after its hands, and the long hand is clearly the longer one
  for(const [hh,mm] of [[3,0],[9,30],[12,45],[8,45]]){ const v = O.clockSVG(hh,mm), len = c => { const m = v.match(new RegExp(`x2="([\\d.]+)" y2="([\\d.]+)" class="hand ${c}"`)); return dist([50,50],[+m[1],+m[2]]); };
    if(v.lastIndexOf('class="hand') > v.indexOf('<text')) bad('clock', null, 'a hand is drawn over the numbers'); if(len('mh') < len('hh')*1.4) bad('clock', null, 'the hands are too much alike'); }
  // a triangle's longer side is never drawn shorter, and a nearly flat one can still be seen
  for(let a=3;a<=12;a++) for(let b=3;b<=12;b++) for(let c=Math.max(3,Math.abs(a-b)+1);c<=Math.min(15,a+b-1);c++){ const v = O.triSides(a,b,c,'ס״מ'), P = pts(v), n = texts(v).map(t=>parseInt(t.t,10)), d = [dist(P[0],P[1]), dist(P[0],P[2]), dist(P[2],P[1])];
    if([...n].sort((x,y)=>x-y).join() !== [a,b,c].sort((x,y)=>x-y).join()) bad('g2.len', 1, `triangle ${a},${b},${c}: labels ${n}`);
    n.forEach((x,i)=>n.forEach((y,j)=>{ if(x>y && d[i]<d[j]-.5) bad('g2.len', 1, `triangle ${a},${b},${c}: ${x} is drawn shorter than ${y}`); })); if(P[0][1]-P[2][1] < 25) bad('g2.len', 1, `triangle ${a},${b},${c} is flat`); inView('g2.len', `triangle ${a},${b},${c}`, v); }
  // an area picture keeps the ratio of its base and height up to 1:3, and says so past that
  for(const kind of ['para','tri']) for(let b=2;b<=18;b++) for(let hh=2;hh<=12;hh++){ const v = O.shapeArea(kind,b,hh), P = pts(v), W = P[1][0]-P[0][0], H = P[0][1]-P[2][1], r = b/hh;
    if(r<=3 && r>=1/3 ? Math.abs(W/H-r)>.03*r : !/לא בקנה מידה/.test(v) || (W>H)!==(b>hh)) bad('g5.area', null, `${kind} ${b}x${hh} is drawn ${W.toFixed(0)}x${H.toFixed(0)}`); inView('g5.area', `${kind} ${b}x${hh}`, v); }
  for(let a=2;a<=10;a++) for(let b=2;b<=10;b++) for(let c=2;c<=10;c++){ const v = O.boxSVG(a,b,c), P = pts(v); if(a!==c && (P[1][0]-P[0][0] > P[3][1]-P[0][1]) !== (a>c)) bad('g4.box', null, `box ${a}x${b}x${c}: the longer side is drawn shorter`); inView('g4.box', `box ${a}x${b}x${c}`, v); }
  // the bars of a fraction sum show its two parts, each on its own bar, never the sum; the sum's apples: two kinds, first number first
  for(let i=0;i<400;i++){ const p = SK['g5.fracAS'].gen(1); if(!p.vis) continue; const [a,b] = [...strip(p.expr).matchAll(/(\d+)\/(\d+)/g)].map(m=>+m[1]), n = c => p.vis.split(`class="${c}"`).length-1; if(n('vfill')!==a || n('vfill two')!==b) bad('g5.fracAS', 1, 'the picture is not the two parts', p); }
  for(let i=0;i<300;i++){ const p = SK['g1.add10'].gen(1), [a,b] = p.expr.match(/\d+/g).map(Number); if(!/^<div class="vdots" dir="ltr">/.test(p.vis) || p.vis.split('🍎').length-1!==a || p.vis.split('🍏').length-1!==b || p.vis.indexOf('🍏')<p.vis.lastIndexOf('🍎')) bad('g1.add10', 1, 'the apples are not in the order of the sum', p);
    const w = SK['g1.word'].gen(1); if(/dir="ltr"/.test(w.vis||'')) bad('g1.word', 1, 'a word problem\'s picture reads right to left', w); }
}

/* ---------- 2. every warm-up skill at its warm-up levels: the same Hebrew checks (3,000 each) ---------- */
for(const [g,list] of Object.entries(O.WARMUP)) for(const [id,lo,hi] of list) for(let l=lo;l<=hi;l++) for(let i=0;i<3000;i++){
  total++; const p = SK[id].gen(l), w = words(p);
  if(ONE_PL.test(w)) bad(`g${g}w ${id}`, l, '"1" with a plural', w);
  if(TWO_PL.test(w)) bad(`g${g}w ${id}`, l, '"2 שעות/ימים/שבועות"', w);
  if(p.type!=='col' && / \+ 0 =|− 0 =/.test(w)) bad(`g${g}w ${id}`, l, 'empty step', w);      // a column's own digit step (5 + 0 = 5) is the method
}

/* ---------- 3. the meaning of the new clock and time items (checked without the generators' own arithmetic) ---------- */
const R = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const dayPart = H => H<12 ? 'בבוקר' : H<15 ? 'בצהריים' : H<18 ? 'אחר הצהריים' : H<22 ? 'בערב' : 'בלילה';
const parse = t => { const m = String(t).match(/^(\d+):(\d\d)/); return m ? [+m[1], +m[2]] : null; };
const WD = ['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
for(let k=0;k<3000;k++){
  let p = SK['g1.clock'].gen(3), m = strip(p.q).match(/השעה עכשיו (\d+):00\. מה תהיה השעה בעוד (שעה|שעתיים|(\d) שעות)\?/);
  if(!m) bad('g1.clock', 3, 'question', p); else { const h0=+m[1], kk = m[2]==='שעה'?1:m[2]==='שעתיים'?2:+m[3], e = parse(p.opts[p.ans]); if(h0+kk>12) bad('g1.clock', 3, 'past 12', p); if(!e || e[0]!==h0+kk) bad('g1.clock', 3, 'answer', p); }
  p = SK['g1.clock'].gen(2); if(p.type!=='mc' || !p.pics) bad('g1.clock', 2, 'not the picture choice');
  const HW = {'חצי שעה':30,'שעה':60,'שעה וחצי':90,'שעתיים':120,'שעתיים וחצי':150,'3 שעות':180,'4 שעות':240,'5 שעות':300,'6 שעות':360};
  p = SK['g2.dur'].gen(1); m = strip(p.q).match(/^(\S+) התחיל ב-(\d+):00 ונגמר ב-(\d+):00/);
  if(!m || HW[p.opts[p.ans]] !== (+m[3]-+m[2])*60 || +m[3]>12) bad('g2.dur', 1, 'hours', p);
  else { const [lo,hi] = {'הסרט':[1,2],'החוג':[1,2],'המשחק':[1,2],'הטיול':[2,4]}[m[1]]; if(+m[3]-+m[2]<lo || +m[3]-+m[2]>hi) bad('g2.dur', 1, 'a duration that does not fit the activity', p); }
  p = SK['g2.dur'].gen(2); { const q = strip(p.q), s0 = parse(q.match(/ב-(\d+:\d\d)/)[1]);
    if(/ונמשך/.test(q)){ const said = q.match(/ונמשך (.+?)\. /)[1], add = HW[said], e = parse(p.opts[p.ans]);
      if(add==null || !e || ((s0[0]*60+s0[1]+add) % 720 || 720) !== ((e[0]*60+e[1]) % 720 || 720)) bad('g2.dur', 2, 'end time', p);
      if(!/וחצי|חצי שעה/.test(said) && /חצי/.test(p.hint)) bad('g2.dur', 2, 'a half-hour hint on whole hours', p); }
    else { const e = parse(q.match(/ונגמר ב-(\d+:\d\d)/)[1]); if(HW[p.opts[p.ans]] !== e[0]*60+e[1]-s0[0]*60-s0[1]) bad('g2.dur', 2, 'duration', p); } }
  p = SK['g2.dur'].gen(3); if(/בשעון מחוגים/.test(p.q)) bad('g2.dur', 3, 'asks for the part of the day "on a clock with hands"', p);
  if(p.opts){ p.opts.forEach(o=>{ const mm = o.match(/^(\d+) (.+)$/); if(mm[2]!=='בבוקר' && mm[2]!==dayPart(+mm[1]+12)) bad('g2.dur', 3, 'an option whose part of the day does not fit its hour: '+o, p); }); }
  p = SK['g3.time'].gen(3); if(/בשעון מחוגים/.test(p.q)) bad('g3.time', 3, 'asks for the part of the day "on a clock with hands"', p);
  if(/איזו שעה זו/.test(p.q)) p.opts.forEach(o=>{ const mm = o.match(/^(\d+):\d\d (.+)$/); if(mm[2]!=='בבוקר' && mm[2]!==dayPart(+mm[1]+12)) bad('g3.time', 3, 'an option whose part of the day does not fit its hour: '+o, p); });
  for(const l of [1,2]){ p = SK['g3.dur'].gen(l); if([...strip(p.q).matchAll(/(\d+):\d\d/g)].some(x=>+x[1]>12)) bad('g3.dur', l, 'a 24-hour time before level 3', p); }
  p = SK['g3.dur'].gen(3); { const q = strip(p.q).match(/השעה (\d+):(\d+)\. .* בעוד (\d+)/); if(+q[2] + +q[3] < 60 && /משלימים/.test(p.hint)) bad('g3.dur', 3, '"complete to the whole hour" when the hour is not crossed', p); }
  p = SK['g2.tri'].gen(3); { const q = strip(p.q).match(/כל שוק (\d+) ס״מ, והבסיס (\d+)/); if(q && q[1]===q[2]) bad('g2.tri', 3, 'an isosceles triangle with base = leg', p); }
  p = SK['g2.solid'].gen(1); if(/^זה (קובייה|תיבה|פירמידה)|^זו (גליל|כדור|חרוט)/.test(strip(p.sol[0]))) bad('g2.solid', 1, 'זה/זו does not match the noun', p);
  p = SK['g4.box'].gen(2); if(p.ans > 216) bad('g4.box', 2, 'an edge over 6 (the warm-up must stay easy)', p);
  p = SK['g4.comp'].gen(2); if(!/^הצלע החסרה/.test(strip(p.sol[0]))) bad('g4.comp', 2, 'the solution does not start with the missing side', p);
  p = SK['g5.deg'].gen(3); { const q = strip(p.q).match(/זווית של (\d+)° וזווית של (\d+)°/); if(q && +q[1] + +q[2] + p.ans !== 180) bad('g5.deg', 3, 'triangle angles', p); if(/המחוגים/.test(p.q)) bad('g5.deg', 3, 'clock-hands angle (enrichment) still asked', p); }
  for(const l of [1,2,3]){ p = SK['g5.quad'].gen(l); const t = strip(p.q); const kind = /אלכסונים/.test(t) ? 3 : /^נכון או לא נכון\? כל /.test(t) ? 2 : 1; if(kind!==l) bad('g5.quad', l, 'a statement from another level', p); }
  p = SK['g1.day'].gen(1); { const EV = ['קמים','ארוחת בוקר','בית הספר','ארוחת צהריים','ארוחת ערב','לישון'], ix = o => EV.findIndex(e=>o.includes(e));
    const a = ix(p.opts[p.ans]), b = ix(p.opts[1-p.ans]); if(a<0 || b<0 || Math.abs(a-b)<2 || (/קודם/.test(p.q) ? a>b : a<b)) bad('g1.day', 1, 'order', p); }
  for(const l of [2,3]){ p = SK['g1.day'].gen(l); const q = strip(p.q), i = WD.indexOf(q.match(/יום (\S+?)[?.]/)[1]);
    const d = /אחרי|מחר/.test(q) ? 1 : 6, a = WD.indexOf(p.opts[p.ans].replace('יום ','')); if(i<0 || a!==(i+d)%7) bad('g1.day', l, 'weekday', p); }
  p = SK['g3.dur'].gen(2); { const q = strip(p.q), t = [...q.matchAll(/(\d+):(\d\d)/g)].map(x=>+x[1]*60 + +x[2]); if(t[1]-t[0]!==p.ans) bad('g3.dur', 2, 'minutes', p); }
  p = SK['g4.cal'].gen(2); { const q=strip(p.q), i=WD.indexOf(q.match(/היום יום (\S+)\./)[1]),
    n = /יומיים/.test(q) ? 2 : +q.match(/בעוד (\d+)/)[1], a = WD.indexOf(p.opts[p.ans].replace('יום ','')); if(a!==(i+n)%7) bad('g4.cal', 2, 'weekday', p); }
  p = SK['g4.comp'].gen(3); if(p.ans % 2) bad('g4.comp', 3, 'odd perimeter', p);
  p = SK['g5.deg'].gen(2); { const q=strip(p.q), x=+q.match(/אחת מהן (\d+)°/)[1]; if(p.ans + x !== (/ישרה/.test(q)?90:180)) bad('g5.deg', 2, 'sum', p); }
  // Appendix A: the small fixes in older skills
  p = SK['g2.noCalc'].gen(R(1,2)); { const [lh, rh] = p.expr.split(' ? '); if(lh===rh) bad('g2.noCalc', null, 'the same exercise on both sides', p); }
  p = SK['g2.noCalc'].gen(3); { const [lh, rh] = p.expr.split(' ? ').map(s=>s.split(' + ').reduce((a,b)=>a + +b, 0)); if(p.ans !== (lh===rh ? '=' : lh>rh ? '>' : '<')) bad('g2.noCalc', 3, 'sign', p); }
  p = SK['g6.dmul'].gen(R(1,3)); if(/(^|[^\d.,])0\d/.test(p.sol[0])) bad('g6.dmul', null, 'a leading zero', p);
  p = SK['g6.quot'].gen(2); if(!(p.an < p.ad)) bad('g6.quot', 2, 'level 2 is fewer pizzas than children', p);
  p = SK['g5.fracNL'].gen(R(1,2)); if(/סופרים 1 חלקים/.test(p.hint)) bad('g5.fracNL', null, '"1 חלקים"', p);
  for(const id of ['g1.nl','g2.nl']){ p = SK[id].gen(3); const n = p.ans, m2 = strip(p.sol[0]).match(/בין (\d+) ל-(\d+)/); if(m2 && (n===+m2[1] || n===+m2[2])) bad(id, 3, 'a round number "between" itself and the next', p); }
}
// g2.noCalc L3: "=" about half the time, "<" and ">" about a quarter each (a child who always taps "=" is not right two times in three)
{ const c = {'<':0,'=':0,'>':0}, N = 8000; for(let k=0;k<N;k++) c[SK['g2.noCalc'].gen(3).ans]++;
  if(c['='] < .4*N || c['='] > .6*N || c['<'] < .17*N || c['>'] < .17*N) bad('g2.noCalc', 3, 'the signs are not spread: ' + JSON.stringify(c)); }

/* ---------- 4. the map's structure ---------- */
const M = MUNITS, OLDIDS = 'g1a g1b g1c g2a g2b g2c g2d g3a g3b g3c g3d g4a g4b g4c g4d g5a g5b g5c g5d g6a g6b g6c g6d g2w g3w g4w g5w g6w'.split(' ');
const ids = Object.values(M).flat().map(u=>u.id);
OLDIDS.forEach(id=>{ if(!ids.includes(id)) bad('map', null, 'old world id gone: ' + id); });
if(new Set(ids).size!==ids.length) bad('map', null, 'duplicate world id');
for(const g of [1,2,3,4,5,6]){
  const W = M[g].find(u=>u.warm);
  if(g===1 ? W : !W) bad('map', null, 'warm-up in grade ' + g);
  if(W){ if(W!==M[g][0]) bad('map', null, `grade ${g}: the warm-up is not the first world`);
    if(W.skills.length<6 || W.skills.length>8) bad('map', null, `grade ${g} warm-up has ${W.skills.length} stages`);
    W.skills.forEach(s=>{ const sg = +s[1]; if(!(sg===g-1 || sg===g-2)) bad('map', null, `grade ${g} warm-up: ${s} is from grade ${sg}`); if(!SK[s]) bad('map', null, 'no skill ' + s);
      const [lo,hi] = W.lv[s]; if(!(lo>=1 && hi<=3 && lo<=hi)) bad('map', null, 'levels ' + s); });
    if(!W.skills.some(s=>/clock|time|day|shape|len|tri|angle|area|rect|box|comp|deg|quad/.test(s))) bad('map', null, `grade ${g} warm-up has no geometry or measurement`);
    O.OLD_WARMUP[g].forEach(s=>{ if(!W.skills.includes(s)) bad('map', null, `grade ${g}: old warm-up skill ${s} left the warm-up`); }); }
  M[g].forEach(u=>{ if(u.skills.length>10) bad('map', null, u.id + ' has more than 10 skills (its challenge would skip some)'); u.skills.forEach(s=>{ if(!u.warm && +s[1]!==g) bad('map', null, `${s} sits in grade ${g}`); });
    if(!u.warm && !O.TRACKS[u.track]) bad('map', null, u.id + ' has no track'); });
  ['num','geo'].forEach(t=>{ if(!M[g].some(u=>u.track===t)) bad('map', null, `grade ${g} has no ${t} track`); });
  const P = O.mathPath(g), pid = P.map(n=>n.id);
  if(new Set(pid).size!==pid.length) bad('map', null, 'duplicate stage id in grade ' + g);
  pid.forEach(id=>{ if(!/^[\w.-]{1,64}$/.test(id)) bad('map', null, 'stage id not KEY_OK: ' + id); });
  // the clock world is the last world of the shapes track, with a gentle challenge (grades 1-2)
  if(g<=2){ const geo = M[g].filter(u=>u.track==='geo'), c = geo[geo.length-1]; if(c.icon!=='⏰' || !c.chal || c.chal.filter(x=>x===3).length > 1) bad('map', null, `grade ${g}: the clock world is not last in shapes, or its challenge is not gentle`); }
}
if(O.WARM_GATE!==4 || O.TRACK_OPEN!==1) bad('map', null, `WARM_GATE ${O.WARM_GATE}, TRACK_OPEN ${O.TRACK_OPEN} (the owner chose 4 and 1)`);

/* ---------- 5. locking with tracks (WARM_GATE and TRACK_OPEN as the code has them) ---------- */
const GATE = O.WARM_GATE, TOPEN = O.TRACK_OPEN;
const kid = (grade, done) => ({ grade, gender:'m', math:{ done:Object.fromEntries((done||[]).map(x=>[x,true])), skills:{}, stickers:{} } });
const openIds = (g, P) => { O.setS(P); const st = O.mathState(g); return st.path.filter(st.open).map(n=>n.id); };
const firstN = (list, n) => list.slice(0, n).map(x=>x.id);
// the new stages a track may have open: TRACK_OPEN of them, and one more after each added stage at the end of them (u.added: it holds nothing)
const wantOpen = (list, P) => { const q = list.filter(x=>!P.math.done[x.id]); let k = TOPEN; while(k<q.length && ADDED.includes(q[k-1].skill) && q[k-1].kind==='mlearn') k++; return q.slice(0, k).map(x=>x.id); };
const ADDED = Object.values(MUNITS).flat().flatMap(u=>u.added||[]);
if(ADDED.join()!=='g2.col') bad('map', null, 'added stages: ' + ADDED.join());
for(const g of [1,2,3,4,5,6]){
  const P = kid(g), st = (O.setS(P), O.mathState(g)), o = openIds(g, P);
  const want = g===1 ? firstN(st.T.num, TOPEN).concat(firstN(st.T.geo, TOPEN)) : [st.warm[0].id];
  if(o.sort().join()!==want.sort().join()) bad('lock', null, `new child, grade ${g}: open ${o.join()} (want ${want.join()})`);
  if(g===1 && O.mathNext(1).id!=='m-g1.count') bad('lock', null, 'grade 1: continue is not m-g1.count');
  if(g>1){
    const gate = Math.min(GATE, st.warm.length);
    // one stage short of the gate: still only the warm-up's next stage is new
    const P3 = kid(g, firstN(st.warm, gate-1)), o3 = openIds(g, P3);
    if(o3.join()!==firstN(st.warm, gate).join()) bad('lock', null, `grade ${g}, ${gate-1} warm-up stages done: open ${o3.join()}`);
    // the gate's stages done: both tracks open at their first stage, and the warm-up's next stage stays open as a review
    const P4 = kid(g, firstN(st.warm, gate)), o4 = openIds(g, P4), s4 = O.mathState(g);
    const want4 = firstN(st.warm, gate + 1).concat(firstN(s4.T.num, TOPEN), firstN(s4.T.geo, TOPEN));
    if(s4.gate || o4.sort().join()!==want4.sort().join()) bad('lock', null, `grade ${g} after ${gate} warm-up stages: open ${o4.join()}`);
    if(O.mathNext(g).id!==s4.T.num[0].id) bad('lock', null, `grade ${g}: continue after the gate is ${O.mathNext(g).id}, not the first numbers stage`);
    // the whole warm-up done: both tracks open at their first stage, and nothing else new
    const P2 = kid(g, st.warm.map(n=>n.id)), o2 = openIds(g, P2), st2 = O.mathState(g);
    const want2 = st.warm.map(n=>n.id).concat(firstN(st2.T.num, TOPEN), firstN(st2.T.geo, TOPEN));
    if(o2.sort().join()!==want2.sort().join()) bad('lock', null, `grade ${g} after the warm-up: open ${o2.join()}`);
    if(O.mathNext(g).id!==st2.T.num[0].id) bad('lock', null, `grade ${g}: continue after the warm-up is not the first numbers stage`);
  }
}
// a veteran: the grade-5 girl, stages done out of order on the old open map, nothing of the new warm-up
{ const done = ['m-g5.equiv','m-g5.fracCmp','m-g5.decPV','m-g5.quad','m-g5.area','m-g5a-x'], P = kid(5, done), o = openIds(5, P), st = O.mathState(5);
  if(st.gate || !st.vet) bad('vet', null, 'the warm-up holds a child who already played grade 5');
  done.forEach(id=>{ if(!o.includes(id)) bad('vet', null, 'a done stage is locked: ' + id); });
  const want = ['m-g5w.g4.fracPart','m-g5.fracNL','m-g5.deg']; want.forEach(id=>{ if(!o.includes(id)) bad('vet', null, 'not open: ' + id); });
  if(TOPEN===1 && o.length!==done.length+want.length) bad('vet', null, 'open: ' + o.join());
  if(O.mathNext(5).id!=='m-g5w.g4.fracPart') bad('vet', null, 'continue: ' + O.mathNext(5).id);
  const seq = []; for(let i=0;i<8;i++){ const n = O.mathNext(5); seq.push(n.id.replace('m-','')); P.math.done[n.id] = true; }
  console.log('continue, the grade-5 girl:', seq.join(' '));
  if(!seq.some(x=>/^g5w/.test(x)) || !seq.some(x=>/^g5\./.test(x))) bad('vet', null, 'continue does not mix the review with the track: ' + seq.join()); }
// only the old short warm-up done (with its challenge): the tracks are open, the new warm-up is a review
{ const P = kid(5, ['m-g4.fracPart','m-g4.fracCmp','m-g4.fracAdd','m-g5w-x']); O.mathMigrate(P); const st = (O.setS(P), O.mathState(5));
  if(st.gate) bad('vet', null, 'old warm-up + challenge done: the new warm-up still holds the tracks');
  ['m-g5w.g4.fracPart','m-g5w.g4.fracCmp','m-g5w.g4.fracAdd'].forEach(id=>{ if(!P.math.done[id]) bad('migrate', null, 'not copied: ' + id); }); }
// the old warm-up stages only (no challenge): they stay done, and the warm-up goes on from the first new stage
{ const P = kid(2, ['m-g1.add20','m-g1.cmp']); P.rate = {'m-g1.add20':3}; O.mathMigrate(P);
  const o = openIds(2, P), st = O.mathState(2);
  if(!P.math.done['m-g2w.g1.add20'] || !P.math.done['m-g2w.g1.cmp'] || P.rate['m-g2w.g1.add20']!==3) bad('migrate', null, 'grade 2 old warm-up marks or stars not copied');
  if(!st.gate) bad('migrate', null, 'a child with only old warm-up stages should do more of the warm-up');
  if(o.join()!==['m-g2w.g1.cmp','m-g2w.g1.shape','m-g2w.g1.add20'].join()) bad('migrate', null, 'open after migration: ' + o.join());
  if(P.math.v!==O.MATH_V) bad('migrate', null, 'math.v not set');
  P.math.done['m-g1.tens'] = true; O.mathMigrate(P); if(P.math.done['m-g2w.g1.tens']) bad('migrate', null, 'ran twice'); }
// the migration fills only the warm-ups of the child's own grade and below: next year's warm-up stays a real review
{ const P = kid(1, ['m-g1.add20','m-g1.tens','m-g1.cmp']); O.mathMigrate(P); if(Object.keys(P.math.done).some(k=>/^m-g\dw\./.test(k))) bad('migrate', null, 'a grade-1 child got grade-2 warm-up marks');
  const Q = kid(5, ['m-g5.equiv','m-g5.mixed','m-g4.fracPart']); O.mathMigrate(Q); if(Q.math.done['m-g6w.g5.equiv']) bad('migrate', null, 'a grade-5 child got grade-6 warm-up marks');
  if(!Q.math.done['m-g5w.g4.fracPart']) bad('migrate', null, "the grade-5 child's own old warm-up mark was not copied");
  const V = kid(5, ['m-g4.fracPart']); V.math.v = 2; O.mathMigrate(V); if(V.math.done['m-g5w.g4.fracPart']) bad('migrate', null, 'a profile already at v 2 was migrated'); }
// the boys' old saves: stages that moved to a new world stay done and open; the old world challenges stay done
{ const P = kid(1, ['m-g1.count','m-g1.cmp','m-g1.place','m-g1.shape','m-g1.clock','m-g1.coins','m-g1c-x','m-g1a-x']); O.mathMigrate(P); O.setS(P); const st = O.mathState(1);
  Object.keys(P.math.done).filter(k=>!/^m-g\dw/.test(k)).forEach(id=>{ if(!st.path.some(n=>n.id===id)) bad('boys', null, 'a done stage left the grade-1 map: ' + id); else if(!st.open(st.path.find(n=>n.id===id))) bad('boys', null, 'a done stage is locked: ' + id); });
  if(!st.next.geo || st.next.geo.id!=='m-g1.len') bad('boys', null, 'grade 1, shapes: next is ' + (st.next.geo && st.next.geo.id) + ' (want m-g1.len)');
  const Q = kid(2, ['m-g1.add20','m-g2.place','m-g2.len','m-g2.time','m-g2d-x']); O.mathMigrate(Q); O.setS(Q); const s2 = O.mathState(2);
  if(s2.gate) bad('boys', null, 'the grade-2 boy is held by the warm-up');
  ['m-g2.len','m-g2.time','m-g2d-x','m-g2w.g1.add20'].forEach(id=>{ const n = s2.path.find(x=>x.id===id); if(!n || !s2.open(n)) bad('boys', null, 'grade 2: not open: ' + id); });
  if(s2.next.geo.id!=='m-g2.solid') bad('boys', null, 'grade 2, shapes: next is ' + s2.next.geo.id); }
/* a stage added in the middle of a world (g2.col) takes nothing away: whatever the map without it had open is open, the stages done stay done,
   a world's challenge asks it only after it was played, and the ring of a child who had gone past it does not go back */
{ const units = MUNITS[2].filter(u=>u.added), with_ = units.map(u=>u.skills), pull = on => units.forEach((u,i)=>{ u.skills = on ? with_[i] : with_[i].filter(x=>!u.added.includes(x)); });
  for(let k=0;k<4000;k++){ pull(false); const old = O.mathPath(2), n = R(0, old.length), order = old.filter(x=>x.track==='num').concat(old.filter(x=>x.track==='geo')).map(x=>x.id);
    const P = kid(2, k%2 ? order.slice(0, n) : order.filter(()=>Math.random()<.5)), was = openIds(2, P), next = O.mathNext(2), r0 = O.mathProgress(2); pull(true);
    const now = openIds(2, P), st = O.mathState(2), r1 = O.mathProgress(2); was.forEach(id=>{ if(!now.includes(id)) bad('added', null, `${id} was open and is locked`, P.math.done); });
    if(next && next.track==='num' && !st.open(st.path.find(x=>x.id===next.id))) bad('added', null, 'the stage "continue" gave is locked: ' + next.id);
    if(P.math.done['m-g2.noCalc'] && r1.done/r1.total < r0.done/r0.total) bad('added', null, `the ring goes back: ${JSON.stringify(r0)} ${JSON.stringify(r1)}`, P.math.done); }
  pull(true); const P = kid(2, ['m-g2w-x','m-g2.place','m-g2.order','m-g2.seq','m-g2.parity','m-g2.nl','m-g2a-x','m-g2.as100','m-g2.noCalc','m-g2.wordCmp']), o = openIds(2, P);
  if(!o.includes('m-g2.col') || !o.includes('m-g2b-x') || o.includes('m-g2.mul')) bad('added', null, 'a child at the challenge of the world: open ' + o.join());
  const x = O.mathPath(2).find(n=>n.id==='m-g2b-x'); for(let i=0;i<50;i++) if(O.buildMath(x).some(it=>it.skill==='g2.col')) bad('added', null, 'the challenge asks a stage the child never played');
  P.math.skills['g2.col'] = {s:1, n:6, ok:5, due:0, up:''}; if(!O.buildMath(x).some(it=>it.skill==='g2.col')) bad('added', null, 'the challenge does not ask the columns once they were played');
  const Q = kid(2, O.mathPath(2).filter(n=>n.skill!=='g2.col').map(n=>n.id)); O.setS(Q); const r = O.mathProgress(2); if(r.done!==r.total) bad('added', null, 'a finished grade is not finished any more: ' + JSON.stringify(r));
  if(O.mathNext(2).id!=='m-g2.col') bad('added', null, 'continue does not offer the new stage'); }
// random saves: a done stage never locks; TRACK_OPEN new stages open per track (and the one after an added stage) and one in the warm-up; nothing new in a track
// while the gate holds; open() answers by id, also for nodes from another mathPath call; "continue" is always an open new stage
{ let n = 0; for(let k=0;k<20000;k++){ const g = 1 + k%6, all = O.mathPath(g), P = kid(g, all.filter(()=>Math.random() < [0,.1,.3,.6,.9][k%5]).map(x=>x.id));
    O.setS(P); const st = O.mathState(g), other = O.mathPath(g), op = other.filter(st.open);
    other.forEach(x=>{ if(P.math.done[x.id] && !st.open(x)) bad('random', null, 'a done stage is locked'); });
    ['warm','num','geo'].forEach(t=>{ const n = op.filter(x=>x.track===t && !P.math.done[x.id]).map(x=>x.id); if(t==='warm' ? n.length>1 : !st.gate && n.join()!==wantOpen(st.T[t], P).join()) bad('random', null, `the new stages open in ${t}: ${n.join()}`); });
    if(st.gate && op.some(x=>x.track!=='warm' && !P.math.done[x.id])) bad('random', null, 'a track stage opens while the warm-up holds');
    const nx = O.mathNext(g); if(nx && (!st.open(nx) || P.math.done[nx.id])) bad('random', null, 'continue is not an open new stage: ' + nx.id);
    if(!nx && other.some(x=>!P.math.done[x.id] && st.open(x))) bad('random', null, 'no continue while a stage is open');
    const r = (O.setS(P), O.mathProgress(g)); if(!(r.done>=0 && r.done<=r.total)) bad('random', null, 'ring ' + JSON.stringify(r)); n++; }
  console.log('random saves checked:', n); }
// the lesson levels: a warm-up stage never plays outside its range (ramp, partners, example, challenge, mixed practice); the drop after a
// miss stops at lo; a late skill's level 3 never comes before s ≥ 3 nor in its world's challenge
{ for(let k=0;k<3000;k++){ const g = 2 + k%5, P = kid(g); O.setS(P); const W = MUNITS[g][0];
    W.skills.forEach(x=>{ if(Math.random()<.6) P.math.skills[x] = {s:R(0,6), n:R(0,9), ok:0, due:0, up:''}; });
    const pth = O.mathPath(g).filter(x=>x.track==='warm');
    pth.forEach(node=>{ O.buildMath(node).forEach(it=>{ const [lo,hi] = W.lv[it.skill];
      if(it.t==='mexample'){ if(it.lo!==lo) bad('levels', null, 'example lo'); return; }
      if(it.lvl<lo || it.lvl>hi) bad('levels', null, `${node.id}: ${it.skill} at level ${it.lvl}, range ${lo}-${hi}`);
      if(it.lo!==lo) bad('levels', null, 'item lo'); const dropped = it.lvl > (it.lo||1) ? it.lvl-1 : it.lvl; if(dropped<lo) bad('levels', null, 'drop below lo'); }); });
    const due = W.skills.filter(x=>P.math.skills[x] && P.math.skills[x].s>0);
    if(due.length) O.buildMath({kind:'mmix', grade:g, skills:due}).forEach(it=>{ const [lo,hi] = W.lv[it.skill]; if(it.lvl<lo || it.lvl>hi || it.lo!==lo) bad('levels', null, 'mixed practice: ' + it.skill + ' L' + it.lvl); }); }
  const u = MUNITS[2].find(x=>x.id==='g2d');
  for(let k=0;k<3000;k++){ const P = kid(2); O.setS(P); P.math.skills['g2.time'] = {s:R(0,2), n:R(1,9), ok:0, due:0, up:''};
    O.buildMath(O.mathPath(2).find(x=>x.id==='m-g2.time')).forEach(it=>{ if(it.skill==='g2.time' && it.lvl>2) bad('late', null, 'quarter hours before s ≥ 3'); });
    P.math.skills['g2.time'].s = 6; O.buildMath(O.mathPath(2).find(x=>x.id==='m-g2d-x')).forEach(it=>{ if(it.skill==='g2.time' && it.lvl>2) bad('late', null, 'quarter hours in the clock challenge'); if(![1,2,3].includes(it.lvl)) bad('late', null, 'level'); }); }
  { const P = kid(2); O.setS(P); P.math.skills['g2.time'] = {s:4, n:9, ok:9, due:0, up:''}; let q = 0;
    for(let k=0;k<200;k++) O.buildMath(O.mathPath(2).find(x=>x.id==='m-g2.time')).forEach(it=>{ if(it.ad && it.lvl===2 && it.hi===3) q++; });
    if(!q) bad('late', null, 'a strong child (s ≥ 3) never meets the quarter hours'); }
  if(!u.late || !u.chal) bad('late', null, 'g2d has no late/chal'); }
/* a lesson that adapts, 12,000 lessons of children of every strength on every stage: the level stays in the stage's range and moves one step at a
   time, two right in a row raise it and a miss lowers it; right all the way = as many stars as with nothing left out; help comes once, only on a
   new stage with under 60% right, and never in a gold replay; the saved level starts the next lesson. (The real screens: math-lesson.js) */
{ let helps = 0, cuts = 0; for(let k=0;k<12000;k++){ const g = 1 + k%6, P = kid(g); O.setS(P); const nodes = O.mathPath(g).filter(n=>n.kind==='mlearn'), node = nodes[R(0, nodes.length-1)], gold = k%7===0, p = [1, .9, .7, .4, .1][k%5], done = k%3===0;
    if(done) P.math.done[node.id] = true; node.unit.skills.forEach(x=>{ if(Math.random()<.5) P.math.skills[x] = {s:R(0,6), n:R(0,9), ok:0, due:0, up:''}; if(P.math.skills[x] && Math.random()<.5) P.math.skills[x].lv = R(1,3); });
    const r = P.math.skills[node.skill], late = (node.unit.late||[]).includes(node.skill) && !(r && r.s>=3), [lo, hi] = node.lv || [1, late ? 2 : 3];
    O.setGold(gold); const items = O.buildMath(node); O.setGold(false); const L = {node, items, i:0, stars:0, gold}, total = items.filter(x=>x.t==='math').length; O.setL(L);
    if(items.some(x=>x.ad) === gold) bad(node.id, null, gold ? 'a gold replay adapts' : 'the stage does not adapt');
    const want = r && r.n ? Math.min(hi, Math.max(lo, r.lv || (r.s>=3 ? 2 : 1))) : lo; if(!gold && items.find(x=>x.ad).lvl !== want) bad(node.id, null, `starts at ${items.find(x=>x.ad).lvl}, not ${want}: ${JSON.stringify(r)}`);
    let prev = null, run = 0, all = true, steps = 0; for(; L.i < L.items.length; L.i++){ const it = L.items[L.i]; if(++steps > 40){ bad(node.id, null, 'a lesson with no end'); break; } if(it.t!=='math') continue;
      const lvl = it.ad ? O.stairLv(it.skill, L.items.slice(0, L.i)) || it.lvl : it.lvl; it.at = lvl;
      if(it.ad){ if(lvl<lo || lvl>hi) bad(node.id, null, `level ${lvl}, range ${lo}-${hi}`); if(prev!=null){ const w = !prev.ok ? Math.max(lo, prev.l-1) : run===2 ? Math.min(hi, prev.l+1) : prev.l; if(run===2) run = 0; if(lvl!==w) bad(node.id, null, `level ${lvl} after ${prev.l} ${prev.ok}, not ${w}`); } }
      if(it.help && !(it.lvl>=lo && it.lvl<=Math.max(lo, hi-1))) bad(node.id, null, 'the help is not easier');
      it.won = Math.random()<p; if(it.won) L.stars++; else all = false; if(it.ad){ run = it.won ? run+1 : 0; prev = {l:lvl, ok:it.won}; }
      const own = L.items.filter(x=>x.ad), last = L.i===L.items.length-1; O.mathEarly(it); const cut = it.cut || 0; if(cut){ cuts++; if(gold || !it.won || lvl!==hi || cut>2) bad(node.id, null, 'cut short for no reason'); }
      const h = O.mathHelp(it); if(h){ helps++; if(gold || done || !last || own.filter(x=>x.won).length/own.length >= .6 || L.items.filter(x=>x.help).length!==5) bad(node.id, null, 'help for no reason'); }
      else if(last && !gold && !done && !L.items.some(x=>x.help) && own.filter(x=>x.won).length/own.length < .6) bad(node.id, null, 'no help under 60%'); }
    if(all && L.stars!==total) bad(node.id, null, `all right: ${L.stars} stars of ${total}`); }
  if(helps<800 || cuts<800) bad('adapt', null, `help ${helps}, cut ${cuts}: the check sees too little`); O.setL(null); }
// mixed practice: at most 8 skills, the most overdue first, from both tracks
{ const P = kid(3); O.setS(P); MUNITS[3].flatMap(u=>u.skills).forEach((x,i)=>{ P.math.skills[x] = {s:2, n:3, ok:3, due:1000+i, up:''}; });
  const d = O.mathDue(3); if(d.length!==8) bad('mix', null, 'not 8: ' + d.length); if(new Set(d).size!==d.length) bad('mix', null, 'a skill twice');
  P.math.skills['g3.dur'].due = 1; if(O.mathDue(3)[0]!=='g3.dur') bad('mix', null, 'the most overdue skill is not first');
  const Q = kid(5); O.setS(Q); MUNITS[5].flatMap(u=>u.skills).forEach(x=>{ Q.math.skills[x] = {s:2, n:3, ok:3, due:5, up:''}; });
  if(new Set(O.mathDue(5)).size!==O.mathDue(5).length) bad('mix', null, 'grade 5: a skill twice (g3.angle and g3.table are warm-up skills)'); }
// the hub ring never goes back when the optional review appears
{ const done = ['m-g5.equiv','m-g5.fracCmp','m-g5.decPV','m-g5.quad','m-g5.area','m-g5a-x'], P = kid(5, done); O.setS(P); const r = O.mathProgress(5);
  if(r.done!==done.length || r.total!==O.mathState(5).path.filter(n=>n.track!=='warm').length) bad('ring', null, JSON.stringify(r));
  const Q = kid(5); O.setS(Q); const r0 = O.mathProgress(5); if(r0.done!==0 || r0.total!==O.mathPath(5).length) bad('ring', null, 'a new child: ' + JSON.stringify(r0)); }
// spoken times (core.js heTime)
{ const t = heTime('השעה עכשיו 4:00. מה תהיה השעה בעוד 4:30 או 12:15 או 7:05 או 17:45?');
  if(t!=='השעה עכשיו 4. מה תהיה השעה בעוד 4 וחצי או 12 ורבע או 7 ו-5 דקות או 17 ו-45 דקות?') bad('say', null, t);
  if(heTime('איזה שעון מראה את השעה 4:00?')!=='איזה שעון מראה את השעה 4?') bad('say', null, 'g1.clock L2 question');
  if(heTime('1,234 ו-3.5')!=='1,234 ו-3.5') bad('say', null, 'numbers that are not times changed'); }
// the N() tag of a count whose noun is left out (math.js N, read by core.js heMath): on the skills that have one, a known noun, and no space
// added: core.js cleanHe (which also makes a bubble's dataset.he and the device text) and the screen text are those of the plain number
{ const cleanHe = new Function(coreSrc.match(/^const cleanHe = .*$/m)[0] + '\nreturn cleanHe;')();
  const NT = /<span class="n" data-of="([^"]*)">(\d+)<\/span>/g, want = ['g1.word 1', 'g1.word 2', 'g1.word 3', 'g2.wordCmp 1', 'g2.wordCmp 2', 'g2.wordCmp 3', 'g6.ratio 1', 'g5.mixed 3'];
  const NOUNS = new Set(['תפוחים','כדורים','מדבקות','עפרונות','סוכריות','בנים','חצאים','שלישים','רבעים','חמישיות','שישיות','שביעיות','שמיניות','תשיעיות']), seen = new Set();
  for(const id of all) for(let l=1;l<=3;l++) for(let k=0;k<(want.some(w=>w.startsWith(id+' '))?600:60);k++){ const p = SK[id].gen(l);
    for(const t of [p.q, p.hint, ...(p.sol||[])]){ const m = [...String(t||'').matchAll(NT)]; if(!m.length) continue; seen.add(id+' '+l);
      m.forEach(x => { if(!NOUNS.has(x[1])) bad(id,l,'an N tag with an unknown noun: ' + x[1], t); });
      const plain = String(t).replace(NT, '$2');
      if(cleanHe(t) !== cleanHe(plain) || strip(t) !== strip(plain)) bad(id,l,'an N tag changes the text: "' + cleanHe(t) + '" / "' + cleanHe(plain) + '"', t);
      m.forEach(x => { if(!new RegExp(`(^|[ -])${x[2]}[.,?! ]`).test(cleanHe(t).replace(/<[^>]*>/g, ''))) bad(id,l,'the tagged number is not a word of its own in the text: ' + cleanHe(t), t); }); } }
  want.forEach(w => { if(!seen.has(w)) bad(w, null, 'no N tag on the elliptic count'); });
  [...seen].filter(w => !want.includes(w)).forEach(w => bad(w, null, 'an N tag where none was expected'));
  // each site: its elliptic count is tagged, with exactly the noun it leaves out (the screen text says which site a problem is)
  const tag = (n, of) => `<span class="n" data-of="${of}">${n}</span>`, sites = {}, site = (k, ok, p) => { sites[k] = (sites[k] || 0) + 1; if(!ok) bad(k, null, 'the elliptic count is not tagged with its noun', p.q + ' | ' + p.hint); };
  for(let k=0;k<3000;k++) for(const l of [1,2,3]){
    let p = SK['g1.word'].gen(l), t = cleanHe(p.q), m;
    if((m = /^ל\S+ יש (\d+) (\S+)\. (?:הוא קיבל|היא קיבלה) עוד (\d+)\./.exec(t))) site('g1.word add', p.q.includes(`עוד ${tag(m[3], m[2])}.`), p);
    else if((m = /^ל\S+ היו (\d+) (\S+)\. (?:הוא נתן|היא נתנה) לחברים (\d+)\./.exec(t))) site('g1.word sub', p.q.includes(`לחברים ${tag(m[3], m[2])}.`), p);
    else if((m = /^ל\S+ היו (\d+) (\S+)\. אחרי ש\S+ עוד, יש ל[הו] (\d+)\./.exec(t))) site('g1.word missing', p.q.includes(` ${tag(m[3], m[2])}.`) && p.of === m[2], p);
    else if(/^בגינה יש/.test(t)) site('g1.word combine', p.of === 'בעלי חיים' && !/class="n"/.test(p.q), p);
    else bad('g1.word', l, 'a question of no known kind', p.q);
    p = SK['g2.wordCmp'].gen(l); t = cleanHe(p.q);
    if(l < 3){ m = /, ול\S+ יש (\d+)\. בכמה מדבקות/.exec(t); site('g2.wordCmp more', !!m && p.q.includes(`יש ${tag(m[1], 'מדבקות')}.`), p); }
    else { m = /ל\S+ יש (\d+) פחות\./.exec(t); site('g2.wordCmp less', !!m && p.q.includes(`יש ${tag(m[1], 'מדבקות')} פחות.`), p); }
    if(l === 3){ p = SK['g5.mixed'].gen(3); m = /מוסיפים עוד (\d+)\./.exec(cleanHe(p.hint)); const d = /<span class="fr"><span>\d+<\/span><span>(\d+)<\/span>/.exec(p.expr);
      site('g5.mixed L3', !!m && !!d && p.hint.includes(`עוד ${tag(m[1], O.FR_PL[+d[1]])}.`), p); }
    if(l === 1){ p = SK['g6.ratio'].gen(1); m = /זה פי \d+ מ-(\d+)\./.exec(cleanHe(p.hint)); site('g6.ratio L1', !!m && p.hint.includes(`מ-${tag(m[1], 'בנים')}.`), p); }
  }
  ['g1.word add', 'g1.word sub', 'g1.word missing', 'g1.word combine', 'g2.wordCmp more', 'g2.wordCmp less', 'g5.mixed L3', 'g6.ratio L1'].forEach(k => { if(!sites[k]) bad(k, null, 'never made: the site check sees nothing'); }); }
// two kids in one problem have two names (g2.wordCmp, g3.pi: the second is renamed when both draw the same one)
{ const NAMES = [...O.NAMES_M, ...O.NAMES_F];
  for(const id of ['g2.wordCmp', 'g3.pi']) for(const l of [1,2]) for(let k=0;k<3000;k++){ const p = SK[id].gen(l), t = strip(p.q);
    const ns = new Set(NAMES.filter(n => new RegExp(`(^|[ \u05d5])ל${n}[ ?.,]`).test(t)));
    if(ns.size !== 2) { bad(id, l, 'two kids with one name', t); break; } } }
// continue picks the track that is behind; numbers on a tie
{ const g=3, P = kid(g); O.setS(P); const st = O.mathState(g); st.warm.forEach(n=>P.math.done[n.id]=true);
  const seq = []; for(let i=0;i<12;i++){ const n = O.mathNext(g); seq.push(n.track); P.math.done[n.id] = true; }
  if(seq.slice(0,4).join()!=='num,geo,num,geo') bad('next', null, 'order ' + seq.join()); console.log('continue order, grade 3:', seq.join(' ')); }
// with the gate at 4: after 4 warm-up stages, continue mixes the rest of the warm-up in with the tracks
{ const g=5, P = kid(g); O.setS(P); const seq = []; for(let i=0;i<14;i++){ const n = O.mathNext(g); seq.push(n.track); P.math.done[n.id] = true; }
  console.log('continue, a new grade-5 child:', seq.join(' '));
  if(seq.slice(0, Math.min(GATE, 9)).some(t=>t!=='warm')) bad('next', null, 'the gate does not come first: ' + seq.join());
  if(GATE<9 && !(seq.slice(GATE).includes('warm') && seq.slice(GATE).includes('num') && seq.slice(GATE).includes('geo'))) bad('next', null, 'after the gate continue does not mix review and tracks: ' + seq.join()); }

/* ---------- 6. parents' home-activity families for the new ids (parents.js) ---------- */
const wantFam = {'g1.day':'measure','g1.len':'measure','g2.solid':'geo','g2.tri':'geo','g2.dur':'measure','g3.dur':'measure','g4.comp':'geo','g4.units':'measure','g4.cal':'measure','g5.deg':'geo'};
Object.entries(wantFam).forEach(([id,f])=>{ if(pdFamily(id)!==f) bad('family', null, `${id} → ${pdFamily(id)} (want ${f})`); });
const oldFam = {'g5.decCmp':'dec','g6.circle':'geo','g1.word':'add','g3.table':'mul','g2.len':'measure','g5.quad':'geo','g1.tens':'num'};
Object.entries(oldFam).forEach(([id,f])=>{ if(pdFamily(id)!==f) bad('family', null, `${id} changed family: ${pdFamily(id)}`); });

for(const g of [1,2,3,4,5,6]){ O.setS(kid(g)); const st = O.mathState(g); console.log(`grade ${g}: warm-up ${st.warm.length} · numbers ${st.T.num.length} · shapes ${st.T.geo.length} stages`); }
console.log(`skills: ${all.length}, problems: ${total}, errors: ${errors}`);
