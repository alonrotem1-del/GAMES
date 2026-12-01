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
const clone = o => JSON.parse(JSON.stringify(o));
function today(){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
const GRADES = ['א׳','ב׳','ג׳','ד׳','ה׳','ו׳'];
/* Running inside the Android app (Capacitor)? Then native plugins replace browser APIs. */
const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const CP = {};
if(NATIVE){
  const C = window.Capacitor;
  // capacitor.js provides registerPlugin(); without it, fall back to raw native calls
  const raw = n => new Proxy({}, { get:(_, m) => (o) => C.nativePromise(n, String(m), o||{}) });
  ['TextToSpeech','Preferences','App'].forEach(n=>{
    try{ CP[n] = (C.Plugins && C.Plugins[n]) || (C.registerPlugin ? C.registerPlugin(n) : (C.nativePromise ? raw(n) : null)); }catch(e){ CP[n] = null; }
  });
}
let ttsError = null;
const G = (m,f) => (S && S.gender==='f') ? f : m;      // Hebrew gendered wording

/* =========================================================
   CATALOG — Robi looks, power-ups, cards, spaceship, pets
   ========================================================= */
const COLORS = { blue:['#53a8ff',0,'כחול'], red:['#ff6f61',20,'אדום'], green:['#38d88f',20,'ירוק'], yellow:['#ffc93c',30,'צהוב'],
  pink:['#ff8fcf',30,'ורוד'], purple:['#a99bff',40,'סגול'], orange:['#ff9a3c',40,'כתום'], silver:['#cdd6e6',60,'כסוף'],
  night:['#4a4f86',80,'לילה'], gold:['#f2b705',150,'זהב'] };
const HATS = { none:['',0,'בלי'], flower:['🌸',20,'פרח'], cap:['🧢',30,'כובע'], bow:['🎀',30,'פפיון'], tophat:['🎩',45,'צילינדר'],
  helmet:['⛑️',45,'קסדה'], headphones:['🎧',60,'אוזניות'], grad:['🎓',70,'בוגר'], rocket:['🚀',90,'טיל'], crown:['👑',120,'כתר'] };
const FACES = { none:['',0,'בלי'], shades:['🕶️',40,'משקפי שמש'], goggles:['🥽',55,'משקפת'] };
const POWERS = {
  hint:  { e:'💡', name:'רמז', cost:5,  info:'מעלים תשובה לא נכונה אחת, או מראה רמז בחשבון' },
  half:  { e:'✂️', name:'50/50', cost:8, info:'מעלים חצי מהתשובות הלא נכונות' },
  double:{ e:'✨', name:'כוכבים כפולים', cost:25, info:'כל הכוכבים בשיעור אחד שווים כפול' },
  heart: { e:'❤️', name:'לב נוסף', cost:12, info:'מחזיר לב אחד כשטועים בשיעור' }
};
const CONTINUE_COST = 10;
const RARITY = [ {name:'רגיל', w:70}, {name:'נדיר', w:20}, {name:'אפי', w:8}, {name:'אגדי', w:2} ];
const SERIES = [ {id:'ball', name:'ליגת הרובו-כדור', e:'⚽'}, {id:'alien', name:'חייזרים מהגלקסיה', e:'👽'},
                 {id:'myth', name:'יצורי אגדה', e:'🐉'}, {id:'space', name:'צי החלל', e:'🚀'} ];
const CARDS = [
  ['ball','בועטון','🤖⚽',0],['ball','שוער-בוט','🤖🧤',0],['ball','מהירון','🤖👟',0],['ball','ראשבוט','🤖🎯',0],['ball','מסרון','🤖📨',0],['ball','מגנון','🤖🛡️',0],
  ['ball','קפטן ברזל','🦾⚽',1],['ball','שופט-על','🤖🟨',1],['ball','מגה-גול','🤖🔥',2],['ball','אלוף הגלקסיה','🏆🤖',3],
  ['alien','גלגלון','👽',0],['alien','פיקסלון','👾',0],['alien','צלחתון','🛸',0],['alien','תמנונה','🐙',0],['alien','רירון','🦠',0],['alien','עין-אחת','👁️',0],
  ['alien','מלך הכוכבים','👑👽',1],['alien','כוכבית','🌟👾',1],['alien','ענקון','👹',2],['alien','החייזר הזהוב','✨👽',3],
  ['myth','חד-קרנית','🦄',0],['myth','דינו-רקס','🦖',0],['myth','ברונטו','🦕',0],['myth','זאב-ירח','🐺',0],['myth','בת-ים','🧜',0],['myth','פיה','🧚',0],
  ['myth','נשר האש','🦅🔥',1],['myth','קרקן','🦑',1],['myth','דרקון-על','🐉',2],['myth','מלך הדרקונים','🐲👑',3],
  ['space','רקטונת','🚀',0],['space','לווינון','🛰️',0],['space','שביט','☄️',0],['space','טבעתון','🪐',0],['space','כוכב נופל','🌠',0],['space','טלסקופ-על','🔭',0],
  ['space','אסטרו-רובי','🧑‍🚀',1],['space','ירח מלא','🌕',1],['space','חור שחור','🌀',2],['space','הגלקסיה','🌌',3]
].map(([s,n,e,r],i)=>({ id:'c'+i, s, n, e, r, pw: 2+((i*3)%6)+r*2, sp: 2+((i*5)%7)+r }));
const PACK_COST = 30, DUP_REFUND = 5;
const SHIP = [
  {id:'plant',e:'🪴',name:'עציץ',cost:15,x:4,y:58,s:52},  {id:'teddy',e:'🧸',name:'דובי',cost:20,x:84,y:66,s:46},
  {id:'pizza',e:'🍕',name:'מכונת פיצה',cost:25,x:22,y:76,s:40}, {id:'poster',e:'🥅',name:'פוסטר כדורגל',cost:25,x:6,y:16,s:44},
  {id:'rocketm',e:'🚀',name:'דגם טיל',cost:35,x:84,y:14,s:44}, {id:'guitar',e:'🎸',name:'גיטרה',cost:40,x:17,y:46,s:50},
  {id:'couch',e:'🛋️',name:'ספה',cost:40,x:30,y:60,s:64},   {id:'scope',e:'🔭',name:'טלסקופ',cost:45,x:70,y:44,s:52},
  {id:'fish',e:'🐠',name:'אקווריום',cost:50,x:56,y:62,s:42,box:1}, {id:'bed',e:'🛏️',name:'מיטה',cost:60,x:68,y:70,s:60},
  {id:'console',e:'🎮',name:'קונסולה',cost:60,x:44,y:80,s:38}, {id:'trophy',e:'🏆',name:'גביע',cost:70,x:88,y:42,s:44},
  {id:'disco',e:'🪩',name:'כדור דיסקו',cost:80,x:48,y:2,s:40},  {id:'buddy',e:'🤖',name:'רובוט חבר',cost:90,x:4,y:34,s:46},
  {id:'rainbow',e:'🌈',name:'קשת על הקיר',cost:100,x:24,y:10,s:52}
];
const VIEWS = { earth:['🌍',0,'כדור הארץ'], moon:['🌙',30,'הירח'], saturn:['🪐',50,'שבתאי'], sun:['☀️',60,'השמש'], galaxy:['🌌',100,'גלקסיה'] };
const PETS = { dragon:['🐉','דרקי'], dino:['🦖','דינו'], penguin:['🐧','פינגי'], fox:['🦊','שועלי'], cat:['🐱','מיצי'], unicorn:['🦄','קשתית'] };
const PET_COST = 40, TREAT_COST = 3;
function petStage(p){ if(!p) return null; const x=p.xp; return x<3 ? {n:0, label:'ביצה', scale:.8} : x<10 ? {n:1,label:'תינוק',scale:.62} : x<25 ? {n:2,label:'גדל',scale:.82} : {n:3,label:'גיבור',scale:1}; }
function petNext(p){ const x=p.xp; return x<3?3:x<10?10:x<25?25:null; }

/* =========================================================
   STATE — several child profiles on one device
   ========================================================= */
const KEY = 'robi-app-v2', OLD_KEY = 'robi-english-v1';
function newProfile(o){
  return Object.assign({
    id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6), name:'', grade:2, gender:'m',
    stars:0, total:0, done:{}, words:{}, stickers:{},
    owned:{ color:['blue'], hat:['none'], face:['none'], ship:[], view:['earth'] }, color:'blue', hat:'none', face:'none', view:'earth',
    cards:{}, pet:null, power:{hint:2, half:1, double:0, heart:1}, treats:{},
    math:{ done:{}, skills:{}, stickers:{} },
    settings:{ he:true, tr:true, heAudio:false, rate:0.8, mic:false, breakMin:15, hearts:true, heartsN:3 }, days:{}, created:Date.now()
  }, o||{});
}
function fixProfile(o){
  const base = newProfile(), p = Object.assign(base, o);
  p.settings = Object.assign(newProfile().settings, o.settings||{});
  p.owned = Object.assign(newProfile().owned, o.owned||{});
  p.power = Object.assign(newProfile().power, o.power||{});
  p.math = Object.assign({done:{},skills:{},stickers:{}}, o.math||{});
  ['cards','treats','done','words','stickers','days'].forEach(k=>{ if(!p[k]) p[k]={}; });
  if(!COLORS[p.color]) p.color='blue'; if(!HATS[p.hat]) p.hat='none'; if(!FACES[p.face]) p.face='none';
  return p;
}
function loadStore(){
  try{
    const raw = localStorage.getItem(KEY);
    if(raw){ const o=JSON.parse(raw); o.profiles=(o.profiles||[]).map(fixProfile); return o; }
    const old = localStorage.getItem(OLD_KEY);
    if(old){ const p = fixProfile(Object.assign(JSON.parse(old), {name:'שחקן 1', grade:2}));
      p.settings.heAudio = false; delete p.heard; delete p.intro;
      return { profiles:[p], cur:p.id }; }
  }catch(e){}
  return { profiles:[], cur:null };
}
let STORE = loadStore();
let S = STORE.profiles.find(p=>p.id===STORE.cur) || null;
function save(){
  const data = JSON.stringify(STORE);
  try{ localStorage.setItem(KEY, data); }catch(e){}
  if(NATIVE && CP.Preferences) CP.Preferences.set({key:KEY, value:data}).catch(()=>{});   // survives Android storage clean-up
}
function dayRec(){ const k=today(); return S.days[k] || (S.days[k]={lessons:0,ms:0}); }
const sessionStart = Date.now();
let breakShown = false;

