'use strict';
/* =========================================================
   ROBI MATH — grades 1–6 (Israeli curriculum)
   Grades א׳–ג׳ follow the new program; ד׳–ו׳ the 2006 program (still in force in תשפ"ז).
   Every skill is a generator: gen(level 1..3) → problem object:
     { type:'num'|'fields'|'frac'|'mc'|'cmp'|'yn'|'nl', q (Hebrew), expr (LTR), vis (html),
       ans..., hint, sol:[lines], unit }
   ========================================================= */

/* ---------- helpers ---------- */
const gcd = (a,b) => b ? gcd(b, a%b) : Math.abs(a);
const lcm = (a,b) => a/gcd(a,b)*b;
const rnd6 = n => Math.round(n*1e6)/1e6;
const fmt = n => rnd6(n).toLocaleString('en-US', {maximumFractionDigits:6});
const XP = s => `<span class="ex" dir="ltr">${String(s).replace(/\?/g,'<span class="qb">?</span>')}</span>`;
const FR = (n,d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const MX = (w,n,d) => `<span class="mx" dir="ltr">${w?`<span class="mw">${w}</span>`:''}${n?FR(n,d):''}</span>`;
function fracShow(an, ad){ // simplest form, as mixed number when > 1
  const g = gcd(an,ad); an/=g; ad/=g;
  if(ad===1) return fmt(an);
  const w = Math.floor(an/ad), r = an%ad;
  return w ? MX(w,r,ad) : MX(0,r,ad);
}
const NAMES_M = ['דני','יואב','איתי','עומר','נועם','רון'], NAMES_F = ['נועה','מאיה','תמר','שירה','יעל','אלה'];
const kid = () => { const f = Math.random()<.5; return { f, n: pick(f?NAMES_F:NAMES_M) }; };
const hasHe = s => /[֐-׿]/.test(s);

/* problem constructors */
const num = (q, expr, ans, o) => Object.assign({type:'num', q, expr, ans, dec: !Number.isInteger(ans)}, o||{});
const fieldsP = (q, expr, fields, o) => Object.assign({type:'fields', q, expr, fields}, o||{});
const fracP = (q, expr, an, ad, o) => { const g=gcd(an,ad); return Object.assign({type:'frac', q, expr, an:an/g, ad:ad/g, whole:true, mode:'value'}, o||{}); };
function mcP(q, opts, o){ // opts[0] is the right one
  opts = opts.filter((x,i)=>opts.indexOf(x)===i);
  const order = shuffle(opts.map((x,i)=>i));
  return Object.assign({type:'mc', q, opts: order.map(i=>opts[i]), ans: order.indexOf(0)}, o||{});
}
const cmpSign = (a,b) => Math.abs(a-b)<1e-9 ? '=' : a>b ? '>' : '<';
const cmpP = (q, lh, rh, lv, rv, o) => Object.assign({type:'cmp', q, expr:`${lh} ? ${rh}`, ans:cmpSign(lv,rv), sol:[`${lh} ${cmpSign(lv,rv)} ${rh}`]}, o||{});
const cmpN = (q, a, b, o) => cmpP(q, fmt(a), fmt(b), a, b, o);
const ynP = (q, ans, o) => Object.assign({type:'yn', q, ans}, o||{});
const nlP = (q, nl, ans, o) => Object.assign({type:'nl', q, nl, ans}, o||{});

/* ---------- visuals (SVG / HTML drawn from theme tokens) ---------- */
function visDots(a, b, e, gone){
  e = e||'🍎'; gone = gone||0;
  const grp = (n, cls, start) => `<span class="dg">${Array.from({length:n},(_,i)=>`<i class="${cls} ${start+i>=n-gone && gone?'gone':''}">${e}</i>`).join('')}</span>`;
  if(gone) return `<div class="vdots">${grp(a,'',0)}</div>`;
  return `<div class="vdots">${grp(a,'',0)}${b?'<b>+</b>'+grp(b,'',0):''}</div>`;
}
function visEmoji(a, e1, b, e2){ return `<div class="vdots"><span class="dg">${(e1).repeat(a)}</span>${b?`<b>+</b><span class="dg">${e2.repeat(b)}</span>`:''}</div>`; }
function visBlocks(t, o){ return `<div class="blocks" dir="ltr">${'<i class="ten"></i>'.repeat(t)}<span class="ones">${'<i class="one"></i>'.repeat(o)}</span></div>`; }
function visCoins(list){ return `<div class="coins" dir="ltr">${list.map(v=>`<span class="coin c${v}">${v}<small>₪</small></span>`).join('')}</div>`; }
function clockSVG(hh, mm){
  const ha = ((hh%12)+mm/60)*30*Math.PI/180, ma = mm*6*Math.PI/180;
  let t=''; for(let i=1;i<=12;i++){ const a=i*30*Math.PI/180; t+=`<text x="${(50+37*Math.sin(a)).toFixed(1)}" y="${(50-37*Math.cos(a)+3.5).toFixed(1)}" font-size="10" text-anchor="middle">${i}</text>`; }
  for(let i=0;i<60;i++){ if(i%5) { const a=i*6*Math.PI/180; t+=`<circle cx="${(50+44*Math.sin(a)).toFixed(1)}" cy="${(50-44*Math.cos(a)).toFixed(1)}" r=".8" class="vdot"/>`; } }
  return `<svg class="vsvg" viewBox="0 0 100 100" width="170" height="170"><circle cx="50" cy="50" r="47" class="vface"/>${t}
    <line x1="50" y1="50" x2="${(50+24*Math.sin(ha)).toFixed(1)}" y2="${(50-24*Math.cos(ha)).toFixed(1)}" class="hand hh"/>
    <line x1="50" y1="50" x2="${(50+36*Math.sin(ma)).toFixed(1)}" y2="${(50-36*Math.cos(ma)).toFixed(1)}" class="hand mh"/><circle cx="50" cy="50" r="3" class="vdot"/></svg>`;
}
function polySVG(n){
  const pts = Array.from({length:n},(_,i)=>{ const a=(i/n)*2*Math.PI + Math.PI/n + Math.PI/2; return `${(50+40*Math.cos(a)).toFixed(1)},${(50+40*Math.sin(a)).toFixed(1)}`; }).join(' ');
  return `<svg class="vsvg" viewBox="0 0 100 100" width="150" height="150"><polygon points="${pts}" class="vshape"/></svg>`;
}
function shapeSVG(k){
  const body = k==='circle' ? '<circle cx="50" cy="50" r="38" class="vshape"/>' :
    k==='open' ? '<polyline points="15,80 30,20 70,20 85,80" class="vshape open"/>' :
    '<path d="M15 80 L50 15 L85 80 Q50 50 15 80 Z" class="vshape"/>';
  return `<svg class="vsvg" viewBox="0 0 100 100" width="110" height="110">${body}</svg>`;
}
function angleSVG(deg){
  const r=42, a=deg*Math.PI/180, cx=55, cy=75;
  const x2=(cx+r*Math.cos(a)).toFixed(1), y2=(cy-r*Math.sin(a)).toFixed(1);
  const ar = deg===90 ? `<rect x="${cx}" y="${cy-12}" width="12" height="12" class="vmark"/>` :
    `<path d="M${cx+14} ${cy} A14 14 0 0 0 ${(cx+14*Math.cos(a)).toFixed(1)} ${(cy-14*Math.sin(a)).toFixed(1)}" class="vmark"/>`;
  return `<svg class="vsvg" viewBox="0 0 110 90" width="180" height="150"><line x1="${cx}" y1="${cy}" x2="${cx+r}" y2="${cy}" class="vline"/><line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" class="vline"/>${ar}<circle cx="${cx}" cy="${cy}" r="2.5" class="vdot"/></svg>`;
}
function triSVG(kind){
  const P = { acute:'10,85 90,85 48,12', right:'15,85 15,15 88,85', obtuse:'8,80 92,80 32,55' }[kind];
  const mark = kind==='right' ? '<rect x="15" y="73" width="12" height="12" class="vmark"/>' : '';
  return `<svg class="vsvg" viewBox="0 0 100 95" width="170" height="160"><polygon points="${P}" class="vshape"/>${mark}</svg>`;
}
function triSides(a,b,c,u){
  return `<svg class="vsvg" viewBox="0 0 120 100" width="200" height="170"><polygon points="15,85 105,85 45,15" class="vshape"/>
    <text x="60" y="98" text-anchor="middle">${a} ${u}</text><text x="20" y="48" text-anchor="middle">${b} ${u}</text><text x="88" y="48" text-anchor="middle">${c} ${u}</text></svg>`;
}
function rectSVG(w, hh, o){
  o=o||{}; const sc = Math.min(180/w, 110/hh, 26), W=w*sc, H=hh*sc, x=(200-W)/2, y=8;
  let g=''; if(o.grid){ for(let i=1;i<w;i++) g+=`<line x1="${x+i*sc}" y1="${y}" x2="${x+i*sc}" y2="${y+H}" class="vgrid"/>`; for(let j=1;j<hh;j++) g+=`<line x1="${x}" y1="${y+j*sc}" x2="${x+W}" y2="${y+j*sc}" class="vgrid"/>`; }
  const lab = o.lab ? `<text x="${100}" y="${y+H+16}" text-anchor="middle">${o.lab[0]}</text><text x="${x+W+6}" y="${y+H/2+4}" text-anchor="start">${o.lab[1]}</text>` : '';
  return `<svg class="vsvg" viewBox="0 0 230 ${H+30}" width="260" height="${Math.round((H+30)*260/230)}"><rect x="${x}" y="${y}" width="${W}" height="${H}" class="vshape"/>${g}${lab}</svg>`;
}
function pieSVG(n, d){
  if(d===1) return `<svg class="vsvg" viewBox="0 0 100 100" width="150" height="150"><circle cx="50" cy="50" r="42" class="${n?'vfill':'vshape'}"/></svg>`;
  let s=''; for(let i=0;i<d;i++){ const a0=i/d*2*Math.PI-Math.PI/2, a1=(i+1)/d*2*Math.PI-Math.PI/2;
    s+=`<path d="M50 50 L${(50+42*Math.cos(a0)).toFixed(2)} ${(50+42*Math.sin(a0)).toFixed(2)} A42 42 0 0 1 ${(50+42*Math.cos(a1)).toFixed(2)} ${(50+42*Math.sin(a1)).toFixed(2)} Z" class="${i<n?'vfill':'vshape'}"/>`; }
  return `<svg class="vsvg" viewBox="0 0 100 100" width="150" height="150">${s}</svg>`;
}
function barSVG(n, d){
  const w=220/d; let s=''; for(let i=0;i<d;i++) s+=`<rect x="${5+i*w}" y="5" width="${w}" height="44" class="${i<n?'vfill':'vshape'}"/>`;
  return `<svg class="vsvg" viewBox="0 0 230 54" width="270" height="64">${s}</svg>`;
}
function arraySVG(r, c){
  const sp = Math.min(22, 200/c, 120/r); let s='';
  for(let i=0;i<r;i++) for(let j=0;j<c;j++) s+=`<circle cx="${12+j*sp}" cy="${12+i*sp}" r="${sp*.36}" class="vfill"/>`;
  return `<svg class="vsvg" viewBox="0 0 ${24+(c-1)*sp} ${24+(r-1)*sp}" width="${Math.min(260,(24+(c-1)*sp)*1.3)}">${s}</svg>`;
}
function barModel(rows){ // rows: [{label, v, show}] ; widths ∝ v
  const max = Math.max(...rows.map(r=>r.v));
  return `<div class="bmodel">${rows.map(r=>`<div class="bm"><span class="bl">${r.label}</span><span class="bb" style="width:${Math.max(14,Math.round(80*r.v/max))}%">${r.show}</span></div>`).join('')}</div>`;
}
function shapeArea(kind, b, hh){
  const body = kind==='para' ? '<polygon points="40,80 190,80 220,20 70,20" class="vshape"/><line x1="70" y1="20" x2="70" y2="80" class="vline dash"/>' :
    '<polygon points="20,80 200,80 80,15" class="vshape"/><line x1="80" y1="15" x2="80" y2="80" class="vline dash"/>';
  return `<svg class="vsvg" viewBox="0 0 240 100" width="270" height="112">${body}<text x="115" y="96" text-anchor="middle">${b} ס״מ</text><text x="${kind==='para'?76:86}" y="54" text-anchor="start">${hh} ס״מ</text></svg>`;
}
function circleSVG(lbl){ return `<svg class="vsvg" viewBox="0 0 100 100" width="150" height="150"><circle cx="50" cy="50" r="40" class="vshape"/><line x1="50" y1="50" x2="90" y2="50" class="vline"/><circle cx="50" cy="50" r="2.5" class="vdot"/><text x="70" y="44" text-anchor="middle">${lbl}</text></svg>`; }
function boxSVG(a,b,c){
  return `<svg class="vsvg" viewBox="0 0 160 110" width="220" height="150"><polygon points="20,40 100,40 100,100 20,100" class="vshape"/><polygon points="20,40 50,15 130,15 100,40" class="vfill"/><polygon points="100,40 130,15 130,75 100,100" class="vshape side"/>
    <text x="60" y="108" text-anchor="middle">${a}</text><text x="125" y="95" text-anchor="middle">${b}</text><text x="10" y="72" text-anchor="middle">${c}</text></svg>`;
}
function colVis(a, b, op){
  const A=fmt(a), B=fmt(b), w=Math.max(A.length, B.length+1);
  return `<div class="colv" dir="ltr"><div>${A.padStart(w,' ')}</div><div><span class="op">${op}</span>${B.padStart(w-1,' ')}</div><div class="rule"></div><div class="qb">?</div></div>`;
}

/* =========================================================
   SKILLS
   ========================================================= */
const SK = {};
function skill(id, name, icon, gen){ SK[id] = {id, name, icon, gen}; }

/* ---------------- כיתה א׳ ---------------- */
skill('g1.count','מה בא אחרי?','🔢', l=>{
  if(l===1){ const n=R(1,19); return num(`איזה מספר בא אחרי ${n}?`, `${n}, ?`, n+1, {hint:'סופרים קדימה עוד אחד.', sol:[`${n} + 1 = ${n+1}`]}); }
  if(l===2){ const n=R(11,99); return num(`איזה מספר בא לפני ${n}?`, `?, ${n}`, n-1, {hint:'מספר אחד פחות. סופרים אחורה.', sol:[`${n} − 1 = ${n-1}`]}); }
  const s=pick([2,5,10]), a=s*R(0,6);
  return num('איזה מספר חסר בסדרה?', `${a}, ${a+s}, ${a+2*s}, ?`, a+3*s, {hint:`בכל צעד מוסיפים ${s}.`, sol:[`${a+2*s} + ${s} = ${a+3*s}`]});
});
skill('g1.cmp','גדול, קטן או שווה','⚖️', l=>{
  const top=[10,20,100][l-1]; let a=R(0,top), b=Math.random()<.15?a:R(0,top);
  if(l===3 && Math.random()<.5){ const t=R(1,9); a=t*10+R(0,9); b=t*10+R(0,9); }
  return cmpN('איזה סימן מתאים?', a, b, {hint:'הצד הפתוח של הסימן פונה למספר הגדול, כמו פה של תנין שרוצה לאכול את הגדול!'});
});
skill('g1.place','עשרות ואחדות','🧱', l=>{
  const t=R(1,9), o=R(0,9), n=t*10+o;
  if(l===1) return num('כמה קוביות יש בסך הכול?', null, n, {vis:visBlocks(t,o), hint:'כל מוט הוא 10 קוביות. סופרים את המוטות בקפיצות של 10, ואז מוסיפים את הבודדות.', sol:[`${t} × 10 = ${t*10}`, `${t*10} + ${o} = ${n}`]});
  if(l===2) return num(`כמה עשרות יש במספר ${n}?`, null, t, {hint:'במספר דו-ספרתי, ספרת העשרות היא הספרה השמאלית.', sol:[`${n} = ${t} עשרות ו-${o} אחדות`]});
  return num(`${t} עשרות ו-${o} אחדות. איזה מספר זה?`, null, n, {vis:visBlocks(t,o), hint:'כל עשרת היא 10.', sol:[`${t*10} + ${o} = ${n}`]});
});
skill('g1.nl','ישר המספרים','📏', l=>{
  if(l===1){ const n=R(1,9); return nlP(`איפה נמצא ${n}? ${G('גע','געי')} בישר`, {min:0,max:10,step:1,labels:[0,5,10],snap:1,tol:0}, n, {hint:'כל קו קטן הוא צעד של 1. מתחילים מ-0 וסופרים קווים.', sol:[`${n} נמצא ${n} צעדים אחרי 0`]}); }
  if(l===2){ const n=R(1,19); return nlP(`איפה נמצא ${n}? ${G('גע','געי')} בישר`, {min:0,max:20,step:1,labels:[0,10,20],snap:1,tol:0}, n, {hint:'10 נמצא באמצע. כל קו הוא 1.', sol:[`${n} נמצא ${n} צעדים אחרי 0`]}); }
  const n=R(3,97); return nlP(`איפה נמצא ${n}? ${G('גע','געי')} בישר`, {min:0,max:100,step:10,labels:[0,50,100],snap:1,tol:4}, n, {hint:'כל קו הוא 10. מוצאים קודם את העשרת הקרובה.', sol:[`${n} נמצא בין ${Math.floor(n/10)*10} ל-${Math.floor(n/10)*10+10}`]});
});
skill('g1.add10','חיבור וחיסור עד 10','➕', l=>{
  if(l===1){ const a=R(1,8), b=R(1,10-a); return num('כמה זה?', `${a} + ${b} = ?`, a+b, {vis:visDots(a,b), hint:`מתחילים מ-${Math.max(a,b)} וסופרים עוד ${Math.min(a,b)}.`, sol:[`${a} + ${b} = ${a+b}`]}); }
  if(l===2){ const a=R(3,10), b=R(1,a); return num('כמה זה?', `${a} − ${b} = ?`, a-b, {vis:visDots(a,0,'🍎',b), hint:`מתחילים מ-${a} וסופרים ${b} אחורה.`, sol:[`${a} − ${b} = ${a-b}`]}); }
  const c=R(5,10), a=R(1,c-1); return num('איזה מספר חסר?', `${a} + ? = ${c}`, c-a, {hint:`כמה צריך להוסיף ל-${a} כדי להגיע ל-${c}? סופרים מ-${a} עד ${c}.`, sol:[`${c} − ${a} = ${c-a}`, `${a} + ${c-a} = ${c}`]});
});
skill('g1.add20','חיבור וחיסור עד 20','➕', l=>{
  if(l===1){
    if(Math.random()<.5){ const o=R(1,7), b=R(1,9-o); return num('כמה זה?', `${10+o} + ${b} = ?`, 10+o+b, {hint:'מחברים רק את האחדות. העשר נשאר.', sol:[`${o} + ${b} = ${o+b}`, `10 + ${o+b} = ${10+o+b}`]}); }
    const o=R(3,9), b=R(1,o); return num('כמה זה?', `${10+o} − ${b} = ?`, 10+o-b, {hint:'מחסירים רק מהאחדות. העשר נשאר.', sol:[`${o} − ${b} = ${o-b}`, `10 + ${o-b} = ${10+o-b}`]});
  }
  if(l===2){ const a=R(3,9), b=a+pick([0,0,1]);
    return num('כמה זה?', `${a} + ${b} = ?`, a+b, {hint: a===b ? 'כפולים: מספר ועוד אותו מספר. למשל 5 + 5 = 10.' : `קודם ${a} + ${a} = ${2*a}, ואז עוד 1.`, sol: a===b ? [`${a} + ${a} = ${2*a}`] : [`${a} + ${a} = ${2*a}`, `${2*a} + 1 = ${a+b}`]}); }
  if(Math.random()<.5){ const a=R(6,9), r=10-a, b=R(r+1,9); return num('כמה זה?', `${a} + ${b} = ?`, a+b, {hint:`משלימים ל-10: ל-${a} חסר ${r} כדי להגיע ל-10.`, sol:[`${a} + ${r} = 10`, `10 + ${b-r} = ${a+b}`]}); }
  const a=R(11,18), o=a-10, b=R(o+1,9); return num('כמה זה?', `${a} − ${b} = ?`, a-b, {hint:`יורדים קודם ל-10: ${a} − ${o} = 10, ואז ממשיכים.`, sol:[`${a} − ${o} = 10`, `10 − ${b-o} = ${a-b}`]});
});
skill('g1.tens','עשרות שלמות','🔟', l=>{
  if(l===1){ const a=R(1,8), b=R(1,9-a); return num('כמה זה?', `${a*10} + ${b*10} = ?`, (a+b)*10, {hint:`${a} עשרות ועוד ${b} עשרות = ${a+b} עשרות.`, sol:[`${a} + ${b} = ${a+b}`, `${a*10} + ${b*10} = ${(a+b)*10}`]}); }
  if(l===2){ const a=R(3,10), b=R(1,a); return num('כמה זה?', `${a*10} − ${b*10} = ?`, (a-b)*10, {hint:`${a} עשרות פחות ${b} עשרות.`, sol:[`${a} − ${b} = ${a-b}`, `${a*10} − ${b*10} = ${(a-b)*10}`]}); }
  const c=R(5,10), a=R(1,c-1); return num('איזה מספר חסר?', `${a*10} + ? = ${c*10}`, (c-a)*10, {hint:'חושבים בעשרות: כמה עשרות חסרות?', sol:[`${c*10} − ${a*10} = ${(c-a)*10}`]});
});
skill('g1.word','שאלות סיפור','📖', l=>{
  const top = l===1?10:20, k = kid(), it = pick([['תפוחים','🍎'],['כדורים','⚽'],['מדבקות','⭐'],['עפרונות','✏️'],['סוכריות','🍬']]);
  const kind = l===3 ? 'missing' : pick(['add','sub','combine']);
  if(kind==='add'){ const a=R(1,top-2), b=R(1,top-a); return num(`ל${k.n} יש ${a} ${it[0]}. ${k.f?'היא קיבלה':'הוא קיבל'} עוד ${b}. כמה ${it[0]} יש ל${k.n} עכשיו?`, null, a+b, {vis: l===1?visDots(a,b,it[1]):null, hint:'"קיבל עוד" — מוסיפים. זה תרגיל חיבור.', sol:[`${a} + ${b} = ${a+b}`]}); }
  if(kind==='sub'){ const a=R(3,top), b=R(1,a-1); return num(`ל${k.n} היו ${a} ${it[0]}. ${k.f?'היא נתנה':'הוא נתן'} לחברים ${b}. כמה ${it[0]} נשארו ל${k.f?'ה':'ו'}?`, null, a-b, {vis: l===1?visDots(a,0,it[1],b):null, hint:'"נתן" — יורד. זה תרגיל חיסור.', sol:[`${a} − ${b} = ${a-b}`]}); }
  if(kind==='combine'){ const a=R(1,top-2), b=R(1,top-a); return num(`בגינה יש ${a} ציפורים ו-${b} פרפרים. כמה בעלי חיים יש בגינה?`, null, a+b, {vis: l===1?visEmoji(a,'🐦',b,'🦋'):null, hint:'מחברים את שתי הקבוצות.', sol:[`${a} + ${b} = ${a+b}`]}); }
  const a=R(3,12), b=R(2,top-a); return num(`ל${k.n} היו ${a} ${it[0]}. אחרי ש${k.f?'קיבלה':'קיבל'} עוד, יש ל${k.f?'ה':'ו'} ${a+b}. כמה ${k.f?'היא קיבלה':'הוא קיבל'}?`, null, b, {hint:`כמה חסר מ-${a} עד ${a+b}?`, sol:[`${a+b} − ${a} = ${b}`, `${a} + ${b} = ${a+b}`]});
});
skill('g1.shape','צורות','🔺', l=>{
  if(l<3){ const n = l===1?R(3,5):R(5,8); return num('כמה קודקודים (פינות) יש לצורה?', null, n, {vis:polySVG(n), hint:'קודקוד הוא פינה. סופרים את הפינות ומסמנים באצבע כדי לא לספור פעמיים.', sol:[`לצורה יש ${n} קודקודים ו-${n} צלעות`]}); }
  const others = shuffle(['circle','open','curve']).slice(0,2);
  return mcP('איזו צורה היא מצולע?', [polySVG(R(3,6)), ...others.map(shapeSVG)], {hint:'מצולע הוא צורה סגורה שכל הצלעות שלה ישרות.', sol:['מצולע: צורה סגורה, וכל הצלעות ישרות'], pics:true});
});
skill('g1.clock','שעון','🕐', l=>{
  const hh=R(1,12);
  if(l<3){ const o=shuffle([...Array(12).keys()].map(i=>i+1).filter(x=>x!==hh)).slice(0,2);
    return mcP('מה השעה?', [`${hh}:00`, ...o.map(x=>`${x}:00`)], {vis:clockSVG(hh,0), hint:'המחוג הקצר מראה את השעה. כשהמחוג הארוך על 12, זו שעה עגולה.', sol:[`המחוג הקצר על ${hh}, אז השעה ${hh}:00`]}); }
  const k=R(1,4), r=((hh+k-1)%12)+1;
  return num(`השעה עכשיו ${hh}:00. מה תהיה השעה בעוד ${k} שעות?`, null, r, {vis:clockSVG(hh,0), hint:'מזיזים את המחוג הקצר קדימה, שעה אחרי שעה. אחרי 12 בא 1.', sol: hh+k>12 ? [`${hh} + ${k} = ${hh+k}`, `אחרי 12 מתחילים שוב: השעה ${r}:00`] : [`${hh} + ${k} = ${r}`]});
});
skill('g1.coins','כסף','🪙', l=>{
  if(l<3){ const pool = l===1?[1,2,5]:[1,2,5,10], cap = l===1?10:20; const coins=[]; let sum=0; const k=R(2,l===1?3:4);
    for(let i=0;i<k;i++){ const ok=pool.filter(v=>sum+v<=cap); if(!ok.length) break; const c=pick(ok); coins.push(c); sum+=c; }
    coins.sort((a,b)=>b-a);
    return num('כמה שקלים יש כאן?', null, sum, {vis:visCoins(coins), unit:'₪', hint:'מתחילים מהמטבע הגדול וממשיכים לספור.', sol:[`${coins.join(' + ')} = ${sum}`]}); }
  const pay=pick([10,20]), p=R(1,pay-1);
  return num(`קנית משהו ב-${p} ₪ ושילמת ${pay} ₪. כמה עודף ${G('תקבל','תקבלי')}?`, null, pay-p, {unit:'₪', hint:`כמה חסר מ-${p} עד ${pay}?`, sol:[`${pay} − ${p} = ${pay-p}`]});
});

/* ---------------- כיתה ב׳ ---------------- */
skill('g2.place','מאות, עשרות ואחדות','🧱', l=>{
  const m=R(1,9), t=R(0,9), o=R(0,9), n=m*100+t*10+o;
  if(l===1) return num(`${m} מאות, ${t} עשרות ו-${o} אחדות. איזה מספר זה?`, null, n, {hint:'כותבים משמאל לימין: מאות, עשרות, אחדות.', sol:[`${m*100} + ${t*10} + ${o} = ${n}`]});
  if(l===2){ const which=pick([['המאות',m],['העשרות',t],['האחדות',o]]); return num(`מהי ספרת ${which[0]} במספר ${n}?`, null, which[1], {hint:'במספר תלת-ספרתי: מאות משמאל, אחר כך עשרות, ואחדות מימין.', sol:[`${n}: ${m} מאות, ${t} עשרות, ${o} אחדות`]}); }
  const tt=R(3,9), oo=R(0,9), nn=tt*10+oo, k=R(1,2);
  return num(`${nn} הם ${tt-k} עשרות ועוד כמה אחדות?`, null, oo+10*k, {hint:`${tt-k} עשרות הן ${(tt-k)*10}. כמה חסר עד ${nn}?`, sol:[`${(tt-k)*10} + ${oo+10*k} = ${nn}`]});
});
skill('g2.order','השוואת מספרים עד 1000','⚖️', l=>{
  let a,b;
  if(l===1){ a=R(10,99); b=R(10,99); }
  else if(l===2){ a=R(100,999); b=R(100,999); }
  else { const d=[R(1,9),R(0,9),R(0,9)]; a=d[0]*100+d[1]*10+d[2]; b=pick([d[0]*100+d[2]*10+d[1], d[1]?d[1]*100+d[0]*10+d[2]:a+10, a]); }
  return cmpN('איזה סימן מתאים?', a, b, {hint:'משווים קודם את המאות. אם שוות — את העשרות, ואז את האחדות.'});
});
skill('g2.seq','סדרות וקפיצות','🔢', l=>{
  const s = l===1 ? 10 : pick(l===2?[20,50]:[50,100,20]); const up = l===1 ? true : Math.random()<.5;
  let a = s*R(1,6) + (l===3?R(0,9):0); if(!up) a += 4*s;
  const seq=[0,1,2,3].map(i=>up?a+i*s:a-i*s), miss = l===3 ? R(1,3) : 3;
  const shown = seq.map((v,i)=>i===miss?'?':v).join(', ');
  return num('איזה מספר חסר?', shown, seq[miss], {hint:`בכל צעד ${up?'מוסיפים':'מורידים'} ${s}.`, sol:[`${seq[miss-1]} ${up?'+':'−'} ${s} = ${seq[miss]}`]});
});
skill('g2.parity','זוגי ואי-זוגי','🎲', l=>{
  const n = l===1 ? R(1,20) : l===2 ? R(10,100) : pick([0, R(100,999)]);
  const ev = n%2===0;
  return mcP(`המספר ${n} הוא...`, ev?['זוגי','אי-זוגי']:['אי-זוגי','זוגי'], {hint:'מסתכלים רק על ספרת האחדות: 0, 2, 4, 6, 8 — זוגי.', sol:[`ספרת האחדות היא ${n%10}, ולכן ${n} ${ev?'זוגי':'אי-זוגי'}`]});
});
skill('g2.as100','חיבור וחיסור עד 100','➕', l=>{
  const add = Math.random()<.5;
  if(l===1){ if(add){ const a=R(1,7)*10+R(0,4), b=R(1,8-Math.floor(a/10))*10+R(0,5); return num('כמה זה?', `${a} + ${b} = ?`, a+b, {hint:'מחברים עשרות עם עשרות ואחדות עם אחדות.', sol:[`${a} + ${Math.floor(b/10)*10} = ${a+Math.floor(b/10)*10}`, `${a+Math.floor(b/10)*10} + ${b%10} = ${a+b}`]}); }
    const a=R(3,9)*10+R(5,9), b=R(1,Math.floor(a/10)-1)*10+R(0,a%10); return num('כמה זה?', `${a} − ${b} = ?`, a-b, {hint:'מחסירים עשרות מעשרות ואחדות מאחדות.', sol:[`${a} − ${Math.floor(b/10)*10} = ${a-Math.floor(b/10)*10}`, `${a-Math.floor(b/10)*10} − ${b%10} = ${a-b}`]}); }
  if(l===2){ if(add){ const a=R(1,6)*10+R(5,9), b=R(1,8-Math.floor(a/10))*10+R(10-a%10,9); const t=Math.floor(b/10)*10; return num('כמה זה?', `${a} + ${b} = ?`, a+b, {hint:`מפרקים את ${b} לעשרות ואחדות: ${t} ו-${b%10}.`, sol:[`${a} + ${t} = ${a+t}`, `${a+t} + ${b%10} = ${a+b}`]}); }
    const a=R(4,9)*10+R(0,4), b=R(1,Math.floor(a/10)-2)*10+R(a%10+1,9); const t=Math.floor(b/10)*10; return num('כמה זה?', `${a} − ${b} = ?`, a-b, {hint:`מחסירים קודם ${t}, ואחר כך ${b%10}.`, sol:[`${a} − ${t} = ${a-t}`, `${a-t} − ${b%10} = ${a-b}`]}); }
  const c=R(40,99), b=R(11,c-10); return num('איזה מספר חסר?', `? + ${b} = ${c}`, c-b, {hint:'מספר חסר בחיבור = מחסירים.', sol:[`${c} − ${b} = ${c-b}`, `${c-b} + ${b} = ${c}`]});
});
skill('g2.noCalc','השוואה בלי לחשב','🧠', l=>{
  const a=R(20,80);
  if(l===1){ const b=R(1,20), c=pick([b, R(1,20)]); return cmpP('איזה סימן מתאים? אפשר בלי לחשב!', `${a} + ${b}`, `${a} + ${c}`, a+b, a+c, {hint:'המספר הראשון זהה בשני הצדדים. מה שונה?'}); }
  if(l===2){ const b=R(1,15), c=pick([b, R(1,15)]); return cmpP('איזה סימן מתאים? אפשר בלי לחשב!', `${a} − ${b}`, `${a} − ${c}`, a-b, a-c, {hint:'כשמורידים יותר — נשאר פחות!'}); }
  const b=R(2,20); return Math.random()<.5 ? cmpP('איזה סימן מתאים? אפשר בלי לחשב!', `${a} + ${b}`, `${b} + ${a}`, 1, 1, {hint:'בחיבור אפשר להחליף את הסדר.'}) :
    cmpP('איזה סימן מתאים? אפשר בלי לחשב!', `${a} + ${b}`, `${a+1} + ${b-1}`, 1, 1, {hint:'בצד אחד מוסיפים 1, ובצד השני מורידים 1.'});
});
skill('g2.mul','כפל ב-2, 4, 5, 10','✖️', l=>{
  const f = l===1 ? pick([2,10]) : pick([5,4]), b=R(1,10);
  if(l<3){ const [x,y] = Math.random()<.5?[b,f]:[f,b];
    return num('כמה זה?', `${x} × ${y} = ?`, f*b, {vis: f*b<=40 ? arraySVG(Math.min(x,y), Math.max(x,y)) : null, hint:`כפל הוא חיבור חוזר: ${b} פעמים ${f}. אפשר לספור בקפיצות של ${f}.`, sol:[`${Array.from({length:Math.min(b,6)},(_,i)=>f*(i+1)).join(', ')}${b>6?', ...':''}`, `${x} × ${y} = ${f*b}`]}); }
  const F=pick([2,4,5,10]); return num('איזה מספר חסר?', `? × ${F} = ${F*b}`, b, {hint:`סופרים בקפיצות של ${F} עד ${F*b}. כמה קפיצות?`, sol:[`${b} × ${F} = ${F*b}`]});
});
skill('g2.div','חילוק','➗', l=>{
  const k=pick([2,4,5,10]), q=R(1,10), n=k*q;
  if(l===1){ const kk=pick([2,5,10]), qq=R(1,10); return num(`${kk*qq} ממתקים מחלקים שווה בשווה ל-${kk} ילדים. כמה ממתקים מקבל כל ילד?`, null, qq, {hint:`חושבים בכפל: ? × ${kk} = ${kk*qq}.`, sol:[`${kk*qq} : ${kk} = ${qq}`, `${qq} × ${kk} = ${kk*qq}`]}); }
  if(l===2) return num('כמה זה?', `${n} : ${k} = ?`, q, {hint:`כמה פעמים ${k} נכנס ב-${n}? או: ? × ${k} = ${n}.`, sol:[`${q} × ${k} = ${n}`, `${n} : ${k} = ${q}`]});
  return num(`יש ${n} עוגיות. בכל שקית שמים ${k} עוגיות. כמה שקיות צריך?`, null, q, {hint:`כמה קבוצות של ${k} יש ב-${n}?`, sol:[`${n} : ${k} = ${q}`]});
});
skill('g2.wordCmp','בכמה יותר?','📊', l=>{
  const a=kid(), b=kid(); if(b.n===a.n) b.n = a.f? 'מאיה':'נועם';
  let x,y; if(l===1){ x=R(11,48); y=x+R(1,4)*10+R(0,9-x%10); } else { x=R(12,60); y=x+R(8,38); }
  if(l<3) return num(`ל${a.n} יש ${x} מדבקות, ול${b.n} יש ${y}. בכמה מדבקות יש ל${b.n} יותר?`, null, y-x, {vis:barModel([{label:a.n,v:x,show:x},{label:b.n,v:y,show:y}]), hint:'"בכמה יותר" = ההפרש. מחסירים את הקטן מהגדול.', sol:[`${y} − ${x} = ${y-x}`]});
  const d=R(8,30); y=R(d+15,95);
  return num(`ל${b.n} יש ${y} מדבקות. ל${a.n} יש ${d} פחות. כמה מדבקות יש ל${a.n}?`, null, y-d, {vis:barModel([{label:b.n,v:y,show:y},{label:a.n,v:y-d,show:'?'}]), hint:`"פחות" — מחסירים ${d} מ-${y}.`, sol:[`${y} − ${d} = ${y-d}`]});
});
skill('g2.len','אורך והיקף','📏', l=>{
  if(l===1){ const m=R(1,5), c=pick([0,R(5,95)]); return num(c?`${m} מ׳ ו-${c} ס״מ. כמה ס״מ זה?`:`${m} מ׳ = כמה ס״מ?`, null, m*100+c, {unit:'ס״מ', hint:'מטר אחד = 100 סנטימטרים.', sol:[`${m} × 100 = ${m*100}`].concat(c?[`${m*100} + ${c} = ${m*100+c}`]:[])}); }
  if(l===2){ const a=R(3,12), b=R(3,12), c=R(Math.max(3,Math.abs(a-b)+1), Math.min(15,a+b-1)); return num('מה ההיקף של המשולש?', null, a+b+c, {vis:triSides(a,b,c,'ס״מ'), unit:'ס״מ', hint:'היקף = כל הצלעות ביחד.', sol:[`${a} + ${b} + ${c} = ${a+b+c}`]}); }
  const w=R(3,12), hh=R(2,9); return num('מה ההיקף של המלבן?', null, 2*(w+hh), {vis:rectSVG(w,hh,{lab:[`${w} ס״מ`,`${hh} ס״מ`]}), unit:'ס״מ', hint:'במלבן יש 2 צלעות ארוכות ו-2 קצרות. מחברים את כולן.', sol:[`${w} + ${hh} + ${w} + ${hh} = ${2*(w+hh)}`]});
});
skill('g2.time','שעון וזמן','🕐', l=>{
  const hh=R(1,12), mm = l===1 ? pick([0,30]) : pick([0,15,30,45]);
  const t = (H,M)=>`${H}:${String(M).padStart(2,'0')}`;
  if(l<3){ const wrong = shuffle([t(hh===12?1:hh+1,mm), t(hh,(mm+30)%60), t(hh===1?12:hh-1,mm), t(mm/5||12, hh*5%60)]).filter(x=>x!==t(hh,mm)).slice(0,2);
    return mcP('מה השעה?', [t(hh,mm), ...wrong], {vis:clockSVG(hh,mm), hint:'המחוג הקצר — השעות. המחוג הארוך — הדקות: על 6 זה חצי שעה (30), על 3 זה רבע (15), על 9 זה 45.', sol:[`המחוג הקצר ליד ${hh}, הארוך מראה ${mm} דקות: ${t(hh,mm)}`]}); }
  const H = R(13,23); return num(`השעה ${H}:00. איזו שעה זו בשעון מחוגים?`, null, H-12, {hint:'אחרי 12 בצהריים מורידים 12.', sol:[`${H} − 12 = ${H-12}`]});
});
skill('g2.nl','ישר המספרים עד 1000','📏', l=>{
  if(l<3){ const n=R(3,97); return nlP(`איפה נמצא ${n}? ${G('גע','געי')} בישר`, {min:0,max:100,step:10,labels:[0,50,100],snap:1,tol:l===1?5:3}, n, {hint:'כל קו הוא 10. מוצאים את העשרת הקרובה וממשיכים קצת.', sol:[`${n} נמצא בין ${Math.floor(n/10)*10} ל-${Math.floor(n/10)*10+10}`]}); }
  const n=R(30,970); return nlP(`איפה נמצא ${n}? ${G('גע','געי')} בישר`, {min:0,max:1000,step:100,labels:[0,500,1000],snap:10,tol:40}, n, {hint:'כל קו הוא 100.', sol:[`${n} נמצא בין ${Math.floor(n/100)*100} ל-${Math.floor(n/100)*100+100}`]});
});

/* ---------------- כיתה ג׳ ---------------- */
skill('g3.place','עד 10,000, פי 10 ופי 100','🧱', l=>{
  if(l===1){ const n=R(2,99), k=pick([10,100]); return num('כמה זה?', `${n} × ${k} = ?`, n*k, {hint:`כופלים ב-${k}: מוסיפים ${k===10?'אפס אחד':'שני אפסים'} בסוף.`, sol:[`${n} × ${k} = ${fmt(n*k)}`]}); }
  if(l===2){ const k=pick([10,100]), n=R(2,99)*k; return num('כמה זה?', `${fmt(n)} : ${k} = ?`, n/k, {hint:`מחלקים ב-${k}: מורידים ${k===10?'אפס אחד':'שני אפסים'} מהסוף.`, sol:[`${fmt(n)} : ${k} = ${fmt(n/k)}`]}); }
  const n=R(1000,9999); return num(`${fmt(n)} = כמה מאות שלמות + ${n%100}?`, null, Math.floor(n/100), {hint:`כמה מאות יש ב-${fmt(n)}? מסתכלים על כל מה שמשמאל לשתי הספרות האחרונות.`, sol:[`${Math.floor(n/100)} × 100 = ${fmt(Math.floor(n/100)*100)}`, `${fmt(Math.floor(n/100)*100)} + ${n%100} = ${fmt(n)}`]});
});
/* column arithmetic the school way (op: '+', '−', or '×' by one digit): one step per digit of the answer, from the ones (c=0) leftwards.
   step: { c, d: the digit to write, carry: what goes to the slot above the next column, marks: borrowing ({c, lend, cur} = crossed out, cur written
   above it; {c, borrow} = a small 1 before the top digit), hint (the column hint, html), line (the worked solution) }.
   A subtraction stops where only leading zeros are left, so the child never types a 0 in front of a number. */
const COLS = ['אחדות','עשרות','מאות','אלפים','רבבות','מאות אלפים'], COLD = ['האחדות','העשרות','המאות','האלפים','הרבבות','מאות האלפים'];
/* a column hint is at most two short lines on a phone: the column's name (and "after borrowing" when its top digit is not the printed one),
   the sum to work out, and what to do when it carries or borrows */
function colSteps(a, b, op){
  const A = [...String(a)].reverse().map(Number), B = [...String(b)].reverse().map(Number), steps = [];
  const ans = op==='+' ? a+b : op==='−' ? a-b : a*b, n = String(ans).length, hd = (c, was) => `<b>${COLS[c]}${was?', אחרי הפריטה':''}:</b>`;
  if(op==='−'){
    const top = A.slice();   // the top digits as they are after borrowing
    for(let c=0;c<n;c++){
      const t = top[c], y = B[c]||0, marks = [], was = t!==A[c];   // was: this digit already lent 1 to the column on its right
      if(t < y){   // borrowing: the nearest digit on the left that is not 0 gives 1, every 0 on the way becomes 9
        let j = c+1; while(!top[j]) j++;
        const zeros = j-c-1, nz = zeros>1 ? 'כל 0 נהיה 9' : 'ה-0 נהיה 9';
        marks.push({c:j, lend:true, cur:top[j]-1}); top[j]--;
        for(let z=c+1; z<j; z++){ marks.push({c:z, lend:true, cur:9}); top[z]=9; }
        marks.push({c, borrow:true});
        // (a digit that already lent 1 and must borrow across a 0: the grid shows what the 0s become, the hint stays two lines)
        const why = !zeros ? `${t} קטן מ-${y}, אז פורטים: ${t} נהיה ${t+10}.` : was ? `${t} קטן מ-${y}, אז פורטים מ${COLD[j]}.` : `${t} קטן מ-${y}. פורטים מ${COLD[j]}: ${A[j]} נהיה ${A[j]-1}, ${nz}.`;
        steps.push({c, d:t+10-y, marks, hint:`${hd(c, was)} ${why} ${XP(`${t+10} − ${y} = ?`)}`,
          line:`${COLS[c]}${was?' (אחרי הפריטה)':''}: ${t} קטן מ-${y}, פורטים מ${COLD[j]}${zeros?` (${A[j]} נהיה ${A[j]-1}, ${nz})`:''}: ${XP(`${t+10} − ${y} = ${t+10-y}`)}`});
      } else steps.push({c, d:t-y, marks, hint:`${hd(c, was)} ${XP(`${t} − ${y} = ?`)}`, line:`${COLS[c]}${was?' (אחרי הפריטה)':''}: ${XP(`${t} − ${y} = ${t-y}`)}`});
    }
    return { A, B, ans, n, W:Math.max(A.length, B.length), steps, lead: n<A.length };
  }
  let cin = 0;
  const m = op==='+' ? Math.max(A.length, B.length) : A.length;
  for(let c=0;c<m;c++){
    const x = A[c]||0, s = op==='+' ? x+(B[c]||0)+cin : x*b+cin, carry = Math.floor(s/10);
    const e = op==='+' ? `${x} + ${B[c]||0}${cin?' + 1':''}` : `${x} × ${b}${cin?` + ${cin}`:''}`;
    // the carried number is in the carries' colour in the sum, and named after it (a Hebrew word inside the left-to-right sum would read in
    // the wrong order); a column that carries says what to write and what to carry ("to the next column" the first time: two lines at most),
    const q = `${x} ${op==='+' ? '+' : '×'} ${op==='+' ? B[c]||0 : b}${cin ? ` + <span class="cin">${cin}</span>` : ''} = ?`;
    // (the hint teaches what to do with a sum of 10 or more, and never gives the digit: the child still works out the column)
    steps.push({c, d:s%10, carry, hint:`${hd(c)} ${XP(q)}${cin?` (ה-${cin} שהעברנו)`:''}${carry?` ${op==='+' ? `כותבים את האחדות ומעבירים 1${cin?'':' לעמודה הבאה'}` : 'אחדות כותבים, עשרות מעבירים'}.`:''}`,
      line:`${COLS[c]}: ${XP(`${e} = ${s}`)}${carry?`, כותבים ${s%10} ומעבירים ${carry}`:''}`});
    cin = carry;
  }
  if(cin) steps.push({c:m, d:cin, hint:`את ה-${cin} שהעברנו כותבים בצד שמאל.`, line:`את ה-${cin} שהעברנו כותבים בצד שמאל`});
  return { A, B, ans, n, W:Math.max(A.length, B.length, n), steps };
}
function colSol(a,b,op){
  const k = colSteps(a,b,op), out = k.steps.map(s=>s.line);
  if(k.lead) out.push('בשאר העמודות יוצא 0, ובהתחלה של מספר לא כותבים 0');
  out.push(`${fmt(a)} ${op} ${fmt(b)} = ${fmt(k.ans)}`);
  if(op==='−') out.push(`בדיקה בחיבור: ${XP(`${fmt(k.ans)} + ${fmt(b)} = ${fmt(a)}`)}`);
  return out;
}
/* a column exercise, solved digit by digit in a grid (MATH_INPUT.col) */
const colP = (a, b, op, o) => Object.assign({type:'col', q:'פתרו במאונך:', a, b, op, ans: op==='+' ? a+b : op==='−' ? a-b : a*b, sol:colSol(a,b,op)}, o||{});
/* what the grid shows so far: carries in the slots, crossed-out digits with the new digit above, small 1s before top digits */
function colMark(s, st, carry){
  const ch = [];
  if(carry && st.carry){ s.slot[st.c+1] = st.carry; ch.push(st.c+1); }
  (st.marks||[]).forEach(m => { if(m.lend){ s.x[m.c] = true; s.cur[m.c] = m.cur; } else s.b1[m.c] = true; ch.push(m.c); });
  return ch;
}
const colSlot = (s, c) => s.x[c] ? (s.b1[c] ? '<i class="b1">1</i>' : '') + s.cur[c] : (s.slot[c] || '');
const colTop = (k, s, c) => k.A[c]==null ? '' : (s.b1[c] && !s.x[c] ? '<i class="b1">1</i>' : '') + k.A[c];
function colGridHTML(p, k, s, full){
  let r1 = '<span></span>', r2 = '<span></span>', r3 = `<span class="cop">${p.op}</span>`, r5 = '<span></span>';
  for(let c=k.W-1;c>=0;c--){
    r1 += `<span class="cs" data-c="${c}">${colSlot(s,c)}</span>`;
    r2 += `<span class="cd${s.x[c]?' x':''}" data-c="${c}">${colTop(k,s,c)}</span>`;
    r3 += `<span class="cd${p.op==='×' && c===0 ? ' mul' : ''}">${k.B[c]==null ? '' : k.B[c]}</span>`;
    r5 += c<k.n ? `<span class="cbox${full?' right':''}" data-c="${c}">${full?k.steps[c].d:''}</span>` : '<span></span>';
  }
  return `<div class="colg" dir="ltr" style="--n:${k.W+1}" role="group" aria-label="${p.a} ${p.op} ${p.b}"><i class="band" hidden></i>${r1}${r2}${r3}<span class="crule"></span>${r5}</div>`;
}
function colSolved(p){ const k = colSteps(p.a, p.b, p.op), s = {slot:{}, x:{}, cur:{}, b1:{}}; k.steps.forEach(st=>colMark(s, st, true)); return colGridHTML(p, k, s, true); }
skill('g3.col','חיבור וחיסור במאונך','🧮', l=>{
  let a,b,op = Math.random()<.5?'+':'−';
  if(l===1){ const da=[R(1,4),R(0,8),R(0,8),R(0,8)];
    if(op==='+'){ a=+da.join(''); b=+[R(1,9-da[0]), R(0,9-da[1]), R(0,9-da[2]), R(0,9-da[3])].join(''); }
    else { da[0]=R(5,9); a=+da.join(''); b=+[R(1,da[0]-1), R(0,da[1]), R(0,da[2]), R(0,da[3])].join(''); } }
  else if(l===2){ if(op==='+'){ a=R(1200,5999); b=R(1200,3999); } else { a=R(3000,9999); b=R(1000,a-500); } }
  else { op='−'; a=R(2,9)*1000+R(1,9); b=R(1000,a-1); }
  if(op==='−' && b>a) [a,b]=[b,a];
  return colP(a, b, op, {hint: op==='+' ? 'מתחילים מהאחדות (מימין). כשיוצא 10 או יותר — מעבירים 1 לעמודה הבאה.' : 'מתחילים מהאחדות. כשאי אפשר להחסיר — פורטים 1 מהעמודה שמשמאל (10 אחדות).'});
});
const TABLE_HINT = { 2:'כפל ב-2 = כפולים: המספר ועוד אותו מספר.', 3:'סופרים בקפיצות של 3.', 4:'כפל ב-4 = להכפיל פעמיים.', 5:'כפל ב-5 = חצי מכפל ב-10.', 6:'כפל ב-6 = כפל ב-5 ועוד פעם אחת.', 7:'מפרקים: 7 = 5 + 2.', 8:'כפל ב-8 = להכפיל שלוש פעמים.', 9:'כפל ב-9 = כפל ב-10 פחות פעם אחת.', 10:'מוסיפים אפס.' };
function tableSol(a,b){
  if(a===9) return [`${b} × 10 = ${b*10}`, `${b*10} − ${b} = ${9*b}`];
  if(a===6) return [`${b} × 5 = ${b*5}`, `${b*5} + ${b} = ${6*b}`];
  if(a===7) return [`${b} × 5 = ${b*5}`, `${b} × 2 = ${b*2}`, `${b*5} + ${b*2} = ${7*b}`];
  if(a===8) return [`${b} × 2 = ${2*b}`, `${2*b} × 2 = ${4*b}`, `${4*b} × 2 = ${8*b}`];
  if(a===4) return [`${b} × 2 = ${2*b}`, `${2*b} × 2 = ${4*b}`];
  return [`${a} × ${b} = ${a*b}`];
}
skill('g3.table','לוח הכפל','✖️', l=>{
  const a = l===1 ? R(2,5) : R(6,9), b=R(2,10);
  if(l<3){ const [x,y] = Math.random()<.5?[a,b]:[b,a]; return num('כמה זה?', `${x} × ${y} = ?`, a*b, {hint:TABLE_HINT[a], sol:tableSol(a,b)}); }
  const A=R(3,9), B=R(2,9); return Math.random()<.5 ? num('איזה מספר חסר?', `${A} × ? = ${A*B}`, B, {hint:`איזה מספר כפול ${A} נותן ${A*B}?`, sol:[`${A} × ${B} = ${A*B}`]}) :
    num('כמה זה?', `${A*B} : ${A} = ?`, B, {hint:`חושבים בכפל: ${A} × ? = ${A*B}.`, sol:[`${A} × ${B} = ${A*B}`, `${A*B} : ${A} = ${B}`]});
});
skill('g3.pi','פי כמה?','📊', l=>{
  const a=kid(), b=kid(); if(b.n===a.n) b.n = a.f?'מאיה':'נועם';
  const x=R(2,9), k=R(2,5);
  if(l===1) return num(`ל${a.n} יש ${x} קלפים, ול${b.n} יש פי ${k} יותר. כמה קלפים יש ל${b.n}?`, null, x*k, {vis:barModel([{label:a.n,v:x,show:x},{label:b.n,v:x*k,show:'?'}]), hint:`"פי ${k}" = כופלים ב-${k}.`, sol:[`${x} × ${k} = ${x*k}`]});
  if(l===2) return num(`ל${b.n} יש ${x*k} קלפים. זה פי ${k} ממה שיש ל${a.n}. כמה קלפים יש ל${a.n}?`, null, x, {vis:barModel([{label:b.n,v:x*k,show:x*k},{label:a.n,v:x,show:'?'}]), hint:`מחלקים ב-${k}.`, sol:[`${x*k} : ${k} = ${x}`]});
  return num(`פי כמה ${x*k} גדול מ-${x}?`, null, k, {hint:`כמה פעמים ${x} נכנס ב-${x*k}?`, sol:[`${x*k} : ${x} = ${k}`]});
});
skill('g3.rem','חילוק עם שארית','➗', l=>{
  const d = l===1 ? R(2,5) : R(6,9), q=R(2,9), r=R(1,d-1), n=d*q+r;
  const sol=[`${q} × ${d} = ${q*d}`, `${n} − ${q*d} = ${r}`, `${n} : ${d} = ${q} + (${r} : ${d})`];
  if(l<3) return fieldsP('כמה זה? (מנה ושארית)', `${n} : ${d} = ?`, [{label:'מנה', ans:q},{label:'שארית', ans:r}], {hint:`מה המספר הכי גדול בלוח של ${d} שלא עובר את ${n}?`, sol});
  return fieldsP(`יש ${n} עוגיות. שמים ${d} עוגיות בכל קופסה. כמה קופסות מלאות יהיו, וכמה עוגיות יישארו?`, null, [{label:'קופסות', ans:q},{label:'נשארו', ans:r}], {hint:`${n} : ${d}. מה הכפולה של ${d} הכי קרובה ל-${n} (בלי לעבור)?`, sol});
});
skill('g3.div2510','התחלקות ב-2, 5, 10','🔍', l=>{
  const k = pick([2,5,10]), n = l===1 ? R(10,99) : l===2 ? R(100,999) : R(1000,9999);
  const ans = n%k===0, rule = {2:'מספר מתחלק ב-2 אם ספרת האחדות זוגית.', 5:'מספר מתחלק ב-5 אם ספרת האחדות היא 0 או 5.', 10:'מספר מתחלק ב-10 אם ספרת האחדות היא 0.'}[k];
  return ynP(`האם ${fmt(n)} מתחלק ב-${k} בלי שארית?`, ans, {hint:rule, sol:[`ספרת האחדות היא ${n%10}, אז ${ans?'כן':'לא'}`]});
});
skill('g3.ops','סדר פעולות','🧠', l=>{
  const a=R(2,9), b=R(2,9), c=R(2,9), d=R(2,6);
  if(l===1) return num('כמה זה?', `${a} + ${b} × ${c} = ?`, a+b*c, {hint:'כפל וחילוק לפני חיבור וחיסור!', sol:[`${b} × ${c} = ${b*c}`, `${a} + ${b*c} = ${a+b*c}`]});
  if(l===2) return Math.random()<.5 ? num('כמה זה?', `(${a} + ${b}) × ${c} = ?`, (a+b)*c, {hint:'קודם מה שבסוגריים!', sol:[`${a} + ${b} = ${a+b}`, `${a+b} × ${c} = ${(a+b)*c}`]}) :
    (m => num('כמה זה?', `${m} − ${b} × ${d} = ?`, m-b*d, {hint:'כפל לפני חיסור!', sol:[`${b} × ${d} = ${b*d}`, `${m} − ${b*d} = ${m-b*d}`]}))(b*d+R(1,40));
  return num('כמה זה?', `${a} × ${b} − ${c} × ${d} = ?`, a*b-c*d >= 0 ? a*b-c*d : c*d-a*b, {expr: a*b>=c*d ? `${a} × ${b} − ${c} × ${d} = ?` : `${c} × ${d} − ${a} × ${b} = ?`, hint:'קודם שני תרגילי הכפל, ובסוף החיסור.', sol: a*b>=c*d ? [`${a} × ${b} = ${a*b}`, `${c} × ${d} = ${c*d}`, `${a*b} − ${c*d} = ${a*b-c*d}`] : [`${c} × ${d} = ${c*d}`, `${a} × ${b} = ${a*b}`, `${c*d} − ${a*b} = ${c*d-a*b}`]});
});
skill('g3.round','עיגול ואומדן','🎯', l=>{
  if(l===1){ const n=R(11,989); const r=Math.round(n/10)*10; return num(`עגלו את ${n} לעשרות השלמות הקרובות`, null, r, {hint:'מסתכלים על ספרת האחדות: 5 ומעלה — מעגלים למעלה; 4 ומטה — למטה.', sol:[`ספרת האחדות ${n%10}, ולכן ${n} ≈ ${r}`]}); }
  if(l===2){ const n=R(110,9890); const r=Math.round(n/100)*100; return num(`עגלו את ${fmt(n)} למאות השלמות הקרובות`, null, r, {hint:'מסתכלים על ספרת העשרות: 5 ומעלה — למעלה.', sol:[`ספרת העשרות ${Math.floor(n/10)%10}, ולכן ${fmt(n)} ≈ ${fmt(r)}`]}); }
  const a=R(1,8)*100+R(-4,4), b=R(1,8)*100+R(-4,4), e=Math.round(a/100)*100+Math.round(b/100)*100;
  return mcP('איזה אומדן הכי קרוב?', [`${e}`, `${e+100}`, `${e-100}`], {expr:`${a} + ${b} ≈ ?`, hint:'מעגלים כל מספר למאות ואז מחברים.', sol:[`${a} ≈ ${Math.round(a/100)*100}`, `${b} ≈ ${Math.round(b/100)*100}`, `${Math.round(a/100)*100} + ${Math.round(b/100)*100} = ${e}`]});
});
skill('g3.angle','זוויות','📐', l=>{
  if(l<3){ const types = l===1 ? [['חדה',R(25,70)],['ישרה',90],['קהה',R(110,160)]] : [['חדה',R(20,75)],['ישרה',90],['קהה',R(105,165)],['שטוחה',180]];
    const [name,deg] = pick(types); return mcP('איזו זווית זו?', [name, ...shuffle(types.map(t=>t[0]).filter(x=>x!==name)).slice(0,2)], {vis:angleSVG(deg), hint:'ישרה = כמו פינה של דף. חדה — קטנה ממנה. קהה — גדולה ממנה. שטוחה — קו ישר.', sol:[`זו זווית ${name}`]}); }
  const [name,k] = pick([['ישר-זווית','right'],['חד-זווית','acute'],['קהה-זווית','obtuse']]);
  return mcP('איזה משולש זה?', [name, ...['ישר-זווית','חד-זווית','קהה-זווית'].filter(x=>x!==name)], {vis:triSVG(k), hint:'בודקים את הזווית הגדולה: ישרה? קהה? אם כל הזוויות חדות — חד-זווית.', sol:[`משולש ${name}`]});
});
skill('g3.area','שטח מלבן','⬛', l=>{
  const w=R(2,7), hh=R(2,6);
  if(l===1) return num('מה השטח? (כל משבצת היא סמ״ר אחד)', null, w*hh, {vis:rectSVG(w,hh,{grid:true}), unit:'סמ״ר', hint:`יש ${hh} שורות, ובכל שורה ${w} משבצות.`, sol:[`${w} × ${hh} = ${w*hh}`]});
  const W=R(3,12), H=R(2,9);
  if(l===2) return num('מה השטח של המלבן?', null, W*H, {vis:rectSVG(W,H,{lab:[`${W} ס״מ`,`${H} ס״מ`]}), unit:'סמ״ר', hint:'שטח מלבן = אורך × רוחב.', sol:[`${W} × ${H} = ${W*H}`]});
  return num(`שטח מלבן הוא ${W*H} סמ״ר, ואורך צלע אחת ${W} ס״מ. מה אורך הצלע השנייה?`, null, H, {unit:'ס״מ', hint:`? × ${W} = ${W*H}`, sol:[`${W*H} : ${W} = ${H}`]});
});
skill('g3.time','שעות ודקות','⏰', l=>{
  const t=(H,M)=>`${H}:${String(M).padStart(2,'0')}`;
  if(l===1){ const hh=R(1,12), mm=R(1,11)*5; const w=shuffle([t(hh,(mm+15)%60), t(hh===12?1:hh+1,mm), t(hh,(mm+5)%60)]).filter(x=>x!==t(hh,mm)).slice(0,2);
    return mcP('מה השעה?', [t(hh,mm), ...w], {vis:clockSVG(hh,mm), hint:'כל מספר בשעון שווה 5 דקות למחוג הארוך.', sol:[`המחוג הארוך על ${mm/5}: ${mm/5} × 5 = ${mm} דקות`]}); }
  if(l===2){ const hh=R(7,18), mm=R(1,11)*5; return num(`השעה ${t(hh,mm)}. כמה דקות נשארו עד ${hh+1}:00?`, null, 60-mm, {unit:'דקות', hint:'בשעה יש 60 דקות.', sol:[`60 − ${mm} = ${60-mm}`]}); }
  const hh=R(7,18), mm=R(2,11)*5, add=pick([15,20,30,40,45]); const tot=hh*60+mm+add, ans=t(Math.floor(tot/60),tot%60);
  return mcP(`השעה ${t(hh,mm)}. מה תהיה השעה בעוד ${add} דקות?`, [ans, t(Math.floor(tot/60)+1,tot%60), t(Math.floor(tot/60),(tot%60+10)%60), t(hh,(mm+add)%60)], {hint:'משלימים קודם לשעה עגולה, ואז ממשיכים.', sol:[`${t(hh,mm)} + ${add} דקות = ${ans}`]});
});

/* ---------------- כיתה ד׳ ---------------- */
skill('g4.big','מספרים עד מיליון','🔢', l=>{
  const n=R(100000,999999);
  if(l===1){ const pl = pick([['האלפים',1000],['הרבבות',10000],['המאות',100],['מאות האלפים',100000]]); return num(`מהי ספרת ${pl[0]} במספר ${fmt(n)}?`, null, Math.floor(n/pl[1])%10, {hint:'מימין לשמאל: אחדות, עשרות, מאות, אלפים, רבבות, מאות אלפים.', sol:[`${fmt(n)}: ספרת ${pl[0]} היא ${Math.floor(n/pl[1])%10}`]}); }
  if(l===2){ const s=pick([100,1000,10000]), a=Math.floor(n/s)*s; return num('איזה מספר חסר?', `${fmt(a)}, ${fmt(a+s)}, ${fmt(a+2*s)}, ?`, a+3*s, {hint:`בכל צעד מוסיפים ${fmt(s)}.`, sol:[`${fmt(a+2*s)} + ${fmt(s)} = ${fmt(a+3*s)}`]}); }
  const k=pick([1000,10000,100]); return num(`איזה מספר גדול ב-${fmt(k)} מ-${fmt(n)}?`, null, n+k, {hint:`מוסיפים ${fmt(k)}: משנים רק את הספרה במקום המתאים (ושמים לב למעבר).`, sol:[`${fmt(n)} + ${fmt(k)} = ${fmt(n+k)}`]});
});
skill('g4.vmul','כפל במאונך','✖️', l=>{
  const a = l===1 ? R(12,99) : l===2 ? R(102,999) : R(12,99), b = l===3 ? R(12,59) : R(3,9), hint = 'כופלים כל ספרה, מתחילים מהאחדות. מה שעובר 10 — מעבירים לעמודה הבאה.';
  if(l<3) return colP(a, b, '×', {hint});   // by one digit: solved column by column in the grid
  const parts = [`${a} × ${b%10} = ${a*(b%10)}`, `${a} × ${b-b%10} = ${fmt(a*(b-b%10))}`, `${a*(b%10)} + ${fmt(a*(b-b%10))} = ${fmt(a*b)}`];
  return num('פתרו במאונך:', null, a*b, {vis:colVis(a,b,'×'), hint, sol:parts});
});
skill('g4.ldiv','חילוק ארוך','➗', l=>{
  const d=R(2,9); let q;
  if(l===1) q=R(12,99); else if(l===2) q=R(1,9)*100+R(0,0)*10+R(1,9); else q=R(21,199);
  const r = l===3 ? R(1,d-1) : 0, n=d*q+r;
  const parts=[]; let rest=q, pv=1; const digits=[]; while(rest>0){ digits.push((rest%10)*pv); rest=Math.floor(rest/10); pv*=10; }
  digits.reverse().filter(x=>x).forEach(x=>parts.push(`${fmt(x*d)} : ${d} = ${x}`));
  parts.push(`${digits.filter(x=>x).join(' + ')} = ${q}`); if(r) parts.push(`שארית: ${n} − ${fmt(q*d)} = ${r}`);
  const hint='מחלקים משמאל לימין: כמה פעמים המחלק נכנס בספרה (או בשתי הספרות) הראשונות? כותבים, כופלים, מחסירים, מורידים את הספרה הבאה.';
  if(l<3) return num('כמה זה?', `${fmt(n)} : ${d} = ?`, q, {hint, sol:parts});
  return fieldsP('כמה זה? (מנה ושארית)', `${fmt(n)} : ${d} = ?`, [{label:'מנה',ans:q},{label:'שארית',ans:r}], {hint, sol:parts});
});
skill('g4.ops','סדר פעולות עם סוגריים','🧠', l=>{
  if(l===1){ const b=R(2,7), c=R(1,6), k=R(2,6), d=R(2,5), a=(b+c)*k; return num('כמה זה?', `${a} : (${b} + ${c}) × ${d} = ?`, k*d, {hint:'סוגריים קודם. אחר כך כפל וחילוק משמאל לימין.', sol:[`${b} + ${c} = ${b+c}`, `${a} : ${b+c} = ${k}`, `${k} × ${d} = ${k*d}`]}); }
  if(l===2){ const b=R(2,6), c=R(2,9), dd=R(1,8), a=b*(c+dd)+R(1,40); return num('כמה זה?', `${a} − ${b} × (${c} + ${dd}) = ?`, a-b*(c+dd), {hint:'סוגריים, אחר כך כפל, ובסוף חיסור.', sol:[`${c} + ${dd} = ${c+dd}`, `${b} × ${c+dd} = ${b*(c+dd)}`, `${a} − ${b*(c+dd)} = ${a-b*(c+dd)}`]}); }
  const a=R(2,9), b=R(2,9), c=R(2,5), k=R(2,9), m=c*k; return num('כמה זה?', `${a} × ${b} + ${m} : ${c} = ?`, a*b+k, {hint:'כפל וחילוק לפני חיבור.', sol:[`${a} × ${b} = ${a*b}`, `${m} : ${c} = ${k}`, `${a*b} + ${k} = ${a*b+k}`]});
});
const isPrime = n => { if(n<2) return false; for(let i=2;i*i<=n;i++) if(n%i===0) return false; return true; };
skill('g4.prime','ראשוני או פריק','🔑', l=>{
  const top=[30,60,100][l-1]; let n; do{ n=R(2,top); } while(Math.random()<.5 ? !isPrime(n) : isPrime(n));
  const p=isPrime(n); let f=2; if(!p) while(n%f) f++;
  return mcP(`המספר ${n} הוא...`, p?['ראשוני','פריק']:['פריק','ראשוני'], {hint:'מספר ראשוני מתחלק רק ב-1 ובעצמו. מנסים לחלק ב-2, 3, 5, 7...', sol: p ? [`${n} מתחלק רק ב-1 ובעצמו — ראשוני`] : [`${n} = ${f} × ${n/f} — פריק`]});
});
skill('g4.div39','התחלקות ב-3, 6 ו-9','🔍', l=>{
  const k = l===3 ? pick([3,6,9]) : pick([3,9]); let n=R(100, l===1?999:99999); if(Math.random()<.5) n -= n%k;
  const ds = String(n).split('').reduce((s,d)=>s+ +d,0), ans = n%k===0;
  const rule = k===6 ? 'מתחלק ב-6 אם הוא זוגי וגם סכום הספרות מתחלק ב-3.' : `מתחלק ב-${k} אם סכום הספרות מתחלק ב-${k}.`;
  return ynP(`האם ${fmt(n)} מתחלק ב-${k}?`, ans, {hint:rule, sol:[`סכום הספרות: ${String(n).split('').join(' + ')} = ${ds}`, k===6?`זוגי? ${n%2===0?'כן':'לא'}. ${ds} מתחלק ב-3? ${ds%3===0?'כן':'לא'}.`:`${ds} ${ds%k===0?'מתחלק':'לא מתחלק'} ב-${k}`]});
});
skill('g4.fracPart','שבר כחלק משלם','🍕', l=>{
  const d = l===1 ? pick([2,3,4,6,8]) : R(3,10), n=R(1,d-1);
  if(l===1) return fracP('איזה חלק מהפיצה צבוע?', null, n, d, {vis:pieSVG(n,d), whole:false, hint:`הפיצה חולקה ל-${d} חלקים שווים (המכנה). כמה צבועים? (המונה)`, sol:[`${n} חלקים צבועים מתוך ${d}`]});
  if(l===2) return fracP('איזה חלק מהפס צבוע?', null, n, d, {vis:barSVG(n,d), whole:false, hint:'המכנה = לכמה חלקים חילקו. המונה = כמה צבועים.', sol:[`${n} מתוך ${d}`]});
  const k=R(2,6), m=R(1,k-1), total=k*R(2,8);
  return num(`כמה זה ${FR(m,k)} מ-${total}?`, null, total/k*m, {hint:`קודם מוצאים ${FR(1,k)}: מחלקים ${total} ב-${k}. אחר כך כופלים ב-${m}.`, sol:[`${total} : ${k} = ${total/k}`, `${total/k} × ${m} = ${total/k*m}`]});
});
skill('g4.fracCmp','השוואת שברים','⚖️', l=>{
  let a,b,c,d;
  if(l===1){ d=b=R(3,12); a=R(1,b-1); c=R(1,b-1); }
  else if(l===2){ a=c=R(1,5); b=R(a+1,12); d=R(a+1,12); }
  else { b=R(3,9); d=R(3,9); while(d===b) d=R(3,9); a=R(1,b-1); c=R(1,d-1); }
  const hint = l===1 ? 'אותו מכנה: גדול יותר מי שיש לו יותר חלקים (מונה גדול).' : l===2 ? 'אותו מונה: כשחותכים ליותר חלקים, כל חלק קטן יותר.' : 'מביאים למכנה משותף, או משווים לחצי.';
  const L2=lcm(b,d);
  return cmpP('איזה סימן מתאים?', FR(a,b), FR(c,d), a/b, c/d, {hint, sol: l===3 ? [`${FR(a,b)} = ${FR(a*L2/b,L2)}`, `${FR(c,d)} = ${FR(c*L2/d,L2)}`, `${FR(a,b)} ${cmpSign(a/b,c/d)} ${FR(c,d)}`] : [`${FR(a,b)} ${cmpSign(a/b,c/d)} ${FR(c,d)}`]});
});
skill('g4.fracAdd','חיבור שברים עם אותו מכנה','➕', l=>{
  if(l<3){ const d=R(4,12), add = l===1, a = add ? R(1,d-2) : R(2,d-1), b = add ? R(1,d-a) : R(1,a-1);
    return fracP('כמה זה?', `${FR(a,d)} ${add?'+':'−'} ${FR(b,d)} = ?`, add?a+b:a-b, d, {hint:'כשהמכנה שווה — מחברים (או מחסירים) רק את המונים. המכנה נשאר.', sol:[`${FR(a,d)} ${add?'+':'−'} ${FR(b,d)} = ${FR(add?a+b:a-b,d)}`]}); }
  const k=R(2,5), d=R(3,8), a=R(1,d-1);
  return fracP('כמה זה?', `${k} × ${FR(a,d)} = ?`, k*a, d, {hint:`${k} פעמים ${FR(a,d)}: כופלים רק את המונה.`, sol:[`${k} × ${FR(a,d)} = ${FR(k*a,d)}`].concat(k*a>=d?[`= ${fracShow(k*a,d)}`]:[])});
});
skill('g4.rect','היקף ושטח','⬛', l=>{
  const w=R(3,14), hh=R(2,10);
  if(l===1) return num('מה השטח של המלבן?', null, w*hh, {vis:rectSVG(w,hh,{lab:[`${w} ס״מ`,`${hh} ס״מ`]}), unit:'סמ״ר', hint:'שטח = אורך × רוחב.', sol:[`${w} × ${hh} = ${w*hh}`]});
  if(l===2) return num('מה ההיקף של המלבן?', null, 2*(w+hh), {vis:rectSVG(w,hh,{lab:[`${w} ס״מ`,`${hh} ס״מ`]}), unit:'ס״מ', hint:'היקף = סכום כל הצלעות: (אורך + רוחב) × 2.', sol:[`(${w} + ${hh}) × 2 = ${2*(w+hh)}`]});
  const P=2*(w+hh); return num(`היקף מלבן ${P} ס״מ, ואורך צלע אחת ${w} ס״מ. מה השטח?`, null, w*hh, {unit:'סמ״ר', hint:'חצי היקף = אורך + רוחב. מוצאים את הצלע השנייה, ואז כופלים.', sol:[`${P} : 2 = ${P/2}`, `${P/2} − ${w} = ${hh}`, `${w} × ${hh} = ${w*hh}`]});
});
skill('g4.box','נפח תיבה','📦', l=>{
  const a=R(2,l===1?6:12), b=R(2,l===1?6:10), c=R(2,l===1?6:10);
  if(l<3) return num('מה הנפח של התיבה?', null, a*b*c, {vis:boxSVG(a,b,c), unit:'סמ״ק', hint:'נפח תיבה = אורך × רוחב × גובה.', sol:[`${a} × ${b} = ${a*b}`, `${a*b} × ${c} = ${a*b*c}`]});
  return num(`נפח תיבה ${a*b*c} סמ״ק. האורך ${a} ס״מ והרוחב ${b} ס״מ. מה הגובה?`, null, c, {unit:'ס״מ', hint:'נפח : (אורך × רוחב) = גובה.', sol:[`${a} × ${b} = ${a*b}`, `${a*b*c} : ${a*b} = ${c}`]});
});

/* ---------------- כיתה ה׳ ---------------- */
skill('g5.fracNL','שבר על ישר המספרים','📏', l=>{
  if(l<3){ const d = l===1 ? R(2,4) : R(5,8), n=R(1,d-1);
    return nlP(`איפה נמצא ${FR(n,d)}? ${G('גע','געי')} בישר`, {min:0,max:1,step:1/d,labels:[0,1],snap:1/d,tol:1/(3*d)}, n/d, {hint:`הקטע מ-0 עד 1 מחולק ל-${d} חלקים שווים. סופרים ${n} חלקים מ-0.`, sol:[`${FR(n,d)} זה ${n===1?'חלק אחד':n+' חלקים'} של ${FR(1,d)}, החל מ-0`], ansShow:FR(n,d)}); }
  const d=pick([2,3,4]), n=R(d+1,3*d-1); if(n%d===0) return SK['g5.fracNL'].gen(3);
  return nlP(`איפה נמצא ${FR(n,d)}? ${G('גע','געי')} בישר`, {min:0,max:3,step:1/d,labels:[0,1,2,3],snap:1/d,tol:1/(3*d)}, n/d, {hint:`${FR(n,d)} = ${fracShow(n,d)}. מוצאים קודם את השלמים.`, sol:[`${FR(n,d)} = ${fracShow(n,d)}`], ansShow:fracShow(n,d)});
});
skill('g5.mixed','מספר מעורב','🍕', l=>{
  const d = l===1 ? R(2,4) : R(2,9), w = l===1 ? R(1,2) : R(1,6), r=R(1,d-1), n=w*d+r;
  if(l<3) return fracP(`${G('כתוב','כתבי')} כמספר מעורב:`, `${FR(n,d)} = ?`, n, d, {mode:'mixed', noSimplify:true, vis: l===1 ? `<div class="pies">${Array.from({length:w},()=>pieSVG(d,d)).join('')}${pieSVG(r,d)}</div>` : null, hint:`כמה פעמים ${d} נכנס ב-${n}? זה מספר השלמים. מה שנשאר — המונה.`, sol:[`${n} : ${d} = ${w} ושארית ${r}`, `${FR(n,d)} = ${MX(w,r,d)}`]});
  return fracP(`${G('כתוב','כתבי')} כשבר גדול מ-1 (בלי שלמים):`, `${MX(w,r,d)} = ?`, n, d, {mode:'improper', whole:false, hint:`כל שלם = ${FR(d,d)}. ${w} שלמים = ${FR(w*d,d)}. מוסיפים עוד ${r}.`, sol:[`${w} × ${d} = ${w*d}`, `${w*d} + ${r} = ${n}`, `${MX(w,r,d)} = ${FR(n,d)}`]});
});
skill('g5.equiv','הרחבה וצמצום','🔁', l=>{
  let a=R(1,5), b=R(a+1,9); const g=gcd(a,b); a/=g; b/=g; const k=R(2,5);
  if(l===1) return num('איזה מספר חסר?', `${FR(a,b)} = ${FR('?',b*k)}`, a*k, {hint:`המכנה הוכפל ב-${k}. מה צריך לעשות למונה?`, sol:[`${b} × ${k} = ${b*k}`, `${a} × ${k} = ${a*k}`]});
  if(l===2) return num('איזה מספר חסר?', `${FR(a*k,b*k)} = ${FR('?',b)}`, a, {hint:`המכנה חולק ב-${k}. מחלקים גם את המונה.`, sol:[`${b*k} : ${k} = ${b}`, `${a*k} : ${k} = ${a}`]});
  return fracP(`${G('צמצם','צמצמי')} עד הסוף:`, `${FR(a*k,b*k)} = ?`, a, b, {whole:false, mode:'simplest', hint:'מחפשים מספר שמחלק גם את המונה וגם את המכנה. ממשיכים עד שאי אפשר.', sol:[`${a*k} : ${k} = ${a}`, `${b*k} : ${k} = ${b}`, `${FR(a*k,b*k)} = ${FR(a,b)}`]});
});
skill('g5.fracCmp','השוואת שברים','⚖️', l=>{
  if(l===1){ const same = Math.random()<.5, b=R(3,9), d = same ? b : R(3,9), a=R(1,b-1), c = same ? R(1,b-1) : a;
    return cmpP('איזה סימן מתאים?', FR(a,b), FR(c,d), a/b, c/d, {hint: same ? 'אותו מכנה: גדול יותר מי שיש לו יותר חלקים.' : 'אותו מונה: כשמחלקים ליותר חלקים, כל חלק קטן יותר.', sol:[`${FR(a,b)} ${cmpSign(a/b,c/d)} ${FR(c,d)}`]}); }
  let b,d;
  if(l===2){ b=R(2,6); d=b*R(2,3); } else { b=R(3,9); d=R(3,9); while(d===b) d=R(3,9); }
  let a=R(1,b-1), c=R(1,d-1);
  if(l===3 && Math.random()<.5){ a=b-1; c=d-1; }
  const L2=lcm(b,d);
  return cmpP('איזה סימן מתאים?', FR(a,b), FR(c,d), a/b, c/d, {hint:'מביאים את שני השברים לאותו מכנה, ואז משווים מונים.', sol:[`${FR(a,b)} = ${FR(a*L2/b,L2)}`, `${FR(c,d)} = ${FR(c*L2/d,L2)}`, `${FR(a,b)} ${cmpSign(a/b,c/d)} ${FR(c,d)}`]});
});
skill('g5.fracAS','חיבור וחיסור שברים','➕', l=>{
  if(l===1 && Math.random()<.6){ const d=R(3,9), a=R(1,d-2), b=R(1,d-1-a); return fracP('כמה זה?', `${FR(a,d)} + ${FR(b,d)} = ?`, a+b, d, {vis:barSVG(a+b,d), hint:'אותו מכנה: מחברים רק את המונים.', sol:[`${FR(a,d)} + ${FR(b,d)} = ${FR(a+b,d)}`]}); }
  if(l<3){ let b,d; if(l===1){ b=R(2,4); d=b*2; } else { b=R(2,6); d=R(2,7); while(d===b||d%b===0||b%d===0) d=R(2,7); }
    let a=R(1,b-1), c=R(1,d-1); const L2=lcm(b,d); let A=a*L2/b, C=c*L2/d;
    const isAdd = Math.random()<.6 || A===C;
    if(!isAdd && A<C){ [a,b,c,d]=[c,d,a,b]; [A,C]=[C,A]; }
    const top = isAdd?A+C:A-C;
    return fracP('כמה זה?', `${FR(a,b)} ${isAdd?'+':'−'} ${FR(c,d)} = ?`, top, L2, {hint:`מכנה משותף: ${L2}. מרחיבים כל שבר ואז ${isAdd?'מחברים':'מחסירים'} מונים.`, sol:[`${FR(a,b)} = ${FR(A,L2)}`, `${FR(c,d)} = ${FR(C,L2)}`, `${FR(A,L2)} ${isAdd?'+':'−'} ${FR(C,L2)} = ${FR(top,L2)}`].concat(gcd(top,L2)>1||top>=L2?[`= ${fracShow(top,L2)}`]:[])}); }
  const d=pick([2,4,3,6,8]), w1=R(3,6), w2=R(1,w1-1), n1=R(1,d-1), n2=R(n1+1>d-1?1:n1+1, d-1);
  const A=w1*d+n1, B=w2*d+n2; if(A<=B) return SK['g5.fracAS'].gen(3);
  return fracP('כמה זה?', `${MX(w1,n1,d)} − ${MX(w2,n2,d)} = ?`, A-B, d, {hint:`אם אי אפשר להחסיר את השברים — פורטים שלם אחד: 1 = ${FR(d,d)}.`, sol:[`${MX(w1,n1,d)} = ${MX(w1-1,n1+d,d)}`, `${MX(w1-1,n1+d,d)} − ${MX(w2,n2,d)} = ${fracShow(A-B,d)}`]});
});
skill('g5.decPV','ערך המקום העשרוני','🔢', l=>{
  const w=R(0,9), t=R(1,9), hd=R(1,9), x = +(w+t/10+hd/100).toFixed(2);
  if(l===1){ const pl=pick([['העשיריות',t],['המאיות',hd]]); return num(`מהי ספרת ${pl[0]} במספר ${x}?`, null, pl[1], {hint:'אחרי הנקודה: קודם עשיריות, ואחריהן מאיות.', sol:[`${x} = ${w} שלמים, ${t} עשיריות, ${hd} מאיות`]}); }
  if(l===2) return num(`כמה מאיות יש ב-${(t/10+hd/100).toFixed(2)}?`, null, t*10+hd, {hint:'עשירית אחת = 10 מאיות.', sol:[`${t} עשיריות = ${t*10} מאיות`, `${t*10} + ${hd} = ${t*10+hd}`]});
  const z=R(1,9); return num('איזה מספר חסר?', `${w}.0${z} = ${w} + ${FR(z,'?')}`, 100, {hint:'הספרה השנייה אחרי הנקודה היא מאיות.', sol:[`${w}.0${z} = ${w} + ${FR(z,100)}`]});
});
skill('g5.decCmp','השוואת עשרוניים','⚖️', l=>{
  let a,b;
  if(l===1){ a=R(1,98)/10; b=R(1,98)/10; }
  else if(l===2){ const w=R(0,5); a=+(w+R(1,9)/10).toFixed(1); b=+(w+R(10,99)/100).toFixed(2); if(Math.random()<.5) [a,b]=[b,a]; }
  else { const c = pick(['zero','tenth']); if(c==='zero'){ a=R(1,9)+R(1,9)/10; return cmpP('איזה סימן מתאים?', `${a.toFixed(1)}0`, a.toFixed(1), 1, 1, {hint:'אפס בסוף המספר העשרוני לא משנה את הערך.', sol:[`${a.toFixed(1)}0 = ${a.toFixed(1)}`]}); } a=0.1; b=+('0.0'+R(1,9)); if(Math.random()<.5) [a,b]=[b,a]; }
  return cmpN('איזה סימן מתאים?', a, b, {hint:'משווים קודם שלמים, אחר כך עשיריות, אחר כך מאיות. אפשר להוסיף אפס: 0.4 = 0.40.', sol:[`${fmt(a)} ${cmpSign(a,b)} ${fmt(b)}`]});
});
skill('g5.decAS','חיבור וחיסור עשרוניים','➕', l=>{
  if(l===1){ const a=R(11,89)/10, b=R(11,89)/10; return num('כמה זה?', `${a} + ${b} = ?`, rnd6(a+b), {hint:'מיישרים לפי הנקודה ומחברים כמו מספרים רגילים.', sol:[`${a} + ${b} = ${fmt(a+b)}`]}); }
  if(l===2){ const a=R(30,99)/10, b=R(101,299)/100; const add=Math.random()<.5; return num('כמה זה?', `${a} ${add?'+':'−'} ${b} = ?`, rnd6(add?a+b:a-b), {hint:`מוסיפים אפס כדי שיהיו אותן ספרות אחרי הנקודה: ${a} = ${a.toFixed(2)}.`, sol:[`${a.toFixed(2)} ${add?'+':'−'} ${b.toFixed(2)} = ${(add?a+b:a-b).toFixed(2)}`]}); }
  const p=R(1001,1999)/100; return num(`קנית משהו ב-${p.toFixed(2)} ₪ ושילמת 20 ₪. כמה עודף ${G('תקבל','תקבלי')}?`, null, rnd6(20-p), {unit:'₪', hint:'20 = 20.00. מחסירים לפי הנקודה.', sol:[`20.00 − ${p.toFixed(2)} = ${(20-p).toFixed(2)}`]});
});
skill('g5.f2d','שבר ↔ עשרוני','🔁', l=>{
  if(l===1){ const [n,d]=pick([[1,2],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[R(1,9),10]]); return num(`${G('כתוב','כתבי')} כמספר עשרוני:`, `${FR(n,d)} = ?`, rnd6(n/d), {hint:`מרחיבים למכנה 10 או 100.`, sol:[`${FR(n,d)} = ${FR(n*(100/d),100)} = ${fmt(n/d)}`]}); }
  if(l===2){ const d=pick([20,25,50]), n=R(1,d-1); return num(`${G('כתוב','כתבי')} כמספר עשרוני:`, `${FR(n,d)} = ?`, rnd6(n/d), {hint:`מרחיבים למכנה 100: כופלים ב-${100/d}.`, sol:[`${FR(n,d)} = ${FR(n*100/d,100)} = ${fmt(n/d)}`]}); }
  const x = pick([0.5,0.25,0.75,0.2,0.4,0.6,0.8,0.1*R(1,9)]); const t=Math.round(x*100);
  return fracP(`${G('כתוב','כתבי')} כשבר:`, `${fmt(x)} = ?`, t, 100, {whole:false, hint:`${fmt(x)} = ${t} מאיות. אפשר לצמצם.`, sol:[`${fmt(x)} = ${FR(t,100)} = ${fracShow(t,100)}`]});
});
skill('g5.div2d','חילוק במחלק דו-ספרתי','➗', l=>{
  const d = l===1 ? R(2,9)*10 : R(12,45), q = l===1 ? R(2,9) : R(11,45), r = l===3 ? R(1,d-1) : 0, n=d*q+r;
  const sol=[`אומדן: ${n} : ${d} ≈ ${Math.round(n/d)}`, `${q} × ${d} = ${fmt(q*d)}`].concat(r?[`${n} − ${q*d} = ${r}`]:[]);
  if(l<3) return num('כמה זה?', `${fmt(n)} : ${d} = ?`, q, {hint:'מעגלים את המחלק לעשרות כדי לנחש, ובודקים בכפל.', sol});
  return fieldsP('כמה זה? (מנה ושארית)', `${fmt(n)} : ${d} = ?`, [{label:'מנה',ans:q},{label:'שארית',ans:r}], {hint:'מנחשים, כופלים, ובודקים שהשארית קטנה מהמחלק.', sol});
});
skill('g5.mean','ממוצע','📊', l=>{
  const k = l===1 ? 3 : R(4,5); const m=R(4,20); let xs;
  do { xs=Array.from({length:k-1},()=>m+R(-4,4)); xs.push(m*k - xs.reduce((a,b)=>a+b,0)); } while(xs[k-1]<1 || Math.abs(xs[k-1]-m)>8);
  xs = shuffle(xs);
  const sum=xs.reduce((a,b)=>a+b,0), mean=sum/k;
  if(l<3) return num(`מה הממוצע של המספרים: ${xs.join(', ')}?`, null, mean, {hint:'ממוצע = סכום כל המספרים : כמה מספרים יש.', sol:[`${xs.join(' + ')} = ${sum}`, `${sum} : ${k} = ${mean}`]});
  const M=R(70,95), n=3; return num(`הממוצע של ${n} מבחנים הוא ${M}. מה סכום הציונים?`, null, M*n, {hint:'סכום = ממוצע × כמות.', sol:[`${M} × ${n} = ${M*n}`]});
});
const QUAD = [['כל ריבוע הוא מלבן',true],['כל מלבן הוא ריבוע',false],['כל ריבוע הוא מעוין',true],['כל מעוין הוא ריבוע',false],['כל מלבן הוא מקבילית',true],['כל מקבילית היא מלבן',false],
  ['כל מעוין הוא מקבילית',true],['לכל מקבילית יש שני זוגות של צלעות מקבילות',true],['לטרפז יש בדיוק זוג אחד של צלעות מקבילות',true],['כל טרפז הוא מקבילית',false],
  ['במלבן כל הזוויות ישרות',true],['במעוין כל הצלעות שוות',true],['במעוין כל הזוויות תמיד ישרות',false],['האלכסונים של מעוין מאונכים זה לזה',true],['האלכסונים של כל מלבן מאונכים זה לזה',false]];
skill('g5.quad','מרובעים','🔷', l=>{
  const [s,a] = pick(l===1 ? QUAD.slice(0,6) : QUAD);
  return ynP(`נכון או לא נכון? ${s}.`, a, {labels:['נכון','לא נכון'], hint:'חושבים על ההגדרות: מקבילית — 2 זוגות צלעות מקבילות. מלבן — מקבילית עם זוויות ישרות. מעוין — מקבילית עם צלעות שוות. ריבוע — גם מלבן וגם מעוין.', sol:[`${s} — ${a?'נכון':'לא נכון'}`]});
});
skill('g5.area','שטח משולש ומקבילית','📐', l=>{
  if(l===1){ const b=R(4,14), hh=R(3,10); return num('מה השטח של המקבילית?', null, b*hh, {vis:shapeArea('para',b,hh), unit:'סמ״ר', hint:'שטח מקבילית = צלע × הגובה אליה.', sol:[`${b} × ${hh} = ${b*hh}`]}); }
  if(l===2){ const b=R(2,9)*2, hh=R(3,12); return num('מה השטח של המשולש?', null, b*hh/2, {vis:shapeArea('tri',b,hh), unit:'סמ״ר', hint:'שטח משולש = (צלע × גובה) : 2.', sol:[`${b} × ${hh} = ${b*hh}`, `${b*hh} : 2 = ${b*hh/2}`]}); }
  const [q,a,hn] = pick([[`1 מ״ר = כמה סמ״ר?`,10000,'מטר = 100 ס״מ, אז מ״ר = 100 × 100 סמ״ר.'],[`1 דונם = כמה מ״ר?`,1000,'דונם הוא 1,000 מ״ר.'],[`1 דצמ״ר = כמה סמ״ר?`,100,'דצ״מ = 10 ס״מ, אז דצמ״ר = 10 × 10 סמ״ר.']]);
  return num(q, null, a, {hint:hn, sol:[q.replace('כמה ',fmt(a)+' ').replace('?','')]});
});
skill('g5.pct','היכרות עם אחוזים','💯', l=>{
  if(l<3){ const [p,f] = l===1 ? pick([[50,2],[25,4],[10,10]]) : pick([[20,5],[75,4/3]]); const n = l===1 ? f*R(2,20) : (p===20?5*R(2,20):4*R(2,20));
    const ans = p===75 ? n/4*3 : n/f; return num(`כמה זה ${p}% מ-${n}?`, null, ans, {hint:'50% = חצי, 25% = רבע, 10% = עשירית, 20% = חמישית, 75% = שלושה רבעים.', sol: p===75 ? [`${n} : 4 = ${n/4}`, `${n/4} × 3 = ${ans}`] : [`${n} : ${f} = ${ans}`]}); }
  const [p,n,d] = pick([[25,1,4],[50,1,2],[20,1,5],[75,3,4],[10,1,10]]);
  return mcP(`${p}% זה איזה שבר?`, [FR(n,d), FR(1,p===10?100:p), FR(d,n+d)], {hint:`${p}% = ${p} מתוך 100.`, sol:[`${p}% = ${FR(p,100)} = ${FR(n,d)}`]});
});

/* ---------------- כיתה ו׳ ---------------- */
skill('g6.quot','שבר כמנה','🍕', l=>{
  if(l===1){ const b=R(2,9), a=R(1,b-1); return fracP(`${G('כתוב','כתבי')} כשבר:`, `${a} : ${b} = ?`, a, b, {hint:'חילוק אפשר לכתוב כשבר: המחולק במונה, המחלק במכנה.', sol:[`${a} : ${b} = ${FR(a,b)}`]}); }
  const k=R(2,6), p=k*R(1,2)+R(1,k-1);
  return fracP(`${p} פיצות מחולקות שווה בשווה ל-${k} ילדים. כמה פיצה מקבל כל ילד?`, null, p, k, {hint:`${p} : ${k} = ${FR(p,k)}. אפשר לכתוב כמספר מעורב.`, sol:[`${p} : ${k} = ${FR(p,k)} = ${fracShow(p,k)}`]});
});
skill('g6.fmul','כפל שברים','✖️', l=>{
  if(l===1){ const a=R(1,4), b=R(a+1,6), c=R(1,4), d=R(c+1,7); return fracP('כמה זה?', `${FR(a,b)} × ${FR(c,d)} = ?`, a*c, b*d, {hint:'כופלים מונה במונה ומכנה במכנה.', sol:[`${FR(a+' × '+c, b+' × '+d)} = ${FR(a*c,b*d)}`].concat(gcd(a*c,b*d)>1?[`= ${fracShow(a*c,b*d)}`]:[])}); }
  if(l===2){ const d=R(3,9), n=R(1,d-1), k=d*R(1,3)+pick([0,R(1,d-1)]); return fracP('כמה זה?', `${k} × ${FR(n,d)} = ?`, k*n, d, {hint:'מספר שלם × שבר: כופלים את המונה.', sol:[`${k} × ${FR(n,d)} = ${FR(k*n,d)} = ${fracShow(k*n,d)}`]}); }
  const [w1,n1,d1,w2,n2,d2] = pick([[1,1,2,2,2,3],[1,1,3,1,1,2],[2,1,2,1,1,5],[1,3,4,2,2,3],[1,1,4,1,1,3]]);
  const A=w1*d1+n1, B=w2*d2+n2;
  return fracP('כמה זה?', `${MX(w1,n1,d1)} × ${MX(w2,n2,d2)} = ?`, A*B, d1*d2, {hint:'הופכים כל מספר מעורב לשבר גדול מ-1, ואז כופלים.', sol:[`${MX(w1,n1,d1)} = ${FR(A,d1)}`, `${MX(w2,n2,d2)} = ${FR(B,d2)}`, `${FR(A,d1)} × ${FR(B,d2)} = ${FR(A*B,d1*d2)} = ${fracShow(A*B,d1*d2)}`]});
});
skill('g6.fdiv','חילוק שברים','➗', l=>{
  if(l===1){ const b=pick([2,3,4]), k=pick([2,3]), c=b*k, a=R(1,b-1); return fracP('כמה זה?', `${FR(a,b)} : ${FR(1,c)} = ?`, a*k, 1, {hint:`כמה פעמים ${FR(1,c)} נכנס ב-${FR(a,b)}? מרחיבים: ${FR(a,b)} = ${FR(a*k,c)}.`, sol:[`${FR(a,b)} = ${FR(a*k,c)}`, `${FR(a*k,c)} : ${FR(1,c)} = ${a*k}`]}); }
  if(l===2){ const w=R(1,6), d=R(2,6), n=R(1,d-1); return fracP('כמה זה?', `${w} : ${FR(n,d)} = ?`, w*d, n, {hint:'מחלקים בשבר = כופלים בהופכי שלו.', sol:[`${w} : ${FR(n,d)} = ${w} × ${FR(d,n)}`, `= ${FR(w*d,n)} = ${fracShow(w*d,n)}`]}); }
  const a=R(1,5), b=R(a+1,8), c=R(1,5), d=R(c+1,8);
  return fracP('כמה זה?', `${FR(a,b)} : ${FR(c,d)} = ?`, a*d, b*c, {hint:'כופלים בהופכי של המחלק.', sol:[`${FR(a,b)} × ${FR(d,c)} = ${FR(a*d,b*c)} = ${fracShow(a*d,b*c)}`]});
});
skill('g6.d10','עשרוני × ו-: 10, 100, 1000','🔟', l=>{
  const x = +(R(1,999)/100).toFixed(2), k = pick(l===3?[1000]:[10,100]);
  if(l===1 || (l===3 && Math.random()<.5)) return num('כמה זה?', `${x} × ${k} = ?`, rnd6(x*k), {hint:`כופלים ב-${k}: מזיזים את הנקודה ${String(k).length-1} מקומות ימינה.`, sol:[`${x} × ${k} = ${fmt(x*k)}`]});
  return num('כמה זה?', `${x} : ${k} = ?`, rnd6(x/k), {hint:`מחלקים ב-${k}: מזיזים את הנקודה ${String(k).length-1} מקומות שמאלה.`, sol:[`${x} : ${k} = ${fmt(x/k)}`]});
});
skill('g6.dmul','כפל עשרוניים','✖️', l=>{
  let a,b; if(l===1){ a=R(2,9)/10; b=R(2,9); } else if(l===2){ a=R(11,49)/10; b=R(2,9)/10; } else { a=R(101,499)/100; b=R(11,49)/10; }
  const ia=Math.round(a*100), ib=Math.round(b*10), ans=rnd6(a*b);
  return num('כמה זה?', `${a} × ${b} = ?`, ans, {hint:'כופלים כאילו אין נקודה, ואז סופרים כמה ספרות יש אחרי הנקודה בשני המספרים ביחד.', sol:[`${String(a).replace('.','')} × ${String(b).replace('.','')} = ${fmt(+String(a).replace('.','') * +String(b).replace('.',''))}`, `${a} × ${b} = ${fmt(ans)}`]});
});
skill('g6.ddiv','חילוק עשרוניים','➗', l=>{
  if(l===1){ const d=R(2,9), q=R(11,99)/10; return num('כמה זה?', `${rnd6(q*d)} : ${d} = ?`, q, {hint:'מחלקים כרגיל, ושמים את הנקודה במנה מעל הנקודה במחולק.', sol:[`${q} × ${d} = ${fmt(q*d)}`]}); }
  const d = l===2 ? pick([0.5,0.2,0.25]) : R(2,9)/10, q = l===2 ? R(2,30) : R(2,40); const n = rnd6(q*d);
  return num('כמה זה?', `${n} : ${d} = ?`, q, {hint:`מרחיבים את שני המספרים פי 10 או 100 כדי שהמחלק יהיה שלם.`, sol:[`${n} : ${d} = ${fmt(n*100)} : ${fmt(d*100)} = ${q}`]});
});
skill('g6.part','חלק מכמות ומציאת השלם','🧩', l=>{
  const k=R(2,8), m=l===1?1:R(1,k-1), whole=k*R(2,12);
  if(l<3) return num(`כמה זה ${FR(m,k)} מ-${whole}?`, null, whole/k*m, {hint:`מחלקים ב-${k} (המכנה) וכופלים ב-${m} (המונה).`, sol:[`${whole} : ${k} = ${whole/k}`].concat(m>1?[`${whole/k} × ${m} = ${whole/k*m}`]:[])});
  const part=whole/k*m; return num(`${FR(m,k)} ממספר הם ${part}. מהו המספר?`, null, whole, {hint:`מוצאים קודם ${FR(1,k)}: ${part} : ${m}. אחר כך כופלים ב-${k}.`, sol:[`${part} : ${m} = ${part/m}`, `${part/m} × ${k} = ${whole}`]});
});
skill('g6.pct','אחוזים','💯', l=>{
  if(l===1){ const p=pick([10,20,25,50]), n=R(2,30)*(100/gcd(p,100)); return num(`כמה זה ${p}% מ-${n}?`, null, n*p/100, {hint:`${p}% = ${FR(p,100)}. מחלקים ב-100 וכופלים ב-${p}.`, sol:[`${n} × ${p} : 100 = ${fmt(n*p/100)}`]}); }
  if(l===2){ const p=pick([15,30,40,60,75]), n=R(1,12)*20; return num(`כמה זה ${p}% מ-${n}?`, null, n*p/100, {hint:'מוצאים 10% (או 1%) ומשם מגיעים לאחוז המבוקש.', sol:[`10% מ-${n} = ${n/10}`, `${n} × ${p} : 100 = ${fmt(n*p/100)}`]}); }
  const price=R(2,20)*20, p=pick([10,15,20,25,30]); return num(`מחיר ${price} ₪, והנחה של ${p}%. כמה משלמים?`, null, price*(100-p)/100, {unit:'₪', hint:`מחשבים את ההנחה (${p}% מ-${price}) ומחסירים מהמחיר.`, sol:[`${p}% מ-${price} = ${fmt(price*p/100)}`, `${price} − ${fmt(price*p/100)} = ${fmt(price*(100-p)/100)}`]});
});
skill('g6.ratio','יחס','⚖️', l=>{
  if(l===1){ const a=R(1,4), b=R(a+1,6), k=R(2,6); return num(`היחס בין בנים לבנות בכיתה הוא ${a}:${b}. יש ${a*k} בנים. כמה בנות?`, null, b*k, {hint:`${a*k} בנים זה פי ${k} מ-${a}. גם הבנות פי ${k}.`, sol:[`${a*k} : ${a} = ${k}`, `${b} × ${k} = ${b*k}`]}); }
  if(l===2){ const a=R(1,4), b=R(1,5), k=R(2,10); const big=Math.max(a,b); return num(`מחלקים ${(a+b)*k} ביחס ${a}:${b}. כמה מקבל החלק הגדול?`, null, big*k, {hint:`יש ${a+b} חלקים שווים. כמה שווה כל חלק?`, sol:[`${a} + ${b} = ${a+b}`, `${(a+b)*k} : ${a+b} = ${k}`, `${big} × ${k} = ${big*k}`]}); }
  const k=R(2,10); return num(`מחלקים ${6*k} ביחס 1:2:3. כמה מקבל החלק הקטן?`, null, k, {hint:'1 + 2 + 3 = 6 חלקים.', sol:[`${6*k} : 6 = ${k}`]});
});
skill('g6.units','יחידות מידה עשרוניות','📏', l=>{
  const T = l===1 ? [['ק״מ','מ׳',1000],['מ׳','ס״מ',100],['ק״ג','גרם',1000]] : l===2 ? [['מ׳','ס״מ',1/100],['ק״ג','גרם',1/1000],['ק״מ','מ׳',1/1000]] : [['ס״מ','מ״מ',1/10],['שעות','דקות',1/60],['ליטר','מ״ל',1/1000]];
  const [big, small, f] = pick(T);
  if(f>1){ const x=R(11,99)/10; return num(`${x} ${big} = כמה ${small}?`, null, rnd6(x*f), {unit:small, hint:`1 ${big} = ${fmt(f)} ${small}. כופלים.`, sol:[`${x} × ${fmt(f)} = ${fmt(x*f)}`]}); }
  const inv=Math.round(1/f), y = small==='דקות' ? pick([30,90,150,45,15]) : R(1,99)*(inv/100>=1?inv/100*R(1,5):1)*10;
  return num(`${fmt(y)} ${small} = כמה ${big}?`, null, rnd6(y/inv), {unit:big, hint:`1 ${big} = ${fmt(inv)} ${small}. מחלקים.`, sol:[`${fmt(y)} : ${fmt(inv)} = ${fmt(y/inv)}`]});
});
skill('g6.circle','מעגל ועיגול','⭕', l=>{
  const r=R(1,10);
  if(l===1) return num(`מה היקף המעגל? (π ≈ 3.14)`, null, rnd6(2*3.14*r), {vis:circleSVG(`r = ${r}`), unit:'ס״מ', tol:0.011, hint:'היקף = 2 × π × רדיוס.', sol:[`2 × 3.14 × ${r} = ${fmt(2*3.14*r)}`]});
  if(l===2) return num(`מה שטח העיגול? (π ≈ 3.14)`, null, rnd6(3.14*r*r), {vis:circleSVG(`r = ${r}`), unit:'סמ״ר', tol:0.011, hint:'שטח = π × רדיוס × רדיוס.', sol:[`3.14 × ${r} × ${r} = ${fmt(3.14*r*r)}`]});
  const d=2*r; return num(`קוטר המעגל ${d} ס״מ. מה ההיקף? (π ≈ 3.14)`, null, rnd6(3.14*d), {unit:'ס״מ', tol:0.011, hint:'היקף = π × קוטר.', sol:[`3.14 × ${d} = ${fmt(3.14*d)}`]});
});
skill('g6.vol','נפח','📦', l=>{
  if(l===1){ const a=R(2,9); return num(`מה הנפח של קובייה שאורך המקצוע שלה ${a} ס״מ?`, null, a*a*a, {unit:'סמ״ק', hint:'נפח קובייה = מקצוע × מקצוע × מקצוע.', sol:[`${a} × ${a} × ${a} = ${a**3}`]}); }
  const a=R(2,10), b=R(2,10), c=R(2,10);
  if(l===2) return num(`כמה קוביות של 1 סמ״ק נכנסות בתיבה ${a} × ${b} × ${c} ס״מ?`, null, a*b*c, {vis:boxSVG(a,b,c), hint:'זה בדיוק הנפח: אורך × רוחב × גובה.', sol:[`${a} × ${b} × ${c} = ${a*b*c}`]});
  return num(`נפח תיבה ${a*b*c} סמ״ק. שטח הבסיס ${a*b} סמ״ר. מה הגובה?`, null, c, {unit:'ס״מ', hint:'גובה = נפח : שטח בסיס.', sol:[`${a*b*c} : ${a*b} = ${c}`]});
});

/* =========================================================
   GRADES → UNITS → SKILLS
   ========================================================= */
const MUNITS = {
  1:[ {id:'g1a', name:'מספרים עד 100', icon:'🔢', color:'#53d3f5', skills:['g1.count','g1.cmp','g1.place','g1.nl']},
      {id:'g1b', name:'חיבור וחיסור', icon:'➕', color:'#38d88f', skills:['g1.add10','g1.add20','g1.tens','g1.word']},
      {id:'g1c', name:'צורות, שעון וכסף', icon:'🔺', color:'#ffc93c', skills:['g1.shape','g1.clock','g1.coins']} ],
  2:[ {id:'g2a', name:'מספרים עד 1000', icon:'🔢', color:'#53d3f5', skills:['g2.place','g2.order','g2.seq','g2.parity','g2.nl']},
      {id:'g2b', name:'חיבור וחיסור עד 100', icon:'➕', color:'#38d88f', skills:['g2.as100','g2.noCalc','g2.wordCmp']},
      {id:'g2c', name:'כפל וחילוק', icon:'✖️', color:'#ff8fcf', skills:['g2.mul','g2.div']},
      {id:'g2d', name:'מדידה וזמן', icon:'📏', color:'#ffc93c', skills:['g2.len','g2.time']} ],
  3:[ {id:'g3a', name:'עד 10,000', icon:'🔢', color:'#53d3f5', skills:['g3.place','g3.round','g3.col']},
      {id:'g3b', name:'לוח הכפל וחילוק', icon:'✖️', color:'#ff8fcf', skills:['g3.table','g3.pi','g3.rem','g3.div2510']},
      {id:'g3c', name:'סדר פעולות', icon:'🧠', color:'#a99bff', skills:['g3.ops']},
      {id:'g3d', name:'גיאומטריה וזמן', icon:'📐', color:'#ffc93c', skills:['g3.angle','g3.area','g3.time']} ],
  4:[ {id:'g4a', name:'מספרים גדולים', icon:'🔢', color:'#53d3f5', skills:['g4.big','g4.vmul','g4.ldiv']},
      {id:'g4b', name:'מספרים ראשוניים והתחלקות', icon:'🔑', color:'#a99bff', skills:['g4.prime','g4.div39','g4.ops']},
      {id:'g4c', name:'שברים', icon:'🍕', color:'#ff8fcf', skills:['g4.fracPart','g4.fracCmp','g4.fracAdd']},
      {id:'g4d', name:'היקף, שטח ונפח', icon:'📦', color:'#ffc93c', skills:['g4.rect','g4.box']} ],
  5:[ {id:'g5a', name:'שברים', icon:'🍕', color:'#ff8fcf', skills:['g5.equiv','g5.fracCmp','g5.mixed','g5.fracNL','g5.fracAS']},
      {id:'g5b', name:'שברים עשרוניים', icon:'🔢', color:'#53d3f5', skills:['g5.decPV','g5.decCmp','g5.decAS','g5.f2d']},
      {id:'g5c', name:'חילוק, ממוצע ואחוזים', icon:'📊', color:'#38d88f', skills:['g5.div2d','g5.mean','g5.pct']},
      {id:'g5d', name:'מרובעים ושטחים', icon:'🔷', color:'#ffc93c', skills:['g5.quad','g5.area']} ],
  6:[ {id:'g6a', name:'שברים', icon:'🍕', color:'#ff8fcf', skills:['g6.quot','g6.fmul','g6.fdiv','g6.part']},
      {id:'g6b', name:'מספרים עשרוניים', icon:'🔢', color:'#53d3f5', skills:['g6.d10','g6.dmul','g6.ddiv','g6.units']},
      {id:'g6c', name:'אחוזים ויחס', icon:'💯', color:'#38d88f', skills:['g6.pct','g6.ratio']},
      {id:'g6d', name:'מעגל ונפח', icon:'⭕', color:'#ffc93c', skills:['g6.circle','g6.vol']} ]
};
const WARMUP = {
  2:['g1.add20','g1.tens','g1.cmp'], 3:['g2.as100','g2.mul','g2.place'], 4:['g3.table','g3.col','g3.rem'],
  5:['g4.fracPart','g4.fracCmp','g4.fracAdd'], 6:['g5.equiv','g5.mixed','g5.decCmp']
};
Object.entries(WARMUP).forEach(([g,sk])=>MUNITS[g].unshift({id:'g'+g+'w', name:'חימום: חזרה מכיתה '+GRADES[g-2], icon:'🔥', color:'#ff9a3c', skills:sk, warm:true}));
function mathPath(g){
  const p=[]; MUNITS[g].forEach(u=>{ u.skills.forEach(s=>p.push({id:'m-'+s, kind:'mlearn', skill:s, unit:u, grade:g})); p.push({id:'m-'+u.id+'-x', kind:'mchal', unit:u, grade:g}); });
  return p;
}
function mathProgress(g){ const p=mathPath(g); return { done:p.filter(n=>S.math.done[n.id]).length, total:p.length }; }

/* ---------- skill memory (spaced review: 1, 2, 4, 7, 14, 30 days) ---------- */
const MINT = [0, DAY_MS(1), DAY_MS(2), DAY_MS(4), DAY_MS(7), DAY_MS(14), DAY_MS(30)];
function DAY_MS(n){ return n*864e5; }
function srec(id){ return S.math.skills[id] || (S.math.skills[id]={s:0, due:0, up:'', n:0, ok:0}); }
function mathDue(g){ const now=Date.now(); return MUNITS[g].flatMap(u=>u.skills).filter(id=>{ const r=S.math.skills[id]; return r && r.s>0 && r.due<=now; }); }

/* =========================================================
   MAP
   ========================================================= */
function runMath(node){ S.lastSubj='ma'; runLesson(node, buildMath(node), { finish: mathFinish, back: ()=>mathMap(node.grade), restart: ()=>runMath(node) }); }
function mathMap(g){
  clearFx(); L=null; g = g||S.grade;
  const path = mathPath(g), cur = path.findIndex(n=>!S.math.done[n.id]), due = mathDue(g);
  app.innerHTML=''; app.appendChild(topbar('חשבון', hub));
  app.insertAdjacentHTML('beforeend', `<div class="gchips pad">${GRADES.map((x,i)=>`<button data-g="${i+1}" class="${i+1===g?'on':''}">${x}</button>`).join('')}</div><div class="map wmap" id="map"></div>`);
  app.querySelectorAll('.gchips button').forEach(b=>b.onclick=()=>{ SFX.tap(); mathMap(+b.dataset.g); });
  const map = document.getElementById('map');
  if(g!==S.grade) map.appendChild(h('p','note gnote pad', `זו כיתה ${GRADES[g-1]}. הכיתה של ${esc(S.name)} היא ${GRADES[S.grade-1]}. אפשר לתרגל גם כאן.`));
  if(due.length>=2){
    const b = h('button','practice', `<span class="pic">${ICON.review}</span><div><b>תרגול מעורב</b><span>${due.length} נושאים מחכים לחזרה</span></div>`);
    b.onclick = ()=>runMath({id:'mix-'+g, kind:'mmix', grade:g, skills:due});
    map.appendChild(b);
  }
  // every unit is a world, like the English map: a step is open when it is done (even out of order) or it is the marked one (the first not done); the rest wait
  const shut = i => cur>=0 && i!==cur && !S.math.done[path[i].id];
  MUNITS[g].forEach(u => {
    const nodes = path.map((n,i)=>({n,i})).filter(x=>x.n.unit===u), d = nodes.filter(x=>S.math.done[x.n.id]).length, locked = nodes.every(x=>shut(x.i));
    map.appendChild(worldSection({ look: MATH_LOOK[u.warm ? 'warm' : u.icon] || MATH_LOOK['🔢'], icon:u.icon, title:u.name, sub:'כיתה '+GRADES[g-1], prog: locked ? 'נפתח בהמשך' : d+'/'+nodes.length, locked, step:136,
      nodes: nodes.map(({n,i}) => ({
        face: n.kind==='mchal' ? '🏆' : SK[n.skill].icon, cls: n.kind==='mchal' ? 'boss' : '', done: !!S.math.done[n.id], cur: i===cur, lock: shut(i), rate: (S.rate||{})[n.id],
        label: n.kind==='mchal' ? 'אתגר' : SK[n.skill].name, aria: n.kind==='mchal' ? 'אתגר' : SK[n.skill].name, go: ()=>runMath(n), lockMsg: 'קודם מסיימים את השלב המסומן' })) }));
  });
  map.appendChild(h('div','mapend', cur<0 ? `סיימת את כל השלבים של כיתה ${GRADES[g-1]}! התרגול המעורב שומר על הכול חזק.` : 'כל שלב שמסיימים פותח את השלב הבא.'));
  layoutWorlds(map);
}
/* the look of each maths world: field colour, darker colour, text colour, landscape */
const MATH_LOOK = {
  '🔢':['#5ac8f0','#2fa3cf','#06324a','digits'], '➕':['#46c97a','#2e9e5c','#062b16','signs'], '✖️':['#ff9fd2','#e86fb4','#4a0f33','dots'],
  '🧠':['#8f7cf0','#7564e0','#ffffff','signs'],   '🔑':['#8f7cf0','#7564e0','#ffffff','dots'],  '🍕':['#ffa94d','#f08a1f','#3d1d00','pies'],
  '📊':['#3fd0c0','#22ada0','#04312c','bars'],    '💯':['#3fd0c0','#22ada0','#04312c','bars'],   '📏':['#ffcf4a','#f0a92a','#3d2600','ruler'],
  '🔺':['#ffcf4a','#f0a92a','#3d2600','shapes'],  '📐':['#ffcf4a','#f0a92a','#3d2600','shapes'], '📦':['#ffcf4a','#f0a92a','#3d2600','shapes'],
  '🔷':['#ffcf4a','#f0a92a','#3d2600','shapes'],  '⭕':['#ffcf4a','#f0a92a','#3d2600','shapes'], warm:['#ff9a3c','#e07a1f','#3d1d00','sun']
};

/* =========================================================
   LESSONS
   ========================================================= */
function buildMath(node){
  const items=[];
  if(node.kind==='mlearn'){
    const r=S.math.skills[node.skill], s=r?r.s:0;
    const first = !r || !r.n;
    if(first) items.push({t:'mexample', skill:node.skill, noStar:true});
    const ramp = first ? [1,1,1,1,2,2] : s>=3 ? [2,2,2,3,3,3,3,3] : [1,1,2,2,2,3,3];
    ramp.forEach(l=>items.push({t:'math', skill:node.skill, lvl:l, key:node.skill}));
    const others = node.unit.skills.filter(x=>x!==node.skill && S.math.skills[x] && S.math.skills[x].n);
    shuffle(others).slice(0,2).forEach(x=>items.push({t:'math', skill:x, lvl:2, key:x}));
  } else if(node.kind==='mchal'){
    const sk=node.unit.skills; for(let i=0;i<10;i++){ const x=sk[i%sk.length]; items.push({t:'math', skill:x, lvl:pick([2,3,3]), key:x, kick:i%3===2}); }
    return shuffle(items);
  } else {
    const sk=node.skills; for(let i=0;i<8;i++){ const x=sk[i%sk.length], r=S.math.skills[x]; items.push({t:'math', skill:x, lvl:r&&r.s>=3?3:2, key:x}); }
    return shuffle(items);
  }
  return items;
}
function mathFinish(L){
  const n=L.node, now=Date.now(), t=today();
  Object.entries(L.mstat||{}).forEach(([id,st])=>{
    const r=srec(id); r.n+=st.n; r.ok+=st.ok; const good = st.ok/st.n >= 0.75;
    if(good){ if(r.s===0) r.s=1; else if(r.up!==t) r.s=Math.min(6,r.s+1); r.due=now+MINT[r.s]; }
    else { r.s=Math.max(1, r.s-1); r.due=now+DAY_MS(1)/2; }
    r.up=t;
  });
  let bonus=0, sticker=null, pack=false;
  if(n.kind!=='mmix') S.math.done[n.id]=true;
  if(n.kind==='mchal'){ bonus=8; if(!S.math.stickers[n.unit.id]){ S.math.stickers[n.unit.id]=true; sticker=n.unit.icon; pack=true; } }
  const got = rewardLesson(bonus);
  const stats = Object.entries(L.mstat||{}).map(([id,st])=>`<span class="chip">${SK[id].icon} ${SK[id].name} · ${st.ok}/${st.n}</span>`).join('');
  celebrate({ stars:got, title: S.gender==='f' ? 'כל הכבוד, אלופה!' : 'כל הכבוד, אלוף!', sticker, pack, chips: stats?`<div class="chips">${stats}</div>`:'', back: ()=>mathMap(n.grade) });
}

/* =========================================================
   EXERCISES
   ========================================================= */
const solLine = s => hasHe(s.replace(/<[^>]+>/g,'')) ? `<div class="sl he">${s}</div>` : `<div class="sl">${XP(s)}</div>`;
function ansHTML(p){
  if(p.type==='num' || p.type==='col') return XP(fmt(p.ans)) + (p.unit?` ${p.unit}`:'');
  if(p.type==='fields') return p.fields.map(f=>`${f.label}: ${XP(fmt(f.ans))}`).join(' · ');
  if(p.type==='frac') return p.mode==='improper' ? FR(p.an,p.ad) : fracShow(p.an,p.ad);
  if(p.type==='mc') return p.opts[p.ans];
  if(p.type==='cmp') return XP(p.ans);
  if(p.type==='yn') return (p.labels||['כן','לא'])[p.ans?0:1];
  if(p.type==='nl') return p.ansShow || XP(fmt(p.ans));
  return '';
}
EX.mexample = (st, it, done) => {
  const sk = SK[it.skill]; let p = sk.gen(1);
  // a column exercise shows the method at work: an example with a carry or a borrow (level 1 of g3.col has none), at the level just missed if it had one
  if(p.type==='col') for(let t=0;t<60;t++){ const q = sk.gen(it.lvl>1 && t<30 ? it.lvl : 2); if(q.type!=='col') continue; p = q;
    if(colSteps(q.a, q.b, q.op).steps.some(s=>s.carry || (s.marks||[]).length)) break; }
  const cc = it.again ? null : coach('mexample');      // the first worked example ever: what to do with it (tour.js)
  const dot = /[?!.]$/.test(sk.name) ? '' : '.';       // "מה בא אחרי?" gets no "." after it
  st.appendChild(prompt(it.again ? `בוא${S.gender==='f'?'י':''} נסתכל שוב על דוגמה פתורה 👀 זה עוזר!` : cc ? `נושא חדש: <b>${sk.name}</b>${dot} ${esc(cc.t)}` : `נושא חדש: <b>${sk.name}</b>${dot} קודם דוגמה פתורה 👀`, ''));
  const c = h('div','excard');
  c.innerHTML = `<div class="mq">${p.q}</div>${p.expr?`<div class="mexpr">${XP(p.expr)}</div>`:''}${p.vis?`<div class="mvis">${p.vis}</div>`:''}${p.type==='col'?`<div class="mvis colcard">${colSolved(p)}</div>`:''}
    <div class="mhint sol"><b>ככה פותרים:</b>${(p.sol||[]).map(solLine).join('')}<div class="ans">התשובה: ${ansHTML(p)}</div></div>
    ${p.hint?`<div class="tipline">💡 ${p.hint}</div>`:''}`;
  st.appendChild(c);
  const b = h('button','btn btn-go btn-wide', G('הבנתי! עכשיו אני ⬅','הבנתי! עכשיו אני ⬅')); b.onclick=()=>{ SFX.tap(); done(true); };
  st.appendChild(b);
  if(cc) L.coach = cc;
  const spoken = cc ? `נושא חדש: ${sk.name}${dot} ${cc.t}` : S.settings.heAudio ? `נושא חדש: ${sk.name}` : '', my = ++CUE;
  // Hebrew instructions on: a question in words is read too, with its answer (the rule of mathCue, which reads the questions after it)
  const ans = /^(num|col|mc|yn)$/.test(p.type) ? cleanHe(ansHTML(p)) : '', ansOk = /^[\p{L}\d][\p{L}\d\s,.׳״'"-]*$/u.test(ans);      // a number or words only: no sign, picture or fraction to misread
  const q = S.settings.heAudio && !p.expr && cleanHe(p.q) ? `${cleanHe(p.q)}${ansOk ? ' התשובה: ' + ans : ''}` : '';
  setTimeout(async ()=>{ if(my !== CUE || !L) return; if(cc && typeof coachMark==='function') coachMark(cc);
    if(spoken) await sayHe(spoken); if(my !== CUE || !L) return;
    if(q) await sayHe(q); if(my !== CUE || !L) return;
    if(cc && typeof coachShow==='function') coachShow(cc); }, 300);      // a short phone: the green button comes into view once Robi is done
};
EX.math = (st, it, done) => {
  const sk = SK[it.skill];
  let lvl = it.lvl; if(L.lastOk===false && lvl>1) lvl--;
  const p = sk.gen(lvl); L.curP = p;
  L.mstat = L.mstat || {};
  const ms = L.mstat[it.skill] || (L.mstat[it.skill]={n:0, ok:0});
  // the first time ever of each kind of answer (the keypad, choices, a fraction...): Robi says what to do and which button to press (tour.js)
  const kind = it.kick && p.type==='mc' && p.opts.length===3 && !p.pics ? 'mkick' : p.type==='yn' && p.labels ? 'mc' : p.type;
  const c = coach(kind, kind==='frac' && p.whole!==false ? 'w' : ''), pr = prompt(p.q, '');
  if(c){ pr.querySelector('.bubble').insertAdjacentHTML('afterbegin', `<span class="coach">${esc(c.t)}</span>`); L.coach = c; }
  st.appendChild(pr);
  if(p.expr) st.appendChild(h('div','mexpr', XP(p.expr)));
  if(p.vis) st.appendChild(h('div','mvis', p.vis));
  const box = h('div','mhint'); box.hidden = true;
  let wrong = 0, over = false;
  // keep the hint/solution in view above the docked keypad
  const reveal = () => { const sc = box.closest('.stage'); if(!sc) return;
    // a column exercise keeps its grid in view: with a hint, scroll only as far as the hint needs to clear the keypad, never past the top of
    // the grid (its carry row); with the solution, show the worked grid from its top, with the solution lines under it
    const card = p.type==='col' && sc.querySelector('.colcard'), pad = card && !box.classList.contains('sol') && sc.querySelector('.dock .numpad');
    const top = card && card.getBoundingClientRect().top - sc.getBoundingClientRect().top - 6;
    const y = !card ? box.offsetTop - 90 : pad ? sc.scrollTop + Math.min(Math.max(0, box.getBoundingClientRect().bottom - pad.getBoundingClientRect().top + 10), top) : sc.scrollTop + top;
    sc.scrollTo({top: Math.max(0, y), behavior: reduced?'auto':'smooth'}); };
  // an input can give a hint for the step the child is on (the column hint of a column exercise, which starts with the column's name)
  const showHint = () => { const t = input.hint && input.hint();
    if(input.step && !box.hidden) box.style.minHeight = box.offsetHeight + 'px';   // the hint room of a column exercise never shrinks: the grid stays put
    box.hidden=false; box.className='mhint';
    box.innerHTML = t ? `💡 ${t}` : `<b>💡 רמז:</b> ${p.hint || 'קוראים שוב את השאלה לאט.'}`; reveal(); };
  const finish = ok => { if(over) return; over = true; ms.n++; if(ok) ms.ok++;
    L.missRow = ok ? 0 : (L.missRow||0)+1;
    if(L.missRow>=2){ L.missRow=0; L.items.splice(L.i+1, 0, {t:'mexample', skill:it.skill, noStar:true, again:true, lvl}); }
    done(ok); };
  const showSolution = () => {
    const t = document.getElementById('toast'); if(t) t.classList.remove('show');   // a "try again" toast must not sit over the solution or its button
    box.hidden=false; box.className='mhint sol'; box.style.minHeight='';
    const sc = coach('msol');      // the first worked solution ever: read it, then the green button (tour.js)
    box.innerHTML = `${sc ? `<p class="coach">${esc(sc.t)}</p>` : ''}<b>ככה פותרים:</b>${(p.sol||[]).map(solLine).join('')}<div class="ans">התשובה: ${ansHTML(p)}</div>`;
    input.reveal(); setPowers({});
    const b = h('button','btn btn-go btn-wide sol-go','הבנתי, ממשיכים ⬅'); b.onclick=()=>{ SFX.tap(); finish(false); };
    // a column exercise shows its grid from the top, so on a short phone its button stays pinned at the bottom, where the keypad was
    if(input.step){ const d = h('div','dock'); d.appendChild(b); st.appendChild(d); } else st.appendChild(b);
    reveal();
    if(sc){ L.coach = sc; const my = ++CUE; if(typeof coachMark==='function') coachMark(sc, st);      // CUE: the question is not read over it
      sayHe(sc.t).then(()=>{ if(my === CUE && L && L.coach === sc && typeof coachShow==='function') coachShow(sc, st); }); }
  };
  /* A step-by-step input (a column exercise) is checked digit by digit. Its first wrong digit makes the exercise missed, as one wrong answer
     does (no star, the correction round, the first-try stats: finish(false) once, at the end); every wrong digit brings that column's hint,
     with no toast over the keypad. A column missed twice is filled in by the input, and the child goes on: no solution in the middle.
     At the end: cb.ok (every digit typed by the child, praise as for a right second try) or cb.solve (a column was filled in: the worked solution). */
  const cb = {
    ok: async el => { input.lock(); setPowers({}); await successHe(el, wrong ? pick(['יפה! הרמז עזר 💡','נכון! ככה לומדים 💪']) : null); finish(wrong===0); },
    bad: () => { wrong++; SFX.soft();
      if(strike()) return;
      if(input.step){ showHint(); if(L.pw.hint) setPowers(Object.assign({}, L.pw, {hint:null})); return; }
      if(wrong===1){ toast('try', `<span class="big">💡</span><span>כמעט! הנה רמז</span>`, 1600); showHint(); if(L.pw.hint) setPowers(Object.assign({}, L.pw, {hint:null})); }
      else showSolution(); },
    solve: () => showSolution(),
    almost: msg => { SFX.soft(); toast('try', `<span class="big">🙂</span><span>${msg}</span>`, 2600); },
    // a step-by-step input moved on: its step hint is done. It keeps its room, so the grid does not jump on a short screen when it goes
    next: () => { if(!box.hidden && !box.classList.contains('sol')) box.classList.add('spent'); }
  };
  st.appendChild(box);                       // hint / solution sit above the keypad
  const input = MATH_INPUT[p.type](st, p, cb, it);
  if(input.step){ box.hidden = false; box.classList.add('spent'); }   // the room for the column hints is kept from the start: the grid never jumps
  setPowers({ hint: ()=>{ if(!box.hidden && !box.classList.contains('spent')) return false; showHint(); }, half: input.half||null });
  mathCue(p, c);
};

/* ---------- answer inputs ---------- */
const MATH_INPUT = {};
function checkFrac(p, v){
  const w = v.w===''||v.w==null ? 0 : +v.w, hasN = v.n!=='' && v.n!=null, hasD = v.d!=='' && v.d!=null;
  if(!hasN && !hasD){ if(v.w===''||v.w==null) return {empty:true}; return (w*p.ad === p.an) ? (p.mode==='improper' ? {almost:'נכון! אבל כאן צריך לכתוב כשבר, בלי שלמים'} : true) : false; }
  if(hasN && !hasD) return {almost:'חסר מכנה (המספר למטה)'};
  if(!hasN && hasD) return {almost:'חסר מונה (המספר למעלה)'};
  const n=+v.n, d=+v.d; if(d===0) return false;
  if((w*d+n)*p.ad !== p.an*d) return false;
  if(p.mode==='mixed' && (n>=d || !w)) return {almost:'נכון! אבל צריך מספר מעורב: שלמים בתיבה הגדולה, ושבר קטן מ-1'};
  if(p.mode==='improper' && w) return {almost:'נכון! אבל כאן צריך לכתוב בלי שלמים'};
  if(p.mode==='simplest' && gcd(n,d)!==1) return {almost:'נכון! אבל אפשר לצמצם עוד 🙂'};
  return true;
}
function numpad(st, p, cb, fields, layout, check){
  const disp = h('div','mfields '+layout); disp.setAttribute('dir','ltr');
  const vals = fields.map(()=>''), boxes = [];
  let active = Math.max(0, fields.findIndex(f=>!f.hide)), locked = false;
  const paint = () => boxes.forEach((b,i)=>{ b.classList.toggle('on', i===active); b.querySelector('.v').textContent = vals[i] || (fields[i].ph||'?'); b.classList.toggle('ph', !vals[i]); });
  fields.forEach((f,i)=>{
    const b = h('button','fbox '+(f.cls||''), `${f.label?`<small>${f.label}</small>`:''}<span class="v"></span>`); b.type='button';
    b.onclick=()=>{ if(locked) return; active=i; SFX.tap(); paint(); };
    boxes.push(b);
  });
  if(layout==='frac'){
    const fr = h('div','fstack'); fr.appendChild(boxes[1]); fr.appendChild(h('i','fline')); fr.appendChild(boxes[2]);
    if(fields[0].hide){ disp.appendChild(fr); } else { disp.appendChild(boxes[0]); disp.appendChild(fr); }
  } else boxes.forEach(b=>disp.appendChild(b));
  if(p.unit && layout!=='frac') disp.appendChild(h('span','unit', p.unit));
  // the answer boxes, keypad and check button stay docked at the bottom of the screen
  const dock = h('div','dock'); dock.appendChild(disp); st.appendChild(dock);
  const pad = h('div','numpad'); pad.setAttribute('dir','ltr');
  const keys = ['1','2','3','⌫','4','5','6','0','7','8','9', p.dec?'.':''];
  keys.forEach(k=>{ const b=h('button','key'+(k?'':' blank'), k); b.type='button'; if(!k){ b.disabled=true; } else b.onclick=()=>{ if(locked) return; SFX.tap();
      if(k==='⌫') vals[active]=vals[active].slice(0,-1);
      else if(k==='.'){ if(!vals[active].includes('.')) vals[active] = (vals[active]||'0')+'.'; }
      else if(vals[active].length<9) vals[active]+=k;
      paint(); }; pad.appendChild(b); });
  dock.appendChild(pad);
  const go = h('button','btn btn-go btn-wide check','בדיקה ✓'); dock.appendChild(go);
  go.onclick = ()=>{
    if(locked) return;
    const r = check(vals);
    if(r && r.empty){ SFX.soft(); disp.classList.remove('shake'); void disp.offsetWidth; disp.classList.add('shake'); return; }
    if(r && r.almost){ cb.almost(r.almost); return; }
    if(r===true){ boxes.forEach(b=>b.classList.add('right')); cb.ok(disp); }
    else { boxes.forEach(b=>{ b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); }); cb.bad(); }
  };
  paint();
  return { lock(){ locked=true; go.disabled=true; }, reveal(){ locked=true; dock.hidden=true; }, vals };
}
MATH_INPUT.num = (st, p, cb) => numpad(st, p, cb, [{}], 'one', v=>{
  if(v[0]==='' || v[0]==='.') return {empty:true};
  return Math.abs(parseFloat(v[0]) - p.ans) <= (p.tol || 1e-6);
});
MATH_INPUT.fields = (st, p, cb) => numpad(st, p, cb, p.fields.map(f=>({label:f.label})), 'many', v=>{
  if(v.some(x=>x==='')) return {empty:true};
  return p.fields.every((f,i)=>Math.abs(parseFloat(v[i])-f.ans)<1e-9);
});
MATH_INPUT.frac = (st, p, cb) => numpad(st, Object.assign({}, p, {dec:false}), cb,
  [{label:'שלמים', cls:'whole', ph:' ', hide: p.whole===false}, {cls:'num'}, {cls:'den'}], 'frac',
  v=>checkFrac(p, {w:p.whole===false?'':v[0], n:v[1], d:v[2]}));
/* column exercise: the digit grid with one box per digit of the answer. The child types one digit at a time, from the ones column
   leftwards, and each digit is checked at once: right = green, the carry goes up to the next column and the next column lights up;
   wrong = the box shakes and clears, and the column hint opens (cb.bad). A second wrong digit in the same column fills that column's
   digit in yellow, with its carry or borrow marks, and the child goes on with the next column (cb.solve at the end shows the worked
   solution). Borrow marks are drawn as soon as the child answers that column (right or wrong) or asks for a hint, so the grid is right
   for the next column. A double tap is one press: taps do nothing for DTAP ms after a right digit, and no key works while a wrong digit
   shakes and clears. */
const DTAP = 350, CLEAR = 600, SHOWN = 900;
let colKeys = null;   // the column exercise that a hardware keyboard types into: one listener at most, removed when the exercise ends or leaves the page
const colKeydown = e => { if(colKeys && /^[0-9]$/.test(e.key) && !e.repeat && !document.querySelector('.overlay')){ e.preventDefault(); colKeys(e.key, true); } };
MATH_INPUT.col = (st, p, cb) => {
  const k = colSteps(p.a, p.b, p.op), s = {slot:{}, x:{}, cur:{}, b1:{}}, card = h('div','mvis colcard', colGridHTML(p, k, s));
  st.insertBefore(card, st.querySelector(':scope > .mhint'));   // the hint bubble comes between the grid and the keypad
  const g = card.firstChild, band = g.querySelector('.band'), q = (cls, c) => g.querySelector(`.${cls}[data-c="${c}"]`), drawn = new Set();
  let i = 0, locked = false, over = false, tm = 0, until = 0, tapOnly = false, miss = 0, filled = false;
  const pop = el => { if(reduced) return; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
  const paint = c => { const sl = q('cs', c), tp = q('cd', c); sl.innerHTML = colSlot(s, c); if(tp){ tp.innerHTML = colTop(k, s, c); tp.classList.toggle('x', !!s.x[c]); } };
  const marks = (j, quiet) => { if(drawn.has(j)) return; drawn.add(j);
    colMark(s, k.steps[j]).forEach(c=>{ paint(c); if(!quiet){ pop(q('cs', c)); if(s.b1[c] && !s.x[c]) pop(q('cd', c)); } }); };
  const carry = (j, quiet) => { const st = k.steps[j]; if(!st.carry) return; colMark(s, st, true); paint(st.c+1);
    const sl = q('cs', st.c+1), from = q('cbox', st.c); if(quiet || reduced || !sl.animate) return;   // the carry travels up from the answer box to its slot
    const a = sl.getBoundingClientRect(), b = from.getBoundingClientRect();
    sl.animate([{transform:`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) scale(1.6)`, opacity:.4},{transform:'none', opacity:1}], {duration:450, easing:'ease-out'}); };
  const focus = () => { const b = q('cbox', i); g.querySelectorAll('.cbox.on').forEach(x=>x.classList.remove('on'));
    band.hidden = !b; g.classList.toggle('live', !!b); if(b){ b.classList.add('on'); band.style.setProperty('--x', k.W - i); } };
  // the column is done (typed right, or filled in yellow): its marks and carry, then the next column; after the last one the exercise ends
  const next = () => { marks(i); carry(i); i++; miss = 0; focus(); if(cb.next) cb.next();
    if(i === k.steps.length){ locked = true; off(); filled ? cb.solve() : cb.ok(g); } };
  // a double tap, or a key while a wrong digit is still on screen, does nothing (a hardware key is never a double tap: a held key is one press)
  const press = (v, kb) => {
    if(locked || (performance.now() < until && !(kb && tapOnly))) return;
    const st = k.steps[i], b = q('cbox', i); b.classList.remove('bad'); b.textContent = v;
    if(+v === st.d){ SFX.flip(); b.classList.add('right'); until = performance.now() + DTAP; tapOnly = true; next(); return; }
    miss++; void b.offsetWidth; b.classList.add('bad'); marks(i); until = performance.now() + CLEAR + (miss > 1 ? SHOWN : 0); tapOnly = false;
    tm = setTimeout(()=>{ if(over) return; b.textContent = ''; b.classList.remove('bad');
      if(miss > 1){ filled = true; b.classList.add('shown'); b.textContent = st.d; pop(b); tm = setTimeout(()=>{ if(!over) next(); }, SHOWN); } }, CLEAR);
    cb.bad();
  };
  const dock = h('div','dock coldock'), pad = h('div','numpad'); pad.setAttribute('dir','ltr');
  ['1','2','3','','4','5','6','0','7','8','9',''].forEach(v=>{ const b = h('button','key'+(v?'':' blank'), v); b.type='button'; if(v) b.onclick = ()=>press(v); else b.disabled = true; pad.appendChild(b); });
  dock.appendChild(pad); st.appendChild(dock);
  // a hardware keyboard works too, while this grid is on screen
  // (when the grid leaves the page, its timers stop too: nothing of it runs on a screen that is gone)
  const mo = new MutationObserver(() => { if(!g.isConnected){ locked = over = true; clearTimeout(tm); off(); } }), off = () => { mo.disconnect(); if(colKeys === press){ colKeys = null; document.removeEventListener('keydown', colKeydown); } };
  colKeys = press; document.addEventListener('keydown', colKeydown); mo.observe(app, {childList:true, subtree:true});
  focus();
  return {
    step: true,   // checked digit by digit: EX.math gives each column's hint, and the input itself fills a column missed twice
    lock(){ locked = true; off(); },
    reveal(){ locked = over = true; off(); clearTimeout(tm); dock.hidden = true;   // the whole answer, with every carry and borrow mark
      k.steps.forEach((st,j)=>{ marks(j, true); carry(j, true); const b = q('cbox', j); if(!b.classList.contains('right')){ b.classList.remove('bad'); b.classList.add('shown'); b.textContent = st.d; } });
      i = k.steps.length; focus(); },
    hint(){ if(i >= k.steps.length) return null; marks(i); return k.steps[i].hint; }
  };
};
function choiceButtons(st, p, cb, opts, rightIdx, cls){
  const grid = h('div','choices '+(cls||'')); st.appendChild(grid);
  let wrong=0, locked=false; const els=[];
  opts.forEach((o,i)=>{
    const b=h('button','choice mchoice', o); b._i=i; els.push(b);
    b.onclick=async ()=>{ if(locked||b.disabled) return;
      if(i===rightIdx){ locked=true; b.classList.add('right'); cb.ok(b); }
      else { wrong++; b.classList.add('wrong'); b.disabled=true; cb.bad(); } };
    grid.appendChild(b);
  });
  const pw = powersFor(els, e=>e._i===rightIdx);
  return { lock(){ locked=true; }, reveal(){ locked=true; els.forEach(e=>{ if(e._i===rightIdx) e.classList.add('hint'); e.disabled=true; }); }, half: els.length>2 ? pw.half : null };
}
const optHTML = o => hasHe(o) || /<svg|class=/.test(o) ? o : XP(o);
MATH_INPUT.mc = (st, p, cb, it) => {
  if(it && it.kick && p.opts.length===3 && !p.pics){
    let locked=false; const els = kickGame(st, { items:p.opts.map((o,i)=>({o,i})), isRight:x=>x.i===p.ans, render:x=>`<span class="kt">${optHTML(x.o)}</span>`,
      onGoal: async b=>{ locked=true; cb.ok(b); }, onSaved: ()=>cb.bad() });
    return { lock(){ locked=true; }, reveal(){ els.forEach(e=>{ if(e._o.i===p.ans) e.classList.add('hint'); e.disabled=true; }); } };
  }
  return choiceButtons(st, p, cb, p.opts.map(optHTML), p.ans, p.pics ? 'pics' : (p.opts.every(o=>String(o).length<14) ? '' : 'words'));
};
MATH_INPUT.cmp = (st, p, cb) => { const S3=['<','=','>']; return choiceButtons(st, p, cb, S3.map(s=>XP(s)), S3.indexOf(p.ans), 'cmp3'); };
MATH_INPUT.yn = (st, p, cb) => { const lb = p.labels || ['כן ✓','לא ✗']; return choiceButtons(st, p, cb, lb, p.ans?0:1, 'yn2'); };
MATH_INPUT.nl = (st, p, cb) => {
  const {min,max,step,labels,snap} = p.nl, x0=16, x1=304, X = v => x0 + (v-min)/(max-min)*(x1-x0);
  let ticks=''; const nT = Math.round((max-min)/step);
  for(let i=0;i<=nT;i++){ const v=min+i*step; ticks += `<line x1="${X(v).toFixed(1)}" y1="34" x2="${X(v).toFixed(1)}" y2="${labels.some(l=>Math.abs(l-v)<1e-9)?54:48}" class="vline"/>`; }
  const labs = labels.map(v=>`<text x="${X(v).toFixed(1)}" y="72" text-anchor="middle">${fmt(v)}</text>`).join('');
  const wrap = h('div','nlwrap'); wrap.innerHTML = `<svg class="vsvg nl" viewBox="0 0 320 80" width="100%"><line x1="${x0}" y1="44" x2="${x1}" y2="44" class="vline thick"/>${ticks}${labs}
    <g class="mk" visibility="hidden"><path d="M0 0 L-9 -16 L9 -16 Z" class="vmk"/></g><g class="mkr" visibility="hidden"><path d="M0 0 L-9 -16 L9 -16 Z" class="vmkr"/></g></svg>`;
  st.appendChild(wrap);
  const svg = wrap.querySelector('svg'), mk = wrap.querySelector('.mk'), mkr = wrap.querySelector('.mkr');
  let val=null, locked=false;
  const place = (g, v) => { g.setAttribute('visibility','visible'); g.setAttribute('transform', `translate(${X(v).toFixed(1)} 40)`); };
  svg.addEventListener('pointerdown', e=>{
    if(locked) return; const r=svg.getBoundingClientRect(); const sx = (e.clientX - r.left) * 320 / r.width;
    let v = min + (sx-x0)/(x1-x0)*(max-min); v = Math.round(v/snap)*snap; v = Math.max(min, Math.min(max, v)); val=v; place(mk, v); SFX.tap();
  });
  const dock = h('div','dock'); st.appendChild(dock);
  const go = h('button','btn btn-go btn-wide check','בדיקה ✓'); dock.appendChild(go);
  go.onclick=()=>{ if(locked) return; if(val===null){ SFX.soft(); toast('try','<span class="big">👆</span><span>קודם נוגעים בישר כדי לסמן</span>',1500); return; }
    if(Math.abs(val-p.ans) <= p.nl.tol + 1e-9){ mk.querySelector('path').setAttribute('class','vmkr'); cb.ok(wrap); } else cb.bad(); };
  return { lock(){ locked=true; go.disabled=true; }, reveal(){ locked=true; go.hidden=true; place(mkr, p.ans); } };
};

/* ---------- parents report ---------- */
function mathReport(P){
  const rows = MUNITS[P.grade].flatMap(u=>u.skills).map(id=>{ const r=P.math.skills[id]; const s=r?r.s:0;
    return `<div class="rrow"><span>${SK[id].icon} ${SK[id].name}</span><span class="lvl">${[1,2,3,4,5].map(i=>`<i class="${i<=s?'on':''}"></i>`).join('')}</span><small>${r&&r.n?Math.round(100*r.ok/r.n)+'%':'—'}</small></div>`; }).join('');
  return `<details class="report"><summary>📈 חשבון כיתה ${GRADES[P.grade-1]}: מצב לפי נושא</summary>${rows}<p class="note">הנקודות מראות כמה הנושא כבר חזק. האחוז הוא אחוז התשובות הנכונות בניסיון הראשון.</p></details>`;
}
