'use strict';
/* =========================================================
   ROBI ENGLISH — levels (docs/english-levels-plan.md)
   Level 1 stays in english.js, unchanged. This file loads right after english.js and registers level 2 on LEVELS
   (level 3 comes later). A child with no S.eng is on level 1, exactly as before; enLvOf (core.js) gives a child's level.
   ========================================================= */
const heOf = x => Array.isArray(x.he) ? G(x.he[0], x.he[1]) : x.he;      // [m,f] data is resolved when shown, never at load time
const unitOf = x => x.u || UNITS[x.unit];                                // level-1 words and nodes have no .u; levels 2-3 carry their unit
const gradeLevel = g => g>=5 ? 3 : g===4 ? 2 : 1;
const enLevel = () => enLvOf(S);
/* pictures that look alike are never on screen together: options, a memory board, a yes/no picture (each pair has a level-2 member, so
   level-1 sets never change). In Noto Color Emoji the sofa has a floor lamp, the bath a shower head, and the rain and storm are clouds */
const LOOKALIKE = [['⛵','🚢'],['☀️','🌞'],['📖','📓'],['🌧️','⛈️'],['☁️','🌫️'],['☁️','🌬️'],['☁️','🌧️'],['☁️','⛈️'],['🛋️','💡'],['🛁','🚿']];
const lookalike = (a, list) => list.some(b => LOOKALIKE.some(([x,y]) => (x===a&&y===b)||(x===b&&y===a)));
/* the first n of a list (in its order) with no two look-alike pictures: a list with none gives its first n, unchanged */
const noLook = (list, n) => { const out = []; for(const w of list){ if(out.length>=n) break; if(!lookalike(w.e, out.map(o=>o.e))) out.push(w); } return out; };

/* =========================================================
   LEVEL 2 (grade 4): eight worlds, 62 words. look: the WORLD_LOOK landscape the world borrows; q: its yes/no question form
   ('this': "Is this a book?", 'job': "Is she a doctor?", 'none': "Is it sunny?", 'a': "Is it a pig?").
   fr / frHe: the world's sentence frame ({w} the word, {a} a/an + the word or the bare word for a plural or a:0; in Hebrew {h} the
   word, {ith} the weather's "it is", {hm}/{hf} a job for a boy / a girl). A word's own fr / frHe wins. A [m,f] Hebrew frame is
   resolved by G when shown. The days' pictures are the Hebrew day letters (plain text)
   ========================================================= */
