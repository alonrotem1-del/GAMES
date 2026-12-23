# Robi says maths lines with numbers from recordings: design

Written 2026-12-22 against commit 9cad59c ("1 עשרות"). The repository was only read. Inputs: `catalog.md`/`catalog.json` (what the game says), `runtime.md` (how recorded Hebrew plays), `hebrew-numbers.md`/`hebrew-numbers.json` (how numbers are said, and the number clips). New measurements for this design: `design/a-size.js` → `logs/design-a-size.log`, `design/inventory.js` → `logs/design-inventory.log`, fragment list `design/fragments-est.json` (all under `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/`).

---

## 0. The decision in short

**Chosen: a hybrid, "H".**

1. **The spoken form is made once, in core.js, from the HTML the screen shows** (C-light). `heMath(html)` becomes a compiler that returns a *Say*: the whole line in Hebrew words (no digits left) plus, for each sentence, a list of typed clip ids. All six maths speech paths (question, bubble tap, hint, column hint, answer, worked example) go through it. The HTML still has the fraction bars, mixed numbers and times, so nothing is lost the way `cleanHe` loses it today. The few numbers whose gender the text cannot show (a count whose noun is left out, "נתן לחברים 13") get a small invisible tag in math.js, at about 6 code sites. math.js keeps its templates, and the screen text does not change.
2. **Lines are played by stitching phrase-sized clips** (B): number words, place-value phrases ("עשרת אחת", "ושש אחדות") and the text between the numbers. They are trimmed at runtime and copied into one buffer per sentence with fixed join gaps.
3. **Whole-sentence takes where they are cheap or needed** (A): every digit-free sentence (including at least 218 that are not recorded today), the 132 sentences whose numbers are fixed in the template ("כל קו הוא 10."), and any stitched sentence the owner finds unnatural can be promoted to a whole take. The runtime always prefers a whole take.
4. **Never a mix inside one line**, as today. If any sentence of a line cannot be planned, the device voice says the whole line. The difference from today is that it now gets the same correct words ("שש מאות, עשרת אחת ושש אחדות"), not digits.

