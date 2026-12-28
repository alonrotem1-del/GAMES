'use strict';
/* =========================================================
   ROBI ENGLISH — levels (docs/english-levels-plan.md)
   Level 1 stays in english.js, unchanged. This file loads right after english.js and registers levels 2 and 3 on LEVELS.
   A child with no S.eng is on level 1, exactly as before; enLvOf (core.js) gives a child's level.
   ========================================================= */
const heOf = x => Array.isArray(x.he) ? G(x.he[0], x.he[1]) : x.he;      // [m,f] data is resolved when shown, never at load time
const unitOf = x => x.u || UNITS[x.unit];                                // level-1 words and nodes have no .u; levels 2-3 carry their unit
const gradeLevel = g => g>=5 ? 3 : g===4 ? 2 : 1;
const enLevel = () => enLvOf(S);
/* pictures that look alike are never on screen together: options, a memory board, a yes/no picture (each pair has a level-2 or level-3
   member, so level-1 sets never change). In Noto Color Emoji the sofa has a floor lamp, the bath a shower head, and the rain and storm are
   clouds. Level 3's pairs are pictures that fit each other's sentence: the smiling hug is happy and a friend, friends and a family are people
   together, the alarm clock and the bed are both a time of the day */
const LOOKALIKE = [['⛵','🚢'],['☀️','🌞'],['📖','📓'],['🌧️','⛈️'],['☁️','🌫️'],['☁️','🌬️'],['☁️','🌧️'],['☁️','⛈️'],['🛋️','💡'],['🛁','🚿'],
  ['😀','🤗'],['👫','🤗'],['👫','👨‍👩‍👧‍👦'],['🤗','👨‍👩‍👧‍👦'],['⏰','🛌']];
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
   home:'לפני בית הספר, שחקו "מה בתיק?": הילדים שולפים חפץ ואומרים <b>This is my pencil.</b>',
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
   home:'כל בוקר, הסתכלו מהחלון ושאלו: <b>Is it sunny?</b> והילדים עונים: <b>It is cloudy today.</b>',
   fr:'It is {w} today.', frHe:'היום {ith}.',
   words:[ W('sunny','🌞','שמשי','סַאנִי',{ith:'יש שמש'}), W('rainy','🌧️','גשום','רֵיינִי',{ith:'יורד גשם'}),
     W('cloudy','☁️','מעונן','קְלַאוּדִי',{ith:'מעונן'}), W('windy','🌬️','יש רוח','וִינְדִי',{ith:'יש רוח'}),
     W('snowy','❄️','מושלג','סְנוֹאִי',{ith:'יורד שלג'}), W('stormy','⛈️','סוער','סְטוֹרְמִי',{ith:'יש סערה'}),
     W('foggy','🌫️','ערפילי','פוֹגִי',{ith:'יש ערפל'}) ] },
 { id:'days', name:'ימי השבוע', en:'Days of the Week', icon:'📅', color:'#a99bff', fly:'⭐', look:'numbers', q:'none',
   home:'כל ערב, שאלו <b>What day is it today?</b> והילדים עונים <b>Today is Monday.</b>',
   fr:'Today is {w}.', frHe:'היום {h}.',
   words:[ W('Sunday','א׳','יום ראשון','סַאנְדֵיי',{day:1}), W('Monday','ב׳','יום שני','מַאנְדֵיי',{day:1}),
     W('Tuesday','ג׳','יום שלישי','טוּזְדֵיי',{day:1}), W('Wednesday','ד׳','יום רביעי','וֶנְזְדֵיי',{day:1}),
     W('Thursday','ה׳','יום חמישי','תֶ׳רְזְדֵיי',{day:1}), W('Friday','ו׳','יום שישי','פְרַיידֵיי',{day:1}),
     W('Saturday','ש׳','שבת','סֶטֶרְדֵיי',{day:1}) ] },
 { id:'house', name:'הבית שלי', en:'My Home', icon:'🏡', color:'#ffc93c', fly:'⭐', look:'hello', q:'a',
   home:'מחבואים: מחביאים מפתח, שואלים <b>Where is the key?</b> ומחפשים יחד.',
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
   home:'שאלו <b>What do you want to be?</b> והילדים עונים <b>I want to be a pilot.</b> ואז הם שואלים אתכם.',
   fr:'I want to be {a}.', frHe:['אני רוצה להיות {hm}.','אני רוצה להיות {hf}.'],
   words:[ W('doctor','👩‍⚕️','רופאה','דָקְטֶר',{who:'she', hm:'רופא', hf:'רופאה'}),
     W('teacher','👨‍🏫','מורה','טִיצ׳ֶר',{who:'he', hm:'מורה', hf:'מורה'}),
     W('farmer','👩‍🌾','חקלאית','פַארְמֶר',{who:'she', hm:'חקלאי', hf:'חקלאית'}),
     W('pilot','👨‍✈️','טייס','פַּיילֶט',{who:'he', hm:'טייס', hf:'טייסת'}),
     W('firefighter','👩‍🚒','כבאית','פַייֶרפַייטֶר',{who:'she', hm:'כבאי', hf:'כבאית'}),
     W('cook','👨‍🍳','טבח','קוּק',{who:'he', hm:'טבח', hf:'טבחית'}),
     W('singer','👩‍🎤','זמרת','סִינְגֶר',{who:'she', hm:'זמר', hf:'זמרת'}),
     W('artist','👨‍🎨','צייר','אַרְטִיסְט',{who:'he', hm:'צייר', hf:'ציירת'}) ] },
 { id:'farm', name:'בחווה', en:'On the Farm', icon:'🌾', color:'#46c97a', fly:'🌾', look:'animals', q:'a',
   home:'שחקו "קולות בחווה": משמיעים קול של חיה, והילדים אומרים את שמה באנגלית: <b>pig</b>, <b>sheep</b>, <b>hen</b>!',
   fr:'I have {a}.', frHe:'יש לי {h}.',
   words:[ W('pig','🐷','חזיר','פִּיג'), W('sheep','🐑','כבשה','שִׁיפּ'), W('hen','🐔','תרנגולת','הֶן'), W('rabbit','🐰','ארנב','רֶבִּיט'),
     W('mouse','🐭','עכבר','מַאוּס'), W('goat','🐐','עז','גוֹאוּט'), W('turkey','🦃','תרנגול הודו','טֶרְקִי'), W('tractor','🚜','טרקטור','טְרֶקְטֶר') ] } ];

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
  cat:['cut','cot'], hat:['hot','hit'], bag:['big','bug'], map:['mop','mat'], van:['fan','vet'], bat:['bit','but'],
  bed:['bad','bid'], pen:['pin','pan'], hen:['hand','hem'], six:['sax','sit'], pig:['peg','pug'], web:['wed','wig'],
  dog:['dig','dug'], box:['bag','buzz'], fox:['fix','fax'], sun:['sin','soon'], bus:['boss','bees'], bug:['big','bag'],
  ship:['chip','sip'], shell:['sell','bell'], fish:['fist','dish'], sheep:['cheap','seep'], chips:['ships','sips'], cheese:['chess','choose'], bath:['bat','path'], teeth:['tea','teach'],
  cake:['cap','coke'], bike:['bit','bake'], five:['fin','fire'], nose:['nod','noise'], kite:['kit','cat'], bone:['bun','bin'], rose:['rod','rise'], plane:['plan','plant'],
  tree:['three','try'], green:['grin','grain'], moon:['man','mean'], boots:['boats','beets'], train:['tray','tree'], boat:['bat','beat'], coat:['cat','cot'], goat:['get','gate'] };