const UNITS2 = [
 { id:'school', name:'בית הספר', en:'School', icon:'🏫', color:'#53d3f5', fly:'✏️', look:'family', q:'this', tpr:1,
   home:'לפני בית הספר, שחקו "מה בתיק?": הוא שולף חפץ ואומר <b>This is my pencil.</b>',
   fr:'This is my {w}.', frHe:'זה ה{h} שלי.',
   words:[ W('book','📖','ספר','בּוּק',{cmd:'Open your book!'}), W('pencil','✏️','עיפרון','פֶּנְסִיל',{cmd:'Pick up your pencil!'}),
     W('pen','🖊️','עט','פֶּן',{cmd:'Show me your pen!'}), W('bag','🎒','תיק','בֶּג',{cmd:'Open your bag!'}),
     W('ruler','📏','סרגל','רוּלֶר',{cmd:'Show me a ruler!'}),
     W('scissors','✂️','מספריים','סִיזֶרְז',{pl:1, cmd:'Pretend to cut!', fr:'These are my scissors.', frHe:'אלה המספריים שלי.'}),
     W('notebook','📓','מחברת','נוֹטְבּוּק',{cmd:'Close your notebook!', frHe:'זאת המחברת שלי.'}),
     W('computer','💻','מחשב','קוֹמְפְּיוּטֶר',{cmd:'Pretend to type!'}) ] },
 { id:'clothes', name:'בגדים', en:'Clothes', icon:'👗', color:'#ff8fcf', fly:'🧦', look:'colors', q:'a',
   home:'בבוקר, כשמתלבשים, אמרו יחד באנגלית: <b>socks</b>, <b>jeans</b>, <b>coat</b>!',
   fr:'Robi is wearing {a}.',
   words:[ W('dress','👗','שמלה','דְרֶס',{frHe:'רובי לובש שמלה.'}), W('coat','🧥','מעיל','קוֹאוּט',{frHe:'רובי לובש מעיל.'}),
     W('hat','👒','כובע','הֶט',{frHe:'רובי חובש כובע.'}), W('socks','🧦','גרביים','סוֹקְס',{pl:1, frHe:'רובי לובש גרביים.'}),
     W('jeans','👖','ג׳ינס','ג׳ִינְז',{pl:1, frHe:'רובי לובש ג׳ינס.'}), W('scarf','🧣','צעיף','סְקַארְף',{frHe:'רובי עוטה צעיף.'}),
     W('boots','👢','מגפיים','בּוּטְס',{pl:1, frHe:'רובי נועל מגפיים.'}), W('glasses','👓','משקפיים','גְלֶסֶז',{pl:1, frHe:'רובי מרכיב משקפיים.'}) ] },
 { id:'weather', name:'מזג אוויר', en:'Weather', icon:'🌦️', color:'#7fd3ff', fly:'💧', look:'feelings', q:'none',
   home:'כל בוקר, הסתכלו מהחלון ושאלו: <b>Is it sunny?</b> והוא עונה: <b>It is cloudy today.</b>',
   fr:'It is {w} today.', frHe:'היום {ith}.',
   words:[ W('sunny','🌞','שמשי','סַאנִי',{ith:'יש שמש'}), W('rainy','🌧️','גשום','רֵיינִי',{ith:'יורד גשם'}),
     W('cloudy','☁️','מעונן','קְלַאוּדִי',{ith:'מעונן'}), W('windy','🌬️','יש רוח','וִינְדִי',{ith:'יש רוח'}),
     W('snowy','❄️','מושלג','סְנוֹאִי',{ith:'יורד שלג'}), W('stormy','⛈️','סוער','סְטוֹרְמִי',{ith:'יש סערה'}),
     W('foggy','🌫️','ערפילי','פוֹגִי',{ith:'יש ערפל'}) ] },
 { id:'days', name:'ימי השבוע', en:'Days of the Week', icon:'📅', color:'#a99bff', fly:'⭐', look:'numbers', q:'none',
   home:'כל ערב, שאלו <b>What day is it today?</b> והוא עונה <b>Today is Monday.</b>',
   fr:'Today is {w}.', frHe:'היום {h}.',
   words:[ W('Sunday','א׳','יום ראשון','סַאנְדֵיי',{day:1}), W('Monday','ב׳','יום שני','מַאנְדֵיי',{day:1}),
     W('Tuesday','ג׳','יום שלישי','טוּזְדֵיי',{day:1}), W('Wednesday','ד׳','יום רביעי','וֶנְזְדֵיי',{day:1}),
     W('Thursday','ה׳','יום חמישי','תֶ׳רְזְדֵיי',{day:1}), W('Friday','ו׳','יום שישי','פְרַיידֵיי',{day:1}),
     W('Saturday','ש׳','שבת','סֶטֶרְדֵיי',{day:1}) ] },
 { id:'house', name:'הבית שלי', en:'My Home', icon:'🏡', color:'#ffc93c', fly:'⭐', look:'hello', q:'a',
   home:'מחבואים: מחביאים מפתח ושואלים <b>Where is the key?</b> והוא מחפש ועונה.',
   fr:'Where is the {w}?', frHe:'איפה ה{h}?',
   words:[ W('bed','🛏️','מיטה','בֶּד'), W('door','🚪','דלת','דוֹר'), W('sofa','🛋️','ספה','סוֹפָה'), W('bath','🛁','אמבטיה','בֶּת׳'),
     W('shower','🚿','מקלחת','שָׁאוּאֶר'), W('lamp','💡','מנורה','לֶמְפּ'), W('clock','🕰️','שעון','קְלוֹק'), W('key','🔑','מפתח','קִי') ] },
 { id:'lunch', name:'ארוחת צהריים', en:'Lunch Time', icon:'🥪', color:'#38d88f', fly:'🍴', look:'food', q:'a',
   home:'בארוחה, כל אחד אומר משפט: <b>I like rice.</b> <b>I don\'t like soup.</b>',
   words:[ W('sandwich','🥪','כריך','סֶנְדְוִויץ׳',{fr:'I like sandwiches.', frHe:['אני אוהב כריכים.','אני אוהבת כריכים.']}),
     W('salad','🥗','סלט','סֶלֶד',{a:0, fr:'I like salad.', frHe:['אני אוהב סלט.','אני אוהבת סלט.']}),
     W('soup','🍲','מרק','סוּפּ',{a:0, fr:"I don't like soup.", frHe:['אני לא אוהב מרק.','אני לא אוהבת מרק.']}),
     W('rice','🍚','אורז','רַייס',{a:0, fr:'I like rice.', frHe:['אני אוהב אורז.','אני אוהבת אורז.']}),
     W('chicken','🍗','עוף','צ׳ִיקֶן',{a:0, fr:'I like chicken.', frHe:['אני אוהב עוף.','אני אוהבת עוף.']}),
     W('cheese','🧀','גבינה','צ׳ִיז',{a:0, fr:'I like cheese.', frHe:['אני אוהב גבינה.','אני אוהבת גבינה.']}),
     W('carrot','🥕','גזר','קֶרוֹט',{fr:'I like carrots.', frHe:['אני אוהב גזר.','אני אוהבת גזר.']}),
     W('cookie','🍪','עוגייה','קוּקִי',{fr:'I like cookies.', frHe:['אני אוהב עוגיות.','אני אוהבת עוגיות.']}) ] },
 { id:'jobs', name:'מקצועות', en:'Jobs', icon:'👷', color:'#ff6f61', fly:'⭐', look:'go', q:'job',
   home:'שאלו אותו <b>What do you want to be?</b> והוא עונה <b>I want to be a pilot.</b> ואז הוא שואל אתכם.',
   fr:'I want to be {a}.', frHe:['אני רוצה להיות {hm}.','אני רוצה להיות {hf}.'],
   words:[ W('doctor','👩‍⚕️','רופאה','דוֹקְטוֹר',{who:'she', hm:'רופא', hf:'רופאה'}),
     W('teacher','👨‍🏫','מורה','טִיצ׳ֶר',{who:'he', hm:'מורה', hf:'מורה'}),
     W('farmer','👩‍🌾','חקלאית','פַארְמֶר',{who:'she', hm:'חקלאי', hf:'חקלאית'}),
     W('pilot','👨‍✈️','טייס','פַּיילוֹט',{who:'he', hm:'טייס', hf:'טייסת'}),
     W('firefighter','👩‍🚒','כבאית','פַייֶרפַייטֶר',{who:'she', hm:'כבאי', hf:'כבאית'}),
     W('cook','👨‍🍳','טבח','קוּק',{who:'he', hm:'טבח', hf:'טבחית'}),
     W('singer','👩‍🎤','זמרת','סִינְגֶר',{who:'she', hm:'זמר', hf:'זמרת'}),
     W('artist','👨‍🎨','צייר','אַרְטִיסְט',{who:'he', hm:'צייר', hf:'ציירת'}) ] },
 { id:'farm', name:'בחווה', en:'On the Farm', icon:'🌾', color:'#46c97a', fly:'🌾', look:'animals', q:'a',
   home:'שחקו "קולות בחווה": משמיעים קול של חיה והוא אומר את שמה באנגלית: <b>pig</b>, <b>sheep</b>, <b>hen</b>!',
   fr:'I have {a}.', frHe:'יש לי {h}.',
   words:[ W('pig','🐷','חזיר','פִּיג'), W('sheep','🐑','כבשה','שִׁיפּ'), W('hen','🐔','תרנגולת','הֶן'), W('rabbit','🐰','ארנב','רֶבִּיט'),
     W('mouse','🐭','עכבר','מַאוּס'), W('goat','🐐','עז','גוֹאוּט'), W('turkey','🦃','תרנגול הודו','טֶרְקִי'), W('tractor','🚜','טרקטור','טְרֶקְטוֹר') ] } ];