**Cost:** about 1,040 number clips (the numbers spec's 897 plus 140 place-value phrase clips), about 560 text fragments and at least 350 new whole sentences. That is roughly 49 minutes of new audio, about 42 after trimming. In size it is **+9 to +12 MB at 32 kb/s** (Hebrew packs: 6.9 MB now, then about 16-19 MB). **Effort:** about 15 working days (13-18).

**First step:** an offline listening prototype of the 8 lines in §9, with three ways of making mid-sentence takes. The owner listens and picks. The voice toolchain is READY.

**Probe for this design: is a mid-sentence take cut from a carrier sentence better?** I synthesised 7 units three ways with the exact synth-he.py settings: alone with ".", with ",", and inside "X כפול." then cut (§5.2).
- In the 4 good cuts long enough to measure, the end of the unit **rose (+7 % to +26 %)**. Alone, the same 4 units gave −18 % to 0 % with "." and −16 % to +9 % with ",". Over all 7 units, "." fell in 4 and "," fell in 4.
- But a cut point from the recogniser's word time plus an energy dip failed in 3 of 7 (with two cut rules, 5 of 7 were good with one rule or the other). The recogniser caught every failure.
- So carrier-cut is the right sound, but it needs seed retakes and a fallback to the comma take.

---

## 1. Approaches compared

The numbers come from catalog.json (exact counts) unless marked as an estimate. All size estimates use the existing pack's rate of 0.101 s of speech per letter, the pads plus MP3 delay, and 4,000 bytes/s (32 kb/s).

### A — whole-sentence recordings for families small enough to list

- **Coverage:** 388 families under 300 texts (not counting the tap) cover **16,075** of the game's ~20 million distinct digit texts. They hold **8,487 distinct digit sentences**. 158 of the 210 skill-levels have only small families. The other 52 hold the big ones: g1.word, g2.place, g2.wordCmp, g3.col, g4.big, g4.div39, g5.mean and others.
- **Size:** those 8,487 sentences are about **300 min, about 72 MB** (`logs/design-a-size.log`). All 443 listed families would be 47,181 sentences, about 1,730 min, about 415 MB. **Impossible as the main method.**
- **Where A is worth it:**
  - the 132 sentences whose numbers are fixed in the template ("כל קו הוא 10.", "רמז: בשעה יש 60 דקות."): 7 min, about 1.7 MB. A stitched copy would cost almost as much, because the text around the number is unique anyway.
  - The 174 tiny families (12 sentences or fewer): 518 sentences, 17.8 min, 4.3 MB. Stitched, they cost only their fragments, because their numbers are clips that every other family shares. So they are **not** recorded whole by default. Any of them can be promoted later if it sounds bad stitched.
- **Prosody:** the best possible, because each sentence is one utterance.
- **Wording:** it still needs a spoken form for every sentence. The recording input must be words, not digits.

### B — stitching, planned by parsing the final text (the runtime notes' `heStitch`)

- **Coverage:** everything, through about 1,000 number clips plus about 560 fragments.
- **Wording:** the parser sees text *after* the game flattened it, and that loses information:
  - The tap and the answer go through `cleanHe` only, so a fraction is already "1 1 2" (catalog problems 1 and 2). It cannot be read back.
  - A count whose noun is left out ("הוא נתן לחברים 13") cannot be typed from text.
  - **Homographs need typed clips.** "שמונה" is *shmóne* when abstract and *shmoná* before a masculine noun. "שני" is *shné* before a noun but a weekday in g4.cal. A text-keyed lookup cannot tell them apart, so the parser must type every number anyway. That means writing most of the compiler below, but on worse input.
- **Device fallback:** the device still gets digits, with today's errors.
- **Code:** core.js planner only. math.js unchanged.

### C — the spoken form built at the source from template id + typed slots

- **Wording:** exact. Every slot is typed where it is written.
- **Coverage check:** by slot type and range, no sampling.
- **Cost:** rewrites the ~970 templates in 81 skills of math.js (1,480 lines, the heart of the game). Every screen string must then be produced from the same typed template and stay byte-identical, because math-generators.js checks the wording of 411,600 problems. About 8-10 days for the rewrite alone. There is a real risk that what is shown and what is said drift apart, and every future maths edit costs more.
- **Audio:** the same as B.

### H — chosen: a compiler on the screen HTML + tags only where needed (C-light), stitched phrase units (B), whole takes where cheap (A)

| | A | B | C | **H** |
|---|---|---|---|---|
| lines covered | 16,075 texts (≈0.1 %) | all | all | **all** |
| new audio / size | 300 min / 72 MB for the small families alone | ≈49 min (≈42 trimmed) / +9-12 MB | as B | **≈49 min (≈42 trimmed) / +9-12 MB** |
| prosody | natural | joins; isolated-word prosody | as B | joins at phrase boundaries; M/F takes; promotion to whole takes |
| fractions in the tap and the answer | needs a fix anyway | lost ("1 1 2") | exact | **exact (reads the HTML)** |
| elliptic counts ("נתן לחברים 13") | needs a fix anyway | guess | exact | **tag at about 6 sites** |
| homographs (שמונה m/f, שני, שווה) | in each whole take | text keys collide | typed | **typed clip ids** |
| device fallback | digits | digits | words | **words: correct for all** |
| math.js change | none | none | ≈970 templates | **about 10 small edits** |
| coverage check | lists | sampling + vocabulary | by slot type | **vocabulary closure + template enumeration (§5.5)** |
| effort (days) | - | ≈12 | ≈22-25 | **≈15** |

**Why H:**
- Only stitching covers the game at a sane size.
- Reading the HTML, not the flattened text, keeps fractions, mixed numbers and times exact on every path.
- Typed clip ids solve homographs and gender.
- The tags in math.js are few, because the noun after a number decides its gender in almost every case. Only 85 template slots are even flagged as maybe counting an earlier noun. 71 of them are one skill, g1.word, where they are really elliptic at 3 code sites. The rest are elliptic at g2.wordCmp and g6.ratio, or abstract numbers handled by default.
- Whole takes stay available as a quality valve, with no code change.

---

## 2. Data model (spec item 1)

### 2.1 Where the spoken form is produced

```
core.js (next to heParts; collect-he.js and the tests call the same function in the page)
  heMath(html, opt) -> Say | null          // null = it met something it cannot say: no speech from recordings, device gets legacy text
  Say = { text: 'שש מאות, עשרת אחת ושש אחדות. איזה מספר זה?',      // all words; what the device voice and __voiceLog get
          sents: [ { t: 'שש מאות, עשרת אחת ושש אחדות.', u: ['n|pv:מאות:6|M', ',', 'n|pv:עשרות:1|M', 'n|pv.u:אחדות:6|F'] },
                   { t: 'איזה מספר זה?', u: null } ],                 // u null: a sentence with no number: looked up whole in lines
          toString(){ return this.text } }
```

- `sents[i].t` is exactly the i-th sentence of `heParts(say.text)`, so the whole-sentence lookup uses today's keys and today's split.
- `heMath` keeps its name, so the call sites read the same. It returns an object, but `toString` gives the words, so the code that only needs text still works.
- **The six paths** (catalog "Where the game speaks a maths line"):

| kind | today | with H |
|---|---|---|
| q | `sayHe(heMath(p.q))` (core.js:487) | unchanged (heMath now returns a Say) |
| qtap | `sayHe(he)`, where he = raw `p.q` (core.js:744-748 via math.js:1237) | `prompt(p.q, '', c, heMath(p.q))`: the bubble keeps the Say of its question (a new optional 4th argument of `prompt`) |
| hint | `sayHe(heMath(box.innerHTML))` (math.js:1243, 1258) | unchanged |
| colhint | the same, with `💡 ` + step.hint | unchanged; heMath keeps the "?" after "שווה כמה" (fixes catalog problem 3) |
| answer | `'התשובה: ' + heTime(cleanHe(ansHTML(p)))`, gated by a regex (math.js:1275-1278) | `heMath('התשובה: ' + ansHTML(p))`; the regex gate becomes "Say is not null and not a picture". Fractions, ₪ and ° answers are then read (problems 1 and 4). fields / cmp answers: owner decision D9 |
| example | `heMath(p.q) + ' התשובה: ' + ans` (math.js:1222-1223) | `heMath(p.q + (answerable ? ' התשובה: ' + ansHTML(p) : ''))`: one Say |

- `sayHe(t)` (core.js:457) accepts a string, as today, or a Say. A string goes through exactly today's path, so the tour, coaching and English levels are untouched.

### 2.2 Clip ids (keys of the new `parts` table)

| kind | key | example | holds | area |
|---|---|---|---|---|
| number unit | `n\|<id>\|M` or `n\|<id>\|F` | `n\|f:29\|F` = "עשרים ותשע" said at a sentence end | one element of a number, with its prefix letter or ו and with the construct form baked in. The ids are hebrew-numbers.json's: `f:0-99` feminine whole, `f.u:` with ו, `m:`/`m.u:` masculine 1-19, `c:שני`/`c:שתי`, `h:`/`h.u:` hundreds, `k:`/`k.u:` thousands, `mil`, `p.ב:`/`p.ל:`/`p.מ:`/`p.ה:` prefixed first words, `p.ב.m:` …, `fr:`/`fr.u:`/`frn:` fractions, `pi:` "פי N", `w:` number words (נקודה, ועוד …) | d1/d2 |
| place-value phrase (new) | `n\|pv:<noun>:<0-10>\|M/F`, `n\|pv.u:<noun>:<0-9>\|M/F` | `pv:עשרות:1` "עשרת אחת", `pv:מאות:2` "שתי מאות", `pv.u:אחדות:6` "ושש אחדות", `pv:עשרות:0` "אפס עשרות" | the count and its noun in one clip (§2.4) | d1 (מאות/עשרות/אחדות), d2 (עשיריות/מאיות/אלפיות/שלמים) |
| fragment | `x\|<words with their punctuation>` | `x\|לדני היו`, `x\|תפוחים.`, `x\|אגורות ושילמת` | the text between number units, already in spoken form (abbreviations and symbols as words). Consecutive words merge into one fragment | m1..m6 (lowest grade that uses it) |
| comma marker | `,` | | not a clip: a comma join between two number units | - |
| whole sentence | (in `lines`, as today) | "איזה מספר זה?", "כל קו הוא עשר." | a heParts sentence in words | t/c/m1..m6, as today |

- **M or F take:**
  - F is the falling, sentence-final take. The compiler gives F to the number unit right before `.` `?` `!` or the end of the line.
  - Every other number unit gets M, the take that does not fall.
  - A fragment carries its own punctuation in its key, so it needs no M/F.
- **Homographs:** the id, not the letters, picks the clip. `n|m:8|M` is *shmoná* and `n|f:8|M` is *shmóne*. The synthesis input for each id is the IPA in hebrew-numbers.json: 58 clips carry a hand-fixed IPA (שני, מעשר, מאלף, תשעת, 18 feminine, פי שמונה …).

### 2.3 How each number is typed: the compiler, in order

1. **Structure first, from the HTML** (before any tag is stripped):
   - `<span class="mw">w</span><span class="fr">n|d</span>` → a mixed number. `<span class="fr">` → a fraction.
   - H:MM → a time.
   - `<span class="n" data-of="תפוחים">13</span>` (the new tag, §2.5) → counted with that noun, the noun left out.
   - `a:b` with no spaces → a ratio.
   - A decimal right before ₪ → money.
2. **Clean** as cleanHe does: tags (the `n` spans are dropped *without* a space), emoji, bidi marks. Then **tokenise**:
   - a number, with its prefix letter and hyphen (`ב-` `ל-` `מ-` `ה-` `ו-` `ומ-`), its thousands commas and its decimal point;
   - signs `+ − × : = ? ≈ < >` and symbols `% ° ₪ π`;
   - unit abbreviations (ס״מ, מ׳, ק״מ, ק״ג, מ״מ, מ״ל, סמ״ר, סמ״ק, מ״ר, דצמ״ר);
   - words and punctuation.
3. **Read each number** by the first rule that applies (rules are hebrew-numbers.md R1-R14):

| # | condition | reading | example → units |
|---|---|---|---|
| 1 | a tag `data-of` | counted, that noun's gender, noun not said | "נתן לחברים {13 of תפוחים}" → `m:13` |
| 2 | fraction / mixed | R9: names for 2-10, מאיות/אלפיות, otherwise "a חלקי b" | 3/2 → `m:3 frn:2` "שלושה חצאים"; 1 1/2 → `f:1 fr.u:2` "אחת וחצי" |
| 3 | time | R10 + D5: :00 the hour, :15 ורבע, :30 וחצי, :45 "רבע ל-(H+1)" on a 12-hour clock, else "H ו-M דקות" | 7:55 → `f:7 f.u:50 f.u:5` + "דקות" |
| 4 | money | R11: שקלים masculine, אגורות feminine | ב-12.30 ₪ → `p.ב.m:12` "שקלים" `f.u:30` "אגורות" |
| 5 | followed by a place-value noun (מאות, עשרות, אחדות, עשיריות, מאיות, אלפיות, שלמים) | R4 phrase unit: 0 → "אפס X", 1 → "עשרת אחת" / "מאה אחת" / "עשירית אחת" / "שלם אחד", 2 → "שתי X" / "שני שלמים" (never מאתיים here), 3-10 → count + noun | "1 עשרות" → `pv:עשרות:1`; "ו-6 אחדות" → `pv.u:אחדות:6` |
| 6 | followed by a noun or unit in the lexicon (92 nouns, abbreviations and % ° ₪) | R2: the noun's gender. 1 → noun first ("סנטימטר אחד", "דקה אחת"). 2 → שני/שתי or the dual (שעתיים, יומיים, פעמיים). Only the last element of a compound agrees. Plural from 11, except אחוז and גרם (D4) | "5 ס״מ" → `m:5` + "סנטימטרים" |
| 7 | after "פי" | masculine (R12) | "פי 5" → `pi:5` |
| 8 | followed by "ב" + a month | date: masculine, no ה | "27 ביוני" → `f:20 m.u:7` + "ביוני" |
| 9 | decimal | R8 / D3: the whole part abstract, "נקודה", then each digit | 3.14 → `f:3 w:נקודה f:1 f:4` |
| 10 | a ratio a:b | two abstract numbers, "a ל-b" | 1:6 → `f:1 p.ל:6` |
| 11 | anything else | **abstract feminine** (R1) | "5 + 3 = ?" → `f:5` ועוד `f:3` שווה כמה |

4. **Spell the number** with E2: [מיליון] [count + אלף/אלפים] [hundreds] [0-99], ו before the last element.
   - A prefix letter or ו goes on the **first** unit, as its own prefixed clip: `p.מ:h5` = "מחמש מאות". The vowel of ו/ב/ל/מ depends on the next sound, so a prefix clip is never a separate unit.
   - Thousands 3-10 are construct (`k:3` "שלושת אלפים"). Hundreds 3-9 carry the feminine construct vowel (D7).
5. **Signs to words** (R13):
   - `+` ועוד, `−` פחות, `×` כפול, `:` חלקי when spaced, `=` שווה (IPA ʃavé);
   - `≈` "שווה בערך ל" + a ל-prefix on the next number; `>` "גדול מ" + מ-; `<` "קטן מ" + מ-;
   - `π` פאי;
   - `?` next to a number or sign → "כמה", keeping the "?" at the sentence end;
   - a parenthesis becomes its own sentence: "(π ≈ 3.14)" → "פאי שווה בערך לשלוש נקודה אחת ארבע."
6. **Fragments:** every run of words between number units becomes one `x|` unit, with its punctuation.
7. **Sentences:** split the words with heParts. A sentence with no number unit gets `u: null`.
8. **Null:** an unknown symbol, a number above the declared range (0-1,999,999), more than 5 decimal places, or an unknown noun after a number all give **null**. The line then goes to the device voice, and the coverage test (§5.5) fails in CI, so it never ships.

### 2.4 Why place-value counts are phrase clips

- "6 מאות, 1 עשרות ו-6 אחדות" has a number and its noun in each tight phrase. A number clip followed by a noun clip is the weakest join: the number gets phrase-final lengthening, so it sounds like a list.
- The closed sets are small:
  - מאות 1-9;
  - עשרות 0-10;
  - ו + אחדות 0-9;
  - for g5.decPV, עשיריות, מאיות, אלפיות and שלמים 0-9.

  That is 70 entries (140 clips with M/F), about 2.7 min, about 0.65 MB.
- The joins then fall at the comma and before the ו, where a speaker pauses anyway.
- The same idea can extend to other small closed sets if the prototype shows weak number+noun joins. Candidates: "N דקות" for 1-59, "N שקלים" for 1-20, "N ס״מ" for 1-20.

### 2.5 Changes in math.js (no change to screen text)

| site | change | why |
|---|---|---|
| g1.word, math.js:283-286 | the given-away / received / total counts (`${b}`, `${a+b}`) → `${N(b, it[0])}` | elliptic counts: "נתן לחברים חמישה" (תפוחים m), "חמש" (סוכריות f) |
| g2.wordCmp, math.js:393, 395 | "ולמאיה יש {2}" → `N(x,'מדבקות')` | elliptic, feminine |
| g6.ratio, math.js:934-936 | "פי 5 מ-{3}" → `N(x,'בנים')` | "מאחד" (one boy) |
| `N = (n, noun) => '<span class="n" data-of="'+noun+'">'+n+'</span>'` (math.js helpers) | invisible span | screen unchanged; `cleanHe` drops these spans with no space, so every text test keeps its exact string |
| math.js:1237 | `prompt(p.q, '', c, heMath(p.q))` | the tap says what the question says |
| math.js:1222-1223 | one `heMath(p.q + ' התשובה: ' + ansHTML(p))` | example: fractions in the answer are read |
| math.js:1275-1278 | `heMath('התשובה: ' + ansHTML(p))`, gate on null / pics | answers with fractions, ₪ and ° are read |
| core.js:460 `heTime` | used inside heMath; "רבע ל-" for :45, ":01 ודקה אחת" | R10 |
| core.js:1574 | settings text: numbers are now recorded too; keep "אחרי טעות בחשבון רובי מקריא גם את הרמז ואת התשובה" | time.js:150-152 checks that phrase |

### 2.6 he.js after phase 2

```
window.VOICE_HE = {"v":"blue-maya-0.85",
  "files":{"t":…,"c":…,"m1":…,…,"m6":…,"d1":"hd1-xxxxxxxx.mp3","d2":"hd2-xxxxxxxx.mp3"},
  "lines":{"<heParts sentence in words>":["m1",off,len], …},     // as today; now also digit sentences, written as words
  "parts":{"n|f:29|F":["d1",off,len], "x|לדני היו":["m1",off,len], …},
  "join":{"num":0,"word":30,"comma":140,"same":30,"guard":[15,25],"fade":4,"db":-45}}   // ms / dBFS, tunable by ear without code
```

- A he.js **without** `parts` (an old pack, or the tour test's stub `{"v":"none","files":{},"lines":{}}`) means no stitching. Every digit line then goes to the device, as today.
- he.js grows from 48 KB to about 130 KB (about 1,700 more rows). GitHub Pages gzips it to about 35 KB.

---

## 3. Clip inventory (spec item 2)

Estimates use 0.101 s/letter, 20 ms pads for parts and 60 ms for whole sentences, and 32 kb/s. The exact list comes from `collect-he.js` (§5.1). The number clips are hebrew-numbers.json's inventory, which was checked against every number form the generators produce (0 missing).

Number clips, split by a rule on the clip id (`design/split.js` → `logs/design-split.log`). The real split is by first use, done by collect.

| set | entries | clips | min | MB | area |
|---|---:|---:|---:|---:|---|
| feminine 0-99, whole | 100 | 200 | 4.2 | 1.00 | d1 |
| ו + feminine; masculine 1-19 and ו + masculine; שני/שתי (+ו) | 69 | 134 | 2.4 | 0.58 | d1 |
| hundreds (+ו) | 18 | 36 | 0.7 | 0.16 | d1 |
| ב/ל/מ + first word 0-99; ב/ל + masculine count; ב/ל + שני/שתי | 122 | 206 | 3.7 | 0.90 | d1 |
| sign and number words (ועוד, שווה, נקודה, כמה …); חצי/רבע/וחצי/ורבע; "עשרת אחת", "מאה אחת" | 35 | 54 | 0.8 | 0.19 | d1 |
| *d1 number clips* | *344* | *630* | *11.8* | *2.83* | |
| ב/ל/מ + first word of hundreds, thousands, million; מ + masculine teen | 69 | 129 | 2.9 | 0.71 | d2 |
| thousands and million (+ו) | 22 | 44 | 1.0 | 0.24 | d2 |
| other fraction names, ו-forms, plurals, common fractions | 27 | 54 | 0.9 | 0.21 | d2 |
| פי N | 11 | 22 | 0.4 | 0.09 | d2 |
| ה + digit (column hints); "עשירית/מאית/אלפית אחת", "שלם אחד" | 14 | 18 | 0.3 | 0.08 | d2 |
| *d2 number clips* | *143* | *267* | *5.5* | *1.33* | |
| **number clips (hebrew-numbers.json, 20 ms pads)** | **487** | **897** | **17.3** | **4.16** | |
| place-value phrases (§2.4): מאות/עשרות/ו+אחדות | 30 | 60 | 1.1 | 0.27 | d1 |
| place-value phrases: עשיריות/מאיות/אלפיות/שלמים | 40 | 80 | 1.6 | 0.38 | d2 |
| **fragments** (text between numbers, in words) | **≈564** | 564 | **13.5** | **3.2** | m1..m6 |
| fixed digit sentences, whole, in words | 132 | 132 | 7.0 | 1.7 | m1..m6 |
| digit-free sentences inside digit lines, whole | ≥218 (sampled; exact from collect) | ≥218 | ≥8.5 | 2.0-2.5 | m1..m6 |
| **total new** | | **≈1,950** | **≈49** | **≈11.8** | |

**Trimming that the pipeline does for free:** collect records only the takes some sentence needs. For example, F takes of prefixed forms rarely end a sentence. This is expected to save about 15-20 % of the number clips (about −0.8 MB). **Realistic total: +9 to +12 MB.**

### By area (MB, 32 kb/s)

| area | today | + fragments | + fixed sentences | + new digit-free sentences (est.) | + numbers | after |
|---|---:|---:|---:|---:|---:|---:|
| t | 1.33 | | | | | 1.33 |
| c | 2.56 | | | | | 2.56 |
| m1 | 0.66 | 0.43 | 0.18 | ≈0.9 | | ≈2.2 |
| m2 | 0.65 | 0.59 | 0.28 | ≈0.4 | | ≈1.9 |
| m3 | 0.23 | 0.76 | 0.31 | ≈0.2 | | ≈1.5 |
| m4 | 0.53 | 0.83 | 0.36 | ≈0.2 | | ≈1.9 |
| m5 | 0.71 | 0.38 | 0.34 | ≈0.2 | | ≈1.6 |
| m6 | 0.24 | 0.26 | 0.22 | ≈0.1 | | ≈0.8 |
| d1 (new: number clips first used in grades 1-2) | | | | | 3.10 (≈2.6 trimmed) | ≈2.6-3.1 |
| d2 (new: number clips first used in grades 3-6) | | | | | 1.71 (≈1.4 trimmed) | ≈1.4-1.7 |
| **Hebrew total** | **6.91** | | | | | **≈16-19** |

- **Why two number packs:** a grade-1 or grade-2 child on the web fetches only d1. Its fragments are in m1/m2 by the existing "lowest grade" rule.
- **Ids:** `d1` and `d2` are free; `voiceFile()` tries the English packs first, and those are only `n`/`s`. The file names `hd1-…`/`hd2-…` match sw.js's `h[a-z0-9]+` regex. The area-id regex in voice-he.js (f) must allow them.
- **What a child downloads (web, first maths of a grade):**
  - grade 1: c + d1 + m1, about 8 MB, of which c (2.6 MB) was already fetched at start;
  - grade 3: c + d1 + d2 + m1..m3, about 13 MB.
  - On Android nothing is downloaded: the files are in the APK, which grows by the same +9-12 MB (MP3 stored uncompressed, build-www.mjs:27).
- **To shrink, in order of cost:**
  1. Usage trimming (above).
  2. 24 kb/s for parts only (about −25 % of parts, about −2 MB; needs a listen).
  3. Word-problem names as their own units instead of name × fragment (about −0.3 MB).
  4. Fewer whole takes.

---

## 4. Playback (spec item 3)

### 4.1 Plan

```
hePlan(t) -> [{ whole: row } | { parts: [rows], joins: [ms] }] | null        // memoised (heRec is synchronous, also used by heCan)
  say = Say ? t : null;  ks = heParts(String(t))
  for each sentence i:
    if lines[ks[i]] exists                                -> whole take (A); a whole take always wins
    else if say && say.sents[i].u && H.parts && every key in parts -> stitched
    else                                                  -> return null
  and no area of any row failed (today's retry rule, core.js:445-452)
heRec(t) = !!hePlan(t)
```

- **Fallback, all or nothing per line:** `hePlan` null → `deviceSpeak(String(t))`, the **words** of the Say. No device voice → silent, as today.
- A decode error or the timeout (2.5 s with a device voice, 15 s without, core.js:381/385) → the device voice says the whole line, as today.
- `__voiceLog` gets `'rec he: ' + text` as today, plus `'rec he parts: ' + keys` for stitched sentences (for tests).

### 4.2 Decode and trim

- **Decode:** each part is its own MP3 inside the area file (no bit reservoir across clips). It is decoded alone with the existing `voiceClip` (`buf.slice(off, off+len)` → `decodeAudioData`, callback form for old Safari). Cache key `'hp|'+key`.
- **LRU cap** (core.js:362): keep the 120 s limit and raise the clip count from 200 to 400. A stitched line needs 3-12 parts of about 0.5 s each.
- **Speech span**, found once per decoded part and kept on the buffer (`b._span`):
  - 10 ms RMS windows, threshold **−45 dBFS** (all takes are loudness-normalised, so an absolute threshold works);
  - first and last window above it;
  - keep a **15 ms** guard before and **25 ms** after, for soft onsets (ה ו ש ס) and final releases.
  - This makes the iPad's unknown handling of MP3 priming irrelevant: no fixed trim values are stored.

### 4.3 Assemble one buffer per stitched sentence

```
len = Σ span_i + Σ gap_i;  out = ctx.createBuffer(1, len, ctx.sampleRate)    // decoded buffers are already at the context rate
copy each span with getChannelData(0).set(src.subarray(a, b), pos); a 4 ms raised-cosine fade-in/out at every unit edge
```

- The function is pure (`heJoin(chans, gaps, rate)`): check-he.py renders exactly what plays (§5.3).
- One `AudioBufferSourceNode` per sentence, so `VOICE.nodes`, `hush()`, `seq`/`done` and `onended` work as today.

**Join gaps** (silence *added* after trimming; the two guards already give about 40 ms, as measured in Chromium):

| join | added | heard |
|---|---:|---:|
| inside one number (`h:3` → `m.u:16` → `k:1`) | 0 ms | ≈40 ms |
| number ↔ its noun / a fragment / a sign word | 30 ms | ≈70 ms |
| a comma in the text ("שש מאות, עשרת אחת") | 140 ms | ≈180 ms |
| the same consonant on both sides (ש\|ש: "חמש שמיניות" lost a sound in the probe) | +30 ms | |
| between sentences (as today, core.js:395) | 250 ms; 350 ms after `:` or `…` | |
| a stop at the start of the next unit (פ, ת, כ, ק …) | the closure is inside the clip: 90 ms heard (measured); no change | |

All values live in `he.js` `join`, so they can be tuned by ear without a code change.

### 4.4 Engines

- **iPad / iPhone Safari (WebKit):**
  - **Unlock:** the AudioContext is created or resumed inside `click`/`touchend`. Today `SFX.tap()` → `ac()` runs in click handlers. Add `touchend` next to the `pointerdown` wake (core.js:490), because `pointerdown` alone may not count on older iOS.
  - **Resume when `state !== 'running'`**, not only `'suspended'` (core.js:388, :502). WebKit's `'interrupted'` (a call, Siri, switching apps) is not handled today. This also fixes the current recordings.
  - **Silent switch:** `navigator.audioSession.type='playback'` stays (iOS 17+).
  - **Memory:** never decode a whole pack. The LRU bounds decoded audio to about 23 MB. One assembled sentence of 4 s at 48 kHz is about 0.8 MB and is not cached.
  - **One real-iPad check (§8, step 9):** a stitched line, heard, and an OfflineAudioContext render that measures the join silence.
- **Android WebView (Chromium):**
  - The same code. The files are local (no wait). Output latency delays the start of a line, not its joins.
  - `minSdkVersion 24`, but the WebView updates separately.
- **Desktop Chrome / Edge / Firefox:**
  - The same code. Firefox: `decodeAudioData` on a CBR slice works; to be confirmed in the web test.
  - A desktop with no Hebrew voice now **hears every maths line**. Today those lines are silent.
- **Prefetch** (math.js:1075 lesson start, :1090 map open): `c`, `d1`, `d2` when the grade is 3 or more, and `m1..m<grade>`. Otherwise the first stitched line misses its 2.5 s window once per pack, falls back whole to the device, and the pack is ready for the next line (`VOICE.waited`, core.js:382-383).
- **Offline on the web:** sw.js saves each pack on first fetch (cache-first, sw.js:24-25). With the prefetch above, opening the maths map once while online is enough. A new he.js prunes old pack names.

### 4.5 As built (phase B runtime)

- **Where:** `robi/core.js`: `hePlan`, `heRec`, `heStitch`, `heJoinTable`, `heFetchMath` next to the voice engine; `heUnitText` and the pure block `HE_JOIN0`, `heSpan`, `heJoin`, `heJoinKinds` at the end of the maths speech compiler (from `/* ---------- a stitched sentence` to `/* end of heJoin */`). The block comment is the exact rule.
- **Node:** `tools/voice/he/hejoin.js` loads that block from core.js itself. Offline renders must use it:
  `const HJ = require('<repo>/tools/voice/he/hejoin.js'); HJ.heJoin(clips, joins, rate, HJ.joinTable(he.join), kinds)`.
  From another language: `node tools/voice/he/hejoin.js job.json out.f32` (raw float32 in and out). `tests/lib/engine.js` exports the same functions.
- **he.js keys the runtime reads:**
  - `parts`: `{clip id: [area, off, len]}`. No `parts`: nothing is stitched.
  - `join`: `num`, `word`, `comma`, `same` (ms), `guard` ([pre, post] ms), optional `guards` (`{n:[pre, post], x:[pre, post]}`, by the clip's kind), `fade` (ms), `db` (dBFS). Missing keys come from `HE_JOIN0` = the defaults above. A negative gap is an overlap with an equal-power crossfade.
  - `lines` rows may carry a 4th field: the sentence's clip ids joined by `' '`. The whole take is then used only for a sentence with those clips (homographs).
- **Join kinds** (`heJoinKinds`): a `,` marker is `comma`. Two number units are `num`, but a fragment (`x|`) or a sign word (`n|w:`) on either side is `word`. `+same` when the last letter of the left unit's words is the first letter of the right unit's words (final forms folded).
- **Playback:** one `AudioBufferSourceNode` per sentence. A part's speech span is kept on its decoded buffer. Part cache key `hp|<key>`, LRU 400 clips or 120 s. `__voiceLog` gets `rec he: <words>` and `rec he parts: <JSON list of keys>` for each stitched sentence.
- **Prefetch** (`heFetchMath`, at lesson start and map open): `m<grade>`, `c`, `d1`, `d2` from grade 3, then `m1..m<grade-1>`. A pack he.js does not name is skipped.
- **Audio context:** resumed in any state but `running` (also WebKit's `interrupted`), in `ac()` and before a line plays; `touchend` wakes it as `pointerdown` does.

---

## 5. Pipeline (spec item 4)

### 5.1 `collect-he.js`

- **Maths walk** (`walkMath`, :155-198):
  - For each generated problem, call a new `mathSays(p)` that math.js exposes. It returns the Says of the six paths, built exactly as the game builds them, so the collector and the game cannot differ.
  - Drop the digit gate (:179).
- **Rows written to `phrases-he.json`:**
  - `{key, kind:'sentence'}` for every sentence with `u: null`. This includes the ≥218 digit-free sentences of digit lines.
  - `{key, kind:'sentence'}` for every sentence listed in a new `whole-he.json`. Generated once from catalog.json, it holds the 132 fixed digit sentences in spoken form. The owner's promotions are added to it.
  - `{key:'n|…|M', kind:'num', ipa, input}` and `{key:'x|…', kind:'frag', input}` for every part a plan uses.
- **Number vocabulary is not sampled.** `heNumVocab()` in core.js lists every number unit the speller can produce over its declared ranges (integers 0-1,999,999 with each prefix and gender; decimals to 5 places; every time H:MM; money to 999.99; fractions with denominators 2-100; פי N; the place-value phrases). collect takes the union of that list and the units the plans use. Rare values such as 1,020,000 are covered by construction.
- **Areas:**
  - fragments and whole sentences: the first of t, c, m1..m6 that uses them (today's rule);
  - number units: `d1` if first used in grades 1-2, else `d2`.
  - The grade report (:283-286) lists d1/d2.
- **Exit 1 with a list** when any collected line gives null (like `needForm`, :271-276).
- **Flags:**
  - `--check he.js`: also every part key in `parts`, and every sampled line plannable.
  - `--list`: unchanged (sentence keys only; english-levels.js:37 uses it).
  - `--parts`: new, lists the part keys.

### 5.2 `synth-he.py`

- **Kinds:**
  - `sentence`: as today, PAD 60 ms.
  - `num` and `frag`: PAD 20 ms.
  - `take_id` includes kind, take (M/F), pad and method, so cached WAVs never mix.
- **Input:** the `ipa` of the row, from hebrew-numbers.json, where one is given (58 hand-fixed clips + every D2 form). Otherwise the G2P on the words. Compounds are written with a space, never a maqaf (R14).
- **F takes:** the unit alone, ending with ".".
- **M takes** (method chosen by the prototype, §9.1):
  - **T2 (default if the prototype confirms):** say "<unit> כפול." and cut before "כפול". Keep the take only if all three hold:
    - the ear hears exactly the unit;
    - the cut length is at least 85 % of the unit's F-take speech;
    - the last 150 ms do not fall (F0 slope ≥ −5 %).

    Otherwise retake with the next seed (up to 4, as check-he.py does), then fall back to T1.
  - **T1 (fallback):** the unit ending with "," (blue_onnx treats "," as terminal, ipa_text.py:30).
- **Probe for this design** (`design/carrier-probe.py`, `design/carrier-recut.py`; logs `logs/design-carrier.log`, `logs/design-carrier2.log`; WAVs in `design/carrier/`): 7 units, seed 0.
  - The F0 change over the last 150 ms of voicing:

    | unit | "X." | "X," | cut from "X כפול." | the ear on the cut |
    |---|---:|---:|---:|---|
    | שבע | −6 % | −6 % | **+15 %** (rule 1) | שבע ✓ (rule 2 cut too early: "שב") |
    | עשרים | +7 % | +8 % | too short to measure (rule 2) | עשרים ✓ (rule 1 cut inside the word) |
    | שלושה עשר | +13 % | +18 % | −6 % | "שלושה עשייה" ✗ (both rules cut the final ר) |
    | שש מאות | −14 % | −20 % | −7 % | "שמות" ✗ (the carrier itself was heard as "שמות כפול") |
    | עשרת אחת | −18 % | −9 % | **+26 %** | ✓ |
    | ושש אחדות | −5 % | −16 % | **+20 %** | ✓ |
    | לדני היו | 0 % | +9 % | **+7 %** | ✓ |

  - **What it shows:**
    - A good cut sounds like the middle of a sentence. Alone, the units fell in 4 of 7 with "." and in 4 of 7 with ",": "," does not reliably keep the pitch up, as the numbers probe also found.
    - The TTS often leaves no silent /k/ closure, and Whisper's word times are about ±50 ms, so a simple cut rule failed in 3 of 7 with each rule.
    - **Better cut point:**
      - use the *end time of the unit's last word* from the ear, not the start of "כפול";
      - then the deepest 5 ms energy dip within −20..+60 ms of it;
      - require voicing to stop there.
    - Seed retakes plus the three acceptance checks above are needed, and every failure was caught by the ear.
    - Try this on the prototype's 25 number takes before choosing.
- **Fragments:** read with their own punctuation. A fragment that ends mid-sentence ("לדני היו") gets the same M method as numbers.
- **Loudness:**
  - Sentences: −16 LUFS, as today.
  - Parts: normalised on their voiced span to the median speech RMS of the sentences, not by LUFS on a sub-400 ms clip (`lufs()` pads those, :134-137).
- `lines.json` rows get `kind` and `take`.

### 5.3 `check-he.py`

1. **Per take:**
   - The Whisper ear, digits banned (`Ear`, :76-89).
   - `signal()` (:92-111) relaxed for parts: 20 ms pads, no pace check.
   - **IPA guard:** the IPA used must equal the row's `ipa`. The ear cannot hear homographs (שווה ʃavá vs ʃavé).
2. **Stitched lines (new, the real test):**
   - For about 600 sample lines (stratified: every skill × level × kind, plus the 8 prototype lines), decode the parts with ffmpeg and render them with the runtime's own `heJoin` under Node.
   - ASR each line against `say.text`. It fails on rank ≥ 2 after the second ear.
   - Also measured: the longest join silence (≤ 120 ms except commas and sentence gaps) and the loudness step between neighbouring units (≤ 3 dB).
   - It writes `REC/stitch-check.json` and a listening playlist of the worst 50 lines.
3. **Human pass:** one listen to every number clip (about 1,000 × 1 s), with the IPA table at hand. Retakes go through `take`/`ear` in fixes-he.json, as today.

### 5.4 `pack-he.py`

- `AREAS` (:16) add `d1`, `d2`. `OLD` (:17) becomes `^h(t|c|m[1-6]|d[12])-…`.
- Each part is encoded as its own MP3 (`mp3()`, :21-24). The `parts` and `join` tables are written to he.js.
- `--kbps`: 32 for everything. An optional `--parts-kbps 24`.
- `store-names.mjs:39-47` must check the `parts` keys too: fragments hold the word-problem names, which must never be a real player's name.

### 5.5 The coverage check (fails when a generator can make a line the packs cannot say)

New test **`tests/math-voice.js`** (in-page, no audio, about 2-4 min). It runs from `run-all.js` and also inside voice-he.js after packing.

1. **Template enumeration:**
   - For every skill × level × gender, run the generator 4,000 times seeded. The catalog showed this exercises all 970 templates.
   - Add boundary runs from the catalog's choice engine (`scripts/engine.js`): each R() forced to its min, its max, and values with zeros (100, 101, 110, 1,000, 1,001, 10,000, 100,000, 1,000,000).
   - For each problem, `mathSays(p)` on all six paths must give:
     - **no null**;
     - **no digit** in any `say.text`;
     - every sentence either in `VOICE_HE.lines` or with every unit in `VOICE_HE.parts`.
   - On failure it prints the skill, level, kind, the screen text and the missing key.
2. **Vocabulary closure:**
   - Every unit of `heNumVocab()` is in `parts`.
   - The speller returns null outside its declared ranges.
   - So a generator change that produces 2,000,000, 6 decimal places or a new unit abbreviation fails step 1 at once, even if sampling never meets it.
3. **Golden spoken forms** (`tests/he-say.js`):
   - About 150 owner-reviewed input → words pairs: the 91 examples of hebrew-numbers.json, the 8 lines of §9 and one line per template family.
   - It guards the wording, which also reaches the device voice.
4. `collect-he.js --check` runs steps 1-2 over its own collection, so the voice step of `run-all.js` fails before a release with an unsayable line.

---

## 6. Tests to add or change (spec item 5)

| test | change |
|---|---|
| **new** `tests/math-voice.js` | coverage, §5.5 (1-2) |
| **new** `tests/he-say.js` | golden spoken forms, §5.5 (3); the `N()` tag leaves the screen text and `cleanHe` text unchanged |
| `tests/voice-he.js` | stub `d1` pack + `parts` table, then these stitched scenarios: (a) a digit line plays from parts with no device voice (`rec he parts:` logged, one source node per sentence); (b) one part missing → the whole line goes to the device as words, no `rec he:` entry; (c) a line across `d1` + `m2` + `c`; (d) `hush()` in the middle; (e) a failed `d1` → device; (f) the real he.js: area ids `/^(t\|c\|m[1-6]\|d[12])$/`, every `parts` row `[area, off, len]` inside its file and a whole number of 96-byte frames, plus the real game says one real stitched line; (g) the slow-pack wait now covers d1; (h) the iPad unlock: resume also from `'interrupted'` |
| `tests/math-map.js` (k) | the device texts it expects become the spoken words (hint, tap, answer, clock question), e.g. "השעה ארבע וחצי" instead of "השעה 4 וחצי" |
| `tests/web.js` | after the maths map opens: `d1` (and `d2` for grade 3+) and the m packs are in the offline cache; a new he.js prunes old `hd1-`/`hd2-` |
| `tests/math-generators.js` | unchanged wording checks (screen text); add: the `N()` spans render no extra space |
| `tests/tour.js:655-661` | its stub he.js has no `parts`: must keep working (no stitching) |
| `tests/english-levels.js:37` | unchanged if `--list` stays sentence keys only |
| `tests/time.js:150-152` | keep the checked phrase when core.js:1574 is reworded |
| `tests/full-flow.js:18-19` | none (`h[a-z0-9]+` matches `hd1-`) |
| `tests/run-all.js:15` | describe the stitched maths; add math-voice.js and he-say.js |
| `android-app/scripts/store-names.mjs:39-47` | also scan `parts` keys |

---

## 7. What stays with the device voice (spec item 6)

**By design, nothing in maths.** The device voice remains only a fallback:

1. **A pack not there yet:** a first web visit while the pack downloads (the 2.5 s rule), a failed fetch, a pack whose area failed (retried after 20 s), or a browser with no Web Audio. The device gets the words, so it says them correctly.
2. **A line the compiler cannot say (null).** In a release this is none: CI fails first (§5.5). It protects against a generator edited without re-recording.
3. **Old packs:** a he.js without `parts` (a cached old version, the tour stub). Every digit line goes to the device as words.

**Not spoken at all, as today, unless the owner decides otherwise (D9):**
- picture answers (`p.pics`);
- the expression line itself (`p.expr`, shown big, while "כמה זה?" is read);
- the worked solution steps (`sol`).
- cmp answers (a bare `<`/`>`/`=`) could be read as "שבע גדול מחמש" if the generator passes both numbers.
- fields answers (quotient and remainder) could be read as "המנה: שש. השארית: שתיים."

**Outside maths:** the 10 skill titles with digits and the gold-sheet line are already recorded whole. tour.js has no digit line. Names of children typed by parents never appear in maths lines.

---

## 8. Effort and risks (spec item 7)

| # | work | days |
|---|---|---:|
| 1 | Listening prototype (§9): 8 lines × 3 take methods, rendered with the join rules, ASR; owner listens; pick T1/T2 and the gaps | 1.5 |
| 2 | `heMath` compiler + speller (port of numbers_spec.py), lexicon, fractions, times, money, decimals, signs, parentheses; `heNumVocab`; golden test he-say.js | 3 |
| 3 | math.js: `N()` tags (≈6 sites), `mathSays`, the tap, the answer and example paths, heTime "רבע ל-"; core.js settings text | 1.5 |
| 4 | math-voice.js coverage test (enumeration + closure), wired into run-all and collect `--check` | 1 |
| 5 | Pipeline: collect (Says, parts, areas, whole-he.json), synth (kinds, pads, M/F, carrier-cut, RMS), check (stitched render + ASR + join metrics), pack (parts, join, d1/d2) | 3 |
| 6 | Recording run (≈1,950 takes; ≈0.6 s each on 4 cores, ≈20 min, plus ASR ≈1 h), human listening of every number clip and the worst stitched lines, retakes | 2 |
| 7 | Runtime: hePlan, part decode, trim, heJoin, LRU, resume on not-running, touchend unlock, prefetch d1/d2/m | 1.5 |
| 8 | Tests (voice-he, web, math-map (k), tour stub, store-names), full suite ×2 (≈20 min each) | 1.5 |
| 9 | Real iPad check + fixes | 0.5 |
| | **total** | **≈15.5 (range 13-18)** |

**Risks and what limits each:**

| risk | likelihood / impact | mitigation |
|---|---|---|
| Stitched lines sound choppy (a falling pitch inside a number, a robotic rhythm) | medium / high: the owner's ear decides | phrase units where tight (§2.4); M/F takes; carrier-cut tested first on the prototype's 25 number takes; join gaps tunable in he.js; any sentence can be promoted to a whole take (whole-he.json); the prototype before any runtime work |
| Wrong wording (gender of a count, a date, 1 עשרות) also reaches the device fallback | medium / medium | typed rules in one compiler; ≈150 golden lines reviewed by the owner; the tags for elliptic counts |
| Homographs read wrong in a clip (שמונה, שני, מעשר, שווה) | high without care / medium | IPA per clip from hebrew-numbers.json; IPA guard in check; one human listen per number clip |
| WebKit differs (decode delay, `'interrupted'`, memory) | low-medium / high on iPad | runtime silence scan (no fixed trims); resume on not-running; no whole-pack decode; one real-iPad check |
| Size +9-12 MB (APK and web first load) | certain / low-medium | d1/d2 split; lazy per-grade packs; usage trimming; 24 kb/s parts as an option |
| Maintenance: every new maths template needs new parts recorded | certain / low | collect lists exactly what is missing; synth only makes new takes; CI fails rather than shipping silent device fallback |
| Carrier-cut method fails (cuts audible, pitch still falls) | medium (probe: 3 of 7 bad cuts per simple rule, all caught by the ear) / medium | a better cut point (the end of the unit's last word); seed retakes; acceptance checks; T1 comma takes as fallback; more phrase units; whole takes for the most frequent sentences |
| Loudness steps between short clips | medium / low | RMS normalisation on the voiced span; the ≤3 dB check |

---

## 9. Eight test lines for the listening prototype (spec item 8)

**Notation:**
- `‖` separates sentences (250 ms gap; 350 ms after a `:` sentence).
- `+` is a join inside a number (0 ms added).
- `~` is a word join (+30 ms).
- `,` is a comma join (+140 ms).
- `«…»` is a whole-sentence take (in `lines`).
- Areas are in brackets. All number ids are from hebrew-numbers.json, plus the new `pv:` phrases. Every unit is synthesised from its table IPA.

**1. Grade 1, question, word problem with an elliptic count** (g1.word L2, math.js:283-286; `N(b,'תפוחים')`)
- Screen: לדני היו 13 תפוחים. הוא נתן לחברים 5. כמה תפוחים נשארו לו?
- Said: **לדני היו שלושה עשר תפוחים. הוא נתן לחברים חמישה. כמה תפוחים נשארו לו?**
- Clips: `x|לדני היו`[m1] ~ `n|m:13|M`[d1] ~ `x|תפוחים.`[m1] ‖ `x|הוא נתן לחברים`[m1] ~ `n|m:5|F`[d1] ‖ «כמה תפוחים נשארו לו?»[m1, new]

**2. Grade 2, question, place value in the new wording** (g2.place L1, math.js:334)
- Screen: 6 מאות, 1 עשרות ו-6 אחדות. איזה מספר זה?
- Said: **שש מאות, עשרת אחת ושש אחדות. איזה מספר זה?**
- Clips: `n|pv:מאות:6|M`[d1] , `n|pv:עשרות:1|M`[d1] ~ `n|pv.u:אחדות:6|F`[d1] ‖ «איזה מספר זה?»[m1, new]

**3. Grade 2, answer** (its answer, after the 2nd miss)
- Screen: התשובה: 616
- Said: **התשובה: שש מאות ושש עשרה**
- Clips: «התשובה:»[c] ‖ `n|h:6|M`[d1] + `n|f.u:16|F`[d1]

**4. Grade 3, time** (g3.dur L1 question, math.js:646)
- Screen: השעה 7:55. כמה דקות נשארו עד 8:00?
- Said: **השעה שבע וחמישים וחמש דקות. כמה דקות נשארו עד שמונה?**
- Clips: `x|השעה`[m1] ~ `n|f:7|M`[d1] + `n|f.u:50|M`[d1] + `n|f.u:5|M`[d1] ~ `x|דקות.`[m2] ‖ `x|כמה דקות נשארו עד`[m3] ~ `n|f:8|F`[d1] (שמונה = *shmóne*, the feminine hour)

**5. Grade 4, a six-digit number** (g4.big L1 question, math.js:658)
- Screen: מהי ספרת הרבבות במספר 316,629?
- Said: **מהי ספרת הרבבות במספר שלוש מאות ושישה עשר אלף שש מאות עשרים ותשע?**
- Clips: `x|מהי ספרת הרבבות במספר`[m4] ~ `n|h:3|M`[d1] + `n|m.u:16|M`[d2] + `n|k:1|M`[d2] + `n|h:6|M`[d1] + `n|f:29|F`[d1]

**6. Grade 5, hint with a fraction and a mixed number** (g5.fracNL L3 hint, math.js:772)
- Screen: רמז: 3/2 שווה 1 1/2. מוצאים קודם את השלמים.
- Today's speech: "רמז: 3 חלקי 2 שווה 1 ו-1 חלקי 2 ."
- Said: **רמז: שלושה חצאים שווה אחת וחצי. מוצאים קודם את השלמים.**
- Clips: «רמז:»[c] ‖ `n|m:3|M`[d1] ~ `n|frn:2|M`[d2] ~ `x|שווה`[m1] ~ `n|f:1|M`[d1] + `n|fr.u:2|F`[d1] ‖ «מוצאים קודם את השלמים.»[m5, new]

**7. Grade 5, money** (g5.decAS L3 question, math.js:824)
- Screen: קנית משהו ב-12.30 ₪ ושילמת 20 ₪. כמה עודף תקבל?
- Said: **קנית משהו בשנים עשר שקלים ושלושים אגורות ושילמת עשרים שקלים. כמה עודף תקבל?**
- Clips: `x|קנית משהו`[m1] ~ `n|p.ב.m:12|M`[d1] ~ `x|שקלים`[m1] ~ `n|f.u:30|M`[d1] ~ `x|אגורות ושילמת`[m5] ~ `n|f:20|M`[d1] ~ `x|שקלים.`[m1] ‖ «כמה עודף תקבל?»[m1, new]

**8. Grade 6, decimal with a unit, π, and an answer** (g6.circle L3 worked example, math.js:947-949)
- Screen: קוטר המעגל 5 ס״מ. מה ההיקף? (π ≈ 3.14) התשובה: 15.7 ס״מ
- Said: **קוטר המעגל חמישה סנטימטרים. מה ההיקף? פאי שווה בערך לשלוש נקודה אחת ארבע. התשובה: חמש עשרה נקודה שבע סנטימטרים.**
- Clips: `x|קוטר המעגל`[m6] ~ `n|m:5|M`[d1] ~ `x|סנטימטרים.`[m1] ‖ «מה ההיקף?»[m6, new] ‖ «פאי שווה בערך לשלוש נקודה אחת ארבע.»[m6, fixed sentence] ‖ «התשובה:»[c] ‖ `n|f:15|M`[d1] ~ `n|w:נקודה|M`[d1] ~ `n|f:7|M`[d1] ~ `x|סנטימטרים.`[m1]

**Units in these 8 lines:**
- **25 distinct number takes:**
  - 19 M: m:13, pv:מאות:6, pv:עשרות:1, h:6, f:7, f.u:50, f.u:5, h:3, m.u:16, k:1, m:3, frn:2, f:1, p.ב.m:12, f.u:30, f:20, m:5, f:15, w:נקודה
  - 6 F: m:5, pv.u:אחדות:6, f.u:16, f:8, f:29, fr.u:2
- **14 fragments:**
  - 10 end mid-sentence, so they also need an M method: לדני היו, הוא נתן לחברים, השעה, כמה דקות נשארו עד, מהי ספרת הרבבות במספר, שווה, קנית משהו, שקלים, אגורות ושילמת, קוטר המעגל.
  - 4 end with their own punctuation: תפוחים., דקות., שקלים., סנטימטרים.
- **8 whole sentences**, 2 of them already recorded («רמז:», «התשובה:»).
- The prototype therefore needs about 90 syntheses: the M units twice (T1 and T2), plus the 8 whole-line references (T0). That is a few minutes of CPU.

### 9.1 How to run the prototype (next step)

For each line, render three versions to `mathvoice/proto/`:
- **T0, reference:** the whole said line synthesised as one utterance. This is what A would sound like: the ceiling.
- **T1:** F takes with ".", M takes with ",".
- **T2:** M takes cut from the carrier "<unit> כפול.", with the improved cut point, seed retakes and the acceptance checks of §5.2.

Join T1 and T2 with the exact rules of §4.2-4.3 (a Python port of `heJoin`). Then:
- run the turbo ear (and large-v3 on rank 2) on every rendered line;
- measure the join silences and loudness steps;
- give the owner a page or 24 files, in the order T0/T1/T2 per line, with the question: "which sounds like Robi, which sounds glued?".

**Decision rule:**
- Take T2 if the ear passes and the owner rates it close to T0.
- Otherwise take T1, and add phrase units for whatever sounded glued.
- Any line the owner still dislikes becomes a whole-take candidate.

---

## 10. Owner decisions (defaults in place)

| # | question | default |
|---|---|---|
| D1 | "1 עשרות" | **עשרת אחת** (screen keeps the digit) |
| D2 | ו/ב/ל/מ vowels | the Academy's u-/bi- (ושתיים u-shtáyim); one switch gives the everyday ve-/be- |
| D3 | decimals | digits one by one after נקודה |
| D4 | singular from 11 | only אחוז and גרם |
| D5 | clock minutes | "H ו-M דקות"; :45 is "רבע ל-" |
| D6 | fractions | by name for 2-10, מאיות/אלפיות, else חלקי |
| D7 | shva/tsha before מאות | normative shva/tsha |
| D8 (new) | decimal hours (g6.units "התשובה: 0.25 שעות") | "רבע שעה", "חצי שעה", "שלושה רבעי שעה", "שעה וחצי" instead of "אפס נקודה שתיים חמש שעות" |
| D9 (new) | read cmp and fields answers | not read (as today); proposals in §7 |
| D10 (new) | the device fallback gets the words, not the digits | **words** (one correct spoken form everywhere) |
| D11 (new) | size: 24 kb/s for parts | 32 kb/s until a listen says 24 is fine |

## Files

- `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/design.md`: this design.
- `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/design/a-size.js` → `logs/design-a-size.log`: the size of approach A.
- `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/design/inventory.js` → `logs/design-inventory.log`, `design/fragments-est.json`: the clip inventory estimate.
- `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/design/split.js` → `logs/design-split.log`: the d1/d2 split of the number clips.
- `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/design/carrier-probe.py` and `carrier-recut.py` → `logs/design-carrier.log`, `logs/design-carrier2.log`, `design/carrier/` (WAVs: `<id>.wav` = the take, `cut-<id>.wav` and `cut2-<id>.wav` = the cut M takes, `carrier.json` = the measurements): the mid-sentence take probe. Run with the venv's python and `-I`.

The repository was only read (git status clean). Nothing was published.