/* =========================================================
   LEVEL 3 (grades 5-6): eight worlds of sentences (8 each, 64 in all). A sentence: S3(id, en, picture, he, gap, no, o). gap: the word the gap
   exercise hides (in the sentence exactly once, as a whole word); no: two wrong words for it, each ungrammatical there or contradicted by the
   picture; he: a string, or [m,f] (resolved by heOf when shown). The picture is an emoji (e), a scene (sc: [thing, on|in|under|next, place],
   drawn by SC) or a count (cnt: [emoji, 1..5], drawn by CNT). alt: a scene's relations that may be offered as the wrong pictures (default:
   every other one). a: a question's answer (the wh world). spell: words of the game (already recorded) spelt in the world's lessons.
   Sentences are never in ALLWORDS or S.words: their results are keyed 's.<id>' (their records: S.sent), a story's 'st.<g>.<i>' (none)
   ========================================================= */
const SC  = (a, rel, b) => `<span class="scn ${rel}"><i class="a">${a}</i><i class="b">${b}</i></span>`;      // rel: on in under next
const CNT = (x, n) => `<span class="scount n${n}">${`<i>${x}</i>`.repeat(n)}</span>`;
const S3  = (id, en, e, he, gap, no, o) => Object.assign({ id, en, e, he, gap, no, kind:'s', lvl:3 }, o||{});
const UNITS3 = [
 { id:'iam', name:'מי אני?', en:'All about me', icon:'🙋', color:'#ffc93c', fly:'⭐', look:'hello', spell:['happy','pilot','singer','girl'],
   home:'שחקו "מי אני?": אחד אומר <b>I am happy</b> או <b>I am tired</b> ומציג, והשני מנחש. אחר כך <b>She is...</b> על מישהו מהמשפחה.',
   words:[ S3('iam-0','I am happy.','😀',['אני שמח.','אני שמחה.'],'am',['is','are']),
     S3('iam-1','I am ten.','🔟',['אני בן עשר.','אני בת עשר.'],'am',['is','are']),
     S3('iam-2','He is a pilot.','👨‍✈️','הוא טייס.','is',['am','are']),
     S3('iam-3','She is a singer.','👩‍🎤','היא זמרת.','is',['am','are']),
     S3('iam-4','It is a big dog.','🐕','זה כלב גדול.','is',['am','are']),
     S3('iam-5','They are friends.','👫','הם חברים.','are',['is','am']),
     S3('iam-6','We are a family.','👨‍👩‍👧‍👦','אנחנו משפחה.','are',['is','am']),
     S3('iam-7','You are my friend.','🤗',['אתה החבר שלי.','את החברה שלי.'],'are',['is','am']) ] },
 { id:'where', name:'איפה זה?', en:'In, on, under', icon:'📦', color:'#ff8fcf', fly:'⭐', look:'body', spell:['box','bed','door','duck'],
   home:'מחביאים כדור ושואלים <b>Where is the ball?</b> והילדים עונים: <b>It is under the bed.</b> אחר כך מתחלפים.',
   words:[ S3('where-0','The cat is on the box.',null,'החתול על הקופסה.','on',['in','under'],{sc:['🐱','on','📦']}),
     S3('where-1','The ball is under the bed.',null,'הכדור מתחת למיטה.','under',['on','in'],{sc:['⚽','under','🛏️']}),
     S3('where-2','The duck is in the bath.',null,'הברווז באמבטיה.','in',['on','under'],{sc:['🦆','in','🛁']}),
     S3('where-3','The dog is next to the door.',null,'הכלב ליד הדלת.','next to',['under','in'],{sc:['🐶','next','🚪']}),
     // a bird is "in" a tree in English (on it in Hebrew): a bird drawn on the tree is never offered as a wrong picture
     S3('where-4','The bird is in the tree.',null,'הציפור על העץ.','in',['under','next to'],{sc:['🐦','in','🌳'], alt:['under','next']}),
     S3('where-5','The mouse is under the sofa.',null,'העכבר מתחת לספה.','under',['on','in'],{sc:['🐭','under','🛋️']}),
     S3('where-6','The key is in the bag.',null,'המפתח בתיק.','in',['on','under'],{sc:['🔑','in','🎒']}),
     // the bed's mattress is low in its picture: a book "in" the bed lies on it, so it is never offered as a wrong picture
     S3('where-7','The book is on the bed.',null,'הספר על המיטה.','on',['in','under'],{sc:['📖','on','🛏️'], alt:['under','next']}) ] },
 { id:'ican', name:'מה אפשר לעשות?', en:'I can', icon:'🏊', color:'#53d3f5', fly:'⭐', look:'actions', spell:['swim','jump','bird','bike'],
   home:'שחקו "מה אפשר לעשות?": אחד אומר <b>I can jump!</b> ומדגים, והשני עונה <b>I can jump too!</b>',
   words:[ S3('ican-0','I can swim.','🏊',['אני יודע לשחות.','אני יודעת לשחות.'],'can',['is','are']),
     S3('ican-1','I can ride a bike.','🚴',['אני יודע לרכוב על אופניים.','אני יודעת לרכוב על אופניים.'],'can',['am','is']),
     S3('ican-2','A bird can fly.','🐦','ציפור יכולה לעוף.','can',['is','are']),
     S3('ican-3','A frog can jump.','🐸','צפרדע יכולה לקפוץ.','can',['are','am']),
     S3('ican-4','She can sing.','🎤','היא יודעת לשיר.','can',['is','are']),
     S3('ican-5','He can cook.','🍳','הוא יודע לבשל.','can',['is','am']),
     S3('ican-6','I can read.','📚',['אני יודע לקרוא.','אני יודעת לקרוא.'],'can',['am','is']),
     S3('ican-7',"A penguin can't fly.",'🐧','פינגווין לא יכול לעוף.',"can't",['is','are']) ] },
 { id:'thereis', name:'כמה יש?', en:'There is, there are', icon:'🍎', color:'#38d88f', fly:'🍎', look:'wild', spell:['apple','star','fish','dog'],
   home:'בסופר או במטבח, ספרו יחד: <b>There are three apples.</b> <b>There is one banana.</b>',
   words:[ S3('thereis-0','There is one apple.',null,'יש תפוח אחד.','is',['are','am'],{cnt:['🍎',1]}),
     S3('thereis-1','There are three apples.',null,'יש שלושה תפוחים.','are',['is','am'],{cnt:['🍎',3]}),
     S3('thereis-2','There is one dog.',null,'יש כלב אחד.','is',['are','am'],{cnt:['🐶',1]}),
     S3('thereis-3','There are two dogs.',null,'יש שני כלבים.','are',['is','am'],{cnt:['🐶',2]}),
     S3('thereis-4','There is one star.',null,'יש כוכב אחד.','is',['are','am'],{cnt:['⭐',1]}),
     S3('thereis-5','There are five stars.',null,'יש חמישה כוכבים.','are',['is','am'],{cnt:['⭐',5]}),
     S3('thereis-6','There is one fish.',null,'יש דג אחד.','is',['are','am'],{cnt:['🐟',1]}),
     S3('thereis-7','There are four fish.',null,'יש ארבעה דגים.','are',['is','am'],{cnt:['🐟',4]}) ] },
 { id:'doing', name:'מה קורה עכשיו?', en:'Right now', icon:'🏃', color:'#ff6f61', fly:'⭐', look:'football', spell:['milk','book','ball','cat'],
   home:'פנטומימה: אחד מציג פעולה והשני מנחש באנגלית: <b>You are swimming!</b> <b>You are sleeping!</b>',
   words:[ S3('doing-0','I am reading.','📖',['אני קורא.','אני קוראת.'],'reading',['read','reads']),
     S3('doing-1','She is swimming.','🏊‍♀️','היא שוחה.','swimming',['swim','swims']),
     S3('doing-2','He is sleeping.','😴','הוא ישן.','sleeping',['sleep','sleeps']),
     S3('doing-3','They are playing football.','⚽','הם משחקים כדורגל.','playing',['play','plays']),
     S3('doing-4','The dog is running.','🐕','הכלב רץ.','running',['run','runs']),
     S3('doing-5','I am drinking milk.','🥛','אני שותה חלב.','drinking',['drink','drinks']),
     S3('doing-6','We are singing.','🎶','אנחנו שרים.','singing',['sing','sings']),
     S3('doing-7','She is painting.','🎨','היא מציירת.','painting',['paint','paints']) ] },
 { id:'myday', name:'היום שלי', en:'My day', icon:'⏰', color:'#a99bff', fly:'⭐', look:'family', spell:['bus','teeth','bed','clock'],
   home:'בבוקר, תארו יחד באנגלית מה עושים: <b>I wake up.</b> <b>I brush my teeth.</b> <b>I eat breakfast.</b>',
   words:[ S3('myday-0','I wake up at seven.','⏰',['אני מתעורר בשבע.','אני מתעוררת בשבע.'],'wake',['wakes','waking']),
     S3('myday-1','I brush my teeth.','🦷',['אני מצחצח שיניים.','אני מצחצחת שיניים.'],'brush',['brushes','brushing']),
     S3('myday-2','I eat breakfast.','🥣',['אני אוכל ארוחת בוקר.','אני אוכלת ארוחת בוקר.'],'eat',['eats','eating']),
     S3('myday-3','I go to school.','🏫',['אני הולך לבית הספר.','אני הולכת לבית הספר.'],'go',['goes','going']),
     S3('myday-4','I do my homework.','📝',['אני מכין שיעורי בית.','אני מכינה שיעורי בית.'],'do',['does','doing']),
     S3('myday-5','My dad drinks coffee.','☕','אבא שלי שותה קפה.','drinks',['drink','drinking']),
     S3('myday-6','My cat sleeps a lot.','🐈','החתול שלי ישן הרבה.','sleeps',['sleep','sleeping']),
     S3('myday-7','I go to bed at nine.','🛌',['אני הולך לישון בתשע.','אני הולכת לישון בתשע.'],'at',['in','on']) ] },
 { id:'wh', name:'שאלות', en:'Questions', icon:'❓', color:'#7fd3ff', fly:'❓', look:'feelings', spell:['blue','pizza','robot','sun'],
   home:'שחקו "ראיון": הילדים שואלים אתכם <b>What is your name?</b> <b>How old are you?</b> ואתם עונים, ואז מתחלפים.',
   // the questions are asked to Robi, and the answers are his (EX.chat): never a fact about the child, so the Hebrew speaks to Robi
   words:[ S3('wh-0','What is your name?','🏷️','מה שמך?','What',['Where','Who'],{a:'My name is Robi.'}),
     S3('wh-1','How old are you?','🎂','בן כמה אתה?','How',['What','Who'],{a:'I am ten.'}),
     S3('wh-2','Where is the cat?','🐱','איפה החתול?','Where',['Who','What'],{a:'It is under the bed.'}),
     S3('wh-3','Who is that?','👦','מי זה?','Who',['Where','How'],{a:'That is my brother.'}),
     S3('wh-4','What color is the sky?','🌤️','באיזה צבע השמיים?','What',['Who','Where'],{a:'It is blue.'}),
     S3('wh-5','How are you?','🙂','מה שלומך?','How',['Who','Where'],{a:'I am fine, thank you.'}),
     S3('wh-6','Where do you live?','🏡','איפה אתה גר?','Where',['What','Who'],{a:'I live in a small town.'}),
     S3('wh-7','What do you like?','🍕','מה אתה אוהב?','What',['Where','How'],{a:'I like pizza.'}) ] },
 { id:'past', name:'אתמול', en:'Yesterday', icon:'📸', color:'#ff8fcf', fly:'⭐', look:'space', spell:['lion','pizza','banana','frog'],
   home:'בארוחת ערב, כל אחד מספר משפט אחד על אתמול: <b>Yesterday I played football.</b> <b>Yesterday I ate pizza.</b>',
   words:[ S3('past-0','Yesterday I played football.','⚽','אתמול שיחקתי כדורגל.','played',['play','plays']),
     S3('past-1','Yesterday I went to the beach.','🏖️','אתמול הלכתי לחוף הים.','went',['go','goes']),
     S3('past-2','Yesterday I ate pizza.','🍕','אתמול אכלתי פיצה.','ate',['eat','eats']),
     S3('past-3','Yesterday we saw a lion.','🦁','אתמול ראינו אריה.','saw',['see','sees']),
     S3('past-4','Yesterday she was happy.','😊','אתמול היא הייתה שמחה.','was',['were','are']),
     S3('past-5','Yesterday they were tired.','🥱','אתמול הם היו עייפים.','were',['was','is']),
     S3('past-6','Yesterday I watched TV.','📺','אתמול צפיתי בטלוויזיה.','watched',['watch','watches']),
     S3('past-7','Yesterday the frog jumped.','🐸','אתמול הצפרדע קפצה.','jumped',['jump','jumps']) ] } ];

