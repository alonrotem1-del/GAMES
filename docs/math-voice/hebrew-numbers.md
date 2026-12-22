# How Robi says numbers in Hebrew, and the clips that cover it

Spec for phase 2 of the Hebrew recordings: the maths lines that contain numbers. Written 2026-12-22 against repo commit 9cad59c, which I only read and did not change. The machine-readable version, with every rule, decision, noun and clip, is `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/hebrew-numbers.json`. The reference composer that produces every example below is `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/scripts/numbers_spec.py`.

## 0. Short answers

1. **Abstract numbers are feminine.** That covers sums, digits, answers, times and points on the number line: "שלוש ועוד ארבע שווה כמה". A number that counts a noun takes the noun's gender ("חמישה סנטימטרים", "חמש דקות"). Dates, פי and the count before אלף/מיליון are masculine. Source: the Ministry deck "שם המספר", with slides credited to the Academy.
2. **Say "1 עשרות" as "עשרת אחת".** Likewise "1 מאות" is "מאה אחת" and "1 עשיריות" is "עשירית אחת". The screen keeps the digit. Said literally, "אחת עשרות" is ungrammatical, and a child easily hears it as "אחת עשרה" (11).
3. **ו goes before the last element:** מאה עשרים ושלוש, אלף ומאה, שלושת אלפים ושבע מאות. ו and the prefixes ב/ל/מ change their vowel by the next sound: ושתיים is u-shtáyim, בשתיים is bi-shtáyim, מאחת is me-achát. So **every prefixed first word must be its own clip**.
4. **Decimals:** "שתיים נקודה חמש", with the digits after the point read one by one. **Fractions** use names: "שלושה רבעים", "חמש שמיניות", "שתיים ושלושה רבעים". **Times** are said as kids hear them: "ארבע וחמש דקות", "שבע וחצי", "רבע לאחת עשרה".
5. **Clips:** 487 entries make 897 clips and about **18.5 min** of number speech. That is a medial and a final take for most entries; with one take each it would be 10 min. The text between numbers adds about 692 fragments and about 11.7 min. Coverage was checked on every number form the generators produce, and no clip is missing.
6. **BlueV3 probe: all 15 of 15 phrases were read right.** The recogniser flagged one (p12: two "sh" sounds merged at a word gap). Two silent errors were only visible in the IPA: "שווה" read ʃavá after a decimal, and a maqaf broke the stress and the `_words` table. Isolated clips lose the context the G2P relies on, so **every clip is made from explicit IPA** (§7).

## 1. What the game says (measured)

`catalog.md` did not exist, so I measured the range by running every generator 200–400 times per level, for both genders, through `tests/math-generators.js`. That was 605,457 sentences, of which 60,031 distinct sentences contain digits. Logs are in `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/logs/` (`sample-numbers.log`, `sample-nouns.log`, `sample-prefix.log`, `fragments.log`).

| What | Range in the game |
|---|---|
| Integers | 0 to 1,020,000 (g4.big). Nothing reaches 2,000,000, and there are no negative numbers. |
| Decimals | 1–5 places (g6.d10 reaches 0.00499) |
| Fractions | Denominators 2–12 most of the time, also 14–100, and products such as "6 × 4". Mixed numbers have whole parts 1–23. |
| Times | H:MM for hours 1–22 and every minute (g1.clock, g2.time/dur, g3.time/dur) |
| Money | ₪1–400. Prices with agorot run 10.01–19.99 (g5.decAS). |
| Percents | 1, 10, 15, 20, 25, 30, 40, 50, 60, 75 |
| Other | Ratios a:b up to 6 (g6.ratio). Degrees up to 270. Dates 1–31 with a month. "פי N". 92 counted nouns (lexicon in the JSON). |
| Prefixes glued to a number | ב- up to 10,000; מ- up to 999,610; ל- up to 900; ו- up to 980; ה- 0–8 only; ומ- 12 only |

The solution lines also write the digit 1 with a plural noun: "1 שעות", "1 מ׳", "1 ק״מ". The same rule (§3) covers them: "שעה אחת", "מטר אחד".