/* ---------- the sounds strand of level 2: 16 new words and 7 groups. snd-g sits after level-2 world g+1.
   A group's words are English keys (level 1, level 2 or SND_WORDS); hi: the letters its intro cards light up; tip: its first card's line ---------- */
const SND_WORDS = [ W('map','🗺️','מפה','מֶפּ'), W('van','🚐','טנדר','וֶן'), W('bat','🦇','עטלף','בֶּט'), W('web','🕸️','קורי עכביש','וֶב'),
  W('box','📦','קופסה','בּוֹקְס'), W('fox','🦊','שועל','פוֹקְס'), W('bug','🐛','חרק','בַּאג'), W('ship','🚢','ספינה','שִׁפּ'),
  W('shell','🐚','צדף','שֶׁל'), W('chips','🍟','צ׳יפס','צ׳ִיפְּס',{pl:1}), W('teeth','🦷','שיניים','טִית׳',{pl:1}), W('kite','🪁','עפיפון','קַייט'),
  W('bone','🦴','עצם','בּוֹן'), W('rose','🌹','ורד','רוֹז'), W('tree','🌳','עץ','טְרִי'), W('pear','🍐','אגס','פֵּר') ];
const SND_UNIT = { id:'snd', name:'צלילים', en:'Sounds', icon:'🔤', fly:'🔤', q:null, words:SND_WORDS };
const SND = [
 { face:'a',   name:'הצליל a',              hi:/a/,             tip:['צליל חדש: a קצרה, כמו ב-cat. הקשב וחזור אחריי','צליל חדש: a קצרה, כמו ב-cat. הקשיבי וחזרי אחריי'],
   words:['cat','hat','bag','map','van','bat'] },
 { face:'e i', name:'הצלילים e ו-i',        hi:/[ei]/,          tip:['e כמו ב-bed, ו-i כמו ב-pig. הקשב וחזור אחריי','e כמו ב-bed, ו-i כמו ב-pig. הקשיבי וחזרי אחריי'],
   words:['bed','pen','hen','six','pig','web'] },
 { face:'o u', name:'הצלילים o ו-u',        hi:/[ou]/,          tip:['o כמו ב-dog, ו-u כמו ב-sun. הקשב וחזור אחריי','o כמו ב-dog, ו-u כמו ב-sun. הקשיבי וחזרי אחריי'],
   words:['dog','box','fox','sun','bus','bug'] },
 { face:'sh',  name:'sh · ch · th',         hi:/sh|ch|th/,      tip:['שתי אותיות, צליל אחד: sh כמו ב-ship, ch כמו ב-chips, ו-th כמו ב-teeth, עם הלשון בין השיניים. הקשב טוב!','שתי אותיות, צליל אחד: sh כמו ב-ship, ch כמו ב-chips, ו-th כמו ב-teeth, עם הלשון בין השיניים. הקשיבי טוב!'],
   words:['ship','shell','fish','sheep','chips','cheese','bath','teeth'] },
 { face:'a‿e', name:'ה-e השקטה',            hi:/[aeiou](?=[a-z]e$)|e$/, tip:['ה-e בסוף המילה לא נשמעת, אבל היא משנה את התנועה, כמו מ-kit ל-kite. הקשב טוב!','ה-e בסוף המילה לא נשמעת, אבל היא משנה את התנועה, כמו מ-kit ל-kite. הקשיבי טוב!'],
   words:['cake','bike','five','nose','kite','bone','rose','plane'] },
 { face:'ee',  name:'שתי תנועות, צליל אחד',  hi:/ee|oo|ai|oa/,  tip:['ee כמו ב-tree, oo כמו ב-moon, ai כמו ב-train, oa כמו ב-boat. הקשב וחזור אחריי','ee כמו ב-tree, oo כמו ב-moon, ai כמו ב-train, oa כמו ב-boat. הקשיבי וחזרי אחריי'],
   words:['tree','green','moon','boots','train','boat','coat','goat'] },
 { face:'👂',  name:'אוזניים באנגלית',      tip:['מילים כמעט זהות! ship או sheep? הקשב טוב!','מילים כמעט זהות! ship או sheep? הקשיבי טוב!'],
   pairs:[['ship','sheep'],['bear','pear'],['hat','hot'],['bag','bug']], words:['ship','sheep','bear','pear','hat','hot','bag','bug'] } ];
