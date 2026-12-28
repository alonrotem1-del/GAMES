'use strict';
/* =========================================================
   ROBI ENGLISH — content, map, exercises
   Uses globals from core.js (S, app, say, SFX, runLesson, ...)
   ========================================================= */
function W(en, e, he, tr, o){ return Object.assign({en, e, he, tr}, o||{}); }

const UNITS = [
  { id:'hello', name:'שלום!', en:'Hello', icon:'👋', color:'#ffc93c', fly:'⭐', q:null,
    home:'כשנכנסים הביתה או יוצאים, אמרו זה לזה <b>Hello</b>. שאלו שאלות פשוטות שעונים עליהן <b>Yes</b> או <b>No</b>.',
    words:[ W('hello','👋','שלום','הֶלוֹ'), W('yes','👍','כן','יֶס'), W('no','👎','לא','נוֹ'),
            W('boy','👦','ילד','בּוֹי'), W('girl','👧','ילדה','גֶרְל'), W('robot','🤖','רובוט','רוֹבּוֹט') ] },
  { id:'colors', name:'צבעים', en:'Colors', icon:'🌈', color:'#ff8fcf', fly:'🎨', q:'none',
    home:'משחק "אני רואה משהו...": אתם אומרים <b>red</b>, והילדים רצים לגעת במשהו אדום בבית. אחר כך מתחלפים!',
    words:[ W('red','🔴','אדום','רֶד'), W('blue','🔵','כחול','בְּלוּ'), W('green','🟢','ירוק','גְרִין'), W('yellow','🟡','צהוב','יֶלוֹ'),
            W('orange','🟠','כתום','אוֹרֶנְג׳'), W('purple','🟣','סגול','פֶּרְפֶּל'), W('black','⚫','שחור','בְּלֶק'), W('white','⚪','לבן','וַוייט') ] },
  { id:'animals', name:'חיות', en:'Animals', icon:'🐶', color:'#38d88f', fly:'🦴', q:'a',
    home:'שחקו "מה החיה?": אתם משמיעים קול של חיה, והילדים אומרים את השם באנגלית (<b>dog</b>, <b>cat</b>...).',
    words:[ W('dog','🐶','כלב','דוֹג'), W('cat','🐱','חתול','קֶט'), W('fish','🐟','דג','פִישׁ'), W('bird','🐦','ציפור','בֶּרְד'),
            W('cow','🐮','פרה','קַאוּ'), W('horse','🐴','סוס','הוֹרְס'), W('duck','🦆','ברווז','דַאק'), W('frog','🐸','צפרדע','פְרוֹג') ] },
  { id:'football', name:'כדורגל', en:'Football', icon:'⚽', color:'#53d3f5', fly:'⚽', q:'a',
    home:'כשאתם בחוץ עם כדור, אמרו יחד באנגלית: <b>ball</b>, <b>goal</b>! מי שמבקיע צועק <b>Goal!</b>',
    words:[ W('ball','⚽','כדור','בּוֹל'), W('goal','🥅','שער','גוֹל'), W('shoe','👟','נעל','שׁוּ'), W('shirt','👕','חולצה','שֶׁרְט'),
            W('gloves','🧤','כפפות','גְלַאבְז',{pl:1}), W('cup','🏆','גביע (וגם: כוס)','קַאפּ'), W('flag','🚩','דגל','פְלֶג'), W('stadium','🏟️','אצטדיון','סְטֵיידִיוּם') ] },
  { id:'numbers', name:'מספרים', en:'Numbers', icon:'🔢', color:'#a99bff', fly:'⭐', q:'none',
    home:'סִפרו יחד מדרגות, קפיצות או מכוניות ברחוב באנגלית: <b>one, two, three</b>...',
    words:[ W('one','1️⃣','אחת','וַואן'), W('two','2️⃣','שתיים','טוּ'), W('three','3️⃣','שלוש','ת׳רִי'), W('four','4️⃣','ארבע','פוֹר'), W('five','5️⃣','חמש','פַייב'),
            W('six','6️⃣','שש','סִיקְס'), W('seven','7️⃣','שבע','סֶבֶן'), W('eight','8️⃣','שמונה','אֵייט'), W('nine','9️⃣','תשע','נַיין'), W('ten','🔟','עשר','טֶן') ] },
  { id:'space', name:'חלל', en:'Space', icon:'🚀', color:'#ff6f61', fly:'🚀', q:'a',
    home:'בערב, צאו יחד למרפסת וחפשו <b>moon</b> ו-<b>star</b>. ספרו ביחד <b>ten, nine, eight</b>... ושגרו רקטה!',
    words:[ W('sun','☀️','שמש','סַאן',{the:1}), W('moon','🌙','ירח','מוּן',{the:1}), W('star','⭐','כוכב','סְטָאר'), W('rocket','🚀','רקטה','רוֹקֶט'),
            W('planet','🪐','כוכב לכת','פְּלָנֶט'), W('earth','🌍','כדור הארץ','אֶרְת׳',{the:1}), W('alien','👽','חייזר','אֵיילְיֶן'), W('astronaut','🧑‍🚀','אסטרונאוט','אַסְטְרוֹנוֹט') ] },
  { id:'body', name:'הגוף שלי', en:'My Body', icon:'🖐️', color:'#ffc93c', fly:'⭐', q:'a', tpr:1,
    home:'שחקו "רובי אומר" בבית: <b>Touch your nose!</b> <b>Touch your ear!</b> ואז מתחלפים, והילדים נותנים לכם פקודות.',
    words:[ W('eyes','👀','עיניים','אַייז',{pl:1,cmd:'Close your eyes!'}), W('nose','👃','אף','נוֹז',{cmd:'Touch your nose!'}),
            W('mouth','👄','פה','מַאוּת׳',{cmd:'Open your mouth!'}), W('ear','👂','אוזן','אִיר',{cmd:'Touch your ear!'}),
            W('hand','✋','יד','הֶנְד',{cmd:'Wave your hand!'}), W('foot','🦶','כף רגל','פוּט',{cmd:'Stamp your foot!'}),
            W('leg','🦵','רגל','לֶג',{cmd:'Shake your leg!'}), W('hair','💇','שיער','הֵייר',{a:0,cmd:'Touch your hair!'}) ] },
  { id:'food', name:'אוכל', en:'Food', icon:'🍕', color:'#38d88f', fly:'🍴', q:'a',
    home:'בארוחה, שאלו: <b>Water?</b> <b>Bread?</b> והילדים עונים <b>Yes</b> או <b>No</b>. אפשר גם לבקש באנגלית שיגישו לכם משהו.',
    words:[ W('apple','🍎','תפוח','אֶפֶּל'), W('banana','🍌','בננה','בֶּנֶנָה'), W('pizza','🍕','פיצה','פִּיצָה'), W('water','💧','מים','ווֹטֶר',{a:0}),
            W('milk','🥛','חלב','מִילְק',{a:0}), W('bread','🍞','לחם','בְּרֶד',{a:0}), W('egg','🥚','ביצה','אֶג'), W('cake','🎂','עוגה','קֵייק') ] },
  { id:'family', name:'משפחה', en:'Family', icon:'🏠', color:'#ff8fcf', fly:'❤️', q:'a',
    home:'הסתכלו יחד על תמונות משפחה ושאלו: <b>Who is this?</b> והילדים עונים <b>Mom</b>, <b>Dad</b>, <b>Grandma</b>...',
    words:[ W('mom','👩','אמא','מַאם',{a:0,person:1}), W('dad','👨','אבא','דֶד',{a:0,person:1}), W('baby','👶','תינוק','בֵּייבִּי'), W('grandma','👵','סבתא','גְרֶנְמָה',{a:0,person:1}),
            W('grandpa','👴','סבא','גְרֶנְפָּה',{a:0,person:1}), W('family','👨‍👩‍👧‍👦','משפחה','פֶמִילִי'), W('house','🏠','בית','הַאוּס'), W('love','❤️','אהבה','לַאב',{a:0}) ] },
  { id:'actions', name:'פעולות', en:'Actions', icon:'🤸', color:'#53d3f5', fly:'⭐', q:null, tpr:1,
    home:'שחקו "רובי אומר" בסלון: <b>Jump!</b> <b>Clap!</b> <b>Dance!</b> ואז מתחלפים, והילדים נותנים לכם פקודות.',
    words:[ W('clap','👏','למחוא כפיים','קְלֶפּ',{cmd:'Clap your hands!'}), W('jump','🦘','לקפוץ','גַ׳אמְפּ',{cmd:'Jump! Jump!'}),
            W('sit','🪑','לשבת','סִיט',{cmd:'Sit down!'}), W('sleep','😴','לישון','סְלִיפּ',{cmd:'Pretend to sleep!'}),
            W('eat','😋','לאכול','אִיט',{cmd:'Pretend to eat!'}), W('swim','🏊','לשחות','סְוִוים',{cmd:'Pretend to swim!'}),
            W('dance','💃','לרקוד','דֶנְס',{cmd:'Dance!'}), W('run','🏃','לרוץ','רַאן',{cmd:'Run in place!'}) ] },
  { id:'wild', name:'חיות בר', en:'Wild Animals', icon:'🦁', color:'#ff6f61', fly:'🌿', q:'a',
    home:'בביקור בספארי או בספר חיות, הצביעו ושאלו <b>What is it?</b> והילדים עונים באנגלית.',
    words:[ W('lion','🦁','אריה','לַייֶן'), W('tiger','🐯','נמר','טַייגֶר'), W('elephant','🐘','פיל','אֶלֶפַנְט'), W('monkey','🐵','קוף','מַאנְקִי'),
            W('giraffe','🦒','ג׳ירפה','גִ׳ירָף'), W('zebra','🦓','זברה','זִיבְּרָה'), W('snake','🐍','נחש','סְנֵייק'), W('bear','🐻','דוב','בֵּר') ] },
  { id:'feelings', name:'רגשות', en:'Feelings', icon:'😄', color:'#a99bff', fly:'💛', q:'feel', tpr:1,
    home:'משחק פרצופים: אתם אומרים <b>happy</b>, <b>sad</b>, <b>angry</b>, והילדים עושים את הפרצוף. אחר כך מתחלפים!',
    words:[ W('happy','😄','שמח','הֶפִּי',{cmd:'Make a happy face!'}), W('sad','😢','עצוב','סֶד',{cmd:'Make a sad face!'}),
            W('angry','😠','כועס','אֶנְגְרִי',{cmd:'Make an angry face!'}), W('scared','😱','מפחד','סְקֵרְד',{cmd:'Make a scared face!'}),
            W('hot','🥵','חם','הוֹט',{cmd:'You are hot! Fan your face!'}), W('cold','🥶','קר','קוֹלְד',{cmd:'You are cold! Shiver!'}),
            W('funny','🤪','מצחיק','פַאנִי',{cmd:'Make a funny face!'}), W('cool','😎','מגניב','קוּל',{cmd:'Be cool!'}) ] },
  { id:'go', name:'כלי תחבורה', en:'Things that Go', icon:'🚗', color:'#38d88f', fly:'💨', q:'a',
    home:'בנסיעה, שחקו "מי רואה ראשון": <b>car</b>, <b>bus</b>, <b>truck</b>! כל מי שרואה צועק באנגלית.',
    words:[ W('car','🚗','מכונית','קָאר'), W('bus','🚌','אוטובוס','בַּאס'), W('train','🚂','רכבת','טְרֵיין'), W('plane','✈️','מטוס','פְּלֵיין'),
            W('bike','🚲','אופניים','בַּייק'), W('boat','⛵','סירה','בּוֹאוּט'), W('truck','🚚','משאית','טְרַאק'), W('helicopter','🚁','מסוק','הֶלִיקוֹפְּטֶר') ] }
];