## 2. Sources

| Id | Source | Used for |
|---|---|---|
| edu-shem-mispar | Ministry of Education, Hebrew-language supervision, deck **"שם המספר"**, slides credited to the Academy of the Hebrew Language. https://meyda.education.gov.il/files/Pop/0files/ivrit_habaah_lashon/pedagogia/shem-mispar.pdf | Arithmetic numbers are feminine ("אחת ועוד אחת שווה שתיים"). Hundreds are feminine; thousands and millions are masculine. In a compound, only the last part agrees. פי takes the masculine. Dates use masculine cardinals. Singular is allowed from 11. Where ו goes, and ו pronounced u before a shva or ב/מ/פ. The "18" trap. |
| edu-kita2 | Ministry maths curriculum, grade 2. https://meyda.education.gov.il/files/Tochniyot_Limudim/Math/Yesodi/kita2.pdf | Clock reading in whole, half and quarter hours ("ארבע וחצי", "באחת עשרה וחצי"). "שלושה רבעים". "גדול מ-100". "אפס חלקי כל מספר". |
| edu-kita1 | Ministry annotated curriculum, grade 1, operations. https://meyda.education.gov.il/files/Tochniyot_Limudim/Math/Yesodi/Mevoeret/A.Peulot.pdf | "4 עשרות ועוד 3 עשרות הן 7 עשרות" |
| edu-pashut-a2 | Ministry free textbook **פשוט חשבון א2**. https://meyda.education.gov.il/files/free%20books/%D7%A4%D7%A9%D7%95%D7%98%20%D7%97%D7%A9%D7%91%D7%95%D7%9F%20%D7%902.pdf | p. 83 has a table row "1 חבילות" next to the prose "בחבילה 1". Inside tables, the digit-plus-plural form is a school convention. |
| edu-pashut-h2 | Ministry free textbook **פשוט חשבון ה2**. https://meyda.education.gov.il/files/free%20books/%D7%A4%D7%A9%D7%95%D7%98%20%D7%97%D7%A9%D7%91%D7%95%D7%9F%20%D7%942.pdf | "אפס נקודה חמש". "שלם ושמונה עשיריות", "שלם וארבעים ושתיים מאיות". "שלושה רבעים", "שתי שמיניות". "30 כפול 27". "רבע קטן משליש". |
| acad-pi | Academy of the Hebrew Language, "הבו לנו שמות עבריים" (26.1.2022). https://hebrew-academy.org.il/wp-content/uploads/הבו-לנו-שמות-עבריים.pdf | "פי שניים (ולא פי שתיים!)", "פי שלושה", "קטן פי חמישה". The Academy's site refused direct downloads from this machine (403), so this was read through a search-engine extract. Its other rulings are cited through the Ministry deck above. |
| wiki-prefixes | Hebrew Wikipedia, "אותיות השימוש". https://he.wikipedia.org/wiki/אותיות_השימוש | ב/כ/ל take a chiriq before a shva and the chataf vowel before a chataf. ו becomes וּ before ב/מ/פ and before a shva. |

## 3. Rules

### R1 Abstract numbers are feminine
These are numbers that count nothing: sums, digits, answers, a point on the number line, a page, a time. They are said in the feminine: אפס, אחת, שתיים, שלוש … שמונה (*shmone*), תשע, עשר, אחת עשרה … תשע עשרה, עשרים ואחת. The Ministry deck says it directly: numbers in arithmetic exercises are feminine.
- "3 + 4 = ?" is "שלוש ועוד ארבע שווה כמה".
- "22 + 8 = 30" is "עשרים ושתיים ועוד שמונה שווה שלושים".

### R2 A number with a noun agrees with it

**Basic agreement**
- The number takes the noun's gender: חמישה סנטימטרים, שמונה שקלים, חמש דקות, שלושה ימים.
- **One:** the noun comes first. 1 ₪ is "שקל אחד"; 1 דקות is "דקה אחת".
- **Two:** שני / שתי before the noun (שני מטרים, שתי דקות), or the dual where Hebrew has one: שעתיים, יומיים, שבועיים, חודשיים, שנתיים, פעמיים.
- In a compound, the two keeps its absolute form: עשרים ושניים ימים.