/* the written wrong options of EX.sound: spellings only, never said and never stored */
const FOILS = {
  cat:['cut','cot'], hat:['hot','hit'], bag:['big','bug'], map:['mop','mud'], van:['fan','vet'], bat:['bit','but'],
  bed:['bad','bid'], pen:['pin','pan'], hen:['hit','hut'], six:['sax','sit'], pig:['peg','pug'], web:['wet','wig'],
  dog:['dig','dug'], box:['bag','buzz'], fox:['fix','fax'], sun:['sin','sat'], bus:['boss','bees'], bug:['big','bag'],
  ship:['chip','sip'], shell:['sell','bell'], fish:['fist','dish'], sheep:['cheap','seep'], chips:['ships','sips'], cheese:['chess','choose'], bath:['bat','path'], teeth:['tea','teach'],
  cake:['cap','coke'], bike:['bit','bake'], five:['fin','fire'], nose:['nod','noise'], kite:['kit','cat'], bone:['bun','bin'], rose:['rod','rise'], plane:['plan','plant'],
  tree:['three','try'], green:['grin','grain'], moon:['man','mean'], boots:['boats','beets'], train:['tray','tree'], boat:['bat','beat'], coat:['cat','cot'], goat:['get','gate'] };
const UNITS3 = [];      // level 3 comes later

/* =========================================================
   REGISTRATION: level 2's words go after level 1's 104 (ALLWORDS[0..103] never move), with .u (their world) and no .unit,
   so a lookup that forgets unitOf throws in the tests. WORDMAP: every word whose results go into S.words
   ========================================================= */
