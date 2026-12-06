const fs=require('fs');
const pre = `
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)); const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const G=(m,f)=>m; let S={gender:'m',grade:5,math:{skills:{},done:{},stickers:{}}}; const EX={}; const GRADES=['א','ב','ג','ד','ה','ו'];
`;
const code = pre + fs.readFileSync(require('path').join(__dirname,'..','robi','math.js'),'utf8') + '\n;return {SK, MUNITS, checkFrac, fmt, colSteps};';
const {SK, MUNITS, checkFrac, fmt, colSteps} = new Function(code)();
let errors = 0, total = 0; const report = {};
const bad = (id, l, msg, p) => { errors++; if((report[id]||0) < 3){ report[id]=(report[id]||0)+1; console.log('✗', id, 'L'+l, msg, JSON.stringify(p).slice(0,300)); } };
const all = Object.values(MUNITS).flat().flatMap(u=>u.skills);
for(const id of Object.keys(SK)) if(!all.includes(id)) console.log('skill not on any map:', id);
for(const id of all) if(!SK[id]) console.log('missing skill:', id);
for(const id of all){
  for(let l=1;l<=3;l++) for(let k=0;k<400;k++){
    total++; let p;
    try{ p = SK[id].gen(l); }catch(e){ bad(id,l,'THROW '+e.message,{}); continue; }
    const txt = [p.q,p.expr,p.hint,...(p.sol||[]),...(p.opts||[])].join(' | ');
    if(/undefined|NaN|Infinity|\[object/.test(txt)) bad(id,l,'bad text',p);
    if(!p.q) bad(id,l,'no q',p);
    if(!p.sol || !p.sol.length) bad(id,l,'no sol',p);
    if(!p.hint) bad(id,l,'no hint',p);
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
      case 'cmp': if(!['<','=','>'].includes(p.ans)) bad(id,l,'cmp',p); break;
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
console.log(`skills: ${all.length}, problems: ${total}, errors: ${errors}`);
