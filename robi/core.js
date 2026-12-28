'use strict';
/* =========================================================
   ROBI — core
   State & child profiles, speech, sounds, Robi drawing, the generic
   lesson runner and feedback, rewards (shop, cards, spaceship, pet,
   power-ups), hub, parents zone. Subjects live in english.js / math.js.
   ========================================================= */

const app = document.getElementById('app'), fx = document.getElementById('fx');
const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random()*a.length)];
const R = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const wait = ms => new Promise(r=>setTimeout(r,ms));
function h(tag, cls, html){ const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Tablets: lay the game out at about phone size and let the browser scale it up to fill the screen,
   instead of a narrow column in the middle. Phones and desktop browsers are left as they are. */
function fitScreen(){
  const m = document.querySelector('meta[name=viewport]'); if(!m) return;
  const land = matchMedia('(orientation: landscape)').matches, a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height);
  // 860 px high, not a phone's 740: the browser's own bars take some of it (an iPad in Safari has 790 left), and a lesson has to have the room to grow
  // into (app.css, "tall screens"). The limit of 1.1 keeps a small tablet (600x960) scaled too
  const cw = land ? b : a, ch = land ? a : b, s = Math.min(cw/480, ch/860);
  m.setAttribute('content', s > 1.1 && matchMedia('(pointer: coarse)').matches ? `width=${Math.round(cw/s)}, viewport-fit=cover` : 'width=device-width, initial-scale=1, viewport-fit=cover');
}
fitScreen(); addEventListener('orientationchange', ()=>setTimeout(fitScreen, 250));
/* web version on a real site (not the Android app, not a preview frame): keep a copy for playing without internet */
if('serviceWorker' in navigator && !window.Capacitor && window.top === window && (location.protocol === 'https:' || location.hostname === 'localhost')){
  const sw = navigator.serviceWorker, tell = (w, m)=>{ if(w && sw.controller) w.postMessage(m); }; let first = !sw.controller, asked = 0;
  /* the game opens from the saved copy (sw.js), and only once this page has all its files does it ask the site for a newer version ('ready').
     A new sw.js that is saved and waiting may then take over ('switch'): the next opening is the new version */
  const ready = ()=>{ asked = Date.now(); tell(sw.controller, 'ready'); };
  addEventListener('load', ()=>sw.register('sw.js').then(reg=>{
    const on = w=>{ if(!w) return; if(w.state==='installed') tell(w, 'switch'); else w.addEventListener('statechange', ()=>{ if(w.state==='installed') tell(w, 'switch'); }); };
    on(reg.waiting || reg.installing); reg.addEventListener('updatefound', ()=>on(reg.installing)); ready();
  }).catch(()=>{}));
  // a game left open for hours (an iPad's home screen keeps it): asked again when the child comes back to it
  addEventListener('visibilitychange', ()=>{ if(!document.hidden && asked && Date.now() - asked > 6*3600e3) ready(); });
  sw.addEventListener('message', e=>{ if(e.data==='new') openNewer(true); });
  sw.addEventListener('controllerchange', ()=>{
    if(!first){ openNewer(true); return; } first = false;
    // the first visit: the voice files asked for before the offline copy took over the page did not pass through it, so they are asked
    // again through it (it saves them; the browser usually still has them)
    Object.keys(VOICE.packs).forEach(id=>VOICE.packs[id].then(()=>{ const f = voiceFile(id); if(f) fetch('voice/' + f).catch(()=>{}); }, ()=>{}));
  });
}
/* a newer version is saved on the device: opened at once while only the list of children is on the screen, or the next time it shows, never in
   the middle of something. At most once in ten minutes, so a site that keeps changing its answer cannot make the page open again and again */
