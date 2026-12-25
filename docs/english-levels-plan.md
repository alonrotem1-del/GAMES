# English levels: the owner's decisions (these OVERRIDE the plan below)

Decided by the owner on 2026-12-14, after the plan was written:

1. **The tower is automatic, never offered.** A new child in grade 3 or up goes straight into "Robi's tower" on the first visit to English. An existing child in grade 3 or up with no `eng` field gets it once, automatically, the next time they open English. A child who leaves midway gets it again next time. So there is no `.placecard`, no "לא עכשיו" button and no `pl:2`.
2. **The result is silent.** The child never sees a level number or a grade label:
   - no `.lvbadge`;
   - no level chips (`רמה 1 · א׳–ג׳`) on the child's map;
   - no "רמה N" in the hub door, the next-step card or celebrations.

   The tower ends with "You did it! טיפסת על המגדל!" and stars, then opens the map at the start world. A level-up says "עולמות חדשים נפתחו!".
3. **One continuous road on the child's map.** Level 1's worlds are followed by level 2's, then level 3's. Worlds before the child's start point are open; worlds after it unlock as usual. A level's worlds appear on the road only once the child has reached that level. A grade 1-2 child with no `eng` sees exactly today's map.
4. **The tower's intro does not say it is a test.** It is a climbing game: "המגדל של רובי! עונים ומטפסים למעלה". There is no "נבדוק מה אתה יודע".
5. **It only ever opens more.** For an existing child, done stages stay done. The start point is never earlier than where the child already is.
6. **Level 1 is unchanged.** It starts with hello / yes / no and emoji, and there is no ABC first.
7. **Parents' zone** shows the level with grade labels, lets the parent change it, and has "tower again" (grade 3 and up).
8. **Free part (store build).** It stays as the plan says: the first 3 worlds of level 1, plus the first 3 worlds of the child's own level.
9. **Build order.** The recorded Hebrew instructions come first, so the new exercise types' Hebrew lines get recorded too.

---

# English levels + "Robi's tower" placement: the implementation plan