(()=>{ const lv2 = [];
  UNITS2.forEach((u,ui)=>u.words.forEach(w=>{ w.lvl=2; w.u=u; w.ui=ui; lv2.push(w); }));
  SND_WORDS.forEach(w=>{ w.lvl=2; w.u=SND_UNIT; lv2.push(w); });
  ALLWORDS.push(...lv2); })();
const WORDMAP = new Map(ALLWORDS.map(w=>[w.en, w]));
/* a level's road: each world's lessons and challenge, then its strand stage (sounds, stories) after worlds 1.. n. Ids are new strings */
function mkPath(units, strand, n, lvl){ const p=[];
  units.forEach((u,ui)=>{
    splitChunks(u.words.length).forEach((c,ci)=>p.push({id:`${u.id}-${ci}`, kind:'learn', unit:ui, idx:c, lvl, u}));
    p.push({id:`${u.id}-x`, kind:'challenge', unit:ui, lvl, u});
    if(ui>=1 && ui-1<n) p.push({id:`${strand}-${ui-1}`, kind:strand, group:ui-1, unit:ui, lvl, u});
  }); return p; }
const PATH2 = mkPath(UNITS2, 'snd', SND.length, 2);       // 31 stages; the free part is its first 11
/* the levels' worlds. A level is registered only once its worlds exist, so a saved level that this version does not have yet
   (a code from a newer version) plays as level 1, and is kept. build: the level's own lessons (english.js buildItems sends every node with .lvl>1 here) */
const LEVELS = { 1:{ units:UNITS, path:PATH, grades:'א׳–ג׳' }, 2:{ units:UNITS2, path:PATH2, grades:'ד׳', build: n => buildItems2(n) } };
const levelPath = lv => (LEVELS[lv] || LEVELS[1]).path;
const enLevels = () => Object.keys(LEVELS).map(Number).sort((a,b)=>a-b);      // the levels this version has
Object.assign(CMD_HE,   { book:'פתח את הספר!', pencil:'הרם את העיפרון!', pen:'הראה לי עט!', bag:'פתח את התיק!', ruler:'הראה לי סרגל!', scissors:'עשה כאילו אתה גוזר!', notebook:'סגור את המחברת!', computer:'עשה כאילו אתה מקליד!' });
Object.assign(CMD_HE_F, { book:'פתחי את הספר!', pencil:'הרימי את העיפרון!', pen:'הראי לי עט!', bag:'פתחי את התיק!', ruler:'הראי לי סרגל!', scissors:'עשי כאילו את גוזרת!', notebook:'סגרי את המחברת!', computer:'עשי כאילו את מקלידה!' });

/* where the child starts on a level: the first learn stage of world sk (0 = the level's start). The free build starts inside the free part;
   the stored value is kept for after purchase */
function startIdx(lv, P){ P = P||S; const e = P.eng; if(!e || e.lv!==lv || !e.sk) return 0;
  const sk = isFull() ? e.sk : Math.min(e.sk, FREE_EN_WORLDS-1);
  const i = levelPath(lv).findIndex(n=>n.unit===sk && n.kind==='learn'); return i<0 ? 0 : i; }
/* a word's sentence frame ("This is my pencil."), from the word or its world; level 1 and the sounds have none */
function frameOf(w){ if(w.fr) return w.fr; const u = unitOf(w); if(!u || !u.fr) return null;
  const a = (w.pl || w.a===0) ? w.en : (/^[aeiou]/.test(w.en)?'an ':'a ')+w.en;
  return u.fr.replace('{a}', a).replace('{w}', w.en); }
function frameHe(w){ const u = unitOf(w), t = w.frHe || (u && u.frHe); if(!t) return heOf(w);
  const fill = s => s.replace('{h}', w.he).replace('{ith}', w.ith||'').replace('{hm}', w.hm||'').replace('{hf}', w.hf||'');
  return Array.isArray(t) ? fill(G(t[0], t[1])) : fill(t); }
/* a parent's choice or a finished level: the new level from its start. Progress on every level stays.
   pl: 0 = Robi's tower is waiting for the child, 1 = it is not (taken, or the level was chosen): a chosen level never brings the tower back */
function setEnLevel(lv, by, P){ P = P||S;
  P.eng = Object.assign({}, P.eng || {}, { lv, sk:0, by, pl:1 }); save(); }