/* ABC: taught in an order that keeps the mirror letters b/d/p/q far apart */
/* [word, picture, Hebrew name, what the speech engine is given for the letter's name].
   Checked with a Google voice (Dec 2026): "ay" is read as "eye" and "ef" as two letters, so A and F are given as the letters themselves. */
const LETTERS = {
  A:['apple','🍎','אֵיי','A'], B:['ball','⚽','בִּי','bee'], C:['cat','🐱','סִי','see'], D:['dog','🐶','דִי','dee'],
  E:['egg','🥚','אִי','ee'], F:['fish','🐟','אֶף','F'], G:['goal','🥅','גִ׳י','jee'], H:['hand','✋','אֵייץ׳','aitch'],
  I:['insect','🐞','אַיי','eye'], J:['juice','🧃','גֵ׳יי','jay'], K:['kite','🪁','קֵיי','kay'], L:['lion','🦁','אֶל','el'],
  M:['moon','🌙','אֶם','em'], N:['nose','👃','אֶן','en'], O:['octopus','🐙','אוֹ','oh'], P:['pizza','🍕','פִּי','pee'],
  Q:['queen','👸','קְיוּ','cue'], R:['robot','🤖','אַר','are'], S:['sun','☀️','אֶס','ess'], T:['tiger','🐯','טִי','tee'],
  U:['umbrella','☂️','יוּ','you'], V:['van','🚐','וִוי','vee'], W:['water','💧','דַאבֶּל-יוּ','double you'], X:['fox','🦊','אֶקְס','ex'],
  Y:['yo-yo','🪀','וַואי','why'], Z:['zebra','🦓','זִי','zee']
};
const ABC_GROUPS = [['A','B','M','S'],['C','T','O','R'],['E','F','H','L'],['D','N','I','W'],['G','K','U','P'],['J','V','X','Z'],['Y','Q']];
const MIRROR = [['B','D'],['P','Q'],['B','P'],['D','Q']];

const CMD_HE = { eyes:'עצום את העיניים!', nose:'גע באף!', mouth:'פתח את הפה!', ear:'גע באוזן!', hand:'נופף ביד!', foot:'רקע ברגל!', leg:'נער את הרגל!', hair:'גע בשיער!',
  clap:'מחא כפיים!', jump:'קפוץ! קפוץ!', sit:'שב!', sleep:'עשה כאילו אתה ישן!', eat:'עשה כאילו אתה אוכל!', swim:'עשה כאילו אתה שוחה!', dance:'רקוד!', run:'רוץ במקום!',
  happy:'עשה פרצוף שמח!', sad:'עשה פרצוף עצוב!', angry:'עשה פרצוף כועס!', scared:'עשה פרצוף מפוחד!', hot:'חם לך! נפנף על הפנים!', cold:'קר לך! רעד!', funny:'עשה פרצוף מצחיק!', cool:'היה מגניב!' };
const ALLWORDS = UNITS.flatMap((u,ui)=>u.words.map(w=>(w.unit=ui, w)));
/* =========================================================
   SPACED REPETITION  (same day, 1, 3, 7, 14 days; a miss resets)
   ========================================================= */
const DAY = 864e5, INTERVAL = [0, DAY, 3*DAY, 7*DAY, 14*DAY, 30*DAY];
/* the record behind a lesson's result: a word by its English (S.words), a sentence of level 3 by 's.<id>' (S.sent). Any other key (a story's
   question 'st.<g>.<i>') keeps none. m: how many times it was missed (the parents' page names the hardest, parents.js) */
const sentOf = key => key.startsWith('s.') ? S3MAP.get(key.slice(2)) : null;
function wrec(key){ const s = sentOf(key), r = s ? S.sent || (S.sent = {}) : S.words, k = s ? s.id : key; return r[k] || (r[k]={s:0,due:0,up:''}); }
/* early: words practised before they were due ("תרגול עם רובי"). Right, they keep their schedule: practising early never makes a word come back later */
function applyLessonResults(res, early){
  const now=Date.now(), t=today();
  Object.entries(res).forEach(([en,ok])=>{
    if(!WORDMAP.has(en) && !sentOf(en)) return;
    if(ok && early && early.includes(en)) return;
    const r=wrec(en);
    if(ok){ if(r.s===0) r.s=1; else if(r.up!==t) r.s=Math.min(5,r.s+1); r.up=t; r.due=now+INTERVAL[r.s]; }
    else { r.s=1; r.up=t; r.due=now+4*36e5; r.m=Math.min(999,(r.m||0)+1); }
  });
}
function known(){ return ALLWORDS.filter(w=>S.words[w.en] && S.words[w.en].s>0); }
/* a sentence's record; one learnt before sentences were remembered (its lesson is done) counts as due */
const sentRec = s => (S.sent || {})[s.id] || (levelPath(3).some(n=>n.kind==='learn' && n.u===s.u && S.done[n.id] && n.idx.includes(s.u.words.indexOf(s))) ? {s:1,due:0,up:''} : null);
function knownSents(){ return [...S3MAP.values()].filter(s=>{ const r = sentRec(s); return r && r.s>0; }); }
/* due: the most overdue first, for how long its interval is (a day late counts more for a word seen once than for an old one), so no word waits behind newer ones for ever */
const recOf = w => w.kind==='s' ? sentRec(w) : S.words[w.en], keyOf = w => w.kind==='s' ? 's.'+w.id : w.en;
const lateness = (w, now) => { const r = recOf(w); return (now - r.due) / Math.max(DAY/2, INTERVAL[r.s] || 30*DAY); };
const byLate = list => { const now = Date.now(); return list.filter(w=>recOf(w).due<=now).map(w=>[lateness(w, now), w]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]); };
function dueWords(){ return byLate(known()); }
function dueSents(){ return byLate(knownSents()); }
/* what "תרגול עם רובי" practises: the due words and sentences, at most REVIEW_MAX (up to half of them sentences, more when few words wait); if fewer
   than 3 are due, the weakest known ones that are not due yet ("early"), up to 6 in all. due: how many were due */