/* =========================================================
   SPEECH & SOUND
   ========================================================= */
let voice=null, heVoice=null;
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
function speak(text, lang, rate){
  if(NATIVE && CP.TextToSpeech){
    const tts = CP.TextToSpeech;
    const opts = { text, lang: lang==='he'?'he-IL':'en-US', rate: lang==='he' ? 1.0 : (rate || (S?S.settings.rate:0.8)), pitch: lang==='he'?1.0:1.08, volume:1.0, category:'ambient', queueStrategy:0 };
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
      let fin=false; const end=()=>{ if(!fin){ fin=true; res(); } };
      u.onend=end; u.onerror=end; setTimeout(end, 2500 + text.length*110);
      speechSynthesis.speak(u);
    }catch(e){ res(); }
  });
}
const say = (t,r) => speak(t,'en',r);
function hush(){ if(NATIVE && CP.TextToSpeech) CP.TextToSpeech.stop().catch(()=>{}); else if(window.speechSynthesis) speechSynthesis.cancel(); }
const cleanHe = t => String(t).replace(/<[^>]+>/g,' ').replace(/[\p{Extended_Pictographic}️‍]/gu,'').replace(/\s+/g,' ').trim();
const sayHe = t => heVoice ? speak(cleanHe(t),'he') : Promise.resolve();
/* Speak the exercise target. If the parent turned on Hebrew instructions, Robi first
   reads the Hebrew instruction — only the first time each exercise type appears in a lesson. */
async function cue(enText){
  await wait(380);
  if(L && L.heCue){ L.heCue=false; const b=document.querySelector('.prompt .bubble'); if(b) await sayHe(b.dataset.he||b.textContent); }
  if(enText) return say(enText);
}

let AC=null;
document.addEventListener('pointerdown', ()=>{ try{ ac(); }catch(e){} }, {passive:true});   // wake sound on the first touch
function ac(){ if(!AC){ try{ AC = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; } } if(AC.state==='suspended') AC.resume(); return AC; }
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
function robiSVG(cls, color, hat, face){
  const p = S || {color:'blue',hat:'none',face:'none'};
  const c = COLORS[color||p.color][0], hatE = HATS[hat||p.hat][0], faceE = FACES[face||p.face||'none'][0];
  return `<svg class="robi ${cls||''}" viewBox="0 0 120 150" aria-hidden="true">
    <line x1="60" y1="10" x2="60" y2="26" stroke="#cfd3ff" stroke-width="4" stroke-linecap="round"/>
    <circle class="antenna" cx="60" cy="9" r="7" fill="#ffc93c"/>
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
    ${faceE ? `<text x="60" y="66" text-anchor="middle" font-size="44">${faceE}</text>` : ''}
    ${hatE ? `<text x="60" y="30" text-anchor="middle" font-size="40">${hatE}</text>` : ''}
  </svg>`;
}
function petHTML(p, cls){
  if(!p) return ''; const st = petStage(p);
  const e = st.n===0 ? '🥚' : PETS[p.type][0];
  return `<span class="pet ${cls||''} st${st.n}" style="--ps:${st.scale}">${e}${st.n===3?'<i class="spark">✨</i>':''}</span>`;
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
  const sx=innerWidth/2-22, sy=innerHeight-60, ex=r.left+r.width/2-22, ey=r.top+r.height/2-26;
  const anim = f.animate([{transform:`translate(${sx}px,${sy}px) scale(.6) rotate(0)`},{transform:`translate(${(sx+ex)/2}px,${Math.min(sy,ey)-120}px) scale(1.2) rotate(200deg)`,offset:.6},{transform:`translate(${ex}px,${ey}px) scale(1) rotate(360deg)`}],{duration:650,easing:'ease-in-out'});
  anim.onfinish=()=>f.remove();
}
function clearFx(){ fx.innerHTML=''; }
function toastLite(text){
  const t = h('div','toast try show pad', `<span>${text}</span>`); app.appendChild(t);
  setTimeout(()=>{ t.classList.remove('show'); setTimeout(()=>t.remove(),400); }, 2200);
}
function topbar(title, back, extra){
  const el = h('div','ptitle pad', `<button class="iconbtn" id="back" aria-label="חזרה">➜</button><h2>${title}</h2>${extra||''}<div class="pill">⭐ <span>${S.stars}</span></div>`);
  el.querySelector('#back').onclick = ()=>{ SFX.tap(); back(); };
  return el;
}

/* =========================================================
   LESSON RUNNER (shared by all subjects)
   node: {id, kind, ...}   items: [{t:'type', ...}]
   hooks: { finish(L), back() }
   ========================================================= */