/* =========================================================
   THE ROAD (the owner's decisions): the child's map is one road, level 1's worlds, then level 2's (then level 3's). A level's worlds are on
   it once the child has reached that level; the child never sees a level's number. It only ever opens more: done stages stay done.
   roadLv: the level the child plays now, their own level (enLvOf), or the next one once it is finished. A child who finished level 1 goes on
   to level 2 with nothing saved yet (englishFinish saves it, by:'up'); a child with no level who has not finished level 1 is on level 1, as before
   ========================================================= */
const lvDone = (lv, P) => currentIndex(lv, P) >= levelPath(lv).length;
function roadLv(P){ P = P||S; let lv = enLvOf(P); while(LEVELS[lv+1] && lvDone(lv, P)) lv++; return lv; }
/* the levels on the road: every level up to the child's, and a later one only for its stages already done (a parent chose a lower level) */
function roadLevels(P){ P = P||S; const lv = roadLv(P), out = [];
  for(let k = 1; LEVELS[k]; k++) if(k<=lv || levelPath(k).some(n=>P.done[n.id])) out.push(k);
  return out; }
/* the road's stages in order: {n, i (its place on its level), k (its level)} */
const roadNodes = P => roadLevels(P).flatMap(k=>levelPath(k).map((n,i)=>({n, i, k})));
/* the words of the levels on the road, in ALLWORDS's order: a child on level 1 gets level 1's 104 words, exactly the list from before level 2
   (the football drill and teaching a creature take their wrong pictures from it, rewards.js and creatures.js) */
const roadWords = P => { const ks = roadLevels(P); return ALLWORDS.filter(w=>ks.includes(w.lvl||1)); };
/* the parents' zone (core.js parents()): the level the child plays now, with its grades, and why */
function lvNote(P){ const e = isObj(P.eng) ? P.eng : null, lv = enLvOf(P), r = roadLv(P);
  const why = r>lv ? `רמה ${lv} הושלמה` : !e ? 'כמו עד היום' : e.by==='parent' ? 'נבחרה כאן' : e.by==='up' ? 'נפתחה בסוף הרמה הקודמת'
    : e.by==='test' ? 'נקבעה במגדל של רובי' + (e.at ? ' ב-' + new Date(e.at).toLocaleDateString('he-IL') : '') : 'לפי הכיתה';
  return `עכשיו: רמה ${r} · ${LEVELS[r].grades} (${why})`; }

/* =========================================================
   LEVEL 2 LESSONS (plan section 7). Every item is keyed by its word (it.w.en), so it feeds S.words
   ========================================================= */
const spellable = w => /^[a-z]{3,8}$/.test(w.en);      // a word to build from letters: no capitals (the days), at most 8 letters
function buildItems2(node){
  if(node.kind==='snd') return buildSnd(node);
  const u = node.u;
  if(node.kind==='learn'){
    const W = node.idx.map(i=>u.words[i]), items = [{t:'intro', words:W, noStar:true}];
    W.forEach(w=>items.push({t:'listen', w, n:3, prefer:W}));
    shuffle(W).slice(0,3).forEach(w=>items.push({t:'read', w, prefer:W}));
    const mem = noLook(shuffle(W.filter(w=>w.en.length<=8)), 4); if(mem.length>=3) items.push({t:'memory', words:mem});
    items.push(...shuffle(shuffle(W).map((w,i)=>({t: i===0 ? 'kick' : pick(['listen4','bubbles','yesno']), w, prefer:W}))));
    const f = pick(W); items.push({t:'listen', w:f, n:3, prefer:W, say:frameOf(f)});          // the word inside its sentence
    if(u.tpr) items.push({t:'robot', w:pick(W)});
    shuffle(W.filter(spellable)).slice(0,2).forEach(w=>items.push({t:'spell', w}));
    const o = pick(W); items.push({t:'order', w:o, text:frameOf(o)});
    items.push(...reviewItems(1, W));
    return items;
  }
  // challenge: the whole world
  const W = u.words, items = [{t:'memory', words:noLook(shuffle(W.filter(w=>w.en.length<=8)), 4)}];
  const types = ['kick','listen4','read','picword','yesno','bubbles'];
  items.push(...shuffle(shuffle(W).map((w,i)=>({t:types[i%types.length], w}))));
  shuffle(W.filter(spellable)).slice(0,2).forEach(w=>items.push({t:'spell', w}));
  const [f, o] = shuffle(W);
  items.push({t:'listen', w:f, n:3, say:frameOf(f)}, {t:'order', w:o, text:frameOf(o)});
  if(u.tpr) shuffle(W).slice(0,2).forEach(w=>items.push({t:'robot', w}));
  if(micOK()) shuffle(W).slice(0,2).forEach(w=>items.push({t:'speak', w}));
  items.push(...reviewItems(2, W));
  return items;
}
/* a sounds stage: its intro (the new words first), then each word heard and its spelling picked, some read, two built from letters.
   The pairs group (ship / sheep): each pair heard and read with its two pictures only */