const REVIEW_MAX = 10;
function reviewWords(){
  const dw = dueWords(), ds = dueSents(), sn = Math.min(ds.length, Math.max(REVIEW_MAX/2, REVIEW_MAX - dw.length)), now = Date.now();
  const due = dw.slice(0, REVIEW_MAX - sn).concat(ds.slice(0, sn));
  const more = due.length>=3 ? [] : known().concat(knownSents()).filter(w=>recOf(w).due>now)
    .sort((a,b)=>recOf(a).s-recOf(b).s || recOf(a).due-recOf(b).due).slice(0, 6-due.length);
  return { W: due.concat(more), early: more.map(keyOf), due: due.length };
}
/* a sentence that comes back, by how strong it is: first heard with its picture (a question of the questions world: its answer), then its missing word, then built from its words */
function sentItem(s){ const r = sentRec(s) || {s:1}, k = (Math.max(1, r.s) - 1) % 3, base = { w:s, key:keyOf(s), review:true };
  return Object.assign(k===1 ? {t:'gap'} : k===2 && orderable(s) ? {t:'order'} : s.a ? {t:'chat'} : {t:'listen', opts:picOpts(s)}, base); }

/* =========================================================
   PATH (map nodes)
   ========================================================= */
function splitChunks(n){ const k=Math.ceil(n/4), base=Math.floor(n/k), extra=n%k, out=[]; let i=0; for(let c=0;c<k;c++){ const len=base+(c<extra?1:0); out.push([...Array(len).keys()].map(x=>x+i)); i+=len; } return out; }
const PATH = (()=>{ const p=[]; let g=0;
  UNITS.forEach((u,ui)=>{
    splitChunks(u.words.length).forEach((c,ci)=>p.push({id:`${u.id}-${ci}`, kind:'learn', unit:ui, idx:c}));
    p.push({id:`${u.id}-x`, kind:'challenge', unit:ui});
    if(ui>=1 && g<ABC_GROUPS.length){ p.push({id:`abc-${g}`, kind:'abc', group:g, unit:ui}); g++; }
  });
  while(g<ABC_GROUPS.length){ p.push({id:`abc-${g}`, kind:'abc', group:g, unit:UNITS.length-1}); g++; }
  return p; })();
/* the next stage on a level (default: the child's own level). With a start point (S.eng.sk) the stages before it stay open;
   on level 1, the letter stages skipped come back one per challenge finished after the start */
function currentIndex(lv, P){ P = P||S; lv = lv || enLvOf(P);
  const path = levelPath(lv), s = startIdx(lv, P);
  if(lv===1 && s>0){ const back = path.slice(s).filter(n=>n.kind==='challenge' && P.done[n.id]).length;
    const owed = path.slice(0,s).filter(n=>n.kind==='abc').slice(0, back).find(n=>!P.done[n.id]);
    if(owed) return path.indexOf(owed); }
  const i = path.findIndex((n,j)=>j>=s && !P.done[n.id]); return i<0 ? path.length : i; }
function learnedLetters(){ const out=[]; ABC_GROUPS.forEach((g,i)=>{ if(S.done['abc-'+i]) out.push(...g); }); return out; }
/* =========================================================
   LESSON BUILDING
   ========================================================= */
const isMirror = (a,b)=>MIRROR.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a));
function distractors(w, n, prefer){
  const seen = new Set([w.e]); const out=[];
  const add = list => { for(const c of shuffle(list)){ if(out.length>=n) return; if(c.en!==w.en && !seen.has(c.e) && !lookalike(c.e, [w.e, ...out.map(o=>o.e)])){ seen.add(c.e); out.push(c); } } };
  add(prefer||[]);
  const u = unitOf(w).words;
  add(u.filter(x=>S.words[x.en]&&S.words[x.en].s>0));
  add(u); add(known()); add(ALLWORDS);
  return out;
}
/* the review inside a lesson: the most overdue known words that are not the lesson's own, at most top; with fewer than k due, any known words up to k */
function reviewItems(k, exclude, top){
  const ex = new Set(exclude.map(w=>w.en));
  let pool = dueWords().filter(w=>!ex.has(w.en)).slice(0, top || k);
  if(pool.length<k) pool = pool.concat(shuffle(known().filter(w=>!ex.has(w.en)&&!pool.includes(w)))).slice(0, k);
  return pool.map(w=>({t:pick(['listen4','picword']), w, review:true}));
}
/* the review items go in between the lesson's own, from place `from` on (after the new words were met), never all at its tired end */
function mixIn(items, rev, from){ const n = items.length - from; rev.forEach((it,i)=>items.splice(from + i + Math.round(n*(i+1)/(rev.length+1)), 0, it)); return items; }
const LEARN_REV = 4;      // due words inside one lesson, at most
const micOK = () => !NATIVE && S.settings.mic && (window.SpeechRecognition || window.webkitSpeechRecognition);   // web only: the Android app has no mic

function buildItems(node){
  if(node.lvl>1) return LEVELS[node.lvl].build(node);      // levels 2 and 3 build their own lessons (english-levels.js)
  if(node.kind==='abc') return buildAbc(node);
  if(node.kind==='review'){
    const {W:all, early, due} = reviewWords(), W = all.filter(w=>w.kind!=='s'), SN = all.filter(w=>w.kind==='s'); node.early = early; node.due = due; const items=[];
    if(W.length>=3){ const m = noLook(shuffle(W), 4); if(m.length>=3) items.push({t:'memory', words:m}); }      // no look-alikes (a level-1 list has none: as before)
    W.forEach((w,i)=>items.push({t: i===0 ? 'kick' : pick(['listen4','picword','bubbles','kick']), w}));
    shuffle(W).slice(0, Math.max(0, REVIEW_MAX + 1 - all.length)).forEach(w=>items.push({t:pick(['listen4','picword']), w}));      // with few words, some come twice: a review is as long as a lesson
    return mixIn(items, SN.map(sentItem), Math.min(1, items.length));
  }
  const u = unitOf(node);
  if(node.kind==='learn'){
    const W = node.idx.map(i=>u.words[i]); const items=[{t:'intro', words:W, noStar:true}];
    W.forEach(w=>items.push({t:'listen', w, n:3, prefer:W}));
    if(W.length>=3) items.push({t:'memory', words:W});
    const midTypes = ['listen4','bubbles','kick'].concat(u.q?['yesno']:[]).concat(u.id==='football'?['kick']:[]);
    items.push(...shuffle(shuffle(W).map((w,i)=>({t: i===0 ? 'kick' : pick(midTypes), w, prefer:W}))));
    if(u.tpr) shuffle(W).slice(0,2).forEach(w=>items.push({t:'robot', w}));
    shuffle(W).slice(0,u.tpr?1:2).forEach(w=>items.push({t:'picword', w, prefer:W}));
    return mixIn(items, reviewItems(u.tpr?1:2, W, LEARN_REV), 1+W.length);
  }
  // challenge: whole unit
  const W = u.words; const items=[];
  items.push({t:'memory', words:shuffle(W).slice(0,4)});
  const types = ['kick','listen4','bubbles','picword'].concat(u.q?['yesno']:[]);
  items.push(...shuffle(W).map((w,i)=>({t:types[i%types.length], w})));
  if(u.tpr) shuffle(W).slice(0,2).forEach(w=>items.push({t:'robot', w}));
  if(micOK()) shuffle(W).slice(0,2).forEach(w=>items.push({t:'speak', w}));
  return mixIn(items, reviewItems(2, W, LEARN_REV), 1);
}
function buildAbc(node){
  const G = ABC_GROUPS[node.group];
  const prev = learnedLetters().filter(l=>!G.includes(l));
  const items = [{t:'abcintro', letters:G, noStar:true}];
  G.forEach(L=>items.push({t:'letterListen', L, pool:G.concat(prev)}));
  const memL = G.length>=3 ? G : G.concat(shuffle(prev).slice(0,4-G.length));
  if(memL.length>=3) items.push({t:'memory', letters:memL});
  shuffle(G).forEach(L=>items.push({t:'letterPic', L, pool:G.concat(prev)}));
  shuffle(prev).slice(0,2).forEach(L=>items.push({t:pick(['letterListen','letterPic']), L, pool:G.concat(prev)}));
  return items;
}

/* the yes/no question about a picture, and its answer. Level 2 adds 'this' ("Is this a book?", "Are these scissors?") and
   'job' ("Is she a doctor?"): the other forms are level 1's. A person of the family is introduced, never "it" (w.person: "Is this Mom?") */