let L = null;
const EX = {};
function runLesson(node, items, hooks){
  clearFx();
  if(!items.length){ hooks.back(); return; }
  const maxH = S.settings.hearts ? (S.settings.heartsN||3) : 0;
  L = { node, items, i:0, stars:0, res:{}, missed:[], retried:false, start:Date.now(), hooks, seen:new Set(), double:false, pw:{}, maxH, hearts:maxH };
  app.innerHTML = `<div class="ltop pad"><button class="iconbtn" id="x" aria-label="יציאה">✕</button>
      <div class="bar"><div class="fill" id="fill"></div><span class="rk" id="rk">🚀</span></div></div>
    <div class="pwbar pad" id="pwbar"></div>
    <div class="stage pad" id="stage"></div>
    <div class="toast pad" id="toast"></div>`;
  document.getElementById('x').onclick = confirmExit;
  nextItem();
}
function setProgress(){
  const p = Math.round(100*L.i/L.items.length);
  document.getElementById('fill').style.width = p+'%';
  document.getElementById('rk').style.setProperty('--p', p+'%');
}
function nextItem(){
  setProgress();
  if(L.i>=L.items.length){
    if(!L.retried && L.missed.length){ L.retried=true; L.items.push(...L.missed.slice(0,2).map(it=>Object.assign({},it,{retry:true}))); }
    else { L.hooks.finish(L); return; }
  }
  const it = L.items[L.i]; const st = document.getElementById('stage'); st.innerHTML=''; st.scrollTop=0;
  L.heCue = S.settings.heAudio && !L.seen.has(it.t); L.seen.add(it.t);
  L.pw = {}; L.struck = false; renderPowers();
  let finished = false;
  const done = ok => {
    if(finished) return; finished = true;
    const key = it.key || (it.w && it.w.en);
    if(key) L.res[key] = (L.res[key]!==false) && ok;
    if(it.words) it.words.forEach(w=>{ if(L.res[w.en]===undefined) L.res[w.en]=true; });
    if(!ok && key && !it.retry) L.missed.push(it);
    if(!it.noStar) L.stars++;
    L.lastOk = ok; L.i++; nextItem();
  };
  (EX[it.t] || EX.listen)(st, it, done);
}
function confirmExit(){
  const o = h('div','overlay pad', `${robiSVG('')}<h2>לצאת מהשיעור?</h2><p>רובי יחכה לך במפה. אפשר להמשיך מתי שרוצים.</p>
    <div class="row"><button class="btn btn-go" id="stay">להמשיך לשחק</button><button class="btn btn-ghost" id="leave">לצאת</button></div>`);
  app.appendChild(o);
  o.querySelector('#stay').onclick = ()=>o.remove();
  o.querySelector('#leave').onclick = ()=>{ hush(); const b=L.hooks.back; L=null; b(); };
}