function buildSnd(node){
  const g = node.group, grp = SND[g], W = grp.words.map(en=>WORDMAP.get(en));
  const intro = grp.pairs ? W.slice(0,4) : W.filter(w=>w.u===SND_UNIT).concat(W.filter(w=>w.u!==SND_UNIT)).slice(0,4);
  const items = [{t:'intro', words:intro, snd:g, noStar:true}];
  if(grp.pairs){
    shuffle(grp.pairs).forEach(pr=>{ const [a,b] = shuffle(pr.map(en=>WORDMAP.get(en)));
      items.push({t:'listen', w:a, opts:[a,b], pair:1}, {t:'read', w:pick([a,b]), opts:[a,b]}); });
    items.push({t:'memory', words:noLook(shuffle(W), 4)});
    items.push(...reviewItems(2, W));
    return items;
  }
  const snd = shuffle(W).map(w=>({t:'sound', w})), rd = shuffle(W).slice(0,3).map(w=>({t:'read', w, prefer:W}));
  items.push(...snd.slice(0,2), ...shuffle(snd.slice(2).concat(rd)));
  items.push({t:'memory', words:noLook(shuffle(W), 4)});
  shuffle(W.filter(spellable)).slice(0,2).forEach(w=>items.push({t:'spell', w}));
  items.push(...reviewItems(1, W));
  return items;
}

/* =========================================================
   LEVEL 2 EXERCISES (plan section 6). Same audio rule as english.js: the target once as the exercise opens (none for reading),
   one short line for a right answer, "Try again! <target>" for a miss
   ========================================================= */
const hiHTML = (en, re) => esc(en).replace(new RegExp(re.source, 'g'), m=>`<span class="first">${m}</span>`);      // an intro card's sound letters
/* a Hebrew line with English words in it, for the screen: each Latin word is isolated (U+2066 … U+2069), so two of them with a comma
   between ("ב-ship, ch") are never drawn as one left-to-right run that moves "ב-" to the wrong word. cleanHe (core.js) drops the marks,
   so the line is said, and keyed for its recording, as written */
const ltrRuns = s => String(s).replace(/[A-Za-z]+/g, m=>'\u2066' + m + '\u2069');

/* read: a word (or a sentence, it.text) to read, then its picture. Nothing is said before the answer */
EX.read = (st, it, done) => {
  const w = it.w, text = it.text || w.en, sent = !!it.text || w.kind==='s', right = it.ans || w;
  const opts = shuffle(it.opts ? it.opts.slice() : [w, ...distractors(w, (it.n||3)-1, it.prefer)]);
  st.appendChild(prompt(sent ? G('קרא את המשפט ובחר את התמונה','קראי את המשפט ובחרי את התמונה') : G('קרא 👀 ובחר את התמונה הנכונה','קראי 👀 ובחרי את התמונה הנכונה'), '', coach('read')));
  st.appendChild(h('div', 'readme en' + (sent ? ' sent' : ''), esc(text)));
  const grid = h('div','choices c'+opts.length); st.appendChild(grid);
  choices(grid, opts, right, o=>o.e, null, b=>success(b, sent ? text : `${cap(w.en)}! Great job!`, {fly:flyE()}), ()=>tryAgain(), done);
  cue(null);
};
/* sound: hear a word, pick how it is written (its two foils are spellings that sound close, never said) */
EX.sound = (st, it, done) => {
  const w = it.w, foils = (FOILS[w.en] || []).filter(f=>f!==w.en).slice(0,2).map(en=>({en}));
  const opts = shuffle([w, ...(foils.length===2 ? foils : distractors(w, 2, it.prefer))]);
  st.appendChild(prompt(G('הקשב 👂 ובחר איך כותבים','הקשיבי 👂 ובחרי איך כותבים'), '', coach('sound')));
  st.appendChild(sayButton(w.en));
  const grid = h('div','choices words'); st.appendChild(grid);
  choices(grid, opts, w, o=>`<span class="en">${esc(o.en)}</span>`, null, b=>success(b, `${cap(w.en)}! Great job!`, {fly:flyE()}), ()=>tryAgain(w.en), done);
  grid.querySelectorAll('.choice').forEach(b=>b.classList.add('word'));
  cue(w.en);
};
/* the picture and the speaker over a tile game (spell, order); he: the meaning in Hebrew under them */
function tileHead(st, pic, line, he){
  const hd = h('div','tilehead', `<span class="tpic">${pic}</span>`); const sb = sayButton(line); sb.classList.add('mid'); hd.appendChild(sb); st.appendChild(hd);
  if(he) st.appendChild(h('div','tilehe', esc(he)));
}
/* tiles to tap in order into the slots (left to right). parts: the answer as the slots show it; decoys: tiles that are not in it; face: a
   tile's own text (the order game's words with no capital or full stop, see EX.order). A tap is right when the tile reads what the next slot
   needs (so either of two same letters works). A miss wobbles the tile; the first miss says "Try again!" with the target, and after two misses
   in a row the next tile glows. Answer tiles carry data-k (their place), decoys none. The classes are the game's own (tslot: the album's
   stickers are .slot) */