Base: **D3** (the child's flow: the tower, neutral one-try answers, 🤷 button, level badge, skipping inside level 1, the spoken-lines audit).
Grafts: **D1** (separate per-level registries, level-1 globals frozen, skipped letter stages return one per finished challenge) and **D2** (few new mechanics, `it.say` sentence frames inside existing exercises).

---

## 0. The owner's two points

1. **Animals and creatures are different things, and the plan keeps them apart.**
   - *Animals* (חיות) are English vocabulary taught inside worlds: L1 `animals` and `wild`, and L2 `farm` (named "בחווה", not "חיות").
   - *Creatures* (יצורים) are the game's own collectible characters (creatures.js). They are never English content, and there is no creature world.
   - The only bridge stays as it is today: a creature can be "taught" English words the child already knows, such as *dog*.
2. **Level 1 starts exactly as now, with hello / yes / no and emoji.**
   - Level 1 is untouched: same data, same order, same node ids. The first letters stage (abc-0) still comes only after the colors world.
   - Level 2 opens with two picture worlds (school, clothes). Its first sounds stage comes after the second world.
   - The tower's first question is the emoji yes/no question *"Is it a horse?"* shown with 🐮.

## 1. Invariants (check after every step)

1. localStorage key `robi-app-v2`, `S.done` ids, `S.words` keys (English word), and stickers keyed by unit id do not change for existing data. All new ids are new strings.
2. L1 is frozen:
   - `UNITS`, `PATH` (47 nodes) and `ALLWORDS[0..103]` stay deep-equal to a snapshot taken before the work starts.
   - New words are pushed **after** index 103.
3. A profile with no `eng` field behaves exactly as today: level 1, map, hub, next step, free part.
4. `S.settings` is never written by any level code. `S.tips` gains only the standard first-time coach marks (`c.read`, `c.sound`, ...).
5. The placement never writes `S.done`, `S.words`, `S.rate`, gold or day stats, and never calls `rewardLesson`.
6. Every English string the game says is in `VOICE_INDEX.lines`, checked part by part through `voiceParts`.
7. Hebrew instructions use `G(m,f)`. Data that needs gender is stored as `[m,f]` and resolved at runtime by `heOf()`. Never call `G` at load time.

## 2. Files

| File | Change |
|---|---|
| `robi/english-levels.js` **(new)** | L2/L3 data, sounds, stories, LEVELS, helpers, tower, new exercises, lesson recipes |
| `robi/english.js` | `unitOf` at all lookups, `currentIndex(lv,P)`, LOOKALIKE in `distractors`, `applyLessonResults` filter, `qText`/`itText`/`itHe` new forms, `buildItems` dispatch, `runEnglish` place routing, `englishMap(v)`, `englishFinish`, `album`, `flyE`, `EX.intro`, `listenGame`, `EX.yesno` |
| `robi/core.js` | runner hooks (after, once, total, no gold or powers in the tower), `choices()` once mode, `freeStage`, `enLvOf`, `fixProfile`, loadProfile fallback, `PKEYS`, `profileForm`, `nextStep`, `hub`, `unlockHTML`, `parents()` |
| `robi/parents.js` | line 215: level-aware home activity |
| `robi/tour.js` | `COACH_AT` and `coachLines()` entries for the new types |
| `robi/app.css` | new classes (section 14) |
| `robi/index.html` | `<script src="english-levels.js"></script>` right after `english.js` |
| `robi/sw.js` | add `'english-levels.js',` after `'english.js',` in CORE. No cache-name bump: the cache is network-first, and tests/web.js:67,80 expect `robi-web-v8` |
| `tools/voice/phrases.js` | `unitOf`, frames, L2/L3 unit names, `levelLines()` |
| `tools/voice/synth.py` | only if names need phonemes (EXTRA) |
| tests | section 16 |

`android-app/scripts/build-www.mjs` copies every `robi/*.js` and checks every `src` in index.html, so the new file is picked up with no change. `build-web.mjs` is unaffected: `'core.js',` and the core.js script tag still appear exactly once.

---

## 3. Data: `robi/english-levels.js`

### 3.1 Helpers and registration

```js
/* Levels 2 and 3. Level 1 stays in english.js, unchanged. Loads after english.js. */
const heOf = x => Array.isArray(x.he) ? G(x.he[0], x.he[1]) : x.he;
const unitOf = x => x.u || UNITS[x.unit];          // L1 words/nodes have no .u
const gradeLevel = g => g>=5 ? 3 : g===4 ? 2 : 1;
const enLevel = () => enLvOf(S);                    // enLvOf lives in core.js (freeStage needs it)
const levelPath = lv => LEVELS[lv].path;
const SC  = (a, rel, b) => `<span class="scn ${rel}"><i class="a">${a}</i><i class="b">${b}</i></span>`;   // rel: on in under next
const CNT = (x, n) => `<span class="many n${n}">${x.repeat(n)}</span>`;
const S3  = (id, en, e, he, gap, no, o) => Object.assign({ id, en, e, he, gap, no, kind:'s', lvl:3 }, o||{});
const LOOKALIKE = [['⛵','🚢'],['☀️','🌞'],['📖','📓'],['🌧️','⛈️'],['☁️','🌫️'],['☁️','🌬️']];   // never on screen together
const lookalike = (a, list) => list.some(b => LOOKALIKE.some(([x,y]) => (x===a&&y===b)||(x===b&&y===a)));
```

`W(en,e,he,tr,o)` from english.js line 6 is reused. Every pair in LOOKALIKE has at least one L2 member, so option sets for L1 lessons can never change.

### 3.2 Level 2: eight worlds (62 words), grade 4

Frame tokens: `{w}` is the word; `{a}` is `a/an + word`, or the bare word when the word is plural or `a:0`. In `frHe`, `{h}` is `he`, `{ith}` is `ith`, and `{hm}`/`{hf}` are the job forms. A word-level `fr`/`frHe` overrides the unit's.

```js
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
     W('jeans','👖','ג׳ינס','ג׳ִינְז',{pl:1, frHe:'רובי לובש ג׳ינס.'}), W('scarf','🧣','צעיף','סְקַארְף',{frHe:'רובי עוטף צעיף.'}),
     W('boots','👢','מגפיים','בּוּטְס',{pl:1, frHe:'רובי נועל מגפיים.'}), W('glasses','👓','משקפיים','גְלַאסֶז',{pl:1, frHe:'רובי מרכיב משקפיים.'}) ] },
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
     W('Tuesday','ג׳','יום שלישי','טְיוּזְדֵיי',{day:1}), W('Wednesday','ד׳','יום רביעי','וֶנְזְדֵיי',{day:1}),
     W('Thursday','ה׳','יום חמישי','תֶ׳רְזְדֵיי',{day:1}), W('Friday','ו׳','יום שישי','פְרַיידֵיי',{day:1}),
     W('Saturday','ש׳','שבת','סֶטֶרְדֵיי',{day:1}) ] },
 { id:'house', name:'הבית שלי', en:'My Home', icon:'🏡', color:'#ffc93c', fly:'⭐', look:'hello', q:'a',
   home:'מחבואים: מחביאים מפתח ושואלים <b>Where is the key?</b> והוא מחפש ועונה.',
   fr:'Where is the {w}?', frHe:'איפה ה{h}?',
   words:[ W('bed','🛏️','מיטה','בֶּד'), W('door','🚪','דלת','דוֹר'), W('sofa','🛋️','ספה','סוֹפָה'), W('bath','🛁','אמבטיה','בָּאת׳'),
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
```

The `look` field names an existing `WORLD_LOOK` key; english.js reads `WORLD_LOOK[u.look||u.id]`. The unit id is `house`, not `home`, so it cannot be confused with the units' `home` co-play field.

Emoji rules for these lists:
- Every emoji is from Unicode 12 or older. Window 🪟 and toothbrush 🪥 are excluded.
- ZWJ profession emoji follow the precedent of 🧑‍🚀 in L1.
- The days use plain-text Hebrew day letters as their "picture". They are plain text, not HTML, so `toastLite` in creatures.js:320 and the drill in rewards.js:301 show them safely.

### 3.3 Sounds strand (level 2): 16 new words and 7 groups

```js
const SND_WORDS = [ W('map','🗺️','מפה','מֶפּ'), W('van','🚐','טנדר','וֶן'), W('bat','🦇','עטלף','בֶּט'), W('web','🕸️','קורי עכביש','וֶב'),
  W('box','📦','קופסה','בּוֹקְס'), W('fox','🦊','שועל','פוֹקְס'), W('bug','🐛','חרק','בַּאג'), W('ship','🚢','ספינה','שִׁפּ'),
  W('shell','🐚','צדף','שֶׁל'), W('chips','🍟','צ׳יפס','צ׳ִיפְּס',{pl:1}), W('teeth','🦷','שיניים','טִית׳',{pl:1}), W('kite','🪁','עפיפון','קַייט'),
  W('bone','🦴','עצם','בּוֹן'), W('rose','🌹','ורד','רוֹז'), W('tree','🌳','עץ','טְרִי'), W('pear','🍐','אגס','פֵּר') ];
const SND_UNIT = { id:'snd', name:'צלילים', en:'Sounds', icon:'🔤', fly:'🔤', q:null, words:SND_WORDS };
const SND = [   // snd-g sits after level-2 world g+1; words by English key (L1, L2 or SND_WORDS)
 { face:'a',   name:'הצליל a',              hi:/a/,             tip:['צליל חדש: a קצרה, כמו ב-cat. הקשב וחזור אחריי','צליל חדש: a קצרה, כמו ב-cat. הקשיבי וחזרי אחריי'],
   words:['cat','hat','bag','map','van','bat'] },
 { face:'e i', name:'הצלילים e ו-i',        hi:/[ei]/,          tip:['e כמו ב-bed, ו-i כמו ב-pig. הקשב וחזור אחריי','e כמו ב-bed, ו-i כמו ב-pig. הקשיבי וחזרי אחריי'],
   words:['bed','pen','hen','six','pig','web'] },
 { face:'o u', name:'הצלילים o ו-u',        hi:/[ou]/,          tip:['o כמו ב-dog, ו-u כמו ב-sun. הקשב וחזור אחריי','o כמו ב-dog, ו-u כמו ב-sun. הקשיבי וחזרי אחריי'],
   words:['dog','box','fox','sun','bus','bug'] },
 { face:'sh',  name:'sh · ch · th',         hi:/sh|ch|th/,      tip:['שתי אותיות, צליל אחד: sh כמו ב-ship, ch כמו ב-chips. הקשב טוב','שתי אותיות, צליל אחד: sh כמו ב-ship, ch כמו ב-chips. הקשיבי טוב'],
   words:['ship','shell','fish','sheep','chips','cheese','bath','teeth'] },
 { face:'a‿e', name:'ה-e השקטה',            hi:/[aeiou](?=[a-z]e$)|e$/, tip:['e בסוף המילה לא נשמעת, אבל היא משנה את התנועה. הקשב טוב','e בסוף המילה לא נשמעת, אבל היא משנה את התנועה. הקשיבי טוב'],
   words:['cake','bike','five','nose','kite','bone','rose','plane'] },
 { face:'ee',  name:'שתי תנועות, צליל אחד',  hi:/ee|oo|ai|oa/,  tip:['ee כמו ב-tree, oo כמו ב-moon, ai כמו ב-train, oa כמו ב-boat. הקשב וחזור אחריי','ee כמו ב-tree, oo כמו ב-moon, ai כמו ב-train, oa כמו ב-boat. הקשיבי וחזרי אחריי'],
   words:['tree','green','moon','book','train','boat','coat','goat'] },
 { face:'👂',  name:'אוזניים באנגלית',      tip:['מילים כמעט זהות! ship או sheep? הקשב טוב','מילים כמעט זהות! ship או sheep? הקשיבי טוב'],
   pairs:[['ship','sheep'],['bear','pear'],['hat','hot'],['bag','bug']], words:['ship','sheep','bear','pear','hat','hot','bag','bug'] } ];
const FOILS = {   // written-only wrong options for EX.sound: never spoken, never stored
  cat:['cut','cot'], hat:['hot','hit'], bag:['big','bug'], map:['mop','mud'], van:['fan','vet'], bat:['bit','but'],
  bed:['bad','bid'], pen:['pin','pan'], hen:['hit','hut'], six:['sax','sit'], pig:['peg','pug'], web:['wet','wig'],
  dog:['dig','dug'], box:['bag','buzz'], fox:['fix','fax'], sun:['sin','sat'], bus:['boss','bees'], bug:['big','bag'],
  ship:['chip','sip'], shell:['sell','bell'], fish:['fist','dish'], sheep:['cheap','seep'], chips:['ships','sips'], cheese:['chess','choose'], bath:['bat','path'], teeth:['tea','teach'],
  cake:['cap','coke'], bike:['bit','bake'], five:['fin','fire'], nose:['nod','noise'], kite:['kit','cat'], bone:['bun','bin'], rose:['rod','rise'], plane:['plan','plant'],
  tree:['three','try'], green:['grin','grain'], moon:['man','mean'], book:['back','bake'], train:['tray','tree'], boat:['bat','beat'], coat:['cat','cot'], goat:['get','gate'] };
```

This was verified against the current code:
- 182 words in all: 104 L1 + 62 L2 + 16 sounds.
- No duplicate English word (case-insensitive) and no duplicate emoji.
- Every English word matches `KEY_OK`, and none equals a letter speech name.
- Every group word exists, and the pictures inside each group are distinct.
- 'sun/son' is deliberately not a pair, because the two sound the same.

As built: the `ee` group has `boots` (a new sounds word, 👢, foils `boats` / `beets`) in place of `book`, because "book" has the short oo of "look", not the long oo of "moon".

### 3.4 Level 3: eight worlds (64 sentences), grades 5-6

Each sentence carries `gap` (the missing word, which appears exactly once as a whole word), `no` (two wrong words, each ungrammatical or contradicted by the picture), `he` (string, or `[m,f]`), and a picture `e`, or a scene `sc` / count `cnt`. Sentences are never in `ALLWORDS` or `S.words`.

```js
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
   home:'מחביאים צעצוע ושואלים <b>Where is the ball?</b> והוא עונה: <b>It is under the bed.</b> אחר כך מתחלפים.',
   words:[ S3('where-0','The cat is on the box.',null,'החתול על הקופסה.','on',['in','under'],{sc:['🐱','on','📦']}),
     S3('where-1','The ball is under the bed.',null,'הכדור מתחת למיטה.','under',['on','in'],{sc:['⚽','under','🛏️']}),
     S3('where-2','The duck is in the bath.',null,'הברווז באמבטיה.','in',['on','under'],{sc:['🦆','in','🛁']}),
     S3('where-3','The dog is next to the door.',null,'הכלב ליד הדלת.','next to',['under','in'],{sc:['🐶','next','🚪']}),
     S3('where-4','The bird is in the tree.',null,'הציפור על העץ.','in',['under','next to'],{sc:['🐦','in','🌳']}),
     S3('where-5','The mouse is under the sofa.',null,'העכבר מתחת לספה.','under',['on','in'],{sc:['🐭','under','🛋️']}),
     S3('where-6','The key is in the bag.',null,'המפתח בתיק.','in',['on','under'],{sc:['🔑','in','🎒']}),
     S3('where-7','The book is on the bed.',null,'הספר על המיטה.','on',['in','under'],{sc:['📖','on','🛏️']}) ] },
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
   home:'שחקו "ראיון": הוא שואל אתכם <b>What is your name?</b> <b>How old are you?</b> ואתם עונים, ואז מתחלפים.',
   words:[ S3('wh-0','What is your name?','🏷️','מה השם שלך?','What',['Where','Who'],{a:'My name is Robi.'}),
     S3('wh-1','How old are you?','🎂',['בן כמה אתה?','בת כמה את?'],'How',['What','Who'],{a:'I am ten.'}),
     S3('wh-2','Where is the cat?','🐱','איפה החתול?','Where',['Who','What'],{a:'It is under the bed.'}),
     S3('wh-3','Who is that?','👦','מי זה?','Who',['Where','How'],{a:'That is my brother.'}),
     S3('wh-4','What color is the sky?','🌤️','באיזה צבע השמיים?','What',['Who','Where'],{a:'It is blue.'}),
     S3('wh-5','How are you?','🙂','מה שלומך?','How',['Who','Where'],{a:'I am fine, thank you.'}),
     S3('wh-6','Where do you live?','🏡',['איפה אתה גר?','איפה את גרה?'],'Where',['What','Who'],{a:'I live in a small town.'}),
     S3('wh-7','What do you like?','🍕',['מה אתה אוהב?','מה את אוהבת?'],'What',['Where','How'],{a:'I like pizza.'}) ] },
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
```

Notes on the L3 data:
- In the `wh` world the gap exercise also shows the answer line (`— It is under the bed.`). That is what makes only one question word fit.
- Every past sentence starts with "Yesterday", so the present-tense foils are wrong.
- The `spell` lists hold existing recorded words, so spelling inside L3 needs no new audio.

As built, the level-3 data differs from the block above in these places (robi/english-levels.js is the source):
- `wh-0` is Hebrew 'מה שמך?'.
- The questions world is framed as someone asking Robi (EX.chat: "שואלים את רובי באנגלית. מה הוא עונה?"), so its "you" is Robi, a boy, in both genders of the child: `wh-1` 'בן כמה אתה?', `wh-6` 'איפה אתה גר?', `wh-7` 'מה אתה אוהב?' (strings, not `[m,f]`).
- `where-4` and `where-7` carry `alt:['under','next']`: their wrong pictures are fixed, because a bird "on" the tree and a book "in" the bed would be drawn the same as the right one.

### 3.5 Stories (strand of level 3; story-g after world g+1)

```js
const STORIES = [
 { title:"Maya's Cat", he:'החתול של מאיה', icon:'🐱',
   lines:[['This is Maya.','זאת מאיה.'],['She is ten.','היא בת עשר.'],['Maya has a cat.','למאיה יש חתול.'],
          ['The cat is small and orange.','החתול קטן וכתום.'],['Its name is Pepper.','קוראים לו פפר.'],['Pepper is on the bed.','פפר על המיטה.']],
   qs:[ {tf:'Maya is ten.', yes:true}, {q:"What is the cat's name?", a:'Pepper.', no:['Maya.','Robi.']},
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
 { title:'A Letter from Ben', he:'מכתב מבן', icon:'✉️', mail:1,
   lines:[['Hi Robi!','היי רובי!'],['My name is Ben.','קוראים לי בן.'],['I am eleven.','אני בן אחת עשרה.'],['I live in a small town.','אני גר בעיר קטנה.'],
          ['I like football and pizza.','אני אוהב כדורגל ופיצה.'],['What do you like?','מה אתה אוהב?'],['Bye, Ben.','ביי, בן.']],
   qs:[ {q:'How old is Ben?', a:'He is eleven.', no:['He is nine.','He is ten.']}, {tf:'Ben likes football.', yes:true},
        {pic:'What does Ben like to eat?', a:'🍕', no:['🥗','🍲']} ] },
 { title:'Yesterday at the Zoo', he:'אתמול בגן החיות', icon:'🦁',
   lines:[['Yesterday we went to the zoo.','אתמול הלכנו לגן החיות.'],['We saw a big lion.','ראינו אריה גדול.'],['The lion was sleeping.','האריה ישן.'],
          ['A monkey ate a banana.','קוף אכל בננה.'],['We were very happy.','היינו מאוד שמחים.']],
   qs:[ {tf:'The lion was sleeping.', yes:true}, {q:'Where did they go?', a:'To the zoo.', no:['To the beach.','To school.']},
        {pic:'What did the monkey eat?', a:'🍌', no:['🍎','🥕']} ] } ];
```

The story names (Maya, Noa, Dan, Ben, Tom, Lily, Pepper) are on neither list in android-app/scripts/store-names.mjs.

As built, the stories differ from the block above in these places:
- Story 0's true-or-false is `{tf:'The cat is big.', yes:false}` (the story says it is small), and story 6's is `{tf:'The lion was eating.', yes:false}` (it was sleeping): three of the seven true-or-false sentences are false, so answering Yes alone never passes.
- Story 5, the letter, ends 'Love, Ben.' / 'באהבה, בן.' ("Bye, Ben." reads as goodbye to Ben).

### 3.6 Registration, paths, LEVELS

```js
const lv2 = [];
UNITS2.forEach((u,ui)=>u.words.forEach(w=>{ w.lvl=2; w.u=u; w.ui=ui; lv2.push(w); }));     // no .unit on purpose: a missed UNITS[w.unit] throws in tests
SND_WORDS.forEach(w=>{ w.lvl=2; w.u=SND_UNIT; lv2.push(w); });
ALLWORDS.push(...lv2);                                                                    // after index 103: L1 order untouched
const WORDMAP = new Map(ALLWORDS.map(w=>[w.en, w]));
const S3MAP = new Map();
UNITS3.forEach((u,ui)=>u.words.forEach(s=>{ s.u=u; s.ui=ui; if(s.sc) s.e=SC(...s.sc); if(s.cnt) s.e=CNT(...s.cnt); S3MAP.set(s.id, s); }));
function mkPath(units, strand, n, lvl){ const p=[];
  units.forEach((u,ui)=>{
    splitChunks(u.words.length).forEach((c,ci)=>p.push({id:`${u.id}-${ci}`, kind:'learn', unit:ui, idx:c, lvl, u}));
    p.push({id:`${u.id}-x`, kind:'challenge', unit:ui, lvl, u});
    if(ui>=1 && ui-1<n) p.push({id:`${strand}-${ui-1}`, kind:strand, group:ui-1, unit:ui, lvl, u});
  }); return p; }
const PATH2 = mkPath(UNITS2, 'snd', SND.length, 2);       // 31 nodes, free part 11
const PATH3 = mkPath(UNITS3, 'story', STORIES.length, 3); // 31 nodes, free part 11
const LEVELS = { 1:{units:UNITS, path:PATH, grades:'א׳–ג׳'}, 2:{units:UNITS2, path:PATH2, grades:'ד׳'}, 3:{units:UNITS3, path:PATH3, grades:'ה׳–ו׳'} };
Object.assign(CMD_HE,   { book:'פתח את הספר!', pencil:'הרם את העיפרון!', pen:'הראה לי עט!', bag:'פתח את התיק!', ruler:'הראה לי סרגל!', scissors:'עשה כאילו אתה גוזר!', notebook:'סגור את המחברת!', computer:'עשה כאילו אתה מקליד!' });
Object.assign(CMD_HE_F, { book:'פתחי את הספר!', pencil:'הרימי את העיפרון!', pen:'הראי לי עט!', bag:'פתחי את התיק!', ruler:'הראי לי סרגל!', scissors:'עשי כאילו את גוזרת!', notebook:'סגרי את המחברת!', computer:'עשי כאילו את מקלידה!' });
```

These node ids are new and match KEY_OK: `school-0..x`, `clothes-*`, `weather-*`, `days-*`, `house-*`, `lunch-*`, `jobs-*`, `farm-*`, `snd-0..6`, `iam-*`, `where-*`, `ican-*`, `thereis-*`, `doing-*`, `myday-*`, `wh-*`, `past-*`, `story-0..6`.

### 3.7 Level helpers (english-levels.js)

```js
function startIdx(lv, P){ P = P||S; const e = P.eng; if(!e || e.lv!==lv || !e.sk) return 0;
  const sk = isFull() ? e.sk : Math.min(e.sk, FREE_EN_WORLDS-1);                         // read-time clamp in the free build
  const i = levelPath(lv).findIndex(n=>n.unit===sk && n.kind==='learn'); return i<0 ? 0 : i; }
function frameOf(w){ if(w.fr) return w.fr; const u = unitOf(w); if(!u.fr) return null;
  const a = (w.pl || w.a===0) ? w.en : (/^[aeiou]/.test(w.en)?'an ':'a ')+w.en;
  return u.fr.replace('{a}', a).replace('{w}', w.en); }
function frameHe(w){ const u = unitOf(w), t = w.frHe || u.frHe; if(!t) return heOf(w);
  const fill = s => s.replace('{h}', w.he).replace('{ith}', w.ith||'').replace('{hm}', w.hm||'').replace('{hf}', w.hf||'');
  return Array.isArray(t) ? fill(G(t[0], t[1])) : fill(t); }
const RELS = ['on','in','under','next'];
function picOpts(s){                                   // the right picture plus two others that differ only in the point being taught
  if(s.sc){ const [a,r,b]=s.sc; return [s, ...shuffle(RELS.filter(x=>x!==r)).slice(0,2).map(x=>({id:s.id+'~'+x, e:SC(a,x,b)}))]; }
  if(s.cnt){ const [x,n]=s.cnt; return [s, ...shuffle([1,2,3,4,5].filter(k=>k!==n)).slice(0,2).map(k=>({id:s.id+'~'+k, e:CNT(x,k)}))]; }
  return [s, ...shuffle(s.u.words.filter(o=>o!==s && o.e!==s.e)).slice(0,2)]; }
function setEnLevel(lv, by, P){ P = P||S; const e = P.eng || {};
  P.eng = Object.assign({}, e, { lv, sk:0, by, pl: e.pl===1 ? 1 : 2 }); save(); }
function placeDue(){ return !!S.eng && S.eng.pl===0 && S.grade>=3; }
function levelLines(){ /* section 15 */ }
```

`enLvOf(P)` goes in core.js next to `freeStage`:
`const enLvOf = P => P && isObj(P.eng) && [1,2,3].includes(P.eng.lv) ? P.eng.lv : 1;`

---

## 4. english.js changes (function by function)

1. **line 125 `currentIndex`**. With no `eng` it returns exactly what it returns today. The `lv===1 && s>0` branch is D1's rule that skipped letter stages come back.
```js
function currentIndex(lv, P){ P = P||S; lv = lv || enLvOf(P);
  const path = levelPath(lv), s = startIdx(lv, P);
  if(lv===1 && s>0){ const back = path.slice(s).filter(n=>n.kind==='challenge' && P.done[n.id]).length;
    const owed = path.slice(0,s).filter(n=>n.kind==='abc').slice(0, back).find(n=>!P.done[n.id]);
    if(owed) return path.indexOf(owed); }
  const i = path.findIndex((n,j)=>j>=s && !P.done[n.id]); return i<0 ? path.length : i; }
```
2. **lines 131-139 `distractors`**. Change line 135 to `const u = unitOf(w).words;`. Add the lookalike guard inside `add`:
   `if(c.en!==w.en && !seen.has(c.e) && !lookalike(c.e, [w.e, ...out.map(o=>o.e)])){ … }`.
3. **lines 94-100 `applyLessonResults`**. First line inside the loop: `if(!WORDMAP.has(en)) return;`. Sentence keys (`s.*`, `st.*`, `p.*`) and intro sentence texts are skipped. Every L1 key is in WORDMAP, so behaviour is unchanged.
4. **line 148 `buildItems`**. At the top add:
   `if(node.lvl===2) return buildItems2(node); if(node.lvl===3) return buildItems3(node);`
   Line 157: `const u = unitOf(node);`.
5. **lines 191-208 `qText`, `itText`, `itHe`**:
   - Replace `UNITS[w.unit]` with `unitOf(w)`.
   - Add the `art` variable (`a`/`an`).
   - `qText`:
     - `if(u.q==='this') return w.pl ? \`Are these ${w.en}?\` : \`Is this ${art} ${w.en}?\`;`
     - `if(u.q==='job') return \`Is ${w.who} ${art} ${w.en}?\`;`
   - `itText`:
     - `if(u.q==='this') return w.pl ? \`These are ${w.en}.\` : \`This is ${art} ${w.en}.\`;`
     - `if(u.q==='job') return \`${cap(w.who)} is ${art} ${w.en}.\`;`
   - `itHe`:
     `return FEEL_HE[w.en] || w.ith || (u.q==='job' ? (w.who==='she'?'היא ':'הוא ')+w.he : (u.q==='feel'?'הוא ':w.pl?'אלה ':'זה ')+w.he);`
6. **line 214 `runEnglish`**. First line: `if(node.kind==='place') return runPlace();`
7. **line 216 WORLD_LOOK use**: `WORLD_LOOK[u.look||u.id]`.
8. **lines 223-250 `englishMap(v)`**: section 11.
9. **lines 251-272 `englishFinish`**:
   - Lines 257, 260 and 261: `UNITS[n.unit]` becomes `unitOf(n)`.
   - Stickers: `snd` uses `S.stickers['snd-'+n.group]`, shown as `SND[g].face`. `story` uses `'story-'+n.group`, shown as `STORIES[g].icon`.
   - Chips: L3 learn chips are `${w.e} <span class="en">${esc(w.en)}</span>` with class `chip s`. Snd chips are the group words.
   - Auto level-up, after `S.done` is set:
     `const lv = n.lvl||1; if(n.kind!=='review' && lv<3 && lv===enLevel() && currentIndex(lv)>=levelPath(lv).length){ setEnLevel(lv+1,'up'); chips += \`<div class="lvup">🎉 פתחת את רמה ${lv+1}!</div>\`; }`
10. **lines 273-302 `album`**:
    - Stickers are grouped under the headers `רמה 1`, `רמה 2`, `רמה 3`. Level 2 = UNITS2 + 7 sounds; level 3 = UNITS3 + 7 stories.
    - Levels 2 and 3 are shown only when `S.eng` exists or they hold a sticker. Otherwise the album is today's.
    - Each level shows its own `X מתוך Y`.
    - The words tab groups `known()` by `unitOf(w)`, with a level header.
11. **line 308 `flyE`**: `(L && ['learn','challenge','snd','story'].includes(L.node.kind)) ? unitOf(L.node).fly : '⭐'`.
12. **`EX.intro`**:
    - Use `heOf(w)` for the Hebrew line.
    - Show the `tr` line only if `w.tr` exists.
    - Add class `sent` on `.word` when `w.kind==='s'`.
    - When `it.snd!=null`, the word is `hiHTML(w.en, SND[it.snd].hi)` and the first bubble is `G(...SND[it.snd].tip)`.
    - For sentences the bubbles are `G('משפטים חדשים! הקשב וחזור אחריי בקול רם 🗣️','משפטים חדשים! הקשיבי וחזרי אחריי בקול רם 🗣️')` and then `G('עוד משפט! אמור אותו בקול','עוד משפט! אמרי אותו בקול')`.
    - `hiHTML = (en, re) => en.replace(new RegExp(re.source,'g'), m=>\`<span class="first">${m}</span>\`)`.
13. **line 352 `listenGame`**:
    - `const opts = shuffle(it.opts ? it.opts.slice() : [w, ...distractors(w, n-1, it.prefer)]); const line = it.say || w.en;`
    - `sayButton(line)`, `tryAgain(line)`, `cue(line)`.
    - The grid class `'choices c'+opts.length` already gives `c2` for the sound pairs.
14. **line 409 `EX.yesno`** (tf extension):
```js
const w = it.w, tf = !!it.tf, isYes = 'yes' in it ? it.yes : Math.random()<0.5;
const shown = it.shown || (isYes ? w : tf ? picOpts(w)[1] : distractors(w,1,unitOf(w).words)[0]);
const q = tf ? w.en : qText(w);
// prompt: tf ? (it.story ? 'לפי הסיפור: זה נכון?' : G('קרא את המשפט. הוא מתאים לתמונה?','קראי את המשפט. הוא מתאים לתמונה?')) : today's text
// tf: add <div class="readme en sent">${esc(w.en)}</div> under the picture
// gloss: tf ? (isYes ? [`Yes! ${w.en}`, 'כן! '+(w.he?heOf(w):'')] : shown.en ? [`No! ${shown.en}`, 'לא! '+heOf(shown)] : ['No!', 'לא! זה לא מה שכתוב'])
//      : today's gloss
```
The rest of the function is unchanged.

Static guard: after the edits, the pattern `UNITS\[\s*[\w.]*\.unit\s*\]` must appear only inside `unitOf`. A test checks this.

## 5. core.js changes

1. **line 548 (`runLesson`)**: `gold: node.place ? false : GOLD_NEXT`.
2. **lines 560-561 `setProgress`**: `const tot = L.node.total || (L.items.length + L.missed.length); const p = Math.min(100, Math.round(100*L.i/tot));`
3. **`nextItem`**:
   - Before rendering: `L.once = !!it.pl;`
   - After `(EX[it.t]||EX.listen)(st,it,done)`:
     `if(it.pl){ const b=h('button','btn btn-ghost btn-wide idk', G('🤷 לא יודע','🤷 לא יודעת')); b.onclick=()=>{ SFX.tap(); done(false); }; st.appendChild(b); }`
     `if(it.ctx!=null) storyCtx(st, it.ctx);` (a 📜 button that opens the story again, read-only).
4. **`done()`**:
   - `if(!ok && !L.node.place && (key||it.requeue) && (it.retry||0)<2) L.missed.push(it);` — so the tower has no correction round.
   - Insert `if(L.hooks.after) L.hooks.after(it, ok);` just before `L.lastOk = ok; L.i++;`.
5. **line 601 `renderPowers`**: first line `if(L && L.node.place){ const b=document.getElementById('pwbar'); if(b) b.innerHTML=''; return; }`.
6. **`choices()`** (one-try neutral mode; the onPick speech is skipped so nothing reveals a wrong answer):
```js
b.onclick = async ()=>{ if(locked || b.disabled) return;
  if(L && L.once){ locked=true; b.classList.add('picked'); SFX.pop(); await wait(450); done(o===correct); return; }
  if(onPick) onPick(o); … unchanged … }
```
7. **lines 915-926 `freeStage`**, after the review line:
   `if(n.kind==='place') return true; if(n.lvl>1 && n.lvl!==enLvOf(P)) return false;`
   The existing `n.unit < FREE_EN_WORLDS` line then makes the first 3 worlds of the node's own level free, strand nodes included. Add `enLvOf` here.
8. **`fixProfile`**, after the `league` clause:
```js
if('eng' in p){ const e = isObj(p.eng) ? p.eng : {};
  const q = { lv:[1,2,3].includes(e.lv) ? e.lv : 1, sk:cleanNum(e.sk, 12), by:['new','test','parent','up','no'].includes(e.by) ? e.by : 'new' };
  if([0,1,2].includes(e.pl)) q.pl = e.pl;
  if(e.at) q.at = cleanNum(e.at, 9e15);
  if(Array.isArray(e.f) && e.f.length===3) q.f = e.f.map(x=>Math.max(-1, Math.min(3, Math.floor(+x)||0)));
  p.eng = q; }
```
9. **lines 181-187 loadProfile fallback**: `if(isObj(o.eng)) keep.eng = o.eng;`
10. **line 1060 `PKEYS`**: add `'eng'`.
11. **lines 1210-1238 `profileForm`**:
    - New child: when `grade>=3`, add `eng:{lv:gradeLevel(grade), sk:0, pl:0, by:'new'}` to the `newProfile({...})` object. Otherwise add nothing (no key at all).
    - Edit: `if(S.eng && S.eng.by==='new' && S.eng.pl===0 && !levelPath(S.eng.lv).some(n=>S.done[n.id])){ if(grade<3) delete S.eng; else S.eng.lv = gradeLevel(grade); }`
12. **`nextStep` (1249-1265)**: section 11.
13. **`hub` (1281-1303)**: section 11.
14. **line 1356 `unlockHTML`**:
    - `<li>📚 כל 29 העולמות באנגלית, בשלוש רמות</li>`, computed as `${UNITS.length+UNITS2.length+UNITS3.length}`.
    - The free line becomes `בחינם: שלושת העולמות הראשונים ברמה 1 וברמה של הילד/ה`.
15. **`parents()`** (1433-1501): section 12.

---

## 6. New exercise types (english-levels.js)

All are registered on `EX`. Choice-based types go through `choices()`, so powers, hints, once mode and the `_o` test hook work for free. Every item whose right option is not `it.w` sets `it.ans` before render, which the tests read.

| Type | Screen | Audio at start | Right answer says | Wrong |
|---|---|---|---|---|
| `read` | word or sentence in `.readme.en` (`.sent` for sentences, or `it.ask` question) → pictures | none (reading), or `it.ask` | word: `Cap! Great job!`; sentence: the sentence; ask: praise | `Try again!` |
| `sound` | 🔊 + 3 written options `[w, ...FOILS[w.en]]` (`.choices.words`) | the word | `Cap! Great job!` | `Try again! word` |
| `spell` | small picture + 🔊 + LTR slots + letter tiles (the word + 2 decoy letters) | the word | `Cap! Great job!` | wobble; after 2 misses the next tile glows `.hint`; once `Try again! word` |
| `order` | picture + Hebrew meaning (`frameHe`/`heOf`) + 🔊 + word tiles | the sentence/frame | the sentence | same as spell, `Try again! sentence` |
| `gap` | picture + sentence with `<span class="blank">___</span>` (+ `— answer` line for `wh`) → `[gap,...no]` words | none | the full sentence | `Try again!` |
| `chat` | 🔊 + question in `.readme` → 3 written answers (`it.foils` or other `wh` answers) | the question | the answer | `Try again! question` |
| `story` | card: icon, title, tappable lines (`.sl`, each says its line; Hebrew under it when `settings.he`), 🔊 all, `.btn-go` "קראתי! ⬅" | the title | none (`noStar`) | none |
| `placeintro`, `floor` | tower cards with `.btn-go` (section 8) | none | none | none |

Implementation notes:
- **`tileGame(st, it, done, parts, decoys, line)`**, shared by spell and order.
  - `.slots[dir=ltr]` holds `.slot`; `.tiles[dir=ltr]` holds `button.tile.en`. Answer tiles carry `data-k` = their position in the answer; decoys carry no `data-k`.
  - A tap is right when the tile's text equals `parts[pos]`, so either duplicate letter works.
  - A right tap adds `.used` and fills the slot. When the last slot fills: `success(slots, line, {fly:flyE()})`, then `done(wrong===0)`.
  - Decoy letters are 2 random letters not in the word.
  - Spell is only for `/^[a-z]{3,8}$/`, so days and firefighter are excluded. Order is only for sentences of 7 words or fewer; punctuation stays on the last tile.
- **`gap`**: split the raw sentence with `new RegExp('\\b'+escRe(gap)+'\\b')` and `esc()` each side (this handles `can't` and `next to`). Answer objects are `{en}`, so `it.ans = right`.
- **`chat`**: options are `{en}` objects and `it.ans = right`. Options are never spoken.
- **`storyCtx(st,g)`**: a 📜 `.ctxbtn` that opens an overlay with the story lines and a close button.
- **Coach lines** go into `coachLines()` in tour.js, using its existing `lis`/`tap` style. Each is 90 characters or fewer, with no digits and no emoji:
  - `read: \`${G('קרא','קראי')} את המילה, ואז ${tap} על התמונה שמתאימה לה.\``
  - `sound: \`${lis} למילה, ואז ${tap} על המילה הכתובה שמתאימה לצליל.\``
  - `spell: \`${lis} למילה, ואז ${tap} על האותיות לפי הסדר.\``
  - `order: \`${tap} על המילים לפי הסדר ${G('ובנה','ובני')} משפט.\``
  - `gap: \`${G('קרא','קראי')} את המשפט ${G('ובחר','ובחרי')} את המילה שחסרה.\``
  - `chat: \`רובי שואל שאלה. ${G('קרא','קראי')} ${G('ובחר','ובחרי')} את התשובה.\``
  - `story: \`${G('קרא','קראי')} את הסיפור. אפשר ללחוץ על כל משפט ולשמוע אותו.\``
- **`COACH_AT`** additions: `read:[,,'.choices'], sound:['.saybig','side','.choices'], spell:['.saybig','side','.tiles'], order:[,,'.tiles'], gap:[,,'.choices'], chat:[,,'.choices'], story:['.btn-go','in']`. `COACH_KEYS`/`coachMarks` pick these up automatically.
- **Exercise prompts (bubbles)**:
  - read: `G('קרא 👀 ובחר את התמונה הנכונה','קראי 👀 ובחרי את התמונה הנכונה')`; for sentences `G('קרא את המשפט ובחר את התמונה','קראי את המשפט ובחרי את התמונה')`
  - sound: `G('הקשב 👂 ובחר איך כותבים','הקשיבי 👂 ובחרי איך כותבים')`
  - spell: `G('הקשב ובנה את המילה מהאותיות 🔤','הקשיבי ובני את המילה מהאותיות 🔤')`
  - order: `G('בנה את המשפט 🧩','בני את המשפט 🧩')`
  - gap: `'איזו מילה חסרה? 🧩'`
  - chat: `'רובי שואל 💬 מה התשובה?'`
  - story: `G('קרא את הסיפור 📜 ולחץ על משפט כדי לשמוע','קראי את הסיפור 📜 ולחצי על משפט כדי לשמוע')`
  - sound pairs (listen with 2 options): `G('הקשב טוב! המילים דומות 👂','הקשיבי טוב! המילים דומות 👂')`

## 7. Lesson recipes (english-levels.js)

Item keys:
- L2 items use the word (`it.w.en`), so they feed `S.words`.
- L3 items use `key:'s.'+id`; story items use `key:\`st.${g}.${i}\``.
- None of these are in WORDMAP, so `S.words` never gets a sentence.

**L2 learn** (about 18 items):
```js
const W = node.idx.map(i=>u.words[i]), items=[{t:'intro', words:W, noStar:true}];
W.forEach(w=>items.push({t:'listen', w, n:3, prefer:W}));
shuffle(W).slice(0,3).forEach(w=>items.push({t:'read', w, prefer:W}));
const mem = W.filter(w=>w.en.length<=8); if(mem.length>=3) items.push({t:'memory', words:mem});
items.push(...shuffle(shuffle(W).map((w,i)=>({t: i===0?'kick':pick(['listen4','bubbles','yesno']), w, prefer:W}))));
const f = pick(W); items.push({t:'listen', w:f, n:3, prefer:W, say:frameOf(f)});          // D2: the frame inside listen
if(u.tpr) items.push({t:'robot', w:pick(W)});
shuffle(W.filter(w=>/^[a-z]{3,8}$/.test(w.en))).slice(0,2).forEach(w=>items.push({t:'spell', w}));
const o = pick(W); items.push({t:'order', w:o, text:frameOf(o)});
items.push(...reviewItems(1, W));
```

**L2 challenge**:
- Memory of 4 words, each 8 letters or fewer.
- Every word once, cycling through `['kick','listen4','read','picword','yesno','bubbles']`.
- 2 spell items, 1 frame listen, 1 frame order.
- Robot ×2 for school; speak ×2 if the mic is on.
- `reviewItems(2, W)`.

**snd node**:
- Intro: `{t:'intro', words:W.slice(0,4), snd:g, noStar:true}`.
- For groups with `pairs`: for each pair, one 2-option `listen` (`opts:[w, other]`) and one 2-option `read`, then memory, then `reviewItems(2)`.
- Otherwise: one `sound` item per word, 3 `read`, 2 `spell`, memory of 4, then `reviewItems(1)`.

**L3 learn** (about 13 items). `wh` = the `wh` world; `p` = picOpts.
- `intro` of the 4 sentences.
- Per sentence: `listen` with `opts:p(s)` (or `chat` in `wh`).
- 3 `read` with `opts:p(s)` (none in `wh`).
- 2 `gap`.
- 1 `yesno` with `tf:1` (none in `wh`).
- 1 `order` (sentences of 7 words or fewer).
- 1 `spell` from `u.spell`, with the word key.
- `reviewItems(1, [])`.

**L3 challenge**: all 8 sentences through listen/chat, 4 gap, 2 tf, 2 order, 2 spell, 4 chat for `wh`, `reviewItems(2, [])`.

**story node**:
- `{t:'story', story:g, noStar:true}`.
- Then the 3 questions, each with `ctx:g`:
  - `tf` → `{t:'yesno', tf:1, story:1, w:{en:q.tf}, shown:{e:S.icon}, yes:q.yes}`
  - `q` → `{t:'chat', w:{en:q.q, a:q.a}, foils:q.no}`
  - `pic` → `{t:'read', w:right={e:q.a}, ask:q.pic, opts:[right, ...q.no.map(e=>({e}))], ans:right}`
- Then `reviewItems(2, [])`.

## 8. Robi's tower (placement)

**Node and run**
```js
const PLACE_NODE = { id:'place', kind:'place', place:true, total:12 };
function runPlace(){ S.lastSubj='en';
  runLesson(PLACE_NODE, [{t:'placeintro', noStar:true}, PLACE.warm(), ...placeFloor(S.grade>=5 ? 2 : 1)],
    { finish:placeFinish, back:englishMap, restart:runPlace, after:placeStep }); }
```

**Items** (one warm-up plus three floors of three = 10 questions at most):
```js
const PLACE = {
  warm: () => ({t:'yesno', w:WORDMAP.get('horse'), shown:WORDMAP.get('cow'), yes:false, key:'p.warm', noStar:true}),   // normal feedback; "No! It is a cow."
  1: () => [ {t:'listen4', w:WORDMAP.get('girl'),   prefer:UNITS[0].words},
             {t:'listen4', w:WORDMAP.get('yellow'), prefer:UNITS[1].words},
             {t:'listen4', w:WORDMAP.get('frog'),   prefer:UNITS[2].words} ],                               // L1 worlds 0-2, listening
  2: () => [ {t:'read',    w:WORDMAP.get('pencil'), opts:['pencil','ruler','bag','computer'].map(x=>WORDMAP.get(x))},
             {t:'sound',   w:WORDMAP.get('bag')},
             {t:'listen4', w:WORDMAP.get('snowy'),  opts:['snowy','sunny','rainy','foggy'].map(x=>WORDMAP.get(x))} ], // L2 worlds 0-2 + snd-0
  3: () => [ {t:'gap',  w:S3MAP.get('iam-3')},
             {t:'read', w:S3MAP.get('where-1'), opts:picOpts(S3MAP.get('where-1'))},
             {t:'chat', w:S3MAP.get('wh-0'), foils:['I am ten.','It is blue.']} ] };                         // L3 start
function placeFloor(k){ return shuffle(PLACE[k]()).map(it=>Object.assign(it, {fl:k, pl:1, noStar:true})); }
```

**Flow** (`placeStep` is `hooks.after`; it records each answer and pushes the next floor when a floor has 3 answers)
```js
function placeStep(it, ok){ if(!it.fl) return; const f = L.pf || (L.pf = {});
  (f[it.fl] = f[it.fl] || []).push(!!ok); if(f[it.fl].length<3) return;
  const nx = placeNext(placeScores(), S.grade);
  if(nx) L.items.push({t:'floor', n:Object.keys(f).length+1, noStar:true}, ...placeFloor(nx)); }
const placeScores = () => [1,2,3].map(k=>L.pf && L.pf[k] ? L.pf[k].filter(Boolean).length : -1);
const passes = (sc, unlock, g) => sc===3 || (sc===2 && unlock<=gradeLevel(g));
function placeNext([a,b,c], g){
  if(g>=5){ if(b<0) return 2; if(passes(b,3,g)) return c<0 ? 3 : null; return a<0 ? 1 : null; }
  if(a<0) return 1; if(!passes(a,2,g)) return null; if(b<0) return 2; if(!passes(b,3,g)) return null; return c<0 ? 3 : null; }
function placeDecide([a,b,c], g){
  if(b>=0 && passes(b,3,g)){ if(c===3) return {lv:3, sk:1}; if(c>=0 && passes(c,3,g)) return {lv:3, sk:0}; return {lv:2, sk:3}; }
  if(a<=1) return {lv:1, sk:0};
  if(!passes(a,2,g)) return {lv:1, sk:1};
  return g>=4 ? {lv:2, sk:0} : {lv:1, sk:3}; }
```

**Rule table** (what the child already knows is opened):

| Grade | Floors | Result |
|---|---|---|
| 3-4 | F1 0-1 | L1 from hello |
| 3 | F1 2/3 | L1 from colors (sk1) |
| 3 | F1 3/3, F2 fail | L1 from football (sk3); abc-0 and abc-1 return one per finished challenge |
| 4 | F1 2-3, F2 fail | L2 from school |
| 3-4 | F2 3/3, F3 below the bar | L2 from days (sk3) |
| 3-6 | F3 3/3 | L3 from where (sk1) |
| 5-6 | F2 2-3, F3 2/3 | L3 from iam |
| 5-6 | F2 0-1 → F1 0-1 | L1 from hello |
| 5-6 | F2 0-1 → F1 2-3 | L2 from school |

The bar is 3/3, or 2/3 when the level that floor opens is at or below the grade's level (`gradeLevel`: grade 3 → 1, grade 4 → 2, grades 5-6 → 3).

**Child experience**
- **Floor questions are one-try and neutral** (`pl:1` → `L.once`): the tapped option gets `.picked`, a soft pop plays, and the game moves on after 450 ms. There is no red, no "Try again" and no correction round.
- The 🤷 button G('🤷 לא יודע','🤷 לא יודעת') answers "don't know". Powers and gold are hidden. The progress bar uses `total:12`.
- **`EX.placeintro`** card:
  - `.tower` with 🏢 and three floors, and the title "המגדל של רובי".
  - Bubble: `G('בוא נבדוק מה אתה כבר יודע באנגלית! זה לא מבחן. מה שלא יודעים, מדלגים 🤷','בואי נבדוק מה את כבר יודעת באנגלית! זה לא מבחן. מה שלא יודעים, מדלגים 🤷')`.
  - Text: "בכל קומה שלוש שאלות. עונים פעם אחת, בלי טעויות ובלי לחץ."
  - `.btn-go`: `G('בוא נטפס! ⬆️','בואי נטפס! ⬆️')`.
- **`EX.floor`**: the robot is drawn on floor `it.n`, with "עוד קומה! 🏢", the line `G('כל הכבוד שאתה מנסה!','כל הכבוד שאת מנסה!')` and a `.btn-go` "ממשיכים ⬆️". The robot always climbs, whatever the score.

**`placeFinish`**
```js
function placeFinish(L){ const f = placeScores(), r = placeDecide(f, S.grade);
  S.eng = { lv:r.lv, sk:r.sk, pl:1, by:'test', at:Date.now(), f }; S.stars += 10; S.total += 10; save();
  const u = LEVELS[r.lv].units[isFull() ? r.sk : Math.min(r.sk, FREE_EN_WORLDS-1)]; ENV[S.id] = r.lv;
  celebrate({ stars:10, title:'<span class="en">You did it!</span><br><span class="sub">טיפסת על המגדל!</span>',
    chips:`<div class="lvbadge"><b>רמה ${r.lv}</b><span>מתחילים בעולם: ${u.name} ${u.icon}</span></div>`, back:()=>englishMap(r.lv) });
  say('You did it!'); }
```

No `rewardLesson` and no `applyLessonResults`, so no `S.done`, rate, gold, day stats or `AFTER_LESSON`. `L.rating` is unset, so the first-time `cele` coach and the creature-teach button do not appear. The new-child gift (`tourGift`) is allowed and goes home to the shop tour as usual. Leaving the tower midway keeps `pl:0`, so it is offered again.

**When it is offered**
- `nextStep()` returns the tower when `placeDue()`, i.e. a new child in grade 3-6, so the first-run tour's "מתחילים!" opens it.
- The English map shows `.placecard` (never `.tour-tip`) when `placeDue()`, or when the child has no `S.eng` and is in grade 3 or up (children who already play). "לא עכשיו" sets `S.eng={lv:enLevel(), sk:0, pl:2, by:'no'}`.
- From the parents' zone, "tower again" sets `pl:0` (grade 3 and up only).

### As built (phase 4)

The owner's decisions (top of this file) replace the offer: there is no `.placecard`, no "לא עכשיו", no `pl:2` and no `by:'no'`. What was built differs from the plan above in these places:

**The climb (part 1)**
- `PLACE_NODE.total` is 13, not 12: the first card, the warm-up, three floors of three and the two cards between floors. Each climb runs on its own copy with its grade's longest climb (`placeTotal`: 13 for grades 3-4, 9 for grades 5-6, who climb two floors at most), and when a floor ends the climb the length becomes the screens so far, so the rocket is full when "You did it!" comes.
- A double tap answers one screen only (a one-try pick is final and silent, so a stray second tap would lower the start without the child knowing): a tower screen takes no tap for its first 400 ms (`tapTooSoon`, core.js), 🤷 is marked and moves on after the same 450 ms pause as a pick, and the cards' buttons (`towerGo`) move on 350 ms after the tap, the pressed button staying where it is. Every other lesson is unchanged.
- Floor 3's question to Robi is `wh-1` ("How old are you?", Robi answers "I am ten."), with the foils 'My name is Robi.' and 'It is blue.' (other answers of the questions world). `where-1`'s wrong pictures are fixed (the ball on the bed and next to it).
- The first card's bubble is "המגדל של רובי! עונים ומטפסים למעלה. לא יודע/ת את התשובה? לוחצים על **לא יודע/ת** וממשיכים לטפס." (owner's decision 4: no "נבדוק", no "מבחן", no emoji); its note "בכל קומה שלוש שאלות"; its button G('בוא נטפס! ⬆️','בואי נטפס! ⬆️').
- The card between floors draws Robi on the floor he climbed to (counted as climbed, whatever the questions' level), titled "הקומה השנייה!" / "הקומה השלישית!", with the bubble "יופי! רובי עלה עוד קומה. מוכן/מוכנה לקומה הבאה?" and the button "ממשיכים לטפס ⬆️".
- 🤷 is a pill in `#pwbar` (renderPowers), G('🤷 לא יודע','🤷 לא יודעת').
- The top: no `.lvbadge` and no level number (owner's decision 2); the effort line is "עכשיו יוצאים למסע באנגלית!", a small lit tower is drawn, and then `englishMap()` (one road, no `ENV` and no `englishMap(lv)`), which opens at the start stage. 10 stars, no double stars, no learning minutes.
- No gift at the tower (`celebrate` `noGift`): the new-child gift comes with the first real lesson.
- No first-time coach lines for `placeintro` and `floor`.
- `placeKeep` (owner's decision 5): for a child who already plays, a lower result keeps the level and start world played now, the same level keeps the later start world, a higher level is the tower's. A new child's level from the grade (`by:'new'`, nothing done) is the tower's to change.

**When it runs (part 2)**
- `placeDue(P)`: grade 3 and up, and either no `eng` (a child from before the tower) or `eng.pl===0` (a new child, a climb left midway, a parent's "tower again"). Never for grades 1-2, and never once a level was set by a parent or by finishing a level (`setEnLevel` writes `pl:1`). An `eng` without `pl` is not due. A child of grade 3 and up with no `eng` is due even if level 1 is finished (the tower only opens more).
- Its doors: `nextStep()` returns it first (the home screen's card is "המגדל של רובי" with 🏢, its small line "ממשיכים במסע · אנגלית", and the first tour's "מתחילים!" opens it), and `englishMap()` runs it while it is due. Leaving midway goes home (`runPlace(back)`, `back` defaults to `hub`), not to the map, so the English door does not loop; `pl` stays 0 and the next visit starts from the first card. The leave dialog says "לצאת מהמגדל?" / "אפשר לחזור ולטפס מההתחלה מתי שרוצים." (shown, not spoken).
- Robi's greeting on the home screen while it is due: "נטפס על המגדל של רובי?" (shown, not spoken).
- Profile form (section 9): a new child of grade 3 and up gets `eng:{lv:gradeLevel(grade), sk:0, pl:0, by:'new'}`; grades 1-2 get none (as before). Editing a child whose `eng` is still that untouched record (`by:'new'`, `pl:0`, no English stage done) follows the new grade: below grade 3 the record is removed, otherwise its level follows the grade. Any other record is kept as it is. `S.settings` is never written.
- Parents' zone (section 12): the level note adds, after a climb, the date and the start world ("נקבעה במגדל של רובי ב-<date> · מתחילים בעולם "<world>"", the world clamped into the free part in the store build), and while the tower is due ". המגדל של רובי יתחיל בכניסה הבאה לאנגלית.". From grade 3 a row "🏢 המגדל של רובי" with a button "להפעיל שוב ל<name>" (not "להציע שוב": it is never offered) sets `pl:0` and keeps everything else (`{lv, sk, by, at, f}` and every done stage). The parents' reset keeps `eng` as it is.
- Free part (section 10): the tower is free (`freeStage(PLACE_NODE)`, and `nextStep` returns it before the free part's end), and the start world is clamped into the free part at read time; the stored `sk` is kept.
- No new spoken line in part 2. The tower's Hebrew lines from part 1 (the first card and the card between floors, boy and girl) are listed by collect-he.js and are not recorded yet; its English lines ("Is it a horse?", the floors' words and sentences, "You did it!") are all recorded.
- Tests: `tests/english-levels.js` parts E (the rule, against a table written apart from the game), T (the tower played; T, not F, which is taken), U (double taps by real touch at 320x568 and 393x851) and G (a start world on level 1); C, I, I3, K and F1 adapted (their test children of grade 3 with no level are now due for the tower, so K and F1(b) use grade 2). `tests/full-flow.js` takes a girl of grade 5 through the tower into level 3, `tests/tour.js` (c), (d), (i), (u) and (w) cover it with the tours, `tests/devices.js` has its screens at 320x568 and 393x851, and `tests/shop-hub.js` (i) checks its home card.

## 9. Profile, save, migration

- New optional top-level field: `S.eng = { lv:1|2|3, sk:0..12, pl?:0 waiting|1 done|2 declined, by:'new'|'test'|'parent'|'up'|'no', at?:ms, f?:[F1,F2,F3] (-1..3) }`.
- **Missing means level 1, exactly today's behaviour. There is no migration step** and nothing is written on load. `robi-app-v2` and the v1 migration (grade 2) are untouched. `newProfile()` gets **no** default `eng`.
- `eng` appears only when:
  - a new child is created in grade 3 or up;
  - the tower finishes;
  - a parent picks a level;
  - the child taps "לא עכשיו" on the map card;
  - a level is finished (`by:'up'`).
- The sanitizer clause is in section 5.8. `PKEYS` gets `'eng'`, and the loadProfile fallback keeps it.
- On the parents' reset (`np = newProfile({...})`), add `...(P.eng ? {eng:{...P.eng}} : {})`. **Never pass `eng:undefined`**: `'eng' in p` would then create a level-1 record on a profile that never had one.
- An old app version importing a transfer code drops `eng`, because its PKEYS lacks it. The child falls back to level 1 and no progress is lost.
- `S.settings` and the tips (beyond the standard `c.<type>` coach marks) are never touched.

## 10. Free part (store build, `!isFull()`)

- Level 1: its first 3 worlds (11 nodes) are free for every child, as today.
- Levels 2 and 3: the first 3 worlds plus 2 strand stages (11 nodes) are free, **only when that level is the child's own level**.
- The tower is always free.
- `sk` is clamped to 2 or less at read time, so a placed free child always starts inside the free part. The stored value is kept for after purchase.
- `goldMarks`, `paidSheet`, `#h-free` and the crowns work unchanged on `levelPath(v)`.

## 11. Map, hub and celebration texts

**`englishMap(v)`**
- The view level is `v || ENV[S.id] || enLevel()`. `const ENV = {}` is an in-memory map per profile, like MTAB in math.
- Level chips `.lvchips` (`רמה 1 · א׳–ג׳`, `רמה 2 · ד׳`, `רמה 3 · ה׳–ו׳`, with ⭐ on the child's own level) are shown only when `S.eng` exists or `S.grade>=3`. Otherwise `v=1` and **the map is byte-for-byte today's map**.
- The `.placecard` (section 8) sits above the practice button:
  - title "🏢 המגדל של רובי";
  - text "כמה שאלות קצרות, ונדע מאיפה להתחיל באנגלית.";
  - buttons `G('בוא נטפס!','בואי נטפס!')` (`#pc-go`) and "לא עכשיו" (`#pc-no`).
- Worlds come from `LEVELS[v].units` and `levelPath(v)`. Node faces:
  - learn: `u.words[idx[0]].e`
  - challenge: 🏆
  - abc: as today
  - snd: `<span class="en">${SND[g].face}</span>`
  - story: 📜
- Node aria labels: `צלילים` / `סיפור`.
- **Lock rules**, with `cur=currentIndex(v)`, `s=startIdx(v)`, and `nxt` = the first not-done index at or after `s`:
  - `v===lv && s===0`: today's exact expressions.
  - `v===lv && s>0`: `lock = !done && i>=s && i>nxt || !freeStage(n) && !done`. Nodes before `s` stay open. `cur` glows, including a returned abc stage. If the start world has nothing done, its world `prog` reads "מתחילים כאן ⬇️".
  - `v<lv`: only paid locks; no glow.
  - `v>lv`: every node is locked. World prog is "🔒 אחרי רמה "+lv, and lockMsg is "הרמה הזאת נפתחת אחרי שמסיימים את רמה "+lv.
- **Mapend**:
  - Own level finished, below level 3: "סיימת את רמה N! 🎉" plus a button "לרמה N+1 ⬅" (calls `englishMap(N+1)`).
  - Viewing a lower level: "אפשר לחזור לכל שלב ולשחק שוב."
  - Otherwise today's two texts.

**`nextStep()`** uses `lv=enLevel()`, `P=levelPath(lv)` and `ci=currentIndex(lv)`:
- `placeDue()` → `{subj:'en', node:PLACE_NODE, sub:'אנגלית · המגדל של רובי', title:'מאיפה מתחילים?', chips:['🏢','⬆️']}`.
- learn: `nth` is counted inside `P`. L3 chips are `[u.icon,'💬']`.
- snd: `{sub:'אנגלית · צלילים', title:SND[g].name, chips: the first 3 pictures}`.
- story: `{sub:'אנגלית · סיפור', title:STORIES[g].he, chips:[icon,'📜']}`.
- challenge and abc: as today, with `unitOf`.

**`hub()`**
- `enDone` = done nodes of `levelPath(enLevel())`.
- `nextTalk`: for the place node `'נטפס על המגדל של רובי?'`; for learn `` `נמשיך עם ${unitOf(nx.node).name}?` ``.
- Door, with no `eng`: unchanged (`${UNITS.length} עולמות`, ring over PATH). With `eng`: `<small>רמה ${lv} · ${units.length} עולמות</small>` and the ring `${done} מתוך ${P.length}`.

**Celebration**
- Tower: section 8.
- Level-up: `🎉 פתחת את רמה N!`.
- The co-play card uses `unitOf(n).home`.

## 12. Parents' zone (core.js `parents()`)

Insert after the `#edit`/`#addp` row (line 1433) and **outside** `#sf`, so `upd()` (line 1488) and the settings stay untouched:
```html
<div class="setrow lv-row"><label>🔤 רמת האנגלית<small id="lv-note">${lvNote(P)}</small></label>
  <div class="seg" id="s-lv"><button type="button" data-v="1">רמה 1 · א׳–ג׳</button><button type="button" data-v="2">רמה 2 · ד׳</button><button type="button" data-v="3">רמה 3 · ה׳–ו׳</button></div></div>
${P.grade>=3 ? `<div class="setrow"><label for="tower-again">🏢 המגדל של רובי<small>כמה שאלות קצרות שבודקות מאיפה להתחיל. ההתקדמות לא נמחקת.</small></label><button class="btn btn-ghost" type="button" id="tower-again">להציע שוב ל${PN}</button></div>` : ''}
```

- **`lvNote(P)`**:
  - no eng: "רמה 1, כמו עד היום. ההתקדמות נשמרת בכל רמה."
  - test: "נקבעה במגדל של רובי ב-{date}" plus " · מתחילים בעולם: {name}"
  - parent: "נבחרה בידי ההורים"
  - up: "נפתחה אחרי סיום הרמה הקודמת"
  - new: "לפי הכיתה. המגדל של רובי יכול לדייק."
  - no: "המגדל נדחה. אפשר להציע אותו שוב."
- **Seg click**: `setEnLevel(+v,'parent',P)`, then `toastLite('הרמה עודכנה. ההתקדמות בכל הרמות נשמרת.')` and refresh the note. The `.on` class marks `enLvOf(P)`.
- **Tower again**: `P.eng = Object.assign({lv:enLvOf(P), sk:0, by:'new'}, P.eng, {pl:0}); save(); toastLite('בכניסה הבאה לאנגלית, רובי יציע את המגדל.')`.
- **Reset** keeps `eng` (section 9).
- **parents.js:215**: `const lv = enLvOf(P), path = levelPath(lv), ui = Math.min(currentIndex(lv, P), path.length-1), u = unitOf(path[ui]);`. When `P.eng` exists, the title gets ` · רמה ${lv}`.

## 13. Other code

- `rewards.js:301` and `creatures.js:320/346-354` need no change. Days use plain-text pictures, and `s.*`/`st.*` keys find no word in `ALLWORDS.find`.
- `index.html`: the script tag after english.js.
- `sw.js` CORE: `'english.js','english-levels.js',`.

## 14. CSS (app.css)

| Class | What it does |
|---|---|
| `.lvchips` | 3 pills; `.on`; `.mine::after{content:'⭐'}` |
| `.placecard` | card with the 🏢 pic and two buttons |
| `.readme.en` | big LTR text; `.sent` uses a smaller font for sentences |
| `.blank` | underlined gap |
| `.reply` | the answer line under a `wh` gap |
| `.slots`, `.slot`, `.tiles`, `.tile` | big LTR tiles; `.used` dims, `.no` shakes, `.hint` glows |
| `.scn` | `position:relative`; `.scn i` absolute; on / in / under / next layouts. Check at 320px in the devices screenshots |
| `.many` | multi-emoji counts; `.n4` and `.n5` shrink |
| `.choices.c2` | two big options |
| `.choice.picked` | neutral blue outline, no green or red |
| `.idk` | ghost button under the choices |
| `.story .stitle`, `.story .sl`, `.ctxbtn` | story card, tappable lines, 📜 button |
| `.tower` | 3 floors and the robot's floor |
| `.lvbadge`, `.lvup` | level badge and level-up chip |
| `.word.en.sent` | smaller sentence in the intro card |
| `.chip.s` | wrapping sentence chips |

## 15. Voice lines to record

**`phrases.js` changes**
- Line 31: `const u = unitOf(w);`.
- In the `ALLWORDS.forEach`, add: `const f = frameOf(w); if(f){ add(f,'frame'); add('Try again! '+f,'try'); }`.
- Line 37: `[...UNITS, ...UNITS2, ...UNITS3].forEach(u => add(u.en + '!', 'unit'));`.
- Add `levelLines().forEach(([t,tag]) => add(t, tag));`.
- `literals()` already scans `robi/*.js`, so the new file's `say('…')` literals are included.

**`levelLines()` returns**
- Every L3 sentence, plus `'Try again! '+` it.
- Every `wh` answer, and `'Try again! '+` every question.
- Story titles and story lines.
- Each story's tf statement, chat question and pic question, plus `'Try again! '+` the chat question.
- Each story chat answer.

**New recorded parts** (about 510; `phrases.js --check` is the source of truth):

| Group | Count | Lines |
|---|---|---|
| L2 + sound words | 78 | each word, and `Cap!` (from `Cap! Great job!`). `Try again! w` needs no new parts |
| Yes/no forms | 124 | `qText` + `itText` for the 62 world words, e.g. `Is this a book?`, `This is a book.`, `Are these scissors?`, `These are scissors.`, `Is she a doctor?`, `She is a doctor.`, `Is he an artist?`, `Is it sunny?`, `It is sunny.`, `Is it Sunday?`, `Is it a pig?` |
| Frames | 62 | e.g. `This is my pencil.`, `These are my scissors.`, `Robi is wearing glasses.`, `It is foggy today.`, `Today is Wednesday.`, `Where is the key?`, `I like carrots.`, `I don't like soup.`, `I want to be an artist.`, `I have a turkey.` |
| School commands | 8 | `Open your book!`, `Pick up your pencil!`, `Show me your pen!`, `Open your bag!`, `Show me a ruler!`, `Pretend to cut!`, `Close your notebook!`, `Pretend to type!` |
| Unit names | 16 | `School!`, `Clothes!`, `Weather!`, `Days of the Week!`, `My Home!`, `Lunch Time!`, `Jobs!`, `On the Farm!`, `All about me!`, `In, on, under!`, `I can!`, `There is, there are!`, `Right now!`, `My day!`, `Questions!`, `Yesterday!` |
| L3 | 70 | the 64 sentences in 3.4; `wh` answers `My name is Robi.`, `That is my brother.`, `I am fine, thank you.`, `I live in a small town.`, `I like pizza.` (`I am ten.`, `It is under the bed.` and `It is blue.` are shared) |
| Stories | about 70 | 7 titles; all lines in 3.5; `Maya is ten.`, `What is the cat's name?`, `Where is Pepper?`, `Pepper.`, `Where is Robi?`, `At the beach.`, `Where is the crab?`, `Dan is ten.`, `Who can dance?`, `Lily.`, `How many friends are there?`, `Dad is reading a book.`, `What is Ben doing?`, `He is riding his bike.`, `How many birds are there?`, `How does Noa go to school?`, `By bus.`, `Noa goes to bed at nine.`, `What does Noa play with?`, `How old is Ben?`, `He is eleven.`, `Ben likes football.`, `What does Ben like to eat?`, `Where did they go?`, `To the zoo.`, `What did the monkey eat?` |
| Tower | 0 | `Is it a horse?`, `No!` and `It is a cow.` already exist; floor questions say nothing on answer |

Never spoken, so not recorded: sound foils, chat wrong answers, alternative scenes and counts.

**Process**
1. `node tools/voice/phrases.js`, then synth (Kokoro), then `pack.py`.
2. Listen to the names Maya, Noa, Dan, Ben, Tom, Lily and Pepper, and to `can't` and `don't`. Add EXTRA phonemes in synth.py only where they sound wrong, and redo those clips with `retake.py --only 'A|B'`.
3. `phrases.js --check` must pass.
4. Expect both sprite files together to grow by about 4-5 MB.

---

## 16. Tests

### Existing tests that change

| File:line | Change |
|---|---|
| tests/tour.js:111-114 | Add to `AT`: `read:[null,null,'.choices'], sound:['.saybig','side','.choices'], spell:['.saybig','side','.tiles'], order:[null,null,'.tiles'], gap:[null,null,'.choices'], chat:[null,null,'.choices'], story:['.btn-go','in']` |
| tests/tour.js:118 | Add `קרא\|בחר\|בנה` to BOYW and `קראי\|בחרי\|בני` to GIRLW (no clash: tour.js only has `ההקראה`) |
| tests/tour.js:768 | `UNITS[nx.node.unit].name` → `unitOf(nx.node).name`. It is the same for L1; all profiles in (p) are grade 1-2 |
| tests/full-flow.js:171 | Add `'story','placeintro','floor'` to the `.stage .btn-go` branch |
| tests/full-flow.js:178 | `const target = it.ans \|\| it.w \|\| it.L;`. Add a new branch before it: `if(t==='spell'\|\|t==='order'){ await page.evaluate(()=>{ const n=document.querySelectorAll('.tiles .tile[data-k]').length; for(let k=0;k<n;k++) document.querySelector(\`.tiles .tile[data-k="${k}"]\`).click(); }); await page.waitForTimeout(1500); continue; }` |
| tests/full-flow.js:24-32, 164 | No code change, but re-baseline the screenshots. The grade-5 form now creates `eng:{lv:3,pl:0}`; the tour's last step opens the tower (`!!L` still holds); `#x`/`#leave` → map → hub. `#go-en → .wnode.cur` is now `iam-0`, so the 60-step loop plays L3 (intro, listen, read, gap, yesno-tf, order, spell) |
| tests/transfer.js:32-42 | Add `eng:{lv:9, sk:-4, pl:7, by:'<img src=x>', at:'x', f:[1,2], zz:1}` to the evil profile; expect `{lv:1, sk:0, by:'new'}` |
| tests/transfer.js:54 | Add `JSON.stringify(b.eng)` to `kept`. Give one good profile `eng:{lv:2,sk:3,pl:1,by:'test',at:1700000000000,f:[3,3,1]}` and expect it unchanged. Check that profiles made at line 11 still have no `eng` key |
| tests/voice.js:28 | Add `['This is my book.', .8]`, `['Is she a doctor?', .8]`, `['Yes! There are three apples.', .65]`, `["Try again! I don't like soup.", .95]` |
| tests/devices.js (after :29) | New shots: `22-en-map-l2` (`S.eng={lv:2,sk:0,pl:1,by:'test'}; englishMap(2)`), `23-read`, `24-spell`, `25-order`, `26-scenes` (where-0 listen), `27-story`, `28-tower` (`runPlace()`), `29-parents-level` |
| tests/run-all.js:11 | Add after english-review: `['english-levels.js', /english levels ok/, 'English levels 2-3, the tower, the parents\' level control']` |
| tests/README.md | Describe english-levels.js |

No change, but re-run:
- tests/web.js: grade 2 and L1; its CORE check now also covers english-levels.js.
- tests/english-review.js: `ALLWORDS[0..9]` are still L1.
- tests/math-map.js: saved profiles with no eng.
- The tips-JSON checks in tests/tour.js (406, 665, 679, 685, 690, 916, (i) 556-581): a grade-3 saved profile sees `.placecard`, not `.tour-tip`.

### New `tests/english-levels.js` (Playwright; prints `english levels ok`)

- **A. L1 frozen.** Phase 0 writes `tests/english-l1.snapshot.json` from the current english.js (UNITS, PATH, and `en/e/he/unit` of ALLWORDS). After the work it must be deep-equal, and `ALLWORDS.length===182` with `ALLWORDS[104..]` all `lvl:2` and without `unit`.
- **B. Registries.**
  - Unique `en` (case-insensitive) and unique `e` over ALLWORDS; every `en` matches KEY_OK; no letter speech names.
  - Every SND word in WORDMAP; distinct pictures within each group; FOILS never equal to an option.
  - All node ids across the 3 paths unique and KEY_OK; L2 and L3 each have 31 nodes.
  - Each `gap` occurs exactly once as a whole word; each order sentence has 7 words or fewer.
  - S3 ids unique; every unit has `home`, `look` and `en`; jobs words have `who/hm/hf`.
  - 2000 random `distractors()` calls never show a LOOKALIKE pair.
  - Static scan of robi/*.js and tools/voice/phrases.js: `UNITS\[\s*[\w.]*\.unit\s*\]` appears only in `unitOf`.
- **C. Old profiles.** For grades 1-6, a saved `newProfile({...})` with no eng must, after `loadProfile`:
  - have no `eng` key;
  - have `JSON.stringify(S.settings)` identical to before;
  - give `currentIndex()` equal to `PATH.findIndex(n=>!S.done[n.id])` (with some done nodes);
  - give the same `nextStep().node.id`;
  - show hub door text `13 עולמות`;
  - show no `.lvchips`/`.placecard` for grades 1-2, and a `.placecard` for grade 3 and up.
  The parents' reset of such a profile leaves no `eng` key.
- **D. Sanitizer.** A table of bad `eng` values through `fixProfile` and through a transfer code.
- **E. Placement rule.**
  - Every `[a,b,c]` reachable through `placeNext` for grades 3-6 gives the table in section 8.
  - At most 10 question items (warm-up + 9).
  - Grade 5 order is 2 → 3, or 2 → 1.
- **F. Tower UI** (new grade-4 child via the form):
  - The hub `#h-go` title is `מאיפה מתחילים?`.
  - Play: warm-up "No"; F1 3 right; floor card; F2 two right + 🤷.
  - Expect `.celebrate .lvbadge` with `רמה 2` and `S.eng` = `{lv:2, sk:0, pl:1, by:'test', f:[3,2,-1]}`.
  - No `.wrong` element ever appeared on floor items.
  - Side effects: `S.done`, `S.words`, `S.rate`, `S.days`, `S.gold` unchanged; stars +10 (plus any first-lesson gift top-up, measured with `tips.gift=true` beforehand).
  - Leaving midway keeps `pl:0`.
- **G. Letters return.** With `eng={lv:1,sk:3,pl:1,by:'test'}`:
  - `currentIndex()` is `football-0`;
  - after marking `football-x` done it is `abc-0`; after `abc-0` it is the next node at or after the start;
  - on the map, hello, colors and animals nodes are not `.lock`;
  - the free build clamps `sk:5` to the start of world 2.
- **H. Exercise smoke.** Each new type, plus `listen` with `opts`/`say` and `yesno` with `tf`, runs via `runLesson` with stub hooks:
  - a right answer gives `done(true)`;
  - one wrong then right gives `done(false)` and the said lines include `Try again!`;
  - in once mode, `.picked` appears and nothing is said;
  - after `englishFinish`, `S.words` has no `s.`/`st.` keys.
- **I. Parents.**
  - `#s-lv` set to 3: `S.eng.lv===3`, `by:'parent'`, settings JSON unchanged, the map opens at level 3.
  - `#tower-again`: `pl:0` and the hub's next step is the tower.
  - The edit-grade rule (grade 5 → 2 right after creation deletes eng).
- **J. Free build** (`ROBI_STORE=1`, no ENT):
  - free node counts 11/47 (L1), 11/31 (L2 at lv2), 0/31 (L2 at lv1), 11/31 (L3 at lv3);
  - `paidSheet` on node 12 of L2;
  - the tower is free.
- **K. Level-up.** Mark all of L2 done except `farm-x`; finishing it gives `S.eng.lv===3`, `by:'up'`, `.lvup` in the celebration, and the mapend button on the L2 map.
- **L. Spoken-lines audit** (`page.clock.install()` + `runFor`):
  - Override `speak` (a function declaration) to record English lines.
  - Auto-play every node of `levelPath(2)` and `levelPath(3)`, the tower, and one review lesson, answering each new type once wrong first.
  - Assert `voiceParts(t).every(p => p in VOICE_INDEX.lines)` for every recorded line.

## 17. Step order and checkpoints

**Phase 0 (about 30 min).** Run `tests/run-all.js` to get a green baseline. Write `tests/english-l1.snapshot.json` with a node one-off that evaluates english.js lines 1-126, as the scratch check did.

**Phase 1: scaffolding, no visible change (about half a session).**
1. Create `english-levels.js` with helpers, `LEVELS={1:{units:UNITS,path:PATH}}` and empty L2/L3 arrays. Add the index.html tag and the sw.js CORE entry.
2. english.js: `unitOf` at lines 135/157/192/200/208/257/260/261/308/411, `currentIndex(lv,P)`, the WORDMAP filter, LOOKALIKE, the `buildItems` dispatch, `listenGame` opts/say, the `yesno` extension.
3. core.js:
   - runner hooks (after, once, total, place guards), `choices` once mode, `renderPowers`;
   - `enLvOf`, `freeStage` lines;
   - `fixProfile` eng, `PKEYS`, loadProfile fallback, reset;
   - `nextStep`/`hub` via `levelPath`/`unitOf`.
4. parents.js:215. phrases.js `unitOf`.
- **Checkpoint 1:** run-all is fully green with no screenshot diffs, and english-levels A, C and D pass.

**Phase 2: level 2 (about 1.5 sessions).**
5. UNITS2, SND, FOILS, registration, PATH2, LEVELS[2], CMD additions.
6. The `this`/`job`/`ith` forms; `frameOf`/`frameHe`.
7. EX read, sound, spell, order (tileGame); `buildItems2`, `buildSnd`; coach lines and `COACH_AT`; CSS.
8. `englishMap(v)` with chips and start-aware locks; `englishFinish` strand stickers, auto level-up; album; hub door; `nextStep` snd; parents' level seg (tower button hidden until phase 4); `unlockHTML`.
9. Voice: phrases, synth, pack for L2.
- **Checkpoint 2:**
  - english-levels B (L2), H (L2 types), I (level seg), J (L2 counts) and K pass.
  - tour, full-flow, web, devices, transfer and voice pass.
  - Hand-play school-0 and snd-0 at 320×568 and 393×851.

**Phase 3: level 3 (about 1.5 sessions).**
10. UNITS3, STORIES, SC/CNT, `picOpts`, PATH3, LEVELS[3].
11. EX gap, chat, story, `storyCtx`; `buildItems3`, `buildStory`; sentence intro and chips; CSS scenes.
12. Voice for L3 and stories.
- **Checkpoint 3:**
  - english-levels B (L3), H (L3 types) and L (audit, levels 2+3) pass.
  - The `26-scenes` and `27-story` screenshots are reviewed at 320px; the scenes must read clearly.

**Phase 4: the tower (about 1 session).**
13. `PLACE`, `placeFloor`, `placeStep`, `placeNext`, `placeDecide`, `runPlace`, `placeFinish`; EX placeintro/floor; the 🤷 button.
14. `nextStep` place, map `.placecard`, `profileForm` eng (new and edit), parents "tower again", `lvNote`.
- **Checkpoint 4:**
  - english-levels E, F and G pass, and L now includes the tower.
  - full-flow passes, with the grade-5 path going through the tower and into L3.
  - tour (c), (d), (u), (w) and (i) pass.

**Phase 5: polish (about half a session).**
15. Name retakes; measure the pack size.
16. `node android-app/scripts/store-names.mjs`, `build-www.mjs` and `build-web.mjs` dry runs; tests/README.
17. Full run-all, then the release steps as usual (version bump, APK/AAB, site).

**Rollback.** Each phase is shippable on its own. Phase 1 changes nothing visible. After phase 2, a child can reach level 2 only through a parent or by finishing level 1; the tower appears only in phase 4.