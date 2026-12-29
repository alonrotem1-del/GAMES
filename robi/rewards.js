'use strict';
/* =========================================================
   ROBI — rewards: cards (incl. football legends team), pets,
   the spaceship (interactive), and the shop screens.
   Uses globals from core.js.
   ========================================================= */

/* ---------------- CARDS ---------------- */
const RARITY = [ {name:'רגיל', w:62}, {name:'נדיר', w:25}, {name:'אפי', w:11}, {name:'אגדי', w:2} ];
const SERIES = [ {id:'ball', name:'אגדות הכדורגל', e:'⚽'}, {id:'squish', name:'סקווישים וסליים', e:'🧁'}, {id:'alien', name:'חייזרים מהגלקסיה', e:'👽'},
                 {id:'myth', name:'יצורי אגדה', e:'🐉'}, {id:'space', name:'צי החלל', e:'🚀'} ];
/* what each child loves most (asked once): their series comes first everywhere */
const FAVS = [ {id:'ball', e:'⚽', name:'כדורגל'}, {id:'squish', e:'🧁', name:'סקווישים וסליים'}, {id:'myth', e:'🐉', name:'יצורי אגדה'}, {id:'space', e:'🚀', name:'חלל וחייזרים'} ];
const favSeries = () => { const f = S && S.fav; const order = f==='space' ? ['space','alien'] : f ? [f] : []; return SERIES.slice().sort((a,b)=>(order.includes(b.id)?1:0)-(order.includes(a.id)?1:0)); };
const CARD_PRICE = [150, 300, 600, 1000];   // buy one specific card directly
/* the RARE_N rarest cards of each series are bought with gold crowns (core.js), RARE_COST each by rank, the rarest first. In the free part
   of the store build (isFull) they come only that way: never in a pack, never for stars */
const RARE_N = 3, RARE_COST = [3, 2, 2];
let RARE_IDS = null;
/* 0 = the rarest card of its series, up to RARE_N-1; -1 = not one of them. On a tie in rarity, the later card in the series is rarer */
function rareRank(c){
  if(!RARE_IDS){ RARE_IDS = {}; SERIES.forEach(s=>{ RARE_IDS[s.id] = CARDS.filter(x=>x.s===s.id).map((x, i)=>({x, i})).sort((a, b)=>b.x.r - a.x.r || b.i - a.i).slice(0, RARE_N).map(o=>o.x.id); }); }
  return c && RARE_IDS[c.s] ? RARE_IDS[c.s].indexOf(c.id) : -1;
}
const crownOnly = c => !isFull() && rareRank(c) >= 0;
const PACK_COST = 30, MIX_COST = 25, DUP_REFUND = 5, TEAM_BONUS = 100, MATCH_PRIZE = [12, 6, 4];
const PACK_SIZE = 3, MATCH_MIN = 5;      // cards in a pack; players the team needs for a match
/* Family version: real players' names. Store build (window.ROBI_STORE, set by
   android-app/scripts/build-www.mjs --store): playful twisted names in `alt`. */
const REAL_NAMES = !window.ROBI_STORE;
const FORMATION = '3-4-3';
const LEGENDS = [ // 3-4-3; x/y = place on the team pitch (percent)
  {id:'fb-buffon',  n:'בופון',   alt:'שופון', pos:'שוער',      ab:'ש', no:1,  nat:'איטליה',   kit:['#2f7a55','#e9fff2'], sh:'#1f4d36', tr:'#e9fff2', hair:'long',   hc:'#6b4a2b', gk:1, ovr:94, r:1, x:50, y:88},
  {id:'fb-maldini', n:'מאלדיני', alt:'פלדיני', pos:'בלם',       ab:'ב', no:3,  nat:'איטליה',   kit:['#1f5fbf','#ffffff'], sh:'#ffffff', tr:'#ffffff', hair:'long',   hc:'#2a1d14', ovr:95, r:0, x:22, y:64},
  {id:'fb-canna',   n:'קנאבארו', alt:'קאבנארו',  pos:'בלם',       ab:'ב', no:5,  nat:'איטליה',   kit:['#1f5fbf','#ffffff'], sh:'#ffffff', tr:'#ffffff', hair:'short',  hc:'#1d1712', ovr:92, r:0, x:50, y:66},
  {id:'fb-ramos',   n:'ראמוס',   alt:'נרחיו ואמוס',   pos:'בלם',       ab:'ב', no:4,  nat:'ספרד',     kit:['#d4102a','#ffd200'], sh:'#1b2a5c', tr:'#ffd200', hair:'short',  hc:'#3a2a1e', beard:1, ovr:92, r:0, x:78, y:64},
  {id:'fb-diego',   n:'מראדונה', alt:'מרגדונה',       pos:'קשר שמאלי', ab:'ק', no:10, nat:'ארגנטינה', kit:['stripes','#1b2a5c'], sh:'#1b2a5c', tr:'#1b2a5c', hair:'curly',  hc:'#141010', ovr:97, r:2, x:14, y:45},
  {id:'fb-zidane',  n:'זידאן',   alt:'רינדין רידן',  pos:'קשר',       ab:'ק', no:10, nat:'צרפת',     kit:['#1e3a8a','#ffffff'], sh:'#ffffff', tr:'#e63946', hair:'bald',   ovr:96, r:1, x:38, y:49},
  {id:'fb-cruyff',  n:'קרויף',   alt:'שפרויף',   pos:'קשר',       ab:'ק', no:14, nat:'הולנד',    kit:['#ff7f00','#ffffff'], sh:'#ffffff', tr:'#1b1b1b', hair:'shaggy', hc:'#7a5432', ovr:95, r:1, x:62, y:49},
  {id:'fb-yamal',   n:'ימאל',    alt:'רמין ימר', pos:'קשר ימני',  ab:'ק', no:19, nat:'ספרד',     kit:['#d4102a','#ffd200'], sh:'#1b2a5c', tr:'#ffd200', hair:'buzz',   hc:'#1d1410', ovr:93, r:1, x:86, y:45},
  {id:'fb-ronaldo', n:'רונאלדו', alt:'גרונאלדו',        pos:'כנף שמאל',  ab:'ח', no:7,  nat:'פורטוגל',  kit:['#8a1730','#ffd200'], sh:'#0a6b3d', tr:'#0a6b3d', hair:'slick',  hc:'#1d1712', ovr:97, r:2, x:18, y:20},
  {id:'fb-pele',    n:'פלה',     alt:'פילה',          pos:'חלוץ',      ab:'ח', no:10, nat:'ברזיל',    kit:['#ffdf00','#0a7a3b'], sh:'#1d4fa3', tr:'#0a7a3b', hair:'short',  hc:'#141010', ovr:98, r:2, x:50, y:14},
  {id:'fb-messi',   n:'מסי',     alt:'נסי',        pos:'כנף ימין',  ab:'ח', no:10, nat:'ארגנטינה', kit:['stripes','#1b2a5c'], sh:'#1b2a5c', tr:'#1b2a5c', hair:'short',  hc:'#5a3a22', beard:1, ovr:99, r:3, x:82, y:20}
];