function tileGame(st, it, done, parts, decoys, line, target, face){
  const words = it.t==='order', fc = face || parts;
  const slots = h('div','tslots'+(words?' words':''), parts.map(()=>'<span class="tslot"></span>').join('')); slots.dir = 'ltr';
  const tiles = h('div','tiles'+(words?' words':'')); tiles.dir = 'ltr';
  st.appendChild(slots); st.appendChild(tiles);
  const sl = [...slots.children], els = [];
  let pos = 0, wrong = 0, miss = 0, said = false, locked = false;
  const glow = () => { const t = els.find(b=>!b.disabled && b.textContent===fc[pos]); if(t) t.classList.add('hint'); return !!t; };
  shuffle(fc.map((p,k)=>({p,k})).concat(decoys.map(p=>({p})))).forEach(o=>{
    const b = h('button','tile en', esc(o.p)); if(o.k!=null) b.dataset.k = o.k; b._o = o; els.push(b);
    b.onclick = async ()=>{
      if(locked || b.disabled) return;
      if(b.textContent===fc[pos]){
        SFX.pop(); b.classList.add('used'); b.disabled = true; els.forEach(x=>x.classList.remove('hint'));
        sl[pos].textContent = parts[pos]; sl[pos].classList.add('on'); pos++; miss = 0;
        if(pos===parts.length){ locked = true; setPowers({}); await success(slots, line, {fly:flyE()}); done(wrong===0); }
      } else {
        wrong++; miss++; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no');
        if(!said){ said = true; tryAgain(target); } else SFX.soft();
        if(miss>=2) glow();
      }
    };
    tiles.appendChild(b);
  });
  // powers: the hint lights the next tile; half hides the decoys (a word to spell has two)
  const pw = { hint: glow };
  if(decoys.length) pw.half = ()=>{ const d = els.filter(b=>b.dataset.k==null && !b.disabled); if(!d.length) return false; d.forEach(b=>{ b.classList.add('gone'); b.disabled = true; }); return true; };
  setPowers(pw);
}
/* spell: hear a word, build it from its letters and two more */
EX.spell = (st, it, done) => {
  const w = it.w, parts = [...w.en], decoys = shuffle([...'abcdefghijklmnopqrstuvwxyz'].filter(c=>!parts.includes(c))).slice(0,2);
  st.appendChild(prompt(G('הקשב ובנה את המילה מהאותיות 🔤','הקשיבי ובני את המילה מהאותיות 🔤'), '', coach('spell')));
  tileHead(st, w.e, w.en);
  tileGame(st, it, done, parts, decoys, `${cap(w.en)}! Great job!`, w.en);
  cue(w.en);
};
/* order: hear a sentence (the word's frame), see its meaning in Hebrew, build it from its words. The tiles give nothing away: no full stop
   and no capital letter (but I, Robi and the days); the slots show the sentence as it is written, its capital and its full stop */
const tileWord = (p, k, n) => { const t = k===n-1 ? p.replace(/[.?!]+$/, '') : p;
  return k===0 && !/^(I|Robi|[A-Z][a-z]+day)$/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; };
EX.order = (st, it, done) => {
  const w = it.w, line = it.text || w.en, parts = line.split(/\s+/), face = parts.map((p,k)=>tileWord(p, k, parts.length));
  st.appendChild(prompt('בונים את המשפט 🧩', '', coach('order')));      // the same for a boy and a girl: the voice's בנה and בני sounded alike
  tileHead(st, w.e, line, it.text ? frameHe(w) : heOf(w));
  tileGame(st, it, done, parts, [], line, line, face);
  cue(line);
};
