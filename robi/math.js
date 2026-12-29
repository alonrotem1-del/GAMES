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
/* a count whose noun is left out ("הוא נתן לחברים 5": 5 תפוחים). The noun (its plural, as core.js heMath's lexicon has it) is for the spoken
   words only: Robi says "חמישה", the masculine count. The screen shows the number alone, and cleanHe drops the tag with no space */
const N = (n, noun) => `<span class="n" data-of="${noun}">${n}</span>`;
const FR_PL = ['', '', 'חצאים', 'שלישים', 'רבעים', 'חמישיות', 'שישיות', 'שביעיות', 'שמיניות', 'תשיעיות', 'עשיריות'];      // parts of size 1/d: their plural noun
const hasHe = s => /[֐-׿]/.test(s);
/* amounts of time in words: one and two have their own Hebrew words (שעה, שעתיים, 3 שעות) */
const hrs  = k => k===1 ? 'שעה' : k===2 ? 'שעתיים' : `${k} שעות`;
const dys  = k => k===1 ? 'יום אחד' : k===2 ? 'יומיים' : `${k} ימים`;
const wks  = k => k===1 ? 'שבוע' : k===2 ? 'שבועיים' : `${k} שבועות`;
const tm   = (H,M) => `${H}:${String(M).padStart(2,'0')}`;
/* the part of the day for a 24-hour time (13 → בצהריים, 17 → אחר הצהריים, 19 → בערב) */
const dayPart = H => H<12 ? 'בבוקר' : H<15 ? 'בצהריים' : H<18 ? 'אחר הצהריים' : H<22 ? 'בערב' : 'בלילה';
/* a count with a noun: "פעם אחת", "שלם אחד" but "3 פעמים". A place-value count is always plural with its digit, also 1 ("1 עשרות", "1 מאות", "1 עשיריות": the owner's rule), so it is not made here. Not "pl": parents.js has a global pl */
const amount = (n, one, many) => n===1 ? one : `${n} ${many}`;
const WEEKDAYS = ['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
const MONTHS = [['ינואר',31],['פברואר',28],['מרץ',31],['אפריל',30],['מאי',31],['יוני',30],['יולי',31],['אוגוסט',31],['ספטמבר',30],['אוקטובר',31],['נובמבר',30],['דצמבר',31]];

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
/* e2: the picture stands under a sum ("6 + 3"), so it goes left to right like the sum, and its second group is drawn with e2. A word problem
   keeps the page's right to left. The plus sits with the second group: a row never ends with it */
function visDots(a, b, e, gone, e2){
  e = e||'🍎'; gone = gone||0;
  const grp = (n, x) => `<span class="dg">${Array.from({length:n},(_,i)=>`<i class="${gone && i>=n-gone?'gone':''}">${x}</i>`).join('')}</span>`;
  return `<div class="vdots"${e2?' dir="ltr"':''}>${grp(a,e)}${b && !gone?`<span class="dg2"><b>+</b>${grp(b,e2||e)}</span>`:''}</div>`;
}
function visEmoji(a, e1, b, e2){ return `<div class="vdots"><span class="dg">${(e1).repeat(a)}</span>${b?`<span class="dg2"><b>+</b><span class="dg">${e2.repeat(b)}</span></span>`:''}</div>`; }
/* a rod is ten real cubes, each as big as a single one (app.css --u), with a thicker line after the fifth: 5 and 5 */
function visBlocks(t, o){ return `<div class="blocks" dir="ltr">${`<i class="ten">${'<b></b>'.repeat(10)}</i>`.repeat(t)}<span class="ones">${'<i class="one"></i>'.repeat(o)}</span></div>`; }
function visCoins(list){ return `<div class="coins" dir="ltr">${list.map(v=>`<span class="coin c${v}">${v}<small>₪</small></span>`).join('')}</div>`; }
/* the clock face, with an optional size (two small clocks side by side). The numbers are drawn after the hands, with a rim of the face's colour
   (app.css .num): the hand points at its number and never hides it */
function clockSVG(hh, mm, w){
  w = w || 170;
  const ha = ((hh%12)+mm/60)*30*Math.PI/180, ma = mm*6*Math.PI/180;
  let t=''; for(let i=1;i<=12;i++){ const a=i*30*Math.PI/180; t+=`<text x="${(50+37*Math.sin(a)).toFixed(1)}" y="${(50-37*Math.cos(a)+3.5).toFixed(1)}" font-size="10" text-anchor="middle" class="num">${i}</text>`; }
  let d=''; for(let i=0;i<60;i++){ if(i%5) { const a=i*6*Math.PI/180; d+=`<circle cx="${(50+44*Math.sin(a)).toFixed(1)}" cy="${(50-44*Math.cos(a)).toFixed(1)}" r=".8" class="vdot"/>`; } }
  return `<svg class="vsvg" viewBox="0 0 100 100" width="${w}" height="${w}"><circle cx="50" cy="50" r="47" class="vface"/>${d}
    <line x1="50" y1="50" x2="${(50+22*Math.sin(ha)).toFixed(1)}" y2="${(50-22*Math.cos(ha)).toFixed(1)}" class="hand hh"/>
    <line x1="50" y1="50" x2="${(50+34*Math.sin(ma)).toFixed(1)}" y2="${(50-34*Math.cos(ma)).toFixed(1)}" class="hand mh"/>${t}<circle cx="50" cy="50" r="3" class="vdot"/></svg>`;
}
/* a digital clock showing a time as text */
const digitalSVG = s => `<svg class="vsvg" viewBox="0 0 130 54" width="170" height="70"><rect x="3" y="3" width="124" height="48" rx="9" class="vdigi"/><text x="65" y="37" text-anchor="middle" class="vdigit">${s}</text></svg>`;
/* two small clocks: start and end, each with its word under it (the start is first: on the right in the RTL page) */
const twoClocks = (h1,m1,h2,m2) => `<div class="pies clocks"><span class="clk">${clockSVG(h1,m1,90)}<b>התחלה</b></span><span class="clk">${clockSVG(h2,m2,90)}<b>סוף</b></span></div>`;
/* a pencil as long as k unit squares, with the squares under it */
function unitsSVG(k){
  const u = Math.min(30, 270/k), x0 = (300-k*u)/2, L = k*u, tip = Math.min(16, u*.6); let c='';
  for(let i=0;i<k;i++) c += `<rect x="${(x0+i*u).toFixed(1)}" y="44" width="${u.toFixed(1)}" height="${u.toFixed(1)}" class="vshape"/>`;
  return `<svg class="vsvg" viewBox="0 0 300 ${Math.round(50+u)}" width="300"><polygon points="${x0},14 ${x0+L-tip},14 ${x0+L},24 ${x0+L-tip},34 ${x0},34" class="vfill"/>`+
    `<line x1="${x0}" y1="8" x2="${x0}" y2="${44+u}" class="vline dash"/><line x1="${x0+L}" y1="8" x2="${x0+L}" y2="${44+u}" class="vline dash"/>${c}</svg>`;
}
/* a 0–15 cm ruler with a bar from a to b above it */
function rulerSVG(a, b){
  const x0 = 14, u = 19, X = v => (x0 + v*u).toFixed(1); let t='';
  for(let i=0;i<=15;i++){ t += `<line x1="${X(i)}" y1="40" x2="${X(i)}" y2="${i%5?50:55}" class="vline"/><text x="${X(i)}" y="67" text-anchor="middle">${i}</text>`;
    if(i<15) t += `<line x1="${X(i+.5)}" y1="40" x2="${X(i+.5)}" y2="45" class="vline"/>`; }
  return `<svg class="vsvg" viewBox="0 0 314 74" width="314" height="74"><rect x="${x0-8}" y="38" width="${15*u+16}" height="34" rx="4" class="vshape"/>${t}`+
    `<rect x="${X(a)}" y="14" width="${(b-a)*u}" height="16" rx="3" class="vfill"/><line x1="${X(a)}" y1="10" x2="${X(a)}" y2="40" class="vline dash"/><line x1="${X(b)}" y1="10" x2="${X(b)}" y2="40" class="vline dash"/></svg>`;
}
/* an angle with no right-angle mark (to tell a right angle by eye) */
function angleBare(deg){
  const r=42, a=deg*Math.PI/180, cx=55, cy=75;
  return `<svg class="vsvg" viewBox="0 0 110 90" width="180" height="150"><line x1="${cx}" y1="${cy}" x2="${cx+r}" y2="${cy}" class="vline"/><line x1="${cx}" y1="${cy}" x2="${(cx+r*Math.cos(a)).toFixed(1)}" y2="${(cy-r*Math.sin(a)).toFixed(1)}" class="vline"/><circle cx="${cx}" cy="${cy}" r="2.5" class="vdot"/></svg>`;
}
/* a triangle drawn the way its kind looks, with its three sides labelled: base, left, right.
   Labels beside a shape use text-anchor="middle", half a label width off each side: "start"/"end" flip in the RTL page */
function triKindSVG(kind, base, left, right, u){
  const P = { eq:[[20,88],[110,88],[65,10]], iso:[[38,88],[92,88],[65,8]], scal:[[10,88],[112,88],[36,30]] }[kind];
  const mid = (p,q) => [(p[0]+q[0])/2, (p[1]+q[1])/2];
  const [b, l, r] = [mid(P[0],P[1]), mid(P[0],P[2]), mid(P[1],P[2])];
  return `<svg class="vsvg" viewBox="-22 0 174 102" width="260" height="152"><polygon points="${P.map(p=>p.join(',')).join(' ')}" class="vshape"/>`+
    `<text x="${b[0]}" y="${b[1]+13}" text-anchor="middle">${base} ${u}</text><text x="${l[0]-22}" y="${l[1]+4}" text-anchor="middle">${left} ${u}</text><text x="${r[0]+22}" y="${r[1]+4}" text-anchor="middle">${right} ${u}</text></svg>`;
}
/* solids: cube, box, cylinder, sphere, cone, square pyramid. Seen-through, as in the textbook: the faces first, then the hidden edges
   dashed ON TOP of them, so every vertex and edge the questions count can be seen (a cube: 8 vertices, 12 edges; the pyramid: its square base) */
function solidSVG(k){
  const L = (x1,y1,x2,y2,dash) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="vline${dash?' dash':''}"/>`;
  const poly = (pts, cls) => `<polygon points="${pts.map(p=>p.join(',')).join(' ')}" class="${cls}"/>`;
  let b = '';
  if(k==='cube' || k==='box'){
    const [x,y,w,hh,dx,dy] = k==='cube' ? [22,45,50,50,28,-24] : [12,52,74,38,26,-20];
    const F = [[x,y],[x+w,y],[x+w,y+hh],[x,y+hh]], B = F.map(([px,py])=>[px+dx,py+dy]);
    b = poly([F[0],F[1],B[1],B[0]],'vfill') + poly([F[1],B[1],B[2],F[2]],'vshape side') + poly(F,'vshape') +
      L(B[3][0],B[3][1],B[0][0],B[0][1],1) + L(B[3][0],B[3][1],B[2][0],B[2][1],1) + L(B[3][0],B[3][1],F[3][0],F[3][1],1);
  } else if(k==='cyl'){
    b = `<path d="M22 28 L22 88 A38 10 0 0 0 98 88 L98 28" class="vshape"/><ellipse cx="60" cy="28" rx="38" ry="10" class="vfill"/><path d="M22 88 A38 10 0 0 1 98 88" class="vline dash" fill="none"/>`;
  } else if(k==='sphere'){
    b = `<circle cx="60" cy="56" r="42" class="vshape"/><path d="M18 56 A42 11 0 0 1 102 56" class="vline dash" fill="none"/><path d="M18 56 A42 11 0 0 0 102 56" class="vline" fill="none"/>`;
  } else if(k==='cone'){
    b = `<path d="M60 12 L22 90 A38 10 0 0 0 98 90 Z" class="vshape"/><path d="M22 90 A38 10 0 0 1 98 90" class="vline dash" fill="none"/>`;
  } else if(k==='pyr'){      // the square base b0 b1 b2 b3: b0-b1 and b1-b2 are seen; b3 is behind, with its three edges dashed
    const A=[60,12], b0=[18,92], b1=[78,92], b2=[104,72], b3=[44,72];
    b = poly([A,b0,b1],'vshape') + poly([A,b1,b2],'vshape side') + L(A[0],A[1],b3[0],b3[1],1) + L(b3[0],b3[1],b0[0],b0[1],1) + L(b3[0],b3[1],b2[0],b2[1],1);
  }
  return `<svg class="vsvg" viewBox="0 0 120 104" width="150" height="130">${b}</svg>`;
}
/* an L shape: a rectangle A×B with the top-right corner a×b cut out; on a grid, or with four sides labelled (cm) */
function lshapeSVG(A, B, a, b, o){
  o = o || {};
  const sc = Math.min(170/A, 110/B, o.grid ? 24 : 40), x0 = (260 - A*sc)/2, y0 = 20, X = v => (x0+v*sc).toFixed(1), Y = v => (y0+v*sc).toFixed(1);
  const pts = [[0,0],[A-a,0],[A-a,b],[A,b],[A,B],[0,B]].map(([x,y])=>`${X(x)},${Y(y)}`).join(' ');
  let g = '';
  if(o.grid) for(let i=0;i<A;i++) for(let j=0;j<B;j++) if(!(i>=A-a && j<b)) g += `<rect x="${X(i)}" y="${Y(j)}" width="${sc.toFixed(1)}" height="${sc.toFixed(1)}" fill="none" class="vgrid"/>`;
  const lab = o.grid ? '' : `<text x="${X(A/2)}" y="${(y0+B*sc+16).toFixed(1)}" text-anchor="middle" class="vlab">${A} ס״מ</text>`+
    `<text x="${(x0-24).toFixed(1)}" y="${(y0+B*sc/2+4).toFixed(1)}" text-anchor="middle" class="vlab">${B} ס״מ</text>`+
    `<text x="${X((A-a)/2)}" y="${(y0-6).toFixed(1)}" text-anchor="middle" class="vlab">${A-a} ס״מ</text>`+
    `<text x="${(x0+A*sc+24).toFixed(1)}" y="${(y0+(b+(B-b)/2)*sc+4).toFixed(1)}" text-anchor="middle" class="vlab">${B-b} ס״מ</text>`;
  return `<svg class="vsvg" viewBox="0 0 260 ${Math.round(B*sc+44)}" width="280"><polygon points="${pts}" class="vshape"/>${g}${lab}</svg>`;
}
/* a box built of unit cubes: a wide, b deep, c high; the cube lines are drawn on the three faces that show */
function boxCubesSVG(a, b, c){
  const u = Math.min(26, 150/(a+b*.6), 100/(c+b*.5)), dx = u*.6, dy = u*.45, W = a*u, H = c*u, DX = b*dx, DY = b*dy, x0 = (200-W-DX)/2, y0 = 8+DY;
  const f = v => v.toFixed(1), ln = (x1,y1,x2,y2) => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" class="vgrid"/>`;
  let g = '';
  for(let i=1;i<a;i++) g += ln(x0+i*u, y0, x0+i*u, y0+H) + ln(x0+i*u, y0, x0+i*u+DX, y0-DY);
  for(let j=1;j<c;j++) g += ln(x0, y0+j*u, x0+W, y0+j*u) + ln(x0+W, y0+j*u, x0+W+DX, y0+j*u-DY);
  for(let k=1;k<b;k++) g += ln(x0+k*dx, y0-k*dy, x0+W+k*dx, y0-k*dy) + ln(x0+W+k*dx, y0-k*dy, x0+W+k*dx, y0+H-k*dy);
  const P = pts => pts.map(([x,y])=>`${f(x)},${f(y)}`).join(' ');
  return `<svg class="vsvg" viewBox="0 0 200 ${Math.round(y0+H+8)}" width="220"><polygon points="${P([[x0,y0],[x0+W,y0],[x0+W+DX,y0-DY],[x0+DX,y0-DY]])}" class="vfill"/>`+
    `<polygon points="${P([[x0+W,y0],[x0+W+DX,y0-DY],[x0+W+DX,y0+H-DY],[x0+W,y0+H]])}" class="vshape side"/><rect x="${f(x0)}" y="${f(y0)}" width="${f(W)}" height="${f(H)}" class="vshape"/>${g}</svg>`;
}
/* an angle split in two by a ray: the whole (90 or 180) and the first part x (labelled), the second part "?" */
function splitSVG(total, x){
  const cx = 110, cy = 88, r = 76, P = d => [(cx+r*Math.cos(d*Math.PI/180)).toFixed(1), (cy-r*Math.sin(d*Math.PI/180)).toFixed(1)];
  const lab = (d, s, size) => { const k = size < (s==='?' ? 35 : 25) ? 94 : 44, q = [(cx+k*Math.cos(d*Math.PI/180)).toFixed(1), (cy-k*Math.sin(d*Math.PI/180)+4).toFixed(1)];      // (a narrow angle's label stands outside, past the ends of its rays)
     return `<text x="${q[0]}" y="${q[1]}" text-anchor="middle">${s}</text>`; };
  const ray = d => { const p = P(d); return `<line x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}" class="vline"/>`; };
  return `<svg class="vsvg" viewBox="0 0 220 100" width="250" height="114">${ray(0)}${ray(x)}${ray(total)}<circle cx="${cx}" cy="${cy}" r="2.5" class="vdot"/>${lab(x/2, x+'°', x)}${lab((x+total)/2, '?', total-x)}</svg>`;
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
/* side labels: text-anchor "middle", half a label width off the side ("start"/"end" flip in the RTL page and run back over the shape).
   The triangle is drawn from its real sides, the longest one at the bottom; a nearly flat triangle (3, 10, 12) is drawn a little higher, so it can be seen */
function triSides(a,b,c,u){
  const [B,l,r] = [Math.max(a,b,c), ...[a,b,c].sort((x,y)=>y-x).slice(1)], x = (B*B+l*l-r*r)/(2*B), hh = Math.sqrt(Math.max(0, l*l-x*x)), sc = Math.min(116/B, 74/hh);
  const W = B*sc, H = Math.max(26, hh*sc), x0 = (200-W)/2, y0 = 12+H, tx = x0+x*sc, ty = 12;
  // a side's label: outside, half its own width off the middle of the side
  const lab = (n, x1, y1, x2, y2) => { const w = String(n).length*3.5+10, dx = x2-x1, dy = y2-y1, L = Math.hypot(dx,dy), nx = dy/L, ny = -dx/L, k = 7+Math.abs(nx)*w;
    return `<text x="${((x1+x2)/2+nx*k).toFixed(1)}" y="${((y1+y2)/2+ny*k+4).toFixed(1)}" text-anchor="middle">${n} ${u}</text>`; };
  return `<svg class="vsvg" viewBox="0 0 200 ${Math.round(y0+20)}" width="270" height="${Math.round((y0+20)*1.35)}"><polygon points="${x0.toFixed(1)},${y0.toFixed(1)} ${(x0+W).toFixed(1)},${y0.toFixed(1)} ${tx.toFixed(1)},${ty}" class="vshape"/>
    <text x="100" y="${(y0+15).toFixed(1)}" text-anchor="middle">${B} ${u}</text>${lab(l, x0, y0, tx, ty)}${lab(r, tx, ty, x0+W, y0)}</svg>`;
}
function rectSVG(w, hh, o){
  o=o||{}; const sc = Math.min(180/w, 110/hh, 26), W=w*sc, H=hh*sc, x=(200-W)/2, y=8;
  let g=''; if(o.grid){ for(let i=1;i<w;i++) g+=`<line x1="${x+i*sc}" y1="${y}" x2="${x+i*sc}" y2="${y+H}" class="vgrid"/>`; for(let j=1;j<hh;j++) g+=`<line x1="${x}" y1="${y+j*sc}" x2="${x+W}" y2="${y+j*sc}" class="vgrid"/>`; }
  const lab = o.lab ? `<text x="${100}" y="${y+H+16}" text-anchor="middle" class="vlab">${o.lab[0]}</text><text x="${x+W+24}" y="${y+H/2+4}" text-anchor="middle" class="vlab">${o.lab[1]}</text>` : '';
  return `<svg class="vsvg" viewBox="0 0 240 ${H+30}" width="270" height="${Math.round((H+30)*270/240)}"><rect x="${x}" y="${y}" width="${W}" height="${H}" class="vshape"/>${g}${lab}</svg>`;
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
/* a sum of two fractions: each one on a bar of its own, side by side as in the sum, so the picture shows the two parts and not the answer */
function barSVG2(a, b, d){
  const w=132/d, bar = (n, x, cls) => { let s=''; for(let i=0;i<d;i++) s+=`<rect x="${(x+i*w).toFixed(1)}" y="4" width="${w.toFixed(1)}" height="36" class="${i<n?cls:'vshape'}"/>`; return s; };
  return `<svg class="vsvg" viewBox="0 0 300 44" width="300" height="44">${bar(a,4,'vfill')}<text x="150" y="31" text-anchor="middle" class="vplus">+</text>${bar(b,164,'vfill two')}</svg>`;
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
/* a parallelogram or a triangle with its base and height, both drawn by the same scale (up to 1:3, with a note under it past that). The height is
   written beside its line; where the shape is too narrow for that, on a measure line beside the shape, between the base and the top */
function shapeArea(kind, b, hh){
  const k = Math.max(1/3, Math.min(3, b/hh)), note = Math.abs(k - b/hh) > .01, para = kind==='para', H = Math.min(80, 156/k), W = H*k, y = 10, y0 = y+H, sk = para ? H*.4 : W*.36;
  const x0 = (240-W-(para?sk:0))/2, hx = x0+sk, right = x0+W+(para?sk:0), f = v => +v.toFixed(1), ins = para ? W-sk/2 > 48 : W > 108, mx = right+12;
  const lab = `<text x="${f(ins ? hx+22 : mx+20)}" y="${f(ins && !para ? y0-H*.28 : y+H/2+4)}" text-anchor="middle">${hh} ס״מ</text>`;
  const side = ins ? '' : `<line x1="${f(hx)}" y1="${y}" x2="${f(mx)}" y2="${y}" class="vline dash thin"/><line x1="${f(x0+W)}" y1="${f(y0)}" x2="${f(mx)}" y2="${f(y0)}" class="vline dash thin"/><line x1="${f(mx)}" y1="${y}" x2="${f(mx)}" y2="${f(y0)}" class="vline"/>`;
  const pts = para ? `${f(x0)},${f(y0)} ${f(x0+W)},${f(y0)} ${f(right)},${y} ${f(hx)},${y}` : `${f(x0)},${f(y0)} ${f(x0+W)},${f(y0)} ${f(hx)},${y}`;
  const hgt = Math.round(y0+20+(note?16:0));
  return `<svg class="vsvg" viewBox="0 0 240 ${hgt}" width="270" height="${Math.round(hgt*1.125)}"><polygon points="${pts}" class="vshape"/><line x1="${f(hx)}" y1="${y}" x2="${f(hx)}" y2="${f(y0)}" class="vline dash"/>`+
    `<path d="M${f(hx)} ${f(y0-8)} h8 v8" class="vmark"/>${side}<text x="${f(x0+W/2)}" y="${f(y0+15)}" text-anchor="middle">${b} ס״מ</text>${lab}${note?`<text x="120" y="${f(y0+31)}" text-anchor="middle" class="vnote">הציור לא בקנה מידה</text>`:''}</svg>`;
}
function circleSVG(lbl){ return `<svg class="vsvg" viewBox="0 0 100 100" width="150" height="150"><circle cx="50" cy="50" r="40" class="vshape"/><line x1="50" y1="50" x2="90" y2="50" class="vline"/><circle cx="50" cy="50" r="2.5" class="vdot"/><text x="70" y="44" text-anchor="middle">${lbl}</text></svg>`; }
/* a box: its length, width (going back) and height, drawn by one scale; a very thin side is drawn a little thicker, so it can be seen */
function boxSVG(a,b,c){
  const sc = Math.min(92/(a+b*.5), 80/(c+b*.42)), W = Math.max(24,a*sc), H = Math.max(20,c*sc), D = Math.max(16,b*sc*.5), E = D*.84, x = (160-W-D)/2, y = 8+E, f = v => +v.toFixed(1), h = Math.round(y+H+22);
  return `<svg class="vsvg" viewBox="0 0 160 ${h}" width="220" height="${Math.round(h*1.375)}"><polygon points="${f(x)},${f(y)} ${f(x+W)},${f(y)} ${f(x+W)},${f(y+H)} ${f(x)},${f(y+H)}" class="vshape"/><polygon points="${f(x)},${f(y)} ${f(x+D)},${f(y-E)} ${f(x+W+D)},${f(y-E)} ${f(x+W)},${f(y)}" class="vfill"/><polygon points="${f(x+W)},${f(y)} ${f(x+W+D)},${f(y-E)} ${f(x+W+D)},${f(y+H-E)} ${f(x+W)},${f(y+H)}" class="vshape side"/>
    <text x="${f(x+W/2)}" y="${f(y+H+15)}" text-anchor="middle">${a}</text><text x="${f(x+W+D/2+9)}" y="${f(y+H-E/2+11)}" text-anchor="middle">${b}</text><text x="${f(x-11)}" y="${f(y+H/2+4)}" text-anchor="middle">${c}</text></svg>`;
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
  const t=R(1,9), o=R(0,9), n=t*10+o, T=`${t} עשרות`;
  if(l===1) return num('כמה קוביות יש בסך הכול?', null, n, {vis:visBlocks(t,o), hint:'כל מוט הוא 10 קוביות. סופרים את המוטות בקפיצות של 10, ואז מוסיפים את הבודדות.', sol:[`${T} = ${t*10}`].concat(o ? [`${t*10} + ${o} = ${n}`] : [])});
  if(l===2) return num(`כמה עשרות יש במספר ${n}?`, null, t, {hint:'במספר דו-ספרתי, ספרת העשרות היא הספרה השמאלית.', sol:[`${n} = ${T} ו-${o} אחדות`]});
  return num(`${T} ו-${o} אחדות. איזה מספר זה?`, null, n, {vis:visBlocks(t,o), hint:'כל עשרת היא 10.', sol:[o ? `${t*10} + ${o} = ${n}` : `${T} = ${n}`]});
});
skill('g1.nl','ישר המספרים','📏', l=>{
  const steps = n => n===1 ? '1 נמצא צעד אחד אחרי 0' : `${n} נמצא ${n} צעדים אחרי 0`;
  if(l===1){ const n=R(1,9); return nlP(`איפה נמצא ${n}? ${G('גע','געי')} בישר`, {min:0,max:10,step:1,labels:[0,5,10],snap:1,tol:0}, n, {hint:'כל קו קטן הוא צעד של 1. מתחילים מ-0 וסופרים קווים.', sol:[steps(n)]}); }
  if(l===2){ const n=R(1,19); return nlP(`איפה נמצא ${n}? ${G('גע','געי')} בישר`, {min:0,max:20,step:1,labels:[0,10,20],snap:1,tol:0}, n, {hint:'10 נמצא באמצע. כל קו הוא 1.', sol:[steps(n)]}); }
  const n=R(3,97); return nlP(`איפה נמצא ${n}? ${G('גע','געי')} בישר`, {min:0,max:100,step:10,labels:[0,50,100],snap:1,tol:4}, n, {hint:'כל קו הוא 10. מוצאים קודם את העשרת הקרובה.', sol:[n%10 ? `${n} נמצא בין ${Math.floor(n/10)*10} ל-${Math.floor(n/10)*10+10}` : `${n} נמצא בדיוק על הקו של ${n}`]});
});
skill('g1.add10','חיבור וחיסור עד 10','➕', l=>{
  if(l===1){ const a=R(1,8), b=R(1,10-a); return num('כמה זה?', `${a} + ${b} = ?`, a+b, {vis:visDots(a,b,'🍎',0,'🍏'), hint:`מתחילים מ-${Math.max(a,b)} וסופרים עוד ${Math.min(a,b)}.`, sol:[`${a} + ${b} = ${a+b}`]}); }
  if(l===2){ const a=R(3,10), b=R(1,a); return num('כמה זה?', `${a} − ${b} = ?`, a-b, {vis:visDots(a,0,'🍎',b,'🍎'), hint:`מתחילים מ-${a} וסופרים ${b} אחורה.`, sol:[`${a} − ${b} = ${a-b}`]}); }
  const c=R(5,10), a=R(1,c-1); return num('איזה מספר חסר?', `${a} + ? = ${c}`, c-a, {hint:`כמה צריך להוסיף ל-${a} כדי להגיע ל-${c}? סופרים מ-${a} עד ${c}.`, sol:[`${c} − ${a} = ${c-a}`, `${a} + ${c-a} = ${c}`]});
});
skill('g1.add20','חיבור וחיסור עד 20','➕', l=>{
  if(l===1){
    if(Math.random()<.5){ const o=R(1,7), b=R(1,9-o); return num('כמה זה?', `${10+o} + ${b} = ?`, 10+o+b, {hint:'מחברים רק את האחדות. העשר נשאר.', sol:[`${o} + ${b} = ${o+b}`, `10 + ${o+b} = ${10+o+b}`]}); }
    const o=R(3,9), b=R(1,o); return num('כמה זה?', `${10+o} − ${b} = ?`, 10+o-b, {hint:'מחסירים רק מהאחדות. העשר נשאר.', sol:[`${o} − ${b} = ${o-b}`, o>b ? `10 + ${o-b} = ${10+o-b}` : 'נשאר רק העשר: 10']});
  }
  if(l===2){ const a=R(3,9), b=a+pick([0,0,1]);
    return num('כמה זה?', `${a} + ${b} = ?`, a+b, {hint: a===b ? `כפולים: מספר ועוד אותו מספר. למשל ${a===5 ? '6 + 6 = 12' : '5 + 5 = 10'}.` : `קודם ${a} + ${a} = ${2*a}, ואז עוד 1.`, sol: a===b ? [`${a} + ${a} = ${2*a}`] : [`${a} + ${a} = ${2*a}`, `${2*a} + 1 = ${a+b}`]}); }
  if(Math.random()<.5){ const a=R(6,9), r=10-a, b=R(r+1,9); return num('כמה זה?', `${a} + ${b} = ?`, a+b, {hint:`משלימים ל-10: ל-${a} חסר ${r} כדי להגיע ל-10.`, sol:[`${a} + ${r} = 10`, `10 + ${b-r} = ${a+b}`]}); }
  const a=R(11,18), o=a-10, b=R(o+1,9); return num('כמה זה?', `${a} − ${b} = ?`, a-b, {hint:`יורדים קודם ל-10: ${a} − ${o} = 10, ואז ממשיכים.`, sol:[`${a} − ${o} = 10`, `10 − ${b-o} = ${a-b}`]});
});
skill('g1.tens','עשרות שלמות','🔟', l=>{
  const T = n => `${n} עשרות`;
  if(l===1){ const a=R(1,8), b=R(1,9-a); return num('כמה זה?', `${a*10} + ${b*10} = ?`, (a+b)*10, {hint:`${T(a)} ועוד ${T(b)}. ${a} ועוד ${b} זה כמה?`, sol:[`${a} + ${b} = ${a+b}`, `${a*10} + ${b*10} = ${(a+b)*10}`]}); }
  if(l===2){ const a=R(3,10), b=R(1,a); return num('כמה זה?', `${a*10} − ${b*10} = ?`, (a-b)*10, {hint:`${T(a)} פחות ${T(b)}.`, sol:[`${a} − ${b} = ${a-b}`, `${a*10} − ${b*10} = ${(a-b)*10}`]}); }
  const c=R(5,10), a=R(1,c-1); return num('איזה מספר חסר?', `${a*10} + ? = ${c*10}`, (c-a)*10, {hint:'חושבים בעשרות: כמה עשרות חסרות?', sol:[`${c*10} − ${a*10} = ${(c-a)*10}`]});
});
skill('g1.word','שאלות סיפור','📖', l=>{
  const top = l===1?10:20, k = kid(), it = pick([['תפוחים','🍎'],['כדורים','⚽'],['מדבקות','⭐'],['עפרונות','✏️'],['סוכריות','🍬']]);
  const kind = l===3 ? 'missing' : pick(['add','sub','combine']);
  if(kind==='add'){ const a=R(2,top-2), b=R(1,top-a); return num(`ל${k.n} יש ${a} ${it[0]}. ${k.f?'היא קיבלה':'הוא קיבל'} עוד ${N(b, it[0])}. כמה ${it[0]} יש ל${k.n} עכשיו?`, null, a+b, {vis: l===1?visDots(a,b,it[1]):null, hint:'"קיבל עוד" — מוסיפים. זה תרגיל חיבור.', sol:['בסוף יש יותר ממה שהיה, אז מחברים.', `${a} + ${b} = ${a+b}`]}); }
  if(kind==='sub'){ const a=R(3,top), b=R(1,a-1); return num(`ל${k.n} היו ${a} ${it[0]}. ${k.f?'היא נתנה':'הוא נתן'} לחברים ${N(b, it[0])}. כמה ${it[0]} נשארו ל${k.f?'ה':'ו'}?`, null, a-b, {vis: l===1?visDots(a,0,it[1],b):null, hint:'"נתן" — יורד. זה תרגיל חיסור.', sol:['בסוף יש פחות ממה שהיה, אז מחסירים.', `${a} − ${b} = ${a-b}`]}); }
  if(kind==='combine'){ const a=R(2,top-2), b=R(2,top-a); return num(`בגינה יש ${a} ציפורים ו-${b} פרפרים. כמה בעלי חיים יש בגינה?`, null, a+b, {of:'בעלי חיים', vis: l===1?visEmoji(a,'🐦',b,'🦋'):null, hint:'מחברים את שתי הקבוצות.', sol:['סופרים את כולם ביחד, אז מחברים.', `${a} + ${b} = ${a+b}`]}); }
  const a=R(3,12), b=R(2,top-a); return num(`ל${k.n} היו ${a} ${it[0]}. אחרי ש${k.f?'קיבלה':'קיבל'} עוד, יש ל${k.f?'ה':'ו'} ${N(a+b, it[0])}. כמה ${k.f?'היא קיבלה':'הוא קיבל'}?`, null, b, {of:it[0], hint:`כמה חסר מ-${a} עד ${a+b}?`, sol:[`בהתחלה היו ${N(a, it[0])}, ובסוף יש ${N(a+b, it[0])}. ההפרש הוא מה שנוסף.`, `${a+b} − ${a} = ${b}`, `${a} + ${b} = ${a+b}`]});
});
skill('g1.shape','צורות','🔺', l=>{
  if(l<3){ const n = l===1?R(3,5):R(5,8); return num('כמה קודקודים (פינות) יש לצורה?', null, n, {vis:polySVG(n), hint:'קודקוד הוא פינה. סופרים את הפינות ומסמנים באצבע כדי לא לספור פעמיים.', sol:[`לצורה יש ${n} קודקודים ו-${n} צלעות`]}); }
  const others = shuffle(['circle','open','curve']).slice(0,2);
  return mcP('איזו צורה היא מצולע?', [polySVG(R(3,6)), ...others.map(shapeSVG)], {hint:'מצולע הוא צורה סגורה שכל הצלעות שלה ישרות.', sol:['מצולע: צורה סגורה, וכל הצלעות ישרות'], pics:true});
});
skill('g1.len','אורך','📏', l=>{
  if(l===1){ const k=R(3,9); return num('העיפרון ארוך כמו כמה ריבועים?', null, k, {vis:unitsSVG(k), unit:'ריבועים', hint:'סופרים את הריבועים מתחת לעיפרון, מקצה אחד עד הקצה השני.', sol:[`העיפרון ארוך כמו ${k} ריבועים`]}); }
  if(l===2){ const n=R(2,12); return num('מה האורך של הפס?', null, n, {vis:rulerSVG(0,n), unit:'ס״מ', hint:'הפס מתחיל ב-0. המספר בסוף הפס הוא האורך.', sol:[`הפס מתחיל ב-0 ונגמר ב-${n}`, `האורך: ${n} ס״מ`]}); }
  const a=R(1,5), n=R(2,8), b=a+n;
  return num('מה האורך של הפס?', null, n, {vis:rulerSVG(a,b), unit:'ס״מ', hint:`הפס לא מתחיל ב-0. סופרים כמה ס״מ יש מ-${a} עד ${b}.`, sol:[`הפס מתחיל ב-${a} ונגמר ב-${b}`, `${b} − ${a} = ${n}`]});
});
skill('g1.clock','שעון','🕐', l=>{
  if(l===1){ const hh=R(1,12), o=shuffle([...Array(12).keys()].map(i=>i+1).filter(x=>x!==hh)).slice(0,2);
    return mcP('מה השעה?', [tm(hh,0), ...o.map(x=>tm(x,0))], {vis:clockSVG(hh,0), hint:'המחוג הקצר מראה את השעה. כשהמחוג הארוך והאדום על 12, זו שעה עגולה.', sol:[hh===12 ? 'שני המחוגים על 12' : `המחוג הקצר על ${hh}, והארוך על 12`, `השעה ${tm(hh,0)}`]}); }
  if(l===2){ // which clock shows the time: the right one, the same numbers with the hands swapped, and another whole hour
    const hh=R(1,11), other=pick([...Array(12).keys()].map(i=>i+1).filter(x=>x!==hh));
    return mcP(`איזה שעון מראה את השעה ${tm(hh,0)}?`, [clockSVG(hh,0), clockSVG(12,hh*5), clockSVG(other,0)], {pics:true, hint:'בשעה עגולה המחוג הארוך והאדום על 12, והמחוג הקצר על השעה.', sol:[`המחוג הקצר על ${hh}`, 'והמחוג הארוך והאדום על 12']}); }
  // in whole hours, never past 12 (grade 1)
  const k=R(1,3), h0=R(1,12-k), e=h0+k, o=[e+1, e-1, e+2, e-2].filter(x=>x>=1 && x<=12 && x!==e).slice(0,2);
  return mcP(`השעה עכשיו ${tm(h0,0)}. מה תהיה השעה בעוד ${hrs(k)}?`, [tm(e,0), ...o.map(x=>tm(x,0))], {vis:clockSVG(h0,0), hint:'מזיזים את המחוג הקצר קדימה: כל מספר בשעון הוא עוד שעה.', sol:[`סופרים ${hrs(k)} קדימה: ${[...Array(k)].map((_,i)=>tm(h0+i+1,0)).join(', ')}`, `השעה תהיה ${tm(e,0)}`]});
});
/* new: before and after (grade 1, "מושגי זמן"): the order of a day, the days of the week, yesterday and tomorrow */
const DAY_EV = ['🌅 קמים בבוקר','🥣 אוכלים ארוחת בוקר','🎒 הולכים לבית הספר','🍽️ אוכלים ארוחת צהריים','🍲 אוכלים ארוחת ערב','🛏️ הולכים לישון'];
skill('g1.day','לפני ואחרי','📆', l=>{
  const W = WEEKDAYS, at = d => W[(d+7)%7];
  if(l===1){ let i, j; do{ i=R(0,5); j=R(0,5); } while(Math.abs(i-j)<2);      // two steps apart at least: the order is never in doubt
    const a=Math.min(i,j), b=Math.max(i,j), first=Math.random()<.5;
    return mcP(first ? 'מה עושים קודם?' : 'מה עושים מאוחר יותר?', first ? [DAY_EV[a], DAY_EV[b]] : [DAY_EV[b], DAY_EV[a]], {hint:'חושבים על היום שלנו: מה עושים בבוקר, ומה בערב?', sol:[`קודם ${DAY_EV[a]}`, `ואחר כך ${DAY_EV[b]}`]}); }
  const i=R(0,6), fwd=Math.random()<.5, j=fwd?i+1:i-1;
  if(l===2) return mcP(`איזה יום בא ${fwd?'אחרי':'לפני'} יום ${W[i]}?`, [`יום ${at(j)}`, `יום ${at(fwd?i-1:i+1)}`, `יום ${at(fwd?i+2:i-2)}`],
    {hint:'ימי השבוע לפי הסדר: ראשון, שני, שלישי, רביעי, חמישי, שישי, שבת. אחרי שבת שוב ראשון.', sol:[`${at(i-1)}, ${W[i]}, ${at(i+1)}`, `${fwd?'אחרי':'לפני'} יום ${W[i]} בא יום ${at(j)}`]});
  return mcP(`היום יום ${W[i]}. איזה יום ${fwd?'יהיה מחר':'היה אתמול'}?`, [`יום ${at(j)}`, `יום ${at(fwd?i-1:i+1)}`, `יום ${W[i]}`],
    {hint:'מחר בא אחרי היום. אתמול היה לפני היום.', sol:[`אתמול יום ${at(i-1)}, היום יום ${W[i]}, מחר יום ${at(i+1)}`]});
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
  const m=R(1,9), t=R(0,9), o=R(0,9), n=m*100+t*10+o, Mw=`${m} מאות`, Tw=`${t} עשרות`;
  if(l===1){ const parts=[m*100, t*10, o].filter(Boolean); return num(`${Mw}, ${Tw} ו-${o} אחדות. איזה מספר זה?`, null, n, {hint:'כותבים משמאל לימין: מאות, עשרות, אחדות.', sol:[parts.length>1 ? `${parts.join(' + ')} = ${n}` : `${Mw} = ${n}`]}); }
  if(l===2){ const which=pick([['המאות',m],['העשרות',t],['האחדות',o]]); return num(`מהי ספרת ${which[0]} במספר ${n}?`, null, which[1], {hint:'במספר תלת-ספרתי: מאות משמאל, אחר כך עשרות, ואחדות מימין.', sol:[`${n}: ${Mw}, ${Tw}, ${o} אחדות`]}); }
  const tt=R(3,9), oo=R(0,9), nn=tt*10+oo, k=R(1,2), j=tt-k;
  return num(`${nn} הם ${j} עשרות ועוד כמה אחדות?`, null, oo+10*k, {hint:`${j} עשרות הן ${j*10}. כמה חסר עד ${nn}?`, sol:[`${j*10} + ${oo+10*k} = ${nn}`]});
});
skill('g2.order','השוואת מספרים עד 1000','⚖️', l=>{
  let a,b;
  if(l===1){ a=R(10,99); do{ b=R(10,99); } while(b===a); }      // two different numbers (level 3 has its own "=" item)
  else if(l===2){ a=R(100,999); do{ b=R(100,999); } while(b===a); }
  else { const d=[R(1,9),R(0,9),R(0,9)]; a=d[0]*100+d[1]*10+d[2];
    if(Math.random()<1/6) b=a;      // now and then the same number, for "="
    else { const c=[d[0]*100+d[2]*10+d[1], d[1]*100+d[0]*10+d[2]].filter(x=>x>=100 && x!==a); b = c.length ? pick(c) : (a<990 ? a+10 : a-10); } }   // the same digits in another order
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
  const n = l===1 ? R(1,20) : l===2 ? R(10,100) : R(1,10)===1 ? 0 : R(100,999);      // 0 is even: now and then
  const ev = n%2===0;
  return mcP(`המספר ${n} הוא...`, ev?['זוגי','אי-זוגי']:['אי-זוגי','זוגי'], {hint:'מסתכלים רק על ספרת האחדות: 0, 2, 4, 6, 8 — זוגי.', sol:[`ספרת האחדות היא ${n%10}, ולכן ${n} ${ev?'זוגי':'אי-זוגי'}`]});
});
skill('g2.as100','חיבור וחיסור עד 100','➕', l=>{
  const add = Math.random()<.5;
  if(l===1){ if(add){ const a=R(1,7)*10+R(0,4), b=R(1,8-Math.floor(a/10))*10+R(0,5), t=Math.floor(b/10)*10; return num('כמה זה?', `${a} + ${b} = ?`, a+b, {hint:'מחברים עשרות עם עשרות ואחדות עם אחדות.', sol:[`${a} + ${t} = ${a+t}`].concat(b%10 ? [`${a+t} + ${b%10} = ${a+b}`] : [])}); }
    const a=R(3,9)*10+R(5,9), b=R(1,Math.floor(a/10)-1)*10+R(0,a%10), t=Math.floor(b/10)*10; return num('כמה זה?', `${a} − ${b} = ?`, a-b, {hint:'מחסירים עשרות מעשרות ואחדות מאחדות.', sol:[`${a} − ${t} = ${a-t}`].concat(b%10 ? [`${a-t} − ${b%10} = ${a-b}`] : [])}); }
  if(l===2){ if(add){ const a=R(1,6)*10+R(5,9), b=R(1,8-Math.floor(a/10))*10+R(10-a%10,9); const t=Math.floor(b/10)*10; return num('כמה זה?', `${a} + ${b} = ?`, a+b, {hint:`מפרקים את ${b} לעשרות ואחדות: ${t} ו-${b%10}.`, sol:[`${a} + ${t} = ${a+t}`, `${a+t} + ${b%10} = ${a+b}`]}); }
    const a=R(4,9)*10+R(0,4), b=R(1,Math.floor(a/10)-2)*10+R(a%10+1,9); const t=Math.floor(b/10)*10; return num('כמה זה?', `${a} − ${b} = ?`, a-b, {hint:`מחסירים קודם ${t}, ואחר כך ${b%10}.`, sol:[`${a} − ${t} = ${a-t}`, `${a-t} − ${b%10} = ${a-b}`]}); }
  const c=R(40,99), b=R(11,c-10); return num('איזה מספר חסר?', `? + ${b} = ${c}`, c-b, {hint:'מספר חסר בחיבור = מחסירים.', sol:[`${c} − ${b} = ${c-b}`, `${c-b} + ${b} = ${c}`]});
});
skill('g2.col','חיבור וחיסור במאונך','🧮', l=>{
  // up to 100. Level 1: no carrying and no borrowing; level 2: the ones make 10 or more; level 3: the ones are not enough
  const [x,y] = [R(1,8), R(2,9)], plus = l===2 || (l===1 && Math.random()<.5);
  if(plus){ const o = l===1 ? [x,R(1,9-x)] : [y,R(10-y,9)], t = R(1,7), u = R(1,8-t); return colP(t*10+o[0], u*10+o[1], '+', {hint:'מתחילים מהאחדות (מימין). כשיוצא 10 או יותר — מעבירים 1 לעשרות.'}); }
  const o = l===1 ? [y,R(1,y)] : [x,R(x+1,9)], t = R(2,9), u = R(1,t-1); return colP(t*10+o[0], u*10+o[1], '−', {hint:'מתחילים מהאחדות. כשאי אפשר להחסיר — פורטים 10 אחדות מהעשרות.'});
});
skill('g2.noCalc','השוואה בלי לחשב','🧠', l=>{
  const a=R(20,80);
  const other = (b,top) => { let c; do{ c=R(1,top); } while(c===b); return c; };   // never the same exercise on both sides
  if(l===1){ const b=R(1,20), c=other(b,20); return cmpP('איזה סימן מתאים? אפשר בלי לחשב!', `${a} + ${b}`, `${a} + ${c}`, a+b, a+c, {hint:'המספר הראשון זהה בשני הצדדים. מה שונה?'}); }
  if(l===2){ const b=R(1,15), c=other(b,15); return cmpP('איזה סימן מתאים? אפשר בלי לחשב!', `${a} − ${b}`, `${a} − ${c}`, a-b, a-c, {hint:'כשמורידים יותר — נשאר פחות!'}); }
  const b=R(4,19), k=pick([0,1,2,2]);      // "=" half the time (the order swapped, or the same up and down), "<" and ">" a quarter each
  if(k===0) return cmpP('איזה סימן מתאים? אפשר בלי לחשב!', `${a} + ${b}`, `${b} + ${a}`, 1, 1, {hint:'בחיבור אפשר להחליף את הסדר.'});
  const up = pick([1,2]), down = k===1 ? up : pick([1,2,3].filter(x=>x!==up)), s = pick([1,-1]);   // one number goes up, the other down: by the same or not; either one may go up
  return cmpP('איזה סימן מתאים? אפשר בלי לחשב!', `${a} + ${b}`, `${a+s*up} + ${b-s*down}`, a+b, a+b+s*(up-down), {hint:'משווים כל מספר למספר שמולו: בכמה הוא גדל, ובכמה הוא קטן?'});
});
skill('g2.mul','כפל ב-2, 4, 5, 10','✖️', l=>{
  const f = l===1 ? pick([2,10]) : pick([5,4]), b=R(1,10);
  if(l<3){ const [x,y] = Math.random()<.5?[b,f]:[f,b];
    return num('כמה זה?', `${x} × ${y} = ?`, f*b, {vis: f*b<=40 ? arraySVG(Math.min(x,y), Math.max(x,y)) : null, hint:`כפל הוא חיבור חוזר: ${amount(b,'פעם אחת','פעמים')} ${f}. אפשר לספור בקפיצות של ${f}.`, sol:[`${Array.from({length:Math.min(b,6)},(_,i)=>f*(i+1)).join(', ')}${b>6?', ...':''}`, `${x} × ${y} = ${f*b}`]}); }
  const F=pick([2,4,5,10]); return num('איזה מספר חסר?', `? × ${F} = ${F*b}`, b, {hint:`סופרים בקפיצות של ${F} עד ${F*b}. כמה קפיצות?`, sol:[`${b} × ${F} = ${F*b}`]});
});
skill('g2.div','חילוק','➗', l=>{
  const k=pick([2,4,5,10]), q=R(1,10), n=k*q;
  if(l===1){ const kk=pick([2,5,10]), qq=R(1,10); return num(`${kk*qq} ממתקים מחלקים שווה בשווה ל-${kk} ילדים. כמה ממתקים מקבל כל ילד?`, null, qq, {hint:`חושבים בכפל: ? × ${kk} = ${kk*qq}.`, sol:[`${kk*qq} : ${kk} = ${qq}`, `${qq} × ${kk} = ${kk*qq}`]}); }
  if(l===2) return num('כמה זה?', `${n} : ${k} = ?`, q, {hint:`כמה פעמים ${k} נכנס ב-${n}? או: ? × ${k} = ${n}.`, sol:[`${q} × ${k} = ${n}`, `${n} : ${k} = ${q}`]});
  return num(`יש ${n} עוגיות. בכל שקית שמים ${k} עוגיות. כמה שקיות צריך?`, null, q, {hint:`כמה קבוצות של ${k} יש ב-${n}?`, sol:[`${n} : ${k} = ${q}`]});
});
skill('g2.wordCmp','בכמה יותר?','📊', l=>{
  const a=kid(), b=kid(); if(b.n===a.n) b.n = a.f ? (a.n==='מאיה'?'נועה':'מאיה') : (a.n==='נועם'?'רון':'נועם');      // two kids, two names
  let x,y; if(l===1){ x=R(11,48); y=x+R(1,4)*10+R(0,9-x%10); } else { x=R(12,60); y=x+R(8,38); }
  if(l<3) return num(`ל${a.n} יש ${x} מדבקות, ול${b.n} יש ${N(y, 'מדבקות')}. בכמה מדבקות יש ל${b.n} יותר?`, null, y-x, {vis:barModel([{label:a.n,v:x,show:x},{label:b.n,v:y,show:y}]), hint:'"בכמה יותר" = ההפרש. מחסירים את הקטן מהגדול.', sol:[`${y} − ${x} = ${y-x}`]});
  const d=R(8,30); y=R(d+15,95);
  return num(`ל${b.n} יש ${y} מדבקות. ל${a.n} יש ${N(d, 'מדבקות')} פחות. כמה מדבקות יש ל${a.n}?`, null, y-d, {vis:barModel([{label:b.n,v:y,show:y},{label:a.n,v:y-d,show:'?'}]), hint:`"פחות" — מחסירים ${d} מ-${y}.`, sol:[`${y} − ${d} = ${y-d}`]});
});
skill('g2.len','אורך והיקף','📏', l=>{   // the levels in a new order: perimeters first, metres to centimetres last
  if(l===1){ const a=R(3,12), b=R(3,12), c=R(Math.max(3,Math.abs(a-b)+1), Math.min(15,a+b-1)); return num('מה ההיקף של המשולש?', null, a+b+c, {vis:triSides(a,b,c,'ס״מ'), unit:'ס״מ', hint:'היקף = כל הצלעות ביחד.', sol:[`${a} + ${b} + ${c} = ${a+b+c}`]}); }
  if(l===2){ const w=R(3,12); let hh; do{ hh=R(2,9); } while(hh===w); return num('מה ההיקף של המלבן?', null, 2*(w+hh), {vis:rectSVG(w,hh,{lab:[`${w} ס״מ`,`${hh} ס״מ`]}), unit:'ס״מ', hint:'במלבן יש 2 צלעות ארוכות ו-2 קצרות. מחברים את כולן.', sol:[`${w} + ${hh} + ${w} + ${hh} = ${2*(w+hh)}`]}); }
  const c=pick([0,R(5,95)]), m=c ? R(1,5) : R(2,5);      // "1 מ׳ = כמה ס״מ?" would be answered by the hint itself
  return num(c?`${m} מ׳ ו-${c} ס״מ. כמה ס״מ זה?`:`${m} מ׳ = כמה ס״מ?`, null, m*100+c, {unit:'ס״מ', hint:'מטר אחד = 100 סנטימטרים.', sol:[m===1 ? 'מטר אחד = 100 ס״מ' : `${m} מ׳ = ${m*100} ס״מ`].concat(c?[`${m*100} + ${c} = ${m*100+c}`]:[])});
});
skill('g2.solid','גופים','🧊', l=>{
  const NM = {cube:'קובייה', box:'תיבה', cyl:'גליל', sphere:'כדור', cone:'חרוט', pyr:'פירמידה'}, THIS = {cube:'זו', box:'זו', cyl:'זה', sphere:'זה', cone:'זה', pyr:'זו'};   // זו קובייה, זה גליל
  const WHY = {cube:'6 פאות, וכולן ריבועים', box:'6 פאות, וכולן מלבנים', cyl:'שני בסיסים עגולים, והוא יכול להתגלגל', sphere:'עגול מכל הצדדים, בלי פאות ובלי קודקודים', cone:'בסיס עגול אחד וקודקוד אחד', pyr:'בסיס, ומשולשים שנפגשים בקודקוד אחד למעלה'};
  if(l===1){ const k=pick(Object.keys(NM)), pool=Object.keys(NM).filter(x=>x!==k && !(k==='cube' && x==='box'));   // a cube is a box too: never both
    return mcP('איזה גוף זה?', [NM[k], ...shuffle(pool).slice(0,2).map(x=>NM[x])], {vis:solidSVG(k), hint:'מסתכלים על הגוף: יש לו פאות שטוחות? חלק עגול? קודקודים?', sol:[`${THIS[k]} ${NM[k]}: ${WHY[k]}`]}); }
  if(l===2){ const k=pick(['cube','box','pyr']), w=pick(['f','v','e']);
    const N = {cube:{f:6,v:8,e:12}, box:{f:6,v:8,e:12}, pyr:{f:5,v:5,e:8}}[k][w], to = {cube:'לקובייה', box:'לתיבה', pyr:'לפירמידה'}[k];
    const word = {f:'פאות', v:'קודקודים', e:'מקצועות'}[w];
    const how = { f: k==='pyr' ? 'הבסיס הריבועי ו-4 משולשים' : 'למעלה, למטה, מקדימה, מאחור, ימין ושמאל',
                  v: k==='pyr' ? '4 בבסיס ואחד למעלה' : '4 למעלה ו-4 למטה',
                  e: k==='pyr' ? '4 בבסיס ו-4 שעולים למעלה' : '4 למעלה, 4 למטה ו-4 עומדים' }[w];
    const hint = {f:'פאה היא צד שטוח של הגוף. סופרים גם את הפאות שמאחור.', v:'קודקוד הוא פינה של הגוף. סופרים גם את הפינות שמאחור.', e:'מקצוע הוא קו שבו שתי פאות נפגשות. סופרים גם את הקווים המקווקווים.'}[w];
    return num(`כמה ${word} יש ${to}?`, null, N, {vis:solidSVG(k), hint, sol:[`${to} ${N} ${word}: ${how}`]}); }
  const [q, a, d1, d2] = pick([
    ['לאיזה גוף אין אף קודקוד?', 'sphere', 'cube', 'pyr'],
    ['לאיזה גוף יש שני בסיסים עגולים?', 'cyl', 'cone', 'box'],
    ['לאיזה גוף יש בסיס עגול אחד וקודקוד אחד?', 'cone', 'cyl', 'sphere'],
    ['לאיזה גוף יש 6 פאות, וכולן ריבועים?', 'cube', 'pyr', 'cyl'],
    ['לאיזה גוף יש ריבוע ו-4 משולשים?', 'pyr', 'cube', 'cone'],
    ['לאיזה גוף יש 6 פאות, וכולן מלבנים?', 'box', 'pyr', 'cyl']]);
  return mcP(q, [NM[a], NM[d1], NM[d2]], {hint:'חושבים על כל גוף: יש לו פאות שטוחות? קודקודים? חלק עגול?', sol:[`${NM[a]}: ${WHY[a]}`]});
});
skill('g2.tri','משולשים וזווית ישרה','🔺', l=>{
  if(l===1){ const deg = pick([90, 90, R(6,13)*5, R(23,30)*5]), right = deg===90;
    return ynP('האם זו זווית ישרה?', right, {vis:angleBare(deg), hint:'זווית ישרה היא כמו פינה של דף. אפשר לבדוק עם פינה של דף.', sol:[right ? 'כן. זו זווית ישרה, כמו פינה של דף' : `לא. הזווית ${deg<90?'קטנה':'גדולה'} מפינה של דף`]}); }
  if(l===2){ const kind = pick(['eq','iso','scal']);
    let base, left, right;
    if(kind==='eq'){ base=left=right=R(3,9); }
    else if(kind==='iso'){ left=right=R(4,9); do{ base=R(2,Math.min(12,2*left-1)); } while(base===left); }
    else { do{ base=R(5,12); left=R(3,10); right=R(3,10); } while(new Set([base,left,right]).size<3 || left+right<=base || base+left<=right || base+right<=left); }
    const NM = {eq:'שווה צלעות', iso:'שווה שוקיים', scal:'שונה צלעות'}, why = {eq:'כל הצלעות שוות', iso:'שתי צלעות שוות', scal:'כל הצלעות שונות'};
    const opts = kind==='eq' ? [NM.eq, NM.scal] : kind==='iso' ? [NM.iso, NM.scal, NM.eq] : [NM.scal, NM.iso, NM.eq];   // an equilateral triangle is also isosceles: never both as choices
    return mcP('איזה משולש זה?', opts, {vis:triKindSVG(kind, base, left, right, 'ס״מ'), hint:'משווים את הצלעות: כולן שוות? רק שתיים שוות? כולן שונות?', sol:[`${why[kind]}: משולש ${NM[kind]}`]}); }
  if(Math.random()<.5){ const a=R(2,9); return num(`במשולש שווה צלעות כל צלע ${a} ס״מ. מה ההיקף?`, null, 3*a, {unit:'ס״מ', hint:'במשולש שווה צלעות שלוש הצלעות שוות.', sol:[`${a} + ${a} + ${a} = ${3*a}`]}); }
  const a=R(3,9); let b; do{ b=R(2,Math.min(12,2*a-1)); } while(b===a);      // base = leg would be equilateral
  return num(`במשולש שווה שוקיים כל שוק ${a} ס״מ, והבסיס ${b} ס״מ. מה ההיקף?`, null, 2*a+b, {unit:'ס״מ', hint:'במשולש שווה שוקיים שתי השוקיים שוות.', sol:[`${a} + ${a} + ${b} = ${2*a+b}`]});
});
skill('g2.time','שעה עגולה וחצי שעה','🕐', l=>{
  const hh=R(1,12), nx = hh===12 ? 1 : hh+1, pv = hh===1 ? 12 : hh-1;
  if(l===1){ const mm=pick([0,30]);   // whole or half hour on a clock with hands
    const w = shuffle([tm(nx,mm), tm(hh,(mm+30)%60), tm(pv,mm)]).filter(x=>x!==tm(hh,mm)).slice(0,2);
    return mcP('מה השעה?', [tm(hh,mm), ...w], {vis:clockSVG(hh,mm), hint:'המחוג הארוך והאדום על 12: שעה עגולה. על 6: וחצי (30 דקות).',
      sol: mm ? ['המחוג הארוך על 6: עברה חצי שעה (30 דקות)', `המחוג הקצר בין ${hh} ל-${nx}: השעה ${tm(hh,30)}`] : ['המחוג הארוך על 12: שעה עגולה', `המחוג הקצר על ${hh}: השעה ${tm(hh,0)}`]}); }
  if(l===2){ const mm=pick([0,30]);   // a digital clock, and the clock with hands that shows the same time
    const wrong = mm ? clockSVG(nx,30) : hh===12 ? clockSVG(1,0) : clockSVG(12, hh*5);      // half past: the hour after; whole hour: the hands swapped
    return mcP('איזה שעון מחוגים מראה את אותה שעה?', [clockSVG(hh,mm), wrong, clockSVG(hh,(mm+30)%60)], {vis:digitalSVG(tm(hh,mm)), pics:true,
      hint:'בשעון הדיגיטלי: לפני הנקודתיים השעות, אחרי הנקודתיים הדקות. 30 דקות = חצי שעה.',
      sol: mm ? [`${tm(hh,30)}: חצי שעה אחרי ${tm(hh,0)}`, `המחוג הארוך על 6, והמחוג הקצר בין ${hh} ל-${nx}`] : [`${tm(hh,0)}: שעה עגולה`, `המחוג הארוך על 12, והמחוג הקצר על ${hh}`]}); }
  const mm=pick([15,45,15,45,30]);   // quarter past and quarter to
  const w = shuffle([tm(hh,(mm+30)%60), tm(mm===45?nx:pv,mm), tm(mm/5, (hh*5)%60)]).filter(x=>x!==tm(hh,mm)).slice(0,2);
  return mcP('מה השעה?', [tm(hh,mm), ...w], {vis:clockSVG(hh,mm), hint:'המחוג הארוך והאדום על 3: ורבע (15 דקות). על 6: וחצי (30). על 9: עוד רבע שעה לשעה הבאה (45).',
    sol: mm===15 ? ['המחוג הארוך על 3: עברו 15 דקות', `המחוג הקצר אחרי ${hh}: השעה ${tm(hh,15)} (${hh} ורבע)`] :
         mm===45 ? ['המחוג הארוך על 9: עברו 45 דקות', `המחוג הקצר עוד לא הגיע ל-${nx}: השעה ${tm(hh,45)} (רבע ל-${nx})`] :
                   ['המחוג הארוך על 6: עברו 30 דקות', `המחוג הקצר בין ${hh} ל-${nx}: השעה ${tm(hh,30)} (${hh} וחצי)`]});
});
skill('g2.dur','כמה זמן עבר?','⏳', l=>{
  const ACT = [['הסרט',1,2],['החוג',1,2],['המשחק',1,2],['הטיול',2,4]];      // how long each one may last (all masculine: התחיל, נגמר, נמשך)
  if(l===1){ const [act,lo,hi]=pick(ACT), k=R(lo,hi), a=R(1,12-k), b=a+k;   // whole hours, not past 12; the answer in words: שעה, שעתיים, 3 שעות
    const o = shuffle([k+1, k-1, k+2].filter(x=>x>=1)).slice(0,2);
    return mcP(`${act} התחיל ב-${tm(a,0)} ונגמר ב-${tm(b,0)}. כמה זמן נמשך ${act}?`, [hrs(k), ...o.map(hrs)], {vis:twoClocks(a,0,b,0), hint:`סופרים שעות מ-${tm(a,0)} עד ${tm(b,0)}: כל מספר בשעון הוא עוד שעה.`, sol:[`${b} − ${a} = ${k}`, `${act} נמשך ${hrs(k)}`]}); }
  if(l===2){ const DUR = [[0,1,'חצי שעה'],[1,0,'שעה'],[1,1,'שעה וחצי'],[2,0,'שעתיים'],[2,1,'שעתיים וחצי']];
    const [act] = pick(ACT), [k,half,said] = pick(DUR);
    let a, sm; do{ a=R(1,10); sm=pick([0,30]); } while(a*60+sm+k*60+half*30 > 12*60+30);
    const end = a*60+sm+k*60+half*30, E = tm(Math.floor(end/60), end%60), mid = a*60+sm+k*60, M = tm(Math.floor(mid/60), mid%60);
    const steps = (k?[`מ-${tm(a,sm)} עד ${M}: ${hrs(k)}`]:[]).concat(half?[`מ-${M} עד ${E}: חצי שעה`]:[]);
    if(Math.random()<.5){ // how long: from one time to the other (the grade-2 program: durations in half hours)
      const near = DUR.filter(d=>d[2]!==said).sort((x,y)=>Math.abs(x[0]*2+x[1]-k*2-half)-Math.abs(y[0]*2+y[1]-k*2-half)).slice(0,2).map(d=>d[2]);
      return mcP(`${act} התחיל ב-${tm(a,sm)} ונגמר ב-${E}. כמה זמן נמשך ${act}?`, [said, ...near], {vis:twoClocks(a,sm,Math.floor(end/60),end%60),
        hint: half ? 'סופרים שעות שלמות, ואחר כך עוד חצי שעה (30 דקות).' : 'סופרים כמה שעות שלמות עברו. הדקות לא השתנו.', sol: steps.concat([`${act} נמשך ${said}`])}); }
    const alt = [end+30, end-30, end+60].filter(x=>x>=60 && x<=13*60).map(x=>tm(Math.floor(x/60)>12?Math.floor(x/60)-12:Math.floor(x/60), x%60)).filter(x=>x!==E);
    return mcP(`${act} התחיל ב-${tm(a,sm)} ונמשך ${said}. מתי הוא נגמר?`, [E, ...alt.slice(0,2)], {vis:clockSVG(a,sm),
      hint: !half ? 'מוסיפים שעות שלמות: המחוג הקצר זז קדימה, והדקות לא משתנות.' : k ? 'קודם מוסיפים את השעות השלמות, ואחר כך את חצי השעה (30 דקות).' : 'חצי שעה = 30 דקות. מוסיפים 30 דקות.', sol: steps}); }
  if(Math.random()<.5){ const a=R(8,11), b=R(1,5), part = b<3 ? 'בצהריים' : 'אחר הצהריים';   // from the morning to the afternoon: past 12
    return num(`יצאנו לטיול בשעה ${a} בבוקר, וחזרנו בשעה ${b} ${part}. כמה שעות היינו בטיול?`, null, 12-a+b, {vis:twoClocks(a,0,b,0), unit:'שעות', hint:`סופרים עד 12, ואחר כך ממשיכים: מ-${a} עד 12, ומ-12 עד ${b}.`, sol:[`מ-${a} עד 12: ${hrs(12-a)}`, `מ-12 עד ${b}: ${hrs(b)}`, `${12-a} + ${b} = ${12-a+b}`]}); }
  const H=R(13,20);   // 17:00 on a digital clock is 5 in the afternoon. A clock with hands shows no part of the day: the question asks the time in words
  return mcP(`בשעון דיגיטלי השעה ${H}:00. איזו שעה זו?`, [`${H-12} ${dayPart(H)}`, `${H-10} ${dayPart(H+2)}`, `${H-12} בבוקר`], {vis:digitalSVG(`${H}:00`), hint:'אחרי 12 בצהריים ממשיכים לספור: 13 זה 1, 14 זה 2. מורידים 12.', sol:[`${H} − 12 = ${H-12}`, `${H}:00 זה ${H-12} ${dayPart(H)}`]});
});
skill('g2.nl','ישר המספרים עד 1000','📏', l=>{
  if(l<3){ const n=R(3,97); return nlP(`איפה נמצא ${n}? ${G('גע','געי')} בישר`, {min:0,max:100,step:10,labels:[0,50,100],snap:1,tol:l===1?5:3}, n, {hint:'כל קו הוא 10. מוצאים את העשרת הקרובה וממשיכים קצת.', sol:[n%10 ? `${n} נמצא בין ${Math.floor(n/10)*10} ל-${Math.floor(n/10)*10+10}` : `${n} נמצא בדיוק על הקו של ${n}`]}); }
  const n=R(30,970); return nlP(`איפה נמצא ${n}? ${G('גע','געי')} בישר`, {min:0,max:1000,step:100,labels:[0,500,1000],snap:10,tol:40}, n, {hint:'כל קו הוא 100.', sol:[n%100 ? `${n} נמצא בין ${Math.floor(n/100)*100} ל-${Math.floor(n/100)*100+100}` : `${n} נמצא בדיוק על הקו של ${n}`]});
});

/* ---------------- כיתה ג׳ ---------------- */
skill('g3.place','עד 10,000, פי 10 ופי 100','🧱', l=>{
  if(l===1){ const n=R(2,99), k=pick([10,100]); return num('כמה זה?', `${n} × ${k} = ?`, n*k, {hint:`כופלים ב-${k}: מוסיפים ${k===10?'אפס אחד':'שני אפסים'} בסוף.`, sol:[k===10 ? 'כל ספרה זזה מקום אחד שמאלה: האחדות נהיות עשרות, והעשרות נהיות מאות.' : 'כל ספרה זזה שני מקומות שמאלה: האחדות נהיות מאות.', `${n} × ${k} = ${fmt(n*k)}`]}); }
  if(l===2){ const k=pick([10,100]), n=R(2,99)*k; return num('כמה זה?', `${fmt(n)} : ${k} = ?`, n/k, {hint:`מחלקים ב-${k}: מורידים ${k===10?'אפס אחד':'שני אפסים'} מהסוף.`, sol:[k===10 ? 'כל ספרה זזה מקום אחד ימינה: העשרות נהיות אחדות, והמאות נהיות עשרות.' : 'כל ספרה זזה שני מקומות ימינה: המאות נהיות אחדות.', `${fmt(n)} : ${k} = ${fmt(n/k)}`]}); }
  const n=R(1000,9999), r=n%100; return num(r ? `${fmt(n)} = כמה מאות שלמות + ${r}?` : `${fmt(n)} = כמה מאות שלמות?`, null, Math.floor(n/100), {hint:`כמה מאות יש ב-${fmt(n)}? מסתכלים על כל מה שמשמאל לשתי הספרות האחרונות.`, sol:[`${Math.floor(n/100)} × 100 = ${fmt(Math.floor(n/100)*100)}`].concat(r ? [`${fmt(Math.floor(n/100)*100)} + ${r} = ${fmt(n)}`] : [])});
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
  const a=kid(), b=kid(); if(b.n===a.n) b.n = a.f ? (a.n==='מאיה'?'נועה':'מאיה') : (a.n==='נועם'?'רון':'נועם');      // two kids, two names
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
  // yes or no first (half of each), then a number for it: for 10, often one that ends in 5
  const k = pick([2,5,10]), yes = Math.random()<.5; let n = l===1 ? R(10,99) : l===2 ? R(100,999) : R(1000,9999); n -= n%k;
  if(!yes) n += k===10 && Math.random()<.5 ? 5 : R(1,k-1);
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
  if(l===1){ const hh=R(1,12), mm=R(1,11)*5; const w=shuffle([tm(hh,(mm+15)%60), tm(hh===12?1:hh+1,mm), tm(hh,(mm+5)%60)]).filter(x=>x!==tm(hh,mm)).slice(0,2);
    return mcP('מה השעה?', [tm(hh,mm), ...w], {vis:clockSVG(hh,mm), hint:'כל מספר בשעון שווה 5 דקות למחוג הארוך.', sol:[`המחוג הארוך על ${mm/5}: ${XP(`${mm/5} × 5 = ${mm}`)} דקות`, `השעה ${tm(hh,mm)}`]}); }
  if(l===2){ const hh=R(1,12); let mm; do{ mm=R(6,54); } while(mm%5===0);
    const f=Math.floor(mm/5), r=mm%5, nx = hh===12 ? 1 : hh+1;
    const w = shuffle([tm(hh, mm<50?mm+5:mm-5), tm(hh, mm>15?mm-10:mm+10), tm(nx, mm), tm(f, (hh*5)%60 || 0)]).filter((x,i,a)=>x!==tm(hh,mm) && a.indexOf(x)===i).slice(0,2);
    return mcP('מה השעה?', [tm(hh,mm), ...w], {vis:clockSVG(hh,mm), hint:'סופרים בקפיצות של 5 עד המספר שלפני המחוג הארוך, ואז ממשיכים בשנתות הקטנות, אחת אחת.',
      sol:[`המחוג הארוך עבר את ${f}: ${XP(`${f} × 5 = ${f*5}`)}`, `ועוד ${r===1?'שנתה אחת':r+' שנתות'}: ${XP(`${f*5} + ${r} = ${mm}`)}`, `השעה ${tm(hh,mm)}`]}); }
  const H=R(13,22), MM=String(R(0,11)*5).padStart(2,'0'), p=dayPart(H);   // the 24-hour clock, both ways
  if(Math.random()<.5) return mcP(`בשעון דיגיטלי השעה ${H}:${MM}. איזו שעה זו?`, [`${H-12}:${MM} ${p}`, `${H-10}:${MM} ${dayPart(H+2)}`, `${H-12}:${MM} בבוקר`], {vis:digitalSVG(`${H}:${MM}`), hint:'אחרי 12 בצהריים: 13 זה 1, 14 זה 2. מורידים 12.', sol:[`${H} − 12 = ${H-12}`, `${H}:${MM} זה ${H-12}:${MM} ${p}`]});
  return mcP(`השעה ${H-12}:${MM} ${p}. איך כותבים אותה בשעון של 24 שעות?`, [`${H}:${MM}`, `${H-12}:${MM}`, `${H-2}:${MM}`], {vis:clockSVG(H-12, +MM), hint:'אחרי 12 בצהריים מוסיפים 12: 1 בצהריים זה 13, 2 זה 14.', sol:[`${H-12} + 12 = ${H}`, `${H-12}:${MM} ${p} זה ${H}:${MM}`]});
});
skill('g3.dur','כמה דקות?','⏳', l=>{
  if(l===1){ const hh=R(7,11), mm=R(1,11)*5; return num(`השעה ${tm(hh,mm)}. כמה דקות נשארו עד ${tm(hh+1,0)}?`, null, 60-mm, {unit:'דקות', hint:'בשעה יש 60 דקות.', sol:[`60 − ${mm} = ${60-mm}`]}); }
  if(l===2){ const [w,s,e,m] = pick([['ההפסקה','התחילה','נגמרה','נמשכה'],['השיעור','התחיל','נגמר','נמשך'],['הסרטון','התחיל','נגמר','נמשך']]);
    const hh=R(8,12), m1=R(1,7)*5, d=R(2,11-m1/5)*5, m2=m1+d;
    return num(`${w} ${s} ב-${tm(hh,m1)} ו${e} ב-${tm(hh,m2)}. כמה דקות ${m} ${w}?`, null, d, {vis:twoClocks(hh>12?hh-12:hh,m1,hh>12?hh-12:hh,m2), unit:'דקות', hint:`אותה שעה: מחסירים רק את הדקות, ${m2} פחות ${m1}.`, sol:[`${m2} − ${m1} = ${d}`]}); }
  const hh=R(7,18), mm=R(2,11)*5, add=pick([15,20,30,40,45]), tot=hh*60+mm+add, ans=tm(Math.floor(tot/60),tot%60), to=60-mm;
  return mcP(`השעה ${tm(hh,mm)}. מה תהיה השעה בעוד ${add} דקות?`, [ans, tm(Math.floor(tot/60)+1,tot%60), tm(Math.floor(tot/60),(tot%60+10)%60), tm(hh,(mm+add)%60)], {hint: add>=to ? 'משלימים קודם לשעה עגולה, ואז ממשיכים.' : `מוסיפים את הדקות: ${mm} + ${add}.`,
    sol: add>to ? [`עד ${tm(hh+1,0)} חסרות ${to} דקות`, `${XP(`${add} − ${to} = ${add-to}`)}: עוד ${add-to} דקות`, `השעה תהיה ${ans}`] : add===to ? [`עוד ${to} דקות זה בדיוק ${tm(hh+1,0)}`] : [`${XP(`${mm} + ${add} = ${mm+add}`)} דקות`, `השעה תהיה ${ans}`]});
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
  const o = b%10, t = b-o, T = `${a} × ${t} = ${fmt(a*t)}`;      // by the ones, by the tens, and both together
  const parts = o ? [`מפרקים: ${b} = ${t} + ${o}`, `כופלים באחדות: ${a} × ${o} = ${a*o}`, `כופלים בעשרות: ${T}`, `מחברים: ${a*o} + ${fmt(a*t)} = ${fmt(a*b)}`] : [`קודם בלי האפס: ${a} × ${b/10} = ${a*b/10}`, `ועכשיו עם האפס: ${T}`];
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
  // prime or not first (half of each); half of the others look prime: odd, and not in the table of 5
  const top=[30,60,100][l-1], prime = Math.random()<.5, sly = !prime && Math.random()<.5; let n; do{ n=R(2,top); } while(isPrime(n)!==prime || (sly && (n%2===0 || n%5===0)));
  const p=isPrime(n); let f=2; if(!p) while(n%f) f++;
  return mcP(`המספר ${n} הוא...`, p?['ראשוני','פריק']:['פריק','ראשוני'], {hint:'מספר ראשוני מתחלק רק ב-1 ובעצמו. מנסים לחלק ב-2, 3, 5, 7...', sol: p ? [`${n} מתחלק רק ב-1 ובעצמו — ראשוני`] : [`${n} = ${f} × ${n/f} — פריק`]});
});
skill('g4.div39','התחלקות ב-3, 6 ו-9','🔍', l=>{
  const k = l===3 ? pick([3,6,9]) : pick([3,9]); let n=R(109, l===1?990:99990); n -= n%k; if(Math.random()<.5) n += R(1,k-1);      // yes and no, half of each
  const ds = String(n).split('').reduce((s,d)=>s+ +d,0), ans = n%k===0;
  const rule = k===6 ? 'מתחלק ב-6 אם הוא זוגי וגם סכום הספרות מתחלק ב-3.' : `מתחלק ב-${k} אם סכום הספרות מתחלק ב-${k}.`;
  return ynP(`האם ${fmt(n)} מתחלק ב-${k}?`, ans, {hint:rule, sol:[`סכום הספרות: ${String(n).split('').join(' + ')} = ${ds}`, k===6?`זוגי? ${n%2===0?'כן':'לא'}. ${ds} מתחלק ב-3? ${ds%3===0?'כן':'לא'}.`:`${ds} ${ds%k===0?'מתחלק':'לא מתחלק'} ב-${k}`]});
});
skill('g4.fracPart','שבר כחלק משלם','🍕', l=>{
  const d = l===1 ? pick([2,3,4,6,8]) : R(3,10), n=R(1,d-1);
  if(l===1) return fracP('איזה חלק מהפיצה צבוע?', null, n, d, {vis:pieSVG(n,d), whole:false, hint:`הפיצה חולקה ל-${d} חלקים שווים (המכנה). כמה צבועים? (המונה)`, sol:[n===1 ? `חלק אחד צבוע מתוך ${d}` : `${n} חלקים צבועים מתוך ${d}`]});
  if(l===2) return fracP('איזה חלק מהפס צבוע?', null, n, d, {vis:barSVG(n,d), whole:false, hint:'המכנה = לכמה חלקים חילקו. המונה = כמה צבועים.', sol:[`${n} מתוך ${d}`]});
  const k=R(2,6), m=R(1,k-1), total=k*R(2,8);
  return num(`כמה זה ${FR(m,k)} מ-${total}?`, null, total/k*m, {hint:`קודם מוצאים ${FR(1,k)}: מחלקים ${total} ב-${k}.` + (m>1 ? ` אחר כך כופלים ב-${m}.` : ''), sol:[`${total} : ${k} = ${total/k}`].concat(m>1 ? [`${total/k} × ${m} = ${total/k*m}`] : [])});
});
skill('g4.fracCmp','השוואת שברים','⚖️', l=>{
  let a,b,c,d;
  if(l===1){ d=b=R(3,12); a=R(1,b-1); do{ c=R(1,b-1); } while(c===a); }      // never the same fraction on both sides
  else if(l===2){ a=c=R(1,5); b=R(a+1,12); do{ d=R(a+1,12); } while(d===b); }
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
skill('g4.comp','צורות ממלבנים','🧩', l=>{
  if(l===1){ const A=R(4,7), B=R(3,5), a=R(1,A-2), b=R(1,B-1), S1=(A-a)*B, S2=a*(B-b);
    return num('מה השטח? (כל משבצת היא סמ״ר אחד)', null, S1+S2, {vis:lshapeSVG(A,B,a,b,{grid:true}), unit:'סמ״ר', hint:'סופרים את המשבצות. אפשר לחלק את הצורה לשני מלבנים.', sol:[`המלבן הגבוה: ${XP(`${A-a} × ${B} = ${S1}`)}`, `המלבן הנמוך: ${XP(`${a} × ${B-b} = ${S2}`)}`, `ביחד: ${XP(`${S1} + ${S2} = ${S1+S2}`)}`]}); }
  const A=R(6,14), B=R(4,10), a=R(2,A-3), b=R(2,B-2), S1=(A-a)*B, S2=a*(B-b);
  if(l===2) return num('מה השטח של הצורה?', null, S1+S2, {vis:lshapeSVG(A,B,a,b), unit:'סמ״ר', hint:'מחלקים את הצורה לשני מלבנים. צלע שאין עליה מספר מוצאים מהצלע שמולה.',
    sol:[`הצלע החסרה לרוחב: ${XP(`${A} − ${A-a} = ${a}`)}`, `המלבן הגבוה: ${XP(`${A-a} × ${B} = ${S1}`)}`, `המלבן הנמוך: ${XP(`${a} × ${B-b} = ${S2}`)}`, `ביחד: ${XP(`${S1} + ${S2} = ${S1+S2}`)}`]});
  return num('מה ההיקף של הצורה?', null, 2*(A+B), {vis:lshapeSVG(A,B,a,b), unit:'ס״מ', hint:'מחברים את כל הצלעות מסביב. צלע חסרה מוצאים מהצלעות שמולה.', sol:[`הצלע החסרה לרוחב: ${XP(`${A} − ${A-a} = ${a}`)}`, `הצלע החסרה לגובה: ${XP(`${B} − ${B-b} = ${b}`)}`, `כל הצלעות: ${XP(`${A} + ${B} + ${A-a} + ${b} + ${a} + ${B-b} = ${2*(A+B)}`)}`]});
});
skill('g4.box','נפח תיבה','📦', l=>{
  if(l===1){ const a=R(2,4), b=R(2,4), c=R(2,4);   // count the cubes: one layer, then the layers
    return num('כמה קוביות יש בתיבה?', null, a*b*c, {vis:boxCubesSVG(a,b,c), unit:'קוביות', hint:'סופרים כמה קוביות יש בשכבה העליונה, וכופלים במספר השכבות.', sol:[`בשכבה: ${XP(`${a} × ${b} = ${a*b}`)} קוביות`, `${c} שכבות: ${XP(`${a*b} × ${c} = ${a*b*c}`)}`]}); }
  if(l===2){ const a=R(2,6), b=R(2,6), c=R(2,6);   // the old level 1: small edges
    return num('מה הנפח של התיבה?', null, a*b*c, {vis:boxSVG(a,b,c), unit:'סמ״ק', hint:'נפח תיבה = אורך × רוחב × גובה.', sol:[`${a} × ${b} = ${a*b}`, `${a*b} × ${c} = ${a*b*c}`]}); }
  const a=R(2,10), b=R(2,9), c=R(2,9);
  if(Math.random()<.5) return num('מה הנפח של התיבה?', null, a*b*c, {vis:boxSVG(a,b,c), unit:'סמ״ק', hint:'נפח תיבה = אורך × רוחב × גובה.', sol:[`${a} × ${b} = ${a*b}`, `${a*b} × ${c} = ${a*b*c}`]});
  return num(`נפח תיבה ${a*b*c} סמ״ק. האורך ${a} ס״מ והרוחב ${b} ס״מ. מה הגובה?`, null, c, {unit:'ס״מ', hint:'נפח : (אורך × רוחב) = גובה.', sol:[`${a} × ${b} = ${a*b}`, `${a*b*c} : ${a*b} = ${c}`]});
});
skill('g4.units','המרת יחידות מידה','📏', l=>{
  const [big, one, small, f] = pick([['ק״מ','ק״מ','מ׳',1000],['מ׳','מ׳','ס״מ',100],['ס״מ','ס״מ','מ״מ',10],['ק״ג','ק״ג','גרם',1000],['שעות','שעה','דקות',60]]);
  const u1 = one==='שעה' ? 'שעה אחת' : '1 '+one, many = k => one==='שעה' ? hrs(k) : `${k} ${k===1?one:big}`;
  if(l===1){ const k=R(2,9); return num(`${many(k)} = כמה ${small}?`, null, k*f, {unit:small, hint:`${u1} = ${fmt(f)} ${small}. כופלים ב-${fmt(f)}.`, sol:[`${k} × ${fmt(f)} = ${fmt(k*f)}`]}); }
  if(l===2){ const k=R(2,9); return num(`${fmt(k*f)} ${small} = כמה ${big}?`, null, k, {unit:big, hint:`${fmt(f)} ${small} = ${u1}. מחלקים ב-${fmt(f)}.`, sol:[`${fmt(k*f)} : ${fmt(f)} = ${k}`]}); }
  const k=R(1,5), r = f===1000 ? R(1,9)*100+R(0,9)*10 : f===100 ? R(1,99) : f===10 ? R(1,9) : R(1,11)*5;
  return num(`${many(k)} ו-${fmt(r)} ${small} = כמה ${small}?`, null, k*f+r, {unit:small, hint:`קודם ממירים: ${u1} = ${fmt(f)} ${small}. אחר כך מוסיפים.`, sol:[k===1 ? `${u1} = ${fmt(f)} ${small}` : `${k} × ${fmt(f)} = ${fmt(k*f)}`, `${fmt(k*f)} + ${fmt(r)} = ${fmt(k*f+r)}`]});
});
skill('g4.cal','לוח שנה','📅', l=>{
  if(l===1){ const k=R(2,5);
    return pick([
      () => num(`כמה ימים יש ב${wks(k)==='שבועיים'?'שבועיים':'-'+wks(k)}?`, null, 7*k, {unit:'ימים', hint:'בשבוע יש 7 ימים.', sol:[`${k} × 7 = ${7*k}`]}),
      () => num(`כמה שבועות הם ${7*k} ימים?`, null, k, {unit:'שבועות', hint:'בשבוע יש 7 ימים. כמה פעמים 7 נכנס?', sol:[`${7*k} : 7 = ${k}`]}),
      () => { const d=pick([1,2,2,3]); return d===1 ? num('כמה שעות יש ביממה?', null, 24, {unit:'שעות', hint:'יממה היא יום ולילה ביחד. מחוג השעות מסתובב בה פעמיים.', sol:['12 + 12 = 24', 'ביממה יש 24 שעות']})
        : num(`כמה שעות יש ב-${d} יממות?`, null, 24*d, {unit:'שעות', hint:'ביממה יש 24 שעות.', sol:[`${d} × 24 = ${24*d}`]}); },
      () => { const y=pick([1,2,2,3]); return y===1 ? num('כמה חודשים יש בשנה?', null, 12, {unit:'חודשים', hint:'סופרים את החודשים: ינואר, פברואר, מרץ… עד דצמבר.', sol:['ינואר, פברואר, מרץ, אפריל, מאי, יוני, יולי, אוגוסט, ספטמבר, אוקטובר, נובמבר, דצמבר', 'בשנה יש 12 חודשים']})
        : num(y===2 ? 'כמה חודשים יש בשנתיים?' : 'כמה חודשים יש ב-3 שנים?', null, 12*y, {unit:'חודשים', hint:'בשנה יש 12 חודשים.', sol:[`${y} × 12 = ${12*y}`]}); }
    ])(); }
  if(l===2){ const i=R(0,6), n=pick([2,3,4,5,6,7,8,9,10,12,14]), j=(i+n)%7;
    const sol = n===7 || n===14 ? [`בעוד ${n===7?'7':'14'} ימים חוזרים לאותו יום: יום ${WEEKDAYS[i]}`] : n>7 ? [`בעוד 7 ימים שוב יום ${WEEKDAYS[i]}`, `ועוד ${dys(n-7)}: יום ${WEEKDAYS[j]}`] : [`סופרים ${dys(n)} קדימה: ${[...Array(n)].map((_,k)=>WEEKDAYS[(i+k+1)%7]).join(', ')}`];
    return mcP(`היום יום ${WEEKDAYS[i]}. איזה יום יהיה בעוד ${dys(n)}?`, [`יום ${WEEKDAYS[j]}`, `יום ${WEEKDAYS[(j+1)%7]}`, `יום ${WEEKDAYS[(j+6)%7]}`], {hint:'בכל 7 ימים חוזרים לאותו יום בשבוע.', sol}); }
  const m=R(0,11), [M,len]=MONTHS[m], next=MONTHS[(m+1)%12][0], d=R(len-5,len-1), n=R(len-d+1,len-d+6), x=d+n-len;
  return mcP(`היום ${d} ב${M}. ב${M} יש ${len} ימים. מה יהיה התאריך בעוד ${dys(n)}?`, [`${x} ב${next}`, `${x+1} ב${next}`, `${x>1?x-1:x+2} ב${next}`], {hint:`קודם מגיעים לסוף החודש (${len} ב${M}), ואחר כך ממשיכים בחודש הבא.`,
    sol:[`עד ${len} ב${M}: ${XP(`${len} − ${d} = ${len-d}`)}`, `נשאר: ${XP(`${n} − ${len-d} = ${x}`)}`, `התאריך: ${x} ב${next}`]});
});

/* ---------------- כיתה ה׳ ---------------- */
skill('g5.fracNL','שבר על ישר המספרים','📏', l=>{
  if(l<3){ const d = l===1 ? R(2,4) : R(5,8), n=R(1,d-1);
    return nlP(`איפה נמצא ${FR(n,d)}? ${G('גע','געי')} בישר`, {min:0,max:1,step:1/d,labels:[0,1],snap:1/d,tol:1/(3*d)}, n/d, {hint:`הקטע מ-0 עד 1 מחולק ל-${d} חלקים שווים. סופרים ${n===1?'חלק אחד':n+' חלקים'} מ-0.`, sol:[`${FR(n,d)} זה ${n===1?'חלק אחד':n+' חלקים'} של ${FR(1,d)}, החל מ-0`], ansShow:FR(n,d)}); }
  const d=pick([2,3,4]), n=R(d+1,3*d-1); if(n%d===0) return SK['g5.fracNL'].gen(3);
  return nlP(`איפה נמצא ${FR(n,d)}? ${G('גע','געי')} בישר`, {min:0,max:3,step:1/d,labels:[0,1,2,3],snap:1/d,tol:1/(3*d)}, n/d, {hint:`${FR(n,d)} = ${fracShow(n,d)}. מוצאים קודם את השלמים.`, sol:[`${FR(n,d)} = ${fracShow(n,d)}`], ansShow:fracShow(n,d)});
});
skill('g5.mixed','מספר מעורב','🍕', l=>{
  const d = l===1 ? R(2,4) : R(2,9), w = l===1 ? R(1,2) : R(1,6), r=R(1,d-1), n=w*d+r;
  if(l<3) return fracP(`${G('כתוב','כתבי')} כמספר מעורב:`, `${FR(n,d)} = ?`, n, d, {mode:'mixed', noSimplify:true, vis: l===1 ? `<div class="pies">${Array.from({length:w},()=>pieSVG(d,d)).join('')}${pieSVG(r,d)}</div>` : null, hint:`כמה פעמים ${d} נכנס ב-${n}? זה מספר השלמים. מה שנשאר — המונה.`, sol:[`${n} : ${d} = ${w} ושארית ${r}`, `${FR(n,d)} = ${MX(w,r,d)}`]});
  return fracP(`${G('כתוב','כתבי')} כשבר גדול מ-1 (בלי שלמים):`, `${MX(w,r,d)} = ?`, n, d, {mode:'improper', whole:false, hint:`כל שלם = ${FR(d,d)}. ${amount(w,'שלם אחד','שלמים')} = ${FR(w*d,d)}. מוסיפים עוד ${N(r, FR_PL[d])}.`, sol:[`${w} × ${d} = ${w*d}`, `${w*d} + ${r} = ${n}`, `${MX(w,r,d)} = ${FR(n,d)}`]});
});
skill('g5.equiv','הרחבה וצמצום','🔁', l=>{
  let a=R(1,5), b=R(a+1,9); const g=gcd(a,b); a/=g; b/=g; const k=R(2,5);
  if(l===1) return num('איזה מספר חסר?', `${FR(a,b)} = ${FR('?',b*k)}`, a*k, {hint:`המכנה הוכפל ב-${k}. מה צריך לעשות למונה?`, sol:[`${b} × ${k} = ${b*k}`, `${a} × ${k} = ${a*k}`]});
  if(l===2) return num('איזה מספר חסר?', `${FR(a*k,b*k)} = ${FR('?',b)}`, a, {hint:`המכנה חולק ב-${k}. מחלקים גם את המונה.`, sol:[`${b*k} : ${k} = ${b}`, `${a*k} : ${k} = ${a}`]});
  return fracP(`${G('צמצם','צמצמי')} עד הסוף:`, `${FR(a*k,b*k)} = ?`, a, b, {whole:false, mode:'simplest', hint:'מחפשים מספר שמחלק גם את המונה וגם את המכנה. ממשיכים עד שאי אפשר.', sol:[`${a*k} : ${k} = ${a}`, `${b*k} : ${k} = ${b}`, `${FR(a*k,b*k)} = ${FR(a,b)}`]});
});
skill('g5.fracCmp','השוואת שברים','⚖️', l=>{
  if(l===1){ const same = Math.random()<.5; let b=R(3,9), a=R(1,b-1), c=a, d=b;      // the same denominator or the same numerator, never the same fraction
    if(same) while(c===a) c=R(1,b-1); else while(d===b) d=R(a+1,10);
    if(Math.random()<.5) [a,b,c,d] = [c,d,a,b];
    return cmpP('איזה סימן מתאים?', FR(a,b), FR(c,d), a/b, c/d, {hint: same ? 'אותו מכנה: גדול יותר מי שיש לו יותר חלקים.' : 'אותו מונה: כשמחלקים ליותר חלקים, כל חלק קטן יותר.', sol:[`${FR(a,b)} ${cmpSign(a/b,c/d)} ${FR(c,d)}`]}); }
  let b,d;
  if(l===2){ b=R(2,6); d=b*R(2,3); } else { b=R(3,9); d=R(3,9); while(d===b) d=R(3,9); }
  let a=R(1,b-1), c=R(1,d-1);
  if(l===3 && Math.random()<.5){ a=b-1; c=d-1; }
  const L2=lcm(b,d);
  return cmpP('איזה סימן מתאים?', FR(a,b), FR(c,d), a/b, c/d, {hint:'מביאים את שני השברים לאותו מכנה, ואז משווים מונים.', sol:[`${FR(a,b)} = ${FR(a*L2/b,L2)}`, `${FR(c,d)} = ${FR(c*L2/d,L2)}`, `${FR(a,b)} ${cmpSign(a/b,c/d)} ${FR(c,d)}`]});
});
skill('g5.fracAS','חיבור וחיסור שברים','➕', l=>{
  if(l===1 && Math.random()<.6){ const d=R(3,9), a=R(1,d-2), b=R(1,d-1-a); return fracP('כמה זה?', `${FR(a,d)} + ${FR(b,d)} = ?`, a+b, d, {vis:barSVG2(a,b,d), hint:'אותו מכנה: מחברים רק את המונים.', sol:[`${FR(a,d)} + ${FR(b,d)} = ${FR(a+b,d)}`]}); }
  if(l<3){ let b,d; if(l===1){ b=R(2,4); d=b*2; } else { b=R(2,6); d=R(2,7); while(d===b||d%b===0||b%d===0) d=R(2,7); }
    let a=R(1,b-1), c=R(1,d-1); const L2=lcm(b,d); let A=a*L2/b, C=c*L2/d;
    const isAdd = Math.random()<.6 || A===C;
    if(!isAdd && A<C){ [a,b,c,d]=[c,d,a,b]; [A,C]=[C,A]; }
    const top = isAdd?A+C:A-C;
    return fracP('כמה זה?', `${FR(a,b)} ${isAdd?'+':'−'} ${FR(c,d)} = ?`, top, L2, {hint:`מכנה משותף: ${L2}. מרחיבים כל שבר ואז ${isAdd?'מחברים':'מחסירים'} מונים.`, sol:[`${FR(a,b)} = ${FR(A,L2)}`, `${FR(c,d)} = ${FR(C,L2)}`, `${FR(A,L2)} ${isAdd?'+':'−'} ${FR(C,L2)} = ${FR(top,L2)}`].concat(gcd(top,L2)>1||top>=L2?[`= ${fracShow(top,L2)}`]:[])}); }
  // half of them open a whole (1/4 less 3/4), half do not
  const d=pick([3,4,6,8]), w1=R(3,6), w2=R(1,w1-1), lo=R(1,d-2), hi=R(lo+1,d-1), open=Math.random()<.5, [n1,n2] = open ? [lo,hi] : [hi,lo], A=w1*d+n1, B=w2*d+n2;
  return fracP('כמה זה?', `${MX(w1,n1,d)} − ${MX(w2,n2,d)} = ?`, A-B, d, {hint:`אם אי אפשר להחסיר את השברים — פורטים שלם אחד: 1 = ${FR(d,d)}.`,
    sol: open ? [`${MX(w1,n1,d)} = ${MX(w1-1,n1+d,d)}`, `${MX(w1-1,n1+d,d)} − ${MX(w2,n2,d)} = ${fracShow(A-B,d)}`] : [`שלמים: ${w1} − ${w2} = ${w1-w2}`, `${FR(n1,d)} − ${FR(n2,d)} = ${FR(n1-n2,d)}`, `${w1-w2} + ${FR(n1-n2,d)} = ${fracShow(A-B,d)}`]});
});
skill('g5.decPV','ערך המקום העשרוני','🔢', l=>{
  const w=R(0,9), t=R(1,9), hd=R(1,9), x = +(w+t/10+hd/100).toFixed(2);
  if(l===1){ const pl=pick([['העשיריות',t],['המאיות',hd]]); return num(`מהי ספרת ${pl[0]} במספר ${x}?`, null, pl[1], {hint:'אחרי הנקודה: קודם עשיריות, ואחריהן מאיות.', sol:[`${x} = ${amount(w,'שלם אחד','שלמים')}, ${t} עשיריות, ${hd} מאיות`]}); }
  if(l===2) return num(`כמה מאיות יש ב-${(t/10+hd/100).toFixed(2)}?`, null, t*10+hd, {hint:'1 עשיריות = 10 מאיות.', sol:[`${t} עשיריות = ${t*10} מאיות`, `${t*10} + ${hd} = ${t*10+hd}`]});
  // the missing number: a count of tenths or of hundredths, or what the part is a part of
  const k = pick(['hun','hun0','ten','of10','of100']), plus = (...x) => x.join(' + '), W = w ? [w] : [];
  const [lh, rh, ans, full] = k==='hun' ? [x.toFixed(2), plus(...W, FR(t,10), FR('?',100)), hd, plus(...W, FR(t,10), FR(hd,100))] : k==='ten' ? [x.toFixed(2), plus(...W, FR('?',10), FR(hd,100)), t, plus(...W, FR(t,10), FR(hd,100))]
    : k==='hun0' ? [`${w}.0${hd}`, plus(...W, FR('?',100)), hd, plus(...W, FR(hd,100))] : k==='of10' ? [`${w}.${t}`, plus(...W, FR(t,'?')), 10, plus(...W, FR(t,10))] : [`${w}.0${hd}`, plus(...W, FR(hd,'?')), 100, plus(...W, FR(hd,100))];
  return num('איזה מספר חסר?', `${lh} = ${rh}`, ans, {hint: /^(ten|of10)$/.test(k) ? 'אחרי הנקודה: קודם עשיריות, ואחריהן מאיות.' : 'הספרה השנייה אחרי הנקודה היא מאיות.', sol:[`${lh} = ${full}`]});
});
skill('g5.decCmp','השוואת עשרוניים','⚖️', l=>{
  let a,b;
  if(l===1){ a=R(1,98)/10; do{ b=R(1,98)/10; } while(b===a); }
  else if(l===2){ const w=R(0,5); let h; do{ h=R(11,99); } while(h%10===0); a=+(w+R(1,9)/10).toFixed(1); b=+(w+h/100).toFixed(2); if(Math.random()<.5) [a,b]=[b,a]; }      // b has two decimals (x.30 would show as x.3)
  else { const c = pick(['zero','tenth']); if(c==='zero'){ a=R(1,9)+R(1,9)/10; return cmpP('איזה סימן מתאים?', `${a.toFixed(1)}0`, a.toFixed(1), 1, 1, {hint:'אפס בסוף המספר העשרוני לא משנה את הערך.', sol:[`${a.toFixed(1)}0 = ${a.toFixed(1)}`]}); } a=0.1; b=+('0.0'+R(1,9)); if(Math.random()<.5) [a,b]=[b,a]; }
  return cmpN('איזה סימן מתאים?', a, b, {hint:'משווים קודם שלמים, אחר כך עשיריות, אחר כך מאיות. אפשר להוסיף אפס: 0.4 = 0.40.', sol:[`${fmt(a)} ${cmpSign(a,b)} ${fmt(b)}`]});
});
/* adding and taking away decimals by parts: the wholes, what is after the point, then both together; taking away goes down in steps, through
   the whole number when there is less after the point than what is taken */
function decSol(a, b, add){
  const f = (a*10)%1>1e-9 || (b*10)%1>1e-9 ? 2 : 1, F = x => Number.isInteger(rnd6(x)) ? String(rnd6(x)) : x.toFixed(f), ia = Math.floor(a), ib = Math.floor(b), fa = rnd6(a-ia), fb = rnd6(b-ib);
  if(add) return fa && fb ? [`השלמים: ${ia} + ${ib} = ${ia+ib}`, `אחרי הנקודה: ${F(fa)} + ${F(fb)} = ${F(fa+fb)}`, `ביחד: ${ia+ib} + ${F(fa+fb)} = ${F(a+b)}`]
    : [`השלמים: ${ia} + ${ib} = ${ia+ib}`].concat(fa+fb ? [`ביחד: ${ia+ib} + ${F(fa+fb)} = ${F(a+b)}`] : []);
  const x = rnd6(a-ib), out = [`קודם השלמים: ${F(a)} − ${ib} = ${F(x)}`];
  if(!fb) return out;
  if(!fa || fb <= fa) return out.concat(`אחר כך מה שאחרי הנקודה: ${F(x)} − ${F(fb)} = ${F(a-b)}`);
  return out.concat(`יורדים עד השלם: ${F(x)} − ${F(fa)} = ${F(x-fa)}`, `נשאר להחסיר ${F(fb-fa)}: ${F(x-fa)} − ${F(fb-fa)} = ${F(a-b)}`);
}
skill('g5.decAS','חיבור וחיסור עשרוניים','➕', l=>{
  if(l===1){ const a=R(11,89)/10, b=R(11,89)/10; return num('כמה זה?', `${a} + ${b} = ?`, rnd6(a+b), {hint:'מיישרים לפי הנקודה ומחברים כמו מספרים רגילים.', sol:decSol(a,b,true)}); }
  if(l===2){ const a=R(30,99)/10, b=R(101,299)/100; const add=Math.random()<.5; return num('כמה זה?', `${a} ${add?'+':'−'} ${b} = ?`, rnd6(add?a+b:a-b), {hint:`מוסיפים אפס כדי שיהיו אותן ספרות אחרי הנקודה: ${a} = ${a.toFixed(2)}.`, sol:[`מוסיפים אפס: ${a} = ${a.toFixed(2)}`].concat(decSol(a,b,add))}); }
  // prices as in a shop (…50 or …90), paid with a note of 20, 50 or 100; the change is counted up from the price
  const pay=pick([20,50,100]), sh=R(pay===20?3:pay*.4,pay-1), ag=pick([5,9]), p=sh+ag/10, up=(1-ag/10).toFixed(2), rest=pay-sh-1;
  return num(`קנית משהו ב-${p.toFixed(2)} ₪ ושילמת ${pay} ₪. כמה עודף ${G('תקבל','תקבלי')}?`, null, rnd6(pay-p), {unit:'₪', hint:`${pay} = ${pay}.00. מחסירים לפי הנקודה.`,
    sol: rest ? [`משלימים מהמחיר עד ${pay}.`, `${p.toFixed(2)} + ${up} = ${sh+1}`, `${sh+1} + ${rest} = ${pay}`, `${rest} + ${up} = ${(pay-p).toFixed(2)}`] : [`משלימים מהמחיר עד ${pay}.`, `${p.toFixed(2)} + ${up} = ${pay}`]});
});
skill('g5.f2d','שבר ↔ עשרוני','🔁', l=>{
  if(l===1){ const [n,d]=pick([[1,2],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[R(1,9),10]]); return num(`${G('כתוב','כתבי')} כמספר עשרוני:`, `${FR(n,d)} = ?`, rnd6(n/d), {hint:`מרחיבים למכנה 10 או 100.`, sol:[`${FR(n,d)} = ${FR(n*(100/d),100)} = ${fmt(n/d)}`]}); }
  if(l===2){ const d=pick([20,25,50]), n=R(1,d-1); return num(`${G('כתוב','כתבי')} כמספר עשרוני:`, `${FR(n,d)} = ?`, rnd6(n/d), {hint:`מרחיבים למכנה 100: כופלים ב-${100/d}.`, sol:[`${FR(n,d)} = ${FR(n*100/d,100)} = ${fmt(n/d)}`]}); }
  const x = rnd6(pick([.5,.25,.75,.2,.4,.6,.8,R(1,9)*.1,R(1,19)*.05])), t=Math.round(x*100);
  return fracP(`${G('כתוב','כתבי')} כשבר:`, `${fmt(x)} = ?`, t, 100, {whole:false, hint:`${fmt(x)} = ${t} מאיות. אפשר לצמצם.`, sol:[`${fmt(x)} = ${FR(t,100)} = ${fracShow(t,100)}`]});
});
/* long division by a two-digit number, as it is done on paper: round the divisor, guess the tens, multiply, take away, then the same for the
   ones. A guess that is too big or too small is put right, with the reason */
function div2dSol(n, d, q, r){
  const D = Math.round(d/10)*10, out = [], T = q-q%10, near = d%10 ? `${d} קרוב ל-${D}. ` : '';
  let rest = n;
  if(q < 10 && !(n%10) && !(d%10)) return [`מחלקים את שני המספרים ב-10: ${n/10} : ${d/10} = ${q}`, `בודקים: ${q} × ${d} = ${fmt(n)}`];
  [[T,10],[q%10,1]].forEach(([part,u], i) => { if(!part) return;
    // the guess with the round number: down to a whole ten (or one) when that is right, else to the nearest one
    const lo = Math.min(9*u, Math.floor(rest/D/u)*u), hi = Math.min(9*u, Math.max(u, Math.round(rest/D/u)*u)), g = lo===part || (hi!==part && lo) ? lo : hi;
    out.push(`${i ? '' : near}` + (g===part && g===lo && !i && D*g < rest ? `${D} נכנס ב-${fmt(rest)} יותר מ-${g} פעמים, ופחות מ-${g+10}.` : `כמה פעמים ${D} נכנס ב-${fmt(rest)}? ${g===lo && g===part ? '' : 'בערך '}${amount(g,'פעם אחת','פעמים')}.`));
    if(g > part) out.push(`${g} × ${d} = ${fmt(g*d)}, יותר מ-${fmt(rest)}. יורדים ל-${part}.`);
    if(g < part) out.push(`${g} × ${d} = ${fmt(g*d)}, ונכנס עוד. עולים ל-${part}.`);
    out.push(`${part} × ${d} = ${fmt(part*d)}`);
    if(rest !== part*d) out.push(`${fmt(rest)} − ${fmt(part*d)} = ${fmt(rest-part*d)}`);
    rest -= part*d; });
  if(q%10) out.push(`${T} + ${q%10} = ${q}`);
  if(r) out.push(`${r} קטן מ-${d}, אז השארית היא ${r}.`);
  return out;
}
skill('g5.div2d','חילוק במחלק דו-ספרתי','➗', l=>{
  const d = l===1 ? R(2,9)*10 : R(12,45), q = l===1 ? R(2,9) : R(11,45), r = l===3 ? R(1,d-1) : 0, n=d*q+r;
  const sol = div2dSol(n, d, q, r);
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
skill('g5.deg','זוויות במעלות','🧭', l=>{
  if(l===1){ const L=[30,45,60,90,120,135,150], deg=pick(L), o=shuffle(L.filter(x=>Math.abs(x-deg)>=45)).slice(0,2);
    return mcP('בערך כמה מעלות יש בזווית?', [`${deg}°`, ...o.map(x=>`${x}°`)], {vis:angleSVG(deg), hint: deg===90 ? 'משווים לפינה של דף: הזווית קטנה ממנה, גדולה ממנה, או בדיוק כמוה?' : 'משווים לזווית ישרה (90°): הזווית קטנה ממנה או גדולה ממנה? בכמה?',
      sol: deg===90 ? ['זו זווית ישרה: 90°'] : [`הזווית ${deg<90?'חדה: קטנה':'קהה: גדולה'} מ-90°`, `היא בערך ${deg}°`]}); }
  if(l===2){ const right = Math.random()<.5, T = right ? 90 : 180, x = right ? R(2,8)*5 : R(3,33)*5;
    return num(`זווית ${right?'ישרה':'שטוחה'} מחולקת לשתי זוויות. אחת מהן ${x}°. כמה מעלות יש בשנייה?`, null, T-x, {vis:splitSVG(T,x), unit:'°', hint:`בזווית ${right?'ישרה יש 90':'שטוחה יש 180'} מעלות.`, sol:[`${T} − ${x} = ${T-x}`]}); }
  if(Math.random()<.5){ let a, b; do{ a=R(4,14)*5; b=R(4,14)*5; } while(180-a-b < 20);   // the angles of a triangle add up to 180°
    return num(`במשולש יש זווית של ${a}° וזווית של ${b}°. כמה מעלות יש בזווית השלישית?`, null, 180-a-b, {unit:'°', hint:'במשולש, שלוש הזוויות ביחד הן 180°.', sol:[`${a} + ${b} = ${a+b}`, `180 − ${a+b} = ${180-a-b}`]}); }
  const deg=pick([90,180,270]), ans={90:'מזרח',180:'דרום',270:'מערב'}[deg], q=deg/90;
  return mcP(`${G('אתה עומד','את עומדת')} ופונה לצפון, ${G('ומסתובב','ומסתובבת')} ${deg}° עם כיוון השעון. לאן ${G('אתה פונה','את פונה')} עכשיו?`, [ans, ...shuffle(['צפון','מזרח','דרום','מערב'].filter(x=>x!==ans)).slice(0,2)],
    {hint:'90° הם רבע סיבוב. עם כיוון השעון: צפון, מזרח, דרום, מערב.', sol:[`${deg}° הם ${['','רבע סיבוב','חצי סיבוב','שלושה רבעי סיבוב'][q]}`, `מצפון: ${['מזרח','דרום','מערב'].slice(0,q).join(', ')}`]});
});
/* changed: three levels in the 2006 program's order: properties → which shape is also which → diagonals. "כל"/"בכל" in every
   statement, so the wording never gives the answer away */
const QUAD_PROP = [['לכל מקבילית יש שני זוגות של צלעות מקבילות',true],['לכל טרפז יש בדיוק זוג אחד של צלעות מקבילות',true],['בכל מלבן כל הזוויות ישרות',true],
  ['בכל מעוין כל הצלעות שוות',true],['בכל מעוין כל הזוויות ישרות',false],['בכל מלבן כל הצלעות שוות',false]];
const QUAD_INCL = [['כל ריבוע הוא מלבן',true],['כל מלבן הוא ריבוע',false],['כל ריבוע הוא מעוין',true],['כל מעוין הוא ריבוע',false],
  ['כל מלבן הוא מקבילית',true],['כל מקבילית היא מלבן',false],['כל מעוין הוא מקבילית',true],['כל טרפז הוא מקבילית',false]];
const QUAD_DIAG = [['בכל מעוין האלכסונים מאונכים זה לזה',true],['בכל מלבן האלכסונים מאונכים זה לזה',false],['בכל מלבן האלכסונים שווים באורכם',true],
  ['בכל מעוין האלכסונים שווים באורכם',false],['בכל ריבוע האלכסונים מאונכים זה לזה',true],['בכל מקבילית האלכסונים שווים באורכם',false]];
skill('g5.quad','מרובעים','🔷', l=>{
  const yes = Math.random()<.5, [s,a] = pick([QUAD_PROP, QUAD_INCL, QUAD_DIAG][l-1].filter(x=>x[1]===yes));
  const hint = ['מלבן: כל הזוויות ישרות. מעוין: כל הצלעות שוות. מקבילית: שני זוגות של צלעות מקבילות. טרפז: זוג אחד.',
    'חושבים על ההגדרות: מלבן הוא מקבילית עם זוויות ישרות. מעוין הוא מקבילית עם צלעות שוות. ריבוע הוא גם מלבן וגם מעוין.',
    'מציירים את המרובע ואת שני האלכסונים שלו, ובודקים: הם מאונכים? הם שווים באורכם?'][l-1];
  return ynP(`נכון או לא נכון? ${s}.`, a, {labels:['נכון','לא נכון'], hint, sol:[`${s}: ${a?'נכון':'לא נכון'}`]});
});
skill('g5.area','שטח משולש ומקבילית','📐', l=>{
  if(l===1){ const b=R(4,14), hh=R(3,10); return num('מה השטח של המקבילית?', null, b*hh, {vis:shapeArea('para',b,hh), unit:'סמ״ר', hint:'שטח מקבילית = צלע × הגובה אליה.', sol:[`${b} × ${hh} = ${b*hh}`]}); }
  if(l===2){ const b=R(2,9)*2, hh=R(3,12); return num('מה השטח של המשולש?', null, b*hh/2, {vis:shapeArea('tri',b,hh), unit:'סמ״ר', hint:'שטח משולש = (צלע × גובה) : 2.', sol:[`${b} × ${hh} = ${b*hh}`, `${b*hh} : 2 = ${b*hh/2}`]}); }
  const M='מטר = 100 ס״מ, אז מ״ר = 100 × 100 סמ״ר.', D='דונם הוא 1,000 מ״ר.', kind = pick(['m','m','dunam','dunam','one']), k = kind==='m' ? R(2,12) : R(2,9);
  if(kind==='m') return num(`${fmt(k*10000)} סמ״ר = כמה מ״ר?`, null, k, {hint:M, sol:['100 × 100 = 10,000', `${fmt(k*10000)} : 10,000 = ${k}`]});
  if(kind==='dunam') return num(`${k} דונם = כמה מ״ר?`, null, k*1000, {hint:D, sol:[`${k} × 1,000 = ${fmt(k*1000)}`]});
  const [q,a,hn,s] = pick([['1 מ״ר = כמה סמ״ר?',10000,M,'100 × 100 = 10,000'],['1 דצמ״ר = כמה סמ״ר?',100,'דצ״מ = 10 ס״מ, אז דצמ״ר = 10 × 10 סמ״ר.','10 × 10 = 100']]);
  return num(q, null, a, {hint:hn, sol:[s]});
});
skill('g5.pct','היכרות עם אחוזים','💯', l=>{
  if(l<3){ const [p,f] = l===1 ? pick([[50,2],[25,4],[10,10]]) : pick([[20,5],[75,4/3]]); const n = l===1 ? f*R(2,20) : (p===20?5*R(2,20):4*R(2,20));
    const ans = p===75 ? n/4*3 : n/f; return num(`כמה זה ${p}% מ-${n}?`, null, ans, {hint:'50% = חצי, 25% = רבע, 10% = עשירית, 20% = חמישית, 75% = שלושה רבעים.', sol: p===75 ? [`${n} : 4 = ${n/4}`, `${n/4} × 3 = ${ans}`] : [`${n} : ${f} = ${ans}`]}); }
  // every whole 5%; the wrong ones: the percent written under the 1, and the part that is left
  const p=R(1,19)*5, g=gcd(p,100), n=p/g, d=100/g;
  return mcP(`${p}% זה איזה שבר?`, [FR(n,d), p===10 ? FR(1,100) : FR(1,p), p===50 ? FR(5,100) : FR(d-n,d)], {hint:`${p}% = ${p} מתוך 100.`, sol:[`${p}% = ${FR(p,100)}`].concat(g>1 ? [`${FR(p,100)} = ${FR(n,d)}`] : [])});
});

/* ---------------- כיתה ו׳ ---------------- */
skill('g6.quot','שבר כמנה','🍕', l=>{
  if(l===1){ const b=R(2,9), a=R(1,b-1); return fracP(`${G('כתוב','כתבי')} כשבר:`, `${a} : ${b} = ?`, a, b, {hint:'חילוק אפשר לכתוב כשבר: המחולק במונה, המחלק במכנה.', sol:[`${a} : ${b} = ${FR(a,b)}`]}); }
  if(l===2){ const k=R(3,8), p=R(2,k-1);   // fewer pizzas than children: each gets less than one pizza
    return fracP(`${p} פיצות מחולקות שווה בשווה ל-${k} ילדים. כמה פיצה מקבל כל ילד?`, null, p, k, {hint:'כל ילד מקבל פחות מפיצה שלמה. מספר הפיצות במונה, ומספר הילדים במכנה.', sol:[`${p} : ${k} = ${fracShow(p,k)}`]}); }
  const k=R(2,6), p=k*R(1,2)+R(1,k-1);
  return fracP(`${p} פיצות מחולקות שווה בשווה ל-${k} ילדים. כמה פיצה מקבל כל ילד?`, null, p, k, {hint:'מספר הפיצות במונה, ומספר הילדים במכנה. אפשר לכתוב כמספר מעורב.', sol:[`${p} : ${k} = ${FR(p,k)} = ${fracShow(p,k)}`]});
});
skill('g6.fmul','כפל שברים','✖️', l=>{
  if(l===1){ const a=R(1,4), b=R(a+1,6), c=R(1,4), d=R(c+1,7); return fracP('כמה זה?', `${FR(a,b)} × ${FR(c,d)} = ?`, a*c, b*d, {hint:'כופלים מונה במונה ומכנה במכנה.', sol:[`${FR(a+' × '+c, b+' × '+d)} = ${FR(a*c,b*d)}`].concat(gcd(a*c,b*d)>1?[`= ${fracShow(a*c,b*d)}`]:[])}); }
  if(l===2){ const d=R(3,9), n=R(1,d-1), k=d*R(1,3)+pick([0,R(1,d-1)]); return fracP('כמה זה?', `${k} × ${FR(n,d)} = ?`, k*n, d, {hint:'מספר שלם × שבר: כופלים את המונה.', sol:[`${k} × ${FR(n,d)} = ${FR(k*n,d)} = ${fracShow(k*n,d)}`]}); }
  const [n1,d1,n2,d2] = pick([[1,2,2,3],[1,3,1,2],[1,2,1,5],[3,4,2,3],[1,4,1,3],[1,2,1,2],[1,3,1,4],[2,3,2,5],[1,2,3,5]]), w1=R(1,2), w2=R(1,3);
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
  const x = +(R(1,999)/100).toFixed(2), k = pick(l===3?[1000]:[10,100]), places = k===10 ? 'מקום אחד' : `${String(k).length-1} מקומות`;
  if(l===1 || (l===3 && Math.random()<.5)) return num('כמה זה?', `${x} × ${k} = ?`, rnd6(x*k), {hint:`כופלים ב-${k}: מזיזים את הנקודה ${places} ימינה.`, sol:[`${x} × ${k} = ${fmt(x*k)}`]});
  return num('כמה זה?', `${x} : ${k} = ?`, rnd6(x/k), {hint:`מחלקים ב-${k}: מזיזים את הנקודה ${places} שמאלה.`, sol:[`${x} : ${k} = ${fmt(x/k)}`]});
});
skill('g6.dmul','כפל עשרוניים','✖️', l=>{
  const nz = (lo,hi) => { let x; do{ x=R(lo,hi); } while(x%10===0); return x; };   // never a whole number where a decimal is meant (2.0, 1.50)
  let a,b; if(l===1){ a=R(2,9)/10; b=R(2,9); } else if(l===2){ a=nz(11,49)/10; b=R(2,9)/10; } else { a=nz(101,499)/100; b=nz(11,49)/10; }
  const ans=rnd6(a*b), ia=+String(a).replace('.',''), ib=+String(b).replace('.','');   // 0.4 → 4, never 04
  return num('כמה זה?', `${a} × ${b} = ?`, ans, {hint:'כופלים כאילו אין נקודה, ואז סופרים כמה ספרות יש אחרי הנקודה בשני המספרים ביחד.', sol:[`${ia} × ${ib} = ${fmt(ia*ib)}`, `${a} × ${b} = ${fmt(ans)}`]});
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
  if(l===1){ const a=R(1,4), b=R(a+1,6), k=R(2,6); return num(`היחס בין בנים לבנות בכיתה הוא ${a}:${b}. יש ${a*k} בנים. כמה בנות?`, null, b*k, {hint:`${a*k} בנים זה פי ${k} מ-${N(a, 'בנים')}. גם הבנות פי ${k}.`, sol:[`${a*k} : ${a} = ${k}`, `${b} × ${k} = ${b*k}`]}); }
  if(l===2){ const a=R(1,4), b=R(1,5), k=R(2,10); const big=Math.max(a,b); return num(`מחלקים ${(a+b)*k} ביחס ${a}:${b}. כמה מקבל החלק הגדול?`, null, big*k, {hint:`יש ${a+b} חלקים שווים. כמה שווה כל חלק?`, sol:[`${a} + ${b} = ${a+b}`, `${(a+b)*k} : ${a+b} = ${k}`, `${big} × ${k} = ${big*k}`]}); }
  const [a,b,c] = pick([[1,2,3],[1,3,4],[1,3,5],[2,3,5]]), n=a+b+c, big=Math.random()<.5, x=big?c:a, k=pick([2,3,4,5,6,7,8,9,10].filter(v=>v*x!==n));      // (the hint's sum is never the answer)
  return num(`מחלקים ${n*k} ביחס ${a}:${b}:${c}. כמה מקבל החלק ${big?'הגדול':'הקטן'}?`, null, x*k, {hint:`${a} + ${b} + ${c} = ${n} חלקים.`, sol:[`${n*k} : ${n} = ${k}`].concat(x>1 ? [`${x} × ${k} = ${x*k}`] : [])});
});
skill('g6.units','יחידות מידה עשרוניות','📏', l=>{
  const T = l===1 ? [['ק״מ','מ׳',1000],['מ׳','ס״מ',100],['ק״ג','גרם',1000]] : l===2 ? [['מ׳','ס״מ',1/100],['ק״ג','גרם',1/1000],['ק״מ','מ׳',1/1000]] : [['ס״מ','מ״מ',1/10],['שעות','דקות',1/60],['ליטר','מ״ל',1/1000]];
  const [big, small, f] = pick(T);
  if(f>1){ const x=R(11,99)/10; return num(`${x} ${big} = כמה ${small}?`, null, rnd6(x*f), {unit:small, hint:`1 ${big} = ${fmt(f)} ${small}. כופלים.`, sol:[`${x} × ${fmt(f)} = ${fmt(x*f)}`]}); }
  const inv=Math.round(1/f), y = small==='דקות' ? pick([30,90,150,45,15]) : R(1,99)*(inv/100>=1?inv/100*R(1,5):1)*10;
  return num(`${fmt(y)} ${small} = כמה ${big}?`, null, rnd6(y/inv), {unit:big, hint:`${{'שעות':'שעה אחת','ליטר':'ליטר אחד'}[big] || '1 '+big} = ${fmt(inv)} ${small}. מחלקים.`, sol:[`${fmt(y)} : ${fmt(inv)} = ${fmt(y/inv)}`]});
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
   GRADES → TRACKS → WORLDS → SKILLS
   ========================================================= */
/* each grade has two tracks (numbers; shapes and measures), and from grade ב׳ a warm-up before them. The map shows one track at a time */
const TRACKS = { num:{ kid:'מספרים', name:'מספרים ופעולות', icon:'🔢' }, geo:{ kid:'צורות ומדידות', name:'גאומטריה ומדידות', icon:'📐' } };
/* u.chal: the levels a world's challenge picks from (default [2,3,3]); u.late: skills whose level 3 comes only once the skill is strong
   (s ≥ 3) and never in the world's challenge. Both for the clock worlds: a child stuck on the clock gets a gentle challenge.
   u.added: stages put into the middle of a world after children had played past them. They hold nothing: the stage after them is open too */
const MUNITS = {
  1:[ {id:'g1a', track:'num', name:'סופרים ומשווים', icon:'🔢', color:'#53d3f5', skills:['g1.count','g1.cmp','g1.nl']},
      {id:'g1b', track:'num', name:'חיבור וחיסור', icon:'➕', color:'#38d88f', skills:['g1.add10','g1.add20','g1.word']},
      {id:'g1e', track:'num', name:'עשרות, אחדות וכסף', icon:'🧱', color:'#53d3f5', skills:['g1.place','g1.tens','g1.coins']},
      {id:'g1c', track:'geo', name:'צורות ואורך', icon:'🔺', color:'#ffc93c', skills:['g1.shape','g1.len']},
      {id:'g1d', track:'geo', name:'שעון וזמן', icon:'⏰', color:'#ffc93c', skills:['g1.clock','g1.day'], chal:[1,2,2,3]} ],
  2:[ {id:'g2a', track:'num', name:'מספרים עד 1000', icon:'🔢', color:'#53d3f5', skills:['g2.place','g2.order','g2.seq','g2.parity','g2.nl']},
      {id:'g2b', track:'num', name:'חיבור וחיסור עד 100', icon:'➕', color:'#38d88f', skills:['g2.as100','g2.col','g2.noCalc','g2.wordCmp'], added:['g2.col']},
      {id:'g2c', track:'num', name:'כפל וחילוק', icon:'✖️', color:'#ff8fcf', skills:['g2.mul','g2.div']},
      {id:'g2e', track:'geo', name:'גופים, אורך ומשולשים', icon:'🔺', color:'#ffc93c', skills:['g2.solid','g2.len','g2.tri']},
      {id:'g2d', track:'geo', name:'שעון', icon:'⏰', color:'#ffc93c', skills:['g2.time','g2.dur'], chal:[1,2,2,3], late:['g2.time']} ],
  3:[ {id:'g3a', track:'num', name:'עד 10,000', icon:'🔢', color:'#53d3f5', skills:['g3.place','g3.round','g3.col']},
      {id:'g3b', track:'num', name:'לוח הכפל וחילוק', icon:'✖️', color:'#ff8fcf', skills:['g3.table','g3.pi','g3.rem','g3.div2510']},
      {id:'g3c', track:'num', name:'סדר פעולות', icon:'🧠', color:'#a99bff', skills:['g3.ops']},
      {id:'g3d', track:'geo', name:'זוויות ושטח', icon:'📐', color:'#ffc93c', skills:['g3.angle','g3.area']},
      {id:'g3e', track:'geo', name:'שעון ודקות', icon:'⏰', color:'#ffc93c', skills:['g3.time','g3.dur']} ],
  4:[ {id:'g4a', track:'num', name:'מספרים גדולים', icon:'🔢', color:'#53d3f5', skills:['g4.big','g4.vmul','g4.ldiv']},
      {id:'g4c', track:'num', name:'שברים', icon:'🍕', color:'#ff8fcf', skills:['g4.fracPart','g4.fracCmp','g4.fracAdd']},
      {id:'g4b', track:'num', name:'ראשוניים והתחלקות', icon:'🔑', color:'#a99bff', skills:['g4.prime','g4.div39','g4.ops']},
      {id:'g4d', track:'geo', name:'היקף, שטח ונפח', icon:'📦', color:'#ffc93c', skills:['g4.rect','g4.comp','g4.box']},
      {id:'g4e', track:'geo', name:'מידות ולוח שנה', icon:'📅', color:'#ffc93c', skills:['g4.units','g4.cal']} ],
  5:[ {id:'g5a', track:'num', name:'שברים', icon:'🍕', color:'#ff8fcf', skills:['g5.fracNL','g5.mixed','g5.equiv','g5.fracCmp','g5.fracAS']},
      {id:'g5c', track:'num', name:'חילוק וממוצע', icon:'📊', color:'#38d88f', skills:['g5.div2d','g5.mean']},
      {id:'g5b', track:'num', name:'עשרוניים ואחוזים', icon:'💯', color:'#53d3f5', skills:['g5.decPV','g5.decCmp','g5.decAS','g5.f2d','g5.pct']},
      {id:'g5d', track:'geo', name:'זוויות, מרובעים ושטחים', icon:'🔷', color:'#ffc93c', skills:['g5.deg','g5.quad','g5.area']} ],
  6:[ {id:'g6a', track:'num', name:'שברים', icon:'🍕', color:'#ff8fcf', skills:['g6.quot','g6.fmul','g6.fdiv','g6.part']},
      {id:'g6b', track:'num', name:'מספרים עשרוניים', icon:'🔢', color:'#53d3f5', skills:['g6.d10','g6.dmul','g6.ddiv']},
      {id:'g6c', track:'num', name:'אחוזים ויחס', icon:'💯', color:'#38d88f', skills:['g6.pct','g6.ratio']},
      {id:'g6d', track:'geo', name:'מידות, נפח ומעגל', icon:'⭕', color:'#ffc93c', skills:['g6.units','g6.vol','g6.circle']} ]
};
/* the warm-up: [skill, lowest level, highest level]. Easy: the lessons use these two levels only */
const WARMUP = {
  2:[['g1.cmp',1,2],['g1.shape',1,3],['g1.add20',1,2],['g1.len',1,2],['g1.tens',1,2],['g1.clock',1,2],['g1.word',1,2]],
  3:[['g2.place',1,2],['g2.tri',1,2],['g2.as100',1,2],['g2.len',1,2],['g2.mul',1,2],['g2.time',1,2],['g2.wordCmp',1,2]],
  4:[['g3.table',1,2],['g3.angle',1,2],['g3.col',1,2],['g3.area',1,2],['g3.rem',1,1],['g3.time',1,1],['g3.round',1,1]],
  5:[['g4.fracPart',1,2],['g4.rect',1,2],['g4.fracCmp',1,2],['g3.angle',1,2],['g4.fracAdd',1,2],['g4.comp',1,2],['g3.table',2,3],['g4.box',1,2]],
  6:[['g5.equiv',1,2],['g5.deg',1,2],['g5.mixed',1,2],['g5.area',1,2],['g5.decCmp',1,2],['g5.fracAS',1,1],['g5.decAS',1,1]]
};
Object.entries(WARMUP).forEach(([g,list])=>MUNITS[g].unshift({id:'g'+g+'w', track:'warm', warm:true, name:'חימום: חזרה מכיתה '+GRADES[g-2], icon:'🔥', color:'#ff9a3c',
  skills:list.map(x=>x[0]), lv:Object.fromEntries(list.map(([s,lo,hi])=>[s,[lo,hi]]))}));
/* the warm-up of the old version, by grade: its stages were 'm-'+skill (the same mark as in the grade below) */
const OLD_WARMUP = { 2:['g1.add20','g1.tens','g1.cmp'], 3:['g2.as100','g2.mul','g2.place'], 4:['g3.table','g3.col','g3.rem'], 5:['g4.fracPart','g4.fracCmp','g4.fracAdd'], 6:['g5.equiv','g5.mixed','g5.decCmp'] };
/* a warm-up stage has its own id (m-g5w.g4.fracPart): the same skill is also a stage of the grade below, with its own mark */
function mathPath(g){
  const p=[]; MUNITS[g].forEach(u=>{
    u.skills.forEach(s=>p.push(u.warm ? {id:'m-'+u.id+'.'+s, kind:'mlearn', skill:s, unit:u, grade:g, track:'warm', lv:u.lv[s]} : {id:'m-'+s, kind:'mlearn', skill:s, unit:u, grade:g, track:u.track, added:!!u.added && u.added.includes(s)}));
    p.push({id:'m-'+u.id+'-x', kind:'mchal', unit:u, grade:g, track:u.track});
  });
  return p;
}
/* how many warm-up stages a child new to the grade finishes before the two tracks open (99 = all of them, challenge too). After them,
   the rest of the warm-up stays open as a review, one stage at a time, and "continue" mixes it in */
const WARM_GATE = 4;
/* how many stages ahead each track opens: 1 = only the next one (the warm-up always opens one) */
const TRACK_OPEN = 1;
/* what is open in a grade. The warm-up comes first and holds both tracks closed, unless the child already has a stage done in a track
   of this grade (or the warm-up's challenge, done in the old short warm-up): then the warm-up is a review they may play, and holds nothing.
   After it, each track has its own next stage. Open = done, or a track's next stage(s), or the warm-up's next stage. Compared by id: every
   call of mathPath builds new node objects */
function mathState(g, P){
  P = P || S; const done = n => !!P.math.done[n.id], path = mathPath(g);
  const warm = path.filter(n=>n.track==='warm'), T = { warm, num:path.filter(n=>n.track==='num'), geo:path.filter(n=>n.track==='geo') };
  const vet = T.num.some(done) || T.geo.some(done) || warm.some(n=>n.kind==='mchal' && done(n));
  const gate = warm.length>0 && !vet && warm.filter(done).length < Math.min(WARM_GATE, warm.length);
  const todo = t => gate && t!=='warm' ? [] : T[t].filter(n=>!done(n) && (typeof freeStage!=='function' || freeStage(n, P)));      // a stage of the full game never opens in the free part (core.js)
  const next = { warm: todo('warm')[0] || null, num: todo('num')[0] || null, geo: todo('geo')[0] || null };
  // an added stage (u.added) does not hold the one after it: what an old save had open stays open
  const ahead = t => { const q = todo(t); let k = TRACK_OPEN; while(k<q.length && q[k-1].added) k++; return q.slice(0,k); };
  const ids = new Set([next.warm, ...ahead('num'), ...ahead('geo')].filter(Boolean).map(n=>n.id));
  const open = n => done(n) || ids.has(n.id);
  const frac = t => T[t].length ? T[t].filter(done).length / T[t].length : 1;
  return { path, warm, T, vet, gate, next, open, frac, done };
}
/* the hub's "continue": the warm-up while it holds the tracks. After it, the rotation (warm-up review, numbers, shapes) that is furthest
   behind, as a share of its stages; on a tie the warm-up, then numbers. So a veteran meets the review, mixed in with the new stages */
function mathNext(g){
  const st = mathState(g);
  if(st.gate) return st.next.warm;
  const c = ['warm','num','geo'].filter(t=>st.next[t]);
  if(!c.length) return null;
  return st.next[c.reduce((a,t)=>st.frac(t) < st.frac(a) ? t : a)];
}
/* the hub ring: the track stages, and the warm-up's while it holds the tracks or once each one is done (an optional review never
   makes the ring go back) */
function mathProgress(g){
  // an added stage behind the child counts once it is done: the ring of an old save never goes back
  const st = mathState(g), past = n => n.added && st.T[n.track].slice(st.T[n.track].indexOf(n)).some(st.done);
  const cnt = st.path.filter(n=>st.done(n) || (n.track==='warm' ? st.gate : !past(n)));
  return { done: cnt.filter(st.done).length, total: cnt.length };
}
/* old saves: a warm-up stage that the old map showed as done stays done in the new warm-up (and keeps its stars). Runs once (math.v) */
const MATH_V = 2;
function mathMigrate(p){
  if(!p || !p.math || (p.math.v|0) >= MATH_V) return false;
  Object.entries(OLD_WARMUP).forEach(([g, list]) => +g <= (p.grade|0) && list.forEach(sk => {   // only the warm-ups the old map showed as the child's own:
    // a later grade's warm-up stays a real review (the grade-1 boy's m-g1.add20 does not fill next year's grade-2 warm-up)
    const from = 'm-'+sk, to = 'm-g'+g+'w.'+sk;
    if(p.math.done[from]) p.math.done[to] = true;
    if(p.rate && p.rate[from]) p.rate[to] = Math.max(p.rate[to]||0, p.rate[from]);
  }));
  p.math.v = MATH_V; return true;
}

/* ---------- skill memory (spaced review: 1, 2, 4, 7, 14, 30 days) ---------- */
const MINT = [0, DAY_MS(1), DAY_MS(2), DAY_MS(4), DAY_MS(7), DAY_MS(14), DAY_MS(30)];
function DAY_MS(n){ return n*864e5; }
function srec(id){ return S.math.skills[id] || (S.math.skills[id]={s:0, due:0, up:'', n:0, ok:0}); }
/* the skills of a grade (warm-up included) that are due for review: most overdue first, at most 8 */
function mathDue(g){ const now=Date.now(); return [...new Set(MUNITS[g].flatMap(u=>u.skills))].filter(id=>{ const r=S.math.skills[id]; return r && r.s>0 && r.due<=now; })
  .sort((a,b)=>S.math.skills[a].due-S.math.skills[b].due).slice(0,8); }

/* =========================================================
   MAP
   ========================================================= */
function runMath(node){ if(!freeStage(node) && !S.math.done[node.id]){ paidSheet(); return; } if(!node.card) S.lastSubj='ma'; heFetchMath(node.grade); if(node.track==='num' || node.track==='geo') MTAB[S.id+':'+node.grade] = node.track;   // the map comes back on the tab of the lesson just played
  runLesson(node, buildMath(node), { finish: mathFinish, back: ()=>mathMap(node.grade), restart: ()=>runMath(node) }); }
const MTAB = {};      // the track tab open on each child's map of each grade, this visit only (not saved). Key: child id + grade
/* the end of a track's map (under its worlds) */
function mathEnd(g, st, tab){
  const X = GRADES[g-1], left = t => st.T[t].some(n=>!st.done(n)), wl = st.warm.some(n=>!st.done(n));
  if(st.gate) return 'אחרי החימום נפתחים שני מסלולים: מספרים, וצורות ומדידות.';
  if(!isFull() && st.T[tab].some(n=>!st.done(n) && !freeStage(n))) return st.T[tab].some(n=>!st.done(n) && freeStage(n)) ? 'כל שלב שמסיימים פותח את השלב הבא.' : 'סיימת את השלבים של המשחק החינמי כאן! שאר העולמות נפתחים במשחק המלא 🔒';
  if(left(tab)) return 'כל שלב שמסיימים פותח את השלב הבא.';
  if(left('geo')) return `סיימת את כל שלבי המספרים בכיתה ${X}! עוד שלבים מחכים ב"צורות ומדידות".`;
  if(left('num')) return `סיימת את כל שלבי הצורות והמדידות בכיתה ${X}! עוד שלבים מחכים ב"מספרים".`;
  if(wl) return `סיימת את שני המסלולים של כיתה ${X}! עוד שלבי חזרה מחכים בחימום 🔥`;
  return `סיימת את כל השלבים של כיתה ${X}! התרגול המעורב שומר על הכול חזק.`;
}
function mathMap(g){
  clearFx(); L=null; g = g||S.grade; heFetchMath(g);      // this grade's recorded maths (core.js: its sentences, number clips, lower grades)
  const st = mathState(g), due = mathDue(g), nx = mathNext(g), key = S.id+':'+g;
  const tab = MTAB[key] || (nx && nx.track!=='warm' ? nx.track : 'num');
  // one current stage: the warm-up's while it holds the tracks or "continue" picks the review; else the tab's next stage (none when it is done)
  const warmDone = st.warm.every(st.done), here = st.gate || (nx && nx.track==='warm') ? st.next.warm : st.next[tab];
  app.innerHTML=''; app.appendChild(topbar('חשבון', hub, `<button class="iconbtn" id="b-album" aria-label="אלבום">${ICON.book}</button>`));
  document.getElementById('b-album').onclick = ()=>{ SFX.tap(); album('math', ()=>mathMap(g)); };
  const tabs = ['num','geo'].map(t=>{ const n=st.T[t], d=n.filter(st.done).length;
    return `<button data-t="${t}" class="${t===tab?'on':''}">${TRACKS[t].icon} ${TRACKS[t].kid}<small>${d}/${n.length}</small></button>`; }).join('');
  app.insertAdjacentHTML('beforeend', `<div class="gchips pad">${GRADES.map((x,i)=>`<button data-g="${i+1}" class="${i+1===g?'on':''}">${x}</button>`).join('')}</div><div class="tabs pad mtabs">${tabs}</div><div class="map wmap" id="map"></div>`);
  app.querySelectorAll('.gchips button').forEach(b=>b.onclick=()=>{ SFX.tap(); mathMap(+b.dataset.g); });
  app.querySelectorAll('.mtabs button').forEach(b=>b.onclick=()=>{ SFX.tap(); MTAB[key]=b.dataset.t; mathMap(g); });
  const map = document.getElementById('map');
  if(g!==S.grade) map.appendChild(h('p','note gnote pad', `זו כיתה ${GRADES[g-1]}. הכיתה של ${esc(S.name)} היא ${GRADES[S.grade-1]}. אפשר לתרגל גם כאן.`));
  if(due.length>=2){
    const b = h('button','practice', `<span class="pic">${ICON.review}</span><div><b>תרגול מעורב</b><span>${due.length} נושאים מחכים לחזרה</span></div>`);
    b.onclick = ()=>runMath({id:'mix-'+g, kind:'mmix', grade:g, skills:due});
    map.appendChild(b);
  }
  const gm = goldMarks(st.path.map(n=>({id:n.id, done:st.done(n)})));      // gold stages (core.js)
  const lockMsg = n => n.track==='warm' ? 'קודם עושים את שלב החימום הפתוח 🔥' : st.gate ? 'קודם מסיימים את החימום 🔥' : 'קודם עושים את השלב הפתוח שלפניו';
  const world = u => { const nodes = st.path.filter(n=>n.unit===u), d = nodes.filter(st.done).length, locked = !nodes.some(st.open), paid = locked && !nodes.some(n=>freeStage(n));
    return worldSection({ look: MATH_LOOK[u.warm ? 'warm' : u.icon] || MATH_LOOK['🔢'], icon:u.icon, title:u.name, sub:'כיתה '+GRADES[g-1],
      prog: paid ? '🔒 במשחק המלא' : locked ? 'נפתח בהמשך' : d+'/'+nodes.length, locked, step:136,
      nodes: nodes.map(n => ({ id:n.id, face: n.kind==='mchal' ? '🏆' : SK[n.skill].icon, cls: n.kind==='mchal' ? 'boss' : '', done: st.done(n),
        cur: !!here && n.id===here.id, lock: !st.open(n), rate: (S.rate||{})[n.id], gold: gm[n.id], label: n.kind==='mchal' ? 'אתגר' : SK[n.skill].name,
        aria: n.kind==='mchal' ? 'אתגר' : SK[n.skill].name, go: ()=>runMath(n), lockMsg: lockMsg(n), paid: !st.open(n) && !freeStage(n) })) }); };
  // the warm-up comes first while it is not done; then it moves under the end text, as a review
  const warm = MUNITS[g].filter(u=>u.warm), mine = MUNITS[g].filter(u=>u.track===tab);
  if(!warmDone) warm.forEach(u=>map.appendChild(world(u)));
  mine.forEach(u=>map.appendChild(world(u)));
  map.appendChild(h('div','mapend', mathEnd(g, st, tab)));
  if(warmDone) warm.forEach(u=>map.appendChild(world(u)));
  layoutWorlds(map);
  if(!st.gate && typeof tourAt==='function') tourAt('mathmap');      // once per child: Robi says what the two tabs are (tour.js)
}
/* the look of each maths world: field colour, darker colour, text colour, landscape */
const MATH_LOOK = {
  '🔢':['#5ac8f0','#2fa3cf','#06324a','digits'], '➕':['#46c97a','#2e9e5c','#062b16','signs'], '✖️':['#ff9fd2','#e86fb4','#4a0f33','dots'],
  '🧠':['#8f7cf0','#7564e0','#1c1250','signs'],   '🔑':['#8f7cf0','#7564e0','#1c1250','dots'],  '🍕':['#ffa94d','#f08a1f','#3d1d00','pies'],
  '📊':['#3fd0c0','#22ada0','#04312c','bars'],    '💯':['#3fd0c0','#22ada0','#04312c','bars'],   '📏':['#ffcf4a','#f0a92a','#3d2600','ruler'],
  '🔺':['#ffcf4a','#f0a92a','#3d2600','shapes'],  '📐':['#ffcf4a','#f0a92a','#3d2600','shapes'], '📦':['#ffcf4a','#f0a92a','#3d2600','shapes'],
  '🔷':['#ffcf4a','#f0a92a','#3d2600','shapes'],  '⭕':['#ffcf4a','#f0a92a','#3d2600','shapes'], warm:['#ff9a3c','#e07a1f','#3d1d00','sun'],
  '🧱':['#5ac8f0','#2fa3cf','#06324a','digits'], '⏰':['#ffcf4a','#f0a92a','#3d2600','dots'],   '📅':['#ffcf4a','#f0a92a','#3d2600','bars']
};

/* =========================================================
   LESSONS
   ========================================================= */
/* a warm-up skill plays only its own [lo, hi]; a "late" skill (u.late) plays level 3 only once it is strong (s ≥ 3) and never in its
   world's challenge; a world's challenge picks from u.chal. Every item carries lo: the level drop after a miss (EX.math) stops at lo,
   and the worked example starts at lo.
   A stage's own exercises adapt to the child (ad): the first is at the level of the end of the last lesson (skills[id].lv), and from there the
   level moves between lo and hi (stairLv). A gold replay does not: it is the same challenge for everyone, on the fixed ramp */
function buildMath(node){
  const items=[], late = (u, x) => !!(u && u.late && u.late.includes(x));
  const range = (u, x) => { if(u && u.lv && u.lv[x]) return u.lv[x]; const r=S.math.skills[x]; return [1, late(u,x) && !(r && r.s>=3) ? 2 : 3]; };
  if(node.kind==='mlearn'){
    const r=S.math.skills[node.skill], s=r?r.s:0, first = !r || !r.n;
    const [lo,hi] = range(node.unit, node.skill), cl = l => Math.min(hi, Math.max(lo, l));
    if(first) items.push({t:'mexample', skill:node.skill, noStar:true, lo});
    const ramp = first ? [1,1,1,1,2,2] : s>=3 ? [2,2,2,3,3,3,3,3] : [1,1,2,2,2,3,3], start = cl(!first && r.lv || ramp[0]);
    ramp.forEach(l=>items.push(GOLD_NEXT ? {t:'math', skill:node.skill, lvl:cl(l), key:node.skill, lo} : {t:'math', skill:node.skill, lvl:start, key:node.skill, lo, hi, ad:1}));
    // two questions from before: the grade's most overdue topics (each as its own world has it), and with none due any of this world's
    const old = mathDue(node.grade).filter(x=>x!==node.skill), others = node.unit.skills.filter(x=>x!==node.skill && !old.includes(x) && S.math.skills[x] && S.math.skills[x].n);
    old.concat(shuffle(others)).slice(0,2).forEach(x=>{ const [a,b]=range(node.unit.skills.includes(x) ? node.unit : MUNITS[node.grade].find(u=>u.skills.includes(x)), x); items.push({t:'math', skill:x, lvl:Math.min(b,Math.max(a,2)), key:x, lo:a}); });
  } else if(node.kind==='mchal'){
    const u=node.unit, sk=u.skills.filter(x=>!(u.added && u.added.includes(x)) || (S.math.skills[x] && S.math.skills[x].n));      // an added stage the child has not played is not asked
    for(let i=0;i<10;i++){ const x=sk[i%sk.length], v=u.lv && u.lv[x], lvl = v ? pick([v[0],v[1],v[1]]) : Math.min(late(u,x) ? 2 : 3, pick(u.chal || [2,3,3]));
      items.push({t:'math', skill:x, lvl, lo: v ? v[0] : 1, key:x, kick:i%3===2}); }
    return shuffle(items);
  } else {      // mixed practice: a skill of this grade's warm-up stays within its range
    const w = MUNITS[node.grade][0], sk=node.skills; node.due = sk.length;
    for(let i=0;i<8;i++){ const x=sk[i%sk.length], r=S.math.skills[x], v = w.warm && w.lv[x], top = r&&r.s>=3 ? 3 : 2;
      items.push({t:'math', skill:x, lvl: v ? Math.min(v[1], Math.max(v[0], top)) : top, lo: v ? v[0] : 1, key:x}); }
    return shuffle(items);
  }
  return items;
}
/* ---------- a lesson that adapts ----------
   Two exercises in a row right at the first try: one level up. A miss: one level down. It is all worked out from the exercises already answered
   (it.at: the level it was played at, it.won: right at the first try), so nothing but the lesson's items has to be kept. The exercises that
   come back in the correction round do not count. 0: none of this skill was answered yet */
function stairLv(skill, items){
  let lv = 0, run = 0;
  items.forEach(x=>{ if(!x.ad || x.retry || x.skill!==skill || x.won==null) return;
    if(!x.won){ lv = Math.max(x.lo, x.at-1); run = 0; } else if(++run===2){ lv = Math.min(x.hi, x.at+1); run = 0; } else lv = x.at; });
  return lv;
}
const EARLY_RUN = 6, EARLY_CUT = 2, HELP_UNDER = .6, HELP_N = 4;
/* six right in a row, the last one at the top level: the lesson ends two exercises early (of its own, else of the other stages'), and their two
   stars are given all the same, so that a strong child never gets less for it */
function mathEarly(it){
  const past = L.items.slice(0, L.i+1).filter(x=>x.t==='math' && !x.retry).slice(-EARLY_RUN);
  if(!it.ad || it.retry || it.at<it.hi || past.length<EARLY_RUN || !past.every(x=>x.won) || L.items.some(x=>x.cut)) return;
  const left = L.items.slice(L.i+1).filter(x=>x.t==='math'), out = left.filter(x=>x.ad).concat(left.filter(x=>!x.ad)).slice(0, EARLY_CUT);
  if(out.length){ L.items = L.items.filter(x=>!out.includes(x)); it.cut = out.length; L.stars += out.length; }
}
/* the last exercise of a new stage was answered, and fewer than 60% of the stage's were right at the first try: a short round of help comes before
   the stage closes, a worked example and four exercises one level easier (a child who is at the lowest level already gets it again, and is not
   told that these are easier: easy). It takes the place of the correction round (EX.mexample): the same hard ones again would only make the
   lesson longer. Once a lesson, and the stage closes after it however it went */
function mathHelp(it){
  const n = L.node, own = L.items.filter(x=>x.ad && !x.retry);
  if(L.gold || n.kind!=='mlearn' || S.math.done[n.id] || !own.length || it.retry || L.i<L.items.length-1 || L.items.some(x=>x.help) || own.filter(x=>x.won).length >= own.length*HELP_UNDER) return false;
  const {skill, lo} = own[0], lvl = Math.max(lo, stairLv(skill, own)-1);
  const hard = own.filter(x=>!x.won);
  L.items.push({t:'mexample', skill, noStar:true, again:true, help:1, easy:hard.every(x=>x.at>lvl), lvl, lo, ...(hard.length && hard[hard.length-1].op ? {op:hard[hard.length-1].op} : {})});
  for(let i=0;i<HELP_N;i++) L.items.push({t:'math', skill, lvl, lo, help:1});
  return true;
}
/* a column exercise's next level is the method's next step (a carry, then a borrow), and the example of a new stage has none of it. So the first time
   the child gets to that level, an example of it comes before the exercise. Not when an earlier lesson ended there already (skills[id].lv), nor once the topic is strong */
function mathStep(it){
  const nx = L.items[L.i+1]; if(!it.ad || it.retry || !it.won || !it.op || !nx || !nx.ad || nx.retry) return;
  const lvl = stairLv(it.skill, L.items.slice(0, L.i+1)), r = S.math.skills[it.skill];
  if(lvl > it.at && !(r && (r.lv>=lvl || r.s>=3)) && !L.items.some(x=>x.t==='mexample' && x.lvl===lvl)) L.items.splice(L.i+1, 0, {t:'mexample', skill:it.skill, noStar:true, again:true, step:1, lvl, lo:it.lo});
}
/* the first exercise after a worked example comes half solved: every line of its solution but the last. Only lines that do not say the answer
   (its number, a fraction worth the same, a word or a number that only the right choice has, 1 for "שעה" and 2 for "שעתיים"), and not in a column exercise, where every column has
   its own help, nor for a choice of two, where a word about one of them settles it. In a comparison, a line with both of its sides says the sign
   (2/5 ? 4/10: "2/5 = 4/10") */
function solStart(p){
  if(p.type==='col' || (p.type==='mc' && p.opts.length<3)) return [];
  const text = t => String(t).replace(/<span class="mw">(\d+)<\/span>/g,'$1 ').replace(/<span class="fr"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g,'$1/$2').replace(/<[^>]+>/g,'');
  const vals = t => [...text(t).replace(/(\d),(?=\d{3})/g,'$1').matchAll(/(?:(\d+) )?(\d+)\/(\d+)|\d+(?:\.\d+)?/g)].map(m=>m[3] ? +(m[1]||0) + m[2]/m[3] : +m[0]);
  const ans = p.type==='fields' ? p.fields.map(f=>f.ans) : p.type==='frac' ? [p.an/p.ad] : /^(num|nl)$/.test(p.type) ? [p.ans]
    : p.type==='mc' && !p.pics ? [['שעה',1],['יום',1],['שבוע',1],['שעתיים',2],['יומיים',2],['שבועיים',2]].filter(x=>text(p.opts[p.ans])===x[0]).map(x=>x[1]) : [];
  const toks = t => text(t).split(/[^\u05d0-\u05ea\d.,\/]+/).map(x=>x.replace(/[.,]$/,'')).filter(Boolean), wrong = p.type==='mc' && !p.pics ? p.opts.filter((_,i)=>i!==p.ans).flatMap(toks) : [];
  const own = p.type==='mc' && !p.pics ? toks(p.opts[p.ans]).filter(x=>!wrong.includes(x)) : [];
  const both = p.type==='cmp' ? toks(p.expr) : [];
  const says = t => (both.length>1 && both.every(x=>toks(t).includes(x))) || ans.some(a=>vals(t).some(v=>Math.abs(v-a)<1e-9)) || (own.length ? toks(t).some(x=>own.includes(x)) : p.type==='mc' && !p.pics && text(t).includes(text(p.opts[p.ans])));
  const lines = (p.sol||[]).slice(0,-1), k = lines.findIndex(says);
  return (k<0 ? lines : lines.slice(0,k)).slice(0,4);      // (a long division has eight: its first steps are enough)
}
/* the lines take only the room there is above the keypad (or with all the answers in view): the last ones go until they fit. An exercise written
   as a sum may move up to the top of the screen, over "כמה זה?"; one that is told in the question stays under its question. On a tablet held
   sideways the keypad stands beside it, and takes no height */
function startFit(st, start, sum){
  const beside = (a, b) => a.right < b.left || b.right < a.left, d = st.querySelector('.dock'), dock = d && !beside(d.getBoundingClientRect(), start.getBoundingClientRect()) ? d : null, low = d ? start : st.lastElementChild, y = e => e.offsetTop - (e.offsetParent===st ? 0 : st.offsetTop);
  const foot = Math.min(14, parseFloat(getComputedStyle(st).paddingBottom)), over = () => y(low) + low.offsetHeight + foot - (st.clientHeight - (dock ? dock.offsetHeight : 0)), spare = sum ? Math.max(0, y(sum) - 4) : 0;
  while(over() > spare){ const l = start.querySelectorAll('.sl'); if(l.length<2){ start.remove(); return; } l[l.length-1].remove(); }
  st.scrollTop = Math.max(0, over());
}
function mathFinish(L){
  const n=L.node, now=Date.now(), t=today();
  Object.entries(L.mstat||{}).forEach(([id,st])=>{
    const r=srec(id); r.n+=st.n; r.ok+=st.ok; const good = st.ok/st.n >= 0.75;
    if(good){ if(r.s===0) r.s=1; else if(r.up!==t) r.s=Math.min(6,r.s+1); r.due=now+MINT[r.s]; }
    else { r.s=Math.max(1, r.s-1); r.due=now+DAY_MS(1)/2; }
    r.up=t;
  });
  // where the next lesson of this stage starts. A lesson that stops below level 3 (a warm-up) does not take a higher level away
  const own = L.items.find(x=>x.ad), lv = own ? stairLv(own.skill, L.items) : 0;
  if(lv){ const r = srec(own.skill); if(!(lv===own.hi && r.lv>lv)) r.lv = lv; }
  // the parents' record (parents.js) knows a miss by its copy in the correction round: a miss with none (help came instead) gets one here
  const miss = {}; L.items.forEach(x=>{ if(x.t==='math' && x.won!=null) miss[x.skill] = (miss[x.skill]||0) + (x.retry ? x.retry===1 ? -1 : 0 : x.won ? 0 : 1); });
  Object.entries(miss).forEach(([skill, k])=>{ while(k-->0) L.items.push({t:'math', skill, retry:1}); });
  let bonus=0, sticker=null, pack=false;
  const ms0 = mathState(n.grade), wasGate = n.kind!=='mmix' && ms0.gate, warmAll = () => ms0.warm.length && ms0.warm.every(x=>S.math.done[x.id]), wasWarm = warmAll();
  const fresh = n.kind!=='mmix' && !S.math.done[n.id];
  if(n.kind!=='mmix') S.math.done[n.id]=true;
  if(n.kind==='mchal'){ bonus=8; if(!S.math.stickers[n.unit.id]){ S.math.stickers[n.unit.id]=true; sticker=n.unit.icon; pack=true; } }
  // the warm-up just opened the two tracks, or was just finished: say so once, right under the stars, where it is in view on every screen. Only a child the warm-up held hears that
  // the tracks opened (a veteran's were open all along); the spoken line has no emoji and no lone "ו-"
  const nowOpen = wasGate && !mathState(n.grade).gate, fin = !wasWarm && warmAll();
  const [opened, said] = n.kind==='mmix' || !(nowOpen || fin) ? ['', ''] : !nowOpen ? ['סיימת את כל החימום! 🔥', 'סיימת את כל החימום!']
    : [0, 1].map(sp => `${fin ? 'סיימת את החימום!' : 'כל הכבוד על החימום!'} עכשיו נפתחו שני מסלולים: ${sp ? 'מספרים, וצורות ומדידות.' : '🔢 מספרים ו-📐 צורות ומדידות.'}`);
  const got = rewardLesson(bonus, fresh);
  const stats = Object.entries(L.mstat||{}).map(([id,st])=>`<span class="chip">${SK[id].icon} ${SK[id].name} · ${st.ok}/${st.n}</span>`).join('');
  const spoke = celebrate({ stars:got, title: S.gender==='f' ? 'כל הכבוד, אלופה!' : 'כל הכבוד, אלוף!', sticker, pack,
    effort: L.items.some(x=>x.cut) ? 'עבדת כל כך יפה שקיצרנו את השיעור! 🚀' : '',
    chips: stats?`<div class="chips">${stats}</div>`:'', opened, back: ()=>mathMap(n.grade) });
  if(said && S.settings.heAudio && !spoke) setTimeout(()=>{ if(document.querySelector('.opened')) sayHe(said); }, 900);
}

/* =========================================================
   EXERCISES
   ========================================================= */
/* a sum inside a Hebrew line ("סכום הספרות: 2 + 5 = 7", "22 : 2") stands left to right, as sums are written: the Hebrew line round it would turn
   it over ("2 : 22"). A line that marked its own sums (XP) stays as it is */
const SUM_RUN = (() => { const fr = '<span class="fr"><span>[^<]*</span><span>[^<]*</span></span>', x = `(?:\\d+(?:,\\d{3})*(?:\\.\\d+)?%?|\\?|<span class="mx" dir="ltr">(?:<span class="mw">\\d+</span>)?(?:${fr})?</span>|${fr})`;
  return new RegExp(`${x}(?: [+−×:=≈] ${x})+`, 'g'); })();
const sumsLtr = s => /class="ex"/.test(s) ? s : s.replace(SUM_RUN, m => / [+−×:] /.test(m) ? `<span class="ex" dir="ltr">${m}</span>` : m);
const solLine = s => hasHe(s.replace(/<[^>]+>/g,'')) ? `<div class="sl he">${sumsLtr(s)}</div>` : `<div class="sl">${XP(s)}</div>`;
function ansHTML(p){
  if(p.type==='num' && p.unit==='°') return XP(fmt(p.ans) + '°');      // (the sign belongs to the number: on its right, in a Hebrew line too)
  if(p.type==='num' || p.type==='col') return XP(fmt(p.ans)) + (p.unit?` ${p.unit}`:'');
  if(p.type==='fields') return p.fields.map(f=>`${f.label}: ${XP(fmt(f.ans))}`).join(' · ');
  if(p.type==='frac') return p.mode==='improper' ? FR(p.an,p.ad) : fracShow(p.an,p.ad);
  if(p.type==='mc') return p.opts[p.ans];
  if(p.type==='cmp') return XP(p.ans);
  if(p.type==='yn') return (p.labels||['כן','לא'])[p.ans?0:1];
  if(p.type==='nl') return p.ansShow || XP(fmt(p.ans));
  return '';
}
/* ---------- what Robi says (docs/math-voice/plan.md §2.1) ----------
   A maths line is said from a Say (core.js heMath: the line in Hebrew words, and the clips it is made of). The game builds the Says of its eight
   speech paths with the functions here, and mathSays(p, id) gives all of them for tests/math-voice.js (and the voice collector):
     q        the question, read when Hebrew instructions are on (core.js mathCue: heMath(p.q))
     qtap     a tap on the question bubble: the same Say (prompt's 4th argument)
     hint     the hint box after a miss, and a tap on it: said from the box's innerHTML (null for a column exercise: its box has a column's hint)
     colhint  a column exercise: the hint of each column, in the same box (one Say a column; null for other exercises)
     answer   after the second miss: "התשובה: …", said only when its Say is ok; null when it is not read at all (mathAnsSaid)
     example  the worked example: the question with its answer, as one line; null when the question is not read (an expression line)
     opts     grades 1-2: the answers to choose from, when they are words, read one by one after the question (one Say an answer; else null)
     begun    grades 1-2: the lines of the half-solved box after a worked example (a Say a line; else null): read between the question and the
              answers when it has words, and at a tap on the box
   A question, hint or example whose Say is not ok is said by the device voice in today's words; the coverage test fails on any of them */
const mathHintHTML = (p, t) => t ? `💡 ${t}` : `<b>💡 רמז:</b> ${p.hint ? sumsLtr(p.hint) : 'קוראים שוב את השאלה לאט.'}`;
// the hint box's HTML as the page holds it (its innerHTML, with the browser's own escaping): what the hint is said from
const mathBoxHTML = html => { const d = document.createElement('div'); d.innerHTML = html; return d.innerHTML; };
// the answer is read unless it is a picture, a comparison sign or a quotient with its remainder (owner decision D9)
const mathAnsSaid = p => !p.pics && !/^(cmp|fields)$/.test(p.type);
// the answer as it is said: a whole number with no unit that counts the question's noun (p.of, else the X of "כמה X" when the speech lexicon
// knows it) is said in that noun's gender, as the counts in the question are ("כמה עפרונות יש לדני עכשיו? התשובה: שבעה"). The screen keeps ansHTML
const mathAnsNoun = p => p.of || ((/(?:^|\s)ב?כמה ([\u05d0-\u05ea׳״]+)/.exec(cleanHe(p.q)) || [])[1]);
const mathAnsHTML = p => { const w = p.type==='num' && !p.unit && Number.isInteger(p.ans) && p.ans >= 0 ? mathAnsNoun(p) : null;
  return w && Object.prototype.hasOwnProperty.call(HEN.N, w) ? XP(N(p.ans, w)) : ansHTML(p); };
const mathAnsSay = p => mathAnsSaid(p) ? heMath('התשובה: ' + mathAnsHTML(p)) : null;
// a question with no end mark gets a "." before "התשובה:" ("…לעשרות השלמות הקרובות. התשובה: …"): two sentences, not one
const mathExSay = p => p.expr || !cleanHe(p.q) ? null
  : heMath(p.q + (mathAnsSaid(p) ? (/[.?!:…]$/.test(cleanHe(p.q)) ? '' : '.') + ' התשובה: ' + mathAnsHTML(p) : ''));
// the topic line of a worked example ("נושא חדש: …") where it does not play from its recording (the skill names are recorded as written,
// "כפל ב-2, 4, 5, 10"): a name with a number goes to the device voice in words ("כפל בשתיים, ארבע, חמש, עשר"; "× ו-:" is כפול וחלקי)
const mathTopicDev = t => /\d/.test(t) ? heMath(t.replace(/ ו-: /g, ' וחלקי ')) : t;
// "יום שני", "אי-זוגי", "שעתיים וחצי": a child of grades 1-2 may not read them yet. Numbers, signs and כן / לא are known by sight
const mathOptSays = (p, id) => p.type==='mc' && !p.pics && /^g[12]\./.test(id||'') && p.opts.some(o=>hasHe(o)) ? p.opts.map(o=>heMath(o)) : null;
// the half-solved box (solStart), a Say a line
const mathBegunSays = (id, lines) => /^g[12]\./.test(id||'') && lines.length ? lines.map(x=>heMath(sumsLtr(x))) : null;
function mathSays(p, id){
  const q = heMath(p.q);
  const col = p.type==='col' && colSteps(p.a, p.b, p.op).steps;
  return { q, qtap:q, hint: col ? null : heMath(mathBoxHTML(mathHintHTML(p))),
    colhint: col ? col.map(s => heMath(mathBoxHTML(mathHintHTML(p, s.hint)))) : null,
    answer:mathAnsSay(p), example:mathExSay(p), opts:mathOptSays(p, id), begun:mathBegunSays(id, solStart(p)) };
}
/* Robi reads what is on the stage aloud, one after the other, and lights up what he reads. groups: [elements, a Say for each] in the order they
   are read: the half-solved box, then the answers as they stand on the screen (every card alike, so nothing hints at the right one). All of a
   group or none (an answer that cannot be said here would stand out). A tap anywhere stops him, and an answer, a hint or the next exercise does
   too (CUE). Gives read(): used after the question, and after a tap on it */
function optReader(st, groups){
  const els = groups.flatMap(g=>g[0]); let tok = 0, on = false;
  const stop = ()=>{ tok++; if(on){ on = false; els.forEach(e=>e.classList.remove('said')); hush(); } };
  const tap = ()=>{ if(els[0].isConnected) stop(); else st.removeEventListener('pointerdown', tap, true); };
  st.addEventListener('pointerdown', tap, true);
  return () => { stop(); const t = tok; return async () => { const my = CUE, live = () => t===tok && my===CUE && !!L && els[0].isConnected;
    for(const [es, says] of groups){ if(!live()) return; if(!says.every(heCan)) continue; on = true;
      for(let i=0;i<es.length && live();i++){ const e = es[i]; if(e.disabled || e.classList.contains('gone')) continue;
        e.classList.add('said'); await sayHe(says[i]); e.classList.remove('said'); if(live()) await wait(180); } }
    if(t===tok) on = false; }; };
}
/* a column exercise and the worked example before it do the same: both add or both take away (op: of the exercise that was missed, then of the
   example), with no carry and no borrow at level 1 (sk.gen) and with one from level 2 up (mathStep brings that example as the child gets there) */
const colFits = (q, op, lv) => q.type==='col' && (!op || q.op===op) && (lv<2 || colSteps(q.a, q.b, q.op).steps.some(s=>s.carry || (s.marks||[]).length));
EX.mexample = (st, it, done) => {
  if(it.help) L.missed = [];      // a round of help comes instead of the correction round (mathHelp)
  const sk = SK[it.skill]; let p = sk.gen(it.again && it.lvl || it.lo || 1);      // a new skill's example is at its lowest level; one more look, at the level just missed
  if(p.type==='col'){ const lv = it.again && it.lvl || it.lo || 1; for(let t=0;t<60 && !colFits(p, it.op, lv);t++) p = sk.gen(lv); it.op = p.op; }
  const cc = it.again ? null : coach('mexample');      // the first worked example ever: what to do with it (tour.js)
  const dot = /[?!.]$/.test(sk.name) ? '' : '.';       // "מה בא אחרי?" gets no "." after it
  const again = `בוא${S.gender==='f'?'י':''} נסתכל שוב על דוגמה פתורה 👀 זה עוזר!`;
  // the next level's example comes after right answers, so it is not "let's look again": the child hears a word of praise. (What the bubble says is not
  // recorded yet; these two sentences are)
  const up = it.step ? 'יופי! זאת דוגמה פתורה.' : '';
  st.appendChild(up ? prompt('🚀 עולים רמה! קודם רואים איך עושים.', '', null, up) : prompt(it.again ? again : cc ? `נושא חדש: <b>${sk.name}</b>${dot} ${esc(cc.t)}` : `נושא חדש: <b>${sk.name}</b>${dot} קודם דוגמה פתורה 👀`, ''));
  if(it.help) st.appendChild(h('div','note helpnote', `🤝 עוד סיבוב קצר ביחד: דוגמה, ואחריה ${HELP_N} תרגילים${it.easy ? ' קלים יותר' : ''}`));
  const c = h('div','excard');
  c.innerHTML = `<div class="mq">${p.q}</div>${p.expr?`<div class="mexpr">${XP(p.expr)}</div>`:''}${p.vis?`<div class="mvis">${p.vis}</div>`:''}${p.type==='col'?`<div class="mvis colcard">${colSolved(p)}</div>`:''}
    <div class="mhint sol"><b>ככה פותרים:</b>${(p.sol||[]).map(solLine).join('')}<div class="ans">התשובה: ${ansHTML(p)}</div></div>
    ${p.hint?`<div class="tipline">💡 ${sumsLtr(p.hint)}</div>`:''}`;
  st.appendChild(c);
  const b = h('button','btn btn-go btn-wide', G('הבנתי! עכשיו אני ⬅','הבנתי! עכשיו אני ⬅')); b.onclick=()=>{ SFX.tap(); done(true); };
  const dock = h('div','dock exfoot'); dock.appendChild(b); st.appendChild(dock);      // always in view, over a long example too (a column one is taller than an iPad in Safari)
  if(typeof sceneExample==='function') sceneExample(st);      // a scene: its picture, its two halves (scenes-maths.js)
  if(cc) L.coach = cc;
  const spoken = cc ? `נושא חדש: ${sk.name}${dot} ${cc.t}` : !S.settings.heAudio ? '' : up || it.again && again || `נושא חדש: ${sk.name}`, my = ++CUE;      // (one more look at an example is not a new topic)
  // Hebrew instructions on: a question in words is read too, with its answer, as one line in words (mathExSay; the rule of mathCue, which reads
  // the questions after it). Where nothing here can say that line (no Hebrew voice, and its numbers are not recorded) but the question alone is
  // recorded, the question plays alone, as before the answers were read
  const ex = S.settings.heAudio ? mathExSay(p) : null, q = ex && !heCan(ex) && heRec(heMath(p.q)) ? heMath(p.q) : ex;
  setTimeout(async ()=>{ if(my !== CUE || !L) return; if(cc && typeof coachMark==='function') coachMark(cc);
    if(spoken) await sayHe(heRec(spoken) ? spoken : mathTopicDev(spoken)); if(my !== CUE || !L) return;
    if(q) await sayHe(q); if(my !== CUE || !L) return;
    if(cc && typeof coachShow==='function') coachShow(cc); }, 300);      // a short phone: the green button comes into view once Robi is done
};
EX.math = (st, it, done) => {
  const sk = SK[it.skill];
  // a stage's own exercise is at the child's level now (stairLv). One that comes back, or is of another stage: one level easier after a miss, never under the item's lowest
  let lvl = it.ad ? it.retry ? it.at : stairLv(it.skill, L.items.slice(0, L.i)) || it.lvl : it.lvl; if((!it.ad || it.retry) && L.lastOk===false && lvl > (it.lo||1)) lvl--;
  it.at = lvl;
  const prev = L.items[L.i-1], ex = prev && prev.t==='mexample' && prev.skill===it.skill ? prev : null;      // it comes right after a worked example
  let p = sk.gen(lvl); if(ex && ex.op) for(let t=0;t<40 && p.type==='col' && !colFits(p, ex.op, lvl);t++) p = sk.gen(lvl);
  if(p.type==='col') it.op = p.op; L.curP = p;
  L.mstat = L.mstat || {};
  const ms = L.mstat[it.skill] || (L.mstat[it.skill]={n:0, ok:0});
  // the first time ever of each kind of answer (the keypad, choices, a fraction...): Robi says what to do and which button to press (tour.js)
  const kind = it.kick && p.type==='mc' && p.opts.length===3 && !p.pics ? 'mkick' : p.type==='yn' && p.labels ? 'mc' : p.type;
  const c = coach(kind, kind==='frac' && p.whole!==false ? 'w' : ''), pr = prompt(p.q, '', null, heMath(p.q));      // a tap on the bubble says the question in words
  if(c){ pr.querySelector('.bubble').insertAdjacentHTML('afterbegin', `<span class="coach">${esc(c.t)}</span>`); L.coach = c; }
  st.appendChild(pr);
  if(p.expr) st.appendChild(h('div','mexpr', XP(p.expr)));
  if(p.vis) st.appendChild(h('div','mvis', p.vis));
  // right after a worked example the exercise is half solved, and the child finishes it. In grades 1-2 its words are read after the question (sums
  // alone are numbers and signs, known by sight), and a tap on it reads it again. A child of grade 1 who hears the instructions cannot read yet:
  // a box in words that nothing here can say is not shown
  let begun = ex && !L.gold ? solStart(p) : [], bsays = S.settings.heAudio ? mathBegunSays(it.skill, begun) : null;
  const words = begun.some(x=>hasHe(x.replace(/<[^>]+>/g,'')));
  if(bsays && !bsays.every(heCan)){ bsays = null; if(words && S.grade===1) begun = []; }
  const start = h('div','mhint begun', `<b>ההתחלה כבר פתורה:</b>${begun.map(solLine).join('')}`); if(begun.length) st.appendChild(start);
  const box = h('div','mhint'); box.hidden = true;
  box.onclick = ()=>{ if(!box.hidden && !box.classList.contains('sol') && S.settings.heAudio) sayHe(heMath(box.innerHTML)); };      // a tap says the hint again
  let wrong = 0, over = false; const cur = L;
  // keep the hint/solution in view above the docked keypad
  const reveal = () => { const sc = box.closest('.stage'); if(!sc) return;
    // a column exercise keeps its grid in view: with a hint, scroll only as far as the hint needs to clear the keypad, never past the top of
    // the grid (its carry row); with the solution, show the worked grid from its top, with the solution lines under it
    const card = p.type==='col' && sc.querySelector('.colcard'), pad = card && !box.classList.contains('sol') && sc.querySelector('.dock .numpad .key');      // (its first key: in a scene the pad itself has no box)
    const top = card && card.getBoundingClientRect().top - sc.getBoundingClientRect().top - 6;
    const y = !card ? box.offsetTop - 90 : pad ? sc.scrollTop + Math.min(Math.max(0, box.getBoundingClientRect().bottom - pad.getBoundingClientRect().top + 10), top) : sc.scrollTop + top;
    sc.scrollTo({top: Math.max(0, y), behavior: reduced?'auto':'smooth'}); };
  // an input can give a hint for the step the child is on (the column hint of a column exercise, which starts with the column's name)
  const showHint = () => { const t = input.hint && input.hint();
    if(input.step && !box.hidden) box.style.minHeight = box.offsetHeight + 'px';   // the hint room of a column exercise never shrinks: the grid stays put
    box.hidden=false; box.className='mhint';
    box.innerHTML = mathHintHTML(p, t); reveal();
    if(S.settings.heAudio){ ++CUE; sayHe(heMath(box.innerHTML)); } };      // a child who cannot read yet hears the hint (CUE: a waiting cue says nothing over it)
  const finish = ok => { if(over || L!==cur) return;      // (cur: a late timer of a lesson that was left does nothing)
    over = true; ms.n++; if(ok) ms.ok++; it.won = ok;
    L.missRow = ok ? 0 : (L.missRow||0)+1; mathEarly(it);
    if(mathHelp(it)) L.missRow=0;
    else if(L.missRow>=2){ L.missRow=0; L.items.splice(L.i+1, 0, {t:'mexample', skill:it.skill, noStar:true, again:true, lvl, lo:it.lo, ...(it.op ? {op:it.op} : {})}); }
    else mathStep(it);
    done(ok); };
  const showSolution = () => {
    const t = document.getElementById('toast'); if(t) t.classList.remove('show');   // a "try again" toast must not sit over the solution or its button
    box.hidden=false; box.className='mhint sol'; box.style.minHeight=''; start.remove();
    const sc = coach('msol');      // the first worked solution ever: read it, then the green button (tour.js)
    box.innerHTML = `${sc ? `<p class="coach">${esc(sc.t)}</p>` : ''}<b>ככה פותרים:</b>${(p.sol||[]).map(solLine).join('')}<div class="ans">התשובה: ${ansHTML(p)}</div>`;
    input.reveal(); setPowers({});
    const b = h('button','btn btn-go btn-wide sol-go','הבנתי, ממשיכים ⬅'); b.onclick=()=>{ SFX.tap(); finish(false); };
    // a column exercise shows its grid from the top, so on a short phone its button stays pinned at the bottom, where the keypad was
    if(input.step){ const d = h('div','dock'); d.appendChild(b); st.appendChild(d); } else st.appendChild(b);
    reveal();
    // Hebrew instructions on: the answer is read in words (a number, a fraction, an amount; not a picture, a comparison sign or a quotient with
    // its remainder: mathAnsSay); the first worked solution ever reads it after its first-time line
    const a = S.settings.heAudio ? mathAnsSay(p) : null, said = a && a.ok ? a : null;
    if(sc){ L.coach = sc; const my = ++CUE; if(typeof coachMark==='function') coachMark(sc, st);      // CUE: the question is not read over it
      sayHe(sc.t).then(()=>{ if(my === CUE && L && L.coach === sc){ if(typeof coachShow==='function') coachShow(sc, st); if(said) sayHe(said); } }); }
    else if(said){ ++CUE; sayHe(said); }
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
  if(typeof sceneMaths==='function') sceneMaths(st, p, input, cb);      // a scene: the answer inside the sum, and the mat of tens and ones (scenes-maths.js)
  if(begun.length) startFit(st, start, st.querySelector('.mexpr'));
  setPowers({ hint: ()=>{ if(!box.hidden && !box.classList.contains('spent')) return false; showHint(); }, half: input.half||null });
  const says = S.settings.heAudio && input.els ? mathOptSays(p, it.skill) : null, lines = bsays && start.isConnected ? [...start.querySelectorAll('.sl')] : [];      // (the lines there was room for: startFit)
  const parts = [...(lines.length && words ? [[lines, bsays]] : []), ...(says ? [[input.els, says]] : [])], reader = parts.length && optReader(st, parts);
  if(lines.length){ const again = optReader(st, [[lines, bsays]]); start.onclick = ()=>again()(); }
  if(reader) pr.querySelector('.bubble').onclick = async ()=>{ const read = reader(), my = CUE; await sayHe(heMath(p.q)); if(my===CUE) read(); };      // the question again, and what follows it
  mathCue(p, c, reader ? reader() : null);
  if(reader) L.ask = pr.querySelector('.bubble').onclick;      // a child who stayed (confirmExit) hears the question with its answers again
};

/* ---------- answer inputs ---------- */
const MATH_INPUT = {};
function checkFrac(p, v){
  const w = v.w===''||v.w==null ? 0 : +v.w, hasN = v.n!=='' && v.n!=null, hasD = v.d!=='' && v.d!=null;
  if(!hasN && !hasD){ if(v.w===''||v.w==null) return {empty:true}; return (w*p.ad === p.an) ? (p.mode==='improper' ? {almost:'נכון! אבל כאן צריך לכתוב כשבר, בלי שלמים'} : true) : false; }
  if(hasN && !hasD) return {almost:'חסר מכנה (המספר למטה)', box:2};
  if(!hasN && hasD) return {almost:'חסר מונה (המספר למעלה)', box:1};
  const n=+v.n, d=+v.d; if(d===0) return false;
  if((w*d+n)*p.ad !== p.an*d) return false;
  if(p.mode==='mixed' && (n>=d || !w)) return {almost:'נכון! אבל צריך מספר מעורב: שלמים בתיבה הגדולה, ושבר קטן מ-1'};
  if(p.mode==='improper' && w) return {almost:'נכון! אבל כאן צריך לכתוב בלי שלמים'};
  if(p.mode==='simplest' && gcd(n,d)!==1) return {almost:'נכון! אבל אפשר לצמצם עוד 🙂'};
  return true;
}
/* A hardware keyboard types into the exercise on screen (a column exercise, the number pad): one listener at most. press(key) gives back true
   when the key was used. Off while a dialog covers the lesson; when el leaves the page the listener goes, and gone() stops what is left of
   the exercise. Returns the off switch, for when the exercise ends */
let padKeys = null;
const padKeydown = e => { if(padKeys && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('.overlay') && padKeys(e.key)) e.preventDefault(); };
function padKeyboard(el, press, gone){
  const mo = new MutationObserver(() => { if(!el.isConnected){ off(); if(gone) gone(); } }),
    off = () => { mo.disconnect(); if(padKeys === press){ padKeys = null; document.removeEventListener('keydown', padKeydown); } };
  padKeys = press; document.addEventListener('keydown', padKeydown); mo.observe(app, {childList:true, subtree:true});
  return off;
}
/* the answer boxes and their keypad. After a wrong answer every box waits to be rewritten (stale): the next digit typed in it replaces what is
   there, and ⌫ still takes one digit off (125 -> 126). A box the child does not touch keeps its number, so the right half of a fraction or
   of a two-box answer stays. check(vals) -> true | false | {empty} | {almost: words, box?: the box still missing} | {wrong:[which boxes]} */
function numpad(st, p, cb, fields, layout, check){
  const disp = h('div','mfields '+layout); disp.setAttribute('dir','ltr');
  const vals = fields.map(()=>''), stale = fields.map(()=>false), boxes = [];
  let active = layout==='frac' && p.mode!=='mixed' ? 1 : Math.max(0, fields.findIndex(f=>!f.hide)), locked = false;      // a fraction starts at its numerator: most answers have no whole part
  const paint = () => boxes.forEach((b,i)=>{ b.classList.toggle('on', i===active); b.querySelector('.v').textContent = vals[i] || (i!==active && fields[i].ph || '?'); b.classList.toggle('ph', !vals[i]); b.classList.toggle('stale', stale[i] && !!vals[i]); });
  fields.forEach((f,i)=>{
    const b = h('button','fbox '+(f.cls||''), `${f.label?`<small>${f.label}</small>`:''}<span class="v"></span>`); b.type='button'; if(/^(num|den)$/.test(f.cls)) b.title = f.cls==='num' ? 'מונה' : 'מכנה';      // (empty, they had no name for a screen reader)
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
  const type = k => { if(locked) return; SFX.tap();
    const v = vals[active], old = stale[active]; stale[active] = false; boxes[active].classList.remove('bad');      // it is being put right
    if(k==='⌫') vals[active] = v.slice(0,-1);
    else if(k==='.'){ if(!v.includes('.')) vals[active] = (v||'0')+'.'; else if(old) vals[active] = '0.'; }      // 3 was wrong: "." makes it 3.
    else if(old) vals[active] = k;
    else if(v.length<9) vals[active] += k;
    paint(); };
  keys.forEach(k=>{ const b=h('button','key'+(k?'':' blank'), k); b.type='button'; if(!k){ b.disabled=true; } else b.onclick=()=>type(k); pad.appendChild(b); });
  dock.appendChild(pad);
  const go = h('button','btn btn-go btn-wide check','בדיקה ✓'); dock.appendChild(go);
  go.onclick = ()=>{
    if(locked) return;
    const r = check(vals);
    if(r && r.empty){ SFX.soft(); disp.classList.remove('shake'); void disp.offsetWidth; disp.classList.add('shake'); return; }
    // almost: a box that is still empty gets the frame; otherwise the numbers are to be written again
    if(r && r.almost){ if(r.box!=null) active = r.box; else stale.fill(true); paint(); cb.almost(r.almost); return; }
    if(r===true){ boxes.forEach((b,i)=>{ b.classList.remove('bad'); b.classList.toggle('right', vals[i]!==''); }); cb.ok(disp); }      // (a whole part that was not needed stays as it was)
    else { const bad = r.wrong || fields.map(()=>true); stale.fill(true);      // a wrong box shakes, and the frame goes to the first one
      if(r.wrong && !bad[active]) active = bad.indexOf(true);
      boxes.forEach((b,i)=>{ b.classList.remove('bad'); void b.offsetWidth; b.classList.toggle('bad', bad[i]); }); paint(); cb.bad(); }
  };
  // a computer's keyboard: digits, the point where there is one, Backspace, Enter to check, Tab to the next box
  const open = fields.map((f,i)=>i).filter(i=>!fields[i].hide), off = padKeyboard(disp, k => {
    if(locked) return false;
    if(/^[0-9]$/.test(k)) type(k); else if(k==='Backspace') type('⌫'); else if(k==='Enter') go.click();
    else if(/^[.,]$/.test(k) && p.dec) type('.'); else if(k==='Tab' && open.length>1){ active = open[(open.indexOf(active)+1) % open.length]; paint(); }
    else return false;
    return true; }, ()=>{ locked = true; });
  paint();
  return { lock(){ locked=true; go.disabled=true; off(); }, reveal(){ locked=true; dock.hidden=true; off(); }, vals };
}
MATH_INPUT.num = (st, p, cb) => numpad(st, p, cb, [{}], 'one', v=>{
  if(v[0]==='' || v[0]==='.') return {empty:true};
  return Math.abs(parseFloat(v[0]) - p.ans) <= (p.tol || 1e-6);
});
MATH_INPUT.fields = (st, p, cb) => numpad(st, p, cb, p.fields.map(f=>({label:f.label})), 'many', v=>{
  if(v.some(x=>x==='')) return {empty:true};
  const wrong = p.fields.map((f,i)=>Math.abs(parseFloat(v[i])-f.ans)>=1e-9);
  return wrong.includes(true) ? {wrong} : true;
});
/* which part of a wrong fraction gets the red frame (what is shown, never what is right: checkFrac says that). An empty whole part never does */
function fracWrong(p, v){
  const W = p.whole===false || p.mode==='improper' ? 0 : Math.floor(p.an/p.ad), has = x => x!=='' && x!=null, w = has(v.w) && +v.w!==0, n = +v.n, d = +v.d;
  if(!has(v.n) || !has(v.d)) return [has(v.w), has(v.n), has(v.d)];
  const rest = w ? p.an - W*p.ad : p.an, same = d>0 && n*p.ad===rest*d;      // what the two boxes should be worth
  if(w && +v.w!==W && (same || !(rest>0))) return [true, !same, !same];
  const bad = w && +v.w!==W; if(same) return [bad, !bad, !bad];
  if(d>0 && rest>0 && (rest*d) % p.ad===0) return [bad, true, false];      // this denominator can hold the answer: the numerator is wrong
  if(rest>0 && n===rest) return [bad, false, true];
  return [bad, true, true];
}
MATH_INPUT.frac = (st, p, cb) => numpad(st, Object.assign({}, p, {dec:false}), cb,
  [{label:'שלמים', cls:'whole', ph:' ', hide: p.whole===false}, {cls:'num'}, {cls:'den'}], 'frac',
  v=>{ const x = {w:p.whole===false?'':v[0], n:v[1], d:v[2]}, r = checkFrac(p, x); return r===false ? {wrong:fracWrong(p, x)} : r; });
/* column exercise: the digit grid with one box per digit of the answer. The child types one digit at a time, from the ones column
   leftwards, and each digit is checked at once: right = green, the carry goes up to the next column and the next column lights up;
   wrong = the box shakes and clears, and the column hint opens (cb.bad). A second wrong digit in the same column fills that column's
   digit in yellow, with its carry or borrow marks, and the child goes on with the next column (cb.solve at the end shows the worked
   solution). Borrow marks are drawn as soon as the child answers that column (right or wrong) or asks for a hint, so the grid is right
   for the next column. A double tap is one press: taps do nothing for DTAP ms after a right digit, and no key works while a wrong digit
   shakes and clears. */
const DTAP = 350, CLEAR = 600, SHOWN = 900;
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
  const off = padKeyboard(g, k => /^[0-9]$/.test(k) && (press(k, true), true), () => { locked = over = true; clearTimeout(tm); });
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
  return { els, lock(){ locked=true; }, reveal(){ locked=true; els.forEach(e=>{ if(e._i===rightIdx) e.classList.add('hint'); e.disabled=true; }); }, half: els.length>2 ? pw.half : null };
}
const optHTML = o => hasHe(o) || /<svg|class=/.test(o) ? o : XP(o);
MATH_INPUT.mc = (st, p, cb, it) => {
  if(it && it.kick && p.opts.length===3 && !p.pics){
    let locked=false; const els = kickGame(st, { items:p.opts.map((o,i)=>({o,i})), isRight:x=>x.i===p.ans, render:x=>`<span class="kt">${optHTML(x.o)}</span>`,
      onGoal: async b=>{ locked=true; cb.ok(b); }, onSaved: ()=>cb.bad() });
    return { els, lock(){ locked=true; }, reveal(){ els.forEach(e=>{ if(e._o.i===p.ans) e.classList.add('hint'); e.disabled=true; }); } };
  }
  return choiceButtons(st, p, cb, p.opts.map(optHTML), p.ans, p.pics ? 'pics' : (p.opts.every(o=>String(o).length<14) ? (p.opts.length===3 ? 'c3' : '') : 'words'));      // c3: the third answer in the middle, as in English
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
/* the child's own grade, by track: the warm-up (from grade ב׳), numbers, shapes and measures. A skill row: its strength (0-6) and its share of right answers */
function mathReport(P){
  const st = mathState(P.grade, P), X = GRADES[P.grade-1];
  const row = id => { const r=P.math.skills[id], s=r?r.s:0;
    return `<div class="rrow"><span>${SK[id].icon} ${SK[id].name}</span><span class="lvl">${[1,2,3,4,5,6].map(i=>`<i class="${i<=s?'on':''}"></i>`).join('')}</span><small>${r&&r.n?Math.round(100*r.ok/r.n)+'%':'—'}</small></div>`; };
  const part = (title, t, nodes) => { const sk = [...new Set(nodes.filter(n=>n.kind==='mlearn').map(n=>n.skill))];
    return sk.length ? `<h4>${title}${t ? ` <small>${nodes.filter(st.done).length} מתוך ${nodes.length} שלבים</small>` : ''}</h4>${sk.map(row).join('')}` : ''; };
  const body = part(`🔥 חימום: חזרה מכיתה ${GRADES[P.grade-2]||''}`, false, st.warm) + part(`${TRACKS.num.icon} ${TRACKS.num.name}`, true, st.T.num) + part(`${TRACKS.geo.icon} ${TRACKS.geo.name}`, true, st.T.geo);
  return `<details class="report"><summary>📈 חשבון כיתה ${X}: מצב לפי נושא</summary>${body}<p class="note">הנקודות מראות כמה הנושא כבר חזק (עד 6). האחוז הוא אחוז התשובות הנכונות, כולל תיקונים. התרגילים נעשים קשים יותר כשמצליחים, ולכן גם 80% הם הישג יפה.</p></details>`;
}

/* old saves: the warm-up marks move once to the new warm-up ids. Guarded: the tests load this file alone, with no STORE; one bad profile
   never stops the others */
if(typeof STORE!=='undefined'){ let ch = false; STORE.profiles.forEach(p=>{ try{ if(mathMigrate(p)) ch = true; }catch(e){ console.warn(e); } }); if(ch) save(true); }