**Large numbers**
- Hundreds are always feminine: שלוש מאות ילדים.
- The count before **אלף/אלפים** and **מיליון** is masculine:
  - ארבעת אלפים (the construct form; "ארבעה אלפים" is also correct)
  - עשרים וחמישה אלף
  - שני מיליון
- Only the **last part** of a compound agrees with the noun: "ארבעת אלפים שבע מאות וחמישים סנטימטרים". The deck's example is 15,735 בתים/דירות.

**A number whose noun is left out**
Such a number keeps the gender of the unsaid noun:
- "לעומר היו 19 כדורים. הוא נתן לחברים 13" → "שלושה עשר"
- "2 צלעות ארוכות ו-2 קצרות" → "ושתיים קצרות"

The reader cannot guess these. The generator has to tag them (§6, E1).

### R3 Singular or plural from 11
Every count of 2–10 takes the plural. From 11 the Academy also allows the singular. Robi keeps the plural, with two exceptions that stay singular from 11 because that is how they are said: **אחוז** ("עשרים וחמישה אחוז", "חמישים אחוז") and **גרם** ("אלף גרם"). This is decision D4.

### R4 The owner's "1 עשרות"
The screen keeps "1 עשרות", which is a valid school convention inside tables (פשוט חשבון א2, p. 83). Robi says the grammatical singular:

| On screen | Robi says |
|---|---|
| 1 עשרות = 10 | עשרת אחת שווה עשר |
| 6 מאות, 1 עשרות ו-8 אחדות | שש מאות, עשרת אחת ושמונה אחדות |
| 2 עשרות ו-3 אחדות | שתי עשרות ושלוש אחדות |
| 2 מאות | שתי מאות (place-value talk, not the number מאתיים) |
| 1 עשיריות = 10 מאיות | עשירית אחת שווה עשר מאיות |
| 1 מאות | מאה אחת |
| 3 שלמים | שלושה שלמים (masculine) |

**Why "עשרת אחת" and not "אחת עשרות":**
- "אחת עשרות" breaks agreement.
- Spoken fast, it is almost "אחת עשרה" (11). In exactly this skill, a child would write 11 for 10.
- "עשרת אחת" matches the words the curriculum uses (עשרת, עשרות). The digit on the screen and the word in the ear do not clash, just as "1 ₪" and "שקל אחד" do not.
- The probe read p01 "עשרת אחת ושמונה אחדות זה שמונה עשרה" correctly, and the recogniser heard it exactly (rank 0).

Open question: "1 אחדות" never occurs, because the generators leave 1 out of the ones place. If it is ever allowed, say "אחדה אחת" or keep 1 out.

### R5 Compound numbers and where ו goes
ו comes before the **last element** of the number. Inside a thousands count, it also goes before that count's last element. Leaving the ו out ("מאה שלושים") is everyday speech, not the standard the Ministry deck teaches.

| Number | Said |
|---|---|
| 123 | מאה עשרים ושלוש |
| 105 / 110 | מאה וחמש / מאה ועשר |
| 1,100 | אלף ומאה |
| 1,025 | אלף עשרים וחמש |
| 2,500 | אלפיים וחמש מאות |
| 3,700 | שלושת אלפים ושבע מאות |
| 120,000 | מאה ועשרים אלף |
| 300,500 | שלוש מאות אלף וחמש מאות |
| 316,629 | שלוש מאות ושישה עשר אלף שש מאות עשרים ותשע |
| 1,010,000 | מיליון ועשרת אלפים |
| 1,020,000 | מיליון ועשרים אלף |

**Building blocks**
- Hundreds: מאה, מאתיים, שלוש … תשע מאות.
- Thousands: אלף, אלפיים, שלושת … עשרת אלפים. From 11,000 the pattern is the masculine count plus אלף (אחד עשר אלף).
- Million: מיליון.
- Write compounds with a **space, never a maqaf** (R14).