/* ---------- the stories strand of level 3: story-g sits after level-3 world g+1. lines: [English, Hebrew]; qs: three questions after the
   story, a true-or-false sentence (tf, yes), a question with three written answers (q, a, no) or a question with three pictures (pic, a, no).
   Three of the seven true-or-false sentences are false, so Yes alone never passes ---------- */
const STORIES = [
 { title:"Maya's Cat", he:'החתול של מאיה', icon:'🐱',
   lines:[['This is Maya.','זאת מאיה.'],['She is ten.','היא בת עשר.'],['Maya has a cat.','למאיה יש חתול.'],
          ['The cat is small and orange.','החתול קטן וכתום.'],['Its name is Pepper.','קוראים לו פפר.'],['Pepper is on the bed.','פפר על המיטה.']],
   qs:[ {tf:'The cat is big.', yes:false}, {q:"What is the cat's name?", a:'Pepper.', no:['Maya.','Robi.']},
        {pic:'Where is Pepper?', a:SC('🐱','on','🛏️'), no:[SC('🐱','under','🛏️'), SC('🐱','next','🛏️')]} ] },
 { title:'Robi at the Beach', he:'רובי בחוף הים', icon:'🏖️',
   lines:[['Robi is at the beach.','רובי בחוף הים.'],['The sun is hot.','השמש חמה.'],['Robi can swim.','רובי יודע לשחות.'],
          ['The ball is on the sand.','הכדור על החול.'],['A crab is under the ball!','סרטן מתחת לכדור!']],
   qs:[ {tf:'Robi can swim.', yes:true}, {q:'Where is Robi?', a:'At the beach.', no:['At school.','At home.']},
        {pic:'Where is the crab?', a:SC('🦀','under','⚽'), no:[SC('🦀','on','⚽'), SC('🦀','next','⚽')]} ] },
 { title:"Dan's Party", he:'המסיבה של דן', icon:'🎂',
   lines:[["Today is Dan's party.",'היום המסיבה של דן.'],['Dan is nine.','דן בן תשע.'],['There are five friends at the party.','יש חמישה חברים במסיבה.'],
          ['Tom can sing.','תום יודע לשיר.'],['Lily can dance.','לילי יודעת לרקוד.'],['There is a big cake!','יש עוגה גדולה!']],
   qs:[ {tf:'Dan is ten.', yes:false}, {q:'Who can dance?', a:'Lily.', no:['Tom.','Dan.']},
        {pic:'How many friends are there?', a:'5️⃣', no:['3️⃣','9️⃣']} ] },
 { title:'In the Park', he:'בפארק', icon:'🌳',
   lines:[['It is Saturday.','היום שבת.'],['Ben and his dad are in the park.','בן ואבא שלו בפארק.'],['Ben is riding his bike.','בן רוכב על האופניים שלו.'],
          ['Dad is reading a book.','אבא קורא ספר.'],['There are three birds in a tree.','יש שלוש ציפורים על עץ.'],['The birds are singing.','הציפורים שרות.']],
   qs:[ {tf:'Dad is reading a book.', yes:true}, {q:'What is Ben doing?', a:'He is riding his bike.', no:['He is sleeping.','He is eating.']},
        {pic:'How many birds are there?', a:CNT('🐦',3), no:[CNT('🐦',1), CNT('🐦',2)]} ] },
 { title:"Noa's Day", he:'היום של נועה', icon:'⏰',
   lines:[['Noa wakes up at seven.','נועה מתעוררת בשבע.'],['She eats breakfast with her mom.','היא אוכלת ארוחת בוקר עם אמא שלה.'],
          ['She goes to school by bus.','היא נוסעת לבית הספר באוטובוס.'],['After school, she plays with her dog.','אחרי בית הספר, היא משחקת עם הכלב שלה.'],
          ['She goes to bed at nine.','היא הולכת לישון בתשע.']],
   qs:[ {q:'How does Noa go to school?', a:'By bus.', no:['By car.','By bike.']}, {tf:'Noa goes to bed at nine.', yes:true},
        {pic:'What does Noa play with?', a:'🐶', no:['🐱','🐰']} ] },
 // a letter is signed "Love, Ben." (the plan's "Bye, Ben." says goodbye to Ben)
 { title:'A Letter from Ben', he:'מכתב מבן', icon:'✉️', mail:1,
   lines:[['Hi Robi!','היי רובי!'],['My name is Ben.','קוראים לי בן.'],['I am eleven.','אני בן אחת עשרה.'],['I live in a small town.','אני גר בעיר קטנה.'],
          ['I like football and pizza.','אני אוהב כדורגל ופיצה.'],['What do you like?','מה אתה אוהב?'],['Love, Ben.','באהבה, בן.']],
   qs:[ {q:'How old is Ben?', a:'He is eleven.', no:['He is nine.','He is ten.']}, {tf:'Ben likes football.', yes:true},
        {pic:'What does Ben like to eat?', a:'🍕', no:['🥗','🍲']} ] },
 { title:'Yesterday at the Zoo', he:'אתמול בגן החיות', icon:'🦁',
   lines:[['Yesterday we went to the zoo.','אתמול הלכנו לגן החיות.'],['We saw a big lion.','ראינו אריה גדול.'],['The lion was sleeping.','האריה ישן.'],
          ['A monkey ate a banana.','קוף אכל בננה.'],['We were very happy.','היינו מאוד שמחים.']],
   qs:[ {tf:'The lion was eating.', yes:false}, {q:'Where did they go?', a:'To the zoo.', no:['To the beach.','To school.']},
        {pic:'What did the monkey eat?', a:'🍌', no:['🍎','🥕']} ] } ];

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
/* level 3's sentences: their world (.u, .ui) and their picture (a scene or a count drawn once). S3MAP: every sentence by its id */
const S3MAP = new Map();
UNITS3.forEach((u,ui)=>u.words.forEach(s=>{ s.u=u; s.ui=ui; if(s.sc) s.e=SC(...s.sc); if(s.cnt) s.e=CNT(...s.cnt); S3MAP.set(s.id, s); }));
const PATH3 = mkPath(UNITS3, 'story', STORIES.length, 3); // 31 stages; the free part is its first 11
/* the levels' worlds. A level is registered only once its worlds exist, so a saved level that this version does not have yet
   (a code from a newer version) plays as level 1, and is kept. build: the level's own lessons (english.js buildItems sends every node with .lvl>1 here) */