function qText(w){
  const u = unitOf(w), art = /^[aeiou]/.test(w.en) ? 'an' : 'a';
  if(w.person) return `Is this ${cap(w.en)}?`;      // Mom, Dad, Grandma, Grandpa: a name, with a capital
  if(u.q==='this') return w.pl ? `Are these ${w.en}?` : `Is this ${art} ${w.en}?`;
  if(u.q==='job') return `Is ${w.who} ${art} ${w.en}?`;
  if(w.pl) return `Are they ${w.en}?`;
  if(u.q==='feel') return `Is he ${w.en}?`;
  if(u.q==='none' || w.a===0) return `Is it ${w.en}?`;
  if(w.the) return `Is it the ${w.en}?`;
  return `Is it ${/^[aeiou]/.test(w.en)?'an':'a'} ${w.en}?`;
}
function itText(w){
  const u = unitOf(w), art = /^[aeiou]/.test(w.en) ? 'an' : 'a';
  if(w.person) return `This is ${cap(w.en)}.`;
  if(u.q==='this') return w.pl ? `These are ${w.en}.` : `This is ${art} ${w.en}.`;
  if(u.q==='job') return `${cap(w.who)} is ${art} ${w.en}.`;
  if(w.pl) return `They are ${w.en}.`;
  if(u.q==='feel') return `He is ${w.en}.`;
  if(u.q==='none' || w.a===0) return `It is ${w.en}.`;
  if(w.the) return `It is the ${w.en}.`;
  return `It is ${/^[aeiou]/.test(w.en)?'an':'a'} ${w.en}.`;
}
const FEEL_HE = { hot:'חם לו', cold:'קר לו' };
/* "זאת" and "אלה" under an answer: the words with a yes/no question whose Hebrew is feminine, or plural where the English is not. Kept beside the
   words' data, by their English (the test lists every line for a look). A second meaning in brackets ("גביע (וגם: כוס)") is not part of the line */
const HE_FEM = new Set(['cow','bird','frog','shoe','shirt','ear','hand','foot','leg','sun','rocket','egg','banana','pizza','cake','mom','grandma','family','love','giraffe','zebra','car','train','boat','truck',
  'notebook','dress','bed','door','sofa','bath','shower','lamp','cookie','cheese','hen','goat','sheep','Saturday']), HE_MANY = new Set(['bike','water']);
const thisHe = w => w.pl || HE_MANY.has(w.en) ? 'אלה ' : HE_FEM.has(w.en) ? 'זאת ' : 'זה ';
function itHe(w){ const u=unitOf(w), he=heOf(w).replace(/ \(.*\)$/, ''); return FEEL_HE[w.en] || w.ith || (u.q==='job' ? (w.who==='she'?'היא ':'הוא ')+he : (u.q==='feel'?'הוא ':thisHe(w))+he); }      // w.ith: the weather's own "it is" (יש שמש)
function qHe(w){ return itHe(w)+'?'; }
function wordHTML(en, hiFirst){ return hiFirst ? `<span class="first">${en[0]}</span>${en.slice(1)}` : en; }
/* =========================================================
   ENGLISH MAP · ALBUM · END OF LESSON
   ========================================================= */
function runEnglish(node){ if(node.kind==='place') return runPlace();      // Robi's tower (english-levels.js)
  if(!freeStage(node) && !S.done[node.id]){ paidSheet(); return; } if(!node.card) S.lastSubj='en';      // a review from the yellow card (node.card) does not change the subject the card goes on with
  runLesson(node, buildItems(node), { finish: englishFinish, back: englishMap, restart: ()=>runEnglish(node) }); }
/* ---------- the English map: every unit is a planet with its own colour and landscape ---------- */
const WORLD_LOOK = {   // field colour, darker landscape colour, text colour, landscape kind
  hello:['#ffcf4a','#f0a92a','#3d2600','sun'],      colors:['#ff9fd2','#e86fb4','#4a0f33','rainbow'], animals:['#46c97a','#2e9e5c','#062b16','hills'],
  football:['#2fae5d','#26954f','#04240f','pitch'], numbers:['#8f7cf0','#7564e0','#1c1250','digits'],  space:['#4b3aa8','#3a2c88','#ffffff','space'],
  body:['#ffb59a','#f08d6c','#4a1606','steps'],     food:['#ffa94d','#f08a1f','#3d1d00','picnic'],    family:['#7fd3ff','#4fb3e8','#06324a','houses'],
  actions:['#3fd0c0','#22ada0','#04312c','bounce'], wild:['#f2b94b','#d99a2b','#3b2400','savanna'],   feelings:['#c9a7ff','#a988f0','#2d1660','clouds'],
  go:['#5cc98b','#3fae6f','#06301a','road']
};
/* the map is one road (english-levels.js): level 1's worlds, then each level the child has reached. No level number is shown.
   While Robi's tower is due (placeDue: grade 3 and up), the way into English is the tower itself, never offered: it opens instead of the map
   (leaving it goes home, so this never loops), and its top opens the map at the start world */