/* ---------- power-ups during a lesson ---------- */
function setPowers(p){ if(!L) return; L.pw = p||{}; renderPowers(); }
function renderPowers(){
  const bar = document.getElementById('pwbar'); if(!bar) return;
  const P = S.power;
  const keys = L.maxH ? ['hint','half','heart','double'] : ['hint','half','double'];
  bar.innerHTML = keys.map(k=>{
    const on = k==='double' ? (P.double>0 && !L.double) : k==='heart' ? (P.heart>0 && L.hearts<L.maxH) : (P[k]>0 && !!L.pw[k]);
    const lbl = k==='double' && L.double ? '✨ פעיל' : `${POWERS[k].e}<b>${P[k]||0}</b>`;
    return `<button class="pw ${k==='double'&&L.double?'active':''}" data-k="${k}" ${on?'':'disabled'} aria-label="${POWERS[k].name}">${lbl}</button>`;
  }).join('') + (L.maxH ? `<span class="hearts" aria-label="לבבות">${Array.from({length:L.maxH},(_,i)=>`<i class="${i<L.hearts?'':'off'}">${i<L.hearts?'❤️':'🤍'}</i>`).join('')}</span>` : '');
  bar.querySelectorAll('button').forEach(b=>b.onclick=()=>usePower(b.dataset.k));
}
function usePower(k){
  if(k==='heart'){ if(S.power.heart<1 || L.hearts>=L.maxH) return; S.power.heart--; L.hearts++; save(); SFX.rare(0); renderPowers(); return; }
  if(k==='double'){ if(S.power.double<1||L.double) return; S.power.double--; L.double=true; save(); SFX.rare(1); toast('good','<span class="big">✨</span><span>כל הכוכבים בשיעור הזה כפולים!</span>',1800); renderPowers(); return; }
  const fn = L.pw[k]; if(!fn || S.power[k]<1) return;
  if(fn()!==false){ S.power[k]--; save(); SFX.pop(); if(k==='hint') L.pw.hint=null; if(k==='half') L.pw.half=null; renderPowers(); }
}
/* A wrong answer costs one heart — at most one per question. Returns true when the hearts ran out. */
function strike(){
  if(!L || !L.maxH || L.struck || L.out) return false;
  L.struck = true; L.hearts--; renderPowers();
  const hs = document.querySelector('.hearts'); if(hs){ hs.classList.remove('hit'); void hs.offsetWidth; hs.classList.add('hit'); }
  if(L.hearts<=0){ L.out = true; setTimeout(outOfHearts, 900); return true; }
  return false;
}
function effortStars(){ if(L && L.stars){ S.stars += L.stars; S.total += L.stars; L.stars = 0; save(); } }
function outOfHearts(){
  if(!L) return;
  hush();
  const earned = L.stars;
  const o = h('div','overlay pad', `${robiSVG('')}<h2>💔 נגמרו הלבבות</h2>
    <p>לא נורא! טעויות הן חלק מהאימון. ${earned?`קיבלת ${earned}⭐ על המאמץ.`:''}</p>
    <div class="col">
      ${S.power.heart>0 ? `<button class="btn btn-sun" id="oh-pw">❤️ להשתמש בלב מהעזרים (יש ${S.power.heart})</button>` : ''}
      ${S.stars+earned>=CONTINUE_COST ? `<button class="btn btn-sun" id="oh-buy">❤️ להמשיך עם לב · ${CONTINUE_COST}⭐</button>` : ''}
      <button class="btn btn-go" id="oh-again">🔄 לנסות שוב מההתחלה</button>
      <button class="btn btn-ghost" id="oh-back">חזרה למפה</button>
    </div>`);
  app.appendChild(o);
  const resume = ()=>{ L.hearts=1; L.out=false; renderPowers(); o.remove(); };
  const pw = o.querySelector('#oh-pw'); if(pw) pw.onclick = ()=>{ S.power.heart--; save(); SFX.rare(0); resume(); };
  const bb = o.querySelector('#oh-buy'); if(bb) bb.onclick = ()=>{ effortStars(); S.stars -= CONTINUE_COST; save(); SFX.rare(0); resume(); };
  o.querySelector('#oh-again').onclick = ()=>{ effortStars(); const r=L.hooks.restart; L=null; r(); };
  o.querySelector('#oh-back').onclick = ()=>{ effortStars(); const b=L.hooks.back; L=null; b(); };
  say('Oh no!');
}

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
  const t=document.getElementById('toast'); if(!t) return;
  t.className='toast pad show '+kind; t.innerHTML=html;
  clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('show'), ms||1400);
}
function robiHappy(){ const r = document.querySelector('.prompt .robi'); if(r){ r.classList.remove('happy'); void r.offsetWidth; r.classList.add('happy'); } }
/* English success: one short spoken line (default: a praise phrase). opts: {gloss:[en,he], noFly, fly} */
async function success(target, line, opts){
  opts = opts||{};
  SFX.good();
  if(!opts.noFly) flyTo(target, opts.fly || '⭐');
  const p = pick(PRAISE);
  const [en, he] = opts.gloss || [line || p[0], line ? pick(PRAISE_HE) : p[1]];
  toast('good', `<span class="big">🎉</span><span><span class="en">${en}</span>${he}</span>`, 1700);
  robiHappy();
  await wait(200);
  await say(en);
  await wait(350);
}
/* Hebrew success for math (no English speech) */
async function successHe(target, msg){
  SFX.good(); flyTo(target, '⭐'); robiHappy();
  toast('good', `<span class="big">🎉</span><span>${msg||pick(PRAISE_HE)}</span>`, 1500);
  await wait(1100);
}
async function tryAgain(replay){
  SFX.soft();
  if(strike()) return;
  toast('try', `<span class="big">💪</span><span><span class="en">Try again!</span>${G('כמעט! נסה שוב','כמעט! נסי שוב')}</span>`, 1800);
  await wait(300);
  await say(replay ? `Try again! ${replay}` : 'Try again!');
}
function prompt(heText, enText){
  const p = h('div','prompt', robiSVG('') + `<button class="bubble">${heText}${enText?`<span class="en">${enText}</span>`:''}</button>`);
  const b = p.querySelector('.bubble'); b.dataset.he = cleanHe(heText);
  b.onclick = ()=>{ if(enText) say(cleanHe(enText)); else sayHe(heText); };
  return p;
}
function sayButton(text){
  const b = h('button','saybig','🔊'); b.setAttribute('aria-label','שמע שוב');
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
function kickGame(st, opts){
  const pitch = h('div','pitch');
  pitch.innerHTML = `<div class="goal"><div class="targets"></div></div><div class="keeper">🐙</div><div class="ball">⚽</div>`;
  st.appendChild(pitch);
  const goal = pitch.querySelector('.goal'), tg = pitch.querySelector('.targets'), keeper = pitch.querySelector('.keeper'), ball = pitch.querySelector('.ball');
  const dur = ms => reduced ? 1 : ms;
  let wrong = 0, busy = false, locked = false; const els=[];
  const centerOf = el => { const p = pitch.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left + r.width/2 - p.left, y: r.top + r.height/2 - p.top }; };
  const shoot = async target => {
    const b0 = centerOf(ball), c = centerOf(target), dx = c.x - b0.x, dy = c.y - b0.y;
    SFX.kick();
    const a = ball.animate([{transform:'translate(0,0) scale(1) rotate(0)'},{transform:`translate(${dx*0.5}px,${dy*0.6}px) scale(.8) rotate(360deg)`,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.6) rotate(720deg)`}],
      {duration:dur(560), easing:'cubic-bezier(.2,.7,.4,1)', fill:'forwards'});
    await a.finished.catch(()=>{}); return a;
  };
  const keeperTo = x => { const kc = centerOf(keeper), w = pitch.clientWidth/2; keeper.classList.add('stop');
    keeper.animate([{transform:`translateX(${kc.x - w}px)`},{transform:`translateX(${x - w}px) rotate(${x < w ? -25 : 25}deg)`}],{duration:dur(300),fill:'forwards',easing:'ease-out'}); };
  const banner = (txt, saved) => { const g = h('div','goaltxt'+(saved?' saved':''), `<span class="en">${txt}</span>`); pitch.appendChild(g); setTimeout(()=>g.remove(), 1500); };
  opts.items.forEach(o => {
    const b = h('button','target', opts.render(o)); b._o = o; b.setAttribute('aria-label','בעיטה לכאן'); els.push(b);
    b.onclick = async () => {
      if(busy || locked || b.disabled) return; busy = true;
      if(opts.isRight(o)){
        locked = true; setPowers({});
        const c = centerOf(b); keeperTo(c.x < pitch.clientWidth/2 ? pitch.clientWidth*0.78 : pitch.clientWidth*0.22);
        await shoot(b);
        b.classList.add('right'); goal.classList.add('shake'); SFX.cheer(); banner('GOAL!'); confetti(30);
        await opts.onGoal(b, wrong);
      } else {
        wrong++;
        keeperTo(centerOf(b).x);
        const a = await shoot(b);
        SFX.whistle(); banner('Saved!', true);
        b.classList.add('wrong'); b.disabled = true;
        if(wrong >= 2) els.forEach(x => { if(opts.isRight(x._o)) x.classList.add('hint'); });
        await wait(500);
        a.cancel(); keeper.getAnimations().forEach(k=>k.cancel()); keeper.classList.remove('stop');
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
/* stars, day log, pet growth. returns stars earned */
function rewardLesson(bonus){
  let got = L.stars * (L.double ? 2 : 1) + (bonus||0);
  S.stars += got; S.total += got;
  const d = dayRec(); d.lessons++; d.ms += Date.now()-L.start;
  if(S.pet) S.pet.xp += 2;
  save(); return got;
}
/* opts: {stars, title (html), sticker, stickerSmall, chips (html), coplay, pack, onBind(o), back} */
function celebrate(opts){
  SFX.win(); confetti(60);
  const o = h('div','overlay celebrate pad');
  const st = opts.sticker;
  o.innerHTML = `<div class="row" style="align-items:flex-end">${robiSVG('dance')}${petHTML(S.pet,'cele')}</div>
    <h2>${opts.title}</h2>
    <div class="stars">⭐ +${opts.stars}${L&&L.double?' <small>(כפול!)</small>':''}</div>
    ${st ? `<div class="sticker ${opts.stickerSmall?'en small':''}">${st}</div><p>מדבקה חדשה לאלבום! 📒</p>` : ''}
    <p>${pick(S.gender==='f'?EFFORT_F:EFFORT_M)}</p>
    ${opts.chips||''}
    ${opts.pack ? `<button class="btn btn-sun" id="pk">🎁 חבילת קלפים במתנה! לפתוח</button>` : ''}
    ${opts.coplay ? `<div class="coplay"><strong>🤝 להורה: משחק ביחד</strong><br>${opts.coplay}</div>` : ''}
    <button class="btn btn-go" id="cont">ממשיכים ⬅</button>`;
  app.appendChild(o);
  if(opts.onBind) opts.onBind(o);
  const pk = o.querySelector('#pk');
  if(pk) pk.onclick = ()=>{ pk.remove(); openPack(true, ()=>{}); };
  o.querySelector('#cont').onclick = ()=>{
    SFX.tap();
    const go = ()=>{ L=null; opts.back(); };
    if(pk){ openPack(true, go); return; }                       // don't lose a gift pack
    const mins = (Date.now()-sessionStart)/60000;
    if(S.settings.breakMin>0 && mins>=S.settings.breakMin && !breakShown){ breakShown=true; breakTime(go); }
    else go();
  };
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
   CARDS
   ========================================================= */
function cardHTML(c, opts){
  opts = opts||{};
  if(opts.hidden) return `<div class="tcard back ${opts.small?'small':''}"><span>?</span></div>`;
  const count = S.cards[c.id]||0;
  return `<div class="tcard r${c.r} ${opts.small?'small':''} ${count||opts.show?'':'miss'}">
    <div class="tc-e">${c.e}</div><div class="tc-n">${count||opts.show?c.n:'???'}</div>
    ${opts.small ? '' : `<div class="tc-st"><span>⚡${c.pw}</span><span>💨${c.sp}</span></div><div class="tc-r">${RARITY[c.r].name}</div>`}
    ${count>1 && opts.small ? `<b class="tc-x">×${count}</b>`:''}
  </div>`;
}
function drawCard(){
  const roll = Math.random()*100; let acc=0, r=0;
  for(let i=0;i<RARITY.length;i++){ acc+=RARITY[i].w; if(roll<acc){ r=i; break; } }
  return pick(CARDS.filter(c=>c.r===r));
}
/* a pack of 3; at least one card is new while any are missing */
function rollPack(){
  const got = [drawCard(), drawCard(), drawCard()];
  const missing = CARDS.filter(c=>!S.cards[c.id] && !got.includes(c));
  if(missing.length && got.every(c=>S.cards[c.id])) got[2] = pick(missing);
  return got;
}
function openPack(free, then){
  if(!free){ if(S.stars < PACK_COST){ SFX.soft(); toastLite(`צריך עוד ${PACK_COST-S.stars} ⭐ בשביל חבילה`); return; } S.stars -= PACK_COST; }
  const got = rollPack(); const dupFlags = [];
  let refund = 0;
  got.forEach(c=>{ const had = S.cards[c.id]||0; dupFlags.push(had>0); if(had>0) refund += DUP_REFUND; S.cards[c.id] = had+1; });
  S.stars += refund; save();
  const o = h('div','overlay pad packov', `<h2>${free?'🎁 חבילה במתנה!':'🃏 חבילה חדשה!'}</h2><p>${G('לחץ','לחצי')} על כל קלף כדי להפוך אותו</p>
    <div class="packrow">${got.map((c,i)=>`<button class="flipc" data-i="${i}"><div class="fin"><div class="ff fb">${cardHTML(c,{hidden:true})}</div><div class="ff ft">${cardHTML(c,{show:true})}</div></div></button>`).join('')}</div>
    <p id="pmsg" class="note"></p><button class="btn btn-go" id="pok" hidden>מעולה! ⬅</button>`);
  app.appendChild(o);
  let flipped = 0;
  o.querySelectorAll('.flipc').forEach(b=>b.onclick=()=>{
    if(b.classList.contains('open')) return;
    b.classList.add('open'); const c = got[+b.dataset.i]; flipped++;
    const dup = dupFlags[+b.dataset.i];
    if(c.r>0){ SFX.rare(c.r); if(c.r>=2) confetti(30+c.r*15); } else SFX.flip();
    if(dup) b.insertAdjacentHTML('beforeend', `<span class="dup">כפול! +${DUP_REFUND}⭐</span>`);
    else b.insertAdjacentHTML('beforeend', `<span class="dup new">חדש!</span>`);
    if(flipped===3){ o.querySelector('#pok').hidden=false; const s = seriesDone(); o.querySelector('#pmsg').innerHTML = s ? `🏆 השלמת את הסדרה "${s.name}"! +50⭐` : `יש לך ${ownedCount()} מתוך ${CARDS.length} קלפים`; }
  });
  o.querySelector('#pok').onclick = ()=>{ o.remove(); then(); };
}
function ownedCount(){ return CARDS.filter(c=>S.cards[c.id]).length; }
function seriesDone(){
  S.seriesDone = S.seriesDone || {};
  for(const s of SERIES){ if(!S.seriesDone[s.id] && CARDS.filter(c=>c.s===s.id).every(c=>S.cards[c.id])){ S.seriesDone[s.id]=true; S.stars+=50; save(); confetti(80); return s; } }
  return null;
}

/* =========================================================
   SPLASH / PROFILES / HUB
   ========================================================= */
function splash(){
  clearFx(); L=null;
  const ps = STORE.profiles;
  app.innerHTML = `<div class="splash pad">
    ${robiSVG('bob', ps[0]&&ps[0].color)}
    <h1>רובי<small><span class="en">English</span> · חשבון</small></h1>
    ${ps.length ? '<p>מי משחק היום?</p>' : '<p>היי! אני רובי, רובוט מהחלל 🚀 נלמד ביחד אנגלית וחשבון?</p>'}
    <div class="plist" id="plist"></div>
  </div>`;
  const list = document.getElementById('plist');
  ps.forEach(p=>{
    const b = h('button','pbtn', `${robiSVG('', p.color, p.hat, p.face)}<span><b>${p.name||'שחקן'}</b><small>כיתה ${GRADES[p.grade-1]} · ⭐ ${p.stars}</small></span>`);
    b.onclick = ()=>enterProfile(p);
    list.appendChild(b);
  });
  const add = h('button','btn '+(ps.length?'btn-ghost':'btn-go'), ps.length ? '➕ ילד/ה חדש/ה' : 'יאללה, מתחילים! 🚀');
  add.onclick = ()=>{ ac(); SFX.tap(); profileForm(); };
  list.appendChild(add);
}
function enterProfile(p){
  ac(); SFX.tap();
  S = p; STORE.cur = p.id; save();
  Promise.race([say('Hello!'), wait(1500)]);
  hub();
}
function profileForm(edit){
  const p = edit || null;
  const o = h('div','overlay pad', `<h2>${p?'עריכת פרופיל':'מי ישחק עם רובי?'}</h2>
    <form class="form pform" id="pf">
      <label for="pname">שם</label><input id="pname" maxlength="16" autocomplete="off" value="${p?p.name:''}" placeholder="למשל: נועה">
      <label>בן או בת?</label><div class="seg" id="pg"><button type="button" data-v="m">בן</button><button type="button" data-v="f">בת</button></div>
      <label>כיתה</label><div class="seg" id="pgr">${GRADES.map((g,i)=>`<button type="button" data-v="${i+1}">${g}</button>`).join('')}</div>
      <div class="row"><button class="btn btn-go" type="submit">${p?'שמירה':'יאללה! 🚀'}</button><button class="btn btn-ghost" type="button" id="pcancel">ביטול</button></div>
    </form>`);
  app.appendChild(o);
  let gender = p?p.gender:'m', grade = p?p.grade:2;
  const segs = (id, val, set) => { const el=o.querySelector(id); const upd=()=>el.querySelectorAll('button').forEach(b=>b.classList.toggle('on', b.dataset.v==String(val()))); el.querySelectorAll('button').forEach(b=>b.onclick=()=>{ set(b.dataset.v); SFX.tap(); upd(); }); upd(); };
  segs('#pg', ()=>gender, v=>gender=v); segs('#pgr', ()=>grade, v=>grade=+v);
  o.querySelector('#pcancel').onclick = ()=>o.remove();
  o.querySelector('#pf').onsubmit = e=>{
    e.preventDefault();
    const name = o.querySelector('#pname').value.trim() || (gender==='f'?'שחקנית':'שחקן');
    if(p){ p.name=name; p.gender=gender; p.grade=grade; save(); o.remove(); if(typeof parents==='function' && document.querySelector('.parents')) parents(p.id); return; }
    const used = STORE.profiles.map(x=>x.color);
    const color = ['blue','green','pink','purple','yellow','red'].find(c=>!used.includes(c)) || 'blue';
    const np = newProfile({ name, gender, grade, color, owned:{ color:[color,'blue'], hat:['none'], face:['none'], ship:[], view:['earth'] } });
    STORE.profiles.push(np); save(); o.remove(); enterProfile(np);
  };
}
function hud(){
  const lessons = Math.min(3, dayRec().lessons);
  return `<div class="hud pad">
    <button class="pill" id="b-prof" aria-label="החלפת שחקן">👤 ${S.name||''}</button>
    <div class="pill">⭐ <span>${S.stars}</span></div>
    <div class="pill battery" title="שיעורים היום">🔋<span class="cells">${[0,1,2].map(i=>`<i class="cell ${i<lessons?'on':''}"></i>`).join('')}</span></div>
    <div class="sp"></div>
    <button class="iconbtn small" id="b-parent" aria-label="אזור הורים">⚙️</button>
  </div>`;
}
function hub(){
  clearFx(); L=null;
  const enDone = PATH.filter(n=>S.done[n.id]).length;
  const mp = mathProgress(S.grade);
  S.visits = (S.visits||0) + 1; save();
  const greet = S.visits===1 ? `נעים להכיר, ${S.name}! אני רובי 🤖` : pick([`היי ${S.name}!`, `${G('מוכן','מוכנה')} למסע, ${S.name}?`, `איזה כיף שחזרת, ${S.name}!`]);
  app.innerHTML = hud() + `<div class="panel pad hub">
    <div class="hubhero"><div class="hubbub">${greet}</div><div class="hubchars">${robiSVG('bob')}${petHTML(S.pet,'hubpet')}</div></div>
    <button class="subj s-en" id="go-en"><span class="si">🔤</span><span class="st"><b>אנגלית</b><small>${enDone} מתוך ${PATH.length} שלבים</small></span><span class="sbar"><i style="width:${Math.round(100*enDone/PATH.length)}%"></i></span></button>
    <button class="subj s-ma" id="go-ma"><span class="si">🔢</span><span class="st"><b>חשבון · כיתה ${GRADES[S.grade-1]}</b><small>${mp.done} מתוך ${mp.total} שלבים</small></span><span class="sbar"><i style="width:${Math.round(100*mp.done/Math.max(1,mp.total))}%"></i></span></button>
    <div class="nav">
      <button data-t="robi"><span>🤖</span>רובי</button><button data-t="cards"><span>🃏</span>קלפים</button>
      <button data-t="ship"><span>🚀</span>חללית</button><button data-t="pet"><span>🐾</span>חיה</button><button data-t="power"><span>⚡</span>עזרים</button>
    </div>
  </div>`;
  document.getElementById('b-prof').onclick = ()=>{ SFX.tap(); splash(); };
  document.getElementById('b-parent').onclick = parentGate;
  document.getElementById('go-en').onclick = ()=>{ SFX.tap(); englishMap(); };
  document.getElementById('go-ma').onclick = ()=>{ SFX.tap(); mathMap(S.grade); };
  app.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>{ SFX.tap(); shop(b.dataset.t); });
}

/* =========================================================
   SHOP: Robi looks · cards · spaceship · pet · power-ups
   ========================================================= */
function shop(tab){
  clearFx();
  const tabs = [['robi','🤖 רובי'],['cards','🃏 קלפים'],['ship','🚀 חללית'],['pet','🐾 חיה'],['power','⚡ עזרים']];
  app.innerHTML = ''; app.appendChild(topbar('החנות של רובי', hub));
  app.insertAdjacentHTML('beforeend', `<div class="tabs scroll pad">${tabs.map(([k,l])=>`<button data-t="${k}" class="${k===tab?'on':''}">${l}</button>`).join('')}</div><div class="panel pad shop" id="pn"></div>`);
  app.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{ SFX.tap(); shop(b.dataset.t); });
  const pn = document.getElementById('pn');
  ({robi:shopRobi, cards:shopCards, ship:shopShip, pet:shopPet, power:shopPower})[tab](pn);
}
function buy(cost, onOk){
  if(S.stars>=cost){ S.stars-=cost; onOk(); save(); SFX.win(); confetti(30); return true; }
  SFX.soft(); toastLite(`צריך עוד ${cost-S.stars} ⭐. ${G('בוא','בואי')} נשחק ונאסוף!`); return false;
}
function shopRobi(pn){
  pn.appendChild(h('div','shopbox', robiSVG('bob')));
  pn.appendChild(h('p','note','כל תרגיל שמשלימים נותן ⭐. הדברים היקרים שווים חיסכון!'));
  const section = (title, items, kind) => {
    const wrap = h('div'); wrap.appendChild(h('h3','',title)); const g=h('div','sgrid');
    Object.entries(items).forEach(([id,[val,cost,name]])=>{
      const own = S.owned[kind].includes(id), on = S[kind]===id;
      const b = h('button','sitem'+(on?' on':'')+(own?'':' lock'));
      b.innerHTML = (kind==='color' ? `<span class="sw" style="background:${val}"></span>` : `<span>${val||'🚫'}</span>`) + `<span class="cost">${own ? (on?'✓':name) : '⭐'+cost}</span>`;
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
  const top = h('div','cardtop', `<div><b>${ownedCount()} / ${CARDS.length}</b><small>קלפים באוסף</small></div><button class="btn btn-sun" id="buyp">🃏 חבילה · ${PACK_COST}⭐</button>`);
  pn.appendChild(top);
  top.querySelector('#buyp').onclick = ()=>openPack(false, ()=>shop('cards'));
  pn.appendChild(h('p','note',`בכל חבילה 3 קלפים, ולפחות אחד חדש. קלף כפול מחזיר ${DUP_REFUND}⭐. מי שמסיים אתגר מקבל חבילה במתנה. השלמת סדרה שלמה = +50⭐.`));
  SERIES.forEach(s=>{
    const cs = CARDS.filter(c=>c.s===s.id), have = cs.filter(c=>S.cards[c.id]).length;
    const sec = h('div','cseries', `<h3>${s.e} ${s.name} <small>${have}/${cs.length}</small></h3>`);
    const g = h('div','cgrid');
    cs.forEach(c=>{ const b = h('button','cbtn', cardHTML(c,{small:true})); b.onclick=()=>{ if(!S.cards[c.id]) return; SFX.flip(); showCard(c); }; g.appendChild(b); });
    sec.appendChild(g); pn.appendChild(sec);
  });
}
function showCard(c){
  const o = h('div','overlay pad', `<div class="bigcard">${cardHTML(c)}</div><p>יש לך ${S.cards[c.id]} ${S.cards[c.id]>1?'עותקים':'עותק'}</p><button class="btn btn-go" id="cok">סגירה</button>`);
  app.appendChild(o); o.querySelector('#cok').onclick=()=>o.remove();
}
function shipScene(){
  return `<div class="ship"><div class="win">${VIEWS[S.view][0]}</div><div class="floor"></div>
    ${SHIP.filter(it=>S.owned.ship.includes(it.id)).map(it=>`<button class="sh-it ${it.box?'box':''}" data-id="${it.id}" style="left:${it.x}%;top:${it.y}%;font-size:${it.s}px" aria-label="${it.name}">${it.e}</button>`).join('')}
    <div class="sh-robi">${robiSVG('bob')}</div>${S.pet?`<div class="sh-pet">${petHTML(S.pet)}</div>`:''}</div>`;
}
function shopShip(pn){
  pn.appendChild(h('div','', shipScene()));
  pn.querySelectorAll('.sh-it').forEach(b=>b.onclick=()=>{ SFX.pop(); b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig'); });
  pn.appendChild(h('p','note',`החללית של רובי. ${G('קנה','קני')} דברים והם יופיעו בפנים. ${S.owned.ship.length} מתוך ${SHIP.length}.`));
  const g1 = h('div','sgrid');
  Object.entries(VIEWS).forEach(([id,[e,cost,name]])=>{
    const own=S.owned.view.includes(id), on=S.view===id;
    const b=h('button','sitem'+(on?' on':'')+(own?'':' lock'), `<span>${e}</span><span class="cost">${own?(on?'✓':name):'⭐'+cost}</span>`);
    b.onclick=()=>{ if(own){ S.view=id; save(); shop('ship'); return; } if(buy(cost,()=>{ S.owned.view.push(id); S.view=id; })) shop('ship'); };
    g1.appendChild(b);
  });
  pn.appendChild(h('h3','','🪟 הנוף בחלון')); pn.appendChild(g1);
  const g2 = h('div','sgrid');
  SHIP.forEach(it=>{
    const own=S.owned.ship.includes(it.id);
    const b=h('button','sitem'+(own?' on':' lock'), `<span>${it.e}</span><span class="cost">${own?'✓':'⭐'+it.cost}</span>`);
    b.setAttribute('aria-label', it.name);
    b.onclick=()=>{ if(own){ toastLite(`${it.name} כבר בחללית`); return; } if(buy(it.cost,()=>S.owned.ship.push(it.id))) shop('ship'); };
    g2.appendChild(b);
  });
  pn.appendChild(h('h3','','🛋️ ריהוט וצעצועים')); pn.appendChild(g2);
}
function shopPet(pn){
  if(!S.pet){
    pn.appendChild(h('p','note',`${G('בחר','בחרי')} ביצה (${PET_COST}⭐). היא תבקע אחרי כמה שיעורים, והחיה תגדל ככל ש${G('תתאמן','תתאמני')}!`));
    const g=h('div','sgrid');
    Object.entries(PETS).forEach(([id,[e,name]])=>{
      const b=h('button','sitem lock', `<span>🥚</span><span class="cost">${name} ${e}</span>`);
      b.onclick=()=>{ if(buy(PET_COST,()=>{ S.pet={type:id, xp:0, name}; })){ say('Wow! An egg!'); shop('pet'); } };
      g.appendChild(b);
    });
    pn.appendChild(g); return;
  }
  const p=S.pet, st=petStage(p), nx=petNext(p);
  const t = today(); const treats = S.treats[t]||0;
  pn.appendChild(h('div','petbox', `${petHTML(p,'big')}<h3>${p.name} · ${st.label}</h3>
    <div class="xpbar"><i style="width:${nx?Math.round(100*p.xp/nx):100}%"></i></div>
    <p class="note">${nx ? (st.n===0 ? `עוד ${nx-p.xp} נקודות והביצה תבקע! כל שיעור = 2 נקודות.` : `עוד ${nx-p.xp} נקודות לשלב הבא. כל שיעור = 2 נקודות.`) : `${p.name} כבר גיבור/ה! ✨`}</p>
    <button class="btn btn-sun" id="treat" ${treats>=3?'disabled':''}>🍪 פינוק · ${TREAT_COST}⭐ ${treats>=3?'(מספיק להיום)':''}</button>`));
  const tb = pn.querySelector('#treat');
  tb.onclick = ()=>{ if(buy(TREAT_COST, ()=>{ p.xp+=1; S.treats={[t]:treats+1}; })){ const pe=pn.querySelector('.pet'); pe.classList.add('yum'); setTimeout(()=>shop('pet'),700); } };
}
function shopPower(pn){
  pn.appendChild(h('p','note','עזרים משתמשים בהם בזמן שיעור, בשורת הכפתורים שמתחת לפס ההתקדמות.'));
  Object.entries(POWERS).forEach(([k,p])=>{
    const row = h('div','prow', `<span class="pe">${p.e}</span><span class="pt"><b>${p.name}</b><small>${p.info}</small></span><span class="pc">יש לך ${S.power[k]}</span><button class="btn btn-sun">⭐${p.cost}</button>`);
    row.querySelector('button').onclick=()=>{ if(buy(p.cost, ()=>S.power[k]++)) shop('power'); };
    pn.appendChild(row);
  });
}

/* =========================================================
   PARENTS
   ========================================================= */
function parentGate(){
  clearFx();
  const a = 3+Math.floor(Math.random()*7), b = 3+Math.floor(Math.random()*6);
  app.innerHTML = ''; app.appendChild(topbar('אזור הורים', hub));
  app.insertAdjacentHTML('beforeend', `<form class="gate pad" id="gf"><p>כדי להיכנס, פתרו את התרגיל:</p><p style="font-size:30px;font-family:var(--display)" dir="ltr">${a} × ${b} = ?</p>
    <input id="ga" type="number" inputmode="numeric" autocomplete="off" aria-label="תשובה"><button class="btn btn-sun" type="submit">כניסה</button><p class="note" id="gm"></p></form>`);
  document.getElementById('gf').onsubmit = e=>{ e.preventDefault(); if(+document.getElementById('ga').value===a*b) parents(S.id); else document.getElementById('gm').textContent='לא נכון, נסו שוב.'; };
}
function parents(pid){
  const P = STORE.profiles.find(p=>p.id===pid) || S;
  const words = Object.values(P.words).filter(w=>w.s>0), strongW = words.filter(w=>w.s>=3).length;
  const sk = Object.values(P.math.skills).filter(s=>s.s>0), strongS = sk.filter(s=>s.s>=3).length;
  const days = Object.keys(P.days).length, mins = Math.round(Object.values(P.days).reduce((s,d)=>s+(d.ms||0),0)/60000);
  const st = P.settings;
  app.innerHTML = ''; app.appendChild(topbar('אזור הורים', hub));
  app.insertAdjacentHTML('beforeend', `<div class="panel pad parents">
    <div class="tabs">${STORE.profiles.map(p=>`<button data-p="${p.id}" class="${p.id===P.id?'on':''}">${p.name}</button>`).join('')}</div>
    <div class="stat"><div><b>${words.length}</b><span>מילים באנגלית</span></div><div><b>${sk.length}</b><span>נושאים בחשבון</span></div><div><b>${days}</b><span>ימי משחק</span></div></div>
    <p class="note">כיתה ${GRADES[P.grade-1]} · מילים חזקות: ${strongW} · נושאי חשבון שנשלטו: ${strongS} · זמן תרגול: כ-${mins} דקות · ⭐ ${P.total} כוכבים נאספו.</p>
    ${mathReport(P)}
    <div class="row"><button class="btn btn-ghost" id="edit">✏️ שם, כיתה ומין</button><button class="btn btn-ghost" id="addp">➕ ילד/ה נוסף/ת</button></div>
    <form class="form" id="sf">
      <div class="setrow"><label for="s-he">תרגום לעברית בכרטיסי מילים<small>עוזר בהתחלה. אפשר לכבות כשהמילים כבר מוכרות.</small></label><input type="checkbox" id="s-he" ${st.he?'checked':''}></div>
      <div class="setrow"><label for="s-tr">הגייה באותיות עבריות<small>למשל dog ← דוֹג</small></label><input type="checkbox" id="s-tr" ${st.tr?'checked':''}></div>
      <div class="setrow"><label for="s-heaudio">הקראת ההוראות בעברית<small>רובי מקריא בקול את ההוראה בעברית בפעם הראשונה שכל סוג משחק מופיע בשיעור. מתאים לילדים שעוד לא קוראים. ${heVoice?'':'⚠️ לא נמצא קול עברי בדפדפן הזה.'}</small></label><input type="checkbox" id="s-heaudio" ${st.heAudio?'checked':''}></div>
      <div class="setrow"><label for="s-hearts">לבבות (פסילות)<small>כל שלב מתחיל עם לבבות. טעות מורידה לב (לכל היותר אחד לשאלה). כשנגמרים, מתחילים את השלב מחדש או ממשיכים עם לב.</small></label><input type="checkbox" id="s-hearts" ${st.hearts?'checked':''}></div>
      <div class="setrow"><label for="s-heartsn">כמה לבבות בכל שלב</label><select id="s-heartsn"><option value="3">3</option><option value="4">4</option><option value="5">5</option></select></div>
      <div class="setrow"><label for="s-rate">מהירות הדיבור באנגלית</label><select id="s-rate"><option value="0.65">איטי</option><option value="0.8">רגיל לילדים</option><option value="0.95">מהיר</option></select></div>
      <div class="setrow"><label for="s-break">תזכורת להפסקה אחרי<small>רובי יציע לנוח. לא חוסם את המשחק.</small></label><select id="s-break"><option value="10">10 דק׳</option><option value="15">15 דק׳</option><option value="20">20 דק׳</option><option value="0">בלי</option></select></div>
      <div class="setrow"><label for="s-mic">תרגילי דיבור עם מיקרופון<small>באתגרי האנגלית. עובד רק בדפדפנים שתומכים בזיהוי דיבור.</small></label><input type="checkbox" id="s-mic" ${st.mic?'checked':''}></div>
      <button class="btn btn-ghost" type="button" id="test">🔊 בדיקת קול</button>
    </form>
    <div class="tips"><h3>💡 מה אומר המחקר</h3><ul>
      <li><b>10–15 דקות ביום</b> עדיף על שעה פעם בשבוע. הסוללה של רובי מראה 3 שיעורים ביום.</li>
      <li><b>שבחו מאמץ, לא "כמה את/ה חכם/ה".</b> "ראיתי שהתאמצת" עדיף על "את/ה גאון".</li>
      <li><b>טעויות הן חלק מהלמידה.</b> בכל שלב יש לבבות, וטעות מורידה לב אחד לכל היותר לשאלה. בחשבון, בטעות ראשונה מופיע רמז ובשנייה דרך הפתרון. אם ילד מתייאש, אפשר להוסיף לבבות או לכבות אותם כאן.</li>
      <li><b>חזרה מרווחת ומעורבבת:</b> מילים ונושאים חוזרים אחרי יום, כמה ימים, שבוע ושבועיים. "תרגול מעורב" מערבב נושאים, וזה משפר את הזכירה לטווח ארוך.</li>
      <li><b>אנגלית:</b> קודם מקשיבים, אחר כך מדברים. משפטים כמו Great job נלמדים כ"גוש" אחד מחזרה. אחרי כל אתגר יש רעיון למשחק משותף בבית.</li>
      <li><b>חשבון:</b> התוכן לפי תכנית משרד החינוך. כיתות א׳–ג׳ לפי התכנית החדשה, ד׳–ו׳ לפי תכנית 2006 שעדיין בתוקף בתשפ"ז. אפשר לבחור גם כיתה נמוכה יותר לחזרה.</li>
      <li><b>הכוכבים והקלפים</b> נקנים רק בכוכבים מהלמידה. אין במשחק קניות בכסף אמיתי ואין פרסומות.</li>
    </ul></div>
    <div id="rz" class="row"><button class="btn danger" type="button" id="reset">איפוס ההתקדמות של ${P.name}</button></div>
    <p class="note">ההתקדמות נשמרת רק בדפדפן הזה, במכשיר הזה.</p>
  </div>`);
  app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>parents(b.dataset.p));
  document.getElementById('s-rate').value = String(st.rate);
  document.getElementById('s-break').value = String(st.breakMin);
  document.getElementById('s-heartsn').value = String(st.heartsN||3);
  const upd = ()=>{ st.he=document.getElementById('s-he').checked; st.tr=document.getElementById('s-tr').checked; st.mic=document.getElementById('s-mic').checked;
    st.heAudio=document.getElementById('s-heaudio').checked; st.hearts=document.getElementById('s-hearts').checked; st.heartsN=+document.getElementById('s-heartsn').value; st.rate=+document.getElementById('s-rate').value; st.breakMin=+document.getElementById('s-break').value; save(); };
  document.getElementById('sf').addEventListener('change', upd);
  document.getElementById('sf').addEventListener('submit', e=>e.preventDefault());
  document.getElementById('test').onclick = async ()=>{
    SFX.good(); await say('Hello! I am Robi.'); if(heVoice) await sayHe('שלום! אני רובי.');
    if(NATIVE && ttsError && CP.TextToSpeech){
      const t = document.getElementById('test'); t.insertAdjacentHTML('afterend', `<p class="note">לא הצלחתי לדבר באנגלית בטלפון הזה. כדאי לבדוק בהגדרות: "המרת טקסט לדיבור" ← מנוע של Google ← להתקין אנגלית.</p><button class="btn btn-ghost" type="button" id="ttsinst">פתיחת התקנת קולות</button>`);
      document.getElementById('ttsinst').onclick = ()=>CP.TextToSpeech.openInstall().catch(()=>{});
    }
  };
  document.getElementById('edit').onclick = ()=>profileForm(P);
  document.getElementById('addp').onclick = ()=>profileForm();
  document.getElementById('reset').onclick = ()=>{
    const rz = document.getElementById('rz');
    rz.innerHTML = `<div class="setrow" style="width:100%"><label>בטוחים? המילים, הכוכבים, הקלפים והחללית של ${P.name} יימחקו.</label></div>
      <button class="btn danger" type="button" id="yes">כן, לאפס</button><button class="btn danger" type="button" id="del">למחוק את הפרופיל</button><button class="btn btn-ghost" type="button" id="no">ביטול</button>`;
    document.getElementById('yes').onclick = ()=>{ const i=STORE.profiles.indexOf(P); const np=newProfile({id:P.id,name:P.name,grade:P.grade,gender:P.gender,color:P.color,owned:{color:[P.color,'blue'],hat:['none'],face:['none'],ship:[],view:['earth']}}); STORE.profiles[i]=np; if(S===P) S=np; save(); parents(np.id); };
    document.getElementById('del').onclick = ()=>{ STORE.profiles = STORE.profiles.filter(x=>x!==P); if(S===P){ S=null; STORE.cur=null; } save(); if(S) parents(S.id); else splash(); };
    document.getElementById('no').onclick = ()=>parents(P.id);
  };
}

/* =========================================================
   BOOT
   ========================================================= */
async function boot(){
  if(NATIVE){
    // progress saved natively wins over a cleared WebView storage
    try{ if(CP.Preferences){ const r = await CP.Preferences.get({key:KEY}); if(r && r.value && !localStorage.getItem(KEY)){ localStorage.setItem(KEY, r.value); STORE = loadStore(); S = STORE.profiles.find(p=>p.id===STORE.cur) || null; } } }catch(e){}
    try{ if(CP.TextToSpeech){ const r = await CP.TextToSpeech.isLanguageSupported({lang:'he-IL'}); if(r && r.supported) heVoice = {native:true}; } }catch(e){}
    // Android back button: close a dialog, leave a lesson, or go one screen back
    if(CP.App) CP.App.addListener('backButton', ()=>{
      const ov = app.querySelector('.overlay');
      if(ov && !ov.classList.contains('celebrate') && !ov.querySelector('#oh-again')){ ov.remove(); return; }
      if(ov) return;
      if(L){ confirmExit(); return; }
      const back = document.getElementById('back'); if(back){ back.click(); return; }
      if(document.querySelector('.hub')){ splash(); return; }
      CP.App.exitApp();
    });
  }
  splash();
}
window.addEventListener('DOMContentLoaded', boot);