const LEVELS = { 1:{ units:UNITS, path:PATH, grades:'א׳–ג׳' }, 2:{ units:UNITS2, path:PATH2, grades:'ד׳', build: n => buildItems2(n) },
  3:{ units:UNITS3, path:PATH3, grades:'ה׳–ו׳', build: n => buildItems3(n) } };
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
/* a level-3 sentence's three pictures: its own, and two that differ only in what the world teaches (where: the same two things in another
   place, never one of s.alt's; how many: the same thing, another count; else: two other sentences of its world, pictures not alike) */
const RELS = ['on','in','under','next'];
/* one of picOpts' other pictures of a scene, by its id ("where-0~in", "thereis-5~3"): a lesson left in the middle keeps the id (core.js) */
function sceneOpt(id){
  const [k, x] = id.split('~'), s = S3MAP.get(k); if(!s) return null;
  if(s.sc) return RELS.includes(x) ? { id, e:SC(s.sc[0], x, s.sc[2]) } : null;
  return s.cnt && /^[1-5]$/.test(x) ? { id, e:CNT(s.cnt[0], +x) } : null; }
function picOpts(s){
  if(s.sc){ const [a,r,b] = s.sc; return [s, ...shuffle((s.alt || RELS).filter(x=>x!==r)).slice(0,2).map(x=>({id:s.id+'~'+x, e:SC(a,x,b)}))]; }
  if(s.cnt){ const [x,n] = s.cnt; return [s, ...shuffle([1,2,3,4,5].filter(k=>k!==n)).slice(0,2).map(k=>({id:s.id+'~'+k, e:CNT(x,k)}))]; }
  return [s, ...noLook(shuffle(s.u.words.filter(o=>o!==s && o.e!==s.e && !lookalike(o.e, [s.e]))), 2)]; }
/* every English line level 3 can say, for the voice list (tools/voice/phrases.js): [text, tag]. The wrong answers of gap and chat and the
   other pictures are never said */
function levelLines(){ const out = [], add = (t, tag) => out.push([t, tag]);
  UNITS3.forEach(u=>u.words.forEach(s=>{ add(s.en, 'l3'); add('Try again! ' + s.en, 'try');
    if(s.a) add(s.a, 'l3'); else { add('Yes! ' + s.en, 'q'); if(!s.sc && !s.cnt) add('No! ' + s.en, 'q'); } }));      // a question's answer; the others' true-or-false (a "no" picture of another sentence says it)
  STORIES.forEach(t=>{ add(t.title, 'story'); t.lines.forEach(([en])=>add(en, 'story')); add(t.lines.map(l=>l[0]).join(' '), 'story');
    t.qs.forEach(q=>{ if('tf' in q){ add(q.tf, 'story'); if(q.yes) add('Yes! ' + q.tf, 'story'); }      // a false one: "No!" (level 1's)
      if(q.q){ add(q.q, 'story'); add('Try again! ' + q.q, 'try'); add(q.a, 'story'); }
      if(q.pic) add(q.pic, 'story'); }); });
  return out; }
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
/* a world's name inside a line: level 3's names are questions ("מי אני?") or time words ("אתמול", "היום שלי"), so in a line they all go in
   quotes ("נמשיך עם "מי אני?"", "האתגר "אתמול"") and never end in "??"; level 1's and 2's as before ("האתגר של חיות") */
const wq = n => UNITS3.some(u=>u.name===n) ? `"${n}"` : n;
const wOf = u => UNITS3.includes(u) ? wq(u.name) : 'של ' + u.name;
/* the parents' zone (core.js parents()): the level the child plays now, with its grades, and why; set in the tower, its date and the world
   it opened at (the free build's start, as the map shows it: startIdx); and the tower waiting for the next visit to English */