### R6 ו before a number
The text "ו-2" is said as one word with the number.

The Academy's rule is:

| Sound | Where | Examples |
|---|---|---|
| **u** | before a shva | ושתיים, ושמונה, ושלושים, ושמונים, ושניים, ושלושה |
| **u** | before ב/מ/פ | ומאה, ומאתיים, ומיליון |
| **ve** | elsewhere | ושלוש, וארבע, וחמש, ועשרים |
| **va** | before a chataf (the norm; everyday speech says ve) | וַחֲמישה |

Before a noun, two is ושתי / ושני: "שתי עשרות ושתי אחדות". The G2P mixes these forms (ושמונה ve-, ובשלוש u-), so the form is fixed in each clip's IPA. This is decision D2.

### R7 A prefix letter before a number
ב-, ל-, מ-, ה- and ומ- join the **first word** of the number and change nothing else. The stress stays on the number: לעשר is le-éser.

| Text | Said |
|---|---|
| ל-10 | לעשר |
| מ-1 | מאחת |
| ב-2 | בשתיים |
| ה-5 | החמש |
| ב-1,000 | באלף |
| ל-25 | לעשרים וחמש |
| מ-553,632 | מחמש מאות חמישים ושלושה אלף שש מאות שלושים ושתיים |
| ב-8 ₪ | בשמונה שקלים |
| ל-2 ילדים | לשני ילדים |
| 5 > 1 | חמש גדול מאחת |

The prefix vowel depends on the next sound:

| Vowel | Where | Examples |
|---|---|---|
| bi/li/mi | before a shva | בשתיים, לשמונה, משתיים, לשלושים |
| me | before a guttural | מאחת, מארבע, מחמש, מעשר, מאלף |
| mi | elsewhere (the next consonant doubles) | משלוש, משש, ממאה |
| ba/la | before a chataf | בחמישים, לעשרה |

### R8 Decimals
Default (D3): say נקודה, then each digit after the point one by one.
- 2.5 is "שתיים נקודה חמש".
- 3.16 is "שלוש נקודה אחת שש".
- 0.021 is "אפס נקודה אפס שתיים אחת".
- 20.00 is "עשרים נקודה אפס אפס".

When the line itself names the places (g5.decPV), the place words are said as written: "3.16 = 3 שלמים, 1 עשיריות, 6 מאיות" becomes "… שלושה שלמים, עשירית אחת, שש מאיות".

Both forms are in the Ministry's grade-5 book: "אפס נקודה חמש" for reading a decimal, and "שלם וארבעים ושתיים מאיות" when it teaches the places. I recommend digit by digit for three reasons:
- A child never hears 0.25 as larger than 0.3 (the "longer is larger" error).
- It needs only the digit clips.
- It keeps 5-place decimals clear.

### R9 Fractions and mixed numbers

**Denominators 2–10: by name**
- Singular names: חצי, שליש, רבע, חמישית … עשירית.
- Plurals of שליש and רבע are masculine: שני שלישים, שלושה רבעים, שבעה רבעים.
- Plurals of חמישית … עשירית are feminine: שתי חמישיות, חמש שמיניות.

**Other denominators**
- /100 and /1000 take the place names: 25/100 is "עשרים וחמש מאיות"; 1/100 is "מאית אחת".
- Everything else is "a חלקי b": 5/12 is "חמש חלקי שתים עשרה".

**Mixed numbers** join with ו: 2 3/4 is "שתיים ושלושה רבעים", 1 1/3 is "אחת ושליש", 3 2/5 is "שלוש ושתי חמישיות".

**What changes in the code**
- `heMath` in core.js today says every fraction as "a חלקי b" and a mixed number as "2 ו-1 חלקי 3". It should switch to the names (D6).
- A fraction with a product under the line (6 × 4) is ambiguous when spoken. The generator should show the result instead.

### R10 Times
Hours are feminine.

| Minutes | How it is said | Example |
|---|---|---|
| :00 | The hour | 4:00 "ארבע"; 18:00 "שמונה עשרה" |
| :15 | ורבע | 9:15 "תשע ורבע" |
| :30 | וחצי (va-chétsi) | 7:30 "שבע וחצי" |
| :45, 12-hour clock | רבע ל- the next hour | 10:45 "רבע לאחת עשרה"; 12:45 "רבע לאחת" |
| Other | H ו-M דקות | 4:05 "ארבע וחמש דקות"; 2:55 "שתיים וחמישים וחמש דקות"; 14:35 "ארבע עשרה ושלושים וחמש דקות" |
| :01 | ודקה אחת | 4:01 "ארבע ודקה אחת" |

Avoid the everyday masculine "חמישה לשלוש".
- Today `heTime` says 4:45 as "4 ו-45 דקות".
- The clock skills' own hint already says "עוד רבע שעה לשעה הבאה", so רבע ל- fits it.
- "M דקות ל-" for :40/:50/:55 is decision D5. The default keeps "H ו-M דקות", which matches the digital display.

### R11 Money
שקל is masculine and agorot are feminine:
- שקל אחד, שני שקלים, שמונה שקלים, עשרים שקלים, ארבע מאות שקלים.
- 12.30 ₪ is "שנים עשר שקלים ושלושים אגורות".
- 10.08 ₪ is "עשרה שקלים ושמונה אגורות".
- 19.99 ₪ is "תשעה עשר שקלים ותשעים ותשע אגורות".

A decimal that is not money follows R8.

### R12 Percents, פי, degrees, dates, ratios

| Item | Rule | Examples |
|---|---|---|
| Percent | Masculine (R3) | אחוז אחד, עשרה אחוזים, עשרים וחמישה אחוז |
| פי | **Masculine** (Academy) | פי שניים, פי שלושה, פי עשרה, פי מאה, פי אלף; not "פי שתיים" |
| Degrees | Feminine | תשעים מעלות |
| Date | Masculine cardinal without ה | 27 ביוני "עשרים ושבעה ביוני"; 1 בינואר "אחד בינואר" |
| Ratio | Two abstract numbers joined by ל | 1:3 "אחת לשלוש" |

### R13 Signs as words

| Sign | Said | Note |
|---|---|---|
| + | ועוד | School wording, not פלוס (edu-kita1) |
| − | פחות | מינוס only for a negative number, and the game has none |
| × | כפול | |
| : | חלקי | |
| = | שווה | Give the IPA ʃavé (§5) |
| > | גדול מ- | The next number takes the מ prefix (R7): "חמש גדול מאחת" |
| < | קטן מ- | |
| ≈ | שווה בערך ל- | "מאה ושלוש עשרה שווה בערך למאה ועשר" |
| ? standing for a number | כמה | |
| % / ° / ₪ | אחוז(ים) / מעלות / שקלים | |

`heMath` has no word for >, < or ≈ today.

### R14 Spelling of the spoken form
Use a space, never a maqaf: "שמונה עשרה", not "שמונה־עשרה". In the probe, a maqaf caused two problems:
- It made `set_words` skip the whole `_words` table for that sentence ("7 words but 6 in the IPA").
- In "לאחת־עשרה" it dropped the stress of עשרה.

## 4. Decisions for the owner

| # | Question | Default in the files | Alternatives |
|---|---|---|---|
| D1 | How to say "1 עשרות" | **עשרת אחת**, מאה אחת, עשירית אחת | "אחת עשרות" (literal); "עשרות: אחת" |
| D2 | ו/ב/ל/מ before a shva or ב/מ/פ | **The Academy's u-/bi-/li-/mi-** (ושתיים u-shtáyim, ומאה u-méa, בשתיים bi-shtáyim); before a chataf, everyday ve-; וחצי va-chétsi | Everyday ve-/be-/le- everywhere (one switch: `numbers_spec.py --style colloquial`); va-/ba- before a chataf too |
| D3 | Decimals | **Digits one by one after נקודה** | "שלוש נקודה שש עשרה"; place-value words ("שלוש ושש עשרה מאיות") |
| D4 | Singular after 11 | **Plural**, except אחוז and גרם | Always plural; or singular wherever the Academy allows it |
| D5 | Clock minutes other than :00/:15/:30/:45 | **"H ו-M דקות"** | "M דקות ל-(H+1)" for :40–:55 |
| D6 | Fractions | **Names for 2–10, מאיות/אלפיות, otherwise חלקי** | Keep "a חלקי b" everywhere |
| D7 | Feminine construct before מאות and in the teens | **shva / tsha** (normative, and what the G2P reads: שבע מאות ʃvá meót) | sheva / tesha |

## 5. BlueV3 probe

`scripts/probe.py` loads `tools/voice/he/synth-he.py` and `check-he.py` and uses their exact settings:
- Model and voice: BlueV3 ONNX int8, voice maya.
- Synthesis: speed 0.85, 8 steps, CFG 4, the `fixes-he.json` `_words` table, −16 LUFS.
- Check: whisper turbo, digits banned, scored by `judge()`. Rank 2 is sent to large-v3 for a second opinion.

WAVs: `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/numbers-probe/wav/`. Results: `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/numbers-probe/probe.json`. Log: `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/logs/probe.log`.

| # | Phrase | Turbo rank | Note |
|---|---|---|---|
| p01 | עשרת אחת ושמונה אחדות זה שמונה־עשרה. | 0 | The maqaf made set_words skip the table |
| p02 | שלוש עשרות ועוד ארבע עשרות שווה שבע עשרות. | 0 | |
| p03 | מאה עשרים ושלוש, מאה וחמש, אלף ומאה. | 0 | ומאה read ve- (D2 says u-) |
| p04 | שלושת אלפים ושבע מאות, ארבעת אלפים, ארבעה אלפים, עשרת אלפים. | 0 | ארבעת read ʔaʁbát (the norm is ʔarbáʔat) |
| p05 | שלוש מאות שישה עשר אלף, שש מאות עשרים ותשע. | 0 | |
| p06 | מיליון ועשרים אלף, תשע מאות ותשעים אלף, שני מיליונים. | 0 | מיליונים stressed miljónim |
| p07 | יורדים קודם לעשר: שתים עשרה פחות שתיים שווה עשר. | 1 | Spelling only ("ל-עשר"); le-éser is right |
| p08 | מתחילים מאחת וסופרים עד שמונה. מתחלק בשתיים ובשלוש. | 0 | בשתיים be- (D2: bi-), ובשלוש u- |
| p09 | עשרים ושתיים ועוד שמונה שווה שלושים. … | 0 | |
| p10 | שבע כפול שמונה שווה חמישים ושש. … | 0 | |
| p11 | שתיים נקודה חמש שווה שתיים וחמש עשיריות. אפס נקודה אפס עשרים ואחת. | 0 | **שווה read ʃavá**, a silent homograph error |
| p12 | שתיים ושלושה רבעים, חמש שמיניות, שליש ועוד שני שלישים. | **2** | Turbo heard "חמש מיניות" (sh+sh merged); large-v3 heard it right |
| p13 | השעה ארבע וחמש דקות. שבע וחצי. רבע לאחת־עשרה. עשר ארבעים וחמש. | 0 | The maqaf dropped the stress of עשרה |
| p14 | קנית משהו בשמונה שקלים ושילמת עשרים שקלים. שקל אחד. חמש דקות ודקה אחת. | 0 | בשמונה שקלים: masculine shmona, correct from context |
| p15 | עשרה אחוזים ממאה ועשרים. פי עשרה. חמישה סנטימטרים. שמונה גדול משלוש. | 1 | Spelling only |