function englishMap(){
  if(placeDue()){ runPlace(); return; }
  clearFx(); L=null;
  const lv = roadLv(), P = levelPath(lv), cur = currentIndex(lv), due = dueWords(), road = roadNodes();
  /* on the child's level: with a start point (S.eng.sk) the stages before it stay open, done stages stay done, and only stages after the next
     one are locked: a letter stage that comes back (currentIndex) never locks what was open. With a level saved and no start point, done
     stages stay open too (a parent may have chosen a lower level). With no level saved, as before: everything after the current stage.
     A level before the child's is open (only the full game's locks); a level after it shows only its stages already done */
  const s = startIdx(lv), nxt = (i => i<0 ? P.length : i)(P.findIndex((n,i)=>i>=s && !S.done[n.id])),
    after = x => x.k<lv ? false : x.k>lv ? !S.done[x.n.id] : s>0 ? !S.done[x.n.id] && x.i>=s && x.i>nxt : S.eng ? !S.done[x.n.id] && x.i>cur : x.i>cur;
  app.innerHTML = ''; app.appendChild(topbar('אנגלית', hub, `<button class="iconbtn" id="b-album" aria-label="אלבום">${ICON.book}</button>`));
  app.insertAdjacentHTML('beforeend', '<div class="map wmap" id="map"></div>');
  document.getElementById('b-album').onclick = ()=>{ SFX.tap(); album('stickers'); };
  const map = document.getElementById('map');
  if(known().length || knownSents().length){      // always there once a word is known: with few words due, it strengthens words learnt already
    const ns = dueSents().length, n = due.length + ns, sub = n===0 ? 'מחזקים מילים שכבר למדת' : ns ? (n===1 ? 'משפט אחד מחכה לחזרה' : ns===n ? `${n} משפטים מחכים לחזרה` : `${n} מילים ומשפטים מחכים לחזרה`) : n===1 ? 'מילה אחת מחכה לחזרה' : `${n} מילים מחכות לחזרה`;
    const b = h('button','practice', `<span class="pic">${ICON.review}</span><div><b>תרגול עם רובי</b><span>${sub}</span></div>`);
    b.onclick = ()=>runEnglish({id:'review', kind:'review'});
    map.appendChild(b);
  }
  const gm = goldMarks(road.map(x=>({id:x.n.id, done:!!S.done[x.n.id]})));      // gold stages (core.js)
  const first = road.find(x=>x.k===lv && x.i===s);      // where the child's level starts: "מכאן ⬇️" while its world has nothing done (short: a longer pill wraps the title at 320px)
  roadLevels().forEach(k => LEVELS[k].units.forEach((u, ui) => {
    const nodes = road.filter(x=>x.k===k && x.n.unit===ui);
    const learn = nodes.filter(x=>x.n.kind!=='abc' && x.n.kind!=='snd' && x.n.kind!=='story'), d = learn.filter(x=>S.done[x.n.id]).length, locked = nodes.every(x=>after(x) || !freeStage(x.n) && !S.done[x.n.id]),
      paid = locked && !nodes.some(x=>freeStage(x.n)),      // a world of the full game, in the free part (core.js)
      here = first && first!==road[0] && nodes.includes(first) && !nodes.some(x=>S.done[x.n.id]);      // never on the road's first world: there is nothing before it
    const sec = worldSection({ look: WORLD_LOOK[u.look||u.id], icon:u.icon, title:u.name, sub:`<span class="en">${u.en}</span>`, prog: paid ? '🔒 במשחק המלא' : locked ? 'נפתח בהמשך' : here ? 'מכאן ⬇️' : d+'/'+learn.length, locked,
      nodes: nodes.map(x => { const n = x.n; return { id: n.id,
        face: n.kind==='learn' ? wordPic(u.words[n.idx[0]]) : n.kind==='challenge' ? '🏆' : n.kind==='snd' ? `<span class="en">${SND[n.group].face}</span>` : n.kind==='story' ? '📜' : `<span class="en">${ABC_GROUPS[n.group].join('')}</span>`,
        cls: n.kind==='challenge' ? 'boss' : n.kind==='abc' ? 'abc' : n.kind==='snd' ? 'abc snd' : n.kind==='story' ? 'story' : '', done: !!S.done[n.id], cur: x.k===lv && x.i===cur && freeStage(n), lock: after(x) || !freeStage(n) && !S.done[n.id], paid: !freeStage(n) && !S.done[n.id], rate: (S.rate||{})[n.id], gold: gm[n.id],
        aria: n.kind==='abc' ? 'אותיות' : n.kind==='snd' ? 'צלילים' : n.kind==='story' ? 'סיפור' : n.kind==='challenge' ? 'אתגר '+u.name : 'שיעור '+u.name,
        go: ()=>runEnglish(n), lockMsg: 'קודם מסיימים את השלב המסומן' }; }) });
    if(k===3){ sec.classList.add('w3'); if(paid) sec.classList.add('wpaid'); }      // level 3's long names: on a narrow phone its pill gives them room (app.css)
    map.appendChild(sec);
  }));
  // the whole journey is done when the child's level is, and every stage of the levels before it too (a parent may have chosen a higher level)
  const all = cur>=P.length && road.every(x=>x.k>=lv || S.done[x.n.id]);
  map.appendChild(h('div','mapend', all ? 'סיימת את כל המסע! אפשר לחזור לכל שלב ולשחק שוב.' : 'עוד עולמות מחכים בהמשך המסע...'));
  layoutWorlds(map);
}
function englishFinish(L){
  const n = L.node;
  applyLessonResults(newResults(L), n.early);
  let bonus = 0, sticker = null, pack = false;
  const firstTime = !S.done[n.id], lvWas = roadLv();
  if(n.kind!=='review') S.done[n.id] = true;
  if(n.kind==='challenge'){ bonus = 8; const u = unitOf(n); if(!S.stickers[u.id]){ S.stickers[u.id]=true; sticker = u.icon; pack = true; } }
  if(n.kind==='abc' && !S.stickers['abc-'+n.group]){ S.stickers['abc-'+n.group]=true; sticker = ABC_GROUPS[n.group].join(''); }
  if(n.kind==='snd' && !S.stickers['snd-'+n.group]){ S.stickers['snd-'+n.group]=true; sticker = SND[n.group].face; }
  if(n.kind==='story' && !S.stickers['story-'+n.group]){ S.stickers['story-'+n.group]=true; sticker = STORIES[n.group].icon; }      // level 3's stories
  /* the child's level finished: the next level's worlds join the road, and the level is saved (by:'up'). Only ever up: done stays done,
     and a saved level this version does not have (a code from a newer version, played here as level 1) is kept as it is */
  const lvNow = roadLv(), opened = lvNow > lvWas, saved = isObj(S.eng) && typeof S.eng.lv==='number' ? S.eng.lv : 0;
  if(n.kind!=='review' && lvNow > enLvOf(S) && saved < lvNow) setEnLevel(lvNow, 'up');
  const got = rewardLesson(bonus, firstTime && n.kind!=='review');
  const words = n.kind==='learn' ? n.idx.map(i=>unitOf(n).words[i]) : n.kind==='snd' ? SND[n.group].words.map(en=>WORDMAP.get(en)) : [];
  const coplay = (n.kind==='challenge' || (n.kind==='learn' && firstTime && n.idx[0]===0)) ? unitOf(n).home : null;
  let chips = '';
  if(words.length) chips = `<div class="chips">${words.map(w=>w.kind==='s' ? `<button class="chip s" data-w="${esc(w.en)}">${wordPic(w)} <span class="en">${esc(w.en)}</span></button>`      // a level-3 sentence
    : `<button class="chip" data-w="${w.en}">${wordPic(w)} <span class="en">${w.en}</span></button>`).join('')}</div>`;
  if(n.kind==='abc') chips = `<div class="chips" dir="ltr">${ABC_GROUPS[n.group].map(Lt=>`<button class="chip" data-l="${Lt}"><span class="en">${Lt}${Lt.toLowerCase()}</span> ${wordPic({ en:LETTERS[Lt][0], e:LETTERS[Lt][1] })}</button>`).join('')}</div>`;
  if(n.kind==='story'){ const T = STORIES[n.group];      // the story read: its title, a tap says it
    chips = `<div class="chips"><button class="chip s" data-w="${esc(T.title)}">📜 <span class="en">${esc(T.title)}</span></button></div>`; }
  const spoke = celebrate({ stars:got, title:'<span class="en">You did it!</span><br><span class="sub">הצלחת!</span>', sticker, stickerSmall: !!sticker && n.kind!=='story' && (sticker.length>2 || n.kind==='snd' && /[a-z]/.test(sticker)),
    chips, coplay, pack, back: englishMap, news: opened ? '🎉 ' + LV_NEWS : '',      // right under the title, no level number
    onBind: o=>{
      o.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>say(b.dataset.w));
      o.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{ const [w,,,sn]=LETTERS[b.dataset.l]; say(`${sn}... ${w}!`); });
    }});
  const yay = say('You did it!'), my = VOICE.seq;
  // the level-up is said too, after "You did it!" (Hebrew instructions on, as the warm-up's end in maths); not over a word the child tapped,
  // a first-time line of the celebration, or the gift pack
  if(opened && S.settings.heAudio && !spoke) yay.then(()=>wait(300)).then(()=>{
    if(my===VOICE.seq && document.querySelector('.celebrate .lvup') && !app.querySelector('.overlay:not(.celebrate)')) sayHe(LV_NEWS); });
}
const LV_NEWS = 'עולמות חדשים נפתחו!';      // the level-up (the owner's words): shown under the celebration's title and said
/* the album: the English stickers, the maths ones, and the words. back: the map it was opened from (English when not said) */
function album(tab, back){
  clearFx(); back = back || englishMap;
  app.innerHTML = ''; app.appendChild(topbar('האלבום שלי', back));
  app.insertAdjacentHTML('beforeend', `<div class="tabs pad"><button id="t1" class="${tab==='stickers'?'on':''}">📒 אנגלית</button><button id="t3" class="${tab==='math'?'on':''}">📒 חשבון</button><button id="t2" class="${tab==='words'?'on':''}">🔤 המילים שלי</button></div>
    <div class="panel pad wide p-album" id="pn"></div>`);
  document.getElementById('t1').onclick = ()=>album('stickers', back);
  document.getElementById('t2').onclick = ()=>album('words', back);
  document.getElementById('t3').onclick = ()=>album('math', back);
  const pn = document.getElementById('pn');
  if(tab==='math'){
    /* maths: a slot for every world of the child's grade that has a challenge, then the stickers held from other grades. The mark is
       S.math.stickers[world id], which challenges won before this page existed left too */
    const worlds = g => mathPath(g).filter(n=>n.kind==='mchal').map(n=>n.unit), mine = worlds(S.grade), st = S.math.stickers || {};
    const more = GRADES.map((_,i)=>i+1).filter(g=>g!==S.grade).flatMap(g=>worlds(g).filter(u=>st[u.id] && !mine.includes(u)).map(u=>({u, g})));
    const slot = (g, u, gr) => { const got = st[u.id], b = h('button','slot '+(got?'got':'miss'), `<span class="e">${u.icon}</span><span class="n">${got?u.name:'???'}</span>`);
      b.onclick = ()=>{ if(got){ SFX.good(); toastLite(`${u.icon} ${u.name}${gr ? ' · כיתה '+GRADES[gr-1] : ''}`); } else toastLite(`🏆 מנצחים באתגר של "${u.name}" ומקבלים את המדבקה`); }; g.appendChild(b); };
    const n = mine.filter(u=>st[u.id]).length + more.length;
    pn.appendChild(h('p','note', `אספת ${n} מתוך ${mine.length+more.length} מדבקות בחשבון. ${G('לחץ','לחצי')} על מדבקה כדי לראות מאיפה היא.`));
    const g1 = h('div','album'); mine.forEach(u=>slot(g1, u)); pn.appendChild(g1);
    if(more.length){ pn.appendChild(h('h3','','מכיתות אחרות')); const g2 = h('div','album'); more.forEach(x=>slot(g2, x.u, x.g)); pn.appendChild(g2); }
  } else if(tab==='stickers'){
    /* the road's stickers in its order (no level number): level 1's worlds and letters, then level 2's worlds and sounds once the child is
       there or holds one of them */
    const two = LEVELS[2] && (roadLevels().includes(2) || UNITS2.some(u=>S.stickers[u.id]) || SND.some((_,i)=>S.stickers['snd-'+i]));
    const worlds = two ? UNITS.concat(UNITS2) : UNITS, snd = two ? SND : [];
    // level 3's worlds and stories after them, the same way
    const three = LEVELS[3] && (roadLevels().includes(3) || UNITS3.some(u=>S.stickers[u.id]) || STORIES.some((_,i)=>S.stickers['story-'+i]));
    const worlds3 = three ? UNITS3 : [], stories = three ? STORIES : [];
    const g = h('div','album');
    UNITS.forEach(u=>{ const got=S.stickers[u.id]; const b=h('button','slot '+(got?'got':'miss'), `<span class="e">${u.icon}</span><span class="n">${got?u.name:'???'}</span>`);
      b.onclick=()=>{ if(got) say(u.en+'!'); else toastLite('🏆 מנצחים באתגר של '+u.name+' ומקבלים את המדבקה'); }; g.appendChild(b); });
    ABC_GROUPS.forEach((grp,i)=>{ const got=S.stickers['abc-'+i]; const b=h('button','slot '+(got?'got':'miss'), `<span class="e en" style="font-size:26px;font-weight:700;filter:none">${grp.join('')}</span><span class="n">${got?'אותיות':'???'}</span>`);
      b.onclick=()=>{ if(got) say(grp.map(l=>LETTERS[l][3]).join(', ')); }; g.appendChild(b); });
    worlds.slice(UNITS.length).forEach(u=>{ const got=S.stickers[u.id]; const b=h('button','slot '+(got?'got':'miss'), `<span class="e">${u.icon}</span><span class="n">${got?u.name:'???'}</span>`);
      b.onclick=()=>{ if(got) say(u.en+'!'); else toastLite('🏆 מנצחים באתגר של '+u.name+' ומקבלים את המדבקה'); }; g.appendChild(b); });
    snd.forEach((grp,i)=>{ const got=S.stickers['snd-'+i]; const b=h('button','slot '+(got?'got':'miss'), `<span class="e en" style="font-size:26px;font-weight:700;filter:none">${grp.face}</span><span class="n">${got?'צלילים':'???'}</span>`);
      b.onclick=()=>{ if(got) say(grp.words[0]); else toastLite('🔤 מסיימים את שלב הצלילים ומקבלים את המדבקה'); }; g.appendChild(b); });
    worlds3.forEach(u=>{ const got=S.stickers[u.id]; const b=h('button','slot '+(got?'got':'miss'), `<span class="e">${u.icon}</span><span class="n">${got?u.name:'???'}</span>`);
      b.onclick=()=>{ if(got) say(u.en+'!'); else toastLite('🏆 מנצחים באתגר '+wOf(u)+' ומקבלים את המדבקה'); }; g.appendChild(b); });
    stories.forEach((T,i)=>{ const got=S.stickers['story-'+i]; const b=h('button','slot '+(got?'got':'miss'), `<span class="e">${T.icon}</span><span class="n">${got?T.he:'???'}</span>`);
      b.onclick=()=>{ if(got) say(T.title); else toastLite('קוראים את הסיפור ועונים על השאלות, ומקבלים את המדבקה'); }; g.appendChild(b); });
    const n = worlds.filter(u=>S.stickers[u.id]).length + ABC_GROUPS.filter((_,i)=>S.stickers['abc-'+i]).length + snd.filter((_,i)=>S.stickers['snd-'+i]).length
      + worlds3.filter(u=>S.stickers[u.id]).length + stories.filter((_,i)=>S.stickers['story-'+i]).length;
    pn.appendChild(h('p','note', `אספת ${n} מתוך ${worlds.length+ABC_GROUPS.length+snd.length+worlds3.length+stories.length} מדבקות. ${G('לחץ','לחצי')} על מדבקה כדי לשמוע אותה.`));
    pn.appendChild(g);
  } else {
    const k = known();
    if(!k.length){ pn.appendChild(h('div','empty','עוד אין כאן מילים. כל מילה שלומדים תופיע פה, ואפשר יהיה ללחוץ ולשמוע אותה 🔊')); return; }
    pn.appendChild(h('p','note', `למדת ${k.length} מילים! הנקודות הירוקות מראות כמה המילה כבר חזקה.`));
    UNITS.concat(UNITS2, [SND_UNIT]).forEach(u=>{      // grouped by world, in the road's order (the sounds' own words last)
      const ws = u.words.filter(w=>S.words[w.en]&&S.words[w.en].s>0); if(!ws.length) return;
      const g = h('div','wgroup', `<h3>${u.icon} ${u.name}</h3>`); const l=h('div','wlist');
      ws.forEach(w=>{ const s=S.words[w.en].s; const b=h('button','wrow', `<span class="e">${wordPic(w)}</span><span class="he">${w.he}</span><span class="en">${w.en}</span><span class="lvl">${[1,2,3,4,5].map(i=>`<i class="${i<=s?'on':''}"></i>`).join('')}</span>`);
        b.onclick=()=>say(w.en); l.appendChild(b); });
      g.appendChild(l); pn.appendChild(g);
    });
  }
}