function lvNote(P){ const e = isObj(P.eng) ? P.eng : null, lv = enLvOf(P), r = roadLv(P);
  const start = () => { const u = e.lv===lv && LEVELS[lv].units[isFull() ? +e.sk||0 : Math.min(+e.sk||0, FREE_EN_WORLDS-1)]; return u ? ` · מתחילים בעולם ${wq(u.name)}` : ''; };
  const why = r>lv ? `רמה ${lv} הושלמה` : !e ? 'כמו עד היום' : e.by==='parent' ? 'נבחרה כאן' : e.by==='up' ? 'נפתחה בסוף הרמה הקודמת'
    : e.by==='test' ? 'נקבעה במגדל של רובי' + (e.at ? ' ב-' + new Date(e.at).toLocaleDateString('he-IL') : '') + start() : 'לפי הכיתה';
  return `עכשיו: רמה ${r} · ${LEVELS[r].grades} (${why})` + (placeDue(P) ? '. המגדל של רובי יתחיל בכניסה הבאה לאנגלית.' : ''); }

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
    return mixIn(items, reviewItems(1, W, LEARN_REV-1), 1+W.length);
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
  return mixIn(items, reviewItems(2, W, LEARN_REV), 1);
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
    return mixIn(items, reviewItems(2, W, LEARN_REV-1), 3);
  }
  const snd = shuffle(W).map(w=>({t:'sound', w})), rd = shuffle(W).slice(0,3).map(w=>({t:'read', w, prefer:W}));
  items.push(...snd.slice(0,2), ...shuffle(snd.slice(2).concat(rd)));
  items.push({t:'memory', words:noLook(shuffle(W), 4)});
  shuffle(W.filter(spellable)).slice(0,2).forEach(w=>items.push({t:'spell', w}));
  return mixIn(items, reviewItems(1, W, LEARN_REV-1), 3);
}

/* =========================================================
   LEVEL 3 LESSONS (plan section 7). A sentence's items are keyed 's.<id>' (kept in S.sent, with the words' own schedule) and a story's
   'st.<g>.<i>' (not kept): none goes into S.words (only the words spelt and the review's words do). The wh world asks and answers (chat) where the others hear a sentence and pick its picture
   ========================================================= */
const sentRev = (n, u) => dueSents().filter(s=>s.u!==u).slice(0, n).map(sentItem);      // due sentences of other worlds: a sentence learnt comes back in every later lesson
const orderable = s => s.en.split(/\s+/).length <= 7;      // a sentence to build from its words: at most 7 tiles
function buildItems3(node){
  if(node.kind==='story') return buildStory(node);
  const u = node.u, wh = u.id==='wh', K = s => ({ w:s, key:'s.' + s.id });
  const heard = s => wh ? Object.assign({t:'chat'}, K(s)) : Object.assign({t:'listen', opts:picOpts(s)}, K(s));
  const spell = n => shuffle(u.spell.map(en=>WORDMAP.get(en)).filter(w=>w && spellable(w))).slice(0,n).map(w=>({t:'spell', w}));
  const tf = s => Object.assign({t:'yesno', tf:1}, K(s)), gap = s => Object.assign({t:'gap'}, K(s)), order = s => Object.assign({t:'order'}, K(s));
  if(node.kind==='learn'){
    const W = node.idx.map(i=>u.words[i]), items = [{t:'intro', words:W, noStar:true}];
    W.forEach(s=>items.push(heard(s)));
    const mid = shuffle(W).slice(0,2).map(gap);
    if(!wh){ shuffle(W).slice(0,3).forEach(s=>mid.push(Object.assign({t:'read', opts:picOpts(s)}, K(s)))); mid.push(tf(pick(W))); }
    items.push(...shuffle(mid));
    const o = shuffle(W.filter(orderable))[0]; if(o) items.push(order(o));
    items.push(...spell(1));
    return mixIn(items, sentRev(2, u).concat(reviewItems(1, [], 2)), 1+W.length);
  }
  // challenge: every sentence of the world heard (or asked), four gaps, two true-or-false, two built from words, two words spelt
  const W = u.words, items = W.map(heard);
  shuffle(W).slice(0,4).forEach(s=>items.push(gap(s)));
  if(!wh) shuffle(W).slice(0,2).forEach(s=>items.push(tf(s)));
  shuffle(W.filter(orderable)).slice(0,2).forEach(s=>items.push(order(s)));
  return mixIn(shuffle(items).concat(spell(2)), sentRev(2, u).concat(reviewItems(1, [], 2)), 2);
}
/* a story stage: the story is first heard, with no text, and its picture question asked (hear); then the story to read, its other two questions (each
   with the 📜 button that opens the story again), and the review (due sentences, then words) */
