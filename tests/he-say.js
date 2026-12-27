/* The maths speech compiler (core.js heMath, docs/math-voice/plan.md design H): a maths line's screen HTML in, its Hebrew words and the clips
   they are made of out. Runs in the game page. Golden lines: the 91 examples of numbers_spec.py (with the owner's decisions: D1 "1 עשרות" is
   "אחת עשרות", no "רבע ל-"), the 8 prototype lines, the review's cases (money, decimals with a unit, times, the prefix on a noun, "האם"),
   homographs (שמונה, שני/שתי, שווה) by their clip ids, and lines with no digit, which keep today's words exactly.
   It also checks the Say's shape, that every number clip is in heNumVocab(), cleanHe and the N tag, and that sayHe gives a Say's words to the
   device voice.   Usage: node he-say.js   ("he say ok" at the end) */
const path = require('path');
const { chromium } = require('playwright');
const fs = require('fs'), ROBI = path.join(__dirname, '..', 'robi');
const GAME = 'file://' + path.join(ROBI, 'index.html');
// every text the voice was given (tools/voice/he), and the game's files with a lookbehind pattern
const PHRASES = JSON.parse(fs.readFileSync(path.join(ROBI, '..', 'tools', 'voice', 'he', 'phrases-he.json'), 'utf8')), VOICE_TEXTS = Object.keys(PHRASES).concat(Object.values(PHRASES).map(x => x.input).filter(x => typeof x === 'string'));
const LOOKBEHIND = fs.readdirSync(ROBI).filter(f => f.endsWith('.js') && /\(\?<[=!]/.test(fs.readFileSync(path.join(ROBI, f), 'utf8')));

const FR = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const MX = (w, a, b) => `<span class="mx" dir="ltr"><span class="mw">${w}</span>${FR(a, b)}</span>`;
const XP = s => `<span class="ex" dir="ltr">${s.replace(/\?/g, '<span class="qb">?</span>')}</span>`;
const N = (n, of) => `<span class="n" data-of="${of}">${n}</span>`;

// [screen HTML, the words said, (optional) clips that must be in the line's u, in order]
const GOLD = [
  // numbers_spec.py EXAMPLES (91), adapted to the owner's decisions
  [XP('3 + 4 = ?'), 'שלוש ועוד ארבע שווה כמה?', ['n|f:3|M', 'n|w:ועוד|M', 'n|f:4|M', 'n|w:שווה|M', 'n|w:כמה|F']],
  [XP('22 + 8 = 30'), 'עשרים ושתיים ועוד שמונה שווה שלושים', ['n|f:22|M', 'n|w:ועוד|M', 'n|f:8|M', 'n|w:שווה|M', 'n|f:30|F']],
  ['123', 'מאה עשרים ושלוש', ['n|h:1|M', 'n|f:23|F']], ['105', 'מאה וחמש', ['n|h:1|M', 'n|f.u:5|F']], ['110', 'מאה ועשר'], ['1,100', 'אלף ומאה'],
  ['2,500', 'אלפיים וחמש מאות'], ['3,700', 'שלושת אלפים ושבע מאות'], ['1,025', 'אלף עשרים וחמש'],
  ['15,735', 'חמישה עשר אלף שבע מאות שלושים וחמש', ['n|m:15|M', 'n|k:1|M', 'n|h:7|M', 'n|f:35|F']], ['120,000', 'מאה ועשרים אלף'],
  ['316,629', 'שלוש מאות ושישה עשר אלף שש מאות עשרים ותשע', ['n|h:3|M', 'n|m.u:16|M', 'n|k:1|M', 'n|h:6|M', 'n|f:29|F']], ['300,500', 'שלוש מאות אלף וחמש מאות'],
  ['990,000', 'תשע מאות ותשעים אלף'], ['1,010,000', 'מיליון ועשרת אלפים', ['n|mil|M', 'n|k.u:10|F']], ['1,020,000', 'מיליון ועשרים אלף'],
  ['ל-10', 'לעשר', ['n|p.ל:10|F']], ['מ-1', 'מאחת'], ['ב-2', 'בשתיים'], ['ה-5', 'החמש', ['n|p.ה:5|F']], ['ו-2', 'ושתיים', ['n|f.u:2|F']], ['ו-8', 'ושמונה'],
  ['מ-553,632', 'מחמש מאות חמישים ושלושה אלף שש מאות שלושים ושתיים', ['n|p.מ:h5|M']], ['ב-1,000', 'באלף', ['n|p.ב:k1|F']], ['ל-25', 'לעשרים וחמש', ['n|p.ל:20|M', 'n|f.u:5|F']],
  ['1 עשרות', 'אחת עשרות', ['n|pv:עשרות:1|F']],
  ['2 עשרות ו-3 אחדות', 'שתי עשרות ושלוש אחדות', ['n|pv:עשרות:2|M', 'n|pv.u:אחדות:3|F']],
  ['6 מאות, 1 עשרות ו-8 אחדות', 'שש מאות, אחת עשרות ושמונה אחדות', ['n|pv:מאות:6|M', ',', 'n|pv:עשרות:1|M', 'n|pv.u:אחדות:8|F']],
  ['3.16 = 3 שלמים, 1 עשיריות, 6 מאיות', 'שלוש נקודה אחת שש שווה שלושה שלמים, אחת עשיריות, שש מאיות', ['n|f:6|M', 'n|w:שווה|M', 'n|pv:שלמים:3|M', ',', 'n|f:1|M', 'x|עשיריות,', 'n|f:6|M', 'x|מאיות']],
  ['2.5', 'שתיים נקודה חמש', ['n|f:2|M', 'n|w:נקודה|M', 'n|f:5|F']], ['0.021', 'אפס נקודה אפס שתיים אחת'], ['47.5', 'ארבעים ושבע נקודה חמש'],
  [FR(1, 2), 'חצי', ['n|fr:2|F']], [FR(3, 4), 'שלושה רבעים', ['n|fr:3/4|F']], [FR(5, 8), 'חמש שמיניות', ['n|f:5|M', 'n|frn:8|F']], [FR(2, 6), 'שתי שישיות', ['n|c:שתי|M']],
  [FR(7, 4), 'שבעה רבעים', ['n|m:7|M', 'n|frn:4|F']], [FR(5, 12), 'חמש חלקי שתים עשרה', ['n|w:חלקי|M']],
  [MX(2, 3, 4), 'שתיים ושלושה רבעים', ['n|f:2|M', 'n|fr.u:3/4|F']], [MX(1, 1, 3), 'אחת ושליש', ['n|fr.u:3|F']], [MX(3, 2, 5), 'שלוש ושתי חמישיות', ['n|c.u:שתי|M', 'n|frn:5|F']],
  ['השעה 4:00', 'השעה ארבע'], ['השעה 4:05', 'השעה ארבע וחמש דקות', ['n|f:4|M', 'n|f.u:5|M', 'x|דקות']], ['השעה 7:30', 'השעה שבע וחצי', ['n|fr.u:2|F']],
  ['השעה 9:15', 'השעה תשע ורבע', ['n|fr.u:4|F']], ['השעה 10:45', 'השעה עשר וארבעים וחמש דקות'], ['השעה 12:45', 'השעה שתים עשרה וארבעים וחמש דקות'],
  ['השעה 2:55', 'השעה שתיים וחמישים וחמש דקות'], ['השעה 14:35', 'השעה ארבע עשרה ושלושים וחמש דקות'], ['השעה 18:00', 'השעה שמונה עשרה'],
  ['8 ₪', 'שמונה שקלים', ['n|m:8|M', 'x|שקלים']], ['1 ₪', 'שקל אחד', ['x|שקל', 'n|m:1|F']], ['2 ₪', 'שני שקלים', ['n|c:שני|M']], ['ב-8 ₪', 'בשמונה שקלים', ['n|p.ב.m:8|M']],
  ['20 ₪', 'עשרים שקלים'], ['12.30 ₪', 'שנים עשר שקלים ושלושים אגורות', ['n|m:12|M', 'x|שקלים', 'n|f.u:30|M', 'x|אגורות']],
  ['10.08 ₪', 'עשרה שקלים ושמונה אגורות', ['n|f.u:8|M']], ['19.99 ₪', 'תשעה עשר שקלים ותשעים ותשע אגורות', ['n|f.u:90|M', 'n|f.u:9|M']],
  ['ב-12.30 ₪', 'בשנים עשר שקלים ושלושים אגורות', ['n|p.ב.m:12|M']],
  [FR(25, 100), 'עשרים וחמש מאיות'], [FR(1, 100), 'מאית אחת'], ['20.00', 'עשרים נקודה אפס אפס'],
  ['10%', 'עשרה אחוזים'], ['25%', 'עשרים וחמישה אחוז'], ['50%', 'חמישים אחוז'], ['1%', 'אחוז אחד'],
  ['פי 2', 'פי שניים', ['n|pi:2|F']], ['פי 10', 'פי עשרה'], ['פי 1,000', 'פי אלף', ['n|pi:1000|F']],
  ['5 ס״מ', 'חמישה סנטימטרים'], ['1 ס״מ', 'סנטימטר אחד'], ['4,750 ס״מ', 'ארבעת אלפים שבע מאות וחמישים סנטימטרים'], ['1,000 גרם', 'אלף גרם'],
  ['2 דקות', 'שתי דקות', ['n|c:שתי|M']], ['1 דקות', 'דקה אחת', ['x|דקה', 'n|f:1|F']], ['5 דקות', 'חמש דקות'], ['2 שעות', 'שעתיים'], ['3 ימים', 'שלושה ימים'],
  ['22 ימים', 'עשרים ושניים ימים'], ['2 פעמים', 'פעמיים'], ['ל-2 ילדים', 'לשני ילדים', ['n|p.ל.m:2|M']], ['ל-10 ילדים', 'לעשרה ילדים', ['n|p.ל.m:10|M']],
  ['25,000 דירות', 'עשרים וחמישה אלף דירות'], ['27 ביוני', 'עשרים ושבעה ביוני', ['n|f:20|M', 'n|m.u:7|M', 'x|ביוני']], ['1 בינואר', 'אחד בינואר'],
  ['90°', 'תשעים מעלות'], ['היחס 1:3', 'היחס אחת לשלוש', ['n|f:1|M', 'n|p.ל:3|F']],
  [XP('5 &gt; 1'), 'חמש גדול מאחת', ['n|w:גדול|M', 'n|p.מ:1|F']], [XP('9 &lt; 10'), 'תשע קטן מעשר', ['n|w:קטן|M', 'n|p.מ:10|F']], [XP('113 ≈ 110'), 'מאה ושלוש עשרה שווה בערך למאה ועשר', ['n|w:בערך|M', 'n|p.ל:h1|M']],
  [`לעומר היו 19 כדורים. הוא נתן לחברים ${N(13, 'כדורים')}.`, 'לעומר היו תשעה עשר כדורים. הוא נתן לחברים שלושה עשר.', ['n|m:13|F']],
  // the 8 prototype lines (prototype.md), with D1
  [`לדני היו 13 תפוחים. הוא נתן לחברים ${N(5, 'תפוחים')}. כמה תפוחים נשארו לו?`, 'לדני היו שלושה עשר תפוחים. הוא נתן לחברים חמישה. כמה תפוחים נשארו לו?', ['x|לדני היו', 'n|m:13|M', 'x|תפוחים.']],
  ['6 מאות, 1 עשרות ו-6 אחדות. איזה מספר זה?', 'שש מאות, אחת עשרות ושש אחדות. איזה מספר זה?', ['n|pv:מאות:6|M', ',', 'n|pv:עשרות:1|M', 'n|pv.u:אחדות:6|F']],
  ['התשובה: 616', 'התשובה: שש מאות ושש עשרה', ['n|h:6|M', 'n|f.u:16|F']],
  ['השעה 7:55. כמה דקות נשארו עד 8:00?', 'השעה שבע וחמישים וחמש דקות. כמה דקות נשארו עד שמונה?', ['n|w:כמה|M', 'x|דקות נשארו עד', 'n|f:8|F']],
  ['מהי ספרת הרבבות במספר 316,629?', 'מהי ספרת הרבבות במספר שלוש מאות ושישה עשר אלף שש מאות עשרים ותשע?'],
  [`<b>💡 רמז:</b> ${FR(3, 2)} = ${MX(1, 1, 2)}. מוצאים קודם את השלמים.`, 'רמז: שלושה חצאים שווה אחת וחצי. מוצאים קודם את השלמים.', ['n|m:3|M', 'n|frn:2|M', 'n|w:שווה|M', 'n|f:1|M', 'n|fr.u:2|F']],
  ['קנית משהו ב-12.30 ₪ ושילמת 20 ₪. כמה עודף תקבל?', 'קנית משהו בשנים עשר שקלים ושלושים אגורות ושילמת עשרים שקלים. כמה עודף תקבל?', ['x|קנית משהו', 'n|p.ב.m:12|M', 'x|שקלים', 'n|f.u:30|M', 'x|אגורות ושילמת', 'n|f:20|M', 'x|שקלים.']],
  ['קוטר המעגל 6 ס״מ. מה ההיקף? (π ≈ 3.14) התשובה: 18.84 ס״מ', 'קוטר המעגל שישה סנטימטרים. מה ההיקף? פאי שווה בערך לשלוש נקודה אחת ארבע. התשובה: שמונה עשרה נקודה שמונה ארבע סנטימטרים', ['n|w:פאי|M', 'n|w:שווה|M', 'n|w:בערך|M', 'n|p.ל:3|M']],
  // the review's cases (critique.json)
  ['7.7 ₪', 'שבעה שקלים ושבעים אגורות'], ['0.05 ₪', 'חמש אגורות'], ['1.01 ₪', 'שקל אחד ואגורה אחת', ['x|שקל', 'n|m:1|M', 'x|ואגורה', 'n|f:1|F']],
  ['10.1 ₪', 'עשרה שקלים ועשר אגורות'], ['התשובה: 19.99 ₪', 'התשובה: תשעה עשר שקלים ותשעים ותשע אגורות'], ['0.50 ₪', 'חמישים אגורות'], ['20.00 ₪', 'עשרים שקלים'],
  ['3.02 ₪', 'שלושה שקלים ושתי אגורות', ['n|c.u:שתי|M']], ['0 ₪', 'אפס שקלים'],
  ['2.5 ק״מ', 'שתיים נקודה חמש קילומטרים'], ['1.5 ליטר', 'אחת נקודה חמש ליטרים'], ['התשובה: 6.28 ס״מ', 'התשובה: שש נקודה שתיים שמונה סנטימטרים'],
  ['השעה 7:45. כמה דקות נשארו עד 8:00?', 'השעה שבע וארבעים וחמש דקות. כמה דקות נשארו עד שמונה?', ['n|f:7|M', 'n|f.u:40|M', 'n|f.u:5|M', 'x|דקות.']],
  ['ההפסקה התחילה ב-9:30 ונגמרה ב-9:45. כמה דקות נמשכה ההפסקה?', 'ההפסקה התחילה בתשע וחצי ונגמרה בתשע וארבעים וחמש דקות. כמה דקות נמשכה ההפסקה?', ['n|p.ב:9|M', 'n|fr.u:2|M']],
  ['השעה 4:01', 'השעה ארבע ודקה אחת'],
  ['1 מ׳ ו-1 ס״מ. כמה ס״מ זה?', 'מטר אחד וסנטימטר אחד. כמה ס״מ זה?', ['x|מטר', 'n|m:1|M', 'x|וסנטימטר', 'n|m:1|F']],
  ['קנית משהו ב-1 ₪ ושילמת 10 ₪. כמה עודף תקבל?', 'קנית משהו בשקל אחד ושילמת עשרה שקלים. כמה עודף תקבל?', ['x|קנית משהו בשקל', 'n|m:1|M', 'x|ושילמת']],
  ['<b>💡 רמז:</b> סופרים עד 12, ואחר כך ממשיכים: מ-8 עד 12, ומ-12 עד 1.', 'רמז: סופרים עד שתים עשרה, ואחר כך ממשיכים: משמונה עד שתים עשרה, ומשתים עשרה עד אחת.', ['n|p.ומ:12|M']],
  ['האם 345 מתחלק ב-3?', 'האם שלוש מאות ארבעים וחמש מתחלק בשלוש?', ['x|האם', 'n|h:3|M', 'n|f:45|M', 'x|מתחלק', 'n|p.ב:3|Q']],
  ['האם 10 מתחלק ב-2 בלי שארית?', 'האם עשר מתחלק בשתיים בלי שארית?', ['n|p.ב:2|M', 'x|בלי שארית?']],
  [`<b>💡 רמז:</b> כל שלם = ${FR(2, 2)}. 2 שלמים = ${FR(4, 2)}. מוסיפים עוד 1.`, 'רמז: כל שלם שווה שני חצאים. שני שלמים שווה ארבעה חצאים. מוסיפים עוד אחת.', ['n|pv:שלמים:2|M', 'n|w:שווה|M', 'n|m:4|M', 'n|frn:2|F']],
  [`<b>💡 רמז:</b> כל שלם = ${FR(5, 5)}. 3 שלמים = ${FR(15, 5)}. מוסיפים עוד 2.`, 'רמז: כל שלם שווה חמש חמישיות. שלושה שלמים שווה חמש עשרה חמישיות. מוסיפים עוד שתיים.', ['n|pv:שלמים:3|M', 'n|f:15|M', 'n|frn:5|F']],
  [`<b>💡 רמז:</b> כל שלם = ${FR(4, 4)}. שלם אחד = ${FR(4, 4)}. מוסיפים עוד 3.`, 'רמז: כל שלם שווה ארבעה רבעים. שלם אחד שווה ארבעה רבעים. מוסיפים עוד שלוש.', ['x|שלם אחד']],
  ['<b>💡 רמז:</b> "פחות" — מחסירים 8 מ-48.', 'רמז: "פחות" — מחסירים שמונה מארבעים ושמונה.', ['n|w:פחות|M', ',', 'x|מחסירים', 'n|f:8|M', 'n|p.מ:40|M', 'n|f.u:8|F']],
  ['<b>💡 רמז:</b> 13 : 6. מה הכפולה של 6 הכי קרובה ל-13 (בלי לעבור)?', 'רמז: שלוש עשרה חלקי שש. מה הכפולה של שש הכי קרובה לשלוש עשרה (בלי לעבור)?', ['n|p.ל:13|M', ',', 'x|בלי לעבור?']],
  ['מה היקף המעגל? (π ≈ 3.14)', 'מה היקף המעגל? פאי שווה בערך לשלוש נקודה אחת ארבע.'],
  [`💡 אלפים: ${XP('1 + 1 + 1 = ?')} (ה-1 שהעברנו)`, 'אלפים: אחת ועוד אחת ועוד אחת שווה כמה? האחת שהעברנו.', ['n|p.ה:1|M', 'x|שהעברנו.']],
  ['1 דונם = כמה מ״ר?', 'דונם אחד שווה כמה מטרים רבועים?', ['x|דונם', 'n|m:1|M', 'n|w:שווה|M', 'n|w:כמה|M', 'x|מטרים רבועים?']],
  ['1 דצ״מ = 10 ס״מ', 'דצימטר אחד שווה עשרה סנטימטרים'], ['1 דצמ״ר = 100 סמ״ר', 'דצימטר רבוע אחד שווה מאה סנטימטרים רבועים'],
  ['מחלקים 12 ביחס 1:2:3. כמה מקבל החלק הקטן?', 'מחלקים שתים עשרה ביחס אחת לשתיים לשלוש. כמה מקבל החלק הקטן?', ['n|f:1|M', 'n|p.ל:2|M', 'n|p.ל:3|F']],
  ['היום 26 בינואר. בינואר יש 31 ימים.', 'היום עשרים ושישה בינואר. בינואר יש שלושים ואחד ימים.', ['n|m.u:6|M', 'x|בינואר.', 'n|f:30|M', 'n|m.u:1|M']],
  ['התשובה: 1 בפברואר', 'התשובה: אחד בפברואר', ['n|m:1|M', 'x|בפברואר']],
  ['כמה זה 25% מ-60?', 'כמה זה עשרים וחמישה אחוז משישים?'], [`כמה זה ${FR(3, 4)} מ-12?`, 'כמה זה שלושה רבעים משתים עשרה?'],
  [`<b>💡 רמז:</b> כמה פעמים ${FR(1, 4)} נכנס ב-${FR(1, 2)}?`, 'רמז: כמה פעמים רבע נכנס בחצי?', ['n|fr:4|M', 'x|נכנס', 'n|p.ב:fr2|F']],
  ['במשולש שווה שוקיים כל שוק 5 ס״מ, והבסיס 2 ס״מ. מה ההיקף?', 'במשולש שווה שוקיים כל שוק חמישה סנטימטרים, והבסיס שני סנטימטרים. מה ההיקף?', ['x|במשולש שווה שוקיים כל שוק']],
  ['במשולש יש זווית של 20° וזווית של 20°.', 'במשולש יש זווית של עשרים מעלות וזווית של עשרים מעלות.'],
  ['1.5 שעות = כמה דקות?', 'שעה וחצי שווה כמה דקות?', ['x|שעה', 'n|fr.u:2|M']], ['0.25 שעות', 'רבע שעה', ['n|fr:4|M', 'x|שעה']], ['0.5 שעות', 'חצי שעה'],
  ['0.75 שעות', 'שלושה רבעי שעה', ['n|fr.c:3/4|M', 'x|שעה']], ['2.25 שעות', 'שעתיים ורבע'], ['3.5 שעות', 'שלוש שעות וחצי'], ['1.2 שעות', 'אחת נקודה שתיים שעות'],
  ['היקף = 2 × π × רדיוס.', 'היקף שווה שתיים כפול פאי כפול רדיוס.', ['n|w:שווה|M', 'n|f:2|M', 'n|w:כפול|M', 'n|w:פאי|M']],
  [`<b>💡 רמז:</b> חושבים בכפל: ${XP('? × 4 = 12')}.`, 'רמז: חושבים בכפל: כמה כפול ארבע שווה שתים עשרה.', ['n|w:כמה|M', 'n|w:כפול|M']],
  [`💡 אחדות: ${XP('2 × 5 = ?')} אחדות כותבים, עשרות מעבירים.`, 'אחדות: שתיים כפול חמש שווה כמה? אחדות כותבים, עשרות מעבירים.'],
  ['ב-2 שעות', 'בשעתיים'], ['ב-1 ס״מ', 'בסנטימטר אחד'], ['1,234,567', 'מיליון מאתיים שלושים וארבעה אלף חמש מאות שישים ושבע'],
  ['1,999,999', 'מיליון תשע מאות תשעים ותשעה אלף תשע מאות תשעים ותשע'], ['0', 'אפס'], ['3.14159', 'שלוש נקודה אחת ארבע אחת חמש תשע'],
  // homographs: the clip id, not the letters
  ['8 תפוחים', 'שמונה תפוחים', ['n|m:8|M']], ['8 מדבקות', 'שמונה מדבקות', ['n|f:8|M']], ['ל-8 ילדים', 'לשמונה ילדים', ['n|p.ל.m:8|M']], ['ל-8', 'לשמונה', ['n|p.ל:8|F']],
  ['2 ס״מ', 'שני סנטימטרים', ['n|c:שני|M']], ['2 עוגיות', 'שתי עוגיות', ['n|c:שתי|M']], ['18 ימים', 'שמונה עשר ימים', ['n|m:18|M']], ['18 שעות', 'שמונה עשרה שעות', ['n|f:18|M']],
  [XP('5 = 5'), 'חמש שווה חמש', ['n|w:שווה|M']], ['5 שווה 5', 'חמש שווה חמש', ['n|w:שווה|M']],
  ['במשולש שווה צלעות כל צלע 4 ס״מ.', 'במשולש שווה צלעות כל צלע ארבעה סנטימטרים.', ['x|במשולש שווה צלעות כל צלע']],
  [`ולמאיה יש ${N(2, 'מדבקות')}.`, 'ולמאיה יש שתיים.', ['n|f:2|F']], [`פי 5 מ-${N(3, 'בנים')}`, 'פי חמישה משלושה', ['n|pi:5|M', 'n|p.מ.m:3|F']],
  [`פי 2 מ-${N(1, 'בנים')}`, 'פי שניים מאחד', ['n|p.מ.m:1|F']], [`ל-${N(2, 'ילדים')}`, 'לשניים', ['n|p.ל.m:2abs|F']],
  // the second review (wording and code): a pause where two numbers or "אחת" and a number would run into one number (g2.as100 L2 hint,
  // g3.area L3, g4.rect L3, g2.mul L1 hint), a unit named alone in the singular (g5.area L3 hints), :02, a bracket before a sign
  ['<b>💡 רמז:</b> מפרקים את 37 לעשרות ואחדות: 30 ו-7.', 'רמז: מפרקים את שלושים ושבע לעשרות ואחדות: שלושים, ושבע.', ['n|f:37|M', 'x|לעשרות ואחדות:', 'n|f:30|M', ',', 'n|f.u:7|F']],
  ['<b>💡 רמז:</b> מפרקים את 66 לעשרות ואחדות: 60 ו-6.', 'רמז: מפרקים את שישים ושש לעשרות ואחדות: שישים, ושש.', ['n|f:60|M', ',', 'n|f.u:6|F']],
  ['2 עשרות ו-3 אחדות', 'שתי עשרות ושלוש אחדות', ['n|pv:עשרות:2|M', 'n|pv.u:אחדות:3|F']], ['5 ו-7', 'חמש, ושבע', ['n|f:5|M', ',', 'n|f.u:7|F']],
  ['שטח מלבן הוא 90 סמ״ר, ואורך צלע אחת 10 ס״מ. מה אורך הצלע השנייה?', 'שטח מלבן הוא תשעים סנטימטרים רבועים, ואורך צלע אחת, עשרה סנטימטרים. מה אורך הצלע השנייה?', ['x|סנטימטרים רבועים, ואורך צלע אחת,', 'n|m:10|M', 'x|סנטימטרים.']],
  ['היקף מלבן 28 ס״מ, ואורך צלע אחת 10 ס״מ. מה השטח?', 'היקף מלבן עשרים ושמונה סנטימטרים, ואורך צלע אחת, עשרה סנטימטרים. מה השטח?', ['x|סנטימטרים, ואורך צלע אחת,', 'n|m:10|M']],
  ['היקף מלבן 30 ס״מ, ואורך צלע אחת 11 ס״מ. מה השטח?', 'היקף מלבן שלושים סנטימטרים, ואורך צלע אחת, אחד עשר סנטימטרים. מה השטח?'],
  ['<b>💡 רמז:</b> כפל הוא חיבור חוזר: פעם אחת 10. אפשר לספור בקפיצות של 10.', 'רמז: כפל הוא חיבור חוזר: פעם אחת, עשר. אפשר לספור בקפיצות של עשר.', ['x|פעם אחת,', 'n|f:10|F']],
  ['<b>💡 רמז:</b> הקטע מ-0 עד 1 מחולק ל-4 חלקים שווים. סופרים חלק אחד מ-0.', 'רמז: הקטע מאפס עד אחת מחולק לארבעה חלקים שווים. סופרים חלק אחד מאפס.', ['x|סופרים חלק אחד', 'n|p.מ:0|F']],
  ['<b>💡 רמז:</b> מטר = 100 ס״מ, אז מ״ר = 100 × 100 סמ״ר.', 'רמז: מטר שווה מאה סנטימטרים, אז מטר רבוע שווה מאה כפול מאה סנטימטרים רבועים.', ['x|סנטימטרים, אז מטר רבוע', 'n|w:שווה|M']],
  ['<b>💡 רמז:</b> דצ״מ = 10 ס״מ, אז דצמ״ר = 10 × 10 סמ״ר.', 'רמז: דצימטר שווה עשרה סנטימטרים, אז דצימטר רבוע שווה עשר כפול עשרה סנטימטרים רבועים.', ['x|דצימטר', 'n|w:שווה|M', 'n|m:10|M', 'x|סנטימטרים, אז דצימטר רבוע']],
  ['<b>💡 רמז:</b> דונם הוא 1,000 מ״ר.', 'רמז: דונם הוא אלף מטרים רבועים.'], ['2 ק״מ = כמה מ׳?', 'שני קילומטרים שווה כמה מטרים?', ['x|מטרים?']],
  ['3 ס״מ = כמה מ״מ?', 'שלושה סנטימטרים שווה כמה מילימטרים?'],
  ['השעה 10:02.', 'השעה עשר ושתי דקות.', ['n|f:10|M', 'n|c.u:שתי|M', 'x|דקות.']], ['השעה 6:42', 'השעה שש וארבעים ושתיים דקות', ['n|f.u:40|M', 'n|f.u:2|M']],
  [XP('(5 + 3) × 2 = ?'), '(חמש ועוד שלוש) כפול שתיים שווה כמה?', ['n|f:5|M', 'n|w:ועוד|M', 'n|f:3|M', ',', 'n|w:כפול|M', 'n|f:2|M', 'n|w:שווה|M', 'n|w:כמה|F']],
  [XP('(2 + 3) × 4 = 20'), '(שתיים ועוד שלוש) כפול ארבע שווה עשרים', ['n|f:3|M', ',', 'n|w:כפול|M', 'n|f:20|F']],
];
// answers (math.js mathAnsSay, mathExSay): a whole number that counts the question's noun is said in its gender, as the counts in the question;
// [problem, the answer said, the worked example said]
const ANS = [
  [{ type:'num', q:`לדני יש 2 עפרונות. הוא קיבל עוד ${N(5, 'עפרונות')}. כמה עפרונות יש לדני עכשיו?`, ans:7 }, 'התשובה: שבעה',
    'לדני יש שני עפרונות. הוא קיבל עוד חמישה. כמה עפרונות יש לדני עכשיו? התשובה: שבעה'],
  [{ type:'num', q:`לאלה היו 10 כדורים. אחרי שקיבלה עוד, יש לה ${N(16, 'כדורים')}. כמה היא קיבלה?`, ans:6, of:'כדורים' }, 'התשובה: שישה',
    'לאלה היו עשרה כדורים. אחרי שקיבלה עוד, יש לה שישה עשר. כמה היא קיבלה? התשובה: שישה'],
  [{ type:'num', q:'בגינה יש 2 ציפורים ו-5 פרפרים. כמה בעלי חיים יש בגינה?', ans:7, of:'בעלי חיים' }, 'התשובה: שבעה', 'בגינה יש שתי ציפורים וחמישה פרפרים. כמה בעלי חיים יש בגינה? התשובה: שבעה'],
  [{ type:'num', q:`ליעל היו 9 תפוחים. היא נתנה לחברים ${N(1, 'תפוחים')}. כמה תפוחים נשארו לה?`, ans:8 }, 'התשובה: שמונה',
    'ליעל היו תשעה תפוחים. היא נתנה לחברים אחד. כמה תפוחים נשארו לה? התשובה: שמונה', 'n|m:8|F'],
  [{ type:'num', q:'כמה קודקודים (פינות) יש לצורה?', ans:5 }, 'התשובה: חמישה', 'כמה קודקודים (פינות) יש לצורה? התשובה: חמישה'],
  [{ type:'num', q:'כמה מקצועות יש לתיבה?', ans:12 }, 'התשובה: שנים עשר', 'כמה מקצועות יש לתיבה? התשובה: שנים עשר'],
  [{ type:'num', q:'ל-2 ממתקים מחלקים שווה בשווה ל-2 ילדים. כמה ממתקים מקבל כל ילד?', ans:1 }, 'התשובה: אחד'],
  [{ type:'num', q:'לתמר יש 3 קלפים, ולאלה יש פי 4 יותר. כמה קלפים יש לאלה?', ans:2 }, 'התשובה: שניים'],
  [{ type:'num', q:'לנועה יש 5 סוכריות. היא קיבלה עוד 1. כמה סוכריות יש לנועה עכשיו?', ans:6 }, 'התשובה: שש'],
  [{ type:'num', q:'יש 24 עוגיות. בכל שקית שמים 4 עוגיות. כמה שקיות צריך?', ans:2 }, 'התשובה: שתיים'],
  [{ type:'num', q:'1 דונם = כמה מ״ר?', ans:1000 }, 'התשובה: אלף', 'דונם אחד שווה כמה מטרים רבועים? התשובה: אלף'],
  [{ type:'num', q:'כמה זה?', expr:'3 + 4 = ?', ans:7 }, 'התשובה: שבע', null],
  [{ type:'num', q:'מה האורך של הפס?', ans:7, unit:'ס״מ' }, 'התשובה: שבעה סנטימטרים', 'מה האורך של הפס? התשובה: שבעה סנטימטרים'],
  [{ type:'num', q:'גע בישר', ans:3 }, 'התשובה: שלוש', 'גע בישר. התשובה: שלוש'],
];
// the words the device voice gets (core.js heDev): π and a unit's abbreviation in words; the recorded keys keep them
const DEV = [['רמז: שטח שווה π כפול רדיוס כפול רדיוס.', 'רמז: שטח שווה פאי כפול רדיוס כפול רדיוס.'], ['כמה ס״מ זה?', 'כמה סנטימטרים זה?'],
  ['(כל משבצת היא סמ״ר אחד).', '(כל משבצת היא סנטימטר רבוע אחד).'], ['מה האורך בס״מ?', 'מה האורך בסנטימטרים?'], ['1 מ״ר = כמה סמ״ר?', '1 מטר רבוע = כמה סנטימטרים רבועים?'],
  ['5 ס״מ', '5 סנטימטרים'], ['כמה זה?', 'כמה זה?'], ['כיתה ג׳', 'כיתה ג׳']];
// lines that cannot be said: today's words go to the device voice
const BAD = ['2,000,000', '3.141592', `הוא נתן ${N(4, 'שולחנות')}.`, '5 שולחנות', '12.345 ₪', 'ה-12', 'השעה 25:00'];
// no digit: exactly today's words, every sentence looked up whole
const PLAIN = ['איזה מספר זה?', 'רמז: מספר ועוד אותו מספר.', 'כמה זה?', 'רמז: קוראים שוב את השאלה לאט.', 'מחברים את שתי הקבוצות.', `${XP('? + ?')} שווה עשר.`,
  '<b>💡 רמז:</b> זווית ישרה היא כמו פינה של דף.', 'במשולש שווה שוקיים שתי השוקיים שוות.', 'מה האורך בס״מ?'];

(async () => {
  const errs = [], fail = m => errs.push(m);
  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  await ctx.addInitScript(() => { window.__spoken = []; window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
    const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => [{ name:'Carmit', lang:'he-IL' }, { name:'Samantha', lang:'en-US' }];
      ss.speak = u => { window.__spoken.push(u.lang + ': ' + u.text); setTimeout(() => u.onend && u.onend(), 15); }; ss.cancel = () => {}; } });
  const p = await ctx.newPage();
  p.on('pageerror', e => fail('pageerror: ' + e.message));
  await p.goto(GAME); await p.waitForFunction(() => typeof heMath === 'function');
  const r = await p.evaluate(({ GOLD, BAD, PLAIN, ANS, DEV, TEXTS }) => {
    const out = [], V = new Set(heNumVocab().map(x => x.key));
    const shape = (h, s) => { const e = [];
      if(!isSay(s) || typeof s.ok !== 'boolean' || String(s) !== s.text || `${s}` !== s.text) e.push('not a Say');
      if(s.ok){ const ks = heParts(s.text);
        if(!Array.isArray(s.sents) || s.sents.length !== ks.length || s.sents.some((x, i) => x.t !== ks[i])) e.push('sents are not heParts(text): ' + JSON.stringify(s.sents));
        (s.sents || []).forEach(x => (x.u || []).forEach(k => { if(k[0] === 'n' && !V.has(k)) e.push('not in heNumVocab: ' + k);
          if(!/^(n\|[^|]+\|[MFQ]|x\|.+|,)$/.test(k)) e.push('a clip id of an unknown form: ' + k); }));
        if(/[\d+−×=≈<>π₪%°]/.test(s.text) || /[֑-ֽֿ-ׇ]/.test(s.text)) e.push('digits, signs or niqqud in the words: ' + s.text); }
      return e; };
    for(const [h, want, us] of GOLD){ const s = heMath(h), e = shape(h, s);
      if(!s.ok) e.push('ok:false');
      if(s.text !== want) e.push(`said "${s.text}", want "${want}"`);
      if(us){ const all = [].concat(...(s.sents || []).map(x => x.u || [])); let j = 0;
        for(const k of us){ while(j < all.length && all[j] !== k) j++; if(j++ >= all.length){ e.push(`no clip ${k} (in order) in ${JSON.stringify(all)}`); break; } } }
      if(e.length) out.push(`${h}: ${e.join('; ')}`); }
    for(const [P, a, x, clip] of ANS){ const A = mathAnsSay(P), X = mathExSay(P), e = [...shape('', A), ...(X ? shape('', X) : [])];
      if(!A || A.text !== a) e.push(`the answer is said "${A && A.text}", want "${a}"`);
      if(x !== undefined && (X ? X.text : null) !== x) e.push(`the worked example is said "${X && X.text}", want "${x}"`);
      if(clip && ![].concat(...A.sents.map(y => y.u || [])).includes(clip)) e.push(`no clip ${clip} in the answer: ${JSON.stringify(A.sents)}`);
      if(e.length) out.push(`answer of ${P.q}: ${e.join('; ')}`); }
    for(const [t, want] of DEV){ const d = heDev(t); if(d !== want) out.push(`heDev("${t}") is "${d}", want "${want}"`); }
    for(const h of BAD){ const s = heMath(h), e = shape(h, s);
      if(s.ok || s.sents !== null || s.text !== heMathText(h)) e.push(`should not be said: ${JSON.stringify(s)}`);
      if(e.length) out.push(`${h}: ${e.join('; ')}`); }
    for(const h of PLAIN){ const s = heMath(h), e = shape(h, s);
      if(!s.ok || s.text !== heMathText(h) || (s.sents || []).some(x => x.u !== null)) e.push(`changed: ${JSON.stringify(s)} (today: "${heMathText(h)}")`);
      if(e.length) out.push(`${h}: ${e.join('; ')}`); }
    // every recorded Hebrew sentence with no digit is said as heMathText says it (the recorded key itself when it has no sign), looked up whole
    let keys = 0; Object.keys((window.VOICE_HE || {}).lines || {}).filter(k => !/\d/.test(k)).forEach(k => { keys++; const s = heMath(k);
      if(s.text !== heMathText(k) || !/ [+−×:=] /.test(k) && s.text !== k || !s.ok || s.sents.some(x => x.u !== null)) out.push(`the recorded sentence "${k}" became "${s.text}" (${s.ok ? JSON.stringify(s.sents) : 'ok:false'})`); });
    // heParts has no lookbehind (Safari before 16.4 refuses the whole file over one) and cuts exactly as the pattern the recordings were made
    // by: every recorded sentence, every text the voice was given, and lines joined from them with every sign and space
    const cut = t => cleanHe(t).replace(/[֑-ֽֿ-ׇ]/g,'').replace(/\s+([.,!?:;…])/g,'$1').replace(/\s+/g,' ').trim().split(/(?<=[.!?…:])\s+/).map(s=>s.trim()).filter(Boolean);
    const all = Object.keys((window.VOICE_HE || {}).lines || {}).concat(TEXTS), odd = ['', ' ', '. . !', 'א. ב', 'א.ב', 'שעה 4:30 עכשיו', 'רגע...  ואז: כן?! לא', 'א ! ב : ג … ד', '3.5 ועוד. 2', 'א.\nב'];
    all.forEach((t, i) => { const n = all[(i * 7 + 1) % all.length]; odd.push(t, t + ' ' + n, t + '  ' + n + '. ' + t, t + ': ' + n + '! ' + t + '? ', n + '…' + t); });
    let cuts = 0; odd.forEach(t => { cuts++; if(JSON.stringify(heParts(t)) !== JSON.stringify(cut(t))) out.push(`heParts cuts "${t}" as ${JSON.stringify(heParts(t))}, the recordings as ${JSON.stringify(cut(t))}`); });
    // cleanHe drops the N tag with no space; the screen text of a line with N tags is unchanged
    const nt = `הוא נתן לחברים ${'<span class="n" data-of="תפוחים">5</span>'}.`;
    if(cleanHe(nt) !== 'הוא נתן לחברים 5.') out.push('cleanHe and the N tag: ' + cleanHe(nt));
    const d = document.createElement('div'); d.innerHTML = nt; if(d.textContent !== 'הוא נתן לחברים 5.') out.push('the N tag on the screen: ' + d.textContent);
    // the vocabulary: unique keys, M and F for every id, Q only for ב-2..10, the new ids are there
    const voc = heNumVocab(), ids = new Set(voc.map(x => x.id));
    if(new Set(voc.map(x => x.key)).size !== voc.length) out.push('heNumVocab: a key twice');
    ids.forEach(id => { if(!V.has(`n|${id}|M`) || !V.has(`n|${id}|F`)) out.push('heNumVocab: no M or F take of ' + id); });
    voc.filter(x => x.take === 'Q').forEach(x => { if(!/^p\.ב:([2-9]|10)$/.test(x.id)) out.push('heNumVocab: a Q take of ' + x.id); });
    ['p.ומ:12', 'pv:עשרות:1', 'pv:מאות:1', 'pv:אחדות:1', 'pv.u:אחדות:0', 'pv:שלמים:2', 'p.ב:fr2', 'fr.c:3/4', 'w:פאי', 'p.ל.m:2abs', 'p.מ.m:3', 'f.u:0']
      .forEach(id => { if(!ids.has(id)) out.push('heNumVocab: no ' + id); });
    if(voc.find(x => x.id === 'pv:עשרות:1').text !== 'אחת עשרות') out.push('D1: pv:עשרות:1 is ' + voc.find(x => x.id === 'pv:עשרות:1').text);
    if(ids.has('pv1:עשרות')) out.push('heNumVocab: the old pv1 ids');
    return { out, keys, cuts, n:GOLD.length + BAD.length + PLAIN.length + ANS.length + DEV.length, vocab:voc.length };
  }, { GOLD, BAD, PLAIN, ANS, DEV, TEXTS:VOICE_TEXTS });
  r.out.forEach(fail);
  if(r.keys < 650) fail(`only ${r.keys} recorded sentences were checked`);
  if(r.cuts < 10000) fail(`heParts was compared on ${r.cuts} lines only`);
  if(LOOKBEHIND.length) fail('a lookbehind pattern (Safari before 16.4 does not open the game at all): ' + LOOKBEHIND.join(', '));
  // sayHe: a Say goes to the device voice as its words (with no recorded clips of its numbers yet); a string as today
  await p.evaluate(() => { window.__spoken = []; });
  // and an unrecorded sentence with no digit goes to the device with its unit in words (heDev), its key unchanged
  const said = await p.evaluate(async () => { await sayHe(heMath('<span class="ex" dir="ltr">3 + 4 = <span class="qb">?</span></span>')); await sayHe('כמה זה?');
    await sayHe(heMath('1 מ׳ ו-20 ס״מ. כמה ס״מ זה?'));
    return window.__spoken.filter(s => s.startsWith('he')).map(s => s.slice(7)); }).catch(e => ['error ' + e.message]);
  if(JSON.stringify(said) !== JSON.stringify(['שלוש ועוד ארבע שווה כמה?', 'כמה זה?', 'מטר אחד ועשרים סנטימטרים. כמה סנטימטרים זה?'])) fail('sayHe: ' + JSON.stringify(said));
  await browser.close();
  console.log(`${r.n} lines, ${r.keys} recorded sentences, ${r.vocab} number takes in heNumVocab`);
  console.log(errs.length ? errs.join('\n') : 'he say ok');
  process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