/* =========================================================
   EXERCISES
   Audio rule: the target is said once when the exercise opens;
   a right answer gets ONE short line; a miss gets "Try again! <target>".
   ========================================================= */
const flyE = () => !L || typeof sceneOn==='function' && sceneOn() ? '⭐' :      // (in a scene always the star: a world's own picture could be another word of the lesson)
  L.node.kind==='snd' ? SND_UNIT.fly : (L.node.kind==='learn'||L.node.kind==='challenge'||L.node.kind==='story') ? unitOf(L.node).fly : '⭐';
const cap = s => s.charAt(0).toUpperCase()+s.slice(1);

/* a word's picture in an exercise: its emoji, or its framed drawing in a world that has a scene (scenes.js; bare: with no frame) */
const picOf = (w, bare) => typeof scenePic==='function' ? scenePic(w, bare) : w.e;
/* the same drawing outside a lesson, where there is no scene: in the album, on the map, on the home card, at the end of a lesson. With no frame; the emoji for a word with no drawing.
   Its classes are its own (app.css): the lessons' css does not reach here */
function wordPic(w){
  const own = s => String(s).replace('"pcb"', '"wpic"').replace('"pce"', '"wname"');
  if(typeof scenePic!=='function' || SCENE) return own(picOf(w, true));
  try { SCENE = {}; return own(scenePic(w, true)); } finally { SCENE = null; }
}
function introCards(st, it, done, list, render){
  let k = 0;
  const show = () => {
    st.innerHTML=''; st.scrollTop=0;      // each card from its top (the first one may have scrolled to its green button)
    const {bubble, card, speech, c} = render(list[k], k);
    st.appendChild(prompt(bubble, '', c));
    st.appendChild(card);
    st.appendChild(h('div','dots', list.map((_,i)=>`<i class="${i<=k?'on':''}"></i>`).join('')));
    const last = k===list.length-1;
    const nb = h('button','btn btn-go btn-wide', last ? G('בוא נשחק! 🎮','בואי נשחק! 🎮') : 'הבא ⬅');
    nb.onclick = ()=>{ SFX.tap(); if(last) done(true); else { k++; show(); } };
    st.appendChild(nb);
    cue(speech);
  };
  show();
}
/* it.snd: a sounds stage's intro (english-levels.js): the group's letters light up in each word, and its first card says what the sound is */
/* how a word is said, in Hebrew letters: level 1's words only, and never in a sounds stage. Hebrew has one sign for two English vowels (cat is
   קֶט, bed is בֶּד), so there it would teach the wrong sound */
/* a level-3 sentence (w.kind 's'): its own lines, and a smaller font for the sentence */
EX.intro = (st, it, done) => introCards(st, it, done, it.words, (w,k)=>{
  const c = h('div','card'), snd = it.snd!=null ? SND[it.snd] : null, s = w.kind==='s';
  c.innerHTML = `<button class="pic" aria-label="שמע">${picOf(w)}</button>
    <div class="word en${s ? ' sent' : ''}">${snd && snd.hi ? hiHTML(w.en, snd.hi) : s ? esc(w.en) : w.en}</div>
    ${S.settings.he ? `<div class="he">${heOf(w)}</div>` : ''}
    ${S.settings.tr && w.tr && !snd && !(w.lvl>1) ? `<div class="tr">אומרים: ${w.tr}</div>` : ''}`;
  c.appendChild(sayButton(w.en));
  c.querySelector('.pic').onclick = ()=>{ SFX.tap(); say(w.en); };
  if(s) return { card:c, speech:w.en, c: k===0 ? coach('intro', 's') : null,
    bubble: k>0 ? G('עוד משפט! אמור אותו בקול','עוד משפט! אמרי אותו בקול') : G('משפטים חדשים! הקשב וחזור אחריי בקול רם','משפטים חדשים! הקשיבי וחזרי אחריי בקול רם') };
  return { card:c, speech:w.en, c: k===0 ? coach('intro') : null, bubble: k>0 ? G('עוד מילה! אמור אותה בקול','עוד מילה! אמרי אותה בקול') : snd ? ltrRuns(G(snd.tip[0], snd.tip[1])) : G('מילים חדשות! הקשב וחזור אחריי בקול רם 🗣️','מילים חדשות! הקשיבי וחזרי אחריי בקול רם 🗣️') };
});
EX.abcintro = (st, it, done) => introCards(st, it, done, it.letters, (Lt,k)=>{
  const [word, e, heName, sayName] = LETTERS[Lt];
  const line = Lt==='X' ? `במילה <span class="en">fox</span> יש <span class="en">X</span> בסוף` : `<span class="en">${Lt}</span> כמו <span class="en">${word}</span>`;
  const c = h('div','card');
  c.innerHTML = `<div class="word en" style="font-size:84px">${Lt}${Lt.toLowerCase()}</div>
    <div class="tr">קוראים לה: ${heName}</div>
    <button class="pic" aria-label="שמע">${picOf({ en:word, e })}</button>
    <div class="word en" style="font-size:40px">${Lt==='X' ? word : wordHTML(word,true)}</div>
    <div class="he">${line}</div>`;
  const sentence = `${sayName}... ${word}!`;
  c.appendChild(sayButton(sentence));
  c.querySelector('.pic').onclick = ()=>say(word);
  return { card:c, speech:sentence, c: k===0 ? coach('abcintro') : null, bubble: k===0 ? 'אותיות באנגלית! באנגלית קוראים משמאל לימין 👉' : 'עוד אות!' };
});