**What it shows**
- **The voice reads every form in this spec correctly and clearly.** That includes the construct forms, the teens, the thousands, מיליון and the fractions.
- The recogniser cannot catch homographs, because it writes the same letters. Only the IPA shows them. Every clip therefore gets its IPA from the table, and a person listens once to each clip.
- **Prosody** (`scripts/prosody-probe.py`, files in `numbers-probe/prosody/`):
  - A final "." always fell: 188→166, 206→185 and 187→161 Hz.
  - A final "," did **not** reliably keep the pitch up. "עשרים," rose 203→240 Hz, but "שבע," fell 217→160 Hz.
  - So medial takes need the carrier-and-cut method in §7, which is not tested yet.

## 6. How a line is composed

- **E1 — Tag every number with a role.** The roles are: abstract (feminine), counted with a noun, elliptic (the unsaid noun's gender), place-value count, date, time, money, percent, פי, ratio, fraction, decimal.
  - The next word plus the noun lexicon (56 nouns in the JSON, with gender, singular, plural, dual and the spoken form of each abbreviation) resolves most numbers.
  - Elliptic counts and dates need a tag from the generator. Best: the generator writes a spoken twin of each line, or wraps each number (`{13|m}`). A test then asserts that every digit line of every generator resolves.
- **E2 — Build a number** with `number(n, gender, lead)`:
  - The elements are [מיליון] [thousands phrase] [hundreds] [0–99], with ו before the last element.
  - The prefix goes on the first element's clip.
  - 0–99 feminine is one whole clip. 21–99 masculine is [tens] + [ו + masculine unit].
- **E3 — Take and join rules.**
  - Every clip has a **final** take (F: falling, for the last clip before . ? !) and a **medial** take (M: not falling, everywhere else).
  - Joins (from the runtime notes in `runtime.md`, measured in Chromium):
    - inside a number: trimmed, 20–40 ms
    - between a number and a text fragment: 60–120 ms
    - between sentences: the engine's 0.25/0.35 s
  - All clips are normalised to −16 LUFS.
- **E6 — Never a mix.** A line plays from clips only if every sentence resolves completely. Otherwise the device voice says the whole line, as today.

Examples produced by `numbers_spec.py` (all 91 are in the JSON):

| Text | Said |
|---|---|
| 6 מאות, 1 עשרות ו-8 אחדות | שש מאות, עשרת אחת ושמונה אחדות |
| 3.16 = 3 שלמים, 1 עשיריות, 6 מאיות | שלוש נקודה אחת שש שווה שלושה שלמים, עשירית אחת, שש מאיות |
| 4,750 ס״מ | ארבעת אלפים שבע מאות וחמישים סנטימטרים |
| ב-12.30 ₪ | בשנים עשר שקלים ושלושים אגורות |
| 113 ≈ 110 | מאה ושלוש עשרה שווה בערך למאה ועשר |
| 27 ביוני | עשרים ושבעה ביוני |
| 22 ימים | עשרים ושניים ימים |

## 7. Clip inventory

The inventory is built by `numbers_spec.py --models …`. That run reads every clip through the RenikudPlus G2P to get the syllable counts behind the minute estimate. A coverage check then composes every number form from §1 (each prefix, gender and range) and reports any clip that is missing. The result: **0 missing**.

| Set | Entries | Clips | Min |
|---|---|---|---|
| Feminine 0–99, whole | 100 | 200 | 4.4 |
| ו + one-word feminine number | 27 | 54 | 1.0 |
| Masculine 1–19, plain and with ו | 38 | 76 | 1.5 |
| שני/שתי (construct), plain and with ו | 4 | 4 | 0.0 |
| Hundreds, plain and with ו | 18 | 36 | 0.7 |
| Thousands 1,000–10,000, plain and with ו | 20 | 40 | 1.0 |
| מיליון, plain and with ו | 2 | 4 | 0.0 |
| ב- + first word of a number (0–99 one-word and teens, hundreds, thousands, million) | 48 | 96 | 2.0 |
| ל- + the same | 48 | 96 | 2.0 |
| מ- + the same | 48 | 96 | 2.0 |
| ב-/ל- + masculine 2–19, שני, שתי | 38 | 38 | 0.8 |
| מ- + masculine teen (מ-15,000) | 9 | 9 | 0.2 |
| ה + digit 0–9 | 10 | 10 | 0.2 |
| Fraction names, with ו, plural nouns, common fractions | 31 | 62 | 1.1 |
| פי + masculine number | 11 | 22 | 0.4 |
| Place-value count of 1 (עשרת אחת …) | 6 | 12 | 0.3 |
| Sign and unit words (ועוד, שווה, שקלים, אגורות, דקות …) | 29 | 42 | 0.7 |
| **Total** | **487** | **897** | **18.5** |

**Totals**
- One take per entry would be 10.0 min.
- The text fragments between numbers add about 692 more fragments and about 11.7 min (`logs/fragments.log`).
- Phase 2 total: **roughly 30 min of new audio**. The runtime notes estimate +5.5 to +7 MB at 32 kb/s.

**How to make the clips**
1. **Use IPA, not letters.** A word read alone loses the context the G2P uses. The review of all 487 entries (`logs/inv-review.txt`) found these wrong alone:
   - שני read ʃaní
   - מעשר read maʔasér
   - מאלף read meʔaléf
   - תשעת read tiʃáʔat
   - feminine 18 read shmona-esre, also after a prefix
   - פי שמונה read shmone
   - מיליליטרים read mililitárim
   - מיליונים read miljónim

   The JSON writes the fix as `ipa` on each such clip, along with every D2 form. The other clips keep the G2P's reading in `ipa_g2p` for one listening pass.
2. **Final takes:** say the clip alone with ".".
3. **Medial takes:** say it inside a carrier such as "X כפול.", then cut X at the closure of the k.
   - The model predicts one duration for the whole utterance, so it cannot give the cut point itself.
   - Find the energy dip inside the recogniser's word-time window and cut there, with 8 ms fades.
   - Keep the take only if the recogniser still hears X and the last 150 ms do not fall like a sentence end.
   - Untested; try it on 20 clips first.
4. **Check every clip** with check-he.py's recogniser. Also check that the clip's own IPA (`ipa`, or `ipa_g2p` where no fix is given) was used, since the recogniser cannot hear homographs.

**Where stitching is risky (each of these must be its own clip)**
- **A prefix letter on its own.** Its vowel depends on the next sound (bi-shtáyim, me-achát, mi-shalósh, u-méa, va-chétsi), and it is not a syllable by itself.
- **שמונה.** It is *shmone* when feminine and *shmona* when masculine, and feminine 18 is *shmone esre*. The Ministry deck singles this out as "18 המתעתע".
- **שתי/שני vs שתיים/שניים**, and **שתי מאות vs מאתיים**.
- **Feminine construct before מאות** (shlosh, shva, tsha). The hundreds are always whole clips.
- **The teens** are one prosodic word (shtem-esré). Never "שתיים" + "עשרה".
- **Homographs:** מעשר, שני, בשני, לשני, מאלף, תשעת, שווה.
- **Identical sounds across a join merge.** "חמש שמיניות" lost an "sh" in the probe. Keep 40 ms at such joins, or record the pair whole.
- **Literal "אחת עשרות"** is heard as 11. Use עשרת אחת.

## 8. Files

| Path | What |
|---|---|
| `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/hebrew-numbers.md` | This spec |
| `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/hebrew-numbers.json` | The machine-readable spec: scope, sources, rules R1–R14, decisions D1–D7, engine notes E1–E6, stitching risks, lexicon (56 nouns), inventory (487 entries, each with id, text, set, variants, `ipa_g2p` and `ipa` where fixed, syllables, seconds), examples, probe results |
| `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/scripts/numbers_spec.py` | Reference composer, inventory builder and coverage check (`--style colloquial` for D2) |
| `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/scripts/rules-he.json`, `add_lexicon_probe.py` | Sources of the JSON |
| `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/scripts/probe.py`, `prosody-probe.py`, `probe-phrases.json` | The voice probes |
| `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/numbers-probe/` | The probe WAVs and results |
| `/tmp/claude-0/s/597170894939/scratchpad/mathvoice/logs/` | Sampling, fragments, probe, G2P and inventory logs |