/* ---------------- SQUISHIES & SLIME ---------------- */
const SQUISH = [ // kind, name, rarity, softness
  ['burger','המבורגר',0,8],['butter','גוש חמאה',0,9],['toast','טוסט',0,7],['donut','דונאט',0,8],['berry','תות',0,6],['avocado','אבוקדו',0,7],
  ['cupcake','קאפקייק',1,9],['icecream','גלידה',1,8],['sushi','סושי',1,7],['uslime','סליים חד-קרן',2,10],['gslime','סליים גלקסיה',3,10]
];
function squishSVG(kind, cls){
  const O = 'stroke="#3b2a3a" stroke-width="2" stroke-linejoin="round"';
  const face = (x,y,s=1)=>`<ellipse cx="${x-9*s}" cy="${y}" rx="${3.2*s}" ry="${3.8*s}" fill="#3b2a3a"/><ellipse cx="${x+9*s}" cy="${y}" rx="${3.2*s}" ry="${3.8*s}" fill="#3b2a3a"/>
    <circle cx="${x-8*s}" cy="${y-1.6*s}" r="${1.2*s}" fill="#fff"/><circle cx="${x+10*s}" cy="${y-1.6*s}" r="${1.2*s}" fill="#fff"/>
    <ellipse cx="${x-15*s}" cy="${y+5*s}" rx="${4*s}" ry="${2.4*s}" fill="#ff7fa8" opacity=".55"/><ellipse cx="${x+15*s}" cy="${y+5*s}" rx="${4*s}" ry="${2.4*s}" fill="#ff7fa8" opacity=".55"/>
    <path d="M${x-3.5*s} ${y+4*s} Q${x} ${y+7.5*s} ${x+3.5*s} ${y+4*s}" stroke="#3b2a3a" stroke-width="${1.8*s}" fill="none" stroke-linecap="round"/>`;
  const jar = (g1, g2, g3, extra, id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g1}"/><stop offset=".5" stop-color="${g2}"/><stop offset="1" stop-color="${g3}"/></linearGradient></defs>
    <rect x="24" y="30" width="52" height="58" rx="12" fill="#eaf6ff" fill-opacity=".55" ${O}/>
    <path d="M27 54 Q38 44 50 53 Q62 62 73 51 L73 80 Q73 85 68 85 L32 85 Q27 85 27 80 Z" fill="url(#${id})"/>
    ${[[34,62],[62,72],[44,78],[66,60],[38,74],[56,66]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%2?1.6:1.1}" fill="#fff" opacity=".9"/>`).join('')}
    <rect x="21" y="22" width="58" height="12" rx="5" fill="${g2}" ${O}/>${extra}${face(50,70,.85)}
    <path d="M30 36 Q28 50 30 60" stroke="#fff" stroke-width="3" opacity=".6" fill="none" stroke-linecap="round"/>`;
  const body = {
    burger: `<rect x="18" y="66" width="64" height="16" rx="8" fill="#f2a64a" ${O}/><rect x="15" y="56" width="70" height="13" rx="6.5" fill="#7a4a2b" ${O}/>
      <path d="M17 56 L83 56 L76 63 L68 57 L58 64 L48 57 L38 64 L28 57 L22 62 Z" fill="#ffd23f"/>
      <path d="M15 54 Q21 47 27 54 Q33 47 39 54 Q45 47 51 54 Q57 47 63 54 Q69 47 75 54 Q81 47 86 54 L86 57 L14 57 Z" fill="#79d36b"/>
      <path d="M16 52 Q16 18 50 18 Q84 18 84 52 Z" fill="#f2a64a" ${O}/>
      ${[[34,28,-20],[46,23,0],[60,25,20],[70,34,30],[28,38,-30]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="3" ry="1.6" fill="#fff3c4" transform="rotate(${r} ${x} ${y})"/>`).join('')}${face(50,40)}`,
    butter: `<polygon points="18,44 50,30 82,44 50,58" fill="#fff4b0" ${O}/><polygon points="18,44 50,58 50,84 18,70" fill="#ffe36e" ${O}/><polygon points="50,58 82,44 82,70 50,84" fill="#f6cf3c" ${O}/>
      <path d="M30 42 Q40 38 46 41" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8" stroke-linecap="round"/>${face(50,70,.8)}`,
    toast: `<path d="M18 40 Q18 18 36 21 Q50 10 64 21 Q82 18 82 40 L82 82 Q82 87 77 87 L23 87 Q18 87 18 82 Z" fill="#d68b45" ${O}/>
      <path d="M26 42 Q26 28 38 30 Q50 21 62 30 Q74 28 74 42 L74 79 L26 79 Z" fill="#ffd9a3"/>${face(50,56)}`,
    donut: `<circle cx="50" cy="54" r="36" fill="#e3a05b" ${O}/><path d="M18 52 Q16 24 50 20 Q84 24 82 52 Q80 62 74 58 Q70 70 62 62 Q56 72 50 64 Q44 72 38 62 Q30 70 26 58 Q20 62 18 52 Z" fill="#ff8fcf"/>
      <circle cx="50" cy="44" r="9" fill="#fff8ec" ${O}/>${[[30,36,'#53d3f5',30],[66,32,'#ffd23f',-20],[38,26,'#79d36b',60],[70,46,'#fff',10],[28,50,'#a99bff',-40],[60,24,'#ff6f61',80]].map(([x,y,c,r])=>`<rect x="${x-3.5}" y="${y-1.3}" width="7" height="2.6" rx="1.3" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('')}${face(50,72,.8)}`,
    berry: `<path d="M50 90 C22 78 14 52 25 37 C33 27 67 27 75 37 C86 52 78 78 50 90 Z" fill="#ff4f6d" ${O}/>
      ${[[34,48],[64,46],[40,74],[60,76],[28,60],[72,62],[50,84]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.4" fill="#ffe27a"/>`).join('')}
      <path d="M32 34 L40 20 L50 29 L60 20 L68 34 Q50 41 32 34 Z" fill="#5fcf6b" ${O}/>${face(50,58)}`,
    avocado: `<path d="M50 10 C67 10 82 40 82 60 C82 79 68 91 50 91 C32 91 18 79 18 60 C18 40 33 10 50 10 Z" fill="#5b8f3a" ${O}/>
      <path d="M50 18 C62 18 74 42 74 60 C74 75 63 83 50 83 C37 83 26 75 26 60 C26 42 38 18 50 18 Z" fill="#d6f0a0"/><circle cx="50" cy="65" r="13" fill="#a8693f" ${O}/><circle cx="46" cy="61" r="3" fill="#fff" opacity=".4"/>${face(50,40,.75)}`,
    cupcake: `<path d="M24 56 L76 56 L69 89 L31 89 Z" fill="#8fd3ff" ${O}/>${[34,42,50,58,66].map(x=>`<line x1="${x}" y1="58" x2="${x+(x-50)*.12}" y2="87" stroke="#5fb4e6" stroke-width="2"/>`).join('')}
      <ellipse cx="50" cy="54" rx="31" ry="10" fill="#ffb3d9" ${O}/><ellipse cx="50" cy="44" rx="23" ry="9" fill="#ffc6e3" ${O}/><ellipse cx="50" cy="35" rx="14" ry="7" fill="#ffd6ec" ${O}/>
      <circle cx="50" cy="24" r="6" fill="#ff3b5c" ${O}/><path d="M50 18 Q53 10 59 9" stroke="#3b7a3b" stroke-width="2" fill="none"/>${face(50,72,.8)}`,
    icecream: `<path d="M33 54 L67 54 L50 93 Z" fill="#e3a35c" ${O}/><path d="M38 62 L58 82 M62 62 L44 84 M44 60 L62 74 M56 60 L40 74" stroke="#c07c3a" stroke-width="1.6"/>
      <path d="M26 56 Q20 28 50 22 Q80 28 74 56 Q68 63 62 56 Q56 65 50 56 Q44 65 38 56 Q32 63 26 56 Z" fill="#9ff2d0" ${O}/>${face(50,42)}`,
    sushi: `<rect x="18" y="44" width="64" height="38" rx="16" fill="#fffaf0" ${O}/><rect x="18" y="66" width="64" height="12" fill="#2f3e3a"/>
      <path d="M14 46 Q50 22 86 46 Q88 54 79 54 Q50 40 21 54 Q12 54 14 46 Z" fill="#ff9a76" ${O}/><path d="M30 42 Q38 36 44 40 M52 34 Q60 32 66 38" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>${face(50,60,.85)}`,
    uslime: jar('#ffb3e6','#c79bff','#9bd2ff', '<path d="M47 22 L50 10 L53 22 Z" fill="#ffd166" stroke="#3b2a3a" stroke-width="1.5"/>', 'gU'),
    gslime: jar('#1e1b5c','#6a3fd1','#1a6fb5', '<path d="M40 14 l2 4 4 1 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -1 Z" fill="#ffd166"/><path d="M60 12 l1.5 3 3 .5 -2 2 .5 3 -3 -1.5 -3 1.5 .5 -3 -2 -2 3 -.5 Z" fill="#fff"/>', 'gG')
  }[kind] || '';
  return `<svg class="sq ${cls||''}" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="93" rx="30" ry="4" fill="#000" opacity=".15"/>${body}</svg>`;
}
function squishSound(){ tone(240,0,.12,'sine',.22); tone(170,.07,.2,'sine',.18); tone(420,.18,.08,'triangle',.06); }
function shelfScreen(){
  clearFx();
  const items = CARDS.filter(c=>c.s==='squish'), have = items.filter(c=>S.cards[c.id]).length;
  app.innerHTML = ''; app.appendChild(topbar('מדף הסקווישים', ()=>shop('cards')));
  const rows = [items.slice(0,4), items.slice(4,8), items.slice(8)];
  app.insertAdjacentHTML('beforeend', `<div class="panel pad wide p-shelf">
    <div class="teamhead"><div><b>${have}/${items.length}</b><small>סקווישים</small></div><div><b>${items.filter(c=>c.r>=2&&S.cards[c.id]).length}/2</b><small>סליים מיוחד</small></div><div><b>🧁</b><small>${G('גע','געי')} כדי למעוך</small></div></div>
    <div class="shelfwall">${rows.map(r=>`<div class="shelfrow">${r.map(c=>`<button class="sqslot ${S.cards[c.id]?'have':''}" data-id="${c.id}" aria-label="${S.cards[c.id]?c.n:'סקוויש מסתורי'}">${S.cards[c.id] ? squishSVG(c.sq) : `<span class="sqq r${c.r}">?</span>`}<small>${S.cards[c.id]?c.n:RARITY[c.r].name}</small></button>`).join('')}</div><div class="plank"></div>`).join('')}</div>
    <p class="note">${have<items.length ? `${G('אסוף','אספי')} את כל הסקווישים מחבילות "סקווישים וסליים", או ${G('קנה','קני')} סקוויש מסתורי בכוכבים. מדף מלא = בונוס ${TEAM_BONUS}⭐!` : '🎉 המדף מלא! איזה אוסף!'}</p></div>`);
  app.querySelectorAll('.sqslot').forEach(b=>b.onclick=()=>{
    const c = cardById(b.dataset.id);
    if(!S.cards[c.id]){ SFX.flip(); showCard(c, shelfScreen); return; }
    squishSound(); b.classList.remove('squish'); void b.offsetWidth; b.classList.add('squish');
    const s=h('span','fl','💗'); s.style.left='50%'; s.style.bottom='60%'; b.appendChild(s); setTimeout(()=>s.remove(),1600);
  });
}

const legendName = p => `${REAL_NAMES ? p.n : p.alt}-בוט`;
const CARDS = LEGENDS.map(p=>({ id:p.id, s:'ball', n:legendName(p), r:p.r, leg:p }))
  .concat(SQUISH.map(([k,n,r,soft])=>({ id:'sq-'+k, s:'squish', n, r, sq:k, soft })))
  .concat([
  ['alien','גלגלון','👽',0],['alien','פיקסלון','👾',0],['alien','צלחתון','🛸',0],['alien','תמנונה','🐙',0],['alien','רירון','🦠',0],['alien','עין-אחת','👁️',0],
  ['alien','מלך הכוכבים','👑👽',1],['alien','כוכבית','🌟👾',1],['alien','ענקון','👹',2],['alien','החייזר הזהוב','✨👽',3],
  ['myth','חד-קרנית','🦄',0],['myth','דינו-רקס','🦖',0],['myth','ברונטו','🦕',0],['myth','זאב-ירח','🐺',0],['myth','בת-ים','🧜',0],['myth','פיה','🧚',0],
  ['myth','נשר האש','🦅🔥',1],['myth','קרקן','🦑',1],['myth','דרקון-על','🐉',2],['myth','מלך הדרקונים','🐲👑',3],
  ['space','רקטונת','🚀',0],['space','לווינון','🛰️',0],['space','שביט','☄️',0],['space','טבעתון','🪐',0],['space','כוכב נופל','🌠',0],['space','טלסקופ-על','🔭',0],
  ['space','אסטרו-רובי','🧑‍🚀',1],['space','ירח מלא','🌕',1],['space','חור שחור','🌀',2],['space','הגלקסיה','🌌',3]
].map(([s,n,e,r],i)=>({ id:'c'+(i+10), s, n, e, r, pw: 2+((i*3)%6)+r*2, sp: 2+((i*5)%7)+r })));
const cardById = id => CARDS.find(c=>c.id===id);

/* the first version had 10 emoji football cards (c0..c9): turn each into a legend of the same rarity */
function migrateCards(p){
  if(p.cards['fb-trent']){ p.cards['fb-yamal'] = (p.cards['fb-yamal']||0) + p.cards['fb-trent']; delete p.cards['fb-trent']; }   // v3: Trent left the team for Lamine Yamal
  if(p.cardsV2) return;
  const old = ['c0','c1','c2','c3','c4','c5','c6','c7','c8','c9'].filter(id=>p.cards[id]);
  const oldR = {c6:1,c7:1,c8:2,c9:3};
  old.forEach(id=>{ const r=oldR[id]||0; const pool=LEGENDS.filter(l=>l.r===r); const pick1 = pool.find(l=>!p.cards[l.id]) || pool[0]; p.cards[pick1.id]=(p.cards[pick1.id]||0)+p.cards[id]; delete p.cards[id]; });
  p.cardsV2 = true;
}

/* robot football player, drawn in the legend's national colours */
function botSVG(L, cls){
  const [k1, k2] = L.kit, stripes = k1==='stripes', id = 'k'+L.id.replace(/\W/g,'');
  const shirt = stripes ? `url(#${id})` : k1, num = stripes ? '#1b2a5c' : k2;
  const hc = L.hc || '#222';
  const hair = {
    long:   `<path d="M26 34 Q26 12 50 11 Q74 12 74 34 L76 58 L68 56 L68 30 Q50 20 32 30 L32 56 L24 58 Z" fill="${hc}"/>`,
    short:  `<path d="M27 32 Q28 11 50 11 Q72 11 73 32 Q62 22 50 22 Q38 22 27 32 Z" fill="${hc}"/>`,
    buzz:   `<path d="M29 28 Q31 13 50 13 Q69 13 71 28 Q60 21 50 21 Q40 21 29 28 Z" fill="${hc}"/>`,
    shaggy: `<path d="M25 36 Q22 10 50 9 Q78 10 75 36 L72 44 L70 28 Q58 24 50 30 Q40 22 30 28 L28 44 Z" fill="${hc}"/>`,
    curly:  `<g fill="${hc}">${[[30,22],[38,15],[48,12],[58,13],[67,17],[72,26],[27,31],[73,34]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7.5"/>`).join('')}</g>`,
    slick:  `<path d="M27 32 Q26 8 54 7 Q72 9 73 30 Q66 20 56 19 Q42 20 27 32 Z" fill="${hc}"/>`,
    bald:   `<ellipse cx="41" cy="20" rx="7" ry="3" fill="#ffffff" opacity=".7"/>`
  }[L.hair] || '';
  const beard = L.beard ? `<path d="M31 50 Q50 66 69 50 L69 56 Q50 70 31 56 Z" fill="${hc}"/>` : '';
  const gloves = L.gk ? `<circle cx="17" cy="84" r="7" fill="#ffb347" stroke="#22245e" stroke-width="1.5"/><circle cx="83" cy="84" r="7" fill="#ffb347" stroke="#22245e" stroke-width="1.5"/>` :
    `<circle cx="17" cy="84" r="5" fill="#cfd6e6"/><circle cx="83" cy="84" r="5" fill="#cfd6e6"/>`;
  const ball = /חלוץ|כנף/.test(L.pos) ? `<circle cx="74" cy="122" r="7" fill="#fff" stroke="#22245e" stroke-width="1.5"/><path d="M74 117 L78 121 L76 126 L72 126 L70 121 Z" fill="#22245e"/>` : '';
  return `<svg class="bot ${cls||''}" viewBox="0 0 100 132" aria-hidden="true">
    ${stripes ? `<defs><pattern id="${id}" width="12" height="10" patternUnits="userSpaceOnUse"><rect width="6" height="10" fill="#75aadb"/><rect x="6" width="6" height="10" fill="#ffffff"/></pattern></defs>` : ''}
    <ellipse cx="50" cy="127" rx="26" ry="4" fill="#000" opacity=".18"/>
    <rect x="36" y="100" width="11" height="20" rx="4" fill="#cfd6e6"/><rect x="53" y="100" width="11" height="20" rx="4" fill="#cfd6e6"/>
    <rect x="33" y="117" width="15" height="7" rx="3" fill="#22245e"/><rect x="52" y="117" width="15" height="7" rx="3" fill="#22245e"/>
    <path d="M32 92 H68 L70 106 H30 Z" fill="${L.sh||'#22245e'}" stroke="#22245e" stroke-width="1.2"/>
    <path d="M22 66 L36 58 H64 L78 66 L84 82 L72 86 L69 96 H31 L28 86 L16 82 Z" fill="${shirt}" stroke="#22245e" stroke-width="1.5" stroke-linejoin="round"/>
    ${L.tr ? `<path d="M16 82 L28 86 L29.6 79.5 L18.4 76 Z M84 82 L72 86 L70.4 79.5 L81.6 76 Z" fill="${L.tr}"/><path d="M42 58 L50 66 L58 58" stroke="${L.tr}" stroke-width="3.5" fill="none" stroke-linejoin="round"/>` : ''}
    <text x="50" y="86" text-anchor="middle" font-family="Fredoka,system-ui,sans-serif" font-weight="700" font-size="17" fill="${num}">${L.no}</text>
    ${gloves}
    <line x1="50" y1="4" x2="50" y2="12" stroke="#cfd3ff" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="4" r="4" fill="#ffc93c"/>
    <rect x="26" y="14" width="48" height="44" rx="16" fill="#cfd6e6"/>
    ${hair}
    <rect x="32" y="26" width="36" height="24" rx="9" fill="#22245e"/>
    <circle cx="42" cy="37" r="4.5" fill="#7ff5ff"/><circle cx="58" cy="37" r="4.5" fill="#7ff5ff"/>
    <path d="M44 44 Q50 48 56 44" stroke="#7ff5ff" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    ${beard}${ball}
  </svg>`;
}

function cardHTML(c, opts){
  opts = opts||{};
  if(opts.hidden) return `<div class="tcard back ${opts.small?'small':''}"><span>?</span></div>`;
  const count = S.cards[c.id]||0, show = count || opts.show;
  if(!show) return `<div class="tcard mystery r${c.r} ${opts.small?'small':''}"><span class="mq">?</span><div class="tc-r">${RARITY[c.r].name}</div></div>`;
  if(c.cr) return creatureCardHTML(c, opts, count);   // star creatures (creatures.js)
  if(c.leg){
    const p = c.leg;
    return `<div class="tcard fb r${c.r} ${opts.small?'small':''} ${show?'':'miss'}">
      <div class="fb-top"><b>${show?p.ovr:'??'}</b><small>${p.ab}</small></div>
      <div class="fb-art">${botSVG(p)}</div>
      <div class="tc-n">${show?c.n:'???'}</div>
      ${opts.small ? '' : `<div class="fb-meta">${p.pos} · ${p.nat}</div><div class="tc-r">${RARITY[c.r].name}</div>`}
      ${count>1 && opts.small ? `<b class="tc-x">×${count}</b>`:''}
    </div>`;
  }
  if(c.sq) return `<div class="tcard sqc r${c.r} ${opts.small?'small':''} ${show?'':'miss'}">
      <div class="fb-art">${squishSVG(c.sq)}</div><div class="tc-n">${show?c.n:'???'}</div>
      ${opts.small ? '' : `<div class="fb-meta">${c.r>=2?'מתיחות':'רכות'}: ${'💗'.repeat(Math.round(c.soft/2))}</div><div class="tc-r">${RARITY[c.r].name}</div>`}
      ${count>1 && opts.small ? `<b class="tc-x">×${count}</b>`:''}</div>`;
  return `<div class="tcard r${c.r} ${opts.small?'small':''} ${show?'':'miss'}">
    <div class="tc-e">${c.e}</div><div class="tc-n">${show?c.n:'???'}</div>
    ${opts.small ? '' : `<div class="tc-st"><span>⚡${c.pw}</span><span>💨${c.sp}</span></div><div class="tc-r">${RARITY[c.r].name}</div>`}
    ${count>1 && opts.small ? `<b class="tc-x">×${count}</b>`:''}
  </div>`;
}
function weightedPick(pool){
  const tot = pool.reduce((s,c)=>s+RARITY[c.r].w,0); let x = Math.random()*tot;
  for(const c of pool){ x -= RARITY[c.r].w; if(x<=0) return c; } return pool[pool.length-1];
}
/* a pack of PACK_SIZE from one series (or mixed); at least one new card while any are missing */
function rollPack(series){
  const pool = (series ? CARDS.filter(c=>c.s===series) : CARDS).filter(c=>!crownOnly(c));
  const got = Array.from({length:PACK_SIZE}, ()=>weightedPick(pool));
  const missing = pool.filter(c=>!S.cards[c.id] && !got.includes(c));
  if(missing.length && got.every(c=>S.cards[c.id])) got[PACK_SIZE-1] = weightedPick(missing);
  return got;
}
/* free = a gift pack (lets the child choose the series first) */
/* free: true, or 'gift' for Robi's gift pack (tour.js), which is marked as given only here, once its cards are in */
function openPack(free, then, series){
  if(free && series===undefined){ packChooser(s=>openPack(free, then, s)); return; }
  const cost = series ? PACK_COST : MIX_COST;
  if(!free){ if(S.stars < cost){ SFX.soft(); toastLite(`צריך עוד ${cost-S.stars} ⭐ בשביל חבילה`); return; } S.stars -= cost; }
  const got = rollPack(series); const dupFlags = []; let refund = 0;
  got.forEach(c=>{ const had = S.cards[c.id]||0; dupFlags.push(had>0); if(had>0) refund += DUP_REFUND; S.cards[c.id] = had+1; });
  S.stars += refund; if(free==='gift' && isObj(S.tips)) S.tips.gift = true; save();
  const sName = series ? SERIES.find(s=>s.id===series).name : 'חבילה מעורבת';
  const o = h('div','overlay pad packov', `<h2>${free?'🎁 חבילה במתנה!':'🃏 '+sName}</h2><p>${G('לחץ','לחצי')} על כל קלף כדי להפוך אותו</p>
    <div class="packrow">${got.map((c,i)=>`<button class="flipc" data-i="${i}"><div class="fin"><div class="ff fb">${cardHTML(c,{hidden:true})}</div><div class="ff ft">${cardHTML(c,{show:true})}</div></div></button>`).join('')}</div>
    <p id="pmsg" class="note"></p><button class="btn btn-go" id="pok" hidden>מעולה! ⬅</button>`);
  app.appendChild(o);
  flipCoach(o);
  let flipped = 0;
  o.querySelectorAll('.flipc').forEach(b=>b.onclick=()=>{
    if(b.classList.contains('open')) return;
    flipCoached(o);
    b.classList.add('open'); const c = got[+b.dataset.i]; flipped++;
    if(c.r>0){ SFX.rare(c.r); if(c.r>=2) confetti(30+c.r*15); } else SFX.flip();
    if(c.id==='fb-messi' && !dupFlags[+b.dataset.i]) setTimeout(()=>say(REAL_NAMES ? 'Wow! Messi!' : 'Wow! A legendary card!'), 500);
    if(c.id==='fb-yamal' && REAL_NAMES && !dupFlags[+b.dataset.i]) setTimeout(()=>say('Lamine Yamal!'), 500);
    b.insertAdjacentHTML('beforeend', dupFlags[+b.dataset.i] ? `<span class="dup">כפול! ${gain(DUP_REFUND)}</span>` : `<span class="dup new">חדש!</span>`);
    if(flipped===PACK_SIZE){ o.querySelector('#pok').hidden=false; const s = seriesDone();
      o.querySelector('#pmsg').innerHTML = s ? `🏆 השלמת את הסדרה "${s.name}"! ${gain(50)}` : `יש לך ${ownedCount()} מתוך ${CARDS.length} קלפים`; }
  });
  o.querySelector('#pok').onclick = ()=>{ o.remove(); then(); };
}
/* the first time ever (tour.js): Robi says that you choose the kind of pack, and the choices glow */
function packChooser(cb){
  const c = typeof coachFor==='function' ? coachFor('chooser') : null;
  const o = h('div','overlay pad', `<h2>🎁 איזו חבילה ${G('תרצה','תרצי')}?</h2>${c ? `<p class="coach">${esc(c.t)}</p>` : ''}
    <div class="col">${favSeries().map(s=>{ const cs=CARDS.filter(c=>c.s===s.id); return `<button class="btn btn-ghost" data-s="${s.id}">${s.e} ${s.name} <small>${cs.filter(c=>S.cards[c.id]).length}/${cs.length}</small></button>`; }).join('')}
    <button class="btn btn-ghost" data-s="">🎲 מעורבת</button></div>`);
  app.appendChild(o);
  if(c){ o.querySelector('.col').classList.add('tour-glow');      // the line over, a short phone scrolls to the mixed pack it named (tour.js)
    sayHe(c.t).then(spoke=>{ const m = o.querySelector('[data-s=""]'); if(spoke && o.isConnected && m && typeof tourSeen==='function' && !tourSeen(m)) tourScroll(m, 'nearest', true); }); }
  o.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{ SFX.tap(); if(c) hush(); o.remove(); cb(b.dataset.s||null); });
}
/* the first card flip ever (a pack or a bought card): Robi reads the overlay's own instruction, and a hand points at the first card until a card is flipped */
function flipCoach(o, one){
  try{      // a coaching problem must never leave the child on a pack that can't be flipped
    if(typeof coachFor!=='function' || !coachFor('flip', one ? '1' : '')) return;
    const f = o.querySelector('.flipc'); if(f) f.classList.add('coach-pt','coach-dn');
    const p = o.querySelector('p'); if(p) sayHe(p.textContent);
  }catch(e){ console.warn(e); }
}
const flipCoached = o => o.querySelectorAll('.coach-pt').forEach(x=>x.classList.remove('coach-pt','coach-dn'));
function ownedCount(){ return CARDS.filter(c=>S.cards[c.id]).length; }
function seriesDone(){
  S.seriesDone = S.seriesDone || {};
  for(const s of SERIES){ if(!S.seriesDone[s.id] && CARDS.filter(c=>c.s===s.id).every(c=>S.cards[c.id])){
    S.seriesDone[s.id]=true; S.stars+=50; if(s.id==='ball' && !S.teamBonus){ S.teamBonus=true; S.stars+=TEAM_BONUS; } if(s.id==='squish' && !S.shelfBonus){ S.shelfBonus=true; S.stars+=TEAM_BONUS; } save(); confetti(80); return s; } }
  return null;
}

/* ---------------- TEAM (3-4-3) ---------------- */
function teamScreen(){
  clearFx();
  const owned = LEGENDS.filter(p=>S.cards[p.id]);
  const power = owned.length ? Math.round(owned.reduce((s,p)=>s+p.ovr,0)/11) : 0;
  app.innerHTML = ''; app.appendChild(topbar('הקבוצה שלי', ()=>shop('cards')));
  const t = today(), played = S.matchDay===t;
  app.insertAdjacentHTML('beforeend', `<div class="panel pad wide p-team">
    <div class="teamhead"><div><b>${owned.length}/11</b><small>שחקנים</small></div><div><b>${power}</b><small>כוח הקבוצה</small></div><div><b>${FORMATION}</b><small>מערך</small></div></div>
    <div class="pitchbig">${LEGENDS.map(p=>`<button class="slot2 ${S.cards[p.id]?'have':''}" data-id="${p.id}" style="left:${p.x}%;top:${p.y}%">
       ${S.cards[p.id] ? botSVG(p,'mini') : '<span class="q">?</span>'}<small>${S.cards[p.id] ? (REAL_NAMES?p.n:p.alt) : p.pos}</small></button>`).join('')}</div>
    <p class="note">${owned.length<11 ? `${G('אסוף','אספי')} את כל 11 האגדות מחבילות "אגדות הכדורגל". קבוצה מלאה = בונוס ${TEAM_BONUS}⭐!` : '🏆 הקבוצה מלאה! אין עליכם!'}</p>
    <button class="btn ${owned.length>=MATCH_MIN&&!played?'btn-go':'btn-ghost'}" id="match" ${owned.length>=MATCH_MIN&&!played?'':'disabled'}>⚽ משחק נגד ${LEAGUE[league().lvl][0]} ${owned.length<MATCH_MIN?`(צריך ${MATCH_MIN} שחקנים)`:played?'(שיחקתם היום, מחר עוד משחק)':''}</button>
    ${owned.length>=MATCH_MIN || S.matchDay ? leagueHTML() : ''}
  </div>`);
  app.querySelectorAll('.slot2.have').forEach(b=>b.onclick=()=>{ SFX.flip(); showCard(cardById(b.dataset.id)); });
  const m = document.getElementById('match'); if(m) m.onclick = ()=>friendlyMatch(owned);
  if(typeof tourAt==='function') tourAt('team');
}
/* ---------------- THE GALAXY LEAGUE: a ladder of alien teams, weakest first. Before each match, a short practice:
   every right answer is a power kick in the match. A win moves up a team; a loss never moves down. Beat the last team: a cup, and a new season ---------------- */
const LEAGUE = [['גלגלוני מאדים','🪐',.05], ['פיקסלוני הירח','🌙',.2], ['צלחתוני שבתאי','🛸',.35], ['ענקוני צדק','👾',.5], ['כוכבוני השביל','☄️',.62], ['רובוטוני הערפילית','🤖',.75], ['אלופי הגלקסיה','👽',.88]];
const CUP_BONUS = 30, DRILL_N = 3;
function league(){ if(!isObj(S.league)) S.league = {lvl:0, cups:0}; S.league.lvl = Math.min(LEAGUE.length - 1, +S.league.lvl || 0); S.league.cups = +S.league.cups || 0; return S.league; }
function leagueHTML(){
  const lg = league();
  const cups = lg.cups ? `<span class="cups" aria-label="${lg.cups} גביעים">${'🏆'.repeat(Math.min(lg.cups, 5))}${lg.cups > 5 ? '×' + lg.cups : ''}</span>` : '';
  const rows = LEAGUE.map((t, i) => `<li class="${i < lg.lvl ? 'won' : i === lg.lvl ? 'next' : ''}"><span>${t[1]}</span>${t[0]}${i < lg.lvl ? ' <b>✓</b>' : i === lg.lvl ? ' <b>← היריבה הבאה</b>' : ''}</li>`).join('');
  return `<div class="league"><h3>🏆 ליגת הגלקסיה ${cups}</h3><ol class="lgl">${rows}</ol>
    <p class="note">ניצחון מעלה ליריבה הבאה, והפסד לא מוריד. מי ${G('שמנצח','שמנצחת')} את כולן זוכה בגביע! לפני כל משחק יש אימון קצר: כל תשובה נכונה היא בעיטה חזקה.</p></div>`;
}
/* the practice: words the child knows (pick the picture of an English word) and number facts for the grade */
function drillQ(kind){
  const shuf = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  if(kind === 'en'){
    // the wrong pictures: words of the child's own levels (a child on level 1: level 1's, as before level 2), never a look-alike of another option
    const pool = typeof roadWords === 'function' ? roadWords() : ALLWORDS, w = shuf(known())[0], others = shuf(pool.filter(x => x.e !== w.e && x.en !== w.en));
    const opts = shuf([w].concat(typeof noLook === 'function' ? noLook([w].concat(others), 3).slice(1) : others.slice(0, 2)));
    return { q:`<span class="en">${w.en}</span>`, say:w.en, he:'מה זה?', opts: opts.map(x => x.e), pics: opts.map(wordPic), ans: opts.indexOf(w), big:true };
  }
  const g = S.grade, R = n => 1 + Math.floor(Math.random() * n); let a, b, op, ans;
  if(g <= 1){ a = R(6); b = R(10 - a); op = '+'; ans = a + b; }
  else if(g === 2){ if(Math.random() < .5){ a = R(12); b = R(20 - a); op = '+'; ans = a + b; } else { a = 6 + R(14); b = R(a - 1); op = '−'; ans = a - b; } }
  else if(g === 3){ a = 1 + R(5); b = 1 + R(9); op = '×'; ans = a * b; }
  else { a = 2 + R(g >= 5 ? 10 : 8); b = 2 + R(8); if(g >= 5 && Math.random() < .4){ ans = b; a = a * b; b = a / ans; ans = a / b; op = ':'; } else { op = '×'; ans = a * b; } }
  const opts = shuf([ans].concat(shuf([ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans + 3].filter(d => d >= 0)).slice(0, 2)));
  return { q:`<span dir="ltr">${a} ${op} ${b} = ?</span>`, he:'כמה זה?', opts: opts.map(String), ans: opts.indexOf(ans) };
}
function drill(o){
  const words = typeof known === 'function' && known().length >= 4, kinds = Array.from({length:DRILL_N}, (_, i) => words && i % 2 === 0 ? 'en' : 'ma');
  return new Promise(done => {
    let i = 0, kicks = 0;
    const box = o.querySelector('#drill'), dots = o.querySelector('#kicks');
    const dotHTML = () => Array.from({length:DRILL_N}, (_, k) => `<i class="${k < kicks ? 'on' : k < i ? 'miss' : ''}">⚽</i>`).join('');
    function next(){
      if(!o.isConnected) return;
      dots.innerHTML = dotHTML();
      if(i >= DRILL_N){
        box.innerHTML = `<p class="drill-end">${kicks ? `${kicks === 1 ? 'בעיטה חזקה אחת מחכה' : kicks + ' בעיטות חזקות מחכות'} במשחק! 💥` : 'יוצאים למשחק!'}</p>`;
        setTimeout(() => done(kicks), 1200); return;
      }
      const q = drillQ(kinds[i]);
      box.innerHTML = `<p class="drill-he">${q.he}</p><div class="drill-q">${q.q}</div><div class="drill-opts">${q.opts.map((x, k) => `<button class="btn btn-ghost${q.big ? ' big' : ''}" data-k="${k}">${q.pics ? q.pics[k] : x}</button>`).join('')}</div>`;
      if(q.say) say(q.say);
      box.querySelectorAll('[data-k]').forEach(btn => btn.onclick = () => {
        box.querySelectorAll('[data-k]').forEach(x => x.disabled = true);
        const ok = +btn.dataset.k === q.ans; i++;
        if(ok){ kicks++; btn.classList.add('right'); SFX.good(); }
        else { btn.classList.add('wrong'); box.querySelector(`[data-k="${q.ans}"]`).classList.add('right'); SFX.soft(); }
        setTimeout(next, ok ? 700 : 1400);
      });
    }
    next();
  });
}
async function friendlyMatch(owned){
  S.matchDay = today(); save();
  const lg = league(), [tn, te, opp] = LEAGUE[lg.lvl], strength = owned.length / 11;
  const o = h('div','overlay pad match', `<h2>⚽ אימון לפני המשחק</h2><p class="drill-sub">נגד ${te} ${tn}. כל תשובה נכונה היא בעיטה חזקה!</p>
    <div class="kicks" id="kicks"></div><div class="drill" id="drill"></div>`);
  app.appendChild(o);
  const kicks = await drill(o);
  if(!o.isConnected) return;
  // the match: five ordinary moves and one power kick per right answer, in a random order
  const shooters = owned.filter(p => p.ab !== 'ש'), evs = [];
  for(let i = 0; i < 5; i++){
    const r = Math.random(), pu = .18 + .3 * strength - .12 * opp, pt = .08 + .3 * opp - .05 * strength;
    if(r < pu) evs.push(['us', pick(shooters)]); else if(r > 1 - pt) evs.push(['them']);
  }
  for(let i = 0; i < kicks; i++) evs.splice(Math.floor(Math.random() * (evs.length + 1)), 0, ['power', pick(shooters), Math.random() < Math.max(.3, .55 + .2 * strength - .25 * opp)]);
  o.innerHTML = `<h2>⚽ רובי FC 🆚 ${tn} ${te}</h2><div class="score"><span id="su">0</span> : <span id="st">0</span></div><div class="feed" id="feed"></div><button class="btn btn-go" id="mok" hidden>מעולה! ⬅</button>`;
  SFX.whistle();
  let a = 0, b = 0;
  const feed = o.querySelector('#feed'), line = (cls, html) => { feed.insertAdjacentHTML('beforeend', `<div class="ev ${cls}">${html}</div>`); feed.scrollTop = feed.scrollHeight; };
  for(const ev of evs){
    await wait(1300); if(!o.isConnected) return;
    if(ev[0] === 'us'){ a++; o.querySelector('#su').textContent = a; SFX.cheer(); line('us', `${botSVG(ev[1],'tiny')} גול של ${legendName(ev[1])}!`); }
    else if(ev[0] === 'them'){ b++; o.querySelector('#st').textContent = b; SFX.soft(); line('them', `${te} גול של ${tn}`); }
    else if(ev[2]){ a++; o.querySelector('#su').textContent = a; SFX.cheer(); line('us power', `💥 בעיטה חזקה של ${legendName(ev[1])}: גול!`); }
    else { SFX.soft(); line('power', `💥 בעיטה חזקה של ${legendName(ev[1])}, והשוער עצר!`); }
  }
  await wait(1200); if(!o.isConnected) return;
  SFX.whistle();
  const res = a > b ? 0 : a === b ? 1 : 2; let prize = MATCH_PRIZE[res], extra = '', cup = false;
  if(res === 0){
    if(lg.lvl >= LEAGUE.length - 1){ lg.lvl = 0; lg.cups++; prize += CUP_BONUS; cup = true; extra = `<div class="ev cup">🏆 זכיתם בגביע הגלקסיה! בונוס ${gain(CUP_BONUS)}<br><small>עונה חדשה מתחילה מההתחלה</small></div>`; }
    else { lg.lvl++; extra = `<div class="ev up">⬆️ עולים בליגה! היריבה הבאה: ${LEAGUE[lg.lvl][1]} ${LEAGUE[lg.lvl][0]}</div>`; }
  }
  S.stars += prize; S.total += prize; save();
  line('end', `${['🏆 ניצחון!','🤝 תיקו!','💪 הפסד, בפעם הבאה!'][res]} ${gain(prize)}`);
  if(extra){ feed.insertAdjacentHTML('beforeend', extra); feed.scrollTop = feed.scrollHeight; }
  if(res === 0){ confetti(cup ? 120 : 70); say('We won!'); }
  const ok = o.querySelector('#mok'); ok.hidden = false; ok.onclick = () => { o.remove(); teamScreen(); };
}

/* ---------------- PETS (drawn) ---------------- */
const PETS = { dragon:['🐉','דרקי'], dino:['🦖','דינו'], penguin:['🐧','פינגי'], fox:['🦊','שועלי'], cat:['🐱','מיצי'], unicorn:['🦄','קשתית'] };
const PET_LOOK = { dragon:{c:'#4cc38a',b:'#dcf8c8',d:'#2c9a62'}, dino:{c:'#ff9f43',b:'#ffe4bd',d:'#e0761b'}, penguin:{c:'#34407a',b:'#ffffff',d:'#202a57'},
  fox:{c:'#ff7a3d',b:'#fff1e3',d:'#c9521d'}, cat:{c:'#a99bff',b:'#f2eeff',d:'#7f6fe0'}, unicorn:{c:'#fff3fa',b:'#ffe1f1',d:'#f3a6cf'} };
const PET_COST = 40, TREAT_COST = 3, NEW_PET_COST = 120;   // first egg, a treat, every extra egg
const PET_HATCH = 3, PET_LESSON_XP = 2;                     // the egg hatches at PET_HATCH points; every lesson gives PET_LESSON_XP (core.js rewardLesson)
function petStage(p){ if(!p) return null; const x=p.xp; return x<PET_HATCH ? {n:0, label:'ביצה', scale:.85} : x<10 ? {n:1,label:'תינוק',scale:.7} : x<25 ? {n:2,label:'גדל',scale:.86} : {n:3,label:'גיבור',scale:1}; }
function petNext(p){ const x=p.xp; return x<PET_HATCH?PET_HATCH:x<10?10:x<25?25:null; }
const petHatchLessons = () => Math.ceil(PET_HATCH / PET_LESSON_XP);      // lessons until a new egg hatches
function petSVG(type, st, xp){
  const k = PET_LOOK[type] || PET_LOOK.cat, ink='#22245e';
  if(st===0){
    const crack = xp>=2 ? `<path d="M36 64 L46 58 L52 66 L60 56 L68 66 L76 58 L84 64" stroke="#b08d5c" stroke-width="2.5" fill="none" stroke-linejoin="round"/>` : '';
    return `<svg class="psvg" viewBox="0 0 120 120"><ellipse cx="60" cy="112" rx="26" ry="5" fill="#000" opacity=".2"/>
      <path d="M60 18 C86 18 94 56 94 76 C94 98 79 110 60 110 C41 110 26 98 26 76 C26 56 34 18 60 18 Z" fill="#fff6e8" stroke="#e3cfa9" stroke-width="2.5"/>
      <circle cx="46" cy="50" r="7" fill="${k.c}"/><circle cx="72" cy="40" r="5" fill="${k.d}"/><circle cx="74" cy="82" r="8" fill="${k.c}"/><circle cx="45" cy="88" r="5" fill="${k.d}"/>${crack}</svg>`;
  }
  const back = {
    dragon: `<path d="M30 66 Q4 52 10 28 Q22 46 38 52 Z" fill="${k.d}"/><path d="M90 66 Q116 52 110 28 Q98 46 82 52 Z" fill="${k.d}"/><path d="M88 96 Q110 102 114 82 L106 86 Q102 94 86 88 Z" fill="${k.c}"/>`,
    dino:   `<path d="M28 94 Q4 102 4 82 Q14 90 30 84 Z" fill="${k.c}"/>${[[38,48],[50,40],[62,38],[74,42],[84,52]].map(([x,y])=>`<path d="M${x-7} ${y+8} L${x} ${y-6} L${x+7} ${y+8} Z" fill="${k.d}"/>`).join('')}`,
    penguin:'',
    fox:    `<path d="M86 98 Q120 94 112 60 Q104 82 84 84 Z" fill="${k.c}"/><path d="M112 60 Q118 72 110 76 Q106 66 112 60 Z" fill="#ffffff"/>`,
    cat:    `<path d="M88 98 Q114 96 106 72 Q102 62 110 56" stroke="${k.c}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    unicorn:`<path d="M90 94 Q112 100 110 80" stroke="#c79bff" stroke-width="8" fill="none" stroke-linecap="round"/>`
  }[type] || '';
  const ears = {
    dragon: `<path d="M42 46 L36 26 L52 40 Z" fill="#ffd166"/><path d="M78 46 L84 26 L68 40 Z" fill="#ffd166"/>`,
    dino:   '',
    penguin:'',
    fox:    `<path d="M34 52 L32 22 L56 42 Z" fill="${k.c}"/><path d="M38 47 L37 30 L50 42 Z" fill="#ffd0c0"/><path d="M32 22 L36 30 L40 26 Z" fill="#3b2a2a"/><path d="M86 52 L88 22 L64 42 Z" fill="${k.c}"/><path d="M82 47 L83 30 L70 42 Z" fill="#ffd0c0"/><path d="M88 22 L84 30 L80 26 Z" fill="#3b2a2a"/>`,
    cat:    `<path d="M36 50 L36 26 L54 42 Z" fill="${k.c}"/><path d="M40 46 L40 32 L50 42 Z" fill="#ffc6e0"/><path d="M84 50 L84 26 L66 42 Z" fill="${k.c}"/><path d="M80 46 L80 32 L70 42 Z" fill="#ffc6e0"/>`,
    unicorn:`<path d="M38 48 L38 32 L50 42 Z" fill="${k.c}" stroke="${k.d}" stroke-width="1.5"/><path d="M82 48 L82 32 L70 42 Z" fill="${k.c}" stroke="${k.d}" stroke-width="1.5"/><path d="M55 42 L60 10 L65 42 Z" fill="#ffd166" stroke="#e0a800" stroke-width="1.5"/><path d="M57 34 L63 30 M56 26 L62 22" stroke="#e0a800" stroke-width="1.5"/>${[[34,52,'#ff9ccf'],[30,64,'#c79bff'],[34,76,'#9bd2ff'],[44,42,'#ff9ccf']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="8" fill="${c}"/>`).join('')}`
  }[type] || '';
  const dark = type==='penguin';
  const eyes = `<g class="peyes">${dark?`<ellipse cx="48" cy="64" rx="9" ry="10" fill="#fff"/><ellipse cx="72" cy="64" rx="9" ry="10" fill="#fff"/>`:''}
    <ellipse cx="48" cy="65" rx="6" ry="7.5" fill="${ink}"/><ellipse cx="72" cy="65" rx="6" ry="7.5" fill="${ink}"/>
    <circle cx="50" cy="62" r="2.4" fill="#fff"/><circle cx="74" cy="62" r="2.4" fill="#fff"/></g>`;
  const mouth = type==='penguin' ? `<path d="M54 74 L66 74 L60 82 Z" fill="#ff9f1c"/>` :
    `<path d="M54 77 Q60 82 66 77" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>${type==='fox'||type==='cat'?`<ellipse cx="60" cy="73" rx="3" ry="2.2" fill="${type==='fox'?'#3b2a2a':'#ff8fcf'}"/>`:''}`;
  const whisk = type==='cat' ? `<path d="M30 72 H42 M30 78 H42 M78 72 H90 M78 78 H90" stroke="${ink}" stroke-width="1.4" opacity=".6"/>` : '';
  const arms = type==='penguin' ? `<path d="M27 70 Q14 86 24 96 Q30 84 32 76 Z" fill="${k.d}"/><path d="M93 70 Q106 86 96 96 Q90 84 88 76 Z" fill="${k.d}"/>` : '';
  const feet = `<ellipse cx="46" cy="104" rx="10" ry="5.5" fill="${type==='penguin'?'#ff9f1c':k.d}"/><ellipse cx="74" cy="104" rx="10" ry="5.5" fill="${type==='penguin'?'#ff9f1c':k.d}"/>`;
  const acc = st===1 ? `<path d="M40 44 L46 34 L52 42 L58 32 L64 42 L70 34 L76 42 L80 46 Q60 38 40 44 Z" fill="#fff6e8" stroke="#e3cfa9" stroke-width="1.5"/>` :
    st===2 ? `<path d="M30 88 Q60 100 90 88 L90 95 Q60 107 30 95 Z" fill="#ff6f61"/><path d="M80 94 L86 108 L76 106 Z" fill="#e5534a"/>` :
    `<path d="M44 34 L48 22 L54 30 L60 18 L66 30 L72 22 L76 34 Z" fill="#ffc93c" stroke="#d99a0b" stroke-width="1.5"/><circle cx="60" cy="26" r="2.5" fill="#ff6f61"/>`;
  const cape = st===3 ? `<path d="M30 72 Q20 104 34 110 L86 110 Q100 104 90 72 Z" fill="#c94236"/>` : '';
  return `<svg class="psvg" viewBox="0 0 120 120"><ellipse cx="60" cy="112" rx="30" ry="5" fill="#000" opacity=".2"/>${cape}${back}
    <ellipse cx="60" cy="74" rx="35" ry="33" fill="${k.c}" stroke="${type==='unicorn'?k.d:'none'}" stroke-width="2"/>
    <ellipse cx="60" cy="86" rx="21" ry="18" fill="${k.b}"/>${arms}${feet}${ears}${eyes}
    <circle cx="38" cy="78" r="5" fill="#ff8fcf" opacity=".55"/><circle cx="82" cy="78" r="5" fill="#ff8fcf" opacity=".55"/>${mouth}${whisk}${acc}</svg>`;
}
function petHTML(p, cls){
  if(!p) return ''; const st = petStage(p);
  return `<span class="pet ${cls||''} st${st.n}" style="--ps:${st.scale}">${petSVG(p.type, st.n, p.xp)}${st.n===3?'<i class="spark">✨</i>':''}</span>`;
}

/* ---------------- SPACESHIP ---------------- */
// x/b = left/bottom in % of the room, s = size in % of room width
const SHIP = [
  {id:'rainbow', name:'קשת ענקית',    cost:100, kind:'rainbow', info:'קשת על כל הקיר'},
  {id:'poster',  name:'שער כדורגל',   cost:45,  kind:'goal',    info:'רובי בועט לשער!'},
  {id:'disco',   e:'🪩', name:'כדור דיסקו', cost:80, x:19, b:78, s:8,  act:'disco',  info:'מסיבת ריקודים'},
  {id:'guitar',  e:'🎸', name:'גיטרה',      cost:40, x:30, b:38, s:9,  act:'guitar', info:'רובי מנגן'},
  {id:'rocketm', e:'🚀', name:'דגם טיל',    cost:35, x:88, b:50, s:7,  act:'rocket', info:'הטיל טס בחדר'},
  {id:'trophy',  e:'🏆', name:'גביע',       cost:70, x:77, b:50, s:7,  act:'trophy', info:'מראה כמה מדבקות'},
  {id:'scope',   e:'🔭', name:'טלסקופ',     cost:45, x:66, b:30, s:10, act:'scope',  info:'כוכב נופל בחלון'},
  {id:'couch',   e:'🛋️', name:'ספה',        cost:40, x:48, b:29, s:13, act:'couch',  info:'רובי נח'},
  {id:'plant',   e:'🪴', name:'עציץ',       cost:15, x:39, b:29, s:8,  act:'plant',  info:'פרחים פורחים'},
  {id:'fish',    e:'🐠', name:'אקווריום',   cost:50, x:3,  b:47, s:6,  act:'fish',   info:'הדג שוחה', box:1},
  {id:'bed',     e:'🛏️', name:'מיטה',       cost:60, x:78, b:5,  s:15, act:'bed',    info:'לילה טוב'},
  {id:'teddy',   e:'🧸', name:'דובי',       cost:20, x:85, b:14, s:7,  act:'teddy',  info:'חיבוק'},
  {id:'console', e:'🎮', name:'קונסולה',    cost:60, x:29, b:2,  s:7,  act:'console',info:'משחק מחשב'},
  {id:'pizza',   e:'🍕', name:'מכונת פיצה', cost:25, x:63, b:3,  s:7,  act:'pizza',  info:'פיצה לרובי'},
  {id:'buddy',   e:'🤖', name:'רובוט חבר',  cost:90, x:68, b:10, s:8,  act:'buddy',  info:'מדבר עם רובי'}
];
const VIEWS = { earth:['🌍',0,'כדור הארץ'], moon:['🌙',30,'הירח'], saturn:['🪐',50,'שבתאי'], sun:['☀️',60,'השמש'], galaxy:['🌌',100,'גלקסיה'] };
function viewSVG(v){
  const stars = [[12,20],[80,14],[30,80],[70,72],[88,46],[20,50],[55,10],[45,88]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.3" fill="#fff"/>`).join('');
  const body = {
    earth:  `<circle cx="50" cy="52" r="26" fill="#3b82f6"/><path d="M34 40 Q42 34 48 42 Q44 50 36 50 Z M54 58 Q64 50 70 58 Q66 70 56 68 Z M58 32 Q66 30 68 38 Q62 40 58 32 Z" fill="#3ccf7a"/><path d="M30 56 Q40 52 48 58" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>`,
    moon:   `<circle cx="50" cy="50" r="26" fill="#d8d8e6"/><circle cx="42" cy="44" r="6" fill="#b9b9cc"/><circle cx="58" cy="58" r="8" fill="#b9b9cc"/><circle cx="60" cy="38" r="4" fill="#b9b9cc"/>`,
    saturn: `<ellipse cx="50" cy="52" rx="40" ry="10" fill="none" stroke="#e8c88a" stroke-width="5" transform="rotate(-16 50 52)"/><circle cx="50" cy="52" r="20" fill="#f0c674"/><path d="M32 46 Q50 42 68 46 M31 56 Q50 52 69 56" stroke="#d9a74a" stroke-width="3" fill="none"/><path d="M12 62 Q50 50 88 42" stroke="#e8c88a" stroke-width="5" fill="none" transform="rotate(-2 50 52)"/>`,
    sun:    `<circle cx="50" cy="50" r="30" fill="#ffd166" opacity=".35"/><circle cx="50" cy="50" r="20" fill="#ffb703"/><circle cx="50" cy="50" r="14" fill="#ffd166"/>`,
    galaxy: `<ellipse cx="50" cy="50" rx="34" ry="14" fill="#a78bfa" opacity=".35" transform="rotate(-25 50 50)"/><path d="M50 50 Q70 30 80 46 Q70 70 46 64 Q26 56 34 40 Q42 28 58 36" stroke="#f0abfc" stroke-width="4" fill="none" opacity=".9"/><circle cx="50" cy="50" r="6" fill="#fff7c2"/>`
  }[v] || '';
  return `<svg viewBox="0 0 100 100" class="viewsvg"><rect width="100" height="100" fill="#0b0c2a"/>${stars}${body}</svg>`;
}
function rainbowSVG(){
  const cols = ['#ff5d5d','#ff9f43','#ffd166','#4cc38a','#53d3f5','#6d7bff','#b07cff'];
  return cols.map((c,i)=>{ const r = 186 - i*11; return `<path d="M${200-r} 206 A${r} ${r*0.95} 0 0 1 ${200+r} 206" stroke="${c}" stroke-width="11" fill="none"/>`; }).join('');
}
function shipRoomSVG(){
  const lines = [0,1,2,3,4,5,6,7,8].map(i=>`<line x1="${200+(i-4)*12}" y1="206" x2="${200+(i-4)*120}" y2="300" stroke="#ffffff" stroke-opacity=".07" stroke-width="2"/>`).join('');
  const panels = [50,100,150,250,300,350].map(x=>`<line x1="${x}" y1="20" x2="${x}" y2="204" stroke="#ffffff" stroke-opacity=".06" stroke-width="2"/>`).join('');
  const rivets = [50,100,150,250,300,350].map(x=>`<circle cx="${x}" cy="30" r="2" fill="#ffffff" fill-opacity=".18"/><circle cx="${x}" cy="196" r="2" fill="#ffffff" fill-opacity=".18"/>`).join('');
  return `<svg class="roombg" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b40a3"/><stop offset="1" stop-color="#2a2e85"/></linearGradient>
      <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55479c"/><stop offset="1" stop-color="#2e2569"/></linearGradient>
      <radialGradient id="lampG"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>
    <rect width="400" height="300" fill="url(#wallG)"/>${panels}${rivets}
    <rect width="400" height="18" fill="#1c1f63"/>${[70,150,250,330].map(x=>`<circle cx="${x}" cy="18" r="22" fill="url(#lampG)" opacity=".35"/><rect x="${x-10}" y="12" width="20" height="5" rx="2" fill="#fff3c4"/>`).join('')}
    ${S.owned.ship.includes('rainbow') ? `<g class="rb">${rainbowSVG()}</g>` : ''}
    <polygon points="0,206 400,206 400,300 0,300" fill="url(#floorG)"/>${lines}
    <line x1="0" y1="252" x2="400" y2="252" stroke="#fff" stroke-opacity=".06" stroke-width="2"/>
    <rect x="0" y="202" width="400" height="5" fill="#8f95ff" opacity=".5"/>
    ${S.owned.ship.some(id=>id==='trophy'||id==='rocketm') ? '<rect x="296" y="148" width="104" height="6" rx="2" fill="#c9b38a"/><rect x="300" y="154" width="6" height="10" fill="#a8916a"/><rect x="390" y="154" width="6" height="10" fill="#a8916a"/>' : ''}
  </svg>`;
}
function goalSVG(){
  return `<svg viewBox="0 0 100 70" class="goalsvg" aria-hidden="true"><defs><pattern id="netP" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 0 L7 7 M7 0 L0 7" stroke="#fff" stroke-opacity=".55" stroke-width="1"/></pattern></defs>
    <path d="M8 66 L8 8 L92 8 L92 66" fill="url(#netP)" stroke="none"/><path d="M8 66 L8 8 L92 8 L92 66" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
    <path d="M8 8 L18 18 L82 18 L92 8 M18 18 L18 60 M82 18 L82 60" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/></svg>`;
}
/* builds the room; interactive=false for previews */
function shipScene(interactive){
  const owned = id => S.owned.ship.includes(id);
  const room = h('div','ship2');
  room.innerHTML = shipRoomSVG() +
    `<div class="porthole"><div class="pwin">${viewSVG(S.view)}</div></div>` +
    (owned('poster') ? `<button class="sh2 sgoal" data-id="poster" aria-label="שער כדורגל">${goalSVG()}</button><span class="sh2-ball">⚽</span>` : '') +
    (owned('rainbow') ? `<button class="sh2 rbhit" data-id="rainbow" aria-label="קשת"></button>` : '') +
    SHIP.filter(it=>it.e && owned(it.id)).map(it=>`<button class="sh2 it ${it.box?'box':''} ${it.id}" data-id="${it.id}" style="left:${it.x}%;bottom:${it.b}%;font-size:${it.s}cqw" aria-label="${it.name}">${it.id==='disco'?'<i class="str"></i>':''}${it.e}</button>`).join('') +
    `<button class="sh2-robi" aria-label="רובי">${robiSVG('bob')}</button>` +
    (S.pet ? `<button class="sh2-pet" aria-label="${esc(S.pet.name)}">${petHTML(S.pet)}</button>` : '') +
    `<div class="sh2-fx"></div>`;
  if(interactive) bindShip(room);
  return room;
}
function bindShip(room){
  const robi = room.querySelector('.sh2-robi'), fxl = room.querySelector('.sh2-fx');
  let busy = false;
  const moveRobi = async x => { robi.style.left = x+'%'; await wait(reduced?0:700); };
  const robiDo = (cls, ms) => { const r=robi.querySelector('.robi'); r.classList.remove('happy','dance'); void r.offsetWidth; r.classList.add(cls); setTimeout(()=>{ r.classList.remove(cls); r.classList.add('bob'); }, ms||1200); };
  const float = (x, y, e, n, spread) => { for(let i=0;i<(n||5);i++){ const s=h('span','fl', e); s.style.left=`calc(${x}% + ${(Math.random()-.5)*(spread||8)}%)`; s.style.bottom=y+'%'; s.style.animationDelay=(i*0.12)+'s'; fxl.appendChild(s); setTimeout(()=>s.remove(), 2200); } };
  const bubble = (x, y, txt, ms) => { const b=h('div','sbub', txt); b.style.left=x+'%'; b.style.bottom=y+'%'; fxl.appendChild(b); setTimeout(()=>b.remove(), ms||1800); };
  const itemAt = id => SHIP.find(s=>s.id===id);
  const ACT = {
    async goal(){ await moveRobi(36); const ball = room.querySelector('.sh2-ball'); ball.style.left='32%'; ball.style.bottom='5%'; ball.hidden=false;
      robiDo('happy', 600); SFX.kick();
      if(!reduced){ await ball.animate([{transform:'translate(0,0) rotate(0)'},{transform:'translate(-16cqw,-12cqw) rotate(-540deg)'}],{duration:600,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'}).finished.catch(()=>{}); }
      room.querySelector('.sgoal').classList.add('shake'); SFX.cheer(); bubble(15, 42, '<span class="en">GOAL!</span>', 1500); confetti(25);
      await wait(1300); room.querySelector('.sgoal').classList.remove('shake'); ball.getAnimations().forEach(a=>a.cancel()); },
    async rainbow(){ SFX.rare(3); for(let i=0;i<9;i++){ const a=Math.PI*(i/8); float(50-44*Math.cos(a), 30+38*Math.sin(a), '✨', 1, 2); } robiDo('happy'); say('Wow! A rainbow!'); },
    async disco(){ room.classList.add('party'); robiDo('dance', 4200); const notes=[523,659,784,659,523,784,880,784]; notes.forEach((f,i)=>tone(f, i*0.25, .2, 'square', .05)); [0,1,2,3].forEach(i=>tone(110, i*0.5, .15, 'sine', .25)); await wait(4300); room.classList.remove('party'); },
    async guitar(){ await moveRobi(34); robiDo('dance', 2400); [392,440,494,523,587,523,494,440].forEach((f,i)=>tone(f, i*0.22, .3, 'triangle', .12)); float(34, 50, '🎵', 4, 16); },
    async rocket(){ const el = room.querySelector('.it.rocketm'); if(!el || reduced){ SFX.rare(1); return; } SFX.whistle();
      await el.animate([{transform:'translate(0,0) rotate(0)'},{transform:'translate(-30cqw,-10cqw) rotate(-60deg)'},{transform:'translate(-70cqw,8cqw) rotate(-160deg)'},{transform:'translate(-30cqw,20cqw) rotate(-280deg)'},{transform:'translate(0,0) rotate(-360deg)'}],{duration:2200,easing:'ease-in-out'}).finished.catch(()=>{}); },
    async trophy(){ SFX.rare(2); float(80, 58, '🌟', 4, 8); const n = Object.keys(S.stickers).length + Object.keys(S.math.stickers||{}).length; bubble(62, 66, `${n} מדבקות נאספו!`, 2000); },
    async scope(){ await moveRobi(58); SFX.rare(1); const s=h('span','shoot','🌠'); room.querySelector('.porthole').appendChild(s); setTimeout(()=>s.remove(), 1600); bubble(40, 52, '<span class="en">Wow!</span>'); },
    async couch(){ await moveRobi(50); robi.classList.add('sit'); bubble(50, 46, 'אחח, נעים...', 1600); await wait(2000); robi.classList.remove('sit'); },
    async plant(){ SFX.pop(); float(42, 40, pick(['🌸','🌼','🌷']), 5, 6); },
    async fish(){ const b = room.querySelector('.it.fish'); b.classList.add('swim'); float(5, 56, '🫧', 4, 3); SFX.pop(); await wait(1500); b.classList.remove('swim'); },
    async bed(){ await moveRobi(76); room.classList.add('night'); float(76, 34, '💤', 3, 4); await wait(2600); room.classList.remove('night'); robiDo('happy'); say('Good morning!'); },
    async teddy(){ await moveRobi(76); robiDo('happy'); float(82, 26, '❤️', 5, 6); SFX.good(); },
    async console(){ await moveRobi(38); robiDo('dance', 1800); [880,660,990,440,1320].forEach((f,i)=>tone(f, i*0.13, .1, 'square', .06)); float(30, 14, '👾', 3, 6); },
    async pizza(){ await moveRobi(54); const p=h('span','fl pz','🍕'); p.style.left='65%'; p.style.bottom='8%'; fxl.appendChild(p); setTimeout(()=>p.remove(),1500); SFX.pop(); await wait(700); robiDo('happy'); bubble(48, 32, '<span class="en">Yum!</span>'); },
    async buddy(){ await moveRobi(54); bubble(66, 26, '<span class="en">Hello Robi!</span>'); const b=room.querySelector('.it.buddy'); b.classList.add('wig'); await say('Hello Robi!'); robiDo('happy'); await wait(300); b.classList.remove('wig'); }
  };
  room.querySelectorAll('.sh2[data-id]').forEach(b=>b.onclick=async ()=>{
    if(busy) return; busy = true; const id=b.dataset.id; const it=itemAt(id);
    try{ await ACT[id==='poster'?'goal':id==='rainbow'?'rainbow':it.act](); }catch(e){}
    busy = false;
  });
  robi.onclick = ()=>{ if(busy) return; robiDo('happy'); say('Hi!'); };
  const pe = room.querySelector('.sh2-pet'); if(pe) pe.onclick = ()=>{ SFX.good(); float(64, 18, '❤️', 4, 4); };
}

/* ---------------- SHOP: "חנות ואוספים" ----------------
   The home screen has one button for it (core.js hub, #h-shop): a screen of six big tiles (shopHub), one for each part: the cards, the slime
   lab, the pets, the aids, the ship and Robi's outfits. Every part has the same tab row at its top (shopTabs), the slime lab too, so a child
   moves from any part to any other. Back from a part leads to this screen when the child came through it, and home when the part was opened
   from the home screen (shopBack, core.js) */
/* the parts, in one order everywhere (the tiles, the tab row): a squish fan sees the slime first. ic: the tab's picture, the tile's in
   small (the aids' bulb on its lilac square, the ship's porthole with the child's own view), so a child who goes by pictures finds the tab
   of the tile they tapped */
function shopParts(){
  const p = [
    { id:'cards', tab:'קלפים', name:'קלפים', ic:ICON.card },
    typeof slimeLab==='function' ? { id:'slime', tab:'סליים', name:'סליים', ic:ICON.goo } : null,
    { id:'pet',   tab:'חיות', name:'חיות', ic:ICON.paw },
    { id:'power', tab:'עזרים', name:'עזרים', ic:`<span class="help">${ICON.bulb}</span>` },
    { id:'ship',  tab:'חללית', name:'חללית', ic:`<span class="port">${viewSVG(S.view)}</span>` },
    { id:'robi',  tab:'רובי', name:'תלבושות לרובי', ic:ICON.bot },
  ].filter(Boolean);
  if(S.fav==='squish' && p[1].id==='slime') p.unshift(p.splice(1,1)[0]);
  return p;
}
/* opens a part: the slime lab (its Back follows shopBack), or a shop tab */
function shopOpen(id){ if(id==='slime') slimeLab(); else shop(id); }
/* the tab row of every part (rewards.js shop, slime.js SLIME.open): on = the open part; leave = what that screen stops before another part
   opens (the slime lab's drawing loop). Put on the screen, then shopTabsShow(row). The open part's tab does nothing: the screen stays as it
   is, its Back too (the slime lab opened from the creatures' home goes back there) */
function shopTabs(on, leave){
  const row = h('div', 'tabs scroll pad shoptabs', shopParts().map(x=>`<button data-t="${x.id}" class="${x.id===on?'on':''}"${x.id===on?' aria-current="page"':''}>${x.ic}<span>${x.tab}</span></button>`).join(''));
  row.setAttribute('role', 'navigation'); row.setAttribute('aria-label', 'חנות ואוספים');
  row.querySelectorAll('button').forEach(b=>b.onclick=()=>{ if(b.dataset.t===on) return; SFX.tap(); if(leave) leave(); shopOpen(b.dataset.t); });
  return row;
}
/* the open tab in view (the last tabs sit off a phone's screen); scrollBy, not scrollIntoView, which would also scroll the page */
function shopTabsShow(row){
  const on = row && row.querySelector('.on'); if(!on) return;
  const r = on.getBoundingClientRect(), b = row.getBoundingClientRect();
  if(r.left < b.left || r.right > b.right) row.scrollBy({ left:(r.left + r.right) / 2 - (b.left + b.right) / 2 });
}
/* "חנות ואוספים": six big tiles, a picture and a name each (and a small fact where it helps: how many cards, how many aids, the team) */
function shopHub(){
  clearFx(); L = null; shopBack = shopHub;
  const cards = ownedCount(), aids = Object.values(S.power||{}).reduce((a,b)=>a+(+b||0),0), ready = typeof matchReady==='function' && matchReady();
  const art = {
    cards: `<span class="fan">${cardFan()}</span>`,
    slime: '<span class="goo"><i></i></span>',
    pet:   S.pet ? petHTML(S.pet, 'tilepet') : `<span class="pet tilepet">${petSVG('dragon', 0, 0)}</span>`,
    power: `<span class="help">${aids ? `<em>${aids}</em>` : ''}${ICON.bulb}</span>`,
    ship:  `<span class="port">${viewSVG(S.view)}</span>`,
    robi:  `<span class="tilerobi">${robiSVG('', S.color, S.hat, S.face)}</span>`,
  };
  const sub = { cards:`${cards} / ${CARDS.length}` };
  app.innerHTML = ''; app.appendChild(topbar('חנות ואוספים', hub));
  app.insertAdjacentHTML('beforeend', `<div class="panel pad shophub"><div class="parts">${shopParts().map(x=>`<button class="item" data-t="${x.id}"><span class="art" aria-hidden="true">${art[x.id]}</span><b>${x.name}</b>${sub[x.id] ? `<small>${sub[x.id]}</small>` : ''}${x.id==='cards' && ready ? '<span class="tour-dot" aria-hidden="true">⚽</span>' : ''}</button>`).join('')}</div></div>`);
  app.querySelectorAll('.shophub .item').forEach(b=>b.onclick=()=>{ SFX.tap(); shopOpen(b.dataset.t); });
  if(typeof tourAt==='function') tourAt('shophub');      // Robi's one-time tips (tour.js)
}
function shop(tab){
  if(tab==='slime'){ slimeLab(); return; }      // a part like the others, with its own screen (slime.js)
  clearFx();
  app.innerHTML = ''; app.appendChild(topbar('חנות ואוספים', shopOut));      // Back: to "חנות ואוספים", or home (shopBack, core.js)
  const row = shopTabs(tab); app.appendChild(row);
  app.insertAdjacentHTML('beforeend', `<div class="panel pad shop p-${tab}" id="pn"></div>`);
  const pn = document.getElementById('pn');
  ({robi:shopRobi, cards:shopCards, ship:shopShip, pet:shopPet, power:shopPower})[tab](pn);
  shopTabsShow(row);
  if(typeof tourAt==='function') tourAt(tab);      // Robi's one-time tips (tour.js)
}
function buy(cost, onOk){
  if(S.stars>=cost){ S.stars-=cost; onOk(); save(); SFX.win(); confetti(30); return true; }
  SFX.soft(); toastLite(`צריך עוד ${cost-S.stars} ⭐. ${G('בוא','בואי')} נשחק ונאסוף!`); return false;
}
/* a shelf's three states (the wardrobe, the ship, the eggs, the packs, the aids, the slime lab). Enough stars: a yellow pill. Not enough yet: a
   quiet pill and a thin bar, as full as the child's stars go. The child's own: a mint outline and a tick. The picture is in full colour in all
   three: only what is really locked is dimmed. priceTag: the pill (and the bar) for a price, cls: the class the place gives its price */
const canBuy = (own, cost) => own ? ' own' : S.stars >= cost ? ' can' : ' near';
const nearBar = cost => S.stars >= cost ? '' : `<span class="nbar" aria-hidden="true"><i style="width:${Math.max(0, (+S.stars||0) / cost * 100).toFixed(0)}%"></i></span>`;
const priceTag = (cost, cls) => `<span class="${cls||'cost'} ptag${S.stars >= cost ? '' : ' few'}">${starPrice(cost)}</span>${nearBar(cost)}`;
const OWN_TICK = '<i class="otick" aria-hidden="true">✓</i>';
function shopRobi(pn){
  pn.appendChild(h('div','shopbox', robiSVG('bob')));
  pn.appendChild(h('p','note','כל תרגיל שמשלימים נותן ⭐. הדברים היקרים שווים חיסכון!'));
  const section = (title, items, kind) => {
    const wrap = h('div'); wrap.appendChild(h('h3','',title)); const g=h('div','sgrid');
    Object.entries(items).forEach(([id,[val,cost,name]])=>{
      const own = S.owned[kind].includes(id), on = S[kind]===id;
      const b = h('button','sitem'+(on?' on':'')+canBuy(own, cost));
      b.innerHTML = (kind==='color' ? `<span class="sw" style="background:${val}"></span>` : `<span class="mini">${robiSVG('', S.color, kind==='hat' ? id : S.hat, kind==='face' ? id : S.face).replace('viewBox="0 0 120 150"', 'viewBox="0 -22 120 116"')}</span>`) + (own ? `<span class="cost">${name}</span>${OWN_TICK}` : priceTag(cost));
      b.setAttribute('aria-label', name);
      b.onclick = ()=>{
        if(own){ S[kind]=id; save(); SFX.tap(); shop('robi'); return; }
        if(buy(cost, ()=>{ S.owned[kind].push(id); S[kind]=id; })){ say('Thank you!'); shop('robi'); }
      };
      g.appendChild(b);
    });
    wrap.appendChild(g); pn.appendChild(wrap);
  };
  section('🎨 צבע', COLORS, 'color'); section('🎩 על הראש', HATS, 'hat'); section('🕶️ על הפנים', FACES, 'face');
}
function shopCards(pn){
  const team = LEGENDS.filter(p=>S.cards[p.id]).length, shelf = CARDS.filter(c=>c.s==='squish'&&S.cards[c.id]).length;
  const btns = [`<button class="btn btn-sun" id="team">⚽ הקבוצה שלי · ${team}/11</button>`, `<button class="btn btn-sun" id="shelf">🧁 מדף הסקווישים · ${shelf}/${SQUISH.length}</button>`];
  if(S.fav==='squish') btns.reverse();
  const top = h('div','cardtop', `<div><b>${ownedCount()} / ${CARDS.length}</b><small>קלפים באוסף</small><span class="crowns">👑 ${crownsLeft()}</span></div><div class="col2">${btns.join('')}</div>`);
  pn.appendChild(top);
  top.querySelector('#team').onclick = ()=>{ SFX.tap(); teamScreen(); };
  top.querySelector('#shelf').onclick = ()=>{ SFX.tap(); shelfScreen(); };
  const packs = h('div','packs');
  packs.innerHTML = favSeries().map(s=>{ const cs=CARDS.filter(c=>c.s===s.id), have=cs.filter(c=>S.cards[c.id]).length;
      return `<button class="packbtn" data-s="${s.id}"><span class="pe">${s.e}</span><span class="pt"><b>${s.name}</b><small>${have}/${cs.length}</small></span><span class="pr">${priceTag(PACK_COST, 'pc')}</span></button>`; }).join('') +
    `<button class="packbtn" data-s=""><span class="pe">🎲</span><span class="pt"><b>חבילה מעורבת</b><small>מכל הסדרות</small></span><span class="pr">${priceTag(MIX_COST, 'pc')}</span></button>`;
  pn.appendChild(packs);
  packs.querySelectorAll('.packbtn').forEach(b=>b.onclick=()=>openPack(false, ()=>shop('cards'), b.dataset.s||null));
  pn.appendChild(h('p','note',`בכל חבילה ${PACK_SIZE} קלפים מהסדרה שבחרת, ולפחות אחד חדש. קלף כפול מחזיר ${DUP_REFUND}⭐. אפשר גם לקנות קלף מסתורי: ${G('לחץ','לחצי')} על "?" באלבום. רואים רק כמה הוא נדיר, ומגלים מה יש בו רק אחרי הקנייה (רגיל ${CARD_PRICE[0]}⭐ · נדיר ${CARD_PRICE[1]}⭐ · אפי ${CARD_PRICE[2]}⭐ · אגדי ${CARD_PRICE[3]}⭐). השלמת סדרה = +50⭐, קבוצה או מדף מלאים = עוד ${TEAM_BONUS}⭐.` + ` 👑 את ${RARE_N} הקלפים הכי נדירים בכל סדרה ${isFull() ? 'אפשר לקנות גם' : 'קונים רק'} בכתרי זהב, שמקבלים בשלבי הזהב שבמפה.`));
  favSeries().forEach(s=>{
    const cs = CARDS.filter(c=>c.s===s.id), have = cs.filter(c=>S.cards[c.id]).length;
    const sec = h('div','cseries', `<h3>${s.e} ${s.name} <small>${have}/${cs.length}</small></h3>`);
    sec.dataset.ser = s.id;
    const g = h('div','cgrid'+(s.id==='ball'||s.id==='squish'||s.id==='crea'?' fbgrid':''));
    cs.forEach(c=>{ const rk = S.cards[c.id] ? -1 : rareRank(c), b = h('button','cbtn', cardHTML(c,{small:true}) + (rk >= 0 ? `<i class="ccrown">👑${RARE_COST[rk]}</i>` : '')); b.onclick=()=>{ SFX.flip(); showCard(c, ()=>shop('cards')); }; g.appendChild(b); });
    sec.appendChild(g);
    if(s.id==='crea'){ const hb = h('button','btn btn-sun crhomebtn', `🏡 בית היצורים · ${have}/${cs.length}`); hb.onclick = ()=>{ SFX.tap(); creatureHome(); }; sec.appendChild(hb); }
    pn.appendChild(sec);
  });
}
/* owned: show it; not owned yet: show it and offer to buy it straight away: for stars, or for gold crowns when it is one of the rarest */
function showCard(c, after){
  const own = +S.cards[c.id]||0, price = CARD_PRICE[c.r], rn = RARITY[c.r].name, rk = rareRank(c), cc = rk >= 0 ? RARE_COST[rk] : 0, crowns = crownsLeft();
  const starBuy = `<button class="btn ${S.stars < price ? 'btn-few' : 'btn-sun'}" id="cbuy">🛒 לקנות את הקלף המסתורי · ${starPrice(price)}</button>${S.stars<price?`<p class="note">יש לך ${+S.stars||0}⭐. עוד ${price-S.stars}⭐ והוא שלך!</p>`:''}`;
  const crownBuy = !cc ? '' : crowns >= cc ? `<button class="btn btn-sun" id="ccrown">👑 לקנות ב-${heCount(cc, 'כתר', 'כתרים')} זהב</button>`
    : `<p class="note">👑 זה אחד הקלפים הכי נדירים, ${crownOnly(c) ? 'ואותו קונים רק בכתרי זהב' : 'ואפשר לקנות אותו גם בכתרי זהב'}: ${heCount(cc, 'כתר', 'כתרים')}. ${crowns ? `יש לך ${crowns===1 ? 'כתר אחד' : heCount(crowns, 'כתר', 'כתרים')}.` : 'עוד אין לך כתרים.'} כתרים מקבלים בשלבי הזהב שבמפה.</p>`;
  const o = h('div','overlay pad', `<div class="bigcard">${cardHTML(c)}</div>
    ${own ? `<p>יש לך ${own} ${own>1?'עותקים':'עותק'}</p>` : `<p>קלף <b>${rn}</b> מסתורי. מה יש בו? מגלים רק כשקונים! 🤫</p>
      ${crownOnly(c) ? '' : starBuy}${crownBuy}`}
    <button class="btn btn-go" id="cok">סגירה</button>`);
  app.appendChild(o); o.querySelector('#cok').onclick=()=>o.remove();
  const bb = o.querySelector('#cbuy');
  if(bb) bb.onclick = ()=>{ if(buy(price, ()=>{ S.cards[c.id]=1; })){ o.remove(); revealCard(c, after); } };
  const bc = o.querySelector('#ccrown');
  if(bc) bc.onclick = ()=>{ if(S.cards[c.id] || crownsLeft() < cc) return; const g = goldRec(); g.rare = (g.rare||[]).concat(c.id); S.cards[c.id] = 1; save(); o.remove(); revealCard(c, after); };
  if(own && c.leg) say(REAL_NAMES ? `${c.leg.no}!` : 'Wow!');
  if(own && c.sq) squishSound();
  if(own && c.cr) creaSound();
}
/* the big moment: flip the mystery card that was just bought */
function revealCard(c, after){
  const o = h('div','overlay pad packov', `<h2>🎉 הקלף שלך!</h2><p>${G('לחץ','לחצי')} על הקלף כדי לגלות מה יש בו</p>
    <div class="packrow"><button class="flipc one"><div class="fin"><div class="ff fb">${cardHTML(c,{hidden:true})}</div><div class="ff ft">${cardHTML(c,{show:true})}</div></div></button></div>
    <p id="pmsg" class="note"></p><button class="btn btn-go" id="pok" hidden>מעולה! ⬅</button>`);
  app.appendChild(o);
  flipCoach(o, true);
  const b = o.querySelector('.flipc');
  b.onclick = ()=>{
    if(b.classList.contains('open')) return; flipCoached(o); b.classList.add('open');
    SFX.rare(c.r); confetti(30 + c.r*20);
    if(c.leg) setTimeout(()=>say(c.id==='fb-messi' && REAL_NAMES ? 'Wow! Messi!' : 'Wow!'), 400); else if(c.sq) squishSound(); else if(c.cr) setTimeout(()=>creaSound(), 300);
    const s = seriesDone();
    o.querySelector('#pmsg').innerHTML = s ? `🏆 השלמת את הסדרה "${s.name}"! ${gain(50)}` : `יש לך ${ownedCount()} מתוך ${CARDS.length} קלפים`;
    o.querySelector('#pok').hidden = false;
  };
  o.querySelector('#pok').onclick = ()=>{ o.remove(); (after||(()=>{}))(); };
}
function shopShip(pn){
  pn.appendChild(shipScene(true));
  pn.appendChild(h('p','note',`${G('גע','געי')} בדברים בחללית — רובי יעשה איתם משהו! ${S.owned.ship.length} מתוך ${SHIP.length} פריטים.`));
  const g1 = h('div','sgrid');
  Object.entries(VIEWS).forEach(([id,[e,cost,name]])=>{
    const own=S.owned.view.includes(id), on=S.view===id;
    const b=h('button','sitem'+(on?' on':'')+canBuy(own, cost), `<span>${e}</span>${own ? `<span class="cost">${name}</span>${OWN_TICK}` : priceTag(cost)}`);
    b.onclick=()=>{ if(own){ S.view=id; save(); shop('ship'); return; } if(buy(cost,()=>{ S.owned.view.push(id); S.view=id; })) shop('ship'); };
    g1.appendChild(b);
  });
  pn.appendChild(h('h3','','🪟 הנוף בחלון')); pn.appendChild(g1);
  const list = h('div','shiplist');
  SHIP.forEach(it=>{
    const own=S.owned.ship.includes(it.id);
    const b=h('button','shrow'+(own?' own':''), `<span class="se">${it.e || (it.id==='rainbow'?'🌈':'🥅')}</span><span class="st"><b>${it.name}</b><small>${it.info}</small></span><span class="sc">${own ? OWN_TICK : priceTag(it.cost)}</span>`);
    b.onclick=()=>{ if(own){ toastLite(`${it.name} כבר בחללית — ${G('גע','געי')} בו!`); return; } if(buy(it.cost,()=>S.owned.ship.push(it.id))) shop('ship'); };
    list.appendChild(b);
  });
  pn.appendChild(h('h3','','🛋️ דברים לחללית')); pn.appendChild(list);
}
const petLines = () => ['אני אוהב אותך! 💛','עוד שיעור? ככה אני גדל!','מתי אנחנו משחקים?', G('אתה האלוף שלי!','את האלופה שלי!'),'זה הכי כיף ביחד!'];
function shopPet(pn){
  if(!S.pet){
    pn.appendChild(h('p','note',`${G('בחר','בחרי')} ביצה (${PET_COST}⭐). היא תבקע אחרי כמה שיעורים, והחיה תגדל ככל ש${G('תתאמן','תתאמני')}!`));
    const g=h('div','petpick');
    Object.entries(PETS).forEach(([id,[,name]])=>{
      const b=h('button','pp', `${petSVG(id,2,10)}<b>${name}</b>${priceTag(PET_COST)}`);
      b.onclick=()=>{ if(buy(PET_COST,()=>{ S.pet={type:id, xp:0, name}; })){ say('Wow! An egg!'); shop('pet'); } };
      g.appendChild(b);
    });
    pn.appendChild(g); return;
  }
  const p=S.pet, pName=esc(p.name), st=petStage(p), nx=petNext(p), t=today(), treats=S.treats[t]||0;
  const box = h('div','petbox', `<div class="petstage"><div class="pbub" id="pbub">${st.n===0?'...טוק טוק':pick(petLines())}</div>
      <button class="petbig" id="petme" aria-label="${pName}">${petHTML(p,'big')}</button></div>
    <h3>${pName} · ${st.label}</h3>
    <div class="xpbar"><i style="width:${nx?Math.round(100*p.xp/nx):100}%"></i></div>
    <p class="note">${nx ? (st.n===0 ? `עוד ${nx-p.xp} נקודות והביצה תבקע! כל שיעור = ${PET_LESSON_XP} נקודות.` : `עוד ${nx-p.xp} נקודות לשלב הבא. כל שיעור = ${PET_LESSON_XP} נקודות.`) : `${pName} הגיע לשלב הגיבור! ✨`}</p>
    <div class="row"><button class="btn btn-ghost" id="pet-hug">🤗 ללטף</button><button class="btn btn-ghost" id="pet-play">🎾 לשחק</button>
      <button class="btn ${S.stars < TREAT_COST ? 'btn-few' : 'btn-sun'}" id="treat" ${treats>=3?'disabled':''}>🍪 פינוק · ${starPrice(TREAT_COST)}</button></div>`);
  pn.appendChild(box);
  // all my pets: tap one to play with it; a new egg once the current pet has hatched
  const others = S.pets || (S.pets = []), owned = [p, ...others].map(x=>x.type), free = Object.keys(PETS).filter(k=>!owned.includes(k));
  const mine = h('div','mypets', `<h3>החיות שלי</h3><div class="mprow">${[p, ...others].map((x,i)=>`<button class="mp ${i===0?'on':''}" data-i="${i-1}" aria-label="${esc(x.name)}">${petHTML(x,'mini')}<b>${esc(x.name)}</b></button>`).join('')}
    ${free.length ? `<button class="mp add" id="newegg" ${st.n===0?'disabled':''}><span class="egg">${ICON.plus}</span><b>ביצה חדשה</b>${priceTag(NEW_PET_COST)}</button>` : ''}</div>
    ${free.length && st.n===0 ? `<p class="note">כש${pName} יבקע, אפשר יהיה לאמץ עוד חיה.</p>` : ''}`);
  pn.appendChild(mine);
  mine.querySelectorAll('.mp[data-i]').forEach(b=>{ const i=+b.dataset.i; if(i<0) return; b.onclick=()=>{ SFX.pop(); const next=others.splice(i,1)[0]; others.unshift(p); S.pet=next; save(); shop('pet'); }; });
  const ne = mine.querySelector('#newegg');
  if(ne) ne.onclick = ()=>{
    SFX.tap();
    const o = h('div','overlay pad', `<h2>איזו ביצה ${G('תרצה','תרצי')}?</h2><div class="petpick">${free.map(id=>`<button class="pp" data-id="${id}">${petSVG(id,2,10)}<b>${PETS[id][1]}</b>${priceTag(NEW_PET_COST)}</button>`).join('')}</div><button class="btn btn-ghost" id="ne-x">אולי אחר כך</button>`);
    app.appendChild(o);
    o.querySelector('#ne-x').onclick = ()=>o.remove();
    o.querySelectorAll('.pp').forEach(b=>b.onclick=()=>{ const id=b.dataset.id; if(buy(NEW_PET_COST, ()=>{ others.unshift(S.pet); S.pet={type:id, xp:0, name:PETS[id][1]}; })){ o.remove(); say('Wow! An egg!'); shop('pet'); } });
  };
  const pet = box.querySelector('.pet'), bub = box.querySelector('#pbub');
  const hearts = e => { for(let i=0;i<4;i++){ const s=h('span','fl', e); s.style.left=`${40+Math.random()*20}%`; s.style.bottom='45%'; s.style.animationDelay=(i*.12)+'s'; box.querySelector('.petstage').appendChild(s); setTimeout(()=>s.remove(),2000); } };
  const hop = cls => { pet.classList.remove('yum','spin'); void pet.offsetWidth; pet.classList.add(cls); };
  box.querySelector('#petme').onclick = box.querySelector('#pet-hug').onclick = ()=>{ SFX.good(); hop('yum'); hearts('❤️'); bub.textContent = st.n===0 ? 'הביצה זזה! 🥚' : pick(['גרררר 💛','עוד! עוד!','אני מאושר!']); };
  box.querySelector('#pet-play').onclick = ()=>{ SFX.pop(); hop('spin'); hearts('⭐'); bub.textContent = st.n===0 ? 'עוד קצת ואני בוקע!' : 'יששש! עוד פעם!'; };
  box.querySelector('#treat').onclick = ()=>{ if(buy(TREAT_COST, ()=>{ p.xp+=1; S.treats={[t]:treats+1}; })){ hop('yum'); hearts('🍪'); setTimeout(()=>shop('pet'),900); } };
}
function shopPower(pn){
  pn.appendChild(h('p','note','עזרים משתמשים בהם בזמן שיעור, בשורת הכפתורים שמתחת לפס ההתקדמות.'));
  Object.entries(POWERS).forEach(([k,p])=>{
    const row = h('div','prow', `<span class="pe">${p.e}</span><span class="pt"><b>${p.name}</b><small>${p.info}</small></span><span class="pc">יש לך ${+S.power[k]||0}${k==='double'&&+S.doubleLeft?` · פעיל: עוד ${+S.doubleLeft}`:''}</span><span class="pr"><button class="btn ${S.stars >= p.cost ? 'btn-sun' : 'btn-few'}">${starPrice(p.cost)}</button>${nearBar(p.cost)}</span>`);
    row.querySelector('button').onclick=()=>{ if(buy(p.cost, ()=>S.power[k]=(S.power[k]||0)+1)) shop('power'); };
    pn.appendChild(row);
  });
}

/* migrate every profile's cards once the catalog is known; check pets and favourites now that PETS and FAVS exist */
STORE.profiles.forEach((p,i)=>{ try{ fixLater(p); migrateCards(p); }catch(e){ STORE.profiles[i] = recheckProfile(p); } });     // a player that cannot be checked is replaced by a checked copy, and does not stop the others