function listenGame(st, it, done, n){
  const w = it.w; const opts = shuffle(it.opts ? it.opts.slice() : [w, ...distractors(w, n-1, it.prefer)]);      // it.opts: a fixed set of options
  const line = it.say || w.en;      // it.say: a sentence with the word in it, said instead of the word
  st.appendChild(prompt(it.pair ? G('הקשב טוב! המילים דומות 👂','הקשיבי טוב! המילים דומות 👂') : G('הקשב 👂 ובחר את התמונה הנכונה','הקשיבי 👂 ובחרי את התמונה הנכונה'), '', coach('listen', w.kind==='s' ? 's' : '')));      // it.pair: two words that sound almost the same; a level-3 sentence: its own first-time line
  st.appendChild(sayButton(line));
  const grid = h('div', 'choices c'+opts.length); st.appendChild(grid);
  choices(grid, opts, w, o=>picOf(o), null, b=>success(b, null, {fly:flyE()}), ()=>tryAgain(line), done);
  cue(line);
}
EX.listen = (st,it,done) => listenGame(st,it,done,it.n||3);
EX.listen4 = (st,it,done) => listenGame(st,it,done,4);

EX.picword = (st, it, done) => {
  const w = it.w; const opts = shuffle([w, ...distractors(w, 2, it.prefer)]);
  st.appendChild(prompt(G('איך כותבים את זה באנגלית? לחץ על המילה','איך כותבים את זה באנגלית? לחצי על המילה'), '', coach('picword')));
  st.appendChild(h('div', bigCls(w), picOf(w)));
  const grid = h('div','choices words'); st.appendChild(grid);
  choices(grid, opts, w, o=>`<span class="en">${o.en}</span>`, o=>{ if(o!==w) say(o.en); },
    b=>success(b, `${cap(w.en)}! Great job!`, {fly:flyE()}), ()=>tryAgain(), done);
  grid.querySelectorAll('.choice').forEach(b=>b.classList.add('word'));
  cue(null);
};

EX.kick = (st, it, done) => {
  const w = it.w; const opts = shuffle([w, ...distractors(w, 2, it.prefer)]);
  const A = arena();
  st.appendChild(prompt(G(A.he[0], A.he[1]), '', coach('kick')));
  const sb = sayButton(w.en); sb.classList.add('mid'); st.appendChild(sb);
  kickGame(st, { items:opts, isRight:o=>o===w, render:o=>picOf(o),
    onGoal: async (b, wrong)=>{ await success(b, `${A.say} Great job!`, {noFly:true}); done(wrong===0); },
    onSaved: ()=>tryAgain(w.en) });
  cue(w.en);
};

EX.bubbles = (st, it, done) => {
  const w = it.w; const opts = shuffle([w, ...distractors(w, 3, it.prefer)]);
  st.appendChild(prompt(G('פוצץ את הבועה הנכונה! 🫧','פוצצי את הבועה הנכונה! 🫧'), '', coach('bubbles')));
  const sb = sayButton(w.en); sb.classList.add('mid'); st.appendChild(sb);
  const pond = h('div','pond'); st.appendChild(pond);
  let wrong=0, locked=false; const els=[];
  const slots = shuffle([0, .33, .66, 1]);
  opts.forEach((o,i)=>{
    const b = h('button','bub', `<span>${picOf(o, true)}</span>`); b._o=o; els.push(b);
    const d = 7 + Math.random()*3;
    b.style.left = `calc((100% - var(--bub,94px) - 4px) * ${slots[i]} + 2px)`;      // --bub: the bubble's size, where the scene has bigger ones
    b.style.setProperty('--d', d+'s'); b.style.setProperty('--delay', (-(0.12 + i*0.2 + Math.random()*0.05)*d)+'s');
    if(reduced){ b.style.bottom = (12 + Math.round(slots[i]*3)%2*40)+'%'; }      // (no rising: neighbours at two heights, apart)
    b.onclick = async ()=>{
      if(locked || b.disabled) return;
      if(o===w){ locked=true; setPowers({}); SFX.pop(); b.classList.add('popped'); await success(b, null, {fly:flyE()}); done(wrong===0); }
      else { wrong++; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); tryAgain(w.en); }
    };
    pond.appendChild(b);
  });
  setPowers(powersFor(els, e=>e._o===w));
  cue(w.en);
};

/* the big picture card: a day's picture is a Hebrew letter, drawn dark on the light card like a letter (an emoji card is unchanged) */
const bigCls = w => w.day ? 'bigpic day' : 'bigpic';
EX.yesno = (st, it, done) => {
  if(it.tf) return yesnoTF(st, it, done);      // level 3 (english-levels.js): a sentence to read, true or false for the picture or the story
  const w = it.w; const isYes = 'yes' in it ? it.yes : Math.random()<0.5;      // it.yes / it.shown: a fixed question
  // "Is she a doctor?": a "no" picture of a person the question's he/she fits (a man under "Is she..." would answer itself)
  const u = unitOf(w), pool = u.q==='job' ? u.words.filter(x=>x.who===w.who) : u.words;
  const shown = it.shown || (isYes ? w : distractors(w,1,pool)[0]);
  const q = qText(w);
  st.appendChild(prompt('רובי שואל באנגלית. התשובה <bdi class="en-in">Yes</bdi> או <bdi class="en-in">No</bdi>?', q, coach('yesno')));
  st.appendChild(h('div', bigCls(shown), picOf(shown)));
  const yn = h('div','yn');
  yn.innerHTML = `<button class="btn yes"><span class="e">${typeof scIcon==='function' && scIcon('up') || '👍'}</span><span class="en">Yes</span></button><button class="btn no"><span class="e">${typeof scIcon==='function' && scIcon('down') || '👎'}</span><span class="en">No</span></button>`;
  st.appendChild(yn);
  let wrong=0, locked=false;
  const answer = async (saidYes, btn) => {
    if(locked || btn.classList.contains('dim')) return;
    if(saidYes===isYes){ locked=true;
      await success(btn, null, {gloss: isYes ? [`Yes! ${itText(w)}`, `כן! ${itHe(w)}`] : [`No! ${itText(shown)}`, `לא! ${itHe(shown)}`]});
      done(wrong===0);
    } else { wrong++; btn.classList.add('dim'); tryAgain(q); }
  };
  yn.querySelector('.yes').onclick = e=>answer(true, e.currentTarget);
  yn.querySelector('.no').onclick = e=>answer(false, e.currentTarget);
  cue(q);
};