function buildStory(node){
  const g = node.group, T = STORIES[g], items = [];
  T.qs.forEach((q, i)=>{ if(q.pic){ const right = {e:q.a}; items.push({t:'hear', story:g, key:`st.${g}.${i}`, w:right, ask:q.pic, opts:[right, ...q.no.map(e=>({e}))], ans:right}); } });
  items.push({t:'story', story:g, noStar:true});
  T.qs.forEach((q, i)=>{ const base = { ctx:g, key:`st.${g}.${i}` };
    if('tf' in q) items.push(Object.assign({t:'yesno', tf:1, story:1, w:{en:q.tf}, shown:{e:T.icon}, yes:q.yes}, base));
    else if(q.q) items.push(Object.assign({t:'chat', w:{en:q.q, a:q.a}, foils:q.no}, base)); });
  return items.concat(sentRev(2), reviewItems(1, [], 2));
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

/* read: a word (or a sentence, it.text, or a level-3 sentence) to read, then its picture. Nothing is said before the answer.
   it.ask: a question (level 3), said as it opens (a tap on it says it again), its answer a picture (it.ans); a right pick is praised */
EX.read = (st, it, done) => {
  const w = it.w, ask = it.ask || null, text = ask || it.text || w.en, sent = !!(ask || it.text) || w.kind==='s', right = it.ans || w;
  const opts = shuffle(it.opts ? it.opts.slice() : [w, ...distractors(w, (it.n||3)-1, it.prefer)]);
  st.appendChild(prompt(ask ? G('קרא את השאלה ובחר את התמונה הנכונה','קראי את השאלה ובחרי את התמונה הנכונה')
    : sent ? G('קרא את המשפט ובחר את התמונה','קראי את המשפט ובחרי את התמונה') : G('קרא 👀 ובחר את התמונה הנכונה','קראי 👀 ובחרי את התמונה הנכונה'), '', coach('read', ask || w.kind==='s' ? 's' : '')));
  const rm = h(ask ? 'button' : 'div', 'readme en' + (sent ? ' sent' : ''), esc(text)); st.appendChild(rm);
  if(ask) rm.onclick = ()=>{ SFX.tap(); say(ask); };
  const grid = h('div','choices c'+opts.length); st.appendChild(grid);
  choices(grid, opts, right, o=>picOf(o), null, b=>success(b, ask ? null : sent ? text : `${cap(w.en)}! Great job!`, {fly:flyE()}), ()=>tryAgain(), done);
  cue(ask);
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
  tileHead(st, picOf(w), w.en);
  tileGame(st, it, done, parts, decoys, `${cap(w.en)}! Great job!`, w.en);
  cue(w.en);
};
/* order: hear a sentence (the word's frame), see its meaning in Hebrew, build it from its words. The tiles give nothing away: no full stop
   and no capital letter (but I, Robi and the days); the slots show the sentence as it is written, its capital and its full stop */
const tileWord = (p, k, n) => { const t = k===n-1 ? p.replace(/[.?!]+$/, '') : p;
  return k===0 && !/^(I|Robi|(Sun|Mon|Tues|Wednes|Thurs|Fri|Satur)day)$/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; };      // (Today and Yesterday are not days)
EX.order = (st, it, done) => {
  const w = it.w, line = it.text || w.en, parts = line.split(/\s+/), face = parts.map((p,k)=>tileWord(p, k, parts.length));
  st.appendChild(prompt('בונים את המשפט 🧩', '', coach('order')));      // the same for a boy and a girl: the voice's בנה and בני sounded alike
  tileHead(st, picOf(w), line, it.text ? frameHe(w) : heOf(w));
  tileGame(st, it, done, parts, [], line, line, face);
  cue(line);
};

/* =========================================================
   LEVEL 3 EXERCISES (plan section 6): gap, chat, story (and the story's 📜 button), true-or-false (EX.yesno with it.tf). Same audio rule:
   a reading exercise says nothing as it opens, a right answer says the sentence (or the answer), a miss says "Try again!" (with the question
   when it was heard). The right option of gap and chat is not it.w: it.ans holds it as the screen opens (the tests read it)
   ========================================================= */
const escRe = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* a sentence around its gap: [before, after]. \b holds on both sides of "can't" and "next to" too */
const gapSplit = s => { const m = new RegExp('\\b' + escRe(s.gap) + '\\b').exec(s.en); return m ? [s.en.slice(0, m.index), s.en.slice(m.index + s.gap.length)] : null; };
/* gap: the picture and the sentence with a word missing (a question: with its answer under it, which only one question word fits) */
EX.gap = (st, it, done) => {
  const s = it.w, [pre, post] = gapSplit(s) || [s.en + ' ', ''], right = { en:s.gap }, opts = shuffle([right, ...s.no.map(en=>({en}))]);
  it.ans = right;
  st.appendChild(prompt('איזו מילה חסרה במשפט?', '', coach('gap')));
  st.appendChild(h('div','gpic', picOf(s)));
  const line = h('div','readme en sent gapline', `${esc(pre)}<span class="blank"></span>${esc(post)}`); st.appendChild(line);
  if(s.a) st.appendChild(h('div','reply en', '— ' + esc(s.a)));
  const grid = h('div','choices c3 gapw'); st.appendChild(grid);
  choices(grid, opts, right, o=>`<span class="en">${esc(o.en)}</span>`, null,
    b=>{ const bl = line.querySelector('.blank'); bl.textContent = s.gap; bl.classList.add('on'); return success(b, s.en, {fly:flyE()}); }, ()=>tryAgain(), done);
  grid.querySelectorAll('.choice').forEach(b=>b.classList.add('word'));
  cue(null);
};
/* chat: a question (said, and written), three written answers: it.foils (a story's), or the other answers of the question's world.
   A story's question is Robi's, about the story; a question of the wh world ("How old are you?") is asked to Robi, and the answer is his,
   never a fact about the child */
EX.chat = (st, it, done) => {
  const q = it.w, right = { en:q.a }, robi = q.kind==='s';
  const foils = it.foils || shuffle([...new Set(unitOf(q).words.filter(o=>o!==q && o.a && o.a!==q.a).map(o=>o.a))]).slice(0,2);
  const opts = shuffle([right, ...foils.map(en=>({en}))]); it.ans = right;
  st.appendChild(prompt(robi ? 'שואלים את רובי באנגלית. מה הוא עונה?' : 'רובי שואל באנגלית. מה התשובה הנכונה?', '', coach('chat', robi ? 'wh' : '')));
  const sb = sayButton(q.en); sb.classList.add('mid'); st.appendChild(sb);
  st.appendChild(h('div','readme en sent ask', esc(q.en)));      // Robi's question: his own colour, never a fourth answer (a 320 px phone wraps it to the answers' width)
  const grid = h('div','choices words chat'); st.appendChild(grid);
  choices(grid, opts, right, o=>`<span class="en">${esc(o.en)}</span>`, null, b=>success(b, q.a, {fly:flyE()}), ()=>tryAgain(q.en), done);
  grid.querySelectorAll('.choice').forEach(b=>b.classList.add('word'));
  cue(q.en);
};
/* a story's card: its picture and title (a tap says the title), its lines (a tap says the line) and a speaker that reads the whole story. English only:
   he (the parents show the Hebrew, and it is not a question's 📜): each line has a small button of its own that opens the line's Hebrew under it and closes
   the others, and one button opens or closes them all */
function storyCard(T, he){
  const c = h('div', 'story' + (T.mail ? ' mail' : ''));
  const hd = h('button', 'shead', `<span class="sicon">${picOf({ e:T.icon }, true)}</span><span class="stitle en">${esc(T.title)}</span>`); hd.type = 'button';
  hd.onclick = ()=>{ SFX.tap(); say(T.title); }; c.appendChild(hd);
  const rows = T.lines.map(([en, heT])=>{ const b = h('button', 'sl', `<span class="en">${esc(en)}</span>`); b.type = 'button';
    b.onclick = ()=>{ SFX.tap(); c.querySelectorAll('.sl.on').forEach(x=>x.classList.remove('on')); b.classList.add('on'); say(en); };
    if(!he){ c.appendChild(b); return null; }
    const row = h('div','slrow'), x = h('button','slhe','<i>א</i>'), t = h('div','he', esc(heT)); x.type = 'button'; x.setAttribute('aria-label','המשפט בעברית');
    row.append(b, x, t); c.appendChild(row); return { x, t }; }).filter(Boolean);
  const all = sayButton(T.lines.map(l=>l[0]).join(' ')); all.classList.add('mid'); c.appendChild(all);
  if(rows.length){ const ab = h('button','sheall'), open = r => !r.t.hidden; ab.type = 'button'; c.appendChild(ab);
    const set = f => { rows.forEach(r=>{ const on = f(r); r.t.hidden = !on; r.x.setAttribute('aria-expanded', on); r.x.classList.toggle('on', on); }); ab.textContent = rows.every(open) ? 'להסתיר את העברית' : 'כל הסיפור בעברית'; };
    rows.forEach(r=>{ r.x.onclick = ()=>{ SFX.tap(); const was = open(r); set(q => was ? q!==r && open(q) : q===r); }; });
    ab.onclick = ()=>{ SFX.tap(); const was = rows.every(open); set(()=>!was); }; set(()=>false); }
  return c;
}
/* hear: a story told before it is read: its picture and title, a speaker that tells all of it and then asks its question (written under it; a tap says
   it), and three pictures. The story's words are not on the screen */
EX.hear = (st, it, done) => {
  const T = STORIES[it.story], all = T.lines.map(l=>l[0]).join(' ') + ' ' + it.ask;
  st.appendChild(prompt(G('הקשב 👂 ובחר את התמונה הנכונה','הקשיבי 👂 ובחרי את התמונה הנכונה')));
  const c = h('div','story hearcard' + (T.mail ? ' mail' : ''), `<div class="shead"><span class="sicon">${picOf({ e:T.icon }, true)}</span><span class="stitle en">${esc(T.title)}</span></div>`), sb = sayButton(all);
  sb.classList.add('mid'); c.appendChild(sb); st.appendChild(c);
  const rm = h('button','readme en sent', esc(it.ask)); rm.type = 'button'; rm.onclick = ()=>{ SFX.tap(); say(it.ask); }; st.appendChild(rm);
  const grid = h('div','choices hear'); st.appendChild(grid);
  choices(grid, shuffle(it.opts.slice()), it.ans, o=>picOf(o), null, b=>success(b, null, {fly:flyE()}), ()=>tryAgain(), done);
  cue(all);
};
/* story: read it (no star), then on to its questions */
EX.story = (st, it, done) => {
  const T = STORIES[it.story];
  st.appendChild(prompt(G('קרא את הסיפור, ולחץ על משפט כדי לשמוע אותו','קראי את הסיפור, ולחצי על משפט כדי לשמוע אותו'), '', coach('story')));
  st.appendChild(storyCard(T, S.settings.he));
  const go = h('button','btn btn-go btn-wide','קראתי! ⬅'); go.onclick = ()=>{ SFX.tap(); go.disabled = true; done(true); }; st.appendChild(go);
  cue(T.title);
};
/* a story's question (core.js nextItem, it.ctx): a 📜 button under the instruction opens the story again, to read, and goes back to the question */
function storyCtx(st, g){
  const T = STORIES[g]; if(!T) return;
  const b = h('button','ctxbtn','📜 <span>הסיפור</span>'); b.type = 'button'; b.setAttribute('aria-label','לקרוא שוב את הסיפור');
  b.onclick = ()=>{ SFX.tap(); if(app.querySelector('.storyov')) return;
    const o = h('div','overlay pad storyov'); o.appendChild(storyCard(T, false));      // in English only: the questions are about what the child reads
    const x = h('button','btn btn-go btn-wide','חזרה לשאלה'); x.type = 'button'; x.onclick = ()=>{ SFX.tap(); o.remove(); }; o.appendChild(x);
    app.appendChild(o); };
  const p = st.querySelector('.prompt');
  if(p && p.nextSibling) st.insertBefore(b, p.nextSibling); else st.appendChild(b);
}
/* true or false (EX.yesno with it.tf): a sentence to read under a picture (its own, or another), or a sentence about the story just read */
function yesnoTF(st, it, done){
  const w = it.w, isYes = 'yes' in it ? it.yes : Math.random()<0.5, shown = it.shown || (isYes ? w : picOpts(w)[1]);
  it.isYes = isYes;      // the right answer, for the tests (the picture alone does not tell it: a scene's text is its two emoji)
  st.appendChild(prompt(it.story ? 'לפי הסיפור: זה נכון?' : G('קרא את המשפט. הוא מתאים לתמונה?','קראי את המשפט. הוא מתאים לתמונה?'), '', coach('yesno', it.story ? 'st' : 'tf')));
  st.appendChild(h('div', 'bigpic tfpic', picOf(shown)));
  st.appendChild(h('div', 'readme en sent', esc(w.en)));
  const yn = h('div','yn');
  yn.innerHTML = `<button class="btn yes"><span class="e">${typeof scIcon==='function' && scIcon('up') || '👍'}</span><span class="en">Yes</span></button><button class="btn no"><span class="e">${typeof scIcon==='function' && scIcon('down') || '👎'}</span><span class="en">No</span></button>`;
  st.appendChild(yn);
  let wrong = 0, locked = false;
  const gloss = () => isYes ? [`Yes! ${w.en}`, 'כן! ' + (w.he ? heOf(w) : 'ככה כתוב בסיפור')]
    : shown.en ? [`No! ${shown.en}`, 'לא! ' + heOf(shown)] : ['No!', it.story ? 'לא! בסיפור כתוב משהו אחר' : 'לא! בתמונה יש משהו אחר'];
  const answer = async (saidYes, btn) => {
    if(locked || btn.classList.contains('dim')) return;
    if(saidYes===isYes){ locked = true; await success(btn, null, {gloss:gloss()}); done(wrong===0); }
    else { wrong++; btn.classList.add('dim'); tryAgain(); }
  };
  yn.querySelector('.yes').onclick = e=>answer(true, e.currentTarget);
  yn.querySelector('.no').onclick = e=>answer(false, e.currentTarget);
  cue(null);
}

/* =========================================================
   ROBI'S TOWER (plan section 8, as the owner decided it): a climbing game that finds where on the road a child in grade 3 and up starts.
   It is never called a test: a card ("המגדל של רובי! עונים ומטפסים למעלה"), a warm-up question (its usual feedback), then floors of three
   one-try questions (it.pl: the pick is final and nothing says right or wrong; 🤷 is "don't know", core.js nextItem; a double tap answers
   one screen only, core.js tapTooSoon and towerGo below). A floor's score picks the next floor or ends the climb (placeNext); the scores
   give the level and its start world (placeDecide), and for a child who already plays it only ever opens more (placeKeep). The result is
   silent: "You did it! טיפסת על המגדל!" and stars, then the map at the start world, with no level number. It writes only S.eng (by 'test',
   pl 1, at, f) and the stars: never S.done, S.words, S.rate, gold or the day's stats (no rewardLesson, no applyLessonResults). When it
   runs is decided elsewhere (runPlace is its door)
   ========================================================= */
/* total: the bar's length, the longest climb: the card, the warm-up, three floors of three and the two cards between them. A climb has its
   own copy (runPlace) with its grade's longest (placeTotal: grades 5-6 climb two floors at most), and once a floor ends the climb its length
   is the items so far (placeStep), so the rocket reaches the top as "You did it!" comes */
const PLACE_NODE = { id:'place', kind:'place', place:true, total:13 };
const placeTotal = g => g>=5 ? 9 : 13;
const PLACE_STARS = 10;
/* the floors, from the levels' own first worlds: 1 level 1's first three worlds, heard; 2 level 2's first worlds and its first sounds stage
   (a word read, a spelling heard, a weather word heard); 3 level 3's start (a missing word, a scene read, a question asked to Robi).
   Each has one right answer and no two pictures alike: the ball under the bed is offered with the ball on it and next to it (a ball "in" the
   bed is drawn on it: where-7's alt, for the same reason), and "How old are you?" with two answers of the questions world that do not answer it (Robi's answer is
   "I am ten.": EX.chat asks him) */
const PLACE = {
  warm: () => ({ t:'yesno', w:WORDMAP.get('horse'), shown:WORDMAP.get('cow'), yes:false, key:'p.warm', noStar:true }),      // "Is it a horse?" under 🐮: "No! It is a cow."
  1: () => [ { t:'listen4', w:WORDMAP.get('girl'), prefer:UNITS[0].words }, { t:'listen4', w:WORDMAP.get('yellow'), prefer:UNITS[1].words },
             { t:'listen4', w:WORDMAP.get('frog'), prefer:UNITS[2].words } ],
  2: () => [ { t:'read', w:WORDMAP.get('pencil'), opts:['pencil','ruler','bag','computer'].map(en=>WORDMAP.get(en)) }, { t:'sound', w:WORDMAP.get('bag') },
             { t:'listen4', w:WORDMAP.get('snowy'), opts:['snowy','sunny','rainy','foggy'].map(en=>WORDMAP.get(en)) } ],
  3: () => { const s = S3MAP.get('where-1'), [a, , b] = s.sc;
    return [ { t:'gap', w:S3MAP.get('iam-3'), key:'s.iam-3' },
             { t:'read', w:s, key:'s.where-1', opts:[s, ...['on','next'].map(r=>({ id:s.id + '~' + r, e:SC(a, r, b) }))] },
             { t:'chat', w:S3MAP.get('wh-1'), key:'s.wh-1', foils:['My name is Robi.','It is blue.'] } ]; } };
/* a floor's three questions in a new order: one try each, no star */
function placeFloor(k){ return shuffle(PLACE[k]()).map(it=>Object.assign(it, { fl:k, pl:1, noStar:true })); }
/* hooks.after: a floor's answers are kept (L.pf: floor -> [right?]); with its three, the next floor comes after a card (n: the floor Robi is
   on now, counted as climbed, whatever the questions' level) */
function placeStep(it, ok){ if(!it.fl || !L) return; const f = L.pf || (L.pf = {});
  (f[it.fl] = f[it.fl] || []).push(!!ok); if(f[it.fl].length < 3) return;
  const nx = placeNext(placeScores(), S.grade);
  if(nx) L.items.push({ t:'floor', n:Object.keys(f).length + 1, noStar:true }, ...placeFloor(nx)); else L.node.total = L.items.length; }
/* each floor's right answers, -1 for a floor not climbed */
const placeScores = () => [1,2,3].map(k=>L && L.pf && L.pf[k] ? L.pf[k].filter(Boolean).length : -1);
/* a floor is passed with 3 of 3, or with 2 of 3 when the level it opens is the grade's own or below it (gradeLevel: grade 3 → 1, 4 → 2, 5-6 → 3) */
const passes = (sc, unlock, g) => sc===3 || (sc===2 && unlock<=gradeLevel(g));
/* the next floor, or null: the climb is over. Grades 3-4 go 1 → 2 → 3 while they pass; grades 5-6 start on floor 2, then up to 3 or down to 1 */
function placeNext([a,b,c], g){
  if(g>=5){ if(b<0) return 2; if(passes(b,3,g)) return c<0 ? 3 : null; return a<0 ? 1 : null; }
  if(a<0) return 1; if(!passes(a,2,g)) return null; if(b<0) return 2; if(!passes(b,3,g)) return null; return c<0 ? 3 : null; }
/* the scores → a level and its start world (sk: the world's index on that level). What the child already knows is opened (plan section 8's table) */
function placeDecide([a,b,c], g){
  if(b>=0 && passes(b,3,g)){ if(c===3) return { lv:3, sk:1 }; if(c>=0 && passes(c,3,g)) return { lv:3, sk:0 }; return { lv:2, sk:3 }; }
  if(a<=1) return { lv:1, sk:0 };
  if(!passes(a,2,g)) return { lv:1, sk:1 };
  return g>=4 ? { lv:2, sk:0 } : { lv:1, sk:3 }; }
/* "it only ever opens more" (the owner): a child who already plays English (a stage done on any level, or a level that the grade alone did not
   give) never starts earlier than now. A lower level keeps the level played now (roadLv) and its start world; on the same level the later start
   world wins; a higher level is the tower's. A new child's level from the grade (by 'new', nothing done) is the tower's to change. Done stages
   stay done: S.done is never touched */
function placeKeep(r, P){ P = P||S;
  const e = isObj(P.eng) ? P.eng : null, plays = !!e && e.by!=='new' || enLevels().some(k=>levelPath(k).some(n=>P.done[n.id]));
  if(!plays) return r;
  const lv = roadLv(P), sk = e && e.lv===lv ? +e.sk||0 : 0;
  return r.lv > lv ? r : r.lv < lv ? { lv, sk } : { lv, sk:Math.max(r.sk, sk) }; }
/* when the tower runs (the owner's decisions): by itself, never offered, for a child of grade 3 and up. It is due for a child from before the
   tower (no level saved: once, then the climb saves pl 1), a new child (the form saves pl 0), a climb left midway (pl stays 0) and a parent's
   "tower again" (pl 0). Never for grades 1-2, nor once a level was chosen by a parent or opened at the end of the last one (setEnLevel: pl 1).
   Its doors: the next step (core.js nextStep, the home screen's card and the first tour's last step) and the English map (englishMap) */
function placeDue(P){ P = P||S; if(!P || !(+P.grade >= 3)) return false;
  const e = isObj(P.eng) ? P.eng : null; return e ? e.pl===0 : true; }
/* the tower's door. back: where leaving it midway goes (home by default: it stays waiting, pl 0) */
function runPlace(back){ S.lastSubj = 'en'; const out = typeof back==='function' ? back : hub;
  runLesson(Object.assign({}, PLACE_NODE, { total:placeTotal(S.grade) }), [{ t:'placeintro', noStar:true }, PLACE.warm(), ...placeFloor(S.grade>=5 ? 2 : 1)],
    { finish:placeFinish, back:out, restart:()=>runPlace(back), after:placeStep }); }
/* the top: the level and start world saved (setEnLevel: pl 1, the tower waits no more), the stars, and the climb celebrated with no level
   number and no first-lesson gift (it comes with the first lesson), then the map, which opens at the start stage (layoutWorlds) */
function placeFinish(L){
  const f = placeScores(), r = placeKeep(placeDecide(f, S.grade));
  setEnLevel(r.lv, 'test'); Object.assign(S.eng, { sk:r.sk, at:Date.now(), f });
  S.stars += PLACE_STARS; S.total += PLACE_STARS; save();
  celebrate({ stars:PLACE_STARS, title:'<span class="en">You did it!</span><br><span class="sub">טיפסת על המגדל!</span>', chips:towerHTML(4, false),
    effort:'עכשיו יוצאים למסע באנגלית!', noGift:true, back:()=>englishMap() });
  say('You did it!'); }
/* the tower drawn: a flag on the roof, three floors and the ground floor's door. Robi stands where he is (0 the door, 1-3 a floor, 4 the
   roof) and the floors under him are lit. robi false: the tower alone (the celebration, where Robi dances over it) */
function towerHTML(n, robi){
  const R = robi===false ? '' : `<span class="trobi">${robiSVG('bob', S.color, S.hat, S.face)}</span>`;
  const row = (k, cls, inner) => `<div class="${cls}${k<n ? ' lit' : ''}${k===n ? ' tat' : ''}">${inner}${k===n ? R : ''}</div>`;
  return `<div class="tower f${n}" aria-hidden="true">${row(4, 'ttop', '<span class="tflag">🚩</span>')}<div class="troof"></div>`
    + [3,2,1].map(k=>row(k, 'tfl', '<i></i><i></i><i></i>')).join('') + row(0, 'tfl tg', '<i></i><span class="tdoor"></span><i></i>') + '</div>'; }
/* a card's button (the first card, between floors): pressed, then the next screen a moment later. The pressed button stays where it is and
   takes a double tap's second half (tapTooSoon: and the first half, when it came from the screen before), so it never answers the next screen */
function towerGo(go, it, done){ go.type = 'button';
  go.onclick = ()=>{ if(go.disabled || tapTooSoon()) return; SFX.tap(); go.disabled = true; setTimeout(()=>{ if(L && L.items[L.i]===it) done(true); }, 350); }; }
/* the tower's first card: what the climb is (said when the Hebrew instructions are on), and the button that starts it */
EX.placeintro = (st, it, done) => {
  st.appendChild(prompt(`המגדל של רובי! עונים ומטפסים למעלה. ${G('לא יודע את התשובה? לוחצים על <b>לא יודע</b> וממשיכים לטפס.','לא יודעת את התשובה? לוחצים על <b>לא יודעת</b> וממשיכים לטפס.')}`, ''));
  st.appendChild(h('div', 'card towercard', `${towerHTML(0)}<h2 class="ttl">המגדל של רובי</h2><p class="tnote">בכל קומה שלוש שאלות</p>`));
  const go = h('button', 'btn btn-go btn-wide', G('בוא נטפס! ⬆️','בואי נטפס! ⬆️')); towerGo(go, it, done); st.appendChild(go);
  cue(null);
};
/* between two floors: Robi one floor higher, whatever the answers were (nothing tells how they went) */
EX.floor = (st, it, done) => {
  st.appendChild(prompt(`יופי! רובי עלה עוד קומה. ${G('מוכן לקומה הבאה?','מוכנה לקומה הבאה?')}`, ''));
  st.appendChild(h('div', 'card towercard', `${towerHTML(it.n)}<h2 class="ttl">${['', 'הקומה הראשונה', 'הקומה השנייה', 'הקומה השלישית'][it.n] || 'עוד קומה'}!</h2>`));
  const go = h('button', 'btn btn-go btn-wide', 'ממשיכים לטפס ⬆️'); towerGo(go, it, done); st.appendChild(go);
  cue(null);
};