let NEWER = false;
function openNewer(is){
  if(is) NEWER = true;
  if(!NEWER || !document.querySelector('#plist') || document.querySelector('.overlay')) return;
  try{ if(Date.now() - (+sessionStorage.getItem('robi-newer') || 0) < 6e5) return; sessionStorage.setItem('robi-newer', Date.now()); }catch(e){ return; }
  location.reload();
}
const clone = o => JSON.parse(JSON.stringify(o));
function today(){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
const GRADES = ['א׳','ב׳','ג׳','ד׳','ה׳','ו׳'];
const PRIVACY_URL = 'https://sites.google.com/view/robi-lomed/home';
/* Running inside the Android app (Capacitor)? Then native plugins replace browser APIs. */
const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const CP = {};
if(NATIVE){
  const C = window.Capacitor;
  // capacitor.js provides registerPlugin(); without it, fall back to raw native calls
  const raw = n => new Proxy({}, { get:(_, m) => (o) => C.nativePromise(n, String(m), o||{}) });
  ['TextToSpeech','Preferences','App','NativePurchases'].forEach(n=>{
    try{ CP[n] = (C.Plugins && C.Plugins[n]) || (C.registerPlugin ? C.registerPlugin(n) : (C.nativePromise ? raw(n) : null)); }catch(e){ CP[n] = null; }
  });
}
let ttsError = null;
const G = (m,f) => (S && S.gender==='f') ? f : m;      // Hebrew gendered wording
/* Hebrew number words for lines read aloud, 0–999. f: feminine noun; c: right before the noun (2 → שני / שתי) */
function heNum(n, f, c){
  n = Math.floor(+n) || 0; if(n < 0 || n > 999) return String(n);
  const M = ['אפס','אחד','שניים','שלושה','ארבעה','חמישה','שישה','שבעה','שמונה','תשעה','עשרה'],
        F = ['אפס','אחת','שתיים','שלוש','ארבע','חמש','שש','שבע','שמונה','תשע','עשר'],
        T = ['','','עשרים','שלושים','ארבעים','חמישים','שישים','שבעים','שמונים','תשעים'],
        H = ['','מאה','מאתיים','שלוש מאות','ארבע מאות','חמש מאות','שש מאות','שבע מאות','שמונה מאות','תשע מאות'];
  if(n === 2 && c) return f ? 'שתי' : 'שני';
  if(n <= 10) return (f ? F : M)[n];
  const p = [], hu = Math.floor(n / 100), r = n % 100;
  if(hu) p.push(H[hu]);
  if(r > 10 && r < 20) p.push(f ? `${r===12 ? 'שתים' : F[r-10]} עשרה` : `${r===12 ? 'שנים' : M[r-10]} עשר`);
  else { if(r >= 20) p.push(T[Math.floor(r / 10)]); if(r % 10 || r === 10) p.push(r === 10 ? (f ? 'עשר' : 'עשרה') : (f ? F : M)[r % 10]); }
  return p.map((x, i) => i && i === p.length - 1 ? 'ו' + x : x).join(' ');
}
/* a count right before its noun ("שלושה קלפים", "שחקן אחד", "שני שיעורים"): a constant of 1 or 2 still reads right */
const heCount = (n, one, many, f) => n === 1 ? `${one} ${f ? 'אחת' : 'אחד'}` : `${heNum(n, f, true)} ${many}`;

/* =========================================================
   CATALOG — Robi looks, power-ups, cards, spaceship, pets
   ========================================================= */
const COLORS = { blue:['#53a8ff',0,'כחול'], red:['#ff6f61',20,'אדום'], green:['#38d88f',20,'ירוק'], yellow:['#ffc93c',30,'צהוב'],
  pink:['#ff8fcf',30,'ורוד'], purple:['#a99bff',40,'סגול'], orange:['#ff9a3c',40,'כתום'], silver:['#cdd6e6',60,'כסוף'],
  night:['#4a4f86',80,'לילה'], gold:['#f2b705',150,'זהב'] };
const HATS = { none:['',0,'בלי'], flower:['🌸',20,'פרח'], cap:['🧢',30,'כובע'], bow:['🎀',30,'פפיון'], tophat:['🎩',45,'צילינדר'],
  helmet:['⛑️',45,'קסדה'], headphones:['🎧',60,'אוזניות'], grad:['🎓',70,'בוגר'], rocket:['🚀',90,'טיל'], crown:['👑',120,'כתר'] };
const FACES = { none:['',0,'בלי'], shades:['🕶️',40,'משקפי שמש'], goggles:['🥽',55,'משקפת'] };
const DOUBLE_LESSONS = 3;      // double stars last this many lessons
const POWERS = {
  hint:  { e:'💡', name:'רמז', cost:5,  info:'מעלים תשובה לא נכונה אחת, או מראה רמז בחשבון' },
  half:  { e:'✂️', name:'50/50', cost:8, info:'מעלים חצי מהתשובות הלא נכונות' },
  double:{ e:'✨', name:'כוכבים כפולים', cost:25, info:`${heCount(DOUBLE_LESSONS,'שיעור','שיעורים')} ברצף שכל הכוכבים בהם שווים כפול` },
};

/* =========================================================
   STATE — several child profiles on one device
   ========================================================= */
const KEY = 'robi-app-v2', OLD_KEY = 'robi-english-v1';
const newId = () => 'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
/* tips (Robi's tour, tour.js) is never a default here: fixProfile and PKEYS are built from these defaults, so every old save would look new */
function newProfile(o){
  return Object.assign({
    id:newId(), name:'', grade:2, gender:'m',
    stars:0, total:0, done:{}, words:{}, stickers:{},
    owned:{ color:['blue'], hat:['none'], face:['none'], ship:[], view:['earth'] }, color:'blue', hat:'none', face:'none', view:'earth',
    cards:{}, pet:null, power:{hint:2, half:1, double:0}, treats:{},
    math:{ done:{}, skills:{}, stickers:{}, v:2 },      // v: MATH_V (math.js); a new profile has no old warm-up to copy
    settings:{ he:true, tr:true, heAudio:false, rate:0.8, mic:false, breakMin:15 }, days:{}, created:Date.now()
  }, o||{});
}
/* Saved and pasted data is never trusted (a transfer code can be hand-made): numbers become numbers, records get their
   expected shape. A name keeps what the family typed, < > ' " too (ג'וני, רו"ני, דני <3): every place that shows it escapes it.
   Only control characters become spaces. The form takes 16 characters; a longer saved name (some keyboards pass the limit) is kept up to NAME_MAX. */
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const hasKey = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const noProto = (k, v) => k==='__proto__' ? undefined : v;      // JSON.parse reviver for saved and pasted data: a "__proto__" key never swaps a prototype
/* record keys (lesson, word, card, skill ids): ids are letters, digits, . - _ and nothing else is kept, so no key can carry markup */
const KEY_OK = /^[\w.-]{1,64}$/;
const okKeys = r => { Object.keys(r).forEach(k=>{ if(!KEY_OK.test(k) || k==='__proto__') delete r[k]; }); return r; };
const NAME_MAX = 64;
const cleanText = (s, n) => Array.from(String(typeof s==='string' || typeof s==='number' ? s : '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim()).slice(0, n).join('').trim();
const cleanNum = (v, max) => Math.max(0, Math.min(max || 1e7, Math.floor(+v || 0)));
const numVals = (o, max) => { Object.keys(o).forEach(k=>{ o[k] = cleanNum(o[k], max); }); return o; };
function fixProfile(o){
  if(!isObj(o)) o = {};
  const p = newProfile(), own0 = newProfile().owned;
  Object.keys(o).forEach(k=>{ if(k!=='__proto__') p[k] = o[k]; });      // like Object.assign, but an own "__proto__" key is not a prototype
  p.gender = p.gender==='f' ? 'f' : 'm';
  p.name = cleanText(p.name, NAME_MAX) || (p.gender==='f' ? 'שחקנית' : 'שחקן');      // an empty name gets the form's default
  p.grade = Math.min(6, Math.max(1, p.grade|0 || 2));
  ['stars','total','visits','lessonCount','doubleLeft'].forEach(k=>{ if(k in p) p[k] = cleanNum(p[k]); });
  // nested records keep only the fields the game uses
  const only = (b, v) => { Object.keys(b).forEach(k=>{ if(isObj(v) && hasKey(v, k)) b[k] = v[k]; }); return b; };
  p.settings = only(newProfile().settings, o.settings);
  ['he','tr','heAudio','mic'].forEach(k=>{ p.settings[k] = !!p.settings[k]; });
  p.settings.rate = Math.min(1.5, Math.max(0.5, +p.settings.rate || 0.8)); p.settings.breakMin = cleanNum(p.settings.breakMin, 120);
  p.owned = only(Object.assign({}, own0), o.owned);
  Object.keys(own0).forEach(k=>{ p.owned[k] = Array.isArray(p.owned[k]) ? [...new Set(p.owned[k].filter(x=>typeof x==='string'))] : own0[k]; });
  [['color', COLORS], ['hat', HATS], ['face', FACES]].forEach(([k, cat])=>{ p.owned[k] = p.owned[k].filter(x=>hasKey(cat, x)); if(!p.owned[k].length) p.owned[k] = own0[k]; });
  p.power = numVals(only(newProfile().power, o.power));
  if(isObj(o.power) && o.power.heart) p.stars += cleanNum(o.power.heart)*12;      // hearts were retired: refund them
  p.math = only({done:{},skills:{},stickers:{},v:0}, o.math); p.math.v = cleanNum(p.math.v, 99);      // v: which math map the marks were made on (mathMigrate)
  ['done','skills','stickers'].forEach(k=>{ if(!isObj(p.math[k])) p.math[k]={}; });
  ['cards','treats','done','words','stickers','days'].forEach(k=>{ if(!isObj(p[k])) p[k]={}; });
  [p.cards, p.treats, p.done, p.words, p.stickers, p.math.done, p.math.skills, p.math.stickers].forEach(okKeys);
  // word, sentence and skill records: {s, due, up} and nothing else but: skills also n, ok, and lv, the level the next lesson starts at (1-3, math.js);
  // words and sentences also m, how many times they were missed. lv and m are there only once they say something
  const day = v => typeof v==='string' && /^\d{4}-\d\d-\d\d$/.test(v) ? v : '', num = v => typeof v==='number' || typeof v==='string' ? v : 0;      // only a number or text is read as a number: an object could throw, and this check never does
  if('sent' in p){ if(isObj(p.sent)) okKeys(p.sent); else delete p.sent; }      // the sentences of English level 3 (english.js wrec): 's.<id>' in a lesson's results, by <id> here
  [p.words, p.math.skills, p.sent].forEach((r, sk)=>r && Object.keys(r).forEach(k=>{ const x = r[k]; if(!isObj(x)){ delete r[k]; return; }
    r[k] = { s:cleanNum(num(x.s), 6), due:cleanNum(num(x.due), 1e14), up:day(x.up) };
    if(sk===1){ Object.assign(r[k], { n:cleanNum(num(x.n)), ok:cleanNum(num(x.ok)) }); const lv = cleanNum(num(x.lv), 3); if(lv) r[k].lv = lv; }
    else { const m = cleanNum(num(x.m), 999); if(m) r[k].m = m; } }));
  /* what the yellow card remembers (nextStep, rewardLesson): n lessons since the last review, k the last lesson's kind, d the day of r, r how many times
     each finished stage was played again that day. No record: nothing remembered yet */
  if('flow' in p){ const f = p.flow; if(!isObj(f)) delete p.flow;
    else { const q = { n:cleanNum(num(f.n), 99), k:['new','again','gold','rev'].includes(f.k) ? f.k : '', d:day(f.d), r:{} };
      if(isObj(f.r)) Object.keys(okKeys(f.r)).slice(0, 200).forEach(k=>{ const v = cleanNum(num(f.r[k]), 99); if(v) q.r[k] = v; }); p.flow = q; } }
  ['rate','crea','seriesDone','tips'].forEach(k=>{ if(k in p && !isObj(p[k])) delete p[k]; else if(p[k]) okKeys(p[k]); });
  numVals(p.cards); numVals(p.treats); if(p.crea) numVals(p.crea); if(p.rate) Object.keys(p.rate).forEach(k=>{ p.rate[k] = cleanNum(p.rate[k], 3); });
  // done marks are just true (tips: what Robi's tour and tips already showed this child, tour.js)
  [p.done, p.stickers, p.math.done, p.math.stickers, p.seriesDone, p.tips].forEach(r=>r && Object.keys(r).forEach(k=>{ if(r[k]) r[k] = true; else delete r[k]; }));
  ['teamBonus','shelfBonus','cardsV2'].forEach(k=>{ if(k in p) p[k] = !!p[k]; });
  if('lastSubj' in p && p.lastSubj!=='ma' && p.lastSubj!=='en') delete p.lastSubj;
  if('matchDay' in p && !day(p.matchDay)) delete p.matchDay;
  if('teach' in p){ if(isObj(p.teach)){ okKeys(p.teach); Object.keys(p.teach).forEach(k=>{ p.teach[k] = cleanNum(p.teach[k], 999); }); } else delete p.teach; }      // creatures taught (creatures.js)
  if('league' in p){ const l = isObj(p.league) ? p.league : {}; p.league = { lvl: cleanNum(l.lvl, 6), cups: cleanNum(l.cups, 999) }; }      // the football ladder (rewards.js)
  /* the English level (english-levels.js): lv level, sk the start world on it, pl 0 = Robi's tower is waiting, by who set it, at when, f the tower's floors.
     Not a record: no level at all (level 1, as before) */
  if('eng' in p){ const e = p.eng;
    if(!isObj(e)) delete p.eng;
    else { const q = { lv:[1,2,3].includes(e.lv) ? e.lv : 1, sk:cleanNum(num(e.sk), 12) };
      if(e.pl===0 || e.pl===1) q.pl = e.pl;
      q.by = ['new','test','parent','up'].includes(e.by) ? e.by : 'new';
      const at = cleanNum(num(e.at), 9e15); if(at) q.at = at;
      if(Array.isArray(e.f) && e.f.length===3) q.f = e.f.map(x=>Math.max(-1, Math.min(3, Math.floor(+num(x))||0)));
      p.eng = q; } }
  if('gold' in p){      // gold stages: when each stage was first finished (a date; versions up to 1.5 cut it to 1e7, which only means "long ago"), its crown, the shiny creatures won (creatures.js checks their ids)
    const g = isObj(p.gold) ? p.gold : {}, rec = (r, max) => isObj(r) ? numVals(okKeys(Object.assign({}, r)), max) : {};
    p.gold = { at: rec(g.at, 1e14), crown: rec(g.crown), shiny: Array.isArray(g.shiny) ? [...new Set(g.shiny.filter(x => typeof x==='string' && KEY_OK.test(x)))].slice(0, 50) : [],
      rare: Array.isArray(g.rare) ? [...new Set(g.rare.filter(x => typeof x==='string' && KEY_OK.test(x)))].slice(0, 50) : [] };
    Object.keys(p.gold.crown).forEach(k=>{ if(p.gold.crown[k]) p.gold.crown[k] = 1; else delete p.gold.crown[k]; });
  }
  if('pause' in p) p.pause = fixPause(p.pause);      // lessons left in the middle
  p.created = cleanNum(p.created, 1e14) || Date.now();
  // day records (drawn in the parents' zone): date keys and numbers only
  const days = {};
  Object.keys(p.days).forEach(k=>{ const r = p.days[k]; if(!/^\d{4}-\d\d-\d\d$/.test(k) || !isObj(r)) return;
    const d = days[k] = { lessons:cleanNum(r.lessons), ms:cleanNum(r.ms, 1e12) };      // a lesson left open overnight can count more than a day
    ['en','ma','q','ok','known'].forEach(f=>{ if(r[f] != null) d[f] = cleanNum(r[f]); });
    ['lm','app'].forEach(f=>{ if(r[f] != null) d[f] = cleanNum(r[f], 864e5); });      // learning and app time (ms): up to a whole day
    if(isObj(r.m)){ d.m = {}; Object.keys(okKeys(r.m)).forEach(id=>{ const a = r.m[id]; d.m[id] = Array.isArray(a) ? [cleanNum(a[0]), cleanNum(a[1])] : [0,0]; }); } });
  p.days = days;
  if(!hasKey(COLORS, p.color)) p.color='blue'; if(!hasKey(HATS, p.hat)) p.hat='none'; if(!hasKey(FACES, p.face)) p.face='none';
  fixLater(p);
  return p;
}
/* lessons left in the middle (pauseLesson): numbers, ids and plain text without a sign of markup. A lesson whose questions do not pass keeps its
   counts (stars still owed) and starts from the beginning. What the words and skills are is checked when it is opened (resumeLesson) */
const PLAIN = /^[^<>&"`\\\u0000-\u001f\u007f]{0,200}$/;
const PAUSE_MAX = 4, PAUSE_LEN = 24000;
function plainData(v, depth){
  if(v===null || typeof v==='boolean') return true;
  if(typeof v==='number') return Number.isFinite(v);
  if(typeof v==='string') return PLAIN.test(v);
  if(depth > 6) return false;
  return Array.isArray(v) ? v.every(x=>plainData(x, depth+1)) : isObj(v) && Object.keys(v).every(k=>KEY_OK.test(k) && k!=='__proto__' && plainData(v[k], depth+1));
}
function fixPause(a){
  const n = (v, max) => cleanNum(typeof v==='number' ? v : 0, max), rec = (r, f) => { const o = {}; if(isObj(r)) Object.keys(okKeys(r)).forEach(k=>{ const v = f(r[k]); if(v!==null) o[k] = v; }); return o; };
  const bool = v => typeof v==='boolean' ? v : null, seen = new Set();
  return (Array.isArray(a) ? a : []).filter(x=>isObj(x) && typeof x.id==='string' && KEY_OK.test(x.id) && !seen.has(x.id) && seen.add(x.id)).slice(0, PAUSE_MAX).map(x=>{
    const items = Array.isArray(x.items) && x.items.length <= 150 && x.items.every(it=>isObj(it) && typeof it.t==='string') && plainData(x.items, 0) && JSON.stringify(x.items).length <= PAUSE_LEN ? x.items : null;
    const q = { id:x.id, gold:!!x.gold, at:n(x.at, 1e14), i:n(x.i, 150), stars:n(x.stars, 200), scored:n(x.scored, 200), ok:n(x.ok, 200), round:n(x.round, 9), row:n(x.row, 9), prog:n(x.prog, 100), due:n(x.due, 999),
      res:rec(x.res, bool), app:rec(x.app, bool), ms:rec(x.ms, v=>isObj(v) ? { n:n(v.n, 200), ok:n(v.ok, 200) } : null),
      miss:(Array.isArray(x.miss) ? x.miss : []).filter(k=>Number.isInteger(k) && k>=0 && k<150).slice(0, 60),
      early:(Array.isArray(x.early) ? x.early : []).filter(w=>typeof w==='string' && PLAIN.test(w)).slice(0, 20), items };
    q.paid = Math.min(q.stars, n(x.paid, 200)); q.ok = Math.min(q.ok, q.scored); return q; });
}
/* pets, favourites, the ship view and the slime shelf are checked against lists from rewards.js and slime.js, which load after
   this file: here once they exist (imports, app start on Android), and at the end of those files for the first load */
function fixLater(p){
  if(typeof PETS !== 'undefined'){
    const pet = x => isObj(x) && hasKey(PETS, x.type) ? { type:x.type, xp:cleanNum(x.xp), name:PETS[x.type][1] } : null;   // pet names are never typed in
    p.pet = pet(p.pet);
    const seen = new Set(p.pet ? [p.pet.type] : []);       // one pet of each kind, as in the shop
    p.pets = (Array.isArray(p.pets) ? p.pets : []).filter(x=>isObj(x) && hasKey(PETS, x.type) && !seen.has(x.type) && seen.add(x.type)).map(pet);
    if(p.fav !== undefined && !FAVS.some(f=>f.id===p.fav)) delete p.fav;
    if(!hasKey(VIEWS, p.view)) p.view = 'earth';
    p.owned.ship = p.owned.ship.filter(x=>SHIP.some(it=>it.id===x)); p.owned.view = p.owned.view.filter(x=>hasKey(VIEWS, x));
    if(!p.owned.view.length) p.owned.view = ['earth'];
  }
  if(typeof SLIME !== 'undefined' && p.slime !== undefined) SLIME.state(p);
  if(typeof mathMigrate==='function') mathMigrate(p);      // an old save or transfer code: its warm-up marks move to the new warm-up (once, math.v)
}
/* a saved player that cannot be checked is never dropped, and never shown as saved: the game gets a checked player with its id,
   name, grade and stars, and the saved copy stays with it, as text that nothing shows (rawSave), for a by-hand recovery */
function loadProfile(p){
  try{ return fixProfile(p); }catch(e){}
  const q = {}; let s = '';
  ['id','name','gender','grade','stars','total','created'].forEach(k=>{ if(isObj(p) && hasKey(p, k) && (typeof p[k]==='string' || typeof p[k]==='number')) q[k] = p[k]; });
  if(isObj(p) && hasKey(p, 'eng') && isObj(p.eng)) try{ fixProfile({eng:p.eng}); q.eng = p.eng; }catch(e){}      // the English level is kept too, when it can be checked: this fallback never throws
  try{ s = JSON.stringify(p); }catch(e){}
  return Object.assign(fixProfile(q), s ? {rawSave:s} : {});
}
/* a player that a later check (pets, slime) could not finish is checked again from a plain copy, and the current player follows it */
function recheckProfile(p){
  let q = {};
  try{ q = JSON.parse(JSON.stringify(p), noProto); }catch(e){}
  const n = loadProfile(q);
  if(S === p) S = n;
  return n;
}
let movedOld = false;      // the first version's progress was moved into the store just now: its copy goes once the store is saved
function loadStore(){
  movedOld = false;
  try{
    const raw = localStorage.getItem(KEY);
    if(raw){ const o=JSON.parse(raw, noProto); o.profiles=(o.profiles||[]).map(loadProfile); return o; }
    const old = localStorage.getItem(OLD_KEY);
    if(old){ const p = fixProfile(Object.assign(JSON.parse(old, noProto), {name:'שחקן 1', grade:2}));
      p.settings.heAudio = false; delete p.heard; delete p.intro;
      movedOld = true;
      return { profiles:[p], cur:p.id }; }
  }catch(e){}
  return { profiles:[], cur:null };
}
let STORE = loadStore();
let S = STORE.profiles.find(p=>p.id===STORE.cur) || null;
let SAVED = (()=>{ try{ return localStorage.getItem(KEY); }catch(e){ return null; } })();      // what is on the device as this page last read or wrote it
/* returns false when the device has no room left (a note shows once, unless quiet) */
let fullWarned = false;
function save(quiet){
  const data = JSON.stringify(STORE); let ok = true;
  const put = ()=>{ localStorage.setItem(KEY, data); SAVED = data; if(movedOld){ localStorage.removeItem(OLD_KEY); movedOld = false; } };   // a first-version copy that could not be moved stays
  try{ put(); }
  catch(e){ if(/quota/i.test(e && e.name)){ ok = false;
    // the children who play come first: copies of deleted ones (the bin) give way, the oldest first; when even that is not enough they stay
    const bin = binList(), a = bin.slice(); while(!ok && a.length){ a.pop(); binSave(a); try{ put(); ok = true; }catch(e2){} }
    if(!ok){ if(bin.length) binSave(bin); if(!quiet && !fullWarned){ fullWarned = true; setTimeout(()=>toastLite('אין מספיק מקום במכשיר, וההתקדמות לא נשמרת'), 0); } } } }
  if(NATIVE && CP.Preferences) CP.Preferences.set({key:KEY, value:data}).catch(()=>{});   // survives Android storage clean-up
  return ok;
}
/* ---------- beside the store: the bin and the backup's date ----------
   The bin keeps a child who was deleted, reset or changed by a restore for 30 days: {at, how, n: the children on the device then, p: the child,
   to: the id they had after a code was joined to them, when it changed}, the newest first. The care record: at, when a backup was last sent or saved to a file, and the notes a parent closed. Neither is a part of the store, so they never travel in a
   transfer code, and an older version of the game opens the same store and leaves them alone. Their names come from KEY: the store web version
   on the same site keeps its own */
const BIN_KEY = KEY + '-bin', CARE_KEY = KEY + '-care', BIN_DAYS = 30, BIN_MAX = 20, BIN_DAY = 864e5;
function keepBeside(k, v){
  try{ localStorage.setItem(k, v); }catch(e){ return false; }
  if(NATIVE && CP.Preferences) CP.Preferences.set({key:k, value:v}).catch(()=>{});
  return true;
}
const readBeside = k => { try{ return JSON.parse(localStorage.getItem(k), noProto); }catch(e){ return null; } };
function binList(){ const a = readBeside(BIN_KEY); return (Array.isArray(a) ? a : []).filter(x=>isObj(x) && isObj(x.p) && +x.at > 0 && Date.now() - x.at < BIN_DAYS*BIN_DAY); }
/* as the game opens: copies older than 30 days are really deleted, not only hidden */
function binPurge(){ const raw = readBeside(BIN_KEY), a = binList(); if(Array.isArray(raw) && raw.length > a.length) binSave(a); }
/* with no room for all, the oldest copies give way. Returns how many were kept */
function binSave(a){ for(a = a.slice(0, BIN_MAX); a.length; a.pop()) if(keepBeside(BIN_KEY, JSON.stringify(a))) return a.length; keepBeside(BIN_KEY, '[]'); return 0; }
/* a child as they were before a code was joined to them. BIN_JOIN such copies of one child at most: a family that moves codes every day never
   pushes a deleted child out of the bin with them */
const BIN_JOIN = 3;
function toBin(p, how, to){ let n = 1; return binSave([{at:Date.now(), how, n:STORE.profiles.length, p, ...(to && to !== p.id ? { to } : {})}].concat(binList().filter(x=>x.how!==how || x.p.id!==p.id || ++n <= BIN_JOIN))) > 0; }
/* a child leaves the list (np: comes back from the start, a reset), and a copy goes to the bin. false: there is no room for the copy, and
   nothing has changed (any: without a copy then) */
function removeKid(P, np, any){
  const was = STORE.profiles, bin = binList(), had = [S, STORE.cur], all = [{at:Date.now(), how:np ? 'reset' : 'del', n:was.length, p:P}].concat(bin); let kept = binSave(all);
  STORE.profiles = np ? was.map(x=>x===P ? np : x) : was.filter(x=>x!==P);
  if(S===P){ S = np || null; STORE.cur = np ? np.id : null; }
  if(kept < Math.min(BIN_MAX, all.length)){ save(true); kept = binSave(all); }      // the child's own room is free now
  if(!kept && !any){ STORE.profiles = was; [S, STORE.cur] = had; binSave(bin); save(); return false; }
  save(); return true;
}
/* a copy goes back to the list. A child who is still here (a reset, or a copy from another day) changes places with it. false: no room */
function restoreKid(i){
  const bin = binList(), x = bin[i]; if(!x) return false;
  let p = {}; try{ p = JSON.parse(JSON.stringify(x.p), noProto); }catch(e){}
  p = loadProfile(p); try{ migrateCards(p); }catch(e){}
  const was = STORE.profiles, had = S, at = was.findIndex(q=>q.id===p.id), rest = bin.filter(y=>y!==x);
  STORE.profiles = at < 0 ? was.concat(p) : was.map((q, j)=>j===at ? p : q); if(S===was[at] && at >= 0) S = p;
  if(at >= 0) rest.unshift({at:Date.now(), how:'swap', n:was.length, p:was[at]});
  const ok = save(true) && (at < 0 ? (binSave(rest), true) : binSave(rest) > 0);
  if(!ok){ STORE.profiles = was; S = had; save(true); binSave(bin); }
  return ok;
}
const care = () => { const c = readBeside(CARE_KEY); return isObj(c) ? c : {}; };
const careSet = o => keepBeside(CARE_KEY, JSON.stringify(Object.assign(care(), o)));
/* an iPhone or iPad in the browser; in Safari itself (the other browsers there name themselves); and the game opened from the home screen */
const IOS = !NATIVE && (/iP(hone|ad|od)/.test(navigator.platform) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
const IOS_SAFARI = IOS && /Safari\//.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA|DuckDuckGo|YaBrowser|Instagram|FBA[NV]/.test(navigator.userAgent);
const STANDALONE = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
/* the browser is asked to keep the game's data when it cleans up (it decides by itself; Safari agrees for a game on the home screen). Asked
   once a visit, and only when there is a child to keep */
let keepAsked = false;
function askToKeep(){
  if(NATIVE || keepAsked || !STORE.profiles.length) return; keepAsked = true;
  try{ const m = navigator.storage; if(m && m.persist) (m.persisted ? m.persisted() : Promise.resolve(false)).then(is=>is || m.persist()).catch(()=>{}); }catch(e){}
}
/* ---------- drawn icons for the interface (content pictures stay emoji) ---------- */
const ICON = {
  back:  '<svg viewBox="0 0 24 24" class="ic"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star:  '<svg viewBox="0 0 24 24" class="ic"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.8 5.8 21.2l1.4-7L2 9.4l7-.8z" fill="#ffc93c" stroke="#d99a0b" stroke-width="1" stroke-linejoin="round"/></svg>',
  gear:  '<svg viewBox="0 0 24 24" class="ic"><g fill="currentColor">'+[0,45,90,135,180,225,270,315].map(a=>`<rect x="10" y="1.6" width="4" height="5" rx="1" transform="rotate(${a} 12 12)"/>`).join('')+'</g><circle cx="12" cy="12" r="6.6" fill="currentColor"/><circle cx="12" cy="12" r="2.6" fill="var(--sky-lift)"/></svg>',
  play:  '<svg viewBox="0 0 24 24" class="ic"><path d="M8 5l11 7-11 7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  book:  '<svg viewBox="0 0 24 24" class="ic"><path d="M12 6.5C9.5 4.8 6.5 4.3 3 5v13.5c3.5-.7 6.5-.2 9 1.5 2.5-1.7 5.5-2.2 9-1.5V5c-3.5-.7-6.5-.2-9 1.5z" fill="currentColor"/><path d="M12 6.5V20" stroke="var(--sky-lift)" stroke-width="1.6"/><path d="M15 9.5c1.3-.5 2.7-.6 4-.4M15 12.5c1.3-.5 2.7-.6 4-.4M5 9.1c1.3-.2 2.7-.1 4 .4" stroke="var(--sky-lift)" stroke-width="1.3" stroke-linecap="round"/></svg>',
  review:'<svg viewBox="0 0 24 24" class="ic"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  lock:  '<svg viewBox="0 0 24 24" class="ic"><rect x="5" y="10" width="14" height="11" rx="3" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.6" fill="none"/></svg>',
  bulb:  '<svg viewBox="0 0 24 24" class="ic"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" fill="#fff8ec" stroke="#22245e" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  brush: '<svg viewBox="0 0 24 24" class="ic"><path d="M14.5 3.5l6 6-8 8-6-6z" fill="#ffc93c" stroke="#22245e" stroke-width="1.8" stroke-linejoin="round"/><path d="M6.5 11.5l6 6c-1 2.5-3.5 3.5-7.5 3 .5-4 1-7 1.5-9z" fill="#ff8fcf" stroke="#22245e" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  plus:  '<svg viewBox="0 0 24 24" class="ic"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" class="ic"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>',
  exit:  '<svg viewBox="0 0 24 24" class="ic"><path d="M11 4h7v16h-7M14 12H4M8 7.5L3.5 12 8 16.5" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
  bot:   '<svg viewBox="0 0 24 24" class="ic"><path d="M12 2.5v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="2.6" r="1.6" fill="#ffc93c"/><rect x="4" y="6" width="16" height="12" rx="4.5" fill="currentColor"/><rect x="6.6" y="8.6" width="10.8" height="6.8" rx="3" fill="#22245e"/><circle cx="9.8" cy="12" r="1.5" fill="#53d3f5"/><circle cx="14.2" cy="12" r="1.5" fill="#53d3f5"/><rect x="8" y="18.5" width="8" height="3.5" rx="1.5" fill="currentColor"/></svg>',
  card:  '<svg viewBox="0 0 24 24" class="ic"><rect x="3" y="5" width="11" height="15" rx="2.5" transform="rotate(-12 8.5 12.5)" fill="currentColor" opacity=".55"/><rect x="9" y="3.5" width="11" height="15" rx="2.5" transform="rotate(8 14.5 11)" fill="currentColor"/><path d="M14.6 8.2l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2.1 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="#22245e"/></svg>',
  rocket:'<svg viewBox="0 0 24 24" class="ic"><path d="M14.5 3.5c3-1 5.5-1 6 0s0 3-1 6l-6 6-5-5z" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.8" fill="#22245e"/><path d="M8.5 10.5L5 11l-2 3 4 .5zM13.5 15.5L13 19l-3 2-.5-4z" fill="currentColor" opacity=".7"/><path d="M6.5 17.5c-1 1-1.5 3-1.5 3s2-.5 3-1.5" stroke="#ff7a3d" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  goo:   '<svg viewBox="0 0 24 24" class="ic"><path d="M2.5 18.2C2.5 11.6 6.6 6 12 6s9.5 5.6 9.5 12.2c0 1.6-1.2 2.3-2.8 2.3H5.3c-1.6 0-2.8-.7-2.8-2.3z" fill="currentColor"/><ellipse cx="8.6" cy="11.2" rx="1.8" ry="2.5" transform="rotate(25 8.6 11.2)" fill="#fff" opacity=".75"/></svg>',
  paw:   '<svg viewBox="0 0 24 24" class="ic"><ellipse cx="12" cy="16" rx="5.2" ry="4.4" fill="currentColor"/><ellipse cx="5.6" cy="10.6" rx="2.2" ry="2.8" fill="currentColor"/><ellipse cx="9.3" cy="6.6" rx="2.2" ry="2.9" fill="currentColor"/><ellipse cx="14.7" cy="6.6" rx="2.2" ry="2.9" fill="currentColor"/><ellipse cx="18.4" cy="10.6" rx="2.2" ry="2.8" fill="currentColor"/></svg>',
  bolt:  '<svg viewBox="0 0 24 24" class="ic"><path d="M13.5 2L5 13.5h6L9.5 22 19 9.5h-6.2z" fill="#ffc93c" stroke="#d99a0b" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  speaker:'<svg viewBox="0 0 24 24" class="ic"><path d="M3.5 9.2h3.8L12.5 5v14l-5.2-4.2H3.5z" fill="#22245e" stroke="#22245e" stroke-width="1.4" stroke-linejoin="round"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.4a8 8 0 0 1 0 11.2" stroke="#22245e" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
  parents:'<svg viewBox="0 0 24 24" class="ic"><circle cx="8.5" cy="6.5" r="3.2" fill="currentColor"/><path d="M2.5 21c0-4.4 2.6-8 6-8s6 3.6 6 8z" fill="currentColor"/><circle cx="17" cy="10.5" r="2.5" fill="currentColor" opacity=".8"/><path d="M12.8 21c.3-3.4 2-5.8 4.2-5.8s3.9 2.4 4.2 5.8z" fill="currentColor" opacity=".8"/></svg>',
  user:  '<svg viewBox="0 0 24 24" class="ic"><circle cx="12" cy="8" r="4.2" fill="currentColor"/><path d="M4 21c.6-4.4 3.8-7 8-7s7.4 2.6 8 7z" fill="currentColor"/></svg>'
};
/* on yellow a star is drawn dark (darkStar), because the emoji's own yellow disappears there. gain: "+13⭐" as one left-to-right piece: in a
   right-to-left line the plus sign would otherwise move to the number's other side ("13+"); sun: on yellow. starPrice: a price on a yellow button */
const darkStar = '<svg viewBox="0 0 24 24" class="ic" role="img" aria-label="כוכבים"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.8 5.8 21.2l1.4-7L2 9.4l7-.8z" fill="#4a3300"/></svg>';
const gain = (n, sun) => `<span class="gain${sun ? ' price' : ''}" dir="ltr">+${n}${sun ? darkStar : '⭐'}</span>`;
const starPrice = n => `<span class="price">${darkStar}${n}</span>`;
function dayRec(){ const k=today(); return S.days[k] || (S.days[k]={lessons:0,ms:0}); }
/* Break reminder: every child has their own clock for this sitting. Switching child pauses one clock and
   runs the other; a child back after more than 30 minutes starts a fresh sitting. The app in the background doesn't count. */
const SITTING = {};
function clockTo(id){
  const now = Date.now();
  Object.values(SITTING).forEach(c=>{ if(c.on){ c.ms += now - c.since; c.on = false; c.left = now; } });
  if(!id) return;
  let c = SITTING[id];
  if(!c || (c.left && now - c.left > 30*60000)) c = SITTING[id] = {ms:0, lms:0, shown:false};
  c.since = now; c.on = true;
}
const playMinutes = () => { const c = S && SITTING[S.id]; return c ? (c.ms + (c.on ? Date.now() - c.since : 0)) / 60000 : 0; };
/* activity time: each tap or key adds the time since the last one, at most 30 s (a longer pause counts as 30 s: thinking time is kept, a
   phone left on the table adds 30 s once). It goes to the day's app time, and during a lesson (until its stars) to the day's learning time
   and the sitting's lesson time, which the break reminder uses. The parents' zone, its gate (the sum) and the profile list count for no child.
   A day's first learning time starts from its lesson time (ms) so far: on the update day, the lessons played before it are kept */
const ACT_CAP = 30000; let ACT = null;           // {id, t}: the child and the time of the last tap
function actTick(){
  if(!S) return;
  if(document.querySelector('.parents, .splash, form.gate')){ ACT = null; return; }
  const now = Date.now();
  if(ACT && ACT.id===S.id){ const dt = Math.max(0, Math.min(ACT_CAP, now - ACT.t)), d = dayRec();
    d.app = (d.app||0) + dt;
    if(L && L.start && !L.end && !L.node.place){ d.lm = (d.lm == null ? d.ms||0 : d.lm) + dt; const c = SITTING[S.id]; if(c) c.lms = (c.lms||0) + dt; } }      // (Robi's tower is not a lesson: no day's stats)
  ACT = { id:S.id, t:now };
}
addEventListener('pointerdown', actTick, true); addEventListener('keydown', actTick, true);
addEventListener('pointermove', ()=>{ if(ACT && Date.now() - ACT.t > 5000) actTick(); }, {capture:true, passive:true});   // a long drag (kneading slime) is play too
const lessonMinutes = () => { const c = S && SITTING[S.id]; return c ? (c.lms||0) / 60000 : 0; };
// hidden: the minutes so far are saved, with the place in an open lesson (the page may be closed from there), unless another page (a second
// tab) saved since: its copy is never overwritten. pagehide: an older Safari leaves a page with no visibilitychange
addEventListener('pagehide', ()=>{ try{ if(S && L && localStorage.getItem(KEY) === SAVED && pauseLesson()) save(true); }catch(e){} });
addEventListener('visibilitychange', ()=>{ if(document.hidden){ actTick(); ACT = null; try{ if(S && localStorage.getItem(KEY) === SAVED){ pauseLesson(); save(true); } }catch(e){} clockTo(null); } else if(S && SITTING[S.id] && !SITTING[S.id].on) clockTo(S.id); });

/* =========================================================
   SPEECH & SOUND
   ========================================================= */
/* the app in the background (the home button, another app, a locked screen): the voice and the sounds stop, and the audio rests. A line asked for
   while nobody is there waits for the return, and only the last one is said (deviceSpeak and ac() start nothing either) */
function goQuiet(){ hush(); if(AC && AC.state==='running'){ try{ AC.suspend().catch(()=>{}); }catch(e){} } }
addEventListener('visibilitychange', ()=>{ if(document.hidden) goQuiet(); });
const backAgain = ()=>new Promise(res=>{ const f = ()=>{ if(!document.hidden){ removeEventListener('visibilitychange', f); res(); } }; addEventListener('visibilitychange', f); });
let voice=null, heVoice=null, heTag='he-IL';
function pickVoices(){
  if(!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices(); if(!vs.length) return;
  const en = vs.filter(v=>/^en([-_]|$)/i.test(v.lang));
  const prefs = ['Samantha','Google US English','Aria','Jenny','Ava','Allison','Karen','Google UK English Female','Daniel'];
  voice = null;
  for(const p of prefs){ const v=en.find(v=>v.name.includes(p)); if(v){ voice=v; break; } }
  if(!voice) voice = en.find(v=>/en[-_]US/i.test(v.lang)) || en[0] || null;
  heVoice = vs.find(v=>/^(he|iw)/i.test(v.lang)) || null;
}
if('speechSynthesis' in window){ pickVoices(); speechSynthesis.onvoiceschanged = pickVoices; }
/* a browser's own voice can be there and still say nothing: an iPad blocks one that was not started by a touch. It then never tells that it started:
   devMute, and the line resolves 'mute' (speak goes back to the recording) */
let devMute = false;
function deviceSpeak(text, lang, rate){
  if(document.hidden) return Promise.resolve();
  if(NATIVE && CP.TextToSpeech){
    const tts = CP.TextToSpeech;
    const opts = { text, lang: lang==='he'?heTag:'en-US', rate: lang==='he' ? 1.0 : (rate || (S?S.settings.rate:0.8)), pitch: lang==='he'?1.0:1.08, volume:1.0, category:'ambient', queueStrategy:0 };
    return Promise.race([ tts.stop().catch(()=>{}).then(()=>tts.speak(opts)).then(()=>{ ttsError=null; }).catch(e=>{ ttsError = (e && e.message) || 'tts'; }), wait(2500 + text.length*110) ]);
  }
  if(!('speechSynthesis' in window)) return Promise.resolve();
  if(!voice) pickVoices();
  return new Promise(res=>{
    try{
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if(lang==='he'){ u.lang='he-IL'; if(heVoice) u.voice=heVoice; u.rate=1; }
      else { u.lang='en-US'; if(voice) u.voice=voice; u.rate = rate || (S?S.settings.rate:0.8); u.pitch=1.08; }
      let fin=false, on=false; const end=()=>{ if(!fin){ fin=true; res(); } }, mute=()=>{ if(!fin && !on){ fin=true; devMute=true; res('mute'); } };
      u.onstart=()=>{ on=true; devMute=false; }; u.onend=end; u.onerror=e=>{ if(e && e.error==='not-allowed') mute(); end(); };
      setTimeout(mute, 1800); setTimeout(end, 2500 + text.length*110);
      speechSynthesis.speak(u);
    }catch(e){ res(); }
  });
}
/* ---------- the recorded voice ----------
   Every English line of the game is recorded in advance with a natural voice (tools/voice): voice/n-*.mp3 normal
   speed, voice/s-*.mp3 slow. So it sounds the same on every phone and tablet, and the short words come out clear
   (device voices blur "hair"/"hand" and "B"/"P"). A line plays as its sentences with short pauses, split exactly as
   tools/voice/synth.py split them. A line that isn't recorded, or a first download that is too slow, uses the
   device's own speech engine instead.
   The Hebrew lines are recorded too (voice/he.js, VOICE_HE: one file per area, t the tour and tips, c the rest, m1..m6 the maths of
   a grade, d1 and d2 the number clips of grades 1-2 and 3-6), split by heParts. A Hebrew line plays from the recording only when every
   sentence of it is recorded, as a whole take or (a maths sentence with numbers) stitched from its recorded clips (hePlan, heJoin);
   otherwise the whole line goes to the device's Hebrew voice, never half and half. Both languages share this engine, so hush(),
   VOICE.seq and CUE stop and order them alike. A pack is one file, fetched once: by its id ('n', 's', 't', 'c', 'm1', 'd1'...) */
const VOICE = { packs:{}, ready:{}, failed:{}, bufs:new Map(), secs:0, seq:0, nodes:[], waited:{}, done:null };
function voiceParts(text){
  return String(text).replace(/\.\.\.\s*/g,'…|').replace(/([.!?])\s+/g,'$1|').split('|').map(x=>x.trim()).filter(Boolean)
    .map(x=>({ k:x.replace(/…$/,'').trim(), long:/…$/.test(x) }));
}
const voiceSpeed = r => r < 0.72 ? 's' : 'n';
const voiceFile = id => { const E = window.VOICE_INDEX, H = window.VOICE_HE;
  return E && E.files && hasKey(E.files, id) ? E.files[id] : H && H.files && hasKey(H.files, id) ? H.files[id] : null; };
function voicePack(sp){
  const f = voiceFile(sp); if(!f || !window.fetch) return Promise.reject(new Error('no voice'));
  return VOICE.packs[sp] || (VOICE.packs[sp] = fetch('voice/' + f).then(r=>{ if(!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then(b=>{ VOICE.ready[sp] = true; delete VOICE.failed[sp]; return b; }, e=>{ delete VOICE.packs[sp]; VOICE.failed[sp] = Date.now(); throw e; }));
}
/* one sentence of a file that is still on its way (web): only its own few KB are asked for, so a child who taps the speaker hears the word
   now and not when 3-5 MB have arrived. A host that sends the whole file instead is cut off: the file itself is already coming */
function voiceBit(id, off, len){
  if(NATIVE || !window.fetch || !window.AbortController) return Promise.reject(new Error('whole files only'));
  const stop = new AbortController();
  return fetch('voice/' + voiceFile(id), { headers:{ Range:`bytes=${off}-${off + len - 1}` }, cache:'no-store', signal:stop.signal }).then(r=>{
    if(r.status !== 206){ stop.abort(); throw new Error('no parts: ' + r.status); }
    return r.arrayBuffer(); }).then(b=>{ if(b.byteLength !== len) throw new Error('not that part'); return b; });
}
// the file, or the sentence alone when it comes first; an error only when neither came
const voiceBytes = (id, off, len) => { const all = voicePack(id).then(b=>b.slice(off, off + len)); if(VOICE.ready[id]) return all;
  return new Promise((res, rej)=>{ let left = 2; const no = e=>{ if(!--left) rej(e); }; all.then(res, no); voiceBit(id, off, len).then(res, no); }); };
/* a decoded sentence (he 'p': a part of a stitched Hebrew sentence, VOICE_HE.parts); the decoded ones kept are capped by their length
   (a Hebrew sentence is seconds long, and decoded sound is big) and their count (a stitched line needs 3-12 parts of about half a second) */
function voiceClip(sp, key, he){
  const id = (he === 'p' ? 'hp' : he ? 'he' : sp) + '|' + key, have = VOICE.bufs.get(id);
  if(have){ VOICE.bufs.delete(id); VOICE.bufs.set(id, have); return Promise.resolve(have); }
  const row = he === 'p' ? window.VOICE_HE.parts[key] : he ? window.VOICE_HE.lines[key] : window.VOICE_INDEX.lines[key], pack = he ? row[0] : sp;
  const off = he ? row[1] : row[sp==='s' ? 2 : 0], len = he ? row[2] : row[sp==='s' ? 3 : 1];
  return voiceBytes(pack, off, len).then(buf=>new Promise((res, rej)=>ac().decodeAudioData(buf, res, rej))).then(b=>{
    const was = VOICE.bufs.get(id); if(was){ VOICE.secs -= was.duration; VOICE.bufs.delete(id); }
    VOICE.bufs.set(id, b); VOICE.secs += b.duration;
    while(VOICE.bufs.size > 1 && (VOICE.secs > 120 || VOICE.bufs.size > 400)){ const k = VOICE.bufs.keys().next().value; VOICE.secs -= VOICE.bufs.get(k).duration; VOICE.bufs.delete(k); }
    return b; });
}
// a ring turns around the speaker while its sound is on the way (app.css)
const voiceWaits = on => document.documentElement.classList.toggle('vwait', on);
function voiceStop(){
  VOICE.seq++; voiceWaits(false);
  VOICE.nodes.forEach(n=>{ try{ n.onended = null; n.stop(); }catch(e){} }); VOICE.nodes = [];
  if(VOICE.done){ const d = VOICE.done; VOICE.done = null; d(); }
}
/* true when the line was played (or cut short by a newer line), false when the device voice should say it.
   he: a Hebrew line, a string or a Say (VOICE_HE, at its own one speed: the speech-rate setting is for English only), played by its hePlan:
   one sound per sentence (a whole take, or its parts joined into one buffer).
   quick: more is said right after it (a cue's English word), so it never waits long for its file */
async function playVoice(text, rate, he, quick){
  const I = he ? window.VOICE_HE : window.VOICE_INDEX, parts = he ? hePlan(text) : voiceParts(text);
  if(he ? !parts : !I || !I.lines || !parts.length || !parts.every(p=>hasKey(I.lines, p.k))) return false;
  const ctx = ac(); if(!ctx || !ctx.decodeAudioData) return false;
  voiceStop(); const my = VOICE.seq, sp = he ? 'he' : voiceSpeed(rate), pr = !he && rate > 0.9 ? 1.12 : 1;
  const packs = he ? parts.areas : [sp];      // a Hebrew line may span areas (c, m1, d1...)
  // no voice of the device to say it instead (many computers, some phones): wait for the recording rather than say nothing.
  // Hebrew waits so only once for each file (with no device voice it was silent before): a slow or stuck download holds up one line, not every line
  const noDev = !quick && (he ? !heVoice : NATIVE ? !!ttsError : devMute || !(window.speechSynthesis && (voice || (pickVoices(), voice))));
  const got = !he && parts.every(p=>VOICE.bufs.has(sp + '|' + p.k));      // these words came meanwhile, though their file has not
  if(!got && (!noDev || he) && packs.some(id=>!VOICE.ready[id] && VOICE.waited[id] && (he || Date.now() - VOICE.waited[id] < 8000))){ packs.forEach(id=>voicePack(id).catch(()=>{})); return false; }   // still downloading: don't keep the child waiting
  let bufs = null; const show = setTimeout(()=>{ if(my === VOICE.seq) voiceWaits(true); }, 450);      // the speaker shows that the sound is on its way
  try{ bufs = await Promise.race([ Promise.all(parts.map(p=>!he ? voiceClip(sp, p.k) : p.parts ? heStitch(ctx, p) : voiceClip(sp, p.whole, true))),
    wait(noDev ? 15000 : 2500).then(()=>null) ]); }catch(e){}
  clearTimeout(show); if(my !== VOICE.seq) return true;
  voiceWaits(false);
  if(!bufs){ packs.forEach(id=>{ if(!VOICE.ready[id]) VOICE.waited[id] = Date.now(); });      // each file: wait in vain once (English: again after a while, the connection may be back)
    if(noDev && !he && Date.now() - (VOICE.told || 0) > 20000 && !document.querySelector('.toast.show')){ VOICE.told = Date.now(); toastLite('הקול עוד לא הגיע. כדאי לבדוק את החיבור לאינטרנט', true); }      // never a silent speaker with no word about it (but not over another message)
    return false; }
  // iPad: also 'interrupted' (a call, Siri, another app), not only 'suspended'. A resume that never comes doesn't hold the line up
  if(ctx.state !== 'running'){ try{ await Promise.race([ctx.resume(), wait(2000)]); }catch(e){} }
  if(my !== VOICE.seq) return true;
  if(NATIVE && CP.TextToSpeech) CP.TextToSpeech.stop().catch(()=>{}); else if(window.speechSynthesis) speechSynthesis.cancel();
  if(window.__voiceLog){ window.__voiceLog.push((he ? 'rec he: ' + heWords(text) : 'rec en: ' + text));      // the tests see what played from a recording
    if(he) parts.forEach(p=>{ if(p.parts) window.__voiceLog.push('rec he parts: ' + JSON.stringify(p.parts)); }); }
  let t = ctx.currentTime + 0.03;
  VOICE.nodes = bufs.map((b, i)=>{
    const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = pr; s.connect(ctx.destination); s.start(t);
    t += b.duration / pr + (i < bufs.length - 1 ? he ? (parts[i].long ? .35 : .25) : (parts[i].long ? .34 : .2) * (sp==='s' ? 1.2 : 1) / pr : 0);
    return s; });
  const last = VOICE.nodes[VOICE.nodes.length - 1];
  await new Promise(res=>{
    let over = false; const fin = ()=>{ if(over) return; over = true; if(VOICE.done === fin) VOICE.done = null; res(); };
    VOICE.done = fin;
    last.onended = fin; setTimeout(fin, (t - ctx.currentTime) * 1000 + 400);
  });
  return true;
}
/* Hebrew resolves true when Robi said it (or a newer line cut it), false when there was no voice to say it */
function speak(text, lang, rate, quick){
  if(document.hidden){ voiceStop(); const my = VOICE.seq; return backAgain().then(()=>my === VOICE.seq ? speak(text, lang, rate, quick) : lang === 'he' || undefined); }
  if(lang === 'he'){
    const dv = heDev(heWords(text));      // the device voice reads π and a unit's abbreviation in words (core.js heDev); the recordings keep their keys
    if(!heRec(text)){ voiceStop(); return deviceSpeak(dv, lang, rate).then(()=>true); }
    const p = playVoice(text, 1, true, quick), my = VOICE.seq;      // stopped the line before it at once (tour.js reads VOICE.seq right after)
    const dev = ()=>my !== VOICE.seq ? true : heVoice ? deviceSpeak(dv, lang, rate).then(()=>true)      // the recording could not play
      : NATIVE ? heCheck().then(ok=>ok && my === VOICE.seq ? deviceSpeak(dv, lang, rate).then(()=>true) : false) : false;
    return p.then(ok=>ok || dev(), dev);
  }
  const p = playVoice(text, rate || (S ? S.settings.rate : 0.8)), my = VOICE.seq;      // playVoice has already stopped the line before it
  const dev = ()=>my === VOICE.seq ? deviceSpeak(text, lang, rate).then(x=>{      // a newer line (or hush) came first: don't cut it with this one
    if(x === 'mute' && my === VOICE.seq) return playVoice(text, rate || (S ? S.settings.rate : 0.8)).then(()=>{}, ()=>{}); }) : undefined;      // nothing was heard: wait for the recording after all
  return p.then(ok=>ok ? undefined : dev(), dev);
}
const say = (t,r) => speak(t,'en',r);
/* the recorded Hebrew packs: heFetch starts loading one (nothing when it isn't recorded). A child whose tour is still due needs the tour's */
const heFetch = id => { const H = window.VOICE_HE; return H && H.files && hasKey(H.files, id) ? voicePack(id).catch(()=>{}) : Promise.resolve(); };
/* the packs a grade's maths lines need (docs/math-voice/plan.md §4.4), as its lesson starts or its map opens: its own maths sentences first,
   then the core lines, the number clips (d1; d2 from grade 3) and the lower grades' maths (a sentence or fragment is in the lowest grade
   that says it). Each pack loads once; one that he.js does not have is skipped */
const heFetchMath = g => { g = Math.max(1, Math.min(6, Math.round(+g) || 1));
  const ids = ['m' + g, 'c', 'd1'].concat(g >= 3 ? ['d2'] : [], Array.from({ length:g - 1 }, (_, i)=>'m' + (i + 1)));
  return Promise.all(ids.map(heFetch)); };
const heTourDue = p => !p || !isObj(p.tips) || !p.tips.tour || !p.tips.gift;
// as the game opens: the tour's Hebrew (a new child hears it first), the rest of the Hebrew, then the normal-speed English,
// so the first words of the first lesson are already there
addEventListener('load', ()=>setTimeout(()=>{
  const en = ()=>window.VOICE_INDEX ? voicePack('n').catch(()=>{}) : null, ps = STORE.profiles;
  (!ps.length || ps.some(heTourDue) ? Promise.race([heFetch('t'), wait(20000)]) : Promise.resolve())   // a stuck download doesn't hold up the next
    .then(()=>ps.length && !ps.some(p=>p.settings.heAudio) ? en() : heFetch('c').then(en));      // (no child here has the Hebrew read aloud: the English comes first)
}, 800));
function hush(){ voiceStop(); if(NATIVE && CP.TextToSpeech) CP.TextToSpeech.stop().catch(()=>{}); else if(window.speechSynthesis) speechSynthesis.cancel(); }
const cleanHe = t => String(t).replace(/<span class="n"[^>]*>([^<]*)<\/span>/g,'$1').replace(/<[^>]+>/g,' ').replace(/[\p{Extended_Pictographic}️‍]/gu,'').replace(/[\u200e\u200f\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();      // bidi marks are for the screen only (ltrRuns, english-levels.js)
/* the recorded Hebrew sentences of a line (the keys of voice/he.js; tools/voice/he collects them with this very function): no tags or emoji,
   no vowel marks (the maqaf stays), no space before a sign, split after . ! ? … and after ':' when a space follows ("נושא חדש:", "התשובה:").
   No lookbehind here: Safari before 16.4 refuses the whole file over one. (tests/lib/engine.js reads these lines: nothing after the last ;) */
const heParts = t => cleanHe(t).replace(/[֑-ֽֿ-ׇ]/g,'').replace(/\s+([.,!?:;…])/g,'$1').replace(/\s+/g,' ').trim()
  .replace(/([.!?…:])\s+/g,'$1\u0001').split('\u0001').map(s=>s.trim()).filter(Boolean);
/* the phone's Hebrew voice. Asked at start the speech engine may not be ready yet (it says "no Hebrew"), so a phone asks again before a
   Hebrew line until it finds one; the engine may also know Hebrew by its old code "iw" */
let heAsk = null;
function heCheck(){
  if(heVoice || !NATIVE || !CP.TextToSpeech) return Promise.resolve(!!heVoice);
  return heAsk || (heAsk = (async ()=>{
    for(const t of ['he-IL','iw-IL','he','iw']){ try{ const r = await CP.TextToSpeech.isLanguageSupported({lang:t}); if(r && r.supported){ heTag = t; heVoice = {native:true}; break; } }catch(e){} }
    heAsk = null; return !!heVoice; })());
}
/* the words of a Hebrew line (a string, or a Say: heMath) */
const heWords = t => isSay(t) ? cleanHe(t.text) : String(t);
/* how a Hebrew line plays from the recordings (docs/math-voice/plan.md §4.1), or null when it cannot: then the whole line goes to the device
   voice, as the Say's words (never a mix within a line). For each sentence of heParts: its whole take (VOICE_HE.lines), which always wins;
   else, for a sentence of a Say with numbers (its u), its parts (VOICE_HE.parts: every clip id of u) joined by heJoin. A lines row may
   carry a 4th field, the clip ids of u joined by ' ': that take is then for a sentence with those very clips only (a homograph: שמונה is
   m:8 or f:8). A he.js with no parts (an old one, a test's stand-in) stitches nothing. Also null when a file of it failed to load: it is
   asked for again (in the background) after a while, the connection may be back.
   [{ k, long, whole:key } | { k, long, parts:[keys], joins:[heJoinKinds], kinds }], with .areas: the files it needs. Memoised by the Say
   (or the text): heRec asks it before every line, and a Say's plan never changes */
const HE_PLAN = new WeakMap(), HE_PLAN_T = new Map();
function heMakePlan(H, t){
  const say = isSay(t) ? t : null, ks = heParts(say ? say.text : t), P = H.parts && typeof H.parts === 'object' ? H.parts : null;
  const ss = say && say.ok && Array.isArray(say.sents) && say.sents.length === ks.length ? say.sents : null, areas = new Set(), plan = [];
  for(let i = 0; i < ks.length; i++){
    const k = ks[i], long = /[…:]$/.test(k), u = ss && ss[i] && ss[i].t === k && Array.isArray(ss[i].u) && ss[i].u.length ? ss[i].u : null;
    const r = hasKey(H.lines, k) && H.lines[k];
    if(Array.isArray(r) && hasKey(H.files, r[0]) && (!u || r[3] == null || r[3] === u.join(' '))){ areas.add(r[0]); plan.push({ k, long, whole:k }); continue; }
    if(!u || !P) return null;
    const j = heJoinKinds(u, heUnitText);
    if(!j.keys.length || !j.keys.every(x=>hasKey(P, x) && Array.isArray(P[x]) && hasKey(H.files, P[x][0]))) return null;
    j.keys.forEach(x=>areas.add(P[x][0]));
    plan.push({ k, long, parts:j.keys, joins:j.joins, kinds:j.kinds });
  }
  if(!plan.length) return null;
  plan.areas = [...areas]; return plan;
}
function hePlan(t){
  const H = window.VOICE_HE; if(!H || !H.lines || !H.files || !(window.AudioContext || window.webkitAudioContext)) return null;
  const say = isSay(t), key = say ? t : String(t);
  let m = say ? HE_PLAN.get(t) : HE_PLAN_T.get(key);
  if(!m || m.H !== H){ m = { H, p:heMakePlan(H, t) };
    if(say) HE_PLAN.set(t, m); else { if(HE_PLAN_T.size > 500) HE_PLAN_T.clear(); HE_PLAN_T.set(key, m); } }
  const p = m.p, now = Date.now();
  return p && p.areas.every(id=>{ if(VOICE.failed[id] && now - VOICE.failed[id] > 20000){ VOICE.failed[id] = now; voicePack(id).catch(()=>{}); }
    return !VOICE.failed[id]; }) ? p : null;
}
/* a Hebrew line that plays from the recordings, with no device voice needed */
const heRec = t => !!hePlan(t);
/* he.js has the parts of the stitched maths voice (VOICE_HE.parts): then the maths lines with numbers play from the recordings too */
const heHasParts = () => { const P = window.VOICE_HE && window.VOICE_HE.parts; if(!P || typeof P !== 'object') return false; for(const k in P) return true; return false; };
/* a stitched sentence as one buffer: its parts decoded (each is its own MP3 in its area file), cut to their speech and joined by heJoin with
   he.js join (HE_JOIN0 when it has none). A part's speech span is found once and kept on its decoded buffer */
let HE_J = null;
const heJoinTable = () => { const j = window.VOICE_HE && window.VOICE_HE.join; if(!j || typeof j !== 'object') return HE_JOIN0;
  if(!HE_J || HE_J.src !== j) HE_J = { src:j, v:Object.assign({}, HE_JOIN0, j) }; return HE_J.v; };
function heStitch(ctx, s){
  return Promise.all(s.parts.map(k=>voiceClip('he', k, 'p'))).then(bs=>{
    const J = heJoinTable(), rate = bs[0].sampleRate;
    const spans = bs.map((b, i)=>{ if(!b._span || b._span.J !== J) b._span = { J, v:heSpan(b.getChannelData(0), rate, J, s.kinds[i]) }; return b._span.v; });
    const pcm = heJoin(bs.map(b=>b.getChannelData(0)), s.joins, rate, J, s.kinds, spans), out = ctx.createBuffer(1, Math.max(1, pcm.length), rate);
    out.getChannelData(0).set(pcm); return out; });
}
/* can Robi say this Hebrew line here (the recording, or the device's Hebrew voice)? For what the screen does around a line: a speaker button, a scroll after it */
const heCan = t => heRec(t) || !!heVoice;
/* resolves true when the line was said (or cut by a newer one), false when nothing could say it.
   A recorded line never waits for heCheck: it stops the line before it at once. quick: see playVoice */
const sayHe = (t, quick) => { const s = isSay(t) ? t : cleanHe(t);      // a Say (heMath) plays from its plan, or the device says its words
  return heRec(s) || heVoice ? speak(s,'he',undefined,quick) : NATIVE ? heCheck().then(ok=>ok ? speak(s,'he',undefined,quick) : false) : Promise.resolve(false); };
/* a time read aloud. The device's Hebrew voice may read "4:00" as "ארבע אפס אפס": 4:00 → 4, 4:30 → 4 וחצי, 4:15 → 4 ורבע, 4:05 → 4 ו-5 דקות */
const heTime = t => String(t).replace(/(\d{1,2}):(\d\d)(?!\d)/g, (_, h, m) => +m===0 ? h : +m===30 ? `${h} וחצי` : +m===15 ? `${h} ורבע` : `${h} ו-${+m} דקות`);
/* maths read aloud, as the device voice has had it so far (a question, a hint): a stacked fraction is "1 חלקי 6" (its two numbers would run
   together as 16), a mixed number "2 ו-1 חלקי 3", a sign between spaces a word, and a "?" that stands for a number "כמה". Then the times (heTime).
   heMath (below) gives these words when it cannot say a line, and keeps them exactly for every sentence with no number */
const HE_SIGN = {'+':'ועוד', '−':'פחות', '×':'כפול', ':':'חלקי', '=':'שווה'};
const heMathText = html => { const d = document.createElement('div');
  d.innerHTML = String(html).replace(/(?:<span class="mw">(\d+)<\/span>)?<span class="fr"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, (_, w, n, m) => ` ${w ? w + ' ו-' : ''}${n} חלקי ${m}`)
    .replace(/<span class="n"[^>]*>([^<]*)<\/span>/g, '$1').replace(/<[^>]+>/g, ' ');      // no tag is left: the entities only are read back as text
  return heTime(cleanHe(d.textContent)).replace(/(^|[\d+−×:=] )\?(?= |$)/g, '$1כמה').replace(/(^|\s)\?(?= [\d+−×:=])/g, '$1כמה')      // a "?" next to a number or a sign
    .replace(/ ([+−×:=]) /g, (_, x) => ` ${HE_SIGN[x]} `); };
/* The maths line in Hebrew words, and the clips it is made of (docs/math-voice/plan.md, design H; the rules: docs/math-voice/hebrew-numbers.md
   and tools/voice/he/math-proto/numbers_spec.py, with the owner's decisions). heMath(html) always gives a Say:
     { text: the line in words (what the device voice gets: no digits, signs or niqqud), ok, toString() = text,
       sents: [{ t, u }] — t is the i-th sentence of heParts(text); u is null for a sentence with no number (looked up whole, as today),
              else its clips in order: 'n|<id>|M|F|Q' a number unit (F ends a sentence, Q ends a question that starts with "האם", M elsewhere),
              'x|<words>' the words between two numbers, ',' a pause between two number units }
   ok false (sents null): something it cannot say (an unknown sign, a number of 2,000,000 or more, more than 5 decimals, an unknown noun
   after a number; HEN.BAD.why says which); text is then today's heMathText. opt.ratio: read a:b as a ratio (else only when the sentence says יחס). A line with no digit is heMathText, every sentence u null.
   A number is read by the first rule that fits: an N tag (<span class="n" data-of="noun">), a fraction or mixed number, a time, money,
   a decimal, a place-value noun after it, another noun or unit, פי, a date, a ratio, else the abstract feminine number */
const HEN = (() => {
  const F = ['אפס', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר', 'אחת עשרה', 'שתים עשרה', 'שלוש עשרה', 'ארבע עשרה',
      'חמש עשרה', 'שש עשרה', 'שבע עשרה', 'שמונה עשרה', 'תשע עשרה'],
    M = ['', 'אחד', 'שניים', 'שלושה', 'ארבעה', 'חמישה', 'שישה', 'שבעה', 'שמונה', 'תשעה', 'עשרה', 'אחד עשר', 'שנים עשר', 'שלושה עשר', 'ארבעה עשר',
      'חמישה עשר', 'שישה עשר', 'שבעה עשר', 'שמונה עשר', 'תשעה עשר'],
    TENS = ['', '', 'עשרים', 'שלושים', 'ארבעים', 'חמישים', 'שישים', 'שבעים', 'שמונים', 'תשעים'],
    H = ['', 'מאה', 'מאתיים', 'שלוש מאות', 'ארבע מאות', 'חמש מאות', 'שש מאות', 'שבע מאות', 'שמונה מאות', 'תשע מאות'],
    K = ['', 'אלף', 'אלפיים', 'שלושת אלפים', 'ארבעת אלפים', 'חמשת אלפים', 'ששת אלפים', 'שבעת אלפים', 'שמונת אלפים', 'תשעת אלפים', 'עשרת אלפים'],
    FR1 = ['', '', 'חצי', 'שליש', 'רבע', 'חמישית', 'שישית', 'שביעית', 'שמינית', 'תשיעית', 'עשירית'],
    FRN = ['', '', 'חצאים', 'שלישים', 'רבעים', 'חמישיות', 'שישיות', 'שביעיות', 'שמיניות', 'תשיעיות', 'עשיריות'],
    PI = {2:1, 3:1, 4:1, 5:1, 6:1, 7:1, 8:1, 9:1, 10:1, 100:1, 1000:1},
    BAD = new Error('heMath: cannot say this'), no = why => { BAD.why = why; throw BAD; },
    UT = new Map(), U = (id, t) => { if(!UT.has(id)) UT.set(id, t); return { id, t }; }, Wd = w => ({ w }),      // UT: each clip id's words (heUnitText)
    // a word with its lead: '' | 'ו' (the .u clip) | a prefix letter ב ל מ ה, or ומ (the p.<lead>: clip). The vowel of the prefix depends on the
    // next sound, so a prefix is never a clip of its own
    lw = (f, k, w, l) => !l ? U(`${f}:${k}`, w) : l === 'ו' ? U(`${f}.u:${k}`, 'ו' + w) : U(`p.${l}:${f === 'f' ? '' : f}${k}`, l + w),
    two = (n, g, l) => {      // 1..99; g 'f' (abstract, or a feminine noun) or 'm'
      const X = g === 'm' ? M : F;
      if(n < 20) return [!l ? U(`${g}:${n}`, X[n]) : l === 'ו' ? U(`${g}.u:${n}`, 'ו' + X[n]) : g === 'f' ? U(`p.${l}:${n}`, l + F[n])
        : U(`p.${l}.m:${n === 2 ? '2abs' : n}`, l + M[n])];      // p.ב.m:2 is the construct בשני (numbers-he.json): the absolute בשניים is 2abs
      const t = n - n % 10, u = n % 10, w = TENS[t / 10];
      if(!u) return [lw('f', t, w, l)];
      if(!l && g === 'f') return [U(`f:${n}`, `${w} ו${F[u]}`)];      // 21..99 feminine: one clip
      return [lw('f', t, w, l), U(`${g}.u:${u}`, 'ו' + X[u])];
    },
    group = (n, g) => { const e = [], h = Math.floor(n / 100), r = n % 100; if(h) e.push(['h', h, g]); if(r) e.push(['r', r, g]); return e; },
    render = (els, ld) => {      // the ו before the last element (the Academy's rule); the lead on the first
      const out = [];
      els.forEach(([k, v, g], i) => {
        let l = i ? '' : ld;
        if(i && i === els.length - 1 && !(k === 'r' && v > 20 && v % 10)) l = 'ו';
        if(k === 'r') out.push(...two(v, g, l));
        else if(k === 'h') out.push(lw('h', v, H[v], l));
        else if(k === 'k') out.push(lw('k', v, K[v], l));
        else if(k === 'kx') out.push(...render(group(v, 'm'), l), U('k:1', 'אלף'));      // 11..999 thousand: a masculine count, then אלף
        else out.push(!l ? U('mil', 'מיליון') : l === 'ו' ? U('mil.u', 'ומיליון') : U(`p.${l}:mil`, l + 'מיליון'));
      });
      return out;
    },
    num = (n, g = 'f', l = '') => {      // an integer 0..1,999,999
      if(!(n >= 0 && n < 2e6 && n % 1 === 0) || l === 'ה' && n > 9 || l === 'ומ' && n > 99) no('range ' + l + n);
      if(!n) return [!l ? U('f:0', F[0]) : l === 'ו' ? U('f.u:0', 'ואפס') : U(`p.${l}:0`, l + F[0])];
      const mil = Math.floor(n / 1e6), T = Math.floor(n % 1e6 / 1000), R = n % 1000, els = [];
      if(mil) els.push(['mil', 1, 'm']);
      if(T) els.push([T <= 10 ? 'k' : 'kx', T, 'm']);
      return render(els.concat(R ? group(R, g) : []), l);
    },
    c2 = (g, l) => { const w = g === 'm' ? 'שני' : 'שתי'; return !l ? U(`c:${w}`, w) : l === 'ו' ? U(`c.u:${w}`, 'ו' + w) : U(`p.${l}.${g}:2`, l + w); },
    // n of a noun: 1 → the noun first (שקל אחד; a prefix goes on the noun: בשקל אחד), 2 → the dual or שני/שתי, else the number and the plural
    // (the singular from 11 for אחוז and גרם, D4). The noun is words of the fragment
    cnt = (n, N, l = '') => n === 1 ? [Wd(l + N.sg), U(N.g + ':1', N.g === 'm' ? M[1] : F[1])] : n === 2 ? (N.dual ? [Wd(l + N.dual)] : [c2(N.g, l), Wd(N.pl)])
      : [...num(n, N.g, l), Wd(N.s11 && n >= 11 ? N.sg : N.pl)],
    frac = (a, b, l = '') => {      // D6: by name for 2..10, מאיות / אלפיות, else "a חלקי b"
      if(b >= 2 && b <= 10){
        if(a === 1) return [lw('fr', b, FR1[b], l)];
        if(a === 2 && b === 3 || a === 3 && b === 4) return [lw('fr', `${a}/${b}`, b === 3 ? 'שני שלישים' : 'שלושה רבעים', l)];
        const g = b <= 4 ? 'm' : 'f';
        return [...(a === 2 ? [c2(g, l)] : num(a, g, l)), U(`frn:${b}`, FRN[b])];
      }
      if(b === 100 || b === 1000) return cnt(a, b === 100 ? { g:'f', sg:'מאית', pl:'מאיות' } : { g:'f', sg:'אלפית', pl:'אלפיות' }, l);
      if(!b) no();
      return [...num(a, 'f', l), U('w:חלקי', 'חלקי'), ...num(b, 'f')];
    },
    dec = (i, d, l) => { if(d.length > 5) no(); return [...num(i, 'f', l), U('w:נקודה', 'נקודה'), ...[...d].map(c => U(`f:${c}`, F[c]))]; },      // D3
    clock = (h, m, l) => {      // :00 the hour, :15 ורבע, :30 וחצי, else "H ו-M דקות" (never "רבע ל-": it gives away the duration answers)
      if(h > 23 || m > 59) no();
      const o = num(h, 'f', l);
      return !m ? o : m === 15 ? [...o, U('fr.u:4', 'ורבע')] : m === 30 ? [...o, U('fr.u:2', 'וחצי')] : m === 1 ? [...o, Wd('ודקה'), U('f:1', F[1])]
        : m === 2 ? [...o, c2('f', 'ו'), Wd('דקות')] : [...o, ...two(m, 'f', 'ו'), Wd('דקות')];      // :02 the construct ושתי דקות
    },
    hours = (i, d, l) => {      // D8: 0.25 שעות → רבע שעה, 0.75 → שלושה רבעי שעה, 1.5 → שעה וחצי, 2.25 → שעתיים ורבע, 3.5 → שלוש שעות וחצי
      const q = { '25':4, '5':2, '75':'3/4' }[d.replace(/0+$/, '')];
      if(!q) return null;
      if(!i) return [q === '3/4' ? lw('fr.c', q, 'שלושה רבעי', l) : lw('fr', q, FR1[q], l), Wd('שעה')];
      const after = q === '3/4' ? U('fr.u:3/4', 'ושלושה רבעים') : U(`fr.u:${q}`, 'ו' + FR1[q]);
      return [...(i === 1 ? [Wd(l + 'שעה')] : i === 2 ? [Wd(l + 'שעתיים')] : [...num(i, 'f', l), Wd('שעות')]), after];
    },
    SH = { g:'m', sg:'שקל', pl:'שקלים' }, AG = { g:'f', sg:'אגורה', pl:'אגורות' },
    money = (i, d, l) => {      // שקלים masculine, אגורות feminine (two digits: 7.7 ₪ is 70 אגורות)
      if(d.length > 2) no();
      const ag = d ? +(d + '0').slice(0, 2) : 0;
      if(!i && ag) return cnt(ag, AG, l);
      const o = i ? cnt(i, SH, l) : [...num(0, 'f', l), Wd('שקלים')];
      return ag === 1 ? [...o, Wd('ואגורה'), U('f:1', F[1])] : ag === 2 ? [...o, c2('f', 'ו'), Wd('אגורות')] : ag ? [...o, ...two(ag, 'f', 'ו'), Wd('אגורות')] : o;
    },
    // D1: a place-value count is said as written, in the plural also for 1 ("1 עשרות" → אחת עשרות). Counts 0..10 of מאות/עשרות/אחדות/שלמים are one
    // clip with their noun (pv:, and pv.u: with ו for 0..9); other counts and leads are the count and the noun's words
    PV = { 'מאות':'f', 'עשרות':'f', 'אחדות':'f', 'שלמים':'m', 'עשיריות':'f', 'מאיות':'f', 'אלפיות':'f' }, PV1 = { 'מאות':1, 'עשרות':1, 'אחדות':1, 'שלמים':1 },
    pvw = (n, w) => `${n === 2 ? (PV[w] === 'm' ? 'שני' : 'שתי') : n ? (PV[w] === 'm' ? M : F)[n] : F[0]} ${w}`,
    place = (n, w, l) => PV1[w] && n <= 10 && !l ? [U(`pv:${w}:${n}`, pvw(n, w))] : PV1[w] && n <= 9 && l === 'ו' ? [U(`pv.u:${w}:${n}`, 'ו' + pvw(n, w))]
      : [...(n === 2 ? [c2(PV[w], l)] : num(n, PV[w], l)), Wd(w)],
    times = n => PI[n] ? [U(`pi:${n}`, 'פי ' + (n <= 10 ? M[n] : n === 100 ? 'מאה' : 'אלף'))] : [U('w:פי', 'פי'), ...num(n, 'm')],      // פי + masculine
    // the nouns a number counts (numbers-he.json lexicon, and what the generators write); a written abbreviation is said in full
    N = {}, nn = (ws, g, sg, pl, dual, s11) => ws.split(' ').forEach(w => { N[w] = { g, sg, pl:pl || w, dual, s11 }; });
  nn('₪', 'm', 'שקל', 'שקלים'); nn('אגורות', 'f', 'אגורה'); nn('%', 'm', 'אחוז', 'אחוזים', '', 1); nn('° מעלות', 'f', 'מעלה', 'מעלות');
  nn('ס״מ סנטימטרים', 'm', 'סנטימטר', 'סנטימטרים'); nn('מ׳ מטרים', 'm', 'מטר', 'מטרים'); nn('ק״מ קילומטרים', 'm', 'קילומטר', 'קילומטרים');
  nn('מ״מ מילימטרים', 'm', 'מילימטר', 'מילימטרים'); nn('דצ״מ דצימטרים', 'm', 'דצימטר', 'דצימטרים'); nn('ק״ג קילוגרמים', 'm', 'קילוגרם', 'קילוגרמים');
  nn('גרם', 'm', 'גרם', 'גרמים', '', 1); nn('ליטר ליטרים', 'm', 'ליטר', 'ליטרים'); nn('מ״ל מיליליטרים', 'm', 'מיליליטר', 'מיליליטרים');
  nn('סמ״ר', 'm', 'סנטימטר רבוע', 'סנטימטרים רבועים'); nn('מ״ר', 'm', 'מטר רבוע', 'מטרים רבועים'); nn('סמ״ק', 'm', 'סנטימטר מעוקב', 'סנטימטרים מעוקבים');
  nn('דצמ״ר', 'm', 'דצימטר רבוע', 'דצימטרים רבועים'); nn('דונם', 'm', 'דונם', 'דונמים'); nn('מיליונים', 'm', 'מיליון');
  nn('דקות', 'f', 'דקה'); nn('שעות', 'f', 'שעה', '', 'שעתיים'); nn('ימים', 'm', 'יום', '', 'יומיים'); nn('יממות', 'f', 'יממה');
  nn('שבועות', 'm', 'שבוע', '', 'שבועיים'); nn('חודשים', 'm', 'חודש', '', 'חודשיים'); nn('שנים', 'f', 'שנה', '', 'שנתיים'); nn('פעמים', 'f', 'פעם', '', 'פעמיים');
  nn('חלקים', 'm', 'חלק'); nn('מקומות', 'm', 'מקום'); nn('צלעות', 'f', 'צלע'); nn('קודקודים', 'm', 'קודקוד'); nn('פאות', 'f', 'פאה');
  nn('ילדים', 'm', 'ילד'); nn('בנים', 'm', 'בן'); nn('בנות', 'f', 'בת'); nn('עוגיות', 'f', 'עוגייה'); nn('מדבקות', 'f', 'מדבקה'); nn('קוביות', 'f', 'קובייה');
  nn('ריבועים', 'm', 'ריבוע'); nn('משולשים', 'm', 'משולש'); nn('קלפים', 'm', 'קלף'); nn('פיצות', 'f', 'פיצה'); nn('צעדים', 'm', 'צעד');
  nn('ממתקים', 'm', 'ממתק'); nn('שורות', 'f', 'שורה'); nn('משבצות', 'f', 'משבצת'); nn('שכבות', 'f', 'שכבה'); nn('מבחנים', 'm', 'מבחן');
  nn('ציפורים', 'f', 'ציפור'); nn('פרפרים', 'm', 'פרפר'); nn('שנתות', 'f', 'שנתה'); nn('שקיות', 'f', 'שקית'); nn('תפוחים', 'm', 'תפוח');
  nn('כדורים', 'm', 'כדור'); nn('עפרונות', 'm', 'עיפרון'); nn('סוכריות', 'f', 'סוכרייה'); nn('קווים', 'm', 'קו'); nn('דירות', 'f', 'דירה');
  nn('מקצועות', 'm', 'מקצוע');
  N['בעלי חיים'] = { g:'m', sg:'בעל חיים', pl:'בעלי חיים' };      // two words: only an N tag's noun (math.js g1.word), the lexer reads one word at a time
  FRN.forEach((w, b) => { if(w) nn(w, b <= 4 ? 'm' : 'f', FR1[b], w); });
  const ABBR = /^(ומ|[ובלמה])?(ס״מ|מ׳|ק״מ|מ״מ|דצ״מ|ק״ג|מ״ל|סמ״ר|מ״ר|סמ״ק|דצמ״ר)$/,
    // an abbreviation with no number before it, in full: the plural after כמה ("כמה מ״ר?" מטרים רבועים) or with a prefix letter ("בס״מ"
    // בסנטימטרים), else the unit itself in the singular ("מטר = 100 ס״מ, אז מ״ר = …" אז מטר רבוע שווה)
    abw = (ab, many) => (ab[1] || '') + N[ab[2]][ab[1] || many ? 'pl' : 'sg'],
    KAMA = /^ב?כמה$/,
    MONTH = /^ב(ינואר|פברואר|מרץ|אפריל|מאי|יוני|יולי|אוגוסט|ספטמבר|אוקטובר|נובמבר|דצמבר)$/,
    SIGNW = { 'ועוד':1, 'פחות':1, 'כפול':1, 'חלקי':1, 'שווה':1, 'כמה':1 },
    // the words that may follow a number that do not count it (it is then the abstract feminine number): anything else after a number is an
    // unknown noun, and the line goes to the device voice (the coverage test lists it)
    FREE = new Set(('מתחלק מתחלקים בלי למאות לעשרות לאלפים יותר ממה הוא היא הם הן זה זו נהיה נהיית שהעברנו ונמשך ונמשכה ונגמר ונגמרה קטן קטנה גדול גדולה ממספר ' +
      'ביחס עד נכנס שלא הכי בערב בבוקר בצהריים בלילה אחר וסופרים נותן אחורה כדי יש מחולק המונה המכנה עם אם מתוך וכופלים חסר ומעלה ומטה או ' +
      'ובעצמו נמצא קצרות ארוכות לעמודה ועוד ' + Object.keys(SIGNW).join(' ')).split(' '));
  const SP = /^[ \u00a0]/;
  /* tokens of the cleaned line: numbers (with a prefix letter and hyphen, thousands commas, a decimal point, colons), the fraction and N tags
     (marked before the tags are dropped), words, and single signs or punctuation. sp: a space before it */
  const RX = /(\s*)(?:(?:(ומ|[ובלמה])-)?\uE000(\d+)\uE001|(?:(ומ|[ובלמה])-)?(\d{1,3}(?:,\d{3})+(?!\d)|\d+)((?::\d+)*)(?:\.(\d+))?(?![\d.,]\d)|([\u05d0-\u05ea][\u05d0-\u05ea׳״־-]*)|(\.\.\.|\S))/gy;
  const lex = s => { const o = []; let m; RX.lastIndex = 0;
    while(RX.lastIndex < s.length && (m = RX.exec(s))){ const sp = !!m[1] || !o.length;
      if(m[3] != null) o.push({ k:'st', pre:m[2] || '', i:+m[3], sp });
      else if(m[5] != null) o.push({ k:'num', pre:m[4] || '', i:m[5].replace(/,/g, ''), c:m[6] ? m[6].slice(1).split(':') : null, d:m[7], sp });
      else if(m[8] != null) o.push({ k:'w', v:m[8], sp });
      else o.push({ k:'s', v:m[9], sp });
    }
    if(RX.lastIndex < s.length && s.slice(RX.lastIndex).trim()) no('lex');
    return o; };
  const isNum = t => t && (t.k === 'num' || t.k === 'st'), PAUSE = /[,;:—–()…]/, KEEP = /["'()]/g;
  /* one sentence of tokens → parts: units {id, t}, words {w}, punctuation {p}; each with sp */
  const parts = (T, st, ratio, haam) => {
    const P = [], put = (xs, sp) => xs.forEach((x, j) => P.push(Object.assign({ sp:j ? true : sp }, x)));
    let pend = '';
    for(let i = 0; i < T.length; i++){
      const t = T[i], nx = T[i + 1];
      const lead = () => { if(pend && t.pre) no(); const l = pend || t.pre; pend = ''; return l; };
      const after = () => { if(nx && nx.k === 'w' && !FREE.has(nx.v) && !MONTH.test(nx.v)) no('word ' + nx.v); };      // the word after an abstract number
      // a pause where the words would run into one number: "30 ו-7" (two numbers, not שלושים ושבע: "שלושים, ושבע"), "צלע אחת 10" (not אחת עשרה:
      // "צלע אחת, עשרה סנטימטרים")
      const gap = () => { const a = T[i - 1]; if(a && (isNum(a) && t.pre === 'ו' || a.k === 'w' && /^ו?(אחת|אחד)$/.test(a.v) && !t.pre && !pend)) P.push({ p:',', sp:false }); };
      if(t.k === 'w' && t.v === 'פי' && nx && nx.k === 'num' && !nx.pre && !nx.c && !nx.d){ put(times(+nx.i), t.sp); i++; continue; }
      if(t.k === 'st'){ gap(); const S = st[t.i], l = lead();
        if(S.k === 'N'){ const W = N[S.of]; if(!W || !/^\d+$/.test(S.n)) no('N ' + S.of); put(num(+S.n, W.g, l), t.sp); after(); continue; }
        if(!/^\d+$/.test(S.a) || !/^\d+$/.test(S.b) || S.w != null && !/^\d+$/.test(S.w)) no();
        put(S.w != null ? [...num(+S.w, 'f', l), ...frac(+S.a, +S.b, 'ו')] : frac(+S.a, +S.b, l), t.sp); after(); continue; }
      if(t.k === 'num'){ gap(); const l = lead(), n = +t.i, nw = nx && nx.k === 'w' ? nx.v : nx && nx.k === 's' && /^[%°₪]$/.test(nx.v) ? nx.v : null;
        if(t.c){      // H:MM, or a ratio (the sentence speaks of יחס; or three parts)
          if(ratio || t.c.length > 1 || t.c[0].length !== 2 || t.i.length > 2){ if(t.d) no();
            put([...num(n, 'f', l), ...[].concat(...t.c.map(x => num(+x, 'f', 'ל')))], t.sp); }
          else put(clock(n, +t.c[0], l), t.sp);
          after(); continue; }
        if(nw === '₪'){ put(money(n, t.d || '', l), t.sp); i++; continue; }
        if(t.d != null){ let o = null;
          if(nw === 'שעות' || nw === 'שעה') o = hours(n, t.d, l);
          if(o){ put(o, t.sp); i++; continue; }
          o = dec(n, t.d, l);
          if(nw && N[nw] && !PV[nw]){ put([...o, Wd(N[nw].pl)], t.sp); i++; continue; }      // a decimal then a unit: the plural
          put(o, t.sp); after(); continue; }
        if(nw && PV[nw]){ put(place(n, nw, l), t.sp); i++; continue; }
        if(nw && N[nw]){ put(cnt(n, N[nw], l), t.sp); i++; continue; }
        if(nw && MONTH.test(nw)){ put([...num(n, 'm', l), Wd(nw)], t.sp); i++; continue; }      // a date: masculine (תשעה באב)
        put(num(n, 'f', l), t.sp); after(); continue; }
      if(t.k === 's'){
        if(t.sign){ put([U('w:' + HE_SIGN[t.v], HE_SIGN[t.v])], t.sp); continue; }
        if(t.v === '?' && t.kama){ put([U('w:כמה', 'כמה')], t.sp); if(t.q) P.push({ p:'?', sp:false }); continue; }
        if(t.v === '≈'){ put([U('w:שווה', 'שווה'), U('w:בערך', 'בערך')], t.sp); pend = 'ל'; continue; }
        if(t.v === '>' || t.v === '<'){ put([t.v === '>' ? U('w:גדול', 'גדול') : U('w:קטן', 'קטן')], t.sp); pend = 'מ'; continue; }
        if(t.v === 'π'){ put([U('w:פאי', 'פאי')], t.sp); continue; }
        if(/^[.,!?:;…"'()—–-]$|^\.\.\.$/.test(t.v)){ P.push({ p:t.v, sp:t.sp }); continue; }
        no('sign ' + t.v); }
      // a word: the sign words are the signs' clips (ʃavé, not ʃavá), except the construct שווה צלעות / שווה שוקיים; an abbreviation is said in full
      if(SIGNW[t.v] && !(t.v === 'שווה' && nx && /^(צלעות|שוקיים)$/.test(nx.v))){ put([U('w:' + t.v, t.v)], t.sp); continue; }
      const ab = ABBR.exec(t.v), pv = T[i - 1];
      put([Wd(ab ? abw(ab, !!pv && (pv.kama || pv.k === 'w' && KAMA.test(pv.v))) : t.v)], t.sp);
    }
    if(pend) no();
    return P;
  };
  /* a sentence's parts → its text and its clips: a run of words with their punctuation is one fragment (quotes and brackets left out of its key);
     punctuation alone between two number units is a pause (',') */
  const clips = (P, haam) => {
    let text = '', frag = '', pause = false;
    const u = [], unitLast = () => u.length && typeof u[u.length - 1] === 'object',
      flush = () => { const k = frag.replace(KEEP, '').replace(/\s+([.,!?:;…])/g, '$1').replace(/\s+/g, ' ').trim(); if(k) u.push('x|' + k); frag = ''; };
    P.forEach(x => { const w = x.p != null ? x.p : x.w != null ? x.w : x.t, s = (x.sp && !(x.p && /^[.,!?:;…]/.test(x.p)) ? ' ' : '') + w; text += s;
      if(x.id){ flush(); if(pause && unitLast()) u.push(','); pause = false; u.push({ id:x.id }); }
      else if(x.w != null){ if(!frag && pause && unitLast()) u.push(','); pause = false; frag += frag ? s : w; }
      else if(frag) frag += s;      // a fragment keeps its punctuation
      else if(PAUSE.test(x.p)) pause = true; });      // punctuation alone after a number: a pause before what comes next
    flush();
    const last = u.length - 1;
    return { text:text.trim(), u:u.map((x, j) => typeof x !== 'object' ? x : `n|${x.id}|${j === last ? (haam ? 'Q' : 'F') : 'M'}`) };
  };
  const compile = (html, opt) => {
    const st = [];
    let s = String(html).replace(/(?:<span class="mw">([^<]*)<\/span>)?<span class="fr"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, (_, w, a, b) => `\uE000${st.push({ k:'fr', w, a, b }) - 1}\uE001`)
      .replace(/<span class="n"([^>]*)>([^<]*)<\/span>/g, (_, at, n) => `\uE000${st.push({ k:'N', of:(/data-of="([^"]*)"/.exec(at) || [])[1], n }) - 1}\uE001`);
    const d = document.createElement('div'); d.innerHTML = s.replace(/<[^>]+>/g, ' ');
    const T = lex(cleanHe(d.textContent).replace(/[֑-ֽֿ-ׇ]/g, ''));
    // the signs between spaces, and a "?" next to a number or a sign (as heMathText); a "?" that ends the question stays after כמה
    T.forEach((t, i) => { const a = T[i - 1], b = T[i + 1];
      if(t.k !== 's') return;
      if(/^[+−×:=]$/.test(t.v) && t.sp && a && b && b.sp) t.sign = true;
      if(t.v === '?' && (t.sp || !a)){
        const numL = x => x && (isNum(x) || x.k === 's' && /^[+−×:=]$/.test(x.v));
        if((!a || numL(a)) && (!b || b.sp) || b && b.sp && numL(b) && !(b.k === 'num' && b.pre) && !(b.k === 'st' && b.pre)){ t.kama = true; t.q = !b || !numL(b); } } });
    // sentences: after . ! ? … : (or a "?" kept after כמה) when a space follows, as heParts
    // a bracket that opens a sentence and holds a number, "(π ≈ 3.14)", is a sentence of its own, said without its brackets, when the sentence
    // ends there or words follow it; a sign after it keeps it in the sum ("(5 + 3) × 2 = ?" is one sentence, brackets and all)
    const S = [[]];
    T.forEach((t, i) => { const c = S[S.length - 1], b = T[i + 1]; c.push(t);
      if(t.v === ')' && c[0].v === '(' && c.lastIndexOf(c.find(x => x.v === ')')) === c.length - 1 && c.some(x => isNum(x) || x.v === 'π')
        && (!b || b.k === 'w' || /^[.!?…:]$/.test(b.v))){
        c.shift(); c.pop(); if(c[0]) c[0] = Object.assign({}, c[0], { sp:true }); c.push({ k:'s', v:'.', sp:false });
        if(b && /^[.!?…:]$/.test(b.v)) T[i + 1] = Object.assign({}, b, { drop:true });
        if(b) S.push([]); return; }
      if(t.drop){ c.pop(); return; }
      if(b && b.sp && t.k === 's' && !t.sign && (/^[.!?…:]$|^\.\.\.$/.test(t.v) && (!t.kama || t.q))) S.push([]); });
    const out = S.filter(x => x.length).map(x => {
      if(!x.some(t => isNum(t) || t.v === 'π')){      // no number: today's words exactly
        const text = x.map(t => (t.sp && !(!t.sign && !t.kama && /^[.,!?:;…]/.test(t.v)) ? ' ' : '') + (t.sign ? HE_SIGN[t.v] : t.kama ? (t.q && x[x.length - 1] === t ? 'כמה?' : 'כמה') : t.v)).join('').trim();
        return { text, u:null }; }
      const words = x.filter(t => t.k === 'w').map(t => t.v);
      const haam = words[0] === 'האם' && x[x.length - 1].v === '?';
      return clips(parts(x, st, !!(opt && opt.ratio) || /יחס/.test(words.join(' ')), haam), haam);
    });
    const text = out.map(x => x.text).join(' '), ks = heParts(text);
    if(ks.length !== out.length || ks.some((k, i) => k !== heParts(out[i].text).join(' ')) || /\d/.test(text)) no('split');
    return { text, sents:ks.map((t, i) => ({ t, u:out[i].u && out[i].u.length ? out[i].u : null })) };
  };
  /* every number unit the speller can produce over its declared ranges, with each take: integers 0..1,999,999 abstract and masculine with
     no lead, ו, ב, ל, מ (ה 0..9, ומ 0..99), the construct 2, fractions (2..10 by name; a mixed number's ו), decimals, every time H:MM,
     money to 999.99, the hours of D8, פי N, the place-value phrases, the sign words. Q: the ב-N that ends a divisibility question */
  const vocab = () => {
    const V = new Map(), add = us => us.forEach(x => { if(x.id) V.set(x.id, x.t); }), L = ['', 'ו', 'ב', 'ל', 'מ'];
    const ints = [];
    for(const m of [0, 1e6]) for(let x = 0; x < 1000; x++) for(const y of [0, 1]) ints.push(m + x * 1000 + y, m + y * 1000 + x);
    for(const l of L) for(const n of ints){ add(num(n, 'f', l)); add(num(n, 'm', l)); }
    for(let n = 0; n < 10; n++) add(num(n, 'f', 'ה'));
    for(let n = 0; n < 100; n++) add(num(n, 'f', 'ומ'));
    for(const l of L){
      add([c2('m', l), c2('f', l)]);
      for(let b = 2; b <= 12; b++) for(let a = 1; a <= 3 * b; a++) add(frac(a, b, l));
      for(const b of [100, 1000]) for(let a = 1; a < 100; a++) add(frac(a, b, l));
      for(let h = 0; h < 24; h++) for(let m = 0; m < 60; m++) add(clock(h, m, l));
      for(let i = 0; i < 1000; i++) add(money(i, '', l));
      for(let a = 0; a < 100; a++) add(money(1, String(a).padStart(2, '0'), l));
      for(let i = 0; i < 25; i++) for(const d of ['25', '5', '75']) add(hours(i, d, l));
      for(const w of Object.keys(PV)) for(let n = 0; n <= 12; n++) add(place(n, w, l));
    }
    for(let n = 1; n <= 1000; n++) add(times(n));
    for(let c = 0; c < 10; c++) add(dec(0, String(c), ''));
    ['ועוד', 'פחות', 'כפול', 'חלקי', 'שווה', 'כמה', 'נקודה', 'גדול', 'קטן', 'בערך', 'פי', 'פאי'].forEach(w => add([U('w:' + w, w)]));
    const out = [];
    [...V].sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0).forEach(([id, t]) => {
      ['M', 'F'].concat(/^p\.ב:([2-9]|10)$/.test(id) ? ['Q'] : []).forEach(k => out.push({ key:`n|${id}|${k}`, id, take:k, text:t })); });
    return out;
  };
  /* the words the device voice gets for a Hebrew line (core.js speak): a sentence with no digit keeps its recorded key, signs and abbreviations
     included ("רמז: היקף שווה π כפול קוטר.", "כמה ס״מ זה?"), so the device reads π as פאי and a unit's abbreviation in full, by abw's rule
     (and after a number written in digits, the plural but for 1) */
  const dev = t => { t = String(t); if(!/[π״׳]/.test(t)) return t;
    const w = t.replace(/π/g, 'פאי').split(/(\s+)/), core = x => x.replace(/^[("'«]+|[)"'».,!?:;…]+$/g, '');
    for(let i = 0; i < w.length; i += 2){ const c = core(w[i]), ab = ABBR.exec(c); if(!ab) continue;
      const pv = i >= 2 ? core(w[i - 2]) : '', d = /(?:^|-)([\d.,]+)$/.exec(pv);
      w[i] = w[i].replace(c, abw(ab, d ? d[1] !== '1' : KAMA.test(pv))); }
    return w.join(''); };
  return { compile, vocab, dev, BAD, N, UT };
})();
const heDev = HEN.dev;
const isSay = t => !!t && typeof t === 'object' && typeof t.text === 'string' && 'sents' in t;
const heMath = (html, opt) => {
  const legacy = heMathText(html), say = (text, sents, ok) => ({ text, sents, ok, toString(){ return this.text; } });
  if(!/\d/.test(legacy)) return say(legacy, heParts(legacy).map(t => ({ t, u:null })), true);
  try{ const r = HEN.compile(html, opt); return say(r.text, r.sents, true); }
  catch(e){ return say(legacy, null, false); }      // cannot be said: the device voice gets today's words
};
let HE_VOCAB = null;
const heNumVocab = () => HE_VOCAB || (HE_VOCAB = HEN.vocab());
/* the words of a clip id of a Say's u: a fragment's are in its key, a number unit's are what the speller gave it (heNumVocab lists them all) */
const heUnitText = k => { k = String(k); if(k.slice(0, 2) === 'x|') return k.slice(2);
  const id = k.replace(/^n\|/, '').replace(/\|[MFQ]$/, ''); if(!HEN.UT.has(id)) heNumVocab(); return HEN.UT.get(id) || ''; };
/* ---------- a stitched sentence (docs/math-voice/plan.md §4.3) ----------
   The one rule for the seam tuning, this runtime and the voice pipeline's renders. It is pure (no page, no Web Audio):
   tools/voice/he/hejoin.js runs this very block in Node, so an offline render is exactly what plays. tools/voice/he/math-proto/hejoin.py
   is its numpy port. J is he.js "join" (HE_JOIN0 when it has none), in ms and dBFS:
     num, word, comma  the gap added at a join of that kind; same  added on top when the two sides share a letter (heJoinKinds)
     guard [pre, post]  kept around the speech of a clip; guards {n:[pre, post], x:[pre, post]} (optional) in its place for a number unit (n)
                        or a fragment (x)
     fade  the raised-cosine fade at a span's edge; db  the speech threshold
   round(x) below is Math.round (a half goes up: at 44.1 kHz a 25 ms guard is 1103 samples, not Python's 1102).
   heSpan(x, rate, J, kind) -> [a, b): windows of w = round(rate / 100) samples from sample 0 (whole windows only), a window's level
     20 log10(sqrt(mean(x²) + 1e-12)) dBFS; from the start of the first window at or over J.db minus pre to the end of the last one plus
     post, clamped to the clip. No such window (or no whole window): the whole clip.
   heJoin(clips, joins, rate, J, kinds, spans) -> Float32Array, one sentence. clips: mono PCM at one rate (each part decoded on its own);
     joins[i] ('num' | 'word' | 'comma', each with an optional '+same'): the join of clip i and i + 1; kinds: 'n' | 'x' per clip (for
     guards); spans (optional): each clip's heSpan, found before. A join's gap is G = round((J[kind] + (same ? J.same : 0)) * rate / 1000)
     samples. G >= 0: G samples of silence between the two spans, and a fade of F = min(round(J.fade * rate / 1000), floor(n / 2)) samples
     at that edge of each (in: 0.5 - 0.5 cos(pi (k + 0.5) / F), k = 0..F-1; out: the same reversed); the first span's start and the last
     span's end are faded too. G < 0: the spans overlap by O = min(-G, floor(nL / 2), floor(nR / 2)) samples, the left one times
     cos(pi/2 (k + 0.5) / O) and the right one times sin(pi/2 (k + 0.5) / O), k = 0..O-1 (an equal-power crossfade, no other fade there).
     The spans are laid one after another and summed.
   heJoinKinds(u, textOf) -> { keys, joins, kinds }: a Say sentence's u as heJoin's input. A ',' marker → 'comma'; two number units →
     'num', but a fragment (x|) or a sign word (n|w:…) on either side → 'word'; '+same' when the last letter of the left unit's words is the
     first letter of the right unit's words (Hebrew letters only, the final forms ך ם ן ף ץ counted as כ מ נ פ צ). textOf(key): a unit's words */
const HE_JOIN0 = { num:0, word:30, comma:140, same:30, guard:[15, 25], fade:4, db:-45 };
const heSpan = (x, rate, J, kind) => {
  const n = x.length, w = Math.round(rate / 100), m = w > 0 ? Math.floor(n / w) : 0; let f = -1, l = -1;
  for(let i = 0; i < m; i++){ let e = 0; for(let j = i * w, z = j + w; j < z; j++) e += x[j] * x[j];
    if(20 * Math.log10(Math.sqrt(e / w + 1e-12)) >= J.db){ if(f < 0) f = i; l = i; } }
  if(f < 0) return [0, n];
  const g = J.guards && J.guards[kind] || J.guard;
  return [Math.max(0, f * w - Math.round(g[0] * rate / 1000)), Math.min(n, (l + 1) * w + Math.round(g[1] * rate / 1000))];
};
const heJoin = (clips, joins, rate, J, kinds, spans) => {
  const sp = clips.map((c, i) => { const s = spans && spans[i] || heSpan(c, rate, J, kinds && kinds[i]); return c.subarray(s[0], s[1]); });
  if(!sp.length) return new Float32Array(0);
  const G = sp.slice(1).map((_, i) => { const [k, same] = String(joins[i]).split('+'), ms = /^(num|word|comma)$/.test(k) ? J[k] : J.word;
    return Math.round((ms + (same === 'same' ? J.same : 0)) * rate / 1000); });
  const O = G.map((g, i) => g < 0 ? Math.min(-g, Math.floor(sp[i].length / 2), Math.floor(sp[i + 1].length / 2)) : 0);
  const F0 = Math.round(J.fade * rate / 1000), last = sp.length - 1, pos = []; let p = 0;
  sp.forEach((s, i) => { pos.push(p); if(i < last) p += s.length + (G[i] >= 0 ? G[i] : -O[i]); });
  const acc = new Float64Array(pos[last] + sp[last].length);
  sp.forEach((s, i) => { const n = s.length, F = Math.min(F0, Math.floor(n / 2)), at = pos[i];
    const oL = i > 0 && G[i - 1] < 0 ? O[i - 1] : 0, oR = i < last && G[i] < 0 ? O[i] : 0;
    for(let k = 0; k < n; k++){ let v = s[k];
      if(oL > 0){ if(k < oL) v *= Math.sin(Math.PI / 2 * (k + 0.5) / oL); } else if(k < F) v *= 0.5 - 0.5 * Math.cos(Math.PI * (k + 0.5) / F);
      if(oR > 0){ if(k >= n - oR) v *= Math.cos(Math.PI / 2 * (k - (n - oR) + 0.5) / oR); } else if(k >= n - F) v *= 0.5 - 0.5 * Math.cos(Math.PI * (n - 1 - k + 0.5) / F);
      acc[at + k] += v; } });
  return Float32Array.from(acc);
};
const heJoinKinds = (u, textOf) => {
  const keys = [], joins = [], word = k => /^(x\||n\|w:)/.test(k);
  const letters = t => String(t).replace(/[^\u05d0-\u05ea]/g, '').replace(/[ךםןףץ]/g, c => 'כמנפצ'['ךםןףץ'.indexOf(c)]);
  let comma = false;
  (u || []).forEach(x => { if(x === ','){ comma = true; return; }
    if(keys.length){ const a = keys[keys.length - 1], l = letters(textOf(a)), r = letters(textOf(x));
      joins.push((comma ? 'comma' : word(a) || word(x) ? 'word' : 'num') + (l && r && l[l.length - 1] === r[0] ? '+same' : '')); }
    keys.push(x); comma = false; });
  return { keys, joins, kinds:keys.map(k => k[0]) };
};
/* end of heJoin */
/* end of the maths speech compiler */
/* Speak the exercise target. Robi first reads the Hebrew instruction when the parent turned on Hebrew instructions (only the first time each
   exercise type appears in a lesson), and always the first time ever that a child meets an exercise type (first-time coaching, tour.js).
   CUE: a cue that a newer exercise or card has replaced says nothing more. The coaching hand and glow are put on once per coaching line. */
let CUE = 0;
const coach = (k, v) => typeof coachFor==='function' ? coachFor(k, v) : null;
async function cue(enText){
  const my = ++CUE, c = L && L.coach && !L.coach.on ? L.coach : null;
  if(c && typeof coachMark==='function'){ c.on = true; coachMark(c); }
  if(L) L.ask = enText ? ()=>say(enText) : null;
  await wait(380); if(my !== CUE || !L || leaving()) return;
  if(L.heCue){ L.heCue=false; const b=document.querySelector('.prompt .bubble'); if(b) await sayHe(b.dataset.he||b.textContent, true); if(my !== CUE || !L) return; }
  if(enText) await say(enText);
  if(c && my === CUE && L && L.coach === c && typeof coachShow==='function') coachShow(c);      // a short phone: the button the line named comes into view
}
/* math: the first-time line, then the question when Hebrew instructions are on (a question in words every time; "כמה זה?" once a lesson) */
function mathCue(p, c, then){      // then: what follows the question once it was heard to its end (the answers read aloud, math.js)
  const my = ++CUE; if(c && typeof coachMark==='function') coachMark(c);
  const readQ = !!S.settings.heAudio && (!p.expr || p.q !== L.saidQ); if(readQ) L.saidQ = p.q;
  L.ask = readQ ? ()=>sayHe(heMath(p.q)) : null;      // the exit dialog's "stay" asks again (confirmExit)
  setTimeout(async ()=>{ if(my !== CUE || !L || leaving()) return; if(c) await sayHe(c.sp || c.t); if(my !== CUE || !L) return;
    if(c && typeof coachShow==='function') coachShow(c); if(readQ) await sayHe(heMath(p.q)); if(then && my === CUE && L) then(); }, 300);
}

let AC=null;
document.addEventListener('pointerdown', ()=>{ try{ ac(); }catch(e){} }, {passive:true});   // wake sound on the first touch
document.addEventListener('touchend', ()=>{ try{ ac(); }catch(e){} }, {passive:true});      // older iOS: only a touchend (or a click) may start the sound
/* iPhone and iPad (Safari) say nothing until the page has spoken once during a tap. The recorded lines play as sound, so the first tap
   speaks an empty, silent line: the lines the device voice says later (maths with numbers) are heard */
if(!NATIVE && 'speechSynthesis' in window && (/iP(hone|ad|od)/.test(navigator.platform) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))){
  const unlock = ()=>{ removeEventListener('touchend', unlock, true); removeEventListener('click', unlock, true);
    try{ const u = new SpeechSynthesisUtterance(''); u.volume = 0; speechSynthesis.speak(u); }catch(e){} };
  addEventListener('touchend', unlock, true); addEventListener('click', unlock, true);
}
function ac(){
  if(document.hidden) return null;      // in the background: no sound, and nothing wakes the audio (goQuiet)
  if(!AC){ try{ AC = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; }
    try{ if(navigator.audioSession) navigator.audioSession.type = 'playback'; }catch(e){} }   // iPad: sound plays like a video app, also with the silent switch on
  if(AC.state!=='running'){ try{ const r = AC.resume(); if(r && r.catch) r.catch(()=>{}); }catch(e){} }   // iPad: also 'interrupted' (a call, Siri, another app)
  return AC; }
function tone(f, t0, dur, type, vol){
  const a=ac(); if(!a) return; const t=a.currentTime+t0;
  const o=a.createOscillator(), g=a.createGain(); o.type=type||'sine'; o.frequency.setValueAtTime(f,t);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol||0.16,t+0.02); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t+dur+0.05);
}
const SFX = {
  good(){ tone(660,0,.14,'triangle'); tone(880,.1,.22,'triangle'); tone(1175,.2,.3,'triangle',.12); },
  soft(){ tone(392,0,.16,'sine',.1); tone(330,.13,.22,'sine',.08); },
  pop(){ tone(900,0,.06,'square',.06); tone(1400,.03,.08,'sine',.08); },
  flip(){ tone(560,0,.07,'triangle',.07); },
  tap(){ tone(720,0,.05,'sine',.06); },
  win(){ [523,659,784,1047,1319].forEach((f,i)=>tone(f,i*.11,.32,'triangle',.14)); },
  kick(){ tone(130,0,.12,'sine',.35); tone(80,.02,.15,'sine',.25); },
  whistle(){ tone(2900,0,.12,'sine',.08); tone(2900,.16,.22,'sine',.08); },
  rare(n){ [784,988,1175,1568].slice(0,n+1).forEach((f,i)=>tone(f,i*.09,.35,'triangle',.12)); },
  cheer(){
    const a=ac(); if(!a) return; const len=a.sampleRate*1.6, buf=a.createBuffer(1,len,a.sampleRate), d=buf.getChannelData(0);
    for(let i=0;i<len;i++) d[i]=(Math.random()*2-1);
    const src=a.createBufferSource(); src.buffer=buf; const bp=a.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1100; bp.Q.value=.6;
    const g=a.createGain(), t=a.currentTime; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(.22,t+.25); g.gain.exponentialRampToValueAtTime(0.0001,t+1.6);
    src.connect(bp); bp.connect(g); g.connect(a.destination); src.start(t); src.stop(t+1.65);
    [523,659,784].forEach((f,i)=>tone(f,.05+i*.08,.4,'triangle',.08));
  }
};

/* =========================================================
   ROBI + EFFECTS
   ========================================================= */
/* Robi's wardrobe is drawn to fit his head (88×66 head at x16–104, y24–90; ear bolts at the sides; face screen x26–94).
   Accessory colours change with Robi's colour so they never disappear into him. */
const WARM = ['red','orange','pink','gold','yellow'];
function robiHat(k, ck){
  const pop = WARM.includes(ck) ? '#2f6fe0' : '#ff5a4f', popDeep = WARM.includes(ck) ? '#1f4fb0' : '#d63c33';
  const soft = ck==='pink' ? '#38d88f' : '#ff8fcf', softDeep = ck==='pink' ? '#1f9e66' : '#e0609f', ink = '#22245e';
  switch(k){
    case 'flower': return `<g transform="translate(29 26) scale(1.3)">${[0,72,144,216,288].map(a=>`<circle cx="${(6.5*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(6.5*Math.sin(a*Math.PI/180)).toFixed(1)}" r="5.6" fill="#ff8fcf" stroke="#e0609f" stroke-width="1"/>`).join('')}<circle r="4.2" fill="#ffd23f"/><path d="M5 9 q8 2 10 -4 q-7 -1 -10 4z" fill="#38d88f"/></g>`;
    case 'bow': return `<g transform="translate(88 24) scale(1.35)"><path d="M0 0 L-13 -8 Q-16 0 -13 8 Z" fill="${soft}" stroke="${softDeep}" stroke-width="1.4" stroke-linejoin="round"/><path d="M0 0 L13 -8 Q16 0 13 8 Z" fill="${soft}" stroke="${softDeep}" stroke-width="1.4" stroke-linejoin="round"/><path d="M-2 2 l-5 9 M2 2 l5 9" stroke="${softDeep}" stroke-width="3" stroke-linecap="round"/><circle r="4.2" fill="${softDeep}"/></g>`;
    case 'cap': return `<path d="M18 36 Q18 10 60 9 Q102 10 102 36 Z" fill="${pop}"/><path d="M60 9 V36 M38 13 Q34 24 33 36 M82 13 Q86 24 87 36" stroke="${popDeep}" stroke-width="1.6" fill="none" opacity=".55"/><ellipse cx="60" cy="37" rx="47" ry="7" fill="${popDeep}"/><ellipse cx="60" cy="35.5" rx="44" ry="4.5" fill="${pop}"/>`;
    case 'tophat': return `<ellipse cx="60" cy="27" rx="40" ry="6.5" fill="#1b1c3f"/><rect x="38" y="-2" width="44" height="29" rx="4" fill="#26285a"/><rect x="38" y="15" width="44" height="7" fill="${pop}"/><ellipse cx="60" cy="-2" rx="22" ry="3.5" fill="#33367a"/><rect x="43" y="2" width="5" height="12" rx="2.5" fill="#fff" opacity=".18"/>`;
    case 'helmet': return `<path d="M13 42 Q13 4 60 4 Q107 4 107 42 Z" fill="#e63946"/><path d="M11 42 H109" stroke="#b22a35" stroke-width="7" stroke-linecap="round"/><rect x="54" y="12" width="12" height="22" rx="2" fill="#fff"/><rect x="49" y="17" width="22" height="12" rx="2" fill="#fff"/><path d="M28 18 Q36 10 48 9" stroke="#fff" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/>`;
    case 'headphones': return `<path d="M12 50 C12 4 108 4 108 50" fill="none" stroke="${ink}" stroke-width="10" stroke-linecap="round"/><path d="M12 50 C12 4 108 4 108 50" fill="none" stroke="#cfd3ff" stroke-width="6" stroke-linecap="round"/><path d="M16 44 C18 12 102 12 104 44" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>${[[1,'l'],[97,'r']].map(([x])=>`<rect x="${x}" y="38" width="22" height="34" rx="10" fill="${ink}"/><rect x="${x+3}" y="41" width="16" height="28" rx="8" fill="${soft}"/><rect x="${x+7}" y="47" width="8" height="16" rx="4" fill="#fff" opacity=".35"/>`).join('')}`;
    case 'grad': return `<path d="M34 23 H86 V31 Q60 38 34 31 Z" fill="#1b1c3f"/><path d="M60 4 L104 16 L60 28 L16 16 Z" fill="#26285a" stroke="#1b1c3f" stroke-width="1.5" stroke-linejoin="round"/><circle cx="60" cy="16" r="2.6" fill="#ffc93c"/><path d="M60 16 L96 21 V38" stroke="#ffc93c" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M92.5 37 h7 l-1.5 9 h-4 z" fill="#ffc93c"/>`;
    case 'rocket': return `<g transform="translate(60 26) scale(1.4) translate(-60 -26)"><path d="M60 -6 Q72 4 71 22 H49 Q48 4 60 -6 Z" fill="#f4f6ff" stroke="#c9cfe6" stroke-width="1.4"/><path d="M60 -6 Q67 -1 69 6 H51 Q53 -1 60 -6 Z" fill="${pop}"/><circle cx="60" cy="12" r="4.4" fill="#53d3f5" stroke="#2f6fe0" stroke-width="1.6"/><path d="M49 14 L41 25 H50 Z M71 14 L79 25 H70 Z" fill="${pop}"/><path d="M54 22 Q60 30 66 22 Z" fill="#ffc93c"/></g>`;
    case 'crown': return `<path d="M30 30 L28 8 L44 19 L60 4 L76 19 L92 8 L90 30 Z" fill="#ffc93c" stroke="#d99a0b" stroke-width="1.8" stroke-linejoin="round"/><rect x="29" y="25" width="62" height="7" rx="3" fill="#d99a0b"/><circle cx="44" cy="28.5" r="2.6" fill="#ff5a4f"/><circle cx="60" cy="28.5" r="3" fill="#2f6fe0"/><circle cx="76" cy="28.5" r="2.6" fill="#38d88f"/><circle cx="28" cy="8" r="2.4" fill="#fff8ec"/><circle cx="60" cy="4" r="2.6" fill="#fff8ec"/><circle cx="92" cy="8" r="2.4" fill="#fff8ec"/>`;
  }
  return '';
}
function robiFace(k){
  switch(k){
    case 'shades': return `<path d="M24 50 H30 M90 50 H96" stroke="#11132e" stroke-width="3" stroke-linecap="round"/><rect x="29" y="43" width="29" height="20" rx="9" fill="#11132e"/><rect x="62" y="43" width="29" height="20" rx="9" fill="#11132e"/><path d="M58 50 Q60 47 62 50" stroke="#11132e" stroke-width="3" fill="none"/><path d="M34 48 l6 -3 M67 48 l6 -3" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>`;
    case 'goggles': return `<rect x="16" y="49" width="88" height="10" rx="5" fill="#ff8fcf"/><circle cx="45" cy="54" r="13" fill="#7ff5ff" fill-opacity=".35" stroke="#cfd3ff" stroke-width="4"/><circle cx="75" cy="54" r="13" fill="#7ff5ff" fill-opacity=".35" stroke="#cfd3ff" stroke-width="4"/><path d="M38 46 l5 -3 M68 46 l5 -3" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`;
  }
  return '';
}
function robiSVG(cls, color, hat, face){
  const p = S || {color:'blue',hat:'none',face:'none'};
  const ck = color || p.color, hk = hat || p.hat || 'none', fk = face || p.face || 'none', c = COLORS[ck][0];
  const covered = ['tophat','helmet','grad','rocket','crown'].includes(hk);           // these sit where the antenna is
  const stick = '<line x1="60" y1="10" x2="60" y2="26" stroke="#cfd3ff" stroke-width="4" stroke-linecap="round"/>';
  const ball = '<circle class="antenna" cx="60" cy="9" r="7" fill="#ffc93c"/>';
  const before = covered ? '' : hk==='headphones' ? '' : hk==='cap' ? stick : stick + ball;
  const after = hk==='cap' ? ball : hk==='headphones' ? stick + ball : '';
  return `<svg class="robi ${cls||''}" viewBox="0 0 120 150" aria-hidden="true">
    ${before}
    <rect class="arm-l" x="12" y="96" width="16" height="32" rx="8" fill="${c}"/>
    <rect class="arm-r" x="92" y="96" width="16" height="32" rx="8" fill="${c}"/>
    <rect x="32" y="90" width="56" height="44" rx="16" fill="${c}"/>
    <rect x="40" y="98" width="40" height="22" rx="8" fill="#22245e" opacity=".9"/>
    <circle cx="52" cy="109" r="4" fill="#38d88f"/><circle cx="68" cy="109" r="4" fill="#ff6f61"/>
    <rect x="40" y="134" width="14" height="12" rx="5" fill="#8b90c9"/><rect x="66" y="134" width="14" height="12" rx="5" fill="#8b90c9"/>
    <rect x="16" y="24" width="88" height="66" rx="24" fill="${c}"/>
    <rect x="9" y="46" width="9" height="20" rx="4" fill="#8b90c9"/><rect x="102" y="46" width="9" height="20" rx="4" fill="#8b90c9"/>
    <rect x="26" y="35" width="68" height="44" rx="17" fill="#22245e"/>
    <g class="eyes"><circle cx="45" cy="54" r="8" fill="#7ff5ff"/><circle cx="75" cy="54" r="8" fill="#7ff5ff"/>
      <circle cx="47" cy="51" r="3" fill="#ffffff"/><circle cx="77" cy="51" r="3" fill="#ffffff"/></g>
    <path d="M47 67 Q60 76 73 67" stroke="#7ff5ff" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="33" cy="66" r="4" fill="#ff8fcf" opacity=".7"/><circle cx="87" cy="66" r="4" fill="#ff8fcf" opacity=".7"/>
    ${robiFace(fk)}${robiHat(hk, ck)}${after}
  </svg>`;
}
function confetti(n){
  if(reduced) return;
  const cols = ['var(--sun)','var(--mint)','var(--coral)','var(--cyan)','var(--pink)','var(--lilac)'];
  for(let i=0;i<(n||40);i++){
    const c=h('i','confetti'); c.style.left=Math.random()*100+'%'; c.style.background=pick(cols);
    c.style.setProperty('--t',(1.6+Math.random()*1.4)+'s'); c.style.setProperty('--dx',(Math.random()*160-80)+'px'); c.style.setProperty('--r',(Math.random()*720)+'deg');
    c.style.animationDelay=(Math.random()*.4)+'s'; fx.appendChild(c); setTimeout(()=>c.remove(),3400);
  }
}
function flyTo(target, emoji){
  if(reduced || !target) return;
  const r=target.getBoundingClientRect(); const f=h('div','flyer',emoji); fx.appendChild(f);
  // in a scene it lands on the upper corner of the answer: never on its picture, its word or its digits
  const at = typeof sceneOn==='function' && sceneOn(), sx=innerWidth/2-22, sy=innerHeight-60, ex=at ? Math.min(innerWidth-46, r.right-28) : r.left+r.width/2-22, ey=at ? Math.max(4, r.top-30) : r.top+r.height/2-26;
  const anim = f.animate([{transform:`translate(${sx}px,${sy}px) scale(.6) rotate(0)`},{transform:`translate(${(sx+ex)/2}px,${Math.min(sy,ey)-120}px) scale(1.2) rotate(200deg)`,offset:.6},{transform:`translate(${ex}px,${ey}px) scale(1) rotate(360deg)`}],{duration:650,easing:'ease-in-out'});
  anim.onfinish=()=>f.remove();
}
function clearFx(){ fx.innerHTML=''; }
/* best 1–3 star rating of a map node (empty when never rated) */
function nodeStars(id, inline){ const r = (S.rate||{})[id]; if(!r) return ''; const st = [1,2,3].map(i=>`<i class="${i<=r?'on':''}">★</i>`).join(''); return inline ? `<span class="nst">${st}</span>` : `<div class="nstars">${st}</div>`; }
/* note: the line about a sound that did not come (playVoice): it leaves when any other message comes */
function toastLite(text, note){
  noteOff(); const t = h('div','toast try show pad'+(note?' nosound':'')), sp = document.createElement('span'); sp.textContent = text; t.appendChild(sp); app.appendChild(t);   // plain text, never HTML
  setTimeout(()=>{ t.classList.remove('show'); setTimeout(()=>t.remove(),400); }, 2200);
}
const noteOff = () => document.querySelectorAll('.toast.nosound').forEach(t=>t.remove());
function topbar(title, back, extra){
  const el = h('div','ptitle pad', `<button class="iconbtn" id="back" aria-label="חזרה">${ICON.back}</button><h2>${title}</h2>${extra||''}<div class="pill">${ICON.star}<span>${+S.stars||0}</span></div>`);
  el.querySelector('#back').onclick = ()=>{ SFX.tap(); back(); };
  return el;
}

/* =========================================================
   LESSON RUNNER (shared by all subjects)
   node: {id, kind, ...}   items: [{t:'type', ...}]
   hooks: { finish(L), back(), after(it, ok)? }: after is told every answer (Robi's tower adds its next floor from it)
   node.total: the progress bar's length when the items grow as the lesson goes; node.place: Robi's tower (no gold, powers or correction round)
   it.pl: a one-try question (L.once): the pick is final, with no right or wrong shown
   ========================================================= */
let L = null;
const EX = {};
/* Robi's tower: a screen takes no tap for its first TAP_OPEN ms (L.openAt: when it was drawn), and a pick, "don't know" and a card's
   button move on only after a short pause. A child's double tap would otherwise answer the next screen too, where a one-try pick is final
   and silent. Called only by the tower's taps (the one-try branch of choices, 🤷, its cards): every other lesson is as it was */
const TAP_OPEN = 400;
const tapTooSoon = () => !!L && Date.now() - (L.openAt||0) < TAP_OPEN;
function runLesson(node, items, hooks){
  clearFx(); GATE.in = 0;      // a child plays from here: the parents' zone asks again
  if(!items.length){ hooks.back(); return; }
  L = { node, items, i:0, stars:0, scored:0, firstOk:0, res:{}, missed:[], round:0, start:Date.now(), hooks, seen:new Set(), double:!node.place && (S.doubleLeft||0)>0, pw:{}, gold: node.place ? false : GOLD_NEXT };
  GOLD_NEXT = false;
  const first = L, was = [node.early, node.due], on = resumeLesson(L);
  app.innerHTML = `<div class="ltop pad"><button class="iconbtn" id="x" aria-label="יציאה">${ICON.close}</button>
      <div class="bar"><div class="fill" id="fill"></div><span class="rk" id="rk">🚀</span></div></div>
    <div class="pwbar pad" id="pwbar"></div>
    <div class="stage pad" id="stage"></div>
    <div class="toast pad" id="toast"></div>`;
  document.getElementById('x').onclick = confirmExit;
  if(typeof lessonScene==='function') lessonScene(node);      // the world's landscape behind the lesson (scenes.js)
  if(!on){ nextItem(); return; }
  try{ nextItem(); toastLite('ממשיכים מאיפה שעצרנו!'); }
  catch(e){ console.warn(e); if(L===first){ dropPause(node.id); [node.early, node.due] = was; GOLD_NEXT = L.gold; runLesson(node, items, hooks); } }      // a question that cannot be drawn: the lesson from its start
}
/* ---------- a lesson left in the middle ----------
   Its stars are the child's at once, and the next start of the same stage goes on from the same question, up to PAUSE_DAYS later (after that
   the new words are not fresh any more, so it starts again). S.pause holds the last few, newest first: the place, the counts, and the questions
   as plain data, a word by its English and a level-3 sentence by its id, so a transfer code can bring nothing that is not the game's own.
   paid: the stars already given (the end of the lesson gives the rest, rewardLesson); app: the word results already in S.words; due: how much was
   waiting when a review began (what it pays for). A review goes on for one day only: later, a new one is built from what waits then */
const PAUSE_DAYS = 7, isRev = id => /^(review|mix)/.test(id), pauseLives = p => Date.now() - p.at < (isRev(p.id) ? 1 : PAUSE_DAYS)*864e5;
const pausedAt = (id, gold) => S && Array.isArray(S.pause) ? S.pause.find(p=>p.id===id && p.gold===!!gold && p.items && pauseLives(p)) : null;
const dropPause = id => { if(Array.isArray(S.pause)){ S.pause = S.pause.filter(p=>p.id!==id); if(!S.pause.length) delete S.pause; } };
/* one value of a question <-> plain data. The same object twice in a question (the right answer among its options) stays one object: {r} */
function packVal(v, seen){
  if(v===null || typeof v==='boolean' || typeof v==='number' && Number.isFinite(v) || typeof v==='string' && PLAIN.test(v)) return v;
  if(Array.isArray(v)) return v.map(x=>packVal(x, seen));
  if(isObj(v)){
    if(v.en && WORDMAP.get(v.en)===v) return { w:v.en };
    if(typeof v.id==='string' && S3MAP.get(v.id)===v) return { s:v.id };
    if(typeof v.id==='string' && v.id.includes('~')) return { p:v.id };      // another picture of a sentence's scene (picOpts)
    const at = seen.indexOf(v); if(at >= 0) return { r:at };
    seen.push(v); const o = {}; Object.keys(v).forEach(k=>{ if(v[k]!==undefined) o[k] = packVal(v[k], seen); }); return { o };
  }
  throw new Error('not plain');
}
function unpackVal(v, seen){
  if(v===null || typeof v!=='object') return v;
  if(Array.isArray(v)) return v.map(x=>unpackVal(x, seen));
  const need = x => { if(!x) throw new Error('gone'); return x; };
  if('w' in v) return need(WORDMAP.get(v.w));
  if('s' in v) return need(S3MAP.get(v.s));
  if('p' in v) return need(sceneOpt(String(v.p)));
  if('r' in v) return need(seen[v.r]);
  const o = {}; seen.push(o); Object.keys(need(isObj(v.o) && v.o)).forEach(k=>{ o[k] = unpackVal(v.o[k], seen); }); return o;
}
/* a story's question (level 3; read, or heard before the story) is kept by its key alone: its pictures may be drawn scenes, and the story has them */
const packItem = it => { if(it.ctx!=null || String(it.key).startsWith('st.')) return { t:it.t, q:String(it.key), retry:it.retry||0 };
  const seen = [], o = {}; Object.keys(it).forEach(k=>{ if(it[k]!==undefined) o[k] = packVal(it[k], seen); }); return o; };
function unpackItem(q){
  if('q' in q){ const g = +String(q.q).split('.')[1], it = STORIES[g] && buildStory({ group:g }).find(x=>x.key===q.q); if(!it) throw new Error('gone');
    return q.retry ? Object.assign(it, { retry:cleanNum(q.retry, 2) }) : it; }
  const seen = [], it = {}; Object.keys(q).forEach(k=>{ it[k] = unpackVal(q[k], seen); });
  if(!hasKey(EX, it.t) || it.skill!==undefined && !hasKey(SK, it.skill)) throw new Error('gone');
  return it;
}
/* keeps the open lesson's place (true when there is one to keep: at least one question was answered). Robi's tower always starts again */
function pauseLesson(){
  const l = L; if(!l || !S || l.end || !l.scored || l.node.place || !KEY_OK.test(String(l.node.id))) return false;
  let items = null;
  try{ items = l.items.map(packItem); if(JSON.stringify(items).length > PAUSE_LEN || !plainData(items, 0)) items = null; }catch(e){}      // (a question that is not plain data: the stars are kept, not the place)
  const p = { id:l.node.id, gold:!!l.gold, at:Date.now(), i:l.i, stars:l.stars, paid:l.paid||0, scored:l.scored, ok:l.firstOk, round:l.round, row:l.missRow||0, prog:l.prog||0, due:l.node.due||0,
    res:Object.assign({}, l.res), app:Object.assign({}, l.app), ms:JSON.parse(JSON.stringify(l.mstat||{})), miss:l.missed.map(it=>l.items.indexOf(it)).filter(k=>k>=0), early:l.node.early||[], items };
  dropPause(p.id); S.pause = [p].concat(S.pause||[]).slice(0, PAUSE_MAX);
  return true;
}
/* the lesson just started goes on from its kept place (false: there is none, or it does not fit this version any more) */
function resumeLesson(l){
  const p = l.node.place ? null : pausedAt(l.node.id, l.gold); if(!p) return false;
  try{
    const items = p.items.map(unpackItem); if(p.i >= items.length) return false;
    Object.assign(l, { items, i:p.i, stars:p.stars, paid:p.paid, scored:p.scored, firstOk:p.ok, round:p.round, missRow:p.row, lastOk:p.row ? false : undefined, prog:p.prog, res:Object.assign({}, p.res), app:Object.assign({}, p.app),
      missed:p.miss.map(k=>items[k]).filter(Boolean) });
    const ms = {}; Object.keys(p.ms).forEach(k=>{ if(hasKey(SK, k)) ms[k] = Object.assign({}, p.ms[k]); }); if(Object.keys(ms).length) l.mstat = ms;
    if(isRev(l.node.id)){ l.node.early = p.early.slice(); l.node.due = p.due; }
    return true;
  }catch(e){ return false; }
}
/* leaving: the stars so far and the results of the words asked so far are saved now. Gives how many stars were added */
function leaveLesson(){
  const l = L, n = l.node.place ? 0 : Math.max(0, l.stars - (l.paid||0));
  S.stars += n; S.total += n; l.paid = (l.paid||0) + n;
  if(!l.node.place && l.scored){
    const asked = new Set(); l.items.slice(0, l.i).forEach(it=>{ if(it.noStar) return; if(it.key) asked.add(it.key); (it.words || [it.w]).forEach(w=>{ if(w && w.en) asked.add(w.en); }); });      // (it.key: a level-3 sentence's result)
    const now = newResults(l), r = {}; Object.keys(now).forEach(k=>{ if(asked.has(k)) r[k] = now[k]; });
    applyLessonResults(r, l.node.early); l.app = Object.assign(l.app||{}, r);
  }
  pauseLesson(); save(); return n;
}
/* a lesson's word results that S.words does not have yet (all of them, in a lesson that was never left) */
function newResults(l){ const r = {}; Object.keys(l.res).forEach(k=>{ if(!l.app || l.app[k]!==l.res[k]) r[k] = l.res[k]; }); return r; }
/* stars of a lesson that was closed with the page (nobody pressed "לצאת"): given when the child comes back, and before two copies are joined (joinKid) */
function owedStars(P){
  P = P || S; let n = 0; (P.pause||[]).forEach(p=>{ n += Math.max(0, p.stars - p.paid); p.paid = p.stars; });
  P.stars += n; P.total += n; return n;
}
/* the questions still to come include the missed ones (they come back in the correction round), so the rocket only goes forward:
   a miss moves it a little less than a right answer, and the correction round does not take it back */
function setProgress(){
  const tot = L.node.total || (L.items.length + L.missed.length);
  const p = L.prog = Math.max(L.prog||0, Math.min(100, Math.round(100*L.i/tot)));      // exercises added on the way (an example, a round of help) do not take it back either
  document.getElementById('fill').style.width = p+'%';
  document.getElementById('rk').style.setProperty('--p', p+'%');
}
/* in a lesson only the stage scrolls. Whatever moved the page itself (a screen reader, a script, a keyboard that closed), the top bar comes back at once */
function pageTop(){ const d = document.scrollingElement; if(!document.getElementById('stage') || /^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName)) return; if(d && d.scrollTop) d.scrollTop = 0; if(app.scrollTop) app.scrollTop = 0; }
addEventListener('scroll', pageTop, { capture:true, passive:true });
function nextItem(){
  CUE++; if(L.coach){ L.coach = null; hush(); }      // moving on: a first-time line still being read stops
  setProgress(); pageTop(); const said = document.getElementById('toast'); if(said) said.classList.remove('show');      // what was said about the last answer goes with it
  if(L.i>=L.items.length){
    // correction round: every question that was missed comes back (up to twice) instead of starting over
    if(L.missed.length){
      L.round++; L.items.push(...L.missed.splice(0).map(it=>Object.assign({}, it, {retry:(it.retry||0)+1})));
      toast('try', `<span class="big">🔁</span><span>סבב תיקונים: השאלות שהיו קשות חוזרות. ${G('אתה','את')} ${G('יכול','יכולה')}!</span>`, 2400);
    } else { L.hooks.finish(L); return; }
  }
  const it = L.items[L.i]; const st = document.getElementById('stage'); st.innerHTML=''; st.scrollTop=0;
  const ty = it.t.replace(/4$/, '');      // listen4 is listen with four pictures: its instruction is read once a lesson with listen's (and not after listen's first-time line)
  L.heCue = S.settings.heAudio && !L.seen.has(ty); L.seen.add(ty);
  L.pw = {}; L.struck = false; L.retryNow = !!it.retry; L.once = !!it.pl; L.idk = null; L.took = false; L.openAt = Date.now(); renderPowers();
  let finished = false; const cur = L;
  const done = ok => {
    if(finished || L!==cur) return; finished = true;      // (a late answer or timer of a lesson that was left never counts in the next one)
    const key = it.key || (it.w && it.w.en);
    if(key) L.res[key] = (L.res[key]!==false) && ok;
    if(it.words) it.words.forEach(w=>{ if(L.res[w.en]===undefined) L.res[w.en]=true; });
    if(!ok && !L.node.place && (key || it.requeue) && (it.retry||0) < 2) L.missed.push(it);
    if(!it.noStar && !it.retry){ L.scored++; if(ok){ L.firstOk++; L.stars++; } }   // a star only for a right answer on the first try
    if(L.hooks.after) L.hooks.after(it, ok);
    L.lastOk = ok; L.i++; nextItem();
  };
  // a one-try question (Robi's tower): "don't know" is an answer too, and moves on like a pick, marked and after the same pause (L.took: one
  // answer a question, a pick or this; tapTooSoon: not in the question's first moments). It sits in the powers' row, which the tower has no
  // powers for: in view on every screen, also over four big pictures on a short phone. The pause keeps its successor from coming up under the finger
  if(it.pl){ L.idk = async ()=>{ if(finished || L!==cur || L.took || tapTooSoon()) return; L.took = true; SFX.tap(); renderPowers();
    await wait(450); done(false); }; renderPowers(); }
  (EX[it.t] || EX.listen)(st, it, done);
  if(it.ctx!=null && typeof storyCtx==='function') storyCtx(st, it.ctx);      // a story's question (english-levels.js): the 📜 button opens the story again
}
const leaving = () => !!document.querySelector('.exitov');      // the question is open: nothing new is said behind it (cue, mathCue)
const heStars = n => n===1 ? 'כוכב אחד' : n + ' כוכבים';      // shown, not said
function confirmExit(){
  if(!L || leaving()) return;
  CUE++; hush();      // Robi stops talking while the child reads
  const tower = L.node.place, n = Math.max(0, L.stars - (L.paid||0)), kept = !tower && pauseLesson() && !!pausedAt(L.node.id, L.gold);      // Robi's tower: leaving it goes home, and it starts again on the next visit to English
  const o = h('div','overlay pad exitov', `${robiSVG('')}<h2>${tower ? 'לצאת מהמגדל?' : 'לצאת מהשיעור?'}</h2><p>${tower ? 'אפשר לחזור ולטפס מההתחלה מתי שרוצים.'
      : (n ? `${n===1 ? 'הכוכב שאספת נשמר' : `${heStars(n)} שאספת נשמרים`}. ` : '') + (kept ? 'בפעם הבאה ממשיכים מאותו המקום.' : 'השיעור מחכה במפה, מתי שרוצים.')}</p>
    <div class="row"><button class="btn btn-go" id="stay">${ICON.play} להמשיך לשחק</button><button class="btn btn-ghost" id="leave">${ICON.exit} לצאת</button></div>`);
  app.appendChild(o);
  o.querySelector('#stay').onclick = ()=>{ o.remove(); if(L && L.ask) L.ask(); };      // the question is asked again
  o.querySelector('#leave').onclick = ()=>{ hush(); const b = L.hooks.back, got = leaveLesson(); L=null; b(); if(got) toastLite(`${got===1 ? 'כוכב אחד נשמר' : heStars(got) + ' נשמרו'}. עוד נמשיך!`); };
}

/* ---------- power-ups during a lesson ---------- */
function setPowers(p){ if(!L) return; L.pw = p||{}; renderPowers(); }
function renderPowers(){
  const bar = document.getElementById('pwbar'); if(!bar) return;
  if(L && L.node.place){ bar.innerHTML = L.idk ? `<button class="idk${L.took?' picked':''}" type="button"${L.took?' disabled':''}>${G('🤷 לא יודע','🤷 לא יודעת')}</button>` : '';      // Robi's tower: no powers, its "don't know" (nextItem), marked once tapped
    if(L.idk) bar.firstChild.onclick = L.idk; return; }
  if(L.gold){ bar.innerHTML = `<span class="goldbar">👑 אתגר זהב: בלי עזרים, וכמעט בלי טעויות</span>`; return; }
  const P = S.power;
  bar.innerHTML = ['hint','half','double'].map(k=>{
    const on = k==='double' ? (P.double>0 && !L.double) : (P[k]>0 && !!L.pw[k]);
    const pic = typeof scIcon==='function' && scIcon(k) || POWERS[k].e, lbl = k==='double' && L.double ? `${pic}<span class="x2">×2</span> <b>${+S.doubleLeft||1}</b>` : `${pic}<b>${+P[k]||0}</b>`;
    return `<button class="pw ${k==='double'&&L.double?'active':''}" data-k="${k}" ${on?'':'disabled'} aria-label="${POWERS[k].name}">${lbl}</button>`;
  }).join('') + (L.retryNow ? '<span class="hearts">🔁</span>' : '');
  bar.querySelectorAll('button').forEach(b=>b.onclick=()=>usePower(b.dataset.k));
}
function usePower(k){
  if(L && L.gold) return;
  if(k==='double'){ if(S.power.double<1||L.double) return; S.power.double--; S.doubleLeft=DOUBLE_LESSONS; L.double=true; save(); SFX.rare(1); toast('good',`<span class="big">✨</span><span>${DOUBLE_LESSONS} שיעורים עם כוכבים כפולים — מתחיל עכשיו!</span>`,2000); renderPowers(); return; }
  const fn = L.pw[k]; if(!fn || S.power[k]<1) return;
  if(fn()!==false){ S.power[k]--; save(); SFX.pop(); if(k==='hint') L.pw.hint=null; if(k==='half') L.pw.half=null; renderPowers(); }
}
/* (hearts were retired) kept so exercises can keep calling it; a miss now just sends the question to the correction round */
function strike(){ return false; }

/* hint/half for any set of answer elements: hides wrong ones */
function powersFor(els, isRight){
  const left = () => els.filter(e=>!isRight(e) && !e.disabled && !e.classList.contains('gone'));
  const hide = n => { const w = shuffle(left()); if(!w.length) return false; w.slice(0,n).forEach(e=>{ e.classList.add('gone'); e.disabled=true; }); return true; };
  return { hint: ()=>hide(1), half: ()=>hide(Math.max(1, Math.floor(left().length/2))) };
}

/* ---------- feedback ---------- */
const PRAISE = [['Great job!','כל הכבוד!'],['Good listening!','הקשבת טוב!'],['You got it!','הצלחת!'],['Super!','סוּפֶּר!']];
const PRAISE_HE = ['כל הכבוד!','מצוין!','בדיוק!','יפה מאוד!','מעולה!','נכון!'];
function toast(kind, html, ms){
  const t=document.getElementById('toast'); if(!t) return; noteOff();
  t.className='toast pad show '+kind; t.innerHTML=html;
  clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('show'), ms||1400);
}
function robiHappy(){ const r = document.querySelector('.prompt .robi'); if(r){ r.classList.remove('happy'); void r.offsetWidth; r.classList.add('happy'); } if(typeof sceneMood==='function') sceneMood('good'); }
/* English success: one short spoken line (default: a praise phrase). opts: {gloss:[en,he], noFly, fly, show: what is written when it is not what is said} */
async function success(target, line, opts){
  opts = opts||{}; CUE++;          // CUE: an answer given while Robi still reads the instruction: the target word is not said after the praise
  SFX.good();
  if(!opts.noFly) flyTo(target, opts.fly || '⭐');
  const p = pick(PRAISE);
  const [en, he] = opts.gloss || [line || p[0], line ? pick(PRAISE_HE) : p[1]];
  toast('good', `<span class="big">🎉</span><span><span class="en">${opts.show || en}</span>${he}</span>`, 1700);
  robiHappy();
  await wait(200);
  await say(en);
  await wait(350);
}
/* Hebrew success for math (no English speech) */
async function successHe(target, msg){
  CUE++; SFX.good(); flyTo(target, '⭐'); robiHappy();
  toast('good', `<span class="big">🎉</span><span>${msg||pick(PRAISE_HE)}</span>`, 1500);
  await wait(1100);
}
async function tryAgain(replay){
  CUE++; SFX.soft(); if(typeof sceneMood==='function') sceneMood('try');
  if(strike()) return;
  toast('try', `<span class="big">💪</span><span><span class="en">Try again!</span>${G('כמעט! נסה שוב','כמעט! נסי שוב')}</span>`, 1800);
  await wait(300);
  await say(replay ? `Try again! ${replay}` : 'Try again!');
}
/* c: Robi's first-time line for this kind of exercise (coach(), tour.js): it takes the place of the usual instruction, and is read before the English.
   heSay: what a tap on the bubble says instead of heText, a maths question as its Say (heMath: in words); dataset.he stays heText's text */
function prompt(heText, enText, c, heSay){
  const he = c ? (c.sp || c.t) : heText;
  const p = h('div','prompt', (typeof sceneRobi==='function' && sceneRobi() || robiSVG('')) + `<button class="bubble${c?' coach':''}">${c ? (c.html || esc(c.t)) : heText}${enText?`<span class="en">${enText}</span>`:''}</button>`);
  const b = p.querySelector('.bubble'); b.dataset.he = cleanHe(he);
  b.onclick = ()=>{ if(enText) say(cleanHe(enText)); else sayHe(!c && heSay || he); };
  if(c && L){ L.heCue = true; L.coach = c; }
  return p;
}
function sayButton(text){
  const b = h('button','saybig',ICON.speaker); b.setAttribute('aria-label','שמע שוב');
  b.onclick = ()=>{ b.classList.remove('ping'); void b.offsetWidth; b.classList.add('ping'); say(text); };
  return b;
}
/* generic multiple choice: hides wrong picks, highlights the answer after two misses */
function choices(grid, opts, correct, render, onPick, onRight, onWrong, done){
  let wrong=0, locked=false; const els=[];
  opts.forEach(o=>{
    const b = h('button', 'choice', render(o)); b._o=o; els.push(b);
    b.onclick = async ()=>{
      if(locked || b.disabled) return;
      if(L && L.once){ if(L.took || tapTooSoon()) return; const me = L; L.took = true; locked=true; b.classList.add('picked'); SFX.pop(); await wait(450); if(L===me) done(o===correct); return; }      // one try: nothing says right or wrong (tapTooSoon: a double tap's second half)
      if(onPick) onPick(o);
      if(o===correct){ locked=true; setPowers({}); b.classList.add('right'); await onRight(b); done(wrong===0); }
      else { wrong++; b.classList.add('wrong'); b.disabled=true; onWrong(wrong);
        if(wrong>=2) els.forEach(x=>{ if(x._o===correct) x.classList.add('hint'); }); }
    };
    grid.appendChild(b);
  });
  setPowers(powersFor(els, e=>e._o===correct));
  return els;
}
/* Penalty-kick field: tap the right target in the goal. opts: {items, isRight, render, onGoal, onSaved} */
function landSVG(kind, w, h, c){
  const R = n => { let x = Math.sin(n*12.9898)*43758.5453; return x - Math.floor(x); };   // fixed pseudo-random, same every time
  const hills = (k,op) => `<ellipse cx="${w*.1}" cy="${h}" rx="${w*.55}" ry="${Math.min(170,h*.3)}" fill="${k}" opacity="${op||1}"/><ellipse cx="${w*.92}" cy="${h+20}" rx="${w*.6}" ry="${Math.min(150,h*.26)}" fill="${k}" opacity="${(op||1)*.8}"/>`;
  switch(kind){
    case 'sun': return `<circle cx="${w*.12}" cy="62" r="40" fill="#fff3b0" opacity=".75"/>${hills(c)}`;
    case 'rainbow': return ['#ff6f61','#ffc93c','#38d88f','#53d3f5','#a99bff'].map((k,i)=>`<path d="M${-40+i*14} ${h} A ${w*.62-i*14} ${w*.62-i*14} 0 0 1 ${w+40-i*14} ${h}" stroke="${k}" stroke-width="14" fill="none" opacity=".5"/>`).join('');
    case 'hills': return hills(c) + [...Array(10)].map((_,i)=>`<path d="M${R(i)*w} ${60+R(i+7)*(h-90)} q4 -14 8 0 q4 -12 8 0" stroke="${c}" stroke-width="3" fill="none"/>`).join('');
    case 'pitch': return [...Array(Math.ceil(h/56))].map((_,i)=>i%2?`<rect y="${i*56}" width="${w}" height="56" fill="${c}"/>`:'').join('')+`<circle cx="${w/2}" cy="${h*.55}" r="60" stroke="#fff" stroke-width="3" fill="none" opacity=".5"/><line x1="0" x2="${w}" y1="${h*.55}" y2="${h*.55}" stroke="#fff" stroke-width="3" opacity=".5"/>`;
    case 'digits': return [...Array(9)].map((_,i)=>`<text x="${R(i)*w}" y="${70+R(i+3)*(h-80)}" font-family="Fredoka,sans-serif" font-weight="700" font-size="${34+R(i+5)*30}" fill="#fff" opacity=".14" transform="rotate(${R(i+9)*40-20} ${R(i)*w} ${70+R(i+3)*(h-80)})">${i+1}</text>`).join('');
    case 'space': return `<circle cx="${w*.86}" cy="86" r="30" fill="#ffc93c" opacity=".85"/><ellipse cx="${w*.86}" cy="86" rx="54" ry="11" stroke="#ff8fcf" stroke-width="5" fill="none" opacity=".85"/>`+[...Array(16)].map((_,i)=>`<circle cx="${R(i)*w}" cy="${R(i+20)*h}" r="${1+R(i+40)*2}" fill="#fff" opacity=".8"/>`).join('')+`<circle cx="${w*.15}" cy="${h-40}" r="70" fill="${c}"/><circle cx="${w*.1}" cy="${h-60}" r="9" fill="#2a1f70"/>`;
    case 'steps': return [...Array(7)].map((_,i)=>{ const x=w*(.12+i*.13), y=h-40-(i%2)*26; return `<ellipse cx="${x}" cy="${y}" rx="11" ry="17" fill="${c}"/><circle cx="${x-7}" cy="${y-22}" r="3.5" fill="${c}"/><circle cx="${x}" cy="${y-25}" r="3.5" fill="${c}"/><circle cx="${x+7}" cy="${y-22}" r="3.5" fill="${c}"/>`; }).join('');
    case 'picnic': { const s=28, rows=4; let o=''; for(let r=0;r<rows;r++) for(let k=0;k<Math.ceil(w/s);k++) if((r+k)%2) o+=`<rect x="${k*s}" y="${h-rows*s+r*s}" width="${s}" height="${s}" fill="${c}"/>`; return o + `<rect y="${h-rows*s}" width="${w}" height="${rows*s}" fill="#fff" opacity=".18"/>`; }
    case 'houses': return hills(c,.6) + [.12,.34,.7,.88].map((f,i)=>{ const x=w*f, b=h-34-(i%2)*18, s=26+(i%3)*6; return `<rect x="${x-s/2}" y="${b-s}" width="${s}" height="${s}" fill="#fff8ec"/><path d="M${x-s/2-5} ${b-s} L${x} ${b-s-s*.7} L${x+s/2+5} ${b-s}z" fill="${['#ff6f61','#a99bff','#ffc93c','#38d88f'][i]}"/><rect x="${x-5}" y="${b-12}" width="10" height="12" fill="${c}"/>`; }).join('');
    case 'bounce': return [...Array(5)].map((_,i)=>`<path d="M${-20+i*w*.22} ${h-20} q${w*.11} ${-120-R(i)*60} ${w*.22} 0" stroke="#fff" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" fill="none" opacity=".5"/>`).join('') + hills(c,.7);
    case 'savanna': return hills(c) + [.15,.78].map(f=>{ const x=w*f, y=h-70; return `<rect x="${x-3}" y="${y}" width="6" height="50" fill="#7a4a12"/><ellipse cx="${x}" cy="${y}" rx="44" ry="12" fill="#5c8a2a"/>`; }).join('');
    case 'clouds': return [...Array(5)].map((_,i)=>{ const x=R(i)*w, y=60+R(i+4)*(h-120); return `<g fill="#fff" opacity=".45"><circle cx="${x}" cy="${y}" r="16"/><circle cx="${x+18}" cy="${y-8}" r="20"/><circle cx="${x+38}" cy="${y}" r="15"/></g>`; }).join('') + [...Array(4)].map((_,i)=>{ const x=R(i+30)*w, y=80+R(i+33)*(h-140); return `<path d="M${x} ${y+8} l-9 -9 a5 5 0 0 1 9 -6 a5 5 0 0 1 9 6z" fill="#ff6f9f" opacity=".55"/>`; }).join('');
    case 'signs': return [...Array(10)].map((_,i)=>`<text x="${R(i)*w}" y="${70+R(i+3)*(h-80)}" font-family="Fredoka,sans-serif" font-weight="700" font-size="${36+R(i+5)*28}" fill="#fff" opacity=".2" transform="rotate(${R(i+9)*30-15} ${R(i)*w} ${70+R(i+3)*(h-80)})">${'+−×=()'[i%6]}</text>`).join('');
    case 'dots': return [[.12,.18],[.7,.42],[.2,.7]].map(([fx,fy],k)=>{ const cols=3+k, rows=2+k%2; let o=''; for(let r=0;r<rows;r++) for(let q=0;q<cols;q++) o+=`<circle cx="${w*fx+q*18}" cy="${h*fy+r*18}" r="6" fill="#fff" opacity=".28"/>`; return o; }).join('') + hills(c,.6);
    case 'shapes': return [...Array(9)].map((_,i)=>{ const x=R(i)*w, y=60+R(i+3)*(h-100), z=22+R(i+6)*22, k=i%3;
        return k===0 ? `<circle cx="${x}" cy="${y}" r="${z/2}" fill="none" stroke="#fff" stroke-width="4" opacity=".35"/>` : k===1 ? `<rect x="${x}" y="${y}" width="${z}" height="${z}" rx="3" fill="none" stroke="#fff" stroke-width="4" opacity=".35" transform="rotate(${R(i+8)*40} ${x} ${y})"/>` : `<path d="M${x} ${y-z/2} L${x+z/2} ${y+z/2} L${x-z/2} ${y+z/2}z" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" opacity=".35"/>`; }).join('') + hills(c,.55);
    case 'pies': return [...Array(6)].map((_,i)=>{ const x=R(i)*w, y=70+R(i+3)*(h-110), r=18+R(i+6)*12, f=[.25,.5,.75,1/3,2/3,.125][i], a=f*2*Math.PI, ex=x+r*Math.sin(a), ey=y-r*Math.cos(a);
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".22"/><path d="M${x} ${y} L${x} ${y-r} A${r} ${r} 0 ${f>.5?1:0} 1 ${ex} ${ey}z" fill="#fff" opacity=".4"/>`; }).join('') + hills(c,.6);
    case 'bars': return [...Array(7)].map((_,i)=>{ const bh=30+R(i)*90; return `<rect x="${w*.08+i*w*.13}" y="${h-28-bh}" width="${w*.08}" height="${bh}" rx="4" fill="${c}"/>`; }).join('') + `<rect y="${h-28}" width="${w}" height="28" fill="${c}"/>`;
    case 'ruler': return `<rect y="${h-62}" width="${w}" height="40" fill="#fff8ec" opacity=".75"/>` + [...Array(Math.ceil(w/14))].map((_,i)=>`<line x1="${i*14}" x2="${i*14}" y1="${h-62}" y2="${h-62+(i%5?10:20)}" stroke="${c}" stroke-width="2"/>`).join('') + [...Array(Math.ceil(w/70))].map((_,i)=>`<text x="${i*70+4}" y="${h-28}" font-family="Fredoka,sans-serif" font-weight="700" font-size="13" fill="${c}">${i}</text>`).join('');
    case 'road': return `<rect y="${h-74}" width="${w}" height="46" fill="#4a4f63"/><line x1="0" x2="${w}" y1="${h-51}" y2="${h-51}" stroke="#fff" stroke-width="4" stroke-dasharray="22 16"/>` + hills(c,.5);
  }
  return '';
}
/* ---------- map worlds: a big colour field with its own landscape and a drawn path of steps ----------
   opts: {look:[field, darker, text, landscape], icon, title, sub, prog, locked, step,
          nodes:[{face, cls, done, cur, lock, rate, label, aria, go, lockMsg}]} */
function worldSection(o){
  const XS = [0, .26, 0, -.26], STEP = o.step || 112, [f, dk, wi, kind] = o.look || ['#53d3f5','#2a9dbd','#06324a','hills'];
  const sec = h('section', 'world'+(o.locked?' locked':'')+(/^#ff(c93c|cf4a)$/i.test(f)?' sunny':''));      // sunny: a yellow world, where the current stage gets a white ring
  sec.style.cssText = `--f:${f};--wd:${dk};--wi:${wi}`;
  sec.innerHTML = `<svg class="land" aria-hidden="true"></svg><div class="whead"><span class="badge">${o.icon}</span><div><h2>${o.title}</h2><div class="wsub">${o.sub||''}</div></div><span class="wpr">${o.prog}</span></div><div class="trail" style="height:${o.nodes.length*STEP+24}px"><svg class="road" aria-hidden="true"></svg></div>`;
  sec.layout = () => {
    const trail = sec.querySelector('.trail'), tw = trail.clientWidth, pts = o.nodes.map((x,k)=>({x: tw/2 + XS[k%4]*tw, y: 56 + k*STEP}));
    const land = sec.querySelector('.land'), sw = sec.clientWidth, sh = sec.clientHeight;
    land.setAttribute('viewBox', `0 0 ${sw} ${sh}`); land.innerHTML = landSVG(kind, sw, sh, dk);
    let dd = `M${pts[0].x} ${pts[0].y}`; for(let k=1;k<pts.length;k++){ const a=pts[k-1], b=pts[k]; dd += ` C${a.x} ${a.y+STEP*.55} ${b.x} ${b.y-STEP*.55} ${b.x} ${b.y}`; }
    sec.querySelector('.road').innerHTML = `<path d="${dd}" stroke="rgba(0,0,0,.16)" stroke-width="16" fill="none" stroke-linecap="round"/><path d="${dd}" stroke="rgba(255,255,255,.75)" stroke-width="5" stroke-dasharray="2 14" fill="none" stroke-linecap="round"/>`;
    o.nodes.forEach((n, k) => {
      const p = pts[k], b = h('button', 'wnode' + (n.paid?' paid':'') + (n.cls?' '+n.cls:'') + (n.cur?' cur':'') + (n.lock?' lock':'') + (n.done?' done':'') + (n.gold==='open'?' gold':''));
      b.style.left = p.x+'px'; b.style.top = p.y+'px'; if(n.id) b.dataset.id = n.id;      // the stage id (maths): tests and tips find a stage by it
      const r = n.rate || (n.done?1:0), stars = `<span class="st">${[1,2,3].map(q=>`<i class="${q<=r?'on':''}">★</i>`).join('')}</span>`;
      b.innerHTML = n.lock ? ICON.lock : n.face + (n.done ? `<span class="tick">✓</span>${n.label?'':stars}` : n.fresh===false || (n.cur && !n.label) ? '' : `<span class="nbonus" aria-hidden="true">${gain(NEW_STEP_BONUS, true)}</span>`);      // an open stage never finished: its bonus (on the current one, in the start bubble)
      if(n.gold==='crown') b.insertAdjacentHTML('beforeend', '<span class="crown" aria-hidden="true">👑</span>');
      b.setAttribute('aria-label', n.paid ? 'שלב במשחק המלא' : n.lock ? 'שלב נעול' : (n.aria || '') + (n.gold==='open' ? ', שלב זהב' : n.gold==='crown' ? ', כתר זהב' : ''));
      b.onclick = ()=>{ if(n.paid){ paidSheet(); return; } if(n.gold==='open' && !n.lock){ SFX.tap(); goldSheet(n.go); return; } if(n.lock){ SFX.soft(); toastLite(n.lockMsg||''); if(S && S.settings.heAudio && n.lockMsg) sayHe(n.lockMsg); return; } SFX.tap(); n.go(); };
      trail.appendChild(b);
      if(n.label){ const lb = h('div','wlabel'+(n.cur?' cur':''), n.label + (n.done ? ' '+stars : '')); lb.style.left = p.x+'px'; lb.style.top = (p.y + (n.cur?58:46))+'px'; trail.appendChild(lb); }
      if(n.cur){
        const side = p.x > tw/2 ? -1 : 1, rb = h('div','here', robiSVG('bob', S.color, S.hat, S.face));
        rb.style.left = (p.x + side*100 - 40)+'px'; rb.style.top = (p.y-26)+'px'; trail.appendChild(rb);
        if(!n.label){ const bub = h('div','startbub', (n.id && pausedAt(n.id) ? 'ממשיכים!' : G('התחל!','התחילי!')) + (n.done||n.fresh===false ? '' : ` <span class="sbb">${gain(NEW_STEP_BONUS, true)}</span>`)); bub.style.top = (p.y-70)+'px'; trail.appendChild(bub);
          // the whole bubble stays 8 px inside the world; only its tail goes on pointing at the stage. Placed by its left edge, with no
          // translateX(-50%): the bobbing animation sets transform itself, and pushed the bubble half its width to the side
          const w = bub.offsetWidth/2, off = trail.offsetLeft, x = Math.max(8 + w - off, Math.min(sw - 8 - w - off, p.x));
          bub.style.left = (x-w)+'px'; bub.style.setProperty('--tail', Math.max(16-w, Math.min(w-16, p.x-x))+'px'); }
        b.id = 'curnode';
      }
    });
  };
  return sec;
}
/* add world sections to a scrolling map, lay them out, and centre the current step */
function layoutWorlds(map){
  map.querySelectorAll('.world').forEach(s=>s.layout && s.layout());
  const c = document.getElementById('curnode');
  if(c) requestAnimationFrame(()=>{ map.style.scrollBehavior='auto'; map.scrollTop = c.getBoundingClientRect().top - map.getBoundingClientRect().top + map.scrollTop - map.clientHeight/2; map.style.scrollBehavior=''; });
}

/* ---------- the "shoot at the right picture" game ----------
   It follows what the child loves, and every version is a real little game with an opponent:
   football → penalty vs. the octopus keeper · slime → slime throw vs. the jelly guard
   space → rocket launch vs. the UFO · legends → dragon fire vs. the knight */
function noiseFx(dur, type, f1, f2, vol, t0){
  const a=ac(); if(!a) return; const len=Math.floor(a.sampleRate*dur), buf=a.createBuffer(1,len,a.sampleRate), d=buf.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=Math.random()*2-1;
  const src=a.createBufferSource(); src.buffer=buf; const f=a.createBiquadFilter(); f.type=type; const t=a.currentTime+(t0||0);
  f.frequency.setValueAtTime(f1,t); f.frequency.exponentialRampToValueAtTime(f2,t+dur);
  const g=a.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  src.connect(f); f.connect(g); g.connect(a.destination); src.start(t); src.stop(t+dur+.02);
}
function slideFx(f1,f2,t0,dur,type,vol){ const a=ac(); if(!a) return; const t=a.currentTime+t0; const o=a.createOscillator(), g=a.createGain(); o.type=type||'sine';
  o.frequency.setValueAtTime(f1,t); o.frequency.exponentialRampToValueAtTime(f2,t+dur); g.gain.setValueAtTime(vol||.15,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t+dur+.05); }
const AFX = {
  throw(){ noiseFx(.28,'bandpass',500,1500,.2); },
  splat(){ noiseFx(.32,'lowpass',1000,180,.45); slideFx(240,70,0,.28,'sine',.32); },
  boing(){ slideFx(240,640,0,.18,'sine',.22); slideFx(640,300,.18,.16,'sine',.16); },
  launch(){ noiseFx(.65,'bandpass',260,2600,.24); },
  warp(){ slideFx(300,1500,0,.4,'triangle',.12); [880,1175,1568].forEach((f,i)=>tone(f,.28+i*.07,.22,'sine',.08)); },
  zap(){ slideFx(1500,180,0,.32,'square',.06); },
  fire(){ noiseFx(.45,'lowpass',2600,380,.32); },
  boom(){ noiseFx(.75,'lowpass',520,55,.55); slideFx(90,38,0,.55,'sine',.38); },
  clang(){ tone(1250,0,.28,'square',.06); tone(1870,0,.22,'triangle',.06); tone(2490,.03,.18,'sine',.05); }
};
const JELLY = `<svg viewBox="0 0 64 58" class="jelly"><path d="M8 52 Q2 22 32 8 Q62 22 56 52 Q50 47 45 52 Q39 46 32 52 Q25 46 19 52 Q13 47 8 52 Z" fill="#8affbe" stroke="#1f9e5a" stroke-width="2.5"/>
  <ellipse cx="22" cy="20" rx="6" ry="3" fill="#fff" opacity=".7"/><circle cx="24" cy="32" r="4" fill="#22245e"/><circle cx="40" cy="32" r="4" fill="#22245e"/><circle cx="25.5" cy="30.5" r="1.4" fill="#fff"/><circle cx="41.5" cy="30.5" r="1.4" fill="#fff"/>
  <path d="M27 40 Q32 44 37 40" stroke="#22245e" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
const SPLAT = `<svg viewBox="0 0 100 100"><path d="M50 16 C62 6 72 24 82 22 C95 20 92 40 85 46 C96 55 90 72 77 70 C80 86 65 92 57 82 C53 98 40 97 39 82 C28 93 13 84 21 70 C6 68 7 49 20 46 C9 35 20 18 32 25 C35 12 44 10 50 16 Z" fill="#2fd17a" opacity=".88"/>
  <circle cx="14" cy="22" r="5" fill="#2fd17a" opacity=".8"/><circle cx="90" cy="86" r="4" fill="#2fd17a" opacity=".8"/><circle cx="84" cy="12" r="3" fill="#2fd17a" opacity=".8"/><ellipse cx="40" cy="38" rx="9" ry="5" fill="#fff" opacity=".45"/></svg>`;
const ARENAS = {
  ball:   { cls:'',            proj:'⚽', guard:'🐙', move:'spin',   trail:'',   hit:'GOAL!',      miss:'Saved!',  say:'Goal!',      shoot:()=>SFX.kick(),  onHitS:()=>SFX.cheer(),            onMissS:()=>SFX.whistle(), fxHit:'net',
            he:['בעיטה לשער! ⚽ הקשב ובעט לתמונה הנכונה','בעיטה לשער! ⚽ הקשיבי ובעטי לתמונה הנכונה'] },
  squish: { cls:'arena-slime', proj:'<i class="blob"></i>', guard:JELLY, move:'squash', trail:'drop', hit:'SPLAT!', miss:'Boing!', say:'Splat!', shoot:()=>AFX.throw(), onHitS:()=>{ AFX.splat(); SFX.cheer(); }, onMissS:()=>AFX.boing(), fxHit:'splat',
            he:['זריקת סליים! 🫧 הקשב וזרוק על התמונה הנכונה','זריקת סליים! 🫧 הקשיבי וזרקי על התמונה הנכונה'] },
  space:  { cls:'arena-space', proj:'🚀', guard:'🛸', move:'aim', aim:45, trail:'flame', hit:'BLAST OFF!', miss:'Blocked!', say:'Blast off!', shoot:()=>AFX.launch(), onHitS:()=>{ AFX.warp(); SFX.cheer(); }, onMissS:()=>AFX.zap(), fxHit:'ring',
            he:['שיגור טיל! 🚀 הקשב ושגר לתמונה הנכונה','שיגור טיל! 🚀 הקשיבי ושגרי לתמונה הנכונה'] },
  myth:   { cls:'arena-myth',  proj:'🔥', guard:'🤺', move:'aim', aim:-90, trail:'ember', prop:'🛡️', hit:'BOOM!', miss:'Clang!', say:'Boom!', shoot:()=>AFX.fire(), onHitS:()=>{ AFX.boom(); SFX.cheer(); }, onMissS:()=>AFX.clang(), fxHit:'boom',
            he:['כדור האש של הדרקון! 🔥 הקשב וכוון לתמונה הנכונה','כדור האש של הדרקון! 🔥 הקשיבי וכווני לתמונה הנכונה'] }
};
const arena = () => ARENAS[(S && S.fav) || 'ball'] || ARENAS.ball;
function kickGame(st, opts){
  const A = arena();
  const pitch = h('div','pitch '+A.cls);
  pitch.innerHTML = `<div class="goal"><div class="targets"></div></div><div class="keeper ${A.cls?'g-'+A.cls:''}">${typeof scGuard==='function' ? scGuard(A.guard) : A.guard}${A.prop?`<span class="prop">${A.prop}</span>`:''}</div><div class="ball">${A.proj}</div>`;
  st.appendChild(pitch);
  const goal = pitch.querySelector('.goal'), tg = pitch.querySelector('.targets'), keeper = pitch.querySelector('.keeper'), ball = pitch.querySelector('.ball');
  const dur = ms => reduced ? 1 : ms;
  let wrong = 0, busy = false, locked = false; const els=[];
  const centerOf = el => { const p = pitch.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left + r.width/2 - p.left, y: r.top + r.height/2 - p.top }; };
  const burst = (x, y, cls, html, n, dist) => { if(reduced) return; for(let i=0;i<n;i++){ const s=h('span','pfx '+cls, html||''); s.style.left=x+'px'; s.style.top=y+'px'; pitch.appendChild(s);
      const ang=Math.random()*Math.PI*2, d=(dist||50)*(.5+Math.random()*.7);
      s.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(ang)*d}px), calc(-50% + ${Math.sin(ang)*d}px)) scale(.3)`,opacity:0}],{duration:600+Math.random()*300,easing:'ease-out',fill:'forwards'}).onfinish=()=>s.remove(); } };
  const shoot = async target => {
    const b0 = centerOf(ball), c = centerOf(target), dx = c.x - b0.x, dy = c.y - b0.y;
    A.shoot();
    let frames;
    if(A.move==='aim'){ const rot = Math.atan2(dy,dx)*180/Math.PI + A.aim;
      frames = [{transform:`translate(0,0) rotate(${rot}deg) scale(1)`},{transform:`translate(${dx}px,${dy}px) rotate(${rot}deg) scale(.7)`}]; }
    else if(A.move==='squash'){ frames = [{transform:'translate(0,0) scale(1.3,.75)'},{transform:`translate(${dx*.25}px,${dy*.35}px) scale(.8,1.25)`,offset:.25},{transform:`translate(${dx*.6}px,${dy*.7}px) scale(1.15,.9) rotate(20deg)`,offset:.6},{transform:`translate(${dx}px,${dy}px) scale(.75) rotate(-10deg)`}]; }
    else frames = [{transform:'translate(0,0) scale(1) rotate(0)'},{transform:`translate(${dx*0.5}px,${dy*0.6}px) scale(.8) rotate(360deg)`,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.6) rotate(720deg)`}];
    const a = ball.animate(frames, {duration:dur(A.move==='aim'?650:560), easing:A.move==='aim'?'cubic-bezier(.5,0,.8,.6)':'cubic-bezier(.2,.7,.4,1)', fill:'forwards'});
    let trail = null;
    if(A.trail && !reduced) trail = setInterval(()=>{ const p=centerOf(ball); const s=h('span','trail t-'+A.trail); s.style.left=p.x+'px'; s.style.top=p.y+'px'; pitch.appendChild(s); setTimeout(()=>s.remove(), 600); }, 35);
    await a.finished.catch(()=>{}); if(trail) clearInterval(trail);
    return a;
  };
  const keeperTo = x => { const kc = centerOf(keeper), w = pitch.clientWidth/2; keeper.classList.add('stop');
    keeper.animate([{transform:`translateX(${kc.x - w}px)`},{transform:`translateX(${x - w}px) rotate(${A.cls ? 0 : (x < w ? -25 : 25)}deg) scale(${A.cls==='arena-slime'?1.35:1})`}],{duration:dur(300),fill:'forwards',easing:'ease-out'}); };
  const banner = (txt, saved) => { const g = h('div','goaltxt'+(saved?' saved':'')+(txt.length>6?' long':''), `<span class="en">${txt}</span>`); pitch.appendChild(g); setTimeout(()=>g.remove(), 1500); };
  const hitFx = b => {
    const c = centerOf(b);
    if(A.fxHit==='splat'){ b.insertAdjacentHTML('beforeend', `<span class="fxsplat">${SPLAT}</span>`); burst(c.x, c.y, 'drop', '', 10, 70); }
    else if(A.fxHit==='ring'){ b.insertAdjacentHTML('beforeend', '<span class="fxring"></span><span class="fxring r2"></span>'); burst(c.x, c.y, 'star', '✦', 10, 80); }
    else if(A.fxHit==='boom'){ b.insertAdjacentHTML('beforeend', '<span class="fxboom"></span>'); burst(c.x, c.y, 'smoke', '💨', 5, 60); burst(c.x, c.y, 'ember', '', 10, 80); }
    goal.classList.add('shake');
  };
  opts.items.forEach(o => {
    const b = h('button','target', opts.render(o)); b._o = o; if(!b.textContent.trim()) b.setAttribute('aria-label','לכוון לכאן'); els.push(b);      // (its name is what stands on it)
    b.onclick = async () => {
      if(busy || locked || b.disabled) return; busy = true;
      if(opts.isRight(o)){
        locked = true; setPowers({});
        const c = centerOf(b); keeperTo(c.x < pitch.clientWidth/2 ? pitch.clientWidth*0.78 : pitch.clientWidth*0.22);
        const a = await shoot(b);
        if(A.fxHit!=='net') a.cancel();                     // the projectile "becomes" the effect
        if(A.fxHit!=='net') ball.style.opacity = 0;
        b.classList.add('right'); hitFx(b); A.onHitS(); banner(A.hit); confetti(30);
        await opts.onGoal(b, wrong);
      } else {
        wrong++;
        keeperTo(centerOf(b).x); keeper.classList.add('block');
        const a = await shoot(b);
        A.onMissS(); banner(A.miss, true);
        const c = centerOf(b); if(A.cls) burst(c.x, c.y+20, A.fxHit==='splat'?'drop':'spark', A.fxHit==='splat'?'':'✦', 6, 40);
        if(!reduced) await ball.animate([{transform:getComputedStyle(ball).transform, opacity:1},{transform:`translate(${(Math.random()<.5?-1:1)*60}px, 40px) rotate(200deg) scale(.4)`, opacity:0}],{duration:450,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{});
        b.classList.add('wrong'); b.disabled = true;
        if(wrong >= 2) els.forEach(x => { if(opts.isRight(x._o)) x.classList.add('hint'); });
        await wait(250);
        a.cancel(); ball.getAnimations().forEach(k=>k.cancel()); keeper.getAnimations().forEach(k=>k.cancel()); keeper.classList.remove('stop','block');
        busy = false;
        opts.onSaved(wrong);
      }
    };
    tg.appendChild(b);
  });
  setPowers(powersFor(els, e=>opts.isRight(e._o)));
  return els;
}

/* =========================================================
   END OF LESSON (shared)
   ========================================================= */
const EFFORT_M = ['התאמנת ממש יפה היום! 💪','ראיתי כמה התאמצת. ככה לומדים!','כל פעם שמתאמנים, המוח מתחזק 🧠','ניסית שוב ושוב. אלוף!','גם כשהיה קשה, המשכת. כל הכבוד!'];
const EFFORT_F = ['התאמנת ממש יפה היום! 💪','ראיתי כמה התאמצת. ככה לומדים!','כל פעם שמתאמנים, המוח מתחזק 🧠','ניסית שוב ושוב. אלופה!','גם כשהיה קשה, המשכת. כל הכבוד!'];
const EFFORT_ANY = 3;      // the first ones fit every lesson; the others speak of trying again, so they come only after one with a mistake
/* stars, day log, pet growth. returns stars earned */
/* Feature hooks: other files push functions here.
   AFTER_LESSON: f(L, dayRecord) runs when a lesson is rewarded (record stats, evolve cards...).
   CELEBRATE_EXTRA: f() returns extra HTML for the end-of-lesson celebration (f.last: an extra to do, not news: it comes after the words). */
const AFTER_LESSON = [], CELEBRATE_EXTRA = [];
const FINISH_BONUS = 4, THREE_STAR_BONUS = 4, NEW_STEP_BONUS = 5;      // NEW_STEP_BONUS: a stage finished for the first time is worth more than replaying an easy one
function lessonRating(){ const r = L.scored ? L.firstOk/L.scored : 1; return r>=0.9 ? 3 : r>=0.7 ? 2 : 1; }
/* a review that was needed (enough words or maths topics were due) pays like a new stage. A finished stage played again and again on one day pays its
   finish bonuses REPLAY_PAID times; after that, the stars of its right answers only (and a gold crown's), so a new stage or a review is always worth more */
const REAL_WORDS = 5, REAL_SKILLS = 3, REVIEW_GAP = 2, REPLAY_PAID = 2;
/* S.flow: what the yellow card and the rewards remember (checked in fixProfile). flowRec writes it, a new day clears its replays; nextStep only reads */
function flowRec(){ const f = isObj(S.flow) ? S.flow : (S.flow = { n:0, k:'', d:'', r:{} }); if(f.d!==today() || !isObj(f.r)){ f.d = today(); f.r = {}; } return f; }
const replays = id => { const f = S.flow; return isObj(f) && f.d===today() && isObj(f.r) && hasKey(f.r, id) ? f.r[id] : 0; };
function rewardLesson(bonus, fresh){
  L.rating = lessonRating(); L.fresh = !!fresh;
  const n = L.node, rev = n.kind==='review' || n.kind==='mmix', fl = flowRec();
  L.real = rev && (n.due||0) >= (n.kind==='review' ? REAL_WORDS : REAL_SKILLS);      // (due: set as the review is built, and kept with one left in the middle)
  if(!fresh && !L.real) fl.r[n.id] = Math.min(99, (fl.r[n.id]||0) + 1);
  L.tired = !fresh && !L.real && fl.r[n.id] > REPLAY_PAID;
  fl.n = rev ? 0 : Math.min(99, (fl.n||0) + 1); fl.k = rev ? 'rev' : fresh ? 'new' : L.gold ? 'gold' : 'again';
  if(L.tired) bonus = 0;
  if(fresh || L.real) bonus = (bonus||0) + NEW_STEP_BONUS;
  bonus = (bonus||0) + goldReward(L, fresh);
  S.rate = S.rate || {}; const id = L.node.id; if(!isRev(id)) S.rate[id] = Math.max(S.rate[id]||0, L.rating);
  let got = (L.stars + (L.tired ? 0 : FINISH_BONUS + (L.rating===3?THREE_STAR_BONUS:0)) + (bonus||0)) * (L.double ? 2 : 1);
  if(L.double) S.doubleLeft = Math.max(0, (S.doubleLeft||1) - 1);
  got = Math.max(0, got - (L.paid||0)); dropPause(id);      // stars given when the lesson was left in the middle are not given twice
  S.stars += got; S.total += got;
  L.end = Date.now();      // the celebration is not lesson time (actTick)
  const d = dayRec(); d.lessons++; d.ms += Date.now()-L.start;
  if(S.pet) S.pet.xp += PET_LESSON_XP;
  AFTER_LESSON.forEach(f=>{ try{ f(L, d); }catch(e){ console.warn(e); } });
  save(); return got;
}
/* ---------- gold stages: a stage finished a few days ago glows gold; played again as a challenge (no aids, at most one
   mistake) it wins a gold crown, and every few crowns a shiny creature (creatures.js). Explained the first time one shows ---------- */
const GOLD_DAYS = 3, GOLD_OPEN = 2, GOLD_MISS = 1, GOLD_BONUS = 10, GOLD_PER_SHINY = 3;
let GOLD_NEXT = false;      // the next lesson is a gold challenge (set by the gold sheet, read by runLesson)
function goldRec(){ if(!isObj(S.gold)) S.gold = {at:{}, crown:{}, shiny:[]}; return S.gold; }
/* the full game: the family build always; the store build once a parent has unlocked it (parents.js). The free part of the store
   build has the first worlds, and its rarest cards are bought with gold crowns only (rewards.js) */
const ENT_KEY = 'robi-ent';      // the full game on this device: its own key, never in STORE, so no progress code carries it
/* 'full' = bought on Google Play (billing checks it on every start); 'code' = opened with a gift code (for Google's reviewers and gifts) */
let ENT = (()=>{ try{ const v = localStorage.getItem(ENT_KEY); return v === 'full' || v === 'code' ? v : ''; }catch(e){ return ''; } })();
/* the closed test on Google Play: the store builds' store-flag.js also sets ROBI_OPEN (android-app/scripts/test-open.mjs, TEST_OPEN), and the
   whole game is open for every tester. Nothing is saved for it (no ENT, no key) and Google Play Billing is never called, so without the flag
   the free part and the purchase are back exactly as they were; a gift code opened earlier ('code') stays either way */
const testOpen = () => !!(window.ROBI_STORE && window.ROBI_OPEN);
const isFull = () => !window.ROBI_STORE || testOpen() || !!ENT;
/* the free part: English's first FREE_EN_WORLDS worlds; in maths the child's own grade only, its warm-up and the first world of each
   track (a grade with no warm-up: the first two worlds of numbers). Practice and mixed review are always free */
const FREE_EN_WORLDS = 3;
/* the child's English level (english-levels.js): 1 with no level saved, or a level this version does not have */
const enLvOf = P => P && isObj(P.eng) && [1,2,3].includes(P.eng.lv) && typeof LEVELS!=='undefined' && LEVELS[P.eng.lv] ? P.eng.lv : 1;
function freeStage(n, P){
  if(isFull() || !n) return true;
  P = P || S;
  if(n.kind==='review' || n.kind==='mmix') return true;
  if(n.kind==='place') return true;      // Robi's tower
  if(n.lvl>1 && n.lvl!==roadLv(P)) return false;      // levels 2 and 3: their first worlds are free on the level the child plays now only (the road's, as the map shows it)
  if(n.grade){
    if(P && n.grade !== P.grade) return false;
    if(n.track==='warm') return true;
    const us = MUNITS[n.grade].filter(u=>u.track===n.track), k = n.track==='num' && !MUNITS[n.grade].some(u=>u.warm) ? 2 : 1;
    return us.slice(0, k).includes(n.unit);
  }
  return typeof n.unit==='number' && n.unit < FREE_EN_WORLDS;
}
/* a stage of the full game, tapped in the free part: what the full game has, said to the child plainly. Only a parent can unlock it,
   behind the parents' gate (parents.js) */
function paidSheet(){
  SFX.soft();
  const t = 'השלב הזה נפתח במשחק המלא. יש בו את כל העולמות באנגלית, את כל הכיתות בחשבון, ואת הקלפים הנדירים גם בחבילות. בינתיים אפשר לחזור על שלבים ולאסוף כתרי זהב.';
  const o = h('div','overlay pad goldsheet paidsheet', `<div class="goldcard" role="dialog" aria-modal="true"><div class="goldicon">🔒</div><h2>במשחק המלא</h2><p>${t}</p>
    <p class="note">את המשחק המלא פותחים ההורים, באזור ההורים.</p>
    <div class="row"><button class="btn btn-go" id="pdOk">הבנתי</button><button class="btn btn-ghost" id="pdPar">לאזור ההורים</button></div></div>`);
  app.appendChild(o);
  if(S && S.settings.heAudio) sayHe(t);
  const close = () => { hush(); o.remove(); };
  o.querySelector('#pdOk').onclick = ()=>{ SFX.tap(); close(); };
  o.querySelector('#pdPar').onclick = ()=>{ SFX.tap(); close(); PSEC = 'full'; parentGate(true); };
  o.addEventListener('click', e=>{ if(e.target===o) close(); });
}
/* crowns not yet spent on rare cards (rewards.js: RARE_COST) */
function crownsLeft(){
  const g = goldRec(), spent = (g.rare || []).reduce((t, id)=>{ const c = typeof cardById==='function' && cardById(id), k = c ? rareRank(c) : -1; return t + (k >= 0 ? RARE_COST[k] : 0); }, 0);
  return Math.max(0, Object.keys(g.crown).length - spent);
}
/* nodes: [{id, done}] of one map, in path order. Returns id -> 'open' (glows now) or 'crown' (won) */
function goldMarks(nodes){
  const g = goldRec(), out = {}, now = Date.now();
  nodes.forEach(n=>{ if(g.crown[n.id]) out[n.id] = 'crown'; });
  nodes.map((n, i)=>({n, i, at: +g.at[n.id] || 0}))      // a stage finished before gold stages existed counts as old
    .filter(x=>x.n.done && !g.crown[x.n.id] && now - x.at >= GOLD_DAYS * 864e5)
    .sort((a, b)=>a.at - b.at || a.i - b.i).slice(0, GOLD_OPEN).forEach(x=>{ out[x.n.id] = 'open'; });
  return out;
}
function goldReward(L, fresh){
  const g = goldRec(), id = L.node.id;
  if(fresh && !isRev(id)) g.at[id] = Date.now();
  if(!L.gold) return 0;
  L.goldMiss = Math.max(0, L.scored - L.firstOk); L.goldWin = L.goldMiss <= GOLD_MISS;
  if(!L.goldWin) return 0;
  g.crown[id] = 1;
  const n = Object.keys(g.crown).length;
  if(n % GOLD_PER_SHINY === 0 && typeof shinyNext === 'function'){ const c = shinyNext(); if(c){ g.shiny.push(c.id); L.goldShiny = c; } }
  return GOLD_BONUS;
}
function goldCeleHTML(L){
  if(!L.goldWin) return `<p class="note goldmiss">כמעט! לכתר זהב צריך לענות נכון כבר בפעם הראשונה כמעט על הכול. אפשר לנסות שוב מתי שרוצים.</p>`;
  const n = Object.keys(goldRec().crown).length, left = GOLD_PER_SHINY - n % GOLD_PER_SHINY, sh = L.goldShiny;
  return `<div class="goldwin">👑 כתר זהב! בונוס ${gain(GOLD_BONUS, true)}</div>`
    + (sh ? `<div class="crevo shinynew"><div class="crevo-row"><span class="crevo-art big shiny">${typeof creatureSVG==='function' ? creatureSVG(sh.cr, 3) : ''}</span></div><p class="crevo-t">✨ יצור נוצץ חדש: <b>${sh.n}</b>! הוא מחכה בבית היצורים</p></div>`
      : typeof shinyNext==='function' && shinyNext() ? `<p class="note">${left===1 ? 'עוד כתר אחד' : `עוד ${left} כתרים`} ליצור נוצץ ✨</p>` : '')
    + (crownsLeft() ? `<p class="note">👑 ${crownsLeft()===1 ? 'יש כתר אחד' : `יש ${heCount(crownsLeft(), 'כתר', 'כתרים')}`} לקנות קלפים נדירים בחנות הקלפים</p>` : '');
}
function goldSheet(go){
  const first = !(S.tips && S.tips.goldx);
  const t = first ? `השלב הזה נוצץ בזהב! אפשר לחזור אליו כאתגר: בלי עזרים, וכמעט בלי טעויות. מי ${G('שמצליח','שמצליחה')} ${G('מקבל','מקבלת')} כתר זהב, וכל ${GOLD_PER_SHINY} כתרים נותנים יצור נוצץ שאי אפשר לקנות. בכתרים אפשר גם לקנות את הקלפים הכי נדירים.`
    : `אתגר זהב: בלי עזרים, וכמעט בלי טעויות. מצליחים ומקבלים כתר זהב!`;
  const o = h('div','overlay pad goldsheet', `<div class="goldcard" role="dialog" aria-modal="true"><div class="goldicon">👑</div><h2>שלב זהב!</h2><p>${t}</p>
    <div class="row"><button class="btn btn-sun" id="gGo">לאתגר הזהב 👑</button><button class="btn btn-ghost" id="gNo">שיעור רגיל</button></div></div>`);
  app.appendChild(o);
  if(S.settings.heAudio) sayHe(t);
  if(first){ S.tips = S.tips || {}; S.tips.goldx = true; save(); }
  const run = gold => { SFX.tap(); hush(); o.remove(); GOLD_NEXT = gold; go(); GOLD_NEXT = false; };
  o.querySelector('#gGo').onclick = ()=>run(true);
  o.querySelector('#gNo').onclick = ()=>run(false);
  o.addEventListener('click', e=>{ if(e.target===o){ hush(); o.remove(); } });
}
/* opts: {stars, title (html), opened (html: what this lesson has just opened, right under the stars), sticker, stickerSmall, chips (html), coplay, pack, onBind(o), back, effort (the line under the stars, in place of
   one about practising), noGift (no first-lesson gift here: Robi's tower, which is not a lesson)}
   What the child won comes first; the optional parts (teaching a creature, playing together with a parent) come after the words. The buttons are
   in a foot that stays in view (.celefoot), so "ממשיכים" needs no scrolling on any screen; a gift pack is the big button there, "ממשיכים" beside it */
/* a review that was needed: what got stronger is named only when most of it was right at the first try. After a hard one it is the review itself that is praised */
const revWords = l => { const ks = Object.keys(l.res); return l.rating < 2 ? 'עשית חזרה חשובה!' : (l.node.kind==='mmix' ? 'הנושאים' : ks.length && ks.every(k=>k.startsWith('s.')) ? 'המשפטים' : 'המילים') + ' התחזקו!'; };
function celebrate(opts){
  CUE++; SFX.win(); confetti(60);      // CUE: a cue still waiting from the last exercise says nothing over the celebration
  const safe = (f, d) => { try{ return f(); }catch(e){ console.warn(e); return d; } };      // an error in tour.js never takes the celebration away
  // a new child's first lesson: Robi tops the stars up to a mixed pack, and "ממשיכים" goes home to the shop tour (tour.js)
  const gift = !opts.noGift && typeof tourGift==='function' && !!safe(tourGift, false), pack = opts.pack;
  let giftLine = '';
  if(gift){ const n = Math.max(0, MIX_COST - S.stars); S.stars += n; S.tips.gift = true; S.tips.shopDue = true; save();
    giftLine = typeof tourLines==='function' ? safe(()=>n ? tourLines().giftStars(n) : tourLines().giftReady, '') : ''; }
  const cele = L && L.rating ? coach('cele') : null;        // the first lesson ever to end: how stars grow (tour.js)
  const o = h('div','overlay celebrate pad');
  const st = opts.sticker, extra = last => CELEBRATE_EXTRA.filter(f=>!!f.last===last).map(f=>{ try{ return f()||''; }catch(e){ console.warn(e); return ''; } }).join('');
  o.innerHTML = `<div class="row" style="align-items:flex-end">${robiSVG('dance')}${petHTML(S.pet,'cele')}</div>
    <h2>${opts.title}</h2>
    ${opts.news ? `<div class="lvup">${opts.news}</div>` : ''}
    <div class="stars">${gain(opts.stars)}${L&&L.double?' <small>(כפול!)</small>':''}</div>
    ${opts.opened ? `<p class="note opened">${opts.opened}</p>` : ''}
    ${L&&L.paid ? `<p class="note kept">ועוד ${heStars(L.paid)} מהפעם הקודמת, שכבר נשמרו</p>` : ''}
    ${L&&L.rating ? `<div class="rating">${[1,2,3].map(i=>`<i class="${i<=L.rating?'on':''}">★</i>`).join('')}</div><div class="perfect">${L.firstOk} מתוך ${L.scored} נכונות כבר בפעם הראשונה${L.rating===3 && !L.tired?` · בונוס ${gain(THREE_STAR_BONUS)}`:''}</div>` : ''}
    ${L&&L.gold ? goldCeleHTML(L) : ''}
    ${L&&L.fresh ? `<div class="newstep">🌟 שלב חדש! בונוס ${gain(NEW_STEP_BONUS, true)}${L.double?' (כפול!)':''}</div>` : ''}
    ${L&&L.real ? `<div class="newstep rev">🔁 ${revWords(L)} בונוס ${gain(NEW_STEP_BONUS, true)}${L.double?' (כפול!)':''}</div>` : ''}
    ${L&&L.tired ? '<p class="note tired">כבר תרגלנו את זה היום, אז הפעם הכוכבים הם על התשובות הנכונות. בשלב חדש מחכים יותר ⭐</p>' : ''}
    ${cele ? `<p class="note cele-tip">${esc(cele.t)}</p>` : ''}
    ${st ? `<div class="sticker ${opts.stickerSmall?'en small':''}">${st}</div><p>מדבקה חדשה לאלבום! 📒</p>` : ''}
    <p>${opts.effort || pick((S.gender==='f'?EFFORT_F:EFFORT_M).slice(0, L && L.firstOk < L.scored ? 99 : EFFORT_ANY))}</p>
    ${extra(false)}
    ${opts.chips||''}
    ${extra(true)}
    ${opts.coplay ? `<div class="coplay"><button type="button" aria-expanded="false"><strong>🤝 להורה: משחק ביחד</strong></button><div hidden>${opts.coplay}</div></div>` : ''}
    <div class="celefoot">${giftLine ? `<p class="note cele-tip gift-tip tour-wait">${esc(giftLine)}</p>` : ''}
      ${pack ? `<button class="btn btn-sun" id="pk">🎁 חבילת קלפים במתנה! לפתוח</button>` : ''}<button class="btn btn-go" id="cont">ממשיכים ⬅</button></div>`;
  app.appendChild(o);
  if(opts.onBind) opts.onBind(o);
  const pk = o.querySelector('#pk'), cont = o.querySelector('#cont');
  // back from the cards: how stars grow again, if the pack was opened before that line was heard to its end (tour.js)
  const back = ()=>{ if(o.celeBack) safe(()=>o.celeBack(), null); };
  const co = o.querySelector('.coplay button'); if(co) co.onclick = ()=>{ const t = co.nextElementSibling; t.hidden = !t.hidden; co.setAttribute('aria-expanded', !t.hidden); SFX.tap(); if(!t.hidden) co.parentElement.scrollIntoView({ block:'nearest' }); };      // the parent's tip: one line until it is asked for
  if(pk) pk.onclick = ()=>{ pk.remove(); try{ openPack(true, back); }catch(e){ console.warn(e); } };
  if(typeof celeTalk==='function' && (cele || gift)) safe(()=>celeTalk(o, cele, giftLine));
  cont.onclick = ()=>{
    SFX.tap(); hush();
    const go = gift ? ()=>{ L=null; hub(); } : ()=>{ L=null; opts.back(); };      // the first lesson: home, where the shop tour starts
    if(pk && pk.isConnected){ openPack(true, go); return; }     // don't lose a gift pack (one that was opened is gone)
    const clock = SITTING[S.id];
    if(!gift && clock && S.settings.breakMin>0 && lessonMinutes()>=S.settings.breakMin && !clock.shown){ clock.shown=true; breakTime(go); }
    else go();
  };
  return !!(cele || gift);      // Robi speaks a first-time line here: the caller adds no spoken line of its own
}
function breakTime(more){
  const o = h('div','overlay pad', `${robiSVG('bob')}<h2>🔋 רובי צריך להיטען</h2>
    <p>שיחקנו המון היום! המוח לומד הכי טוב עם הפסקות. נתראה מחר?</p>
    <div class="row"><button class="btn btn-sun" id="bye">ביי רובי! 👋</button><button class="btn btn-ghost" id="more">עוד קצת</button></div>`);
  app.appendChild(o);
  say('See you tomorrow!');
  o.querySelector('#bye').onclick = ()=>{ say('Bye bye!'); splash(); };
  o.querySelector('#more').onclick = more;
}

/* =========================================================
   SPLASH / PROFILES / HUB
   ========================================================= */
/* ---------- moving progress to another device or app: every player in one code to copy and paste ---------- */
const esc = t => String(t).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const b64 = u8 => { let s = ''; for(let i=0;i<u8.length;i+=0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i+0x8000)); return btoa(s); };
const unb64 = str => Uint8Array.from(atob(str), c=>c.charCodeAt(0));
async function viaStream(u8, stream){ return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer()); }
async function progressCode(){
  const raw = new TextEncoder().encode(JSON.stringify(STORE));
  if(typeof CompressionStream === 'function'){ try{ return 'ROBI1z.' + b64(await viaStream(raw, new CompressionStream('gzip'))); }catch(e){} }
  return 'ROBI1.' + b64(raw);
}
/* limits for a pasted code: unpacked data up to ~2 MB (years of play for a whole family; the code itself is far shorter),
   up to 60 players, of whom 12 move at a time */
const XFER_RAW = 2e6, XFER_ALL = 60, XFER_MAX = 12, PID_OK = /^p[a-z0-9]{4,30}$/;
/* the profile fields the game uses: anything else in a pasted code is dropped */
const PKEYS = new Set(Object.keys(newProfile()).concat('pets','fav','slime','crea','lessonCount','doubleLeft','seriesDone','rate','visits','lastSubj','matchDay','teamBonus','shelfBonus','cardsV2','tips','gold','league','teach','eng','pause','sent','flow'));
async function unzipCapped(u8){        // stops as soon as the unpacked data passes the limit (a tiny code can unpack to gigabytes)
  const rd = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip')).getReader(), parts = []; let n = 0;
  for(;;){ const r = await rd.read(); if(r.done) break; n += r.value.length; if(n > XFER_RAW){ rd.cancel().catch(()=>{}); throw new Error('too big'); } parts.push(r.value); }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
async function readProgressCode(code){
  const t = String(code||''); if(t.length > XFER_RAW * 1.4) throw new Error('too big');      // longer than an unpacked code of 2 MB
  const m = t.replace(/\s+/g,'').match(/ROBI1(z?)\.([A-Za-z0-9+/=]+)/);
  if(!m) throw new Error('not a code');
  let u8 = unb64(m[2]);
  if(m[1]) u8 = await unzipCapped(u8);
  if(u8.length > XFER_RAW) throw new Error('too big');
  return checkProgress(JSON.parse(new TextDecoder().decode(u8), noProto));
}
/* the shape of a pasted code: plain-object players with safe, distinct ids, and nothing that could unlock paid content */
function checkProgress(o){
  if(!isObj(o) || !Array.isArray(o.profiles) || !o.profiles.length || !o.profiles.every(isObj)) throw new Error('no players');
  if(o.profiles.length > XFER_ALL) throw new Error('too many');
  const PAID = ['full','paid','ent','legacy'], seen = new Set();
  PAID.forEach(k=>delete o[k]);
  o.profiles.forEach(p=>{
    Object.keys(p).forEach(k=>{ if(!PKEYS.has(k)) delete p[k]; });      // paid flags too: nothing in a code unlocks paid content
    p.name = cleanText(p.name, NAME_MAX) || (p.gender==='f' ? 'שחקנית' : 'שחקן');    // the pick list shows the name it will import
    if(typeof p.id !== 'string' || !PID_OK.test(p.id) || seen.has(p.id)){ const old = p.id; p.id = newId(); if(o.cur===old && !seen.has(old)) o.cur = p.id; }
    seen.add(p.id);
  });
  if(!seen.has(o.cur)) o.cur = o.profiles[0].id;
  return o;
}
/* one child on two devices: a code or a backup of a child who is here is joined to them, field by field. Nothing goes down and nothing is
   lost: the higher number, both lists, every finished stage. What can only be one thing (the name, the grade, the settings, the look, the slime on
   the table) comes from the copy with the later lesson, and on the same day from the one that won more stars, or from this device. An earlier copy
   of the child as they are here (their own old code) changes none of it, and gives nothing that was spent since */
function joinVal(a, b){
  if(b === undefined || b === null) return a; if(a === undefined || a === null) return b;
  if(typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if(typeof a === 'boolean' && typeof b === 'boolean') return a || b;
  if(Array.isArray(a) && Array.isArray(b)) return a.concat(b).every(x=>typeof x === 'number') ? (a.length < b.length ? b : a).map((x, i)=>Math.max(+a[i]||0, +b[i]||0))
    : a.concat(b.filter(x=>{ const s = JSON.stringify(x); return !a.some(y=>JSON.stringify(y) === s); }));
  if(isObj(a) && isObj(b)){ const o = {}; Object.keys(a).concat(Object.keys(b)).forEach(k=>{ if(k !== '__proto__' && !hasKey(o, k)) o[k] = joinVal(hasKey(a, k) ? a[k] : undefined, hasKey(b, k) ? b[k] : undefined); }); return o; }
  return a;
}
/* is x an earlier copy of y? All that was played in it (the stars ever won, the lessons and minutes of every day, the finished stages) is in y too */
const within = (x, y) => typeof x === 'number' ? x <= (+y||0) : x && typeof x === 'object' ? Object.keys(x).every(k=>within(x[k], y && typeof y === 'object' && hasKey(y, k) ? y[k] : undefined)) : !x || x === y;
const playedIn = p => [p.total, p.lessonCount||0, p.done, p.math.done, Object.fromEntries(Object.entries(p.days).map(([k, d])=>[k, [d.lessons, d.ms, d.lm||0, d.app||0]]))];
function joinKid(here, inc){
  // the stars a lesson closed with the page still owes are given in both copies first: joined later, or twice, they would be given again
  [here, inc] = [here, inc].map(x=>{ x = Object.assign({}, x); if(x.pause) x.pause = x.pause.map(l=>Object.assign({}, l)); owedStars(x); return x; });
  // (the last day with a lesson: a day is written as soon as the home screen opens, and a parent opens it to copy the code)
  const own = within(playedIn(inc), playedIn(here)), last = p=>Object.keys(p.days).filter(k=>p.days[k].lessons || p.days[k].lm).sort().pop() || '', at = last(here), to = last(inc);
  const mine = own || at > to || (at === to && here.total >= inc.total), a = mine ? here : inc, b = mine ? inc : here;
  const p = joinVal(a, b), one = (o, x, y, ks)=>ks.forEach(k=>{ if(isObj(x) && hasKey(x, k)) o[k] = x[k]; else if(isObj(y) && hasKey(y, k)) o[k] = y[k]; });
  one(p, a, b, ['name','gender','grade','settings','color','hat','face','view','fav','lastSubj','pet','rawSave','flow']);
  p.id = inc.id; p.created = Math.min(here.created, inc.created);
  if(a.matchDay && b.matchDay) p.matchDay = a.matchDay > b.matchDay ? a.matchDay : b.matchDay;
  // a word, a sentence or a skill: the record that got further, whole (its next review goes with it, and the level its next lesson starts at); of the counts, the higher
  const rec = (o, x, y)=>Object.keys(o).forEach(k=>{ const u = x[k], v = y[k]; if(!isObj(u) || !isObj(v)) return;
    const w = v.s > u.s || (v.s === u.s && v.up > u.up) ? v : u, r = o[k] = Object.assign({ lv:w===v ? u.lv : v.lv }, w); ['n','ok','m'].forEach(f=>{ r[f] = Math.max(u[f]||0, v[f]||0); }); });
  rec(p.words, a.words, b.words); rec(p.math.skills, a.math.skills, b.math.skills); rec(p.sent||{}, a.sent||{}, b.sent||{});
  // lessons left in the middle: the newest of each stage. Not one that the other copy has finished since; a review, only from the later copy
  const did = (x, id)=>!!(x.done[id] || x.math.done[id]), left = x=>(x.pause||[]).filter(l=>isRev(l.id) ? x===a : did(x, l.id) || !did(p, l.id));
  if(p.pause) p.pause = left(a).concat(left(b)).sort((x, y)=>y.at - x.at);
  // the creatures at home: one of each kind, with the most growth; the one beside Robi stays
  const pets = {}; [a.pet].concat(b.pet, a.pets, b.pets).forEach(x=>{ if(isObj(x)) pets[x.type] = Object.assign({}, x, { xp:Math.max(+x.xp||0, pets[x.type] ? pets[x.type].xp : 0) }); });
  p.pet = a.pet || b.pet ? pets[(a.pet || b.pet).type] : null; p.pets = Object.values(pets).filter(x=>x !== p.pet);
  // the English level is one record: the further one. When a gold stage was first finished: the earlier day
  const far = e=>isObj(e) ? e.lv*100 + e.sk*2 + (e.pl === 1 ? 1 : 0) : -1; if(a.eng || b.eng) p.eng = far(b.eng) > far(a.eng) ? b.eng : a.eng;
  if(a.gold && b.gold) Object.keys(p.gold.at).forEach(k=>{ if(a.gold.at[k] && b.gold.at[k]) p.gold.at[k] = Math.min(a.gold.at[k], b.gold.at[k]); });
  if(isObj(a.slime) && isObj(b.slime)){ p.slime.cur = a.slime.cur;
    ['shelf','made'].forEach(k=>{ p.slime[k] = joinVal(here.slime[k], inc.slime[k]); }); }      // the shelves: what is on this device's stays first (an older version keeps the first 6)
  // a creature grows with the lessons since it joined, and crea keeps the lesson it joined at (a lower number is an older creature): the older of the two
  const age = (x, id)=>isObj(x.crea) && hasKey(x.crea, id) ? (x.lessonCount||0) - x.crea[id] : 0;
  if(p.crea) Object.keys(p.crea).forEach(id=>{ p.crea[id] = Math.max(0, (p.lessonCount||0) - Math.max(age(a, id), age(b, id))); });
  if(own){ ['stars','power','doubleLeft'].forEach(k=>{ if(hasKey(here, k)) p[k] = here[k]; else delete p[k]; });
    if(p.slime && isObj(here.slime)) p.slime.jar = here.slime.jar; }
  return fixProfile(JSON.parse(JSON.stringify(p), noProto));
}
const nameOf = x => (x.name||'').trim();
/* which player here is each player of a code (ps: all of it, ticked or not)? The same id, for all of them first. Then the same name: only for one
   who is not here by id, and only with a player here whose id is not in the code, who is somebody else there. Each player here once, those whose
   grades fit first, so two players in one code never join each other. Gives a Map: the id in the code -> the player here.
   A name alone does not say it is the same child (a cousin, a friend): the list asks (xferPick), and joinsHere keeps the pairs that do join: by the
   answer (said: {id: true, the same child, or false}), else by the grades: the same or next to it, and for a name nobody typed only the same */
const NO_NAME = /^(שחקן( 1)?|שחקנית)$/;
const gradeFits = (x, p) => Math.abs(x.grade - (p.grade|0 || 2)) <= (NO_NAME.test(nameOf(p)) ? 0 : 1);
function samePlayers(ps){
  const m = new Map(), left = STORE.profiles.filter(x=>!ps.some(p=>p.id===x.id));
  ps.forEach(p=>{ const x = STORE.profiles.find(x=>x.id===p.id); if(x) m.set(p.id, x); });
  [gradeFits, ()=>true].forEach(ok=>ps.forEach(p=>{ const n = nameOf(p); if(!n || m.has(p.id)) return; const i = left.findIndex(x=>nameOf(x)===n && ok(x, p)); if(i >= 0) m.set(p.id, left.splice(i, 1)[0]); }));
  return m;
}
function joinsHere(ps, said){
  const m = samePlayers(ps); ps.forEach(p=>{ const x = m.get(p.id); if(x && x.id !== p.id && !(said && hasKey(said, p.id) ? said[p.id] : gradeFits(x, p))) m.delete(p.id); });
  return m;
}
const sameKid = (a, b) => { const flat = o => JSON.stringify(o, (k, v)=>isObj(v) ? Object.fromEntries(Object.keys(v).sort().map(q=>[q, v[q]])) : v); return flat(a) === flat(b); };
/* players from the code are added (up to 12 at a time); a player who is here already (joinsHere) is joined with the one from the code (joinKid),
   so an import never lowers or deletes anyone. The player as they were before goes to the bin, unless the code brought nothing new.
   Nothing changes when the device has no room for them (throws 'no room'). */
function mergeProgress(o, ids, said){
  checkProgress(o);
  const incoming = o.profiles.filter(p=>!ids || ids.includes(p.id)).slice(0, XFER_MAX).map(fixProfile);
  incoming.forEach(p=>{ try{ migrateCards(p); }catch(e){} });
  const list = STORE.profiles.slice(), same = joinsHere(o.profiles, said), before = [STORE.profiles, STORE.cur, S], copies = [], now = [];
  incoming.forEach(p=>{ const x = same.get(p.id); if(!x){ list.push(p); now.push(p); return; }
    const j = joinKid(x, p); if(x.id !== p.id || !sameKid(j, fixProfile(JSON.parse(JSON.stringify(x), noProto)))) copies.push([x, p.id]);
    list[list.indexOf(x)] = j; now.push(j); });
  const cur = now.find(p=>p.id===o.cur) || now[0];
  STORE.profiles = list; STORE.cur = cur.id; S = cur;
  if(!save(true)){ [STORE.profiles, STORE.cur, S] = before; save(true); throw new Error('no room'); }
  copies.forEach(([x, to])=>toBin(x, 'join', to));
  return now;
}
/* the code, copied inside the tap: Safari refuses a copy that comes after a wait, so there it gets the promise of the text at once. out: a text
   box with the code, for a copy by hand when this fails (false) */
async function copyCode(out){
  const code = progressCode(); let ok = false;
  if(IOS && window.ClipboardItem) try{ await navigator.clipboard.write([new ClipboardItem({ 'text/plain':code.then(c=>new Blob([c], {type:'text/plain'})) })]); ok = true; }catch(e){}
  out.value = await code; out.hidden = false; if(ok) return true;
  out.focus(); out.select();
  try{ await navigator.clipboard.writeText(out.value); return true; }catch(e){ try{ return document.execCommand('copy'); }catch(e2){ return false; } }
}
/* the copy / paste box; withCopy=false shows only the paste part (on the first screen of a new device). home: the game has just been opened from
   the home screen of an iPhone or iPad, where it does not see what was played in Safari */
function transferBox(el, withCopy, home){
  const pasteBox = `<p class="note">הדביקו רק קוד שהעתקתם בעצמכם.</p><textarea class="xcode" data-x="in" placeholder="כאן מדביקים את הקוד" aria-label="הדבקת קוד התקדמות"></textarea>
    <div class="row"><button class="btn btn-ghost" type="button" data-x="paste">הדבקה</button><button class="btn btn-go" type="button" data-x="get">קבלת ההתקדמות</button></div>
    ${withCopy ? '' : '<button class="linkbtn" type="button" data-x="file">יש לי קובץ גיבוי</button>'}<div data-x="m2" aria-live="polite"></div>`;
  el.innerHTML = withCopy ? `<p class="xlead">מעבירים את כל השחקנים, הכוכבים, הקלפים והשלבים למכשיר אחר, בלי להתחיל מאפס. השחקנים כאן לא נמחקים.</p>
    <section class="xpart"><h4 class="xh">במכשיר הזה (הישן)</h4><ol class="xsteps">
      <li><b>מעתיקים את הקוד:</b><button class="btn btn-sun" type="button" data-x="copy">העתקת קוד</button>
        <textarea class="xcode" data-x="out" readonly hidden aria-label="קוד ההתקדמות"></textarea><p class="note" data-x="m1" aria-live="polite"></p></li>
      <li><b>עוברים לטלפון או לאייפד אחר?</b> שולחים לעצמכם את הקוד:
        <div class="row xshare" data-x="share" hidden><a class="btn btn-ghost" data-x="wa" target="_blank" rel="noopener">שליחה בוואטסאפ</a><a class="btn btn-ghost" data-x="mail">שליחה במייל</a></div>
        <small>באותו מכשיר, למשל מהאתר לאפליקציה? לא צריך לשלוח, הקוד כבר מועתק.</small></li>
    </ol></section>
    <section class="xpart"><h4 class="xh">במכשיר החדש</h4><ol class="xsteps" start="3">
      <li>מתקינים ופותחים את <b>רובי מלמד</b>.</li>
      <li>במסך הפתיחה, מתחת לשחקנים, לוחצים <b>"עוברים ממכשיר אחר?"</b></li>
      <li>אם שלחתם את הקוד בהודעה: פותחים אותה, לחיצה ארוכה עליה, ובוחרים <b>"העתק"</b>.</li>
      <li>לוחצים <b>"הדבקה"</b> ואז <b>"קבלת ההתקדמות"</b>.</li>
      <li>מסמנים את מי להעביר ולוחצים <b>"להעביר"</b>. זהו!</li>
    </ol></section>
    <h4 class="xh">קבלת התקדמות לכאן, ממכשיר אחר</h4>${pasteBox}`
  : home ? `<p class="xlead">כאן המשחק מתחיל ריק, גם אם כבר שיחקתם בספארי. מדביקים את הקוד, וכל השחקנים עוברים לכאן עם הכוכבים, הקלפים והשלבים.</p>
    <ol class="xsteps">
      <li><b>עוד לא העתקתם?</b> פותחים את רובי בספארי ונכנסים לשחקן. לוחצים למעלה על <b>"הורים"</b>, ואז <b>"גיבוי ומעבר"</b> ו<b>"העתקת קוד"</b>.</li>
      <li><b>כאן:</b> לוחצים <b>"הדבקה"</b> ואז <b>"קבלת ההתקדמות"</b>.</li>
    </ol>${pasteBox}`
  : `<p class="xlead">מעבירים לכאן את השחקנים מהמכשיר הקודם, עם כל הכוכבים, הקלפים והשלבים.</p>
    <ol class="xsteps">
      <li><b>במכשיר הקודם:</b> פותחים את רובי ונכנסים לשחקן. לוחצים למעלה על <b>"הורים"</b>, ואז <b>"גיבוי ומעבר"</b> (בגרסה ישנה: "עוברים מכשיר") ו<b>"העתקת קוד"</b>.</li>
      <li><b>אם זה מכשיר אחר:</b> שולחים לעצמכם את הקוד בכפתור "שליחה בוואטסאפ" או "שליחה במייל". כאן פותחים את ההודעה, לחיצה ארוכה עליה, ובוחרים <b>"העתק"</b>.</li>
      <li><b>כאן:</b> לוחצים <b>"הדבקה"</b> ואז <b>"קבלת ההתקדמות"</b>, ובוחרים את מי להעביר.</li>
    </ol>${pasteBox}`;
  const q = k => el.querySelector(`[data-x="${k}"]`);
  if(withCopy) q('copy').onclick = async ()=>{
    SFX.tap(); const out = q('out'), m = q('m1'), ok = await copyCode(out);
    m.textContent = ok ? 'הקוד הועתק ✓' : 'לא הצלחתי להעתיק לבד. לחיצה ארוכה על הקוד בתיבה, "בחר הכול", ואז "העתק".';
    q('wa').href = 'https://wa.me/?text=' + encodeURIComponent('הקוד להעברת ההתקדמות ברובי מלמד:\n' + out.value);
    q('mail').href = 'mailto:?subject=' + encodeURIComponent('קוד העברה לרובי מלמד') + '&body=' + encodeURIComponent(out.value);
    q('share').hidden = false; [q('wa'), q('mail')].forEach(a=>a.onclick = ()=>careSet({at:Date.now()}));      // the code outside the device is a backup too
  };
  const fb = q('file'); if(fb) fb.onclick = ()=>openBackup(q('m2'));
  q('paste').onclick = async ()=>{
    try{ const t = await navigator.clipboard.readText(); if(t && t.trim()){ q('in').value = t; SFX.pop(); return; } }catch(e){}
    q('in').focus(); toastLite('לחיצה ארוכה בתיבה, ואז "הדבק"');
  };
  q('get').onclick = ()=>xferPick(q('m2'), q('in').value);
}
/* a code (or a backup file, its text) is read into m: who is in it, a tick for each, and "להעביר" */
async function xferPick(m, text, file){
  const q = k => m.querySelector(`[data-x="${k}"]`); let o;
  try{ o = await readProgressCode(text); }catch(e){ SFX.soft();
    m.innerHTML = `<p class="note">${e.message==='too big' ? 'הקוד הזה גדול מדי, ואי אפשר להעביר אותו כאן. כתבו לנו ונעזור: <span class="en">robiteachesenglish@gmail.com</span>'
      : e.message==='too many' ? `בקוד הזה יש יותר מ־${XFER_ALL} שחקנים, ואי אפשר להעביר אותו כאן. כתבו לנו ונעזור: <span class="en">robiteachesenglish@gmail.com</span>`
      : file ? 'זה לא נראה כמו קובץ גיבוי של רובי. כדאי לבחור קובץ אחר.' : 'זה לא נראה כמו קוד התקדמות. כדאי להעתיק אותו שוב, את כל הקוד.'}</p>`; return; }
  const all = samePlayers(o.profiles), many = o.profiles.length > XFER_MAX, said = {};
  // the same name with another id: one child on two devices, or two children? The parent says; the first answer is by the grades
  const who = (p, x) => { const her = p.gender==='f', b = (v, t, s)=>`<button type="button" data-v="${v ? 1 : ''}" class="${said[p.id]===v ? 'on' : ''}">${t}<small>${s}</small></button>`; said[p.id] = gradeFits(x, p);
    return `<div class="xsame" data-same="${esc(p.id)}"><p>כבר יש כאן ${esc(x.name)}, כיתה ${GRADES[x.grade-1]||''} · ⭐ ${+x.stars||0}. ${her ? 'זו אותה ילדה?' : 'זה אותו ילד?'}</p>
      <div class="seg">${b(true, her ? 'אותה ילדה' : 'אותו ילד', 'ההתקדמות תצטרף, ושום דבר לא יורד')}${b(false, her ? 'ילדה אחרת' : 'ילד אחר', 'פרופיל נוסף באותו שם')}</div></div>`; };
  m.innerHTML = `<p class="note">את מי להעביר לכאן? אפשר להוריד את הסימון ממי שלא צריך.${many ? ` מעבירים עד ${XFER_MAX} שחקנים בכל פעם. את השאר מעבירים אחר כך עם אותו קוד.` : ''}</p>
    <div class="xpick">${o.profiles.map((p,i)=>{ const x = all.get(p.id); return `<label class="setrow"><span><b>${esc(p.name||'שחקן')}</b><small>כיתה ${GRADES[(p.grade||1)-1]||''} · ⭐ ${+p.stars||0}${x && x.id===p.id?' · כבר כאן: ההתקדמות תצטרף, ושום דבר לא יורד':''}</small></span><input type="checkbox" data-pid="${esc(p.id)}" ${i<XFER_MAX?'checked':''}></label>${x && x.id!==p.id ? who(p, x) : ''}`; }).join('')}</div>
    <div class="row"><button class="btn btn-go" type="button" data-x="yes">להעביר</button><button class="btn btn-ghost" type="button" data-x="no">ביטול</button></div>`;
  q('no').onclick = ()=>{ m.innerHTML = ''; };
  m.querySelectorAll('.xsame').forEach(e=>e.querySelectorAll('button').forEach(b=>b.onclick = ()=>{ SFX.tap(); said[e.dataset.same] = !!b.dataset.v; e.querySelectorAll('button').forEach(c=>c.classList.toggle('on', c===b)); }));
  q('yes').onclick = ()=>{
    const ids = [...m.querySelectorAll('[data-pid]')].filter(c=>c.checked).map(c=>c.dataset.pid);
    if(!ids.length){ SFX.soft(); toastLite('לא סימנתם אף שחקן'); return; }
    if(ids.length > XFER_MAX){ SFX.soft(); toastLite(`אפשר לסמן עד ${XFER_MAX} שחקנים בכל פעם`); return; }
    /* the free part's room counts new children only: a code that only brings children already here always goes in,
       also on a device that has more children than the free part (added in the closed test, or before the free part existed) */
    const joins = joinsHere(o.profiles, said), adds = ids.filter(id=>!joins.has(id)).length;
    if(!isFull() && adds > 0 && STORE.profiles.length + adds > FREE_KIDS){ SFX.soft(); toastLite(`במשחק החינמי יש מקום ל${FREE_KIDS===1 ? 'ילד אחד' : heCount(FREE_KIDS, 'ילד', 'ילדים')}. במשחק המלא אפשר להעביר את כולם.`); return; }
    try{ mergeProgress(o, ids, said); }catch(e){ SFX.soft(); toastLite(e.message==='no room' ? 'אין מספיק מקום במכשיר בשביל השחקנים האלה' : 'משהו השתבש. כדאי להעתיק את הקוד שוב.'); return; }
    SFX.win(); confetti(40); toastLite('ההתקדמות הועברה!'); setTimeout(splash, 900); };
}
function splash(){
  clearFx(); L=null;
  const ps = STORE.profiles;
  app.innerHTML = `<div class="splash pad${ps.length>2?' some many':ps.length>1?' some':''}">
    ${robiSVG('bob', ps[0]&&ps[0].color)}
    <h1>רובי<small><span class="en">English</span> · חשבון</small></h1>
    ${ps.length ? '<p>מי משחק היום?</p>' : '<p>היי! אני רובי, רובוט מהחלל 🚀 נלמד ביחד אנגלית וחשבון?</p>'}
    <div class="plist" id="plist"></div>
  </div>`;
  const list = document.getElementById('plist');
  ps.forEach(p=>{
    const b = h('button','pbtn', `${robiSVG('', p.color, p.hat, p.face)}<span><b>${esc(p.name||'שחקן')}</b><small>כיתה ${GRADES[p.grade-1]||''} · ${starPrice(+p.stars||0)}</small></span>`);
    b.onclick = ()=>enterProfile(p);
    list.appendChild(b);
  });
  const add = h('button','btn '+(ps.length?'btn-ghost':'btn-go'), ps.length ? '➕ ילד/ה חדש/ה' : 'יאללה, מתחילים! 🚀');
  add.onclick = ()=>{ ac(); SFX.tap(); profileForm(); };
  // opened from the home screen of an iPhone or iPad with nobody here: the players of Safari stay in Safari, so the way in is a big button
  const home = IOS && STANDALONE && !ps.length;
  const imp = saf => { const b = saf ? h('button','btn btn-sun','שיחקתם כבר בספארי?<small>מדביקים פה את הקוד</small>') : h('button','linkbtn','עוברים ממכשיר אחר?');
    b.onclick = ()=>{ SFX.tap(); const o = h('div','overlay pad', '<h2>עוברים '+(saf ? 'מספארי' : 'מכשיר')+'</h2><div class="xbox"></div><button class="btn btn-ghost" type="button" id="x-close">סגירה</button>');
      app.appendChild(o); transferBox(o.querySelector('.xbox'), false, saf); o.querySelector('#x-close').onclick = ()=>o.remove(); }; return b; };
  list.append(...(home ? [imp(true)] : []), add, imp(false));      // (the link too: the instructions on another phone or tablet, transferBox, name it)
  if(!ps.length && typeof binSheet==='function' && binList().length){ const back = h('button','linkbtn','נמחק פרופיל בטעות? אפשר לשחזר'); back.onclick = ()=>{ SFX.tap(); binSheet(); }; list.appendChild(back); }
  openNewer();
}
function enterProfile(p){
  ac(); SFX.tap();
  actTick(); ACT = null;      // the last child's time ends here
  S = p; STORE.cur = p.id; const owed = owedStars(); save(); clockTo(p.id); askToKeep();
  // start loading this child's voice, one file after another as the game opens (they would share a slow connection): the tour's Hebrew
  // if it is still due, then the rest of the Hebrew, then the English at the child's speed
  const tour = heTourDue(p) && Promise.race([heFetch('t'), wait(20000)]);      // a stuck download doesn't hold up the next
  const en = ()=>voicePack(voiceSpeed(p.settings.rate)).catch(()=>{});
  (tour || Promise.resolve()).then(()=>p.settings.heAudio ? heFetch('c').then(en) : en().then(()=>heFetch('c')));      // no Hebrew read aloud: the English comes first
  // while the tour's Hebrew is still loading on the web, a device with an English voice says the greeting itself (the recording would load now)
  Promise.race([tour && !NATIVE && !VOICE.ready.t && VOICE.packs.t && (voice || (pickVoices(), voice)) ? deviceSpeak('Hello!', 'en') : say('Hello!'), wait(1500)]);
  hub(); if(owed) toastLite(`${owed===1 ? 'כוכב אחד מהשיעור הקודם נשמר' : heStars(owed) + ' מהשיעור הקודם נשמרו'}!`);
}
/* the free part has room for FREE_KIDS children: a new one waits for the full game (a parent unlocks it in the parents' zone) */
function kidsFull(){ return !isFull() && STORE.profiles.length >= FREE_KIDS; }
function kidsSheet(){
  SFX.soft();
  const o = h('div','overlay pad goldsheet paidsheet', `<div class="goldcard" role="dialog" aria-modal="true"><div class="goldicon">👨‍👩‍👧</div><h2>עוד ילד?</h2>
    <p>במשחק החינמי משחק ${heCount(FREE_KIDS, 'ילד', 'ילדים')}. במשחק המלא אפשר להוסיף כמה ילדים שרוצים, ולכל אחד יש התקדמות משלו.</p>
    <p class="note">את המשחק המלא פותחים ההורים, באזור ההורים.</p>
    <div class="row"><button class="btn btn-go" id="kOk">הבנתי</button><button class="btn btn-ghost" id="kPar">לאזור ההורים</button></div></div>`);
  app.appendChild(o);
  o.querySelector('#kOk').onclick = ()=>{ SFX.tap(); o.remove(); };
  o.querySelector('#kPar').onclick = ()=>{ SFX.tap(); o.remove(); if(S){ PSEC = 'full'; parentGate(true); } };
  if(!S) o.querySelector('#kPar').remove();      // no child chosen yet: the parents' zone opens from a child's home screen
}
function profileForm(edit){
  const p = edit || null;
  if(!p && kidsFull()){ kidsSheet(); return; }
  const o = h('div','overlay pad', `<h2>${p?'עריכת פרופיל':'מי ישחק עם רובי?'}</h2>
    <form class="form pform" id="pf">
      <label for="pname">שם</label><input id="pname" maxlength="16" autocomplete="off" value="${p?esc(p.name):''}" placeholder="למשל: נועה">
      <label>בן או בת?</label><div class="seg" id="pg"><button type="button" data-v="m">בן</button><button type="button" data-v="f">בת</button></div>
      <label>כיתה</label><div class="seg" id="pgr">${GRADES.map((g,i)=>`<button type="button" data-v="${i+1}">${g}</button>`).join('')}</div>
      <label>מה הכי אוהבים?</label><div class="seg wrap" id="pfav">${FAVS.map(f=>`<button type="button" data-v="${f.id}">${f.e} ${f.name}</button>`).join('')}</div>
      <p class="note" id="pmiss" role="alert" hidden></p>
      <div class="row"><button class="btn btn-go" type="submit">${p?'שמירה':'יאללה! 🚀'}</button><button class="btn btn-ghost" type="button" id="pcancel">ביטול</button></div>
    </form>`);
  app.appendChild(o);
  // a new child: boy or girl, and the grade, are not chosen in advance. They decide how Robi speaks to the child and what the maths is
  let gender = p?p.gender:'', grade = p?p.grade:0, fav = p&&p.fav || 'ball';
  const go = o.querySelector('[type=submit]'), miss = o.querySelector('#pmiss'), ready = () => { go.classList.toggle('wait', !gender || !grade); if(gender && grade) miss.hidden = true; };
  const segs = (id, val, set) => { const el=o.querySelector(id); const upd=()=>el.querySelectorAll('button').forEach(b=>b.classList.toggle('on', b.dataset.v==String(val()))); el.querySelectorAll('button').forEach(b=>b.onclick=()=>{ set(b.dataset.v); SFX.tap(); upd(); ready(); }); upd(); };
  ready(); segs('#pg', ()=>gender, v=>gender=v); segs('#pgr', ()=>grade, v=>grade=+v); segs('#pfav', ()=>fav, v=>fav=v);
  o.querySelector('#pcancel').onclick = ()=>o.remove();
  o.querySelector('#pf').onsubmit = e=>{
    e.preventDefault();
    if(!gender || !grade){      // what is missing is said and shaken
      SFX.soft(); miss.textContent = !gender && !grade ? 'עוד רגע: בוחרים בן או בת, ואיזו כיתה' : !gender ? 'עוד רגע: בוחרים בן או בת' : 'עוד רגע: בוחרים כיתה'; miss.hidden = false;
      [['#pg', gender], ['#pgr', grade]].forEach(([id, v])=>{ const r = o.querySelector(id); r.classList.remove('miss'); if(!v){ void r.offsetWidth; r.classList.add('miss'); } });
      o.querySelector('.seg.miss').scrollIntoView({ block:'nearest' }); return; }
    const name = cleanText(o.querySelector('#pname').value, NAME_MAX) || (gender==='f'?'שחקנית':'שחקן');   // same rule as a loaded name (typing stops at 16)
    if(p){ p.name=name; p.gender=gender; p.grade=grade; p.fav=fav;
      // a grade corrected before any English was played: the level the form gave follows it (none below grade 3). Anything else stays as it is
      const e = isObj(p.eng) ? p.eng : null;
      if(e && e.by==='new' && e.pl===0 && !enLevels().some(k=>levelPath(k).some(n=>p.done[n.id]))){ if(grade<3) delete p.eng; else e.lv = gradeLevel(grade); }
      save(); o.remove(); if(typeof parents==='function' && document.querySelector('.parents')) parents(p.id); return; }
    const used = STORE.profiles.map(x=>x.color);
    const color = ['blue','green','pink','purple','yellow','red'].find(c=>!used.includes(c)) || 'blue';
    // a new child gets Robi's tour and first-time explanations (tips, tour.js), and hears the Hebrew instructions (a parent can turn it off)
    // in grade 3 and up, Robi's tower waits for the first visit to English (english-levels.js placeDue); below it, no level at all (no key)
    const np = newProfile({ name, gender, grade, color, fav, tips:{v143:true}, settings:Object.assign(newProfile().settings, { heAudio: true }),
      owned:{ color:[color,'blue'], hat:['none'], face:['none'], ship:[], view:['earth'] }, ...(grade>=3 ? { eng:{ lv:gradeLevel(grade), sk:0, pl:0, by:'new' } } : {}) });
    STORE.profiles.push(np); save(); o.remove(); enterProfile(np);
  };
}
function hud(){
  const lessons = Math.min(3, dayRec().lessons);
  return `<div class="hud pad">
    <button class="me" id="b-prof" aria-label="החלפת שחקן"><i>${robiSVG('', S.color, S.hat, S.face)}</i><span>${esc(S.name||'')}</span></button>
    <div class="sp"></div>
    <button class="energy" id="b-energy" type="button" aria-label="${lessons} שיעורים מתוך 3 היום"><i class="nub"></i>${[0,1,2].map(i=>`<b class="${i<lessons?'on':''}"></b>`).join('')}</button>
    <div class="pill">${ICON.star}<span>${+S.stars||0}</span></div>
    <button class="parbtn" id="b-parent" aria-label="אזור הורים">${ICON.parents}<span>הורים</span></button>
  </div>`;
}
/* the next lesson to suggest: the yellow card is always one card, and what it opens is chosen here, in this order:
   0. a lesson of that subject left in the middle, which goes on from its place (halfDone);
   1. a review, when it is needed (REAL_WORDS words and sentences or REAL_SKILLS maths topics are due) and REVIEW_GAP lessons were finished since the
      last one: so never two in a row, and one lesson in three at most;
   2. the next new stage of the subject the child played last (Robi's tower first, while it is due);
   3. that subject's level finished: a gold stage that is ready (unless the last lesson was one too), a stage behind the child's English level that
      still has unknown words (enBelow), the other subject, next year's maths, any gold stage, and at the very end a review or the weakest stage again.
   In the full game there is always a card. In the free part 3 leads to free stages only, and with none left the card is a review that is needed, one
   after another day by day (no new lessons are left to come between them, but never two in a row on one day). With nothing to review there is no
   card: the home screen shows the one that leads to the gold crowns (#h-free) */
function nextStep(){
  const lv = roadLv(), P = levelPath(lv), ci = currentIndex(lv), g = S.grade, f = isObj(S.flow) ? S.flow : {}, maths = S.lastSubj==='ma', tower = placeDue();
  const words = () => tower ? 0 : dueWords().length + dueSents().length, plays = y => y<=6 && mathPath(y).some(n=>S.math.done[n.id]);
  const mix = () => { const y = [g, g+1].find(y=>(y===g || plays(y)) && mathDue(y).length>=REAL_SKILLS); return y ? stepCard({ id:'mix-'+y, kind:'mmix', grade:y, skills:mathDue(y), card:true }) : null; };
  const review = min => words()>=min ? stepCard({ id:'review', kind:'review', card:true }) : null, rested = f.n==null || f.n>=REVIEW_GAP;
  // a lesson left in the middle goes on first, while the child stays with its subject
  const mid = halfDone(maths, tower, rested); if(mid) return mid;
  const rev = rested && (maths ? mix() || review(REAL_WORDS) : review(REAL_WORDS) || mix()); if(rev) return rev;
  const en = tower ? PLACE_NODE : ci < P.length && freeStage(P[ci]) ? P[ci] : null, ma = mathNext(g);
  if(maths ? ma : en) return stepCard(maths ? ma : en);
  const year = () => { for(let y = g+1; y<=6; y++){ const n = mathNext(y); if(n && freeStage(n)) return n; } return null; };
  const gold = subj => { const ns = subj==='ma' ? mathPath(g) : roadNodes().map(x=>x.n), D = subj==='ma' ? S.math.done : S.done, gm = goldMarks(ns.map(n=>({ id:n.id, done:!!D[n.id] })));
    const n = ns.find(n=>gm[n.id]==='open' && !replays(n.id)); return n ? stepCard(n, 'gold') : null; };
  const crown = isFull() && f.k!=='gold' && f.k!=='again' && gold(maths ? 'ma' : 'en'); if(crown) return crown;
  const next = maths ? plays(g+1) && year() || en || enBelow() : enBelow() || ma; if(next) return stepCard(next);
  if(!isFull()) return f.n===0 && f.d===today() ? null : halfDone(maths, tower, true) || (maths ? mix() || review(REAL_WORDS) : review(REAL_WORDS) || mix());      // (n 0: the last lesson was a review, on the day d)
  const y = year(); if(y) return stepCard(y);
  const more = gold('en') || gold('ma') || rested && known().length + knownSents().length>=3 && !tower && review(0); if(more) return more;
  // everything is done: again, the stage played least today, then the one with the fewest stars, then the most advanced one (of the subject played last)
  const oe = roadNodes().map(x=>x.n).filter(n=>S.done[n.id] && !tooEasy(n)), om = mathPath(g).filter(n=>S.math.done[n.id]);
  const old = (maths ? oe.concat(om) : om.concat(oe)).map((n, i)=>[replays(n.id), (S.rate||{})[n.id]||0, -i, n]);
  return old.length ? stepCard(old.sort((a, b)=>a[0]-b[0] || a[1]-b[1] || a[2]-b[2])[0][3], 'again') : null;
}
/* the card of the last lesson left in the middle, when it can go on: a stage of the subject played last that is not done yet (a finished one, or a gold
   challenge, waits on its map), or today's review. Nothing from English while Robi's tower waits: its door opens the tower */
function halfDone(maths, tower, rested){
  for(const p of S.pause||[]){ if(!pausedAt(p.id)) continue;
    if(isRev(p.id)){ const y = +p.id.slice(4), due = y ? mathDue(y) : []; if(!rested || (y ? !due.length : tower)) continue;
      return stepCard(y ? { id:p.id, kind:'mmix', grade:y, skills:due, card:true } : { id:p.id, kind:'review', card:true }, 'on'); }
    const n = maths ? mathPath(S.grade).concat(S.grade<6 ? mathPath(S.grade+1) : []).find(n=>n.id===p.id) : tower ? null : roadNodes().map(x=>x.n).find(n=>n.id===p.id);
    if(n && !(maths ? S.math.done : S.done)[n.id] && freeStage(n)) return stepCard(n, 'on'); }
  return null;
}
/* what a child of grade 3 and up is never sent back to: level 1's first world (hello, yes, no) and the letters */
const tooEasy = n => S.grade>=3 && !n.grade && (n.kind==='abc' || !(n.lvl>1) && n.unit===0);
/* a stage behind the child's English level: the level just below first, from the first lesson with a word the child has not met */
function enBelow(){
  const met = w => w.kind==='s' ? !!sentRec(w) : !!(S.words[w.en] && S.words[w.en].s>0);
  for(let k = roadLv(); k>=1; k--){ const P = levelPath(k);
    const n = P.find(n => !S.done[n.id] && freeStage(n) && !tooEasy(n) && (n.kind==='learn' ? n.idx.some(i=>!met(unitOf(n).words[i]))
      : n.kind==='snd' ? SND[n.group].words.some(en=>!met(WORDMAP.get(en))) : n.kind==='challenge' ? P.every(x=>x.unit!==n.unit || x.kind!=='learn' || S.done[x.id]) : true));
    if(n) return n; }
  return null; }
/* the card of a stage. title and sub: what the stage is called (sub: the subject and the world or track); name and where: the same, as the home screen's
   card shows it, its big title (name) and the small line over it (where), which does not repeat the name. A card that is not simply the next stage has
   its whole small line (small) and Robi's greeting (talk): a lesson left in the middle, a review, a gold challenge (gold: it opens the gold sheet), next year's maths, a stage again */
function stepCard(n, how){
  const ma = !!n.grade, subj = ma ? 'חשבון' : 'אנגלית', c = ma ? mathCard(n) : enCard(n);
  if(how==='on') return Object.assign(c, { small:'ממשיכים מאיפה שעצרנו · '+subj, talk:'נמשיך מאיפה שעצרנו?' });
  if(n.kind==='review' || n.kind==='mmix') return Object.assign(c, { small:'מרעננים את מה שכבר למדת · '+subj, talk:'נרענן את מה שכבר למדנו?' });
  if(how==='gold') return Object.assign(c, { gold:true, chips:['👑'], small:'אתגר זהב · '+subj, talk:'ננסה אתגר זהב?' });
  if(how==='again') return Object.assign(c, { small:'משחקים שוב · '+subj, talk:'נשחק שוב?' });
  if(ma && n.grade>S.grade) return Object.assign(c, { small:`רוצה להציץ לכיתה ${GRADES[n.grade-1]}? · חשבון`, talk:`נציץ לכיתה ${GRADES[n.grade-1]}?` });
  return c;
}
function enCard(en){
  if(en.kind==='review') return { subj:'en', node:en, sub:'אנגלית · חזרה', title:'תרגול עם רובי', name:'תרגול עם רובי', where:'אנגלית · חזרה', chips:[ICON.review] };
  if(en.kind==='place') return { subj:'en', node:en, sub:'אנגלית · המגדל של רובי', title:'המגדל של רובי', name:'המגדל של רובי', where:'אנגלית', chips:['🏢'] };      // no level, no test: a climb
  const u = unitOf(en), Pn = levelPath(en.lvl||1);
  if(en.kind==='abc') return { subj:'en', node:en, sub:'אנגלית · אותיות', title:'מסע האותיות', name:'מסע האותיות', where:'אנגלית · אותיות', chips:ABC_GROUPS[en.group].map(x=>`<span class="en">${x}</span>`) };
  if(en.kind==='snd'){ const g = SND[en.group]; return { subj:'en', node:en, sub:'אנגלית · צלילים', title:g.name, name:g.name, where:'אנגלית · צלילים', chips:g.words.slice(0,3).map(w=>WORDMAP.get(w).e), pic:WORDMAP.get(g.words[0]) }; }
  if(en.kind==='story'){ const t = STORIES[en.group]; return { subj:'en', node:en, sub:'אנגלית · סיפור', title:t.he, name:t.he, where:'אנגלית · סיפור', chips:[t.icon,'📜'] }; }      // level 3
  if(en.kind==='challenge') return { subj:'en', node:en, sub:'אנגלית · '+u.name, title:'האתגר '+wOf(u), name:'האתגר '+wOf(u), where:'אנגלית', chips:['🏆'] };      // (level 3's names are questions: wOf)
  const nth = Pn.filter(p=>p.unit===en.unit && p.kind==='learn').indexOf(en) + 1;
  return { subj:'en', node:en, sub:'אנגלית · '+u.name, title:`${u.name} · שיעור ${nth}`, name:u.name, where:`אנגלית · שיעור ${nth}`,
    chips: en.lvl===3 ? [u.icon,'💬'] : en.idx.slice(0,4).map(i=>u.words[i].e), pic: en.lvl===3 ? null : u.words[en.idx[0]] };      // level 3's pictures are scenes and counts: the world's own icon
}
function mathCard(ma){
  if(ma.kind==='mmix') return { subj:'ma', node:ma, sub:'חשבון · חזרה', title:'תרגול מעורב', name:'תרגול מעורב', where:'חשבון · חזרה', chips:[ICON.review] };
  const sub = 'חשבון · ' + (ma.track==='warm' ? 'חימום' : TRACKS[ma.track].kid);      // the child's own grade, or next year's (stepCard says so)
  const title = ma.kind==='mchal' ? (ma.unit.warm ? 'אתגר החימום' : 'האתגר של '+ma.unit.name) : SK[ma.skill].name;
  return { subj:'ma', node:ma, sub, title, name:title, where:sub.split(' · ').filter(x=>!title.includes(x)).join(' · '),      // (no track the title says)
    chips:[ma.kind==='mchal' ? '🏆' : SK[ma.skill].icon] };
}
/* a door: its name, the subject's mark (abc, 123: a child who does not read yet knows the door by it) and a bar that fills as its stages are
   done. No ring and no numbers on it (a tester could not tell what the green circle was); the numbers are in its label, for screen readers */
function hubDoor(id, cls, name, mark, done, all){
  const f = Math.min(1, done / Math.max(1, all));
  return `<button class="door ${cls}" id="${id}" aria-label="${name}: ${done} מתוך ${all} שלבים"><b>${name}</b><span class="dg en" aria-hidden="true">${mark}</span>`
    + `<span class="bar" aria-hidden="true"><i style="width:${done ? Math.max(6, f * 100).toFixed(1) : 0}%"></i></span></button>`; }
/* a few of the child's own cards, drawn small (the home screen's shop button, the cards tile) */
function cardFan(){
  const mine = favSeries().flatMap(sr=>CARDS.filter(c=>c.s===sr.id && S.cards[c.id])).slice(0,3);
  const art = c => c.leg ? botSVG(c.leg) : c.sq ? squishSVG(c.sq) : c.cr ? creatureSVG(c.cr, creaStage(c.id)) : `<span class="fe">${c.e}</span>`;
  const R = ['#b9bfd6','#53d3f5','#a99bff','#ffc93c'];
  const list = mine.length ? mine : [null,null,null];
  return list.map((c,i)=>`<span class="fc" style="--r:${c?R[c.r]:'#c9c6f5'};--a:${(i-(list.length-1)/2)*14}deg">${c?art(c):'<b>?</b>'}</span>`).join('');
}
/* where Back leads from a part of the shop (a shop tab, the slime lab): to "חנות ואוספים" (shopHub, rewards.js) when the child came through it
   or moved between the parts after it, and home otherwise (Robi or the pet tapped on the home screen, a tip, the tour). The home screen
   clears it, the hub screen sets it, a move between the parts keeps it */
let shopBack = null;
const shopOut = () => (shopBack || hub)();
/* Robi has been dressed: a hat or a face bought, or a colour beyond the one the child started with (and the free blue) */
function robiDressed(){
  const o = S.owned || {}, c = Array.isArray(o.color) ? o.color : [], bought = new Set(c.slice(1));
  bought.delete('blue'); bought.delete(c[0]);
  return (o.hat || []).length > 1 || (o.face || []).length > 1 || bought.size > 0;
}
/* the continue card's title in two lines at most, on any screen: a long one first takes the picture's place, then also a smaller size
   (.fit1, .fit2). Measured, so it holds for every stage's name and every width; again when the screen turns or the font arrives */
function goFit(){
  const go = document.querySelector('.hub .go'), b = go && go.querySelector('b'); if(!b) return;
  go.classList.remove('fit1', 'fit2');
  const over = () => b.getBoundingClientRect().height > 2.5 * (parseFloat(getComputedStyle(b).lineHeight) || 28);
  if(over()) go.classList.add('fit1');
  if(over()) go.classList.add('fit2');
}
addEventListener('resize', () => goFit());
if(document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => goFit());
/* quiet === 'tour': Robi's tour walks back to the home screen (tour.js): not a new visit, and no tour, tip or question of its own.
   The home screen: Robi's planet with the pet, the yellow "continue" card, the two doors, and one button for the shop and the collections
   ("חנות ואוספים": the cards, the slime lab, the pets, the aids, the ship and Robi's outfits, on a screen of their own) */
function hub(quiet){
  clearFx(); L=null; shopBack = null;
  // the English door: the whole road's stages (english-levels.js), never a level number
  const enLvs = roadLevels(), enP = enLvs.flatMap(levelPath), enDone = enP.filter(n=>S.done[n.id]).length, mp = mathProgress(S.grade), nx = nextStep();
  if(quiet !== 'tour'){ S.visits = (S.visits||0) + 1; save(); }
  const nextTalk = nx ? nx.talk ? nx.talk : nx.node.kind==='place' ? 'נטפס על המגדל של רובי?' : (nx.subj==='en' && nx.node.kind==='learn' ? (n => /\?$/.test(n) ? `נמשיך עם ${wq(n)}` : `נמשיך עם ${wq(n)}?`)(unitOf(nx.node).name) : 'נמשיך במסע?') : 'מה נשחק היום?';      // never "??"; level 3's names in quotes
  const nm = esc(S.name), greet = S.visits===1 ? `נעים להכיר, ${nm}! אני רובי` : pick([`היי ${nm}! ${nextTalk}`, `${G('מוכן','מוכנה')} למסע, ${nm}?`, `איזה כיף שחזרת! ${nextTalk}`]);
  // the continue card: one picture; the big title is the stage's name (an English lesson's: its world), and the small line over it says
  // where, without repeating it (nextStep: name, where). A long title takes the picture's place, then a smaller size too (goFit)
  const goName = nx && nx.name, goSub = nx && (nx.small || ['ממשיכים במסע', nx.where].filter(Boolean).join(' · '));
  // one small badge on the planet at most: the brush, until Robi is first dressed (the empty egg's own + is enough, and a pet needs none)
  const brush = !robiDressed();
  // the shop button: its name and a peek at what waits inside (the cards, the slime, the ship); a squish fan sees the slime first
  const peek = [`<span class="fan">${cardFan()}</span>`, typeof slimeLab==='function' ? '<span class="goo"><i></i></span>' : '', `<span class="port">${viewSVG(S.view)}</span>`].filter(Boolean);
  if(S.fav==='squish' && typeof slimeLab==='function') peek.unshift(peek.splice(1,1)[0]);
  const ready = typeof matchReady==='function' && matchReady();
  app.innerHTML = hud() + `<div class="panel pad hub">
    <div class="scene">
      <div class="planet"><i class="cr c1"></i><i class="cr c2"></i></div>
      <div class="say">${greet}</div>
      <button class="who-pet" id="h-pet" aria-label="${S.pet?esc(S.pet.name):'חיית מחמד'}">${S.pet ? petHTML(S.pet,'hubpet') : `<span class="egg">${ICON.plus}</span>`}</button>
      <button class="who-robi" id="h-robi" aria-label="להלביש את רובי">${robiSVG('bob', S.color, S.hat, S.face)}${brush ? `<span class="tapme">${ICON.brush}</span>` : ''}</button>
      ${typeof tourRun==='function' ? '<button class="tour-q" id="h-tour" type="button" aria-label="סיור עם רובי">?</button>' : ''}
    </div>
    ${!nx && !isFull() ? `<button class="go" id="h-free"><span class="gt"><small>סיימת את כל השלבים של המשחק החינמי!</small><b>אוספים כתרי זהב</b></span><span class="gw"><i>👑</i></span><span class="gp">${ICON.play}</span></button>` : ''}
    ${nx ? `<button class="go" id="h-go"><span class="gt"><small>${goSub}</small><b>${goName}</b></span><span class="gw"><i>${nx.pic ? wordPic(nx.pic) : nx.chips[0]}</i></span><span class="gp">${ICON.play}</span></button>` : ''}
    <div class="doors">
      ${hubDoor('go-en', 'd-en', 'אנגלית', 'abc', enDone, enP.length)}
      ${hubDoor('go-ma', 'd-ma', 'חשבון', '123', mp.done, mp.total)}
    </div>
    <button class="shopbtn" id="h-shop"><b>חנות ואוספים</b><span class="peek" aria-hidden="true">${peek.join('')}</span>${ready?'<span class="tour-dot" aria-hidden="true">⚽</span>':''}</button>
  </div>`;
  document.getElementById('b-prof').onclick = ()=>{ SFX.tap(); splash(); };
  document.getElementById('b-parent').onclick = ()=>parentGate();
  document.getElementById('b-energy').onclick = ()=>{ const n = Math.min(3, dayRec().lessons); SFX.tap(); toastLite(n>=3 ? 'הסוללה מלאה! עשית 3 שיעורים היום 💪' : `היום: ${n} מתוך 3 שיעורים. כל שיעור ממלא פס בסוללה.`); };
  document.getElementById('go-en').onclick = ()=>{ SFX.tap(); englishMap(); };
  document.getElementById('go-ma').onclick = ()=>{ SFX.tap(); mathMap(S.grade); };
  document.getElementById('h-robi').onclick = ()=>{ SFX.tap(); shop('robi'); };
  document.getElementById('h-pet').onclick = ()=>{ SFX.tap(); shop('pet'); };
  const go = document.getElementById('h-go');
  const run = ()=>nx.subj==='en' ? runEnglish(nx.node) : runMath(nx.node);
  if(go) go.onclick = ()=>{ SFX.tap(); nx.gold ? goldSheet(run) : run(); };      // a gold stage: the gold sheet first, as on the maps
  const hf = document.getElementById('h-free'); if(hf) hf.onclick = ()=>{ SFX.tap(); S.lastSubj==='ma' ? mathMap(S.grade) : englishMap(); };
  document.getElementById('h-shop').onclick = ()=>{ SFX.tap(); shopHub(); };
  const tb = document.getElementById('h-tour'); if(tb) tb.onclick = ()=>{ SFX.tap(); tourRun('replay'); };
  goFit();
  if(quiet === 'tour') return;
  if(typeof tourMigrate==='function') tourMigrate();
  // Robi's tour starts here, inside the tap that opened the hub (iOS speaks only then); a missing favourite is asked first, alone
  if(!S.fav) favChooser(); else if(typeof tourHub==='function') tourHub();
}
/* asked once (also part of a new profile): what does this child love most? */
function favChooser(){
  const o = h('div','overlay pad', `${robiSVG('bob')}<h2>${esc(S.name)}, מה ${G('אתה','את')} הכי ${G('אוהב','אוהבת')}?</h2><p>ככה רובי יידע אילו קלפים להראות לך קודם</p>
    <div class="favgrid">${FAVS.map(f=>`<button data-v="${f.id}"><span>${f.e}</span>${f.name}</button>`).join('')}</div>`);
  app.appendChild(o);
  o.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{ S.fav=b.dataset.v; save(); SFX.win(); o.remove(); toastLite(`מעולה! ${FAVS.find(f=>f.id===S.fav).e} יחכה לך בקלפים`); });
}

/* =========================================================
   PARENTS
   ========================================================= */
/* the way into the parents' zone: two numbers of 13 to 19, never a table the game teaches (the children practise up to 10 × 10, and a two-digit
   number by one digit). An adult works it out in a few seconds, on paper if it helps; a child of grade 6 does not have it at once. One mistake may be
   a slip: the same exercise stays, with what was typed. The next one brings another, and after three the gate rests half a minute, so guessing
   leads nowhere (the pause goes on when the gate is opened again). A child who does get in finds that deleting asks for the child's name and keeps
   a copy (the bin).
   Who has been inside comes back in with no question for GATE.stay after leaving, until a lesson starts (runLesson) or the page is closed; the way
   to the purchase (always) asks every time. And a parent may choose a code of 4 digits instead of the exercise (pinBox): it is kept beside the store
   (care), so it never travels in a transfer code or a backup, and "שכחתי את הקוד" goes back to the exercise */
const GATE = { nums:[13,14,16,17,18,19], rest:30000, stay:600000, bad:0, till:0, last:'', in:0 };
const PIN_OK = /^\d{4}$/, gatePin = () => { const p = care().pin; return typeof p === 'string' && PIN_OK.test(p) ? p : ''; };
const gateStays = () => { const t = Date.now() - GATE.in; return t >= 0 && t < GATE.stay; };
function parentGate(always){
  if(always !== true && gateStays()){ SFX.tap(); parents(S.id); return; }
  clearFx();
  app.innerHTML = ''; app.appendChild(topbar('אזור הורים', hub));
  app.insertAdjacentHTML('beforeend', `<form class="gate pad" id="gf" autocomplete="off"><p>האזור הזה למבוגרים.<br><span id="gq"></span></p><p class="gx" dir="ltr"></p>
    <input id="ga" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="go"><button class="btn btn-sun" type="submit">כניסה</button>
    <p class="note" id="gm" aria-live="polite"></p><p class="note" id="gn">אפשר לחשב בצד, על דף. בפנים, ב"הגדרות", אפשר לבחור קוד במקום התרגיל.</p><button class="linkbtn" type="button" id="gforgot">שכחתי את הקוד</button></form>`);
  const f = document.getElementById('gf'), q = id => f.querySelector('#' + id), gx = f.querySelector('.gx'), inp = q('ga'), btn = f.querySelector('[type=submit]'), m = q('gm'); let ans = 0, slip = false, pin = gatePin();
  const ask = ()=>{ slip = false; inp.value = ''; if(pin) return; let a, b; do { a = pick(GATE.nums); b = pick(GATE.nums); } while(a===b || a+'×'+b===GATE.last); GATE.last = a+'×'+b; ans = a*b; gx.textContent = `${a} × ${b} = ?`; };
  const show = ()=>{ q('gq').textContent = pin ? 'כדי להיכנס, כתבו את הקוד:' : 'כדי להיכנס, פתרו את התרגיל:'; gx.hidden = q('gn').hidden = !!pin; q('gforgot').hidden = !pin;
    inp.maxLength = pin ? 4 : 5; inp.classList.toggle('pin', !!pin); inp.setAttribute('aria-label', pin ? 'הקוד' : 'תשובה'); ask(); };
  const rest = ()=>{ if(!f.isConnected) return; const left = Math.ceil((GATE.till - performance.now())/1000), on = left > 0;
    f.classList.toggle('rest', on); inp.disabled = btn.disabled = on;
    if(on){ inp.value = ''; m.textContent = `שלוש טעויות. אפשר לנסות שוב בעוד ${left===1 ? 'שנייה' : left + ' שניות'}.`; setTimeout(rest, 300); } else { m.textContent = ''; ask(); } };
  show(); if(GATE.till > performance.now()) rest();
  q('gforgot').onclick = ()=>{ SFX.tap(); pin = ''; if(!btn.disabled) m.textContent = ''; show(); inp.focus(); };
  f.onsubmit = e=>{ e.preventDefault(); const v = inp.value.replace(/\D/g,''); if(btn.disabled) return; if(!v){ inp.focus(); return; }
    if(pin ? v===pin : +v===ans){ GATE.bad = 0; GATE.in = Date.now(); parents(S.id); return; }
    SFX.soft();
    if(++GATE.bad >= 3){ GATE.bad = 0; GATE.till = performance.now() + GATE.rest; rest(); return; }
    if(pin || !slip){ slip = true; m.textContent = pin ? 'הקוד לא נכון. אפשר לנסות שוב.' : 'לא נכון. אפשר לבדוק ולנסות שוב.'; inp.focus(); inp.select(); return; }
    ask(); m.textContent = 'לא נכון. הנה תרגיל חדש.'; inp.focus(); };
}
/* the code of the parents' zone: chosen, changed or taken away in the settings, one for the device */
function pinBox(el){
  const pin = gatePin();
  el.innerHTML = `<label for="pin">🔑 קוד כניסה לאזור ההורים<small>במקום התרגיל: 4 ספרות, אותו קוד לכל הילדים. הוא נשמר רק במכשיר הזה, ולא עובר בקוד ההעברה או בגיבוי. שכחתם? נכנסים עם התרגיל.</small><small class="pin-now" aria-live="polite">${pin ? 'יש קוד ✓' : 'עכשיו נכנסים עם תרגיל'}</small></label>
    <input id="pin" type="text" class="pin" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="••••"><button class="btn btn-sun" type="button" id="pinok">שמירה</button>${pin ? '<button class="linkbtn" type="button" id="pinno">בלי קוד</button>' : ''}`;
  const inp = el.querySelector('#pin'), no = el.querySelector('#pinno'), put = v => { if(!careSet({ pin:v })){ SFX.soft(); toastLite('אין מספיק מקום במכשיר'); return; } SFX.pop(); pinBox(el); toastLite(v ? 'הקוד נשמר. בפעם הבאה נכנסים איתו.' : 'הקוד בוטל. נכנסים עם התרגיל.'); };
  el.querySelector('#pinok').onclick = ()=>{ if(!PIN_OK.test(inp.value)){ SFX.soft(); toastLite('הקוד הוא 4 ספרות'); inp.focus(); return; } put(inp.value); };
  if(no) no.onclick = ()=>put('');
}
const PSECS = [['prog','התקדמות'],['set','הגדרות'],['move','גיבוי ומעבר'],['more','עוד']];
/* the store build: the one-time unlock of the full game, bought by a parent here only. BILL talks to Google Play (wired in the app shell);
   with no shop to talk to, the buttons say so and nothing changes */
const FREE_KIDS = 1;
const BILL = { price: null, buy: null, restore: null };
function fullTab(){ return window.ROBI_STORE ? [['full', isFull() ? 'משחק מלא' : '🔓 משחק מלא']] : []; }
function unlockHTML(){
  if(testOpen()) return `<section class="unlock done test"><h3 class="psh">🧪 גרסת בדיקה: כל המשחק פתוח</h3><p class="note">בזמן הבדיקה כל העולמות, כל הכיתות, הקלפים הנדירים ועוד ילדים פתוחים בחינם. תודה שאתם בודקים!</p></section>`;
  if(isFull()) return `<section class="unlock done"><h3 class="psh">💛 המשחק המלא פתוח</h3><p class="note">תודה! כל העולמות, כל הכיתות, הקלפים הנדירים וכל העדכונים הבאים פתוחים לכל הילדים במכשיר.</p></section>`;
  return `<section class="unlock"><h3 class="psh">🔓 המשחק המלא</h3>
    <p class="note">קנייה אחת, בלי מנוי ובלי פרסומות. פותחת לכל הילדים במכשיר:</p>
    <ul class="ulist"><li>📚 כל ${enLevels().reduce((t,k)=>t+LEVELS[k].units.length, 0)} העולמות באנגלית${enLevels().length>1 ? `, ב${enLevels().length===2 ? 'שתי' : 'שלוש'} רמות` : ''}</li><li>🔢 חשבון לכל הכיתות, א׳ עד ו׳</li><li>🃏 הקלפים הנדירים גם בחבילות</li><li>👨‍👩‍👧 כמה ילדים שרוצים (בחינם: ילד אחד)</li><li>🆕 כל העדכונים הבאים, בלי לשלם שוב</li></ul>
    <p class="note">בחינם פתוחים באנגלית ${heCount(FREE_EN_WORLDS, 'עולם', 'עולמות')} ראשונים${enLevels().length>1 ? ` ברמה 1, ועוד ${heCount(FREE_EN_WORLDS, 'עולם', 'עולמות')} ראשונים ברמה של הילד אם היא גבוהה יותר` : ''}, ובחשבון החימום והעולם הראשון בכל מסלול בכיתה של הילד.</p>
    <div class="row"><button class="btn btn-sun" type="button" id="ubuy">פתיחת המשחק המלא${BILL.price ? ' · ' + esc(BILL.price) : ''}</button><button class="btn btn-ghost" type="button" id="urest">כבר קניתי: שחזור</button></div>
    <p class="note" id="umsg"></p>
    <details class="ucode"><summary>יש לי קוד מתנה</summary><form class="row" id="ucf"><input id="ucin" autocomplete="off" autocapitalize="characters" spellcheck="false" dir="ltr" placeholder="XXXX-XXXX-XXXX" aria-label="קוד מתנה" maxlength="20"><button class="btn btn-ghost" type="submit">פתיחה</button></form></details></section>`;
}
/* the purchase went through (or was restored): open the full game on this device */
function setFull(on){      // on: 'full', 'code' (true = 'full'), or nothing to close the game again
  ENT = on === true ? 'full' : on || '';
  try{ ENT ? localStorage.setItem(ENT_KEY, ENT) : localStorage.removeItem(ENT_KEY); }catch(e){}
  if(NATIVE && CP.Preferences) (ENT ? CP.Preferences.set({key:ENT_KEY, value:ENT}) : CP.Preferences.remove({key:ENT_KEY})).catch(()=>{});
}
/* the gift code: only its SHA-256 is here, so the code itself is not in the source. Letters and digits, dashes and case ignored */
const GIFT_HASH = 'c370484c5510177d106bf183b2e8287e9829a241d73f1fcfb37014f1bded5dee';
async function giftCodeOk(t){
  const c = String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if(c.length !== 12 || !(window.crypto && crypto.subtle)) return false;
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(c));
  return [...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,'0')).join('') === GIFT_HASH;
}
/* Google Play Billing (store build in the app): one product, the full game. Bought only behind the parents' gate. On every start and
   every return to the app, Google Play's own list of purchases decides: a purchase opens the game, a successful list without it (a refund)
   closes it again. A failed query changes nothing */
const FULL_ID = 'robi_full';
function billingInit(){
  const NP = CP.NativePurchases;
  if(!NATIVE || !window.ROBI_STORE || testOpen() || !NP) return;      // the closed test: no Google Play Billing call at all
  const mine = list => (list || []).filter(t => t && t.productIdentifier === FULL_ID);
  const check = async () => {
    const r = await NP.getPurchases({ productType:'inapp' }), ts = mine(r && r.purchases);
    const has = ts.some(t => String(t.purchaseState) === '1');
    // a purchase opens the game; a list without it closes only a game opened by a purchase (a refund), never one opened by a gift code
    if(has ? ENT !== 'full' : ENT === 'full'){ setFull(has ? 'full' : ''); if(!L && document.querySelector('.hub')) hub('tour'); }
    return has ? true : ts.length ? 'pending' : false;
  };
  BILL.buy = async () => {
    const t = await NP.purchaseProduct({ productIdentifier: FULL_ID, productType:'inapp', quantity:1 });
    if(t && String(t.purchaseState) === '1') return true;
    return check();
  };
  BILL.restore = async () => { try{ await NP.restorePurchases(); }catch(e){} return check(); };
  NP.getProducts({ productIdentifiers:[FULL_ID], productType:'inapp' })
    .then(r => { const pr = r && r.products && r.products[0]; if(pr && pr.priceString) BILL.price = pr.priceString; }).catch(()=>{});
  check().catch(()=>{});
  if(CP.App) CP.App.addListener('resume', ()=>{ check().catch(()=>{}); });
}
function bindUnlock(again){
  const msg = t => { const m = document.getElementById('umsg'); if(m) m.textContent = t; };
  const run = (f, okText) => async ()=>{
    SFX.tap();
    if(typeof f !== 'function'){ msg('הקנייה עוד לא זמינה בגרסה הזו. היא תגיע בעדכון הקרוב.'); return; }
    msg('רגע...');
    try{ const ok = await f();
      if(ok === true){ setFull(true); SFX.win(); confetti(60); toastLite(okText); again(); }
      else msg(ok === 'pending' ? 'התשלום ממתין לאישור. המשחק המלא ייפתח לבד ברגע שהוא יאושר.' : f === BILL.restore ? 'לא מצאנו קנייה בחשבון Google שבטלפון הזה.' : 'הקנייה לא הושלמה. אפשר לנסות שוב.'); }
    catch(e){ msg(/cancel/i.test(String(e && (e.message || e.code) || '')) ? 'הקנייה בוטלה. לא חויבתם.' : 'משהו השתבש. כדאי לבדוק את החיבור לאינטרנט ולנסות שוב.'); }
  };
  const cf = document.getElementById('ucf');
  if(cf) cf.onsubmit = async e => { e.preventDefault(); SFX.tap();
    if(await giftCodeOk(document.getElementById('ucin').value)){ setFull('code'); SFX.win(); confetti(60); toastLite('המשחק המלא נפתח! 🎉'); again(); }
    else msg('הקוד לא נכון. כדאי לבדוק אותו ולנסות שוב.'); };
  const b = document.getElementById('ubuy'), r = document.getElementById('urest');
  if(b) b.onclick = run(BILL.buy, 'המשחק המלא נפתח! 🎉');
  if(r) r.onclick = run(BILL.restore, 'הקנייה שוחזרה! 🎉');
}
let PSEC = 'prog';
function parents(pid){
  const P = STORE.profiles.find(p=>p.id===pid) || S;
  const st = P.settings, PN = esc(P.name);
  app.innerHTML = ''; app.appendChild(topbar('אזור הורים', ()=>{ GATE.in = Date.now(); hub(); }));
  app.insertAdjacentHTML('beforeend', `<div class="panel pad parents">
    <div class="tabs">${STORE.profiles.map(p=>`<button data-p="${esc(p.id)}" class="${p.id===P.id?'on':''}">${esc(p.name)}</button>`).join('')}</div>
    <div class="psec" role="tablist" aria-label="אזור הורים">${PSECS.concat(fullTab()).map(([k,l])=>`<button type="button" role="tab" data-sec="${k}" aria-selected="${k===PSEC?'true':'false'}">${l}</button>`).join('')}</div>
    ${window.ROBI_STORE ? `<div data-s="full">${unlockHTML()}</div>` : ''}
    ${typeof careTop==='function' ? careTop(P) : ''}
    <div data-s="prog"><section class="pd" id="pdash" aria-label="התקדמות"></section>
    ${mathReport(P)}</div>
    <div data-s="set"><h3 class="psh">הגדרות של ${PN}</h3><p class="note">לכל ילד הגדרות משלו. כדי לשנות לילד אחר, לוחצים על השם שלו למעלה.</p>
    <div class="row"><button class="btn btn-ghost" id="edit">✏️ שם, כיתה ומין</button><button class="btn btn-ghost" id="addp">➕ ילד/ה נוסף/ת</button></div>
    <div class="setrow lv-row"><label>🔤 רמת האנגלית<small>הילדים לא רואים מספרי רמות. במפה יש דרך אחת: העולמות של כל רמה באים אחרי העולמות של הרמות שלפניה, שנשארים פתוחים. מה שכבר נעשה נשמר, ובסוף רמה נפתחת הבאה.</small><small class="lv-now" id="lv-note"></small></label>
      <div class="seg" id="s-lv">${enLevels().map(k=>`<button type="button" data-v="${k}">רמה ${k} · ${LEVELS[k].grades}</button>`).join('')}</div></div>
    ${P.grade>=3 ? `<div class="setrow tower-row"><label for="tower-again">🏢 המגדל של רובי<small>משחק טיפוס קצר באנגלית, שמתחיל מעצמו בכיתה ג׳ ומעלה. לפי התשובות רובי יודע מאיזה עולם להתחיל. הוא רק פותח עוד עולמות: מה שכבר נעשה נשמר, והמסע לא חוזר אחורה.</small></label><button class="btn btn-ghost" type="button" id="tower-again">להפעיל שוב ל${PN}</button></div>` : ''}
    <form class="form" id="sf">
      <div class="setrow"><label for="s-he">המילה בעברית, בכרטיס של מילה חדשה<small>כשמופיעה מילה חדשה, למשל dog עם תמונה של כלב, כתוב מתחתיה גם "כלב". עוזר בהתחלה. כשהמילים כבר מוכרות, אפשר לכבות ולהשאיר רק תמונה ומילה באנגלית. בסיפורים העברית מופיעה רק בלחיצה על כפתור א ליד השורה.</small></label><input type="checkbox" id="s-he" ${st.he?'checked':''}></div>
      <div class="setrow"><label for="s-tr">איך אומרים, באותיות עבריות<small>בכרטיס של מילה חדשה כתוב "אומרים: דוֹג", לילדים שעוד לא קוראים אנגלית. מופיע רק במילים של העולמות הראשונים (כיתות א׳–ג׳): בהמשך לומדים לקרוא מהאותיות באנגלית.</small></label><input type="checkbox" id="s-tr" ${st.tr?'checked':''}></div>
      <div class="setrow"><label for="s-heaudio">הקראת ההוראות בעברית<small>רובי מקריא בקול את ההוראה בעברית בפעם הראשונה שכל סוג משחק מופיע בשיעור, ואת שאלות החשבון. אחרי טעות בחשבון רובי מקריא גם את הרמז ואת התשובה, ובמפות גם למה שלב נעול. מופעל מראש בכל פרופיל חדש. את ההסבר בפעם הראשונה של כל סוג תרגיל רובי מקריא תמיד. ${heVoice?'':heRec('שלום! אני רובי.')?(heHasParts()?'ההוראות ושאלות החשבון מוקלטות, גם אלה עם מספרים.':NATIVE?'ההוראות מוקלטות. שאלות חשבון עם מספרים רובי מקריא בקול העברי של הטלפון, ולא נמצא קול כזה. אפשר להתקין: הגדרות ← "המרת טקסט לדיבור" ← מנוע של Google ← עברית.':'ההוראות מוקלטות. שאלות חשבון עם מספרים רובי מקריא בקול העברי של הדפדפן, ולא נמצא קול כזה בדפדפן הזה.'):NATIVE?'⚠️ לא נמצא קול עברי בטלפון הזה. אפשר להתקין: הגדרות ← "המרת טקסט לדיבור" ← מנוע של Google ← עברית.':'⚠️ לא נמצא קול עברי בדפדפן הזה.'}</small>${!heVoice && NATIVE && CP.TextToSpeech ? '<button class="btn btn-ghost" type="button" id="heinst">התקנת קול עברי</button>' : ''}</label><input type="checkbox" id="s-heaudio" ${st.heAudio?'checked':''}></div>
      <div class="setrow"><label for="s-rate">מהירות הדיבור באנגלית</label><select id="s-rate"><option value="0.65">איטי</option><option value="0.8">רגיל לילדים</option><option value="0.95">מהיר</option></select></div>
      <div class="setrow"><label for="s-break">תזכורת להפסקה אחרי<small>סופרים רק זמן בתוך שיעורים, לכל ילד בנפרד. רובי מציע לנוח, ולא חוסם את המשחק.</small></label><select id="s-break"><option value="10">10 דק׳</option><option value="15">15 דק׳</option><option value="20">20 דק׳</option><option value="0">בלי</option></select></div>
      ${NATIVE ? '' : `<div class="setrow"><label for="s-mic">תרגילי דיבור עם מיקרופון<small>באתגרי האנגלית. עובד רק בדפדפנים שתומכים בזיהוי דיבור. בחלק מהדפדפנים הקול נשלח לזיהוי בשרתים של יצרן הדפדפן.</small></label><input type="checkbox" id="s-mic" ${st.mic?'checked':''}></div>`}
      <button class="btn btn-ghost" type="button" id="test">🔊 בדיקת קול</button>
      ${typeof tourRun==='function' ? `<div class="setrow tour-row"><label for="tour-again">🧭 הסיור של רובי<small>רובי מראה שוב מה יש במשחק ומה קונים בכוכבים, ומסביר שוב כל סוג תרגיל בפעם הראשונה. הסיור מתחיל בכניסה הבאה למסך הבית.</small></label><button class="btn btn-ghost" type="button" id="tour-again">להראות שוב ל${PN}</button></div>` : ''}
    </form>
    <div class="setrow pinrow" id="pinrow"></div>
    <div id="rz" class="row"><button class="btn danger" type="button" id="reset">איפוס ההתקדמות של ${PN}</button></div><div id="bin"></div></div>
    <div data-s="move"><div id="backup"></div><div id="xfer"><div class="xbox"></div></div></div>
    <div data-s="more">
    <div class="tips"><h3>💡 מה אומר המחקר</h3><ul>
      <li><b>10–15 דקות ביום</b> עדיף על שעה פעם בשבוע. זה בערך 3 שיעורים. הסוללה בראש מסך הבית מתמלאת בפס אחד על כל שיעור שהילד סיים היום, וכשיש 3 פסים ירוקים, עשה את המומלץ להיום.</li>
      <li><b>שבחו מאמץ, לא "כמה את/ה חכם/ה".</b> "ראיתי שהתאמצת" עדיף על "את/ה גאון".</li>
      <li><b>טעויות הן חלק מהלמידה.</b> אין פסילות ולא מתחילים מחדש. כוכב ניתן רק על תשובה נכונה בפעם הראשונה, כך שאין טעם לנחש. שאלה שטעו בה חוזרת בסוף השיעור, ב"סבב תיקונים", עד שמצליחים. בחשבון, בטעות ראשונה מופיע רמז ובשנייה דרך הפתרון.</li>
      <li><b>חזרה מרווחת ומעורבבת:</b> מילים ונושאים חוזרים אחרי יום, כמה ימים, שבוע ושבועיים. "תרגול מעורב" מערבב נושאים, וזה משפר את הזכירה לטווח ארוך.</li>
      <li><b>אנגלית:</b> קודם מקשיבים, אחר כך מדברים. משפטים כמו Great job נלמדים כ"גוש" אחד מחזרה. אחרי כל אתגר יש רעיון למשחק משותף בבית.</li>
      <li><b>חשבון:</b> התוכן לפי תכנית הלימודים של משרד החינוך (האפליקציה פרטית, ולא מטעם משרד החינוך). כיתות א׳–ג׳ לפי התכנית החדשה, ד׳–ו׳ לפי תכנית 2006 שעדיין בתוקף בתשפ"ז. אפשר לבחור גם כיתה נמוכה יותר לחזרה.</li>
      <li><b>הכוכבים והקלפים</b> נקנים רק בכוכבים מהלמידה. ${testOpen() ? 'אין במשחק פרסומות, ובזמן הבדיקה אין בו גם שום קנייה בכסף.' : window.ROBI_STORE ? 'אין במשחק פרסומות. הקנייה היחידה בכסף היא פתיחת המשחק המלא, פעם אחת, וגם היא רק כאן באזור ההורים.' : 'אין במשחק קניות בכסף אמיתי ואין פרסומות.'}</li>
    </ul></div>
    <details class="report"><summary>🔒 פרטיות</summary>
      <p class="note">רובי מלמד לא אוסף מידע אישי. אין פרסומות, אין הרשמה, אין כלי מעקב, ושום מידע על הילדים לא נשלח אלינו או לאף אחד אחר.</p>
      <p class="note">נשמרים רק במכשיר, לכל ילד: הכינוי, בן או בת, הכיתה, מה הכי אוהבים (לסדר הקלפים), ההתקדמות, הכוכבים, הפרסים, ההגדרות, וזמן הלמידה, הזמן באפליקציה ותוצאות התרגול בכל יום. ${NATIVE
        ? 'אם הגיבוי של Google מופעל בטלפון, Android עשויה לגבות את המידע לחשבון Google שלכם ולשחזר אותו בהתקנה מחדש או בהעברה לטלפון חדש. אין לנו גישה לגיבוי הזה.'
        : 'באתר, המידע נשמר בדפדפן, וניקוי נתוני האתר מוחק אותו. שירות האחסון של האתר עשוי לרשום פרטים טכניים רגילים כמו כתובת IP, כמו בכל אתר.'}</p>
      <p class="note">אחרי איפוס או מחיקת פרופיל בהגדרות, עותק נשמר במכשיר הזה ל-${BIN_DAYS} יום, כדי שאפשר יהיה לשחזר, ואז הוא נמחק. אפשר למחוק אותו גם מיד, ב"למחוק לתמיד". ${NATIVE ? 'מחיקת האפליקציה מוחקת מהטלפון, אבל עותק עשוי להישאר בגיבוי של Android.' : ''}</p>
      <p class="note">קוד ההעברה${NATIVE ? '' : ' וקובץ הגיבוי'} ב"גיבוי ומעבר" ${NATIVE ? 'מכיל' : 'מכילים'} את כל המידע שנשמר על כל ילד. ${NATIVE ? 'הוא לא מוצפן, אז שומרים אותו' : 'הם לא מוצפנים, אז שומרים אותם'} כמו את המידע עצמו. האפליקציה לא שולחת ${NATIVE ? 'אותו לשום מקום: הוא נמצא רק איפה שאתם מדביקים או שולחים אותו' : 'אותם לשום מקום: הם נמצאים רק איפה שאתם שומרים, מדביקים או שולחים אותם'}.</p>
      <p class="note">${NATIVE
        ? 'האנגלית מוקלטת מראש בתוך האפליקציה, ומשפט שלא הוקלט מוקרא במנוע ההקראה של המכשיר. הוראות בעברית מוקראות בקול כשהן מופעלות בהגדרות (בכל פרופיל חדש הן מופעלות מראש, ואפשר לכבות), או כשהילד לוחץ על בועת ההוראה. בכל הכיתות, הסיור של רובי, הטיפים שלו וההסברים שלו בפעם הראשונה (לכל סוג תרגיל, לסוף השיעור ולחבילת הקלפים) מוקראים בקול במנוע ההקראה של המכשיר. מנוע ההקראה מקבל רק את הטקסט, ואף פעם לא את שם הילד.'
        : 'ההקלטות של האנגלית נטענות מהאתר. ההקראה בקול (הוראות בעברית כשהן מופעלות בהגדרות, מראש בכל פרופיל חדש, או כשהילד לוחץ על בועת ההוראה; הסיור של רובי, הטיפים שלו וההסברים שלו בפעם הראשונה, בכל הכיתות; ומשפט באנגלית שעוד לא נטען או לא הוקלט) משתמשת בקולות של הדפדפן. בחלק מהדפדפנים (למשל Chrome ו-Edge) אלה קולות מקוונים, והטקסט שמוקרא, בלי שם הילד, נשלח לשרתים של יצרן הדפדפן.'}</p>
      ${NATIVE ? '' : '<p class="note">תרגיל הדיבור עם המיקרופון (רק באתר, כבוי מראש) משתמש בזיהוי הדיבור של הדפדפן. בחלק מהדפדפנים, למשל Chrome, הקול נשלח לזיהוי בשרתים של יצרן הדפדפן.</p>'}
      <p class="note">שאלות ופניות: <span class="en">robiteachesenglish@gmail.com</span></p>
    </details>
    <p class="note"><a class="plink" href="${PRIVACY_URL}">למדיניות הפרטיות המלאה ←</a> · <a class="plink" href="licenses.html">רישיונות וקרדיטים ←</a></p>
    <p class="note">ההתקדמות נשמרת במכשיר הזה ולא נשלחת אלינו.</p>
    <p class="note" id="appver"></p></div>
  </div>`);
  // one part of the parents' zone at a time: progress, settings, moving devices, more
  const showSec = k => { PSEC = k; app.querySelectorAll('[data-s]').forEach(x=>{ x.hidden = !x.dataset.s.split(' ').includes(k); }); app.querySelectorAll('[data-sec]').forEach(b=>b.setAttribute('aria-selected', b.dataset.sec===k ? 'true' : 'false')); };
  app.querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>{ SFX.tap(); showSec(b.dataset.sec); });
  if(PSEC==='full' && !window.ROBI_STORE) PSEC = 'prog';
  showSec(PSEC);
  bindUnlock(()=>parents(P.id));
  app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>parents(b.dataset.p));
  transferBox(document.querySelector('#xfer .xbox'), true);
  try{ careBind(P, showSec); }catch(e){ console.warn(e); }      // the backup, the home screen card, the bin (keep.js)
  // which version is this? (the app shows its number; the web version updates by itself)
  const ver = document.getElementById('appver');
  if(NATIVE && CP.App && CP.App.getInfo) CP.App.getInfo().then(i=>{ ver.textContent = `רובי מלמד, גרסה ${i.version}`; }).catch(()=>{});
  else ver.textContent = 'רובי מלמד, גרסת אינטרנט (מתעדכנת לבד)';
  try{ parentsDash(document.getElementById('pdash'), P); }catch(e){ console.warn(e); document.getElementById('pdash').remove(); }
  document.getElementById('s-rate').value = String(st.rate);
  document.getElementById('s-break').value = String(st.breakMin);
  const upd = ()=>{ st.he=document.getElementById('s-he').checked; st.tr=document.getElementById('s-tr').checked; const mic=document.getElementById('s-mic'); if(mic) st.mic=mic.checked;
    st.heAudio=document.getElementById('s-heaudio').checked; st.rate=+document.getElementById('s-rate').value || st.rate; st.breakMin=+document.getElementById('s-break').value; save();
    voicePack(voiceSpeed(st.rate)).catch(()=>{}); };          // a new speed: start loading its recordings
  document.getElementById('sf').addEventListener('change', upd);
  document.getElementById('sf').addEventListener('submit', e=>e.preventDefault());
  const hi = document.getElementById('heinst'); if(hi) hi.onclick = e=>{ e.preventDefault(); CP.TextToSpeech.openInstall().catch(()=>{}); };
  document.getElementById('test').onclick = async ()=>{
    SFX.good(); await say('Hello! I am Robi.'); await sayHe('שלום! אני רובי.');
    if(NATIVE && ttsError && CP.TextToSpeech){
      const t = document.getElementById('test'); t.insertAdjacentHTML('afterend', `<p class="note">לא הצלחתי לדבר באנגלית בטלפון הזה. כדאי לבדוק בהגדרות: "המרת טקסט לדיבור" ← מנוע של Google ← להתקין אנגלית.</p><button class="btn btn-ghost" type="button" id="ttsinst">פתיחת התקנת קולות</button>`);
      document.getElementById('ttsinst').onclick = ()=>CP.TextToSpeech.openInstall().catch(()=>{});
    }
  };
  const ta = document.getElementById('tour-again');
  // the tour, the tips and every first-time explanation again (never a second gift); v143 always, so the next home screen does not mark them as seen
  if(ta) ta.onclick = ()=>{ SFX.tap(); P.tips = P.tips || {gift:true, v143:true};
    ['tour','team','match5','slime','pet','crea'].concat(typeof COACH_KEYS==='function' ? COACH_KEYS() : []).forEach(k=>delete P.tips[k]); P.tips.v143 = true;
    save(); toastLite('הסיור יופיע בכניסה הבאה למסך הבית'); };
  /* the English level (english-levels.js): shown here with its grades, never to the child. Raising it opens the new level from its start
     (the levels before it stay open); lowering it never takes away what was done; a level already finished goes on to the next */
  const lvPaint = () => { const r = roadLv(P); app.querySelectorAll('#s-lv [data-v]').forEach(b=>b.classList.toggle('on', +b.dataset.v===r));
    document.getElementById('lv-note').textContent = lvNote(P); };
  /* Robi's tower again (grade 3 and up): it starts by itself on the next visit to English (placeDue: pl 0); the level, its start and the
     progress stay until then, and the climb only ever opens more (placeKeep) */
  const tw = document.getElementById('tower-again');
  if(tw) tw.onclick = ()=>{ SFX.tap(); P.eng = Object.assign({ lv:enLvOf(P), sk:0, by:'new' }, P.eng, { pl:0 }); save();
    toastLite('המגדל של רובי יתחיל בכניסה הבאה לאנגלית. מה שכבר נעשה נשמר.'); lvPaint(); };
  app.querySelectorAll('#s-lv [data-v]').forEach(b=>b.onclick=()=>{ const v = +b.dataset.v, r = roadLv(P); SFX.tap();
    if(v===r){ toastLite('זו הרמה שבה משחקים עכשיו.'); return; }
    // a level below the one played now that is already finished: nothing is saved (the child would play on in the same level anyway)
    if(v<r && lvDone(v, P)){ toastLite(`רמה ${v} כבר הושלמה, אז ממשיכים ברמה ${r}. ההתקדמות בכל הרמות נשמרת.`); return; }
    if(v!==enLvOf(P)) setEnLevel(v, 'parent', P);
    toastLite(roadLv(P)===v ? 'הרמה עודכנה. ההתקדמות בכל הרמות נשמרת.' : `רמה ${v} כבר הושלמה, אז ממשיכים ברמה ${roadLv(P)}. ההתקדמות בכל הרמות נשמרת.`); lvPaint(); });
  lvPaint(); pinBox(document.getElementById('pinrow'));
  document.getElementById('edit').onclick = ()=>profileForm(P);
  document.getElementById('addp').onclick = ()=>profileForm();
  document.getElementById('reset').onclick = ()=>askRemove(document.getElementById('rz'), P);
}

/* =========================================================
   BOOT
   ========================================================= */
/* Android's back button: close a dialog, leave a lesson, or go one screen back: the screen's own Back button, so it leads where that
   leads (a part of the shop: to "חנות ואוספים" or home, shopOut) */
function androidBack(){
  if(typeof tourClose==='function' && tourClose()) return;       // Robi's tour or a tip
  const ov = app.querySelector('.overlay');
  if(ov && ov.classList.contains('exitov')){ ov.querySelector('#stay').click(); return; }
  if(ov && !ov.classList.contains('celebrate') && !ov.querySelector('#oh-again')){ ov.remove(); return; }
  if(ov) return;
  if(L){ confirmExit(); return; }
  const back = document.getElementById('back'); if(back){ back.click(); return; }
  if(document.querySelector('.hub')){ splash(); return; }
  if(CP.App) CP.App.exitApp();
}
/* on the web, the browser's Back (and the swipe from the screen's edge) is the game's Back: it asks before a lesson is left, and only the
   players' screen lets the page go. One entry of the page's history stands for "inside the game"; a browser counts it once the child has touched
   the page. Not in a game opened from an iPad's or iPhone's home screen: there is no page to leave there, and no such swipe today */
function webBack(){
  if(NATIVE || navigator.standalone || !window.history || !history.pushState) return;
  const arm = () => { try{ if(!(history.state && history.state.robi)) history.pushState({ robi:1 }, ''); }catch(e){} };
  addEventListener('click', arm, true);
  addEventListener('popstate', () => {
    if(history.state && history.state.robi) return;      // forward, back into the game
    if(document.querySelector('.splash') && !app.querySelector('.overlay')){ history.back(); return; }
    arm(); androidBack(); });
}
async function boot(){
  webBack();
  if(NATIVE){
    // progress saved natively wins over a cleared WebView storage
    try{ if(CP.Preferences){ const r = await CP.Preferences.get({key:KEY}); if(r && r.value && !localStorage.getItem(KEY)){ localStorage.setItem(KEY, r.value); STORE = loadStore(); S = STORE.profiles.find(p=>p.id===STORE.cur) || null; } } }catch(e){}
    try{ if(CP.Preferences && !ENT){ const r = await CP.Preferences.get({key:ENT_KEY}); if(r && (r.value === 'full' || r.value === 'code')) setFull(r.value); } }catch(e){}
    try{ billingInit(); }catch(e){ console.warn(e); }
    for(const k of [BIN_KEY, CARE_KEY]) try{ if(CP.Preferences && !localStorage.getItem(k)){ const r = await CP.Preferences.get({key:k}); if(r && r.value) localStorage.setItem(k, r.value); } }catch(e){}
    try{ if(CP.TextToSpeech){ await heCheck(); [1000, 3000, 7000].forEach(ms=>setTimeout(heCheck, ms)); } }catch(e){}      // the speech engine may still be starting
    if(CP.App){ CP.App.addListener('backButton', androidBack); CP.App.addListener('pause', goQuiet); }
  }
  binPurge(); splash(); askToKeep();
}
window.addEventListener('DOMContentLoaded', boot);