EX.memory = (st, it, done) => {
  let pairs;
  if(it.letters) pairs = it.letters.map(Lt=>{ const [word,e,,sn]=LETTERS[Lt]; return {id:Lt, a:{html:`${Lt}${Lt.toLowerCase()}`, txt:true, say:sn}, b:{html:picOf({ en:word, e }), say:word}}; });
  else pairs = it.words.map(w=>({id:w.en, a:{html:picOf(w), say:w.en}, b:{html:w.en, txt:true, say:w.en}}));
  st.appendChild(prompt(G('מצא את הזוגות! 🃏 תמונה ומילה','מצאי את הזוגות! 🃏 תמונה ומילה'), '', coach('memory', it.letters ? 'abc' : '')));
  /* Only a real mistake counts: picking wrong when the matching card had already been seen,
     or turning over a card already seen that isn't the pair. Early blind flips are just luck. */
  const LIMIT = 3; let real = 0;
  const mrow = h('div','misses', ''); st.appendChild(mrow);
  const paint = () => { mrow.innerHTML = `פסילות: ${Array.from({length:LIMIT},(_,i)=>`<i class="${i<real?'used':''}">${i<real?'✖':'○'}</i>`).join('')}<small>טעות נספרת רק כשכבר ראית איפה הזוג</small>`; };
  paint();
  const cards = shuffle(pairs.flatMap(p=>[{id:p.id, ...p.a},{id:p.id, ...p.b}]));
  const seen = new Set();
  const grid = h('div','mem'); grid.style.setProperty('--cols', cards.length>6 ? 4 : 3); st.appendChild(grid);
  let open=[], matched=0, busy=false;
  const btns = [];
  cards.forEach((c, idx)=>{
    const b = h('button','mcard'); b.dataset.id = c.id; b._i = idx; btns.push(b);
    const fs = c.txt ? (c.html.length>8 ? 14 : c.html.length>5 ? 18 : 24) : 0;
    b.innerHTML = `<div class="in"><div class="f back">⭐</div><div class="f front ${c.txt?'txt en':''}" ${fs?`style="--fs:${fs}px"`:''}>${c.html}</div></div>`;
    b.onclick = async ()=>{
      if(busy || b.classList.contains('open')) return;
      SFX.flip(); b.classList.add('open'); say(c.say); open.push({b,c});
      if(open.length===2){
        busy=true; const [x,y]=open; open=[];
        if(x.c.id===y.c.id){ seen.add(x.b._i); seen.add(y.b._i); await wait(450); x.b.classList.add('matched'); y.b.classList.add('matched'); SFX.good(); matched++;
          busy=false;
          if(matched===pairs.length){ await success(y.b, null, {fly:flyE()}); done(true); }
        } else {
          const partnerSeen = btns.some(o=>o!==x.b && o.dataset.id===x.c.id && seen.has(o._i));
          const isReal = partnerSeen || seen.has(y.b._i);
          seen.add(x.b._i); seen.add(y.b._i);
          await wait(1000); x.b.classList.remove('open'); y.b.classList.remove('open');
          if(!isReal){ busy=false; return; }
          real++; paint(); SFX.soft();
          if(real < LIMIT){ toast('try', `<span class="big">🧠</span><span>אופס! כבר ראית איפה הזוג. עוד ${LIMIT-real} ${LIMIT-real>1?'פסילות':'פסילה'}</span>`, 1800); busy=false; return; }
          btns.forEach(o=>o.classList.add('open')); toast('try', `<span class="big">🔁</span><span>3 פסילות. משחק הזיכרון יחזור בסוף השיעור, ${G('נסה','נסי')} שוב!</span>`, 2400);
          await wait(1800); it.requeue = true; done(false);
        }
      }
    };
    grid.appendChild(b);
  });
  cue(null);
};

const CMD_HE_F = { eyes:'עצמי את העיניים!', nose:'געי באף!', mouth:'פתחי את הפה!', ear:'געי באוזן!', hand:'נופפי ביד!', foot:'רקעי ברגל!', leg:'נערי את הרגל!', hair:'געי בשיער!',
  clap:'מחאי כפיים!', jump:'קפצי! קפצי!', sit:'שבי!', sleep:'עשי כאילו את ישנה!', eat:'עשי כאילו את אוכלת!', swim:'עשי כאילו את שוחה!', dance:'רקדי!', run:'רוצי במקום!',
  happy:'עשי פרצוף שמח!', sad:'עשי פרצוף עצוב!', angry:'עשי פרצוף כועס!', scared:'עשי פרצוף מפוחד!', hot:'חם לך! נפנפי על הפנים!', cold:'קר לך! רעדי!', funny:'עשי פרצוף מצחיק!', cool:'היי מגניבה!' };
EX.robot = (st, it, done) => {
  const w = it.w; const cmd = w.cmd || `${cap(w.en)}!`;
  st.appendChild(prompt(G('רובי אומר... עכשיו עשה את זה בגוף! 🤖','רובי אומר... עכשיו עשי את זה בגוף! 🤖'), '', coach('robot')));
  const cmdHe = (S.gender==='f' ? CMD_HE_F[w.en] : CMD_HE[w.en]) || w.he;
  st.appendChild(h('div','simon', `${typeof sceneOn==='function' && sceneOn() ? '' : robiSVG('dance')}<div class="cmd en">${cmd}</div><div class="pic">${typeof sceneSays==='function' ? sceneSays(w) : picOf(w)}</div><div>${cmdHe}</div>`));      // in a scene the big Robi does it himself (scenes.js, mood 'act')
  st.appendChild(sayButton(cmd));
  const ok = h('button','btn btn-go btn-wide','עשיתי! ✅');
  ok.onclick = async ()=>{ ok.disabled=true; SFX.good(); confetti(20); toast('good', `<span class="big">🤩</span><span><span class="en">Great job!</span>כל הכבוד!</span>`); await say('Great job!'); await wait(300); done(true); };
  st.appendChild(ok);
  cue(cmd);
};

EX.speak = (st, it, done) => {
  const w = it.w; const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  st.appendChild(prompt(G('עכשיו תורך! לחץ על המיקרופון ואמור:','עכשיו תורך! לחצי על המיקרופון ואמרי:'), '', coach('speak')));
  const c = h('div','card', `<div class="pic">${picOf(w)}</div><div class="word en">${w.en}</div>`); c.appendChild(sayButton(w.en)); st.appendChild(c);
  const mic = h('button','mic','🎤'); mic.setAttribute('aria-label','מיקרופון'); st.appendChild(mic);
  const heard = h('div','heard',''); st.appendChild(heard);
  const skip = h('button','skip', G('דלג על התרגיל','דלגי על התרגיל')); st.appendChild(skip);
  let tries=0, finished=false;
  const finish = async ()=>{ if(finished) return; finished=true; await success(mic, null); done(true); };
  skip.onclick = ()=>{ finished=true; done(true); };
  const norm = s=>s.toLowerCase().replace(/[^a-z ]/g,'').trim();
  mic.onclick = ()=>{
    if(!SR){ heard.textContent='המיקרופון לא זמין במכשיר הזה'; return; }
    let r; try{ r = new SR(); }catch(e){ heard.textContent='המיקרופון לא זמין כאן'; return; }
    r.lang='en-US'; r.maxAlternatives=5; r.interimResults=false;
    mic.classList.add('rec'); heard.textContent='מקשיב... 👂';
    r.onresult = e=>{
      const alts = Array.from(e.results[0]).map(a=>norm(a.transcript));
      const target = norm(w.en);
      const ok = alts.some(a=>a.split(' ').includes(target) || a.includes(target));
      tries++;
      heard.innerHTML = `רובי שמע: <span class="en">${alts[0]||'...'}</span>`;
      if(ok) finish();
      else if(tries>=2){ heard.innerHTML += '<br>יופי שניסית! זה מה שחשוב 💛'; finish(); }
      else { SFX.soft(); heard.innerHTML += '<br>עוד פעם אחת. להקשיב ולהגיד שוב'; say(w.en); }
    };
    r.onerror = e=>{ mic.classList.remove('rec'); heard.textContent = (e.error==='not-allowed'||e.error==='service-not-allowed') ? 'אין גישה למיקרופון. אפשר לדלג 👇' : 'לא שמעתי. עוד פעם?'; };
    r.onend = ()=>mic.classList.remove('rec');
    try{ r.start(); }catch(e){ mic.classList.remove('rec'); }
  };
  cue(w.en);
};

function letterOpts(Lt, pool, n){
  const cand = shuffle(pool.filter(x=>x!==Lt && !isMirror(x,Lt)));
  const extra = shuffle(Object.keys(LETTERS).filter(x=>x!==Lt && !isMirror(x,Lt) && !cand.includes(x)));
  return shuffle([Lt, ...cand.concat(extra).slice(0,n-1)]);
}
EX.letterListen = (st, it, done) => {
  const Lt = it.L, [word,,,sn] = LETTERS[Lt];
  st.appendChild(prompt('איזו אות שמעת? 👂', '', coach('letterListen')));
  st.appendChild(sayButton(sn));
  const opts = letterOpts(Lt, it.pool, 3);
  const grid = h('div','choices c3'); st.appendChild(grid);
  choices(grid, opts, Lt, o=>`<span class="en">${o}${o.toLowerCase()}</span>`, null,
    b=>success(b, `${sn}... ${word}!`, {show:`${Lt}... ${word}!`}), ()=>tryAgain(sn), done);      // (the letter is written as a letter: its name, "see", is only for the voice)
  grid.querySelectorAll('.choice').forEach(b=>b.classList.add('letter'));
  cue(sn);
};
EX.letterPic = (st, it, done) => {
  const Lt = it.L, [word,,,sn] = LETTERS[Lt];
  st.appendChild(prompt(Lt==='X' ? 'באיזו מילה יש את האות הזאת?' : 'איזו תמונה מתחילה באות הזאת?', '', coach('letterPic', Lt==='X' ? 'x' : '')));
  const big = h('button','bigpic letter', `<span class="en">${Lt}${Lt.toLowerCase()}</span>`); big.onclick=()=>say(sn); st.appendChild(big);
  const opts = letterOpts(Lt, it.pool, 3);
  const grid = h('div','choices c3'); st.appendChild(grid);
  choices(grid, opts, Lt, o=>picOf({ en:LETTERS[o][0], e:LETTERS[o][1] }), o=>{ if(o!==Lt) say(LETTERS[o][0]); },
    b=>success(b, `${sn}... ${word}!`, {show:`${Lt}... ${word}!`}), ()=>tryAgain(sn), done);      // (the letter is written as a letter: its name, "see", is only for the voice)
  cue(sn);
};
