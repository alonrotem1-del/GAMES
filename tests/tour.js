/* Robi's tour and first-time explanations (robi/tour.js): a new child's first tour (the stars, then "מתחילים" starts the first lesson), then after
   that lesson the shop tour by the child's own taps (home's "חנות ואוספים" button, then the cards tile there, the pack really bought, the album
   scrolled by hand, the team screen, the slime lab as one tab of the shop's row, Robi's tab, the parents' gate solved; its last tap starts the next
   lesson), and its other ways (too few stars, the album in view, a tap that opens nothing, Back from the gate, ✕ while it stands aside); the 14-step
   replay ("?", the parents' row) across the real screens, the shop's parts in the order of their tab row; exact lines, boy and girl, lit places, the card
   off them; skip, Escape, Back; every grade hears it, nothing without a Hebrew voice; the first celebration (how stars grow, then Robi's gift of
   stars up to a mixed pack, the hand on "ממשיכים", which leads home to the shop tour), a lesson's own pack, the pack chooser and the first flip; the
   one offer to children who already play and its short tour; the one-time tips; the marks in S.tips through a transfer, junk, a reset, the parents'
   replay and the 1.4.3 migration; first-time coaching for every kind of exercise (English and math, every arena and variant), its hand and glow,
   Hebrew before English and no stale line; Hebrew voice by default in grades 1-2; the Hebrew number words; the tours' spoken time; sizes (the first
   tour, the replay and the shop tour), and on short phones the button a line names coming into view once the line is over; errors (no listener
   left, the celebration kept); the store build; and a check of every line.
   Usage: node tour.js   ("tour ok" at the end) */
const path = require('path'), fs = require('fs'), os = require('os');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROBI = path.join(__dirname, '..', 'robi'), GAME = 'file://' + path.join(ROBI, 'index.html');
const OUT = path.join(__dirname, 'out', 'tour'); fs.mkdirSync(OUT, { recursive:true });
const errs = [], fail = m => errs.push(m);
const G = (g, m, f) => g === 'f' ? f : m;
/* the lines as the spec has them, numbers written out (a wrong number word fails) */
const STEPS = g => [
  'נעים להכיר, אני רובי! בכל שיעור אוספים כוכבים, והם נשמרים פה, למעלה. בכוכבים קונים הרבה דברים!',
  `כאן נכנסים לחנות ולכל האוספים: קלפים, סליים, חיות ועוד. ${G(g, 'בוא', 'בואי')} נתחיל בקלפים!`,
  'פה קונים חבילות קלפים: כדורגל, סקווישים, חייזרים ועוד. בכל חבילה שלושה קלפים.',
  'חבילה מסדרה אחת עולה שלושים כוכבים, וחבילה מעורבת עולה עשרים וחמישה.',
  'פה קבוצת הכדורגל. כשיש בה חמישה שחקנים, היא משחקת נגד החייזרים, פעם ביום, וכל משחק נותן כוכבים!',
  'וזה האלבום: כל קלף שמקבלים נכנס לכאן. קלף עם סימן שאלה אפשר לקנות בכוכבים.',
  'וכאן הסליים, ליד כל השאר! מותחים אותו, ובכוכבים קונים לו צבעים ונצנצים.',
  'פה בוחרים ביצה, בארבעים כוכבים. אחרי שני שיעורים היא בוקעת, ובכל שיעור החיה גדלה!',
  'ופה עזרים לשיעור: רמז עוזר בשאלה קשה, וחמישים חמישים מסתיר חצי מהתשובות הלא נכונות.',
  'וכוכבים כפולים: בשלושה שיעורים, כל כוכב נספר פעמיים! בשיעור, העזרים מחכים למעלה.',
  'זאת החללית שלי! בכוכבים קונים לה נוף לחלון ודברים. נוגעים בדברים, ואני משחק איתם.',
  'ופה מלבישים אותי: צבע, כובע ומשקפיים. גם את זה קונים בכוכבים!',
  'ולהורה: פה רואים את ההתקדמות ומשנים הגדרות. נכנסים בתרגיל כפל, כדי שרק מבוגר ייכנס, ומשם אפשר להפעיל את הסיור שוב.',
  `${G(g, 'מוכן', 'מוכנה')}? לוחצים פה ומתחילים את השיעור הראשון. יאללה!` ];
const GO_ON = 'לוחצים פה וממשיכים במסע. יאללה!';
const HELLO_AGAIN = g => `${G(g, 'בוא', 'בואי')} נעשה סיור! בכל שיעור אוספים כוכבים, והם נשמרים פה, למעלה. בכוכבים קונים הרבה דברים!`;
/* the home screen has one button for the shop and the collections (#h-shop); after the cards, the parts come in the order of the shop's tab row
   (shopParts, rewards.js: the cards, the slime lab, the pet, the aids, the ship, Robi), the slime lab's step on its own tab, one of the row */
const SCR = ['hub', 'hub', 'cards', 'cards', 'cards', 'cards', 'slime', 'pet', 'power', 'power', 'ship', 'robi', 'hub', 'hub'];
const LIT = [['.hud .pill'], ['#h-shop'], ['.packbtn'], ['.packbtn .pc'], ['#team'], ['.cseries h3'], ['.tabs [data-t="slime"]'], ['.petpick'], ['.prow'], ['.prow', 2],
  ['.ship2'], ['.shopbox .robi'], ['#b-parent'], ['#h-go']];
/* a new child's first tour: the stars, then the first lesson */
const FIRST = g => [STEPS(g)[0], STEPS(g)[13]], FIRST_SCR = ['hub', 'hub'], FIRST_LIT = [LIT[0], LIT[13]];
/* the shop tour after the first lesson; the steps the child taps through (no Next button) */
const SHOP_IDS = ['shopGo', 'cardsGo', 'buy', 'scroll', 'teamGo', 'teamIn', 'slime', 'pet', 'aids', 'double', 'ship', 'robiGo', 'robiIn', 'parentsGo', 'parentsIn', 'go'];
const SHOP = [
  'עכשיו יש מספיק כוכבים לחבילת קלפים! לוחצים על חנות ואוספים.',
  'כאן כל האוספים והחנות. לוחצים על הקלפים!',
  'פה קונים חבילות קלפים. בכל חבילה שלושה קלפים. חבילה מסדרה אחת עולה שלושים כוכבים, ומעורבת עשרים וחמישה. לוחצים על החבילה המעורבת!',
  'הקלפים נכנסו לאלבום! גוללים למטה, עד אגדות הכדורגל.',
  'שחקני הכדורגל משחקים בקבוצה. לוחצים למעלה, על הקבוצה שלי!',
  STEPS('m')[4], STEPS('m')[6], STEPS('m')[7], STEPS('m')[8], STEPS('m')[9], STEPS('m')[10],
  'ובלחיצה על רובי, מלבישים אותי! לוחצים פה.',
  'פה בוחרים לי צבע, כובע ומשקפיים. גם את זה קונים בכוכבים!',
  'ולהורה: פה האזור של ההורה. לוחצים, פותרים תרגיל כפל, ונכנסים.',
  'זה האזור של ההורה: רואים פה כמה זמן למדו ומה קשה. בהגדרות אפשר לכבות את ההקראה בעברית, כשהילד כבר לא צריך אותה, ולהפעיל את הסיור שוב.',
  'לוחצים פה וממשיכים במסע. יאללה!' ];
const SHOP_SCR = ['hub', 'shophub', 'cards', 'cards', 'cards', 'team', 'slime', 'pet', 'power', 'power', 'ship', 'ship', 'robi', 'hub', 'parents', 'hub'];
const SHOP_LIT = [LIT[1], ['.shophub .item[data-t="cards"]'], ['.packbtn[data-s=""]'], ['.cseries[data-ser="ball"] h3'], ['#team'], ['#match'], LIT[6], LIT[7], LIT[8], LIT[9], LIT[10],
  ['.tabs [data-t="robi"]'], LIT[11], LIT[12], ['.parents .psec'], LIT[13]];
const TAPS = ['shopGo', 'cardsGo', 'buy', 'teamGo', 'robiGo', 'parentsGo'];
const READY = 'הכפתור הזה נדלק, והקבוצה משחקת נגד החייזרים!';
const TEAM = {
  0: `זאת קבוצת הכדורגל. שחקנים מגיעים מחבילות הכדורגל. כשיש חמישה שחקנים, ${READY}`,
  1: `כשיש חמישה שחקנים, ${READY} עוד ארבעה שחקנים, וזה קורה!`,
  3: `כשיש חמישה שחקנים, ${READY} עוד שני שחקנים, וזה קורה!`,
  4: `כשיש חמישה שחקנים, ${READY} עוד שחקן אחד, וזה קורה!`,
  5: 'לוחצים פה, והמשחק מתחיל! גם הפסד נותן כוכבים.',
  played: 'היום הקבוצה כבר שיחקה. מחר הכפתור יידלק שוב!' };
const MATCH5 = 'הקבוצה מוכנה! יש מספיק שחקנים כדי לשחק נגד החייזרים. לוחצים על הקבוצה!';
const MATCH5HUB = 'הקבוצה מוכנה! יש מספיק שחקנים כדי לשחק נגד החייזרים. לוחצים על חנות ואוספים, אחר כך על הקלפים, ואז על הקבוצה.';
const OFFER = 'יש לי משהו חדש להראות: איך הקבוצה משחקת נגד החייזרים, ועוד כמה דברים. זה קצר!';
const GIFT = n => `מתנה ממני: עוד ${n} כוכבים! עכשיו יש מספיק לחבילת קלפים. לוחצים על ממשיכים, ונלך לקנות!`, GIFT11 = GIFT('אחד עשר');
const GIFT_READY = 'עכשיו יש מספיק כוכבים לחבילת קלפים! לוחצים על ממשיכים, ונלך לקנות!';
const CELE = 'כל תשובה נכונה בפעם הראשונה נותנת כוכב, אז חושבים ולא מנחשים! על סיום השיעור יש עוד ארבעה, וכמעט בלי טעויות, עוד ארבעה בונוס!';
const CHOOSER = 'בוחרים איזו חבילה רוצים: שלושה קלפים מסדרה אחת, או חבילה מעורבת, מכל הסדרות.';
const FLIP = g => `${G(g, 'לחץ', 'לחצי')} על כל קלף כדי להפוך אותו`, FLIP1 = g => `${G(g, 'לחץ', 'לחצי')} על הקלף כדי לגלות מה יש בו`;
const PETTIP = g => `יש מספיק כוכבים לביצה! ${G(g, 'לחץ על הביצה שאתה רוצה', 'לחצי על הביצה שאת רוצה')}.`;
const SLIMETIP = g => `${G(g, 'משוך', 'משכי')} את הסליים עם האצבע! מה שקונים פה קונים פעם אחת, והוא נשאר לתמיד.`;
const CREA = 'פה גרים היצורים! כל יצור גדל אחרי שלושה שיעורים, ושוב אחרי שמונה.';
const ARENA = { ball:'ככה בועטים לשער!', squish:'ככה זורקים את הסליים!', space:'ככה משגרים את הטיל!', myth:'ככה יורים כדור אש!' };
const COACH = g => { const lis = G(g, 'הקשב', 'הקשיבי'), tap = G(g, 'לחץ', 'לחצי'), say = G(g, 'אמור', 'אמרי');
  const mem = pair => `זה משחק הזיכרון! ${G(g, 'הפוך', 'הפכי')} שני קלפים, ו${G(g, 'מצא', 'מצאי')} זוג: ${pair}. ${G(g, 'נסה', 'נסי')} לזכור איפה כל קלף.`;
  const o = {
    intro: `מילים חדשות! ${lis} ו${G(g, 'חזור', 'חזרי')} אחריי בקול רם. אחר כך ${tap} על הכפתור הירוק.`,
    abcintro: `אותיות באנגלית! קוראים משמאל לימין. ${lis}, ${say} את האות בקול, ו${tap} על הכפתור הירוק.`,
    listen: `${lis} למילה באנגלית, ו${tap} על התמונה הנכונה. ${tap} על הרמקול כדי לשמוע שוב.`,
    picword: `איך כותבים את זה באנגלית? ${tap} על המילה הנכונה.`,
    bubbles: `${lis} למילה, ו${tap} על הבועה עם התמונה הנכונה. הבועות זזות!`,
    yesno: `רובי שואל באנגלית. מתאים לתמונה? ${tap} על Yes. לא מתאים? ${tap} על No.`,
    'yesno.sp': `רובי שואל באנגלית. מתאים לתמונה? ${tap} על יֶס. לא מתאים? ${tap} על נוֹ.`,
    memory: mem('תמונה והמילה שלה'), 'memory.abc': mem('אות והתמונה שלה'),
    robot: `רובי אומר משהו באנגלית. ${G(g, 'עשה', 'עשי')} את זה בגוף, ואז ${tap} על הכפתור הירוק.`,
    speak: `${tap} על המיקרופון, ו${say} את המילה באנגלית. אפשר גם לדלג.`,
    letterListen: `${lis} לשם של האות באנגלית, ו${tap} על האות הנכונה.`,
    letterPic: `איזו תמונה מתחילה באות הזאת? ${tap} על האות כדי לשמוע אותה, ואז על התמונה הנכונה.`,
    'letterPic.x': `באיזו מילה יש את האות הזאת? ${tap} על האות כדי לשמוע אותה, ואז על התמונה הנכונה.`,
    read: `${G(g, 'קרא', 'קראי')} את המילה, ואז ${tap} על התמונה שמתאימה לה.`,
    sound: `${lis} למילה, ואז ${tap} על המילה הכתובה שמתאימה לצליל.`,
    spell: `${lis} למילה, ואז ${tap} על האותיות לפי הסדר.`,
    order: `${tap} על המילים לפי הסדר כדי לבנות משפט.`,
    'intro.s': `משפטים חדשים! ${lis} ו${G(g, 'חזור', 'חזרי')} אחריי בקול רם. אחר כך ${tap} על הכפתור הירוק.`,
    'listen.s': `${lis} למשפט באנגלית, ו${tap} על התמונה הנכונה. ${tap} על הרמקול כדי לשמוע שוב.`,
    'read.s': `${G(g, 'קרא', 'קראי')} את המשפט, ואז ${tap} על התמונה שמתאימה לו.`,
    'yesno.tf': `${G(g, 'קרא', 'קראי')} את המשפט. הוא מתאים לתמונה? ${tap} על Yes. לא מתאים? ${tap} על No.`,
    'yesno.tf.sp': `${G(g, 'קרא', 'קראי')} את המשפט. הוא מתאים לתמונה? ${tap} על יֶס. לא מתאים? ${tap} על נוֹ.`,
    'yesno.st': `${G(g, 'קרא', 'קראי')} את המשפט. לפי הסיפור, זה נכון? ${tap} על Yes. לא נכון? ${tap} על No.`,
    'yesno.st.sp': `${G(g, 'קרא', 'קראי')} את המשפט. לפי הסיפור, זה נכון? ${tap} על יֶס. לא נכון? ${tap} על נוֹ.`,
    gap: `${G(g, 'קרא', 'קראי')} את המשפט ${G(g, 'ובחר', 'ובחרי')} את המילה שחסרה.`,
    chat: `רובי שואל שאלה. ${G(g, 'קרא', 'קראי')} ${G(g, 'ובחר', 'ובחרי')} את התשובה.`,
    'chat.wh': `שואלים את רובי שאלה. ${G(g, 'קרא', 'קראי')} ${G(g, 'ובחר', 'ובחרי')} מה הוא עונה.`,
    story: `${G(g, 'קרא', 'קראי')} את הסיפור. ${tap} על משפט כדי לשמוע אותו, ובסוף על הכפתור הירוק.`,
    mexample: 'זאת דוגמה פתורה. קוראים איך פותרים, ואז לוחצים על הכפתור הירוק ומנסים לבד.',
    num: 'כותבים את התשובה במקשים, ובסוף תמיד לוחצים על הכפתור הירוק כדי לבדוק.',
    fields: 'יש פה כמה תיבות. לוחצים על תיבה וכותבים בה. בסוף לוחצים על הכפתור הירוק.',
    frac: 'המונה בתיבה למעלה, והמכנה בתיבה למטה. לוחצים על תיבה וכותבים, ובסוף על הכפתור הירוק.',
    'frac.w': 'השלמים בתיבה הגדולה, המונה למעלה והמכנה למטה. בסוף לוחצים על הכפתור הירוק.',
    col: 'פותרים במאונך, מימין לשמאל. כותבים ספרה בעמודה הצהובה, ורובי בודק מיד.',
    mc: 'לוחצים על התשובה הנכונה, וזהו! רובי בודק מיד.',
    cmp: 'לוחצים על הסימן הנכון. הצד הפתוח של הסימן פונה אל המספר הגדול.',
    yn: 'קוראים את השאלה, ולוחצים על כן או על לא.',
    nl: 'נוגעים בישר במקום הנכון, ואז לוחצים על הכפתור הירוק.',
    msol: 'ככה פותרים. קוראים את הפתרון, ולוחצים על הכפתור הירוק כדי להמשיך.' };
  Object.keys(ARENA).forEach(a => { o['kick.' + a] = `${lis} למילה באנגלית, ו${tap} על התמונה הנכונה. ${ARENA[a]}`; o['mkick.' + a] = 'לוחצים על התשובה הנכונה. ' + ARENA[a]; });
  return o; };
/* where each kind's hand goes (selector, side / in) and what glows: the spec's table, kept here so a change in tour.js shows. The hand is on the speaker
   only in listen, whose line asks for the speaker; kick, bubbles, letterListen, sound and spell only glow (a hand means "tap here"; in spell it covered the
   picture beside the speaker) */
const AT = { intro:['.btn-go', 'in'], abcintro:['.btn-go', 'in'], listen:['.saybig', 'side', '.choices'], picword:[null, null, '.choices'], kick:[null, null, '.pitch'],
  bubbles:[null, null, '.pond'], yesno:[null, null, '.yn'], memory:[null, null, '.mem'], robot:['.btn-go', 'in'], speak:['.mic', 'side'],
  letterListen:[null, null, '.choices'], letterPic:['.bigpic.letter', 'side', '.choices'], mexample:['.btn-go', 'in'], num:['.btn.check', 'in', '.numpad'],
  fields:['.btn.check', 'in', '.mfields'], frac:['.btn.check', 'in', '.mfields'], col:[null, null, null], mc:[null, null, '.choices'], mkick:[null, null, '.pitch'],
  cmp:[null, null, '.choices'], yn:[null, null, '.choices'], nl:['.btn.check', 'in', '.nlwrap'], msol:['.sol-go', 'in'],
  read:[null, null, '.choices'], sound:[null, null, '.choices'], spell:[null, null, '.tiles'], order:[null, null, '.tiles'],
  gap:[null, null, '.choices'], chat:[null, null, '.choices'], story:['.btn-go', 'in'] };
const BAD = [/₪/, /כסף/, /שקל/, /הורים/, /אמא/, /אבא/, /רק היום/, /(^|[^א-ת])מהר([^א-ת]|$)/, /(^|[^א-ת])(ש?לך)([^א-ת]|$)/, /דני|נועה/, /\p{Extended_Pictographic}/u, /\d/];
const NAMED = (t, n) => n !== 'נסי' && new RegExp('(^|[^א-ת])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^א-ת]|$)').test(t);      // a name as a whole word, not inside one; the store name נסי is also "try" to a girl
const BOYW = /(^|[\s,]ו?)(מוכן|בוא|משוך|לחץ|הקשב|אמור|הפוך|מצא|נסה|עשה|קרא|בחר|בנה)(?=[\s?!.,:]|$)/, GIRLW = /(^|[\s,]ו?)(מוכנה|בואי|משכי|לחצי|הקשיבי|אמרי|הפכי|מצאי|נסי|עשי|קראי|בחרי|בני)(?=[\s?!.,:]|$)/;
const sentences = t => t.split(/[.!?]/).map(x => x.replace(/[^א-תA-Za-z ]/g, '').replace(/\s+/g, ' ').trim()).filter(x => x.split(' ').length >= 3);

(async () => {
  const browser = await chromium.launch();
  /* a fresh device; voice: a Hebrew voice (lines are recorded in __spoken) or none; store: the store build's flag.
     The speech stub ends a line after 15 ms (window.__slow ms for Hebrew when set); a stop while a line is still read records it in __cut.
     The recorded Hebrew (voice/he.js) is hidden: over file:// its sound files never load, so every line goes to the device voice as it
     did before the recordings (voice-he.js plays them over http) */
  const mk = async (o = {}) => {
    const vp = o.vp || { width:390, height:844 };
    const ctx = await browser.newContext({ viewport:vp, deviceScaleFactor:1, isMobile:vp.width < 700, hasTouch:true });
    await ctx.addInitScript(([voice, store]) => {
      if(store) window.ROBI_STORE = true;
      Object.defineProperty(window, 'VOICE_HE', { get:() => undefined, set(){}, configurable:true });
      window.__spoken = []; window.__cut = []; window.__stops = 0; window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
      const ss = window.speechSynthesis; let cur = null;
      if(ss){ ss.getVoices = () => voice ? [{name:'Carmit', lang:'he-IL'}, {name:'Samantha', lang:'en-US'}] : [];
        ss.speak = u => { cur = u; window.__spoken.push(u.lang + ': ' + u.text);
          u.__t = setTimeout(() => { u.__done = true; if(cur === u) cur = null; u.onend && u.onend(); }, (u.lang === 'he-IL' && window.__slow) || 15); };
        ss.cancel = () => { window.__stops++; if(cur && !cur.__done){ const u = cur; cur = null; clearTimeout(u.__t); window.__cut.push(u.lang + ': ' + u.text); u.onerror && u.onerror({ error:'interrupted' }); } }; }
    }, [o.voice !== false, !!o.store]);
    const p = await ctx.newPage();
    p.on('pageerror', e => fail('pageerror: ' + e.message));
    p.on('console', m => { if(m.type()==='error' && !/Fetch API cannot load file:.*\/voice\//.test(m.text()) && !/\/voice\/he\.js$/.test(m.location().url)) fail('console: ' + m.text()); });
    await p.goto(GAME); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(250);
    return p;
  };
  const he = p => p.evaluate(() => window.__spoken.filter(s => s.startsWith('he')).map(s => s.slice(7)));
  const form = async (p, { name = 'דני', gender = 'm', grade = 1 } = {}) => {
    await p.click('.splash .btn'); await p.waitForSelector('#pf'); await p.fill('#pname', name);
    await p.click(`#pg [data-v="${gender}"]`); await p.click(`#pgr [data-v="${grade}"]`); await p.click('#pf button[type=submit]');
    await p.waitForSelector('.hub');
  };
  /* a saved player who is entered from the player list */
  const saved = async (p, o) => { await p.evaluate(o => { const q = newProfile(o); STORE = {profiles:[q], cur:q.id}; save(); }, o);
    await p.reload(); await p.waitForTimeout(250); await p.click('.pbtn'); await p.waitForSelector('.hub'); await p.waitForTimeout(150); };
  const next = async p => { await p.click('.tour-next'); await p.waitForTimeout(60); };
  const ids = p => p.evaluate(() => TOUR ? TOUR.list.map(s => s.id).join() : '');
  const check = async (what, f) => { try{ await f(); }catch(e){ fail(`${what}: stopped: ${e.message.split('\n')[0]}`); } };
  const cards = p => p.evaluate(() => Object.values(S.cards).reduce((a, b) => a + b, 0));
  const flip3 = async p => { for(let i = 0; i < 3; i++) await p.locator('.packov .flipc').nth(i).click(); await p.click('#pok'); };
  /* one step of the tour: its screen, the layer on body, the lit place (the first hole holds it), the card off it, the line and its voice, no tip, the open tab in view */
  const STEP = ([sel, n]) => { const t = document.querySelectorAll(sel)[n || 0], o = { scr:tourScr(), body:(document.querySelector('.tour') || {}).parentElement === document.body,
      line:document.querySelector('.tour-line').textContent, said:(window.__spoken.filter(s => s.startsWith('he')).slice(-1)[0] || '').slice(7), tip:!!document.querySelector('.tour-tip'),
      nx:document.querySelector('.tour-next').hidden };
    if(!t){ o.bad = 'no lit place'; return o; }
    const r = t.getBoundingClientRect(), c = document.querySelector('.tour-card').getBoundingClientRect(), hole = document.querySelector('.tour-holes rect');
    const hx = hole ? ['x', 'y', 'width', 'height'].map(a => +hole.getAttribute(a)) : null;
    if(!hx || Math.abs(hx[0] - (r.left - 6)) > 8 || Math.abs(hx[1] - (r.top - 6)) > 8 || Math.abs(hx[0] + hx[2] - (r.right + 6)) > 8 || Math.abs(hx[1] + hx[3] - (r.bottom + 6)) > 8) o.bad = 'the first hole is not the lit place';
    if(r.bottom > c.top && r.top < c.bottom && r.right > c.left && r.left < c.right) o.bad = 'the card covers the lit place';
    const tab = document.querySelector('.tabs .on'), row = document.querySelector('.tabs');      // (a lit tab, Robi's, is in view itself)
    if(tab && !t.closest('.tabs')){ const a = tab.getBoundingClientRect(), b = row.getBoundingClientRect(); if(a.left < b.left - 1 || a.right > b.right + 1) o.bad = 'the open tab is out of view'; }
    return o; };
  const walk = async (p, want, onStep, scr = SCR, lit = LIT) => {
    for(let k = 0; k < want.length; k++){ await p.waitForTimeout(330);
      const s = await p.evaluate(STEP, lit[k]);
      if(s.scr !== scr[k] || !s.body || s.line !== want[k] || s.said !== want[k] || s.tip || s.bad || s.nx) fail(`step ${k + 1}: ` + JSON.stringify(s));
      if(onStep) await onStep(k);
      if(k < want.length - 1) await next(p); } };
  const stepId = p => p.evaluate(() => TOUR && TOUR.el.isConnected ? TOUR.list[TOUR.step()].id : '');
  const aside = () => { const t = document.querySelector('.tour'), shown = s => getComputedStyle(t.querySelector(s)).display !== 'none';
    return { away:t.classList.contains('tour-away'), card:shown('.tour-card'), rings:shown('.tour-rings'), skip:shown('.tour-skip'), scr:tourScr() }; };
  /* the first lesson, played to its end: stars set to s0 first, and 1 star in the lesson (14 with the bonuses and the new-stage bonus at s0 = 0: Robi gives 11 more) */
  const firstEnd = (p, s0 = 0) => p.evaluate(s0 => { S.stars = s0; L.stars = 1; L.hooks.finish(L); }, s0);
  /* the shop tour after the first lesson, by the child's own taps: each step's screen, lit place, line and voice (STEP). A tap step has no Next button;
     its ring taps the real place and the tour stands aside (only ✕) until what the tap opens is there: the mixed pack really bought (+3 cards, -25 stars,
     the first flip's hand), the team screen, Robi's tab, the parents' gate solved. The album step: no dim and no ring while the child scrolls the panel
     by hand (the wheel goes through the tour), on its own once the football legends are in view. o.ring: the last step by its ring (else Next);
     o.each(k): more checks on a step that is lit */
  const shopWalk = async (p, tag, o = {}) => {
    for(let k = 0; k < SHOP.length; k++){
      await p.waitForTimeout(400);
      const id = await stepId(p);
      if(id !== SHOP_IDS[k]) return fail(`${tag} shop step ${k + 1}: ${id || 'no tour'} instead of ${SHOP_IDS[k]}`);
      if(await p.evaluate(() => document.querySelector('.tour').classList.contains('tour-free'))){
        const f = await p.evaluate(() => { const t = document.querySelector('.tour'), c = t.querySelector('.tour-card').getBoundingClientRect(), sk = t.querySelector('.tour-skip').getBoundingClientRect();
          return { line:t.querySelector('.tour-line').textContent, said:(window.__spoken.filter(s => s.startsWith('he')).slice(-1)[0] || '').slice(7), next:t.querySelector('.tour-next').hidden,
            rings:t.querySelectorAll('.tour-ring').length, dim:getComputedStyle(t.querySelector('.tour-dim')).display, pe:getComputedStyle(t).pointerEvents, top:Math.round(c.top - sk.bottom) }; });
        const said = await p.evaluate(() => !!heVoice);
        if(f.line !== SHOP[k] || (said && f.said !== SHOP[k]) || !f.next || f.rings || f.dim !== 'none' || f.pe !== 'none' || f.top < 0 || f.top > 24) fail(`${tag} the album step, before the scroll: ` + JSON.stringify(f));
        if(o.each) await o.each(k, true);
        const w = await p.evaluate(() => { const pn = document.getElementById('pn').getBoundingClientRect(), c = document.querySelector('.tour-card').getBoundingClientRect(),
          h = document.querySelector('.cseries[data-ser="ball"] h3').getBoundingClientRect();
          return { x:Math.round(pn.left + pn.width / 2), y:Math.round((Math.max(pn.top, c.bottom) + pn.bottom) / 2), dy:Math.round(h.top - pn.top - pn.height / 3) }; });
        await p.mouse.move(w.x, w.y); await p.mouse.wheel(0, w.dy); await p.waitForTimeout(150);
        if(await stepId(p) !== 'scroll') fail(`${tag} the album step went on before the legends were in view`);
        await p.waitForFunction(() => TOUR && TOUR.list[TOUR.step()].id !== 'scroll', null, { timeout:3000 })
          .catch(() => fail(`${tag} the album step did not go on once the legends were scrolled into view`));
        continue;
      }
      const s = await p.evaluate(STEP, SHOP_LIT[k]);
      if(s.scr !== SHOP_SCR[k] || !s.body || s.line !== SHOP[k] || (s.said !== SHOP[k] && await p.evaluate(() => !!heVoice)) || s.tip || s.bad || s.nx !== TAPS.includes(id))
        fail(`${tag} shop step ${k + 1} (${id}): ` + JSON.stringify(s));
      if(o.each) await o.each(k);
      if(k === SHOP.length - 1){ await p.click(o.ring ? '.tour-ring' : '.tour-next'); await p.waitForTimeout(400); break; }
      if(!TAPS.includes(id)){ await next(p); continue; }
      const b = await p.evaluate(() => ({ stars:S.stars, keys:Object.keys(S.cards).length, copies:Object.values(S.cards).reduce((a, c) => a + c, 0) }));
      await p.click('.tour-ring'); await p.waitForTimeout(120);
      if(id === 'buy'){ await p.waitForSelector('.packov');
        const a = await p.evaluate(aside), hand = await p.$('.packov .flipc.coach-pt.coach-dn');
        if(!a.away || a.card || a.rings || !a.skip || await stepId(p) !== 'buy') fail(`${tag} the tour over the open pack: ` + JSON.stringify(a));
        if(o.flip && !hand) fail(`${tag} the bought pack has no first-flip hand`);
        await flip3(p);
        const n = await p.evaluate(() => ({ stars:S.stars, keys:Object.keys(S.cards).length, copies:Object.values(S.cards).reduce((a, c) => a + c, 0), dup:DUP_REFUND, cost:MIX_COST }));
        if(n.copies !== b.copies + 3 || n.stars !== b.stars - n.cost + n.dup * (3 - (n.keys - b.keys))) fail(`${tag} the mixed pack was not bought: ` + JSON.stringify({ b, n }));
      }
      else if(id === 'parentsGo'){ await p.waitForSelector('#gf');
        const a = await p.evaluate(aside);
        if(!a.away || a.card || !a.skip || a.scr !== 'gate') fail(`${tag} the tour over the parents' gate: ` + JSON.stringify(a));
        const [x, y] = (await p.textContent('#gf p[dir=ltr]')).match(/\d+/g).map(Number);
        await p.fill('#ga', String(x * y)); await p.click('#gf button[type=submit]');
      }
      else { const a = await p.evaluate(aside); if(!a.away || a.card || !a.skip) fail(`${tag} the tour does not stand aside after the tap on ${id}: ` + JSON.stringify(a)); }
      await p.waitForFunction(k => TOUR && TOUR.step() > k, k, { timeout:5000 }).catch(() => fail(`${tag} ${id}: the tour did not go on after the tap`));
    }
    const e = await p.evaluate(() => ({ L:!!L, tour:!!document.querySelector('.tour'), shop:S.tips.shop, on:document.documentElement.classList.contains('tour-on') }));
    if(!e.L || e.tour || e.shop !== true || e.on) fail(`${tag} the shop tour's last ${o.ring ? 'tap' : 'button'} did not start the next lesson: ` + JSON.stringify(e)); };

  // (a) a boy and (b) a girl in grade 1, made in the form: the first tour (the stars, then "מתחילים" starts the first lesson; not again after a reload
  // mid-lesson); the lesson's end with Robi's gift (11 more stars for the boy, who has 14; enough already for the girl, who has 25 or more); "ממשיכים"
  // leads home, where the shop tour walks the real screens by the child's own taps; its last tap (the girl) or button (the boy) starts the next lesson
  for(const [g, name, s0, gift] of [['m', 'דני', 0, GIFT11], ['f', 'נועה', 30, GIFT_READY]]){
    await check(`(a/b) new ${g}`, async () => {
      const p = await mk();
      await form(p, { name, gender:g, grade:1 });
      if(!await p.$('.tour')) return fail(`(a/b) ${g}: no tour for a new child`);
      if(await ids(p) !== 'hello,go') fail(`(a/b) ${g}: the first tour is not the stars and the lesson: ` + await ids(p));
      await walk(p, FIRST(g), async k => { if(g === 'm') await p.screenshot({ path:path.join(OUT, `boy-first${k + 1}.png`) }); }, FIRST_SCR, FIRST_LIT);
      if((await p.textContent('.tour-next')).trim() !== 'מתחילים! ▶') fail(`(a/b) ${g}: the last button is not "מתחילים! ▶"`);
      await p.click('.tour-next'); await p.waitForTimeout(400);
      const st = await p.evaluate(() => ({ L:!!L, tour:S.tips.tour, gone:!document.querySelector('.tour') }));
      if(!st.L || st.tour !== true || !st.gone) fail(`(a/b) ${g}: "מתחילים" did not close the tour and start the first lesson: ` + JSON.stringify(st));
      await p.reload(); await p.waitForTimeout(250); await p.click('.pbtn'); await p.waitForSelector('.hub'); await p.waitForTimeout(300);
      if(await p.$('.tour')) fail(`(a/b) ${g}: a tour came back after a reload in the first lesson`);
      await p.click('#h-go'); await p.waitForTimeout(400);
      await firstEnd(p, s0); await p.waitForSelector('.celebrate'); await p.waitForTimeout(2600);
      const c = await p.evaluate(() => ({ gift:(document.querySelector('.gift-tip') || {}).textContent, stars:S.stars, got:+document.querySelector('.celebrate .stars').textContent.match(/\d+/)[0] }));
      if(c.gift !== gift || c.stars !== (s0 ? s0 + c.got : 25)) fail(`(a/b) ${g}: Robi's gift: ` + JSON.stringify(c));
      await p.click('#cont'); await p.waitForSelector('.tour');
      if(await ids(p) !== SHOP_IDS.join()) fail(`(a/b) ${g}: the shop tour's steps: ` + await ids(p));
      await shopWalk(p, `(a/b) ${g}`, { ring:g === 'f', flip:true, each:async k => {
        // "חנות ואוספים": its six parts, the cards first (a ball fan)
        if(k === 1){ const h = await p.evaluate(() => [...document.querySelectorAll('.shophub .item')].map(b => b.dataset.t).join());
          if(h !== 'cards,slime,pet,power,ship,robi') fail(`(a/b) ${g}: the parts of "חנות ואוספים": ` + h); }
        if(k === 5 && !await p.evaluate(() => S.tips.team === true)) fail(`(a/b) ${g}: the team step did not mark the team tip`);
        // the slime lab: one tab of the shop's row, lit and on, with the others beside it, and the slime under it; its own tip waits for later
        if(k === 6){ const sl = await p.evaluate(() => ({ row:[...document.querySelectorAll('.shoptabs button')].map(b => b.dataset.t).join(), on:(document.querySelector('.shoptabs .on') || {}).dataset,
            lab:!!document.querySelector('.sl-mat'), tip:!!document.querySelector('.tour-tip'), mark:!!S.tips.slime }));
          if(sl.row !== 'cards,slime,pet,power,ship,robi' || !sl.on || sl.on.t !== 'slime' || !sl.lab || sl.tip || sl.mark) fail(`(a/b) ${g}: the slime step: ` + JSON.stringify(sl)); }
        // the maths tabs tip waits for the map after the tour: a map drawn under the tour shows no tip and keeps its mark
        if(k === 7){ const m = await p.evaluate(() => { const d = document.createElement('div'); d.className = 'mtabs'; app.appendChild(d); tourAt('mathmap');
            const o = { tip:!!document.querySelector('.tour-tip'), mark:S.tips.mtabs }; d.remove(); return o; });
          if(m.tip || m.mark) fail(`(a/b) ${g}: the maths tabs tip during the tour: ` + JSON.stringify(m)); }
        if(g === 'm' && [0, 1, 2, 3, 5, 6, 11, 14].includes(k)) await p.screenshot({ path:path.join(OUT, `boy-shop${k + 1}-${SHOP_IDS[k]}.png`) }); } });
      if((await he(p)).some(s => s.includes(name))) fail(`(a/b) ${g}: a line has the child's name`);
      await p.reload(); await p.waitForTimeout(250); await p.click('.pbtn'); await p.waitForSelector('.hub'); await p.waitForTimeout(300);
      if(await p.$('.tour')) fail(`(a/b) ${g}: the tour came back after a reload`);
      // the other gender's words never show in this child's lines
      const all = await p.evaluate(() => { const W = tourLines(), C = coachLines(); return Object.values(W).flatMap(v => typeof v === 'function' ? [1, 2, 3, 4].map(v) : [v])
        .concat(Object.values(C).map(v => typeof v === 'string' ? v : v.t)); });
      const wrong = all.filter(t => (g === 'f' ? BOYW : GIRLW).test(t.replace(/הקבוצה מוכנה/g, '')));      // the team is ready: הקבוצה is feminine for both
      if(wrong.length) fail(`(a/b) ${g}: the other gender's words: ` + wrong.join(' | '));
      await p.context().close();
    });
  }

  // (g) the shop tour's other ways: too few stars for the mixed pack (the cards and prices told, with Next), the album already in view (a plain step),
  // a tap on a place that opens nothing (after 2.5 s the same step, now with Next), Back from the parents' gate (the same step with Next; the parents'
  // step is then skipped), and ✕ while the tour stands aside on another screen (home, and it never comes back)
  await check('(g) the shop tour\'s other ways', async () => {
    const p = await mk({ voice:false });
    await saved(p, { name:'גל', grade:2, fav:'ball', total:9, stars:5, visits:3, done:{'hello-0':true}, tips:{ v143:true, tour:true, gift:true, shopDue:true } });
    if(await stepId(p) !== 'shopGo') return fail('(g) no shop tour: ' + await ids(p));
    const plain = async (id, lit, line) => { await p.waitForTimeout(350); const s = await p.evaluate(STEP, lit), now = await stepId(p);
      if(now !== id || s.line !== line || s.nx || s.bad || await p.evaluate(() => document.querySelector('.tour').className) !== 'tour') fail(`(g) ${id}: ` + JSON.stringify(Object.assign(s, { now }))); };
    await p.evaluate(() => { document.getElementById('h-shop').onclick = () => {}; });
    await p.click('.tour-ring'); await p.waitForTimeout(1500);
    if(!(await p.evaluate(aside)).away) fail('(g) the tour did not stand aside after the tap');
    await p.waitForTimeout(1600);
    await plain('shopGo', LIT[1], SHOP[0]);
    await next(p); await p.waitForTimeout(350);
    // Next on the button: "חנות ואוספים" opens by itself, and its cards tile still waits for the child's tap
    if(await stepId(p) !== 'cardsGo' || await p.evaluate(() => tourScr()) !== 'shophub' || !await p.isHidden('.tour-next')) fail('(g) Next on the shop button did not open "חנות ואוספים" for the cards tap');
    await p.click('.tour-ring'); await p.waitForFunction(() => TOUR.list[TOUR.step()].id === 'buy');
    await plain('buy', LIT[2], STEPS('m')[2] + ' ' + STEPS('m')[3]);
    if(await p.evaluate(() => S.stars) !== 5) fail('(g) the info step bought something');
    await p.evaluate(() => { const h = document.querySelector('.cseries[data-ser="ball"] h3'), pn = document.getElementById('pn');
      pn.scrollTop += h.getBoundingClientRect().top - pn.getBoundingClientRect().top - pn.clientHeight / 2; });
    await next(p);
    await plain('scroll', SHOP_LIT[3], SHOP[3]);
    await next(p); await p.waitForTimeout(350);
    if(await stepId(p) !== 'teamGo') fail('(g) Next on the album step did not go on');
    await p.click('.tour-ring'); await p.waitForFunction(() => TOUR.list[TOUR.step()].id === 'teamIn');
    for(let k = 0; k < 6; k++) await next(p);
    await p.waitForTimeout(300); await p.click('.tour-ring'); await p.waitForFunction(() => TOUR.list[TOUR.step()].id === 'robiIn');
    await next(p);
    await p.waitForTimeout(300);
    if(await stepId(p) !== 'parentsGo') return fail('(g) not on the parents\' step: ' + await stepId(p));
    await p.click('.tour-ring'); await p.waitForSelector('#gf'); await p.waitForTimeout(400); await p.click('#back'); await p.waitForTimeout(600);
    await plain('parentsGo', LIT[12], SHOP[13]);
    await next(p);
    await plain('go', LIT[13], SHOP[15]);
    // a fling past the album: on all the same (the legends went up and out of view)
    await p.evaluate(() => { tourClose(); delete S.tips.shop; S.stars = 99; hub(); }); await p.waitForTimeout(300);
    await p.click('.tour-ring'); await p.waitForFunction(() => TOUR.list[TOUR.step()].id === 'cardsGo'); await p.waitForTimeout(300);
    await p.click('.tour-ring'); await p.waitForFunction(() => TOUR.list[TOUR.step()].id === 'buy'); await p.waitForTimeout(300);
    await p.click('.tour-ring'); await p.waitForSelector('.packov'); await flip3(p); await p.waitForFunction(() => TOUR.list[TOUR.step()].id === 'scroll');
    if(!await p.evaluate(() => document.querySelector('.tour').classList.contains('tour-free'))) fail('(g) the album step is not free at 390x844');
    await p.evaluate(() => { const pn = document.getElementById('pn'); pn.scrollTop = pn.scrollHeight; });
    await p.waitForFunction(() => TOUR.list[TOUR.step()].id === 'teamGo', null, { timeout:3000 }).catch(() => fail('(g) a fling past the album left the tour waiting'));
    // ✕ while the tour stands aside, on another screen: home
    await p.evaluate(() => { tourClose(); delete S.tips.shop; hub(); });
    await p.waitForTimeout(300); await p.evaluate(() => { document.getElementById('h-shop').onclick = () => parentGate(); });
    await p.click('.tour-ring'); await p.waitForSelector('#gf');
    const a = await p.evaluate(aside);
    if(!a.away || !a.skip || a.card) fail('(g) the tour over the gate: ' + JSON.stringify(a));
    await p.click('.tour-skip'); await p.waitForTimeout(300);
    const h = await p.evaluate(() => ({ tour:!!document.querySelector('.tour'), hub:!!document.querySelector('.hub'), T:!!TOUR, on:document.documentElement.classList.contains('tour-on'), shop:S.tips.shop }));
    if(h.tour || !h.hub || h.T || h.on || h.shop !== true) fail('(g) ✕ while the tour stood aside: ' + JSON.stringify(h));
    await p.evaluate(() => hub()); await p.waitForTimeout(200);
    if(await p.$('.tour')) fail('(g) the shop tour came back after ✕');
    await p.context().close();
  });

  // (c) ✕ on the first tour; ✕, Escape and Back (tourClose) on a shop step of the replay: each lands on the home screen; then the "?" plays the
  // whole replay (fourteen steps with Next) to "הבנתי"
  await check('(c) skip, Escape, Back, the "?"', async () => {
    const p = await mk();
    await form(p, { grade:3 });
    await p.click('.tour-skip'); await p.waitForTimeout(150);
    if(await p.evaluate(() => !!document.querySelector('.tour') || !!L || !document.querySelector('.hub'))) fail('(c) ✕ on the first tour did not just close it');
    // grade 3 from the form: Robi's tower waits, by itself (the owner's decisions): the home screen's card is the climb, and so is the English door
    const tw = await p.evaluate(() => ({ eng:JSON.stringify(S.eng), go:document.querySelector('#h-go b').textContent }));
    if(tw.eng !== '{"lv":1,"sk":0,"pl":0,"by":"new"}' || tw.go !== 'המגדל של רובי') fail('(c) a new child of grade 3: ' + JSON.stringify(tw));
    await p.click('#h-tour'); await p.waitForSelector('.tour');
    const to4 = async () => { for(let k = 1; k < 4; k++) await next(p); if(await p.evaluate(() => tourScr()) !== 'cards') fail('(c) step 4 is not on the cards tab'); };
    const home = async what => { await p.waitForTimeout(150);
      const s = await p.evaluate(() => ({ tour:!!document.querySelector('.tour'), hub:!!document.querySelector('.hub'), mark:S.tips.tour, L:!!L, on:document.documentElement.classList.contains('tour-on') }));
      if(s.tour || !s.hub || s.mark !== true || s.L || s.on) fail(`(c) ${what} on a shop step: ` + JSON.stringify(s)); };
    await to4(); await p.click('.tour-skip'); await home('✕');
    await p.click('#h-tour'); await p.waitForSelector('.tour'); await to4(); await p.keyboard.press('Escape'); await home('Escape');
    await p.click('#h-tour'); await p.waitForSelector('.tour'); await to4();
    const g = await p.evaluate(() => { const a = tourClose(), b = tourClose(); return { a, b }; });
    if(!g.a || g.b) fail('(c) tourClose() did not close the tour once: ' + JSON.stringify(g));
    await home('Back');
    const q = await p.$eval('#h-tour', b => { const r = b.getBoundingClientRect(); return [r.width, r.height]; });
    if(q[0] < 44 || q[1] < 44) fail('(c) the "?" is smaller than 44px: ' + q);
    await p.click('#h-tour'); await p.waitForSelector('.tour');
    if(await p.evaluate(() => TOUR.list.length) !== 14) fail('(c) the replay is not fourteen steps');
    await walk(p, [HELLO_AGAIN('m'), ...STEPS('m').slice(1)]);
    if((await p.textContent('.tour-next')).trim() !== 'הבנתי 👍') fail('(c) the replay\'s last button is not "הבנתי 👍"');
    await p.click('.tour-next'); await p.waitForTimeout(200);
    if(await p.evaluate(() => !!L || !!document.querySelector('.tour') || !document.querySelector('.hub'))) fail('(c) "הבנתי" in the replay did more than close');
    const t = await p.evaluate(() => { delete S.tips.team; teamScreen(); const shown = !!document.querySelector('.tour-tip'); return { shown, closed:tourClose(), left:!!document.querySelector('.tour-tip, .tour-glow') }; });
    if(!t.shown || !t.closed || t.left) fail('(c) tourClose() did not close a tip: ' + JSON.stringify(t));
    await p.evaluate(() => hub()); await p.click('#go-en'); await p.waitForTimeout(200);
    const en = await p.evaluate(() => ({ tower:!!L && L.node.id === 'place' && !!document.querySelector('.towercard'), map:!!document.getElementById('map'), card:!!document.querySelector('.placecard'), tip:!!document.querySelector('.tour-tip, .tour') }));
    if(!en.tower || en.map || en.card || en.tip) fail('(c) the English door of a new child of grade 3: ' + JSON.stringify(en));
    await p.context().close();
  });

  // (d) grade 5 hears the tour by itself; with no Hebrew voice, no 🔊, and two taps still reach the lesson
  await check('(d) grade 5, no voice', async () => {
    let p = await mk();
    await form(p, { grade:5 }); await p.waitForTimeout(300);
    if(JSON.stringify(await he(p)) !== JSON.stringify(STEPS('m').slice(0, 1))) fail('(d) grade 5 did not hear the first line by itself: ' + (await he(p)).join(' | '));
    // its last step, "מתחילים!", leads into Robi's tower (grade 3 and up: by itself, never offered), whose first card Robi says
    await next(p); if((await p.textContent('.tour-next')).trim() !== 'מתחילים! ▶') fail('(d) the first tour\'s last button: ' + await p.textContent('.tour-next'));
    await next(p); await p.waitForTimeout(400);
    const d5 = await p.evaluate(() => ({ L:L && L.node.id, t:L && L.items[L.i].t, eng:JSON.stringify(S.eng), tour:!!document.querySelector('.tour') }));
    if(d5.L !== 'place' || d5.t !== 'placeintro' || d5.eng !== '{"lv":3,"sk":0,"pl":0,"by":"new"}' || d5.tour) fail('(d) grade 5: "מתחילים!" did not open the tower: ' + JSON.stringify(d5));
    if(!(await he(p)).includes('המגדל של רובי! עונים ומטפסים למעלה. לא יודע את התשובה? לוחצים על לא יודע וממשיכים לטפס.')) fail('(d) the tower\'s first card was not said: ' + (await he(p)).join(' | '));
    await p.context().close();
    p = await mk({ voice:false });
    await form(p, { grade:1 });
    if(await p.isVisible('.tour-spk')) fail('(d) 🔊 shows with no Hebrew voice');
    for(let k = 1; k <= 2; k++) await next(p);
    if(await p.evaluate(() => !L || L.node.id !== PATH[0].id)) fail('(d) with no voice, the tour did not reach the first lesson');
    await p.context().close();
  });

  // (e) players from before the tour: the offer, its marks, and the short tour (only places never used, in the tour's order)
  await check('(e) players from before', async () => {
    const used = { name:'אורי', grade:2, stars:80, total:200, fav:'ball', visits:7, cards:{'fb-messi':1, c10:1}, matchDay:'2026-01-02', pet:{type:'fox', xp:12, name:'שועלי'}, done:{'hello-0':true},
      owned:{ color:['blue'], hat:['none'], face:['none'], ship:['plant'], view:['earth'] } };
    let p = await mk();
    await saved(p, used);
    if(await p.$('.tour') || !await p.$('.tour-offer')) fail('(e) a player with progress did not get the offer (and only the offer)');
    else if((await p.textContent('.tour-offer .tour-line')) !== OFFER) fail('(e) the offer line is wrong');
    if(!(await he(p)).includes(OFFER)) fail('(e) the offer was not read aloud');
    const t = await p.evaluate(() => ({ tips:S.tips, keys:COACH_KEYS() })), L2 = ['c.read', 'c.sound', 'c.spell', 'c.order', 'c.gap', 'c.chat', 'c.story'];      // English levels 2 and 3's kinds came later: still due
    if(!t.tips.tour || !t.tips.gift || !t.tips.v143 || t.keys.some(k => !!t.tips[k] !== !L2.includes(k)) || !t.tips.team || t.tips.slime) fail('(e) tourOld() marks: ' + JSON.stringify(t.tips));
    await p.click('.tour-no'); await p.waitForTimeout(200);
    await p.evaluate(() => hub()); await p.waitForTimeout(200);
    if(await p.$('.tour-offer, .tour')) fail('(e) "לא, תודה" did not end it');
    await p.reload(); await p.waitForTimeout(250); await p.click('.pbtn'); await p.waitForSelector('.hub'); await p.waitForTimeout(200);
    if(await p.$('.tour-offer, .tour')) fail('(e) the offer came back after a reload');
    const short = async (set, want) => { await p.evaluate(set => { delete S.tips; new Function(set)(); hub(); }, set);
      await p.waitForSelector('.tour-offer'); await p.click('.tour-yes'); await p.waitForSelector('.tour');
      if(await ids(p) !== want) fail(`(e) the short tour (${set || 'cards, a match, a pet, a ship item'}): ` + await ids(p) + ' instead of ' + want);
      const n = want.split(',').length; for(let k = 1; k < n; k++){ await next(p); await p.waitForTimeout(120); }
      if((await p.textContent('.tour-next')).trim() !== 'הבנתי 👍' || (await p.textContent('.tour-line')) !== GO_ON) fail('(e) the short tour does not end with "ממשיכים" and "הבנתי"');
      await next(p); await p.waitForTimeout(150);
      if(await p.evaluate(() => !!L || !!document.querySelector('.tour') || !document.querySelector('.hub'))) fail('(e) the short tour\'s last button did more than close'); };
    await short('', 'slime,robi,go');
    // (its slime step opened the real slime lab, which made the child's slime state, as a first visit does: the slime counts as used now)
    if(await p.evaluate(() => S.slime === undefined)) fail('(e) the short tour\'s slime step did not open the slime lab');
    await short('S.cards = {}; delete S.matchDay; delete S.pet; S.owned.ship = []; delete S.slime;', 'shopIn,cards,price,team,album,slime,pet,ship,robi,go');
    await short('S.cards = {c10:1}; S.matchDay = "2026-01-02"; S.pet = {type:"fox", xp:1, name:"x"}; S.owned.ship = ["plant"]; S.owned.hat = ["none", "cap"]; S.slime = {};', 'team,go');
    await p.context().close();
    // a player from before with nothing played: as a new child (the first tour, in its first-time words)
    p = await mk();
    await saved(p, { name:'טל', grade:1, fav:'squish', visits:2 });
    if(await ids(p) !== 'hello,go') fail('(e) a player with nothing played did not get the first tour: ' + await ids(p));
    if((await p.textContent('.tour-line')) !== STEPS('m')[0]) fail('(e) ... in its first-time words');
    if(JSON.stringify(await p.evaluate(() => S.tips)) !== '{"v143":true,"tour":true}') fail('(e) its marks: ' + JSON.stringify(await p.evaluate(() => S.tips)));
    await p.context().close();
  });

  // (f) no favourite: the favourite is asked alone; the tour comes on the next home screen
  await check('(f) no favourite', async () => {
    const p = await mk();
    await saved(p, { name:'רון', grade:2, tips:{v143:true} });
    if(!await p.$('.favgrid') || await p.$('.tour')) fail('(f) the favourite and the tour came together');
    await p.click('.favgrid [data-v="space"]'); await p.waitForTimeout(200);
    if(await p.$('.tour')) fail('(f) the tour opened over the favourite\'s toast');
    await p.evaluate(() => hub()); await p.waitForTimeout(200);
    if(!await p.$('.tour')) fail('(f) the tour did not come on the next home screen');
    await p.context().close();
  });

  // (h) the first celebration: how stars grow, then Robi's gift of stars up to a mixed pack (14 lesson stars: 11 more; 25 or more: none, "giftReady"),
  // the gift line and the hand on "ממשיכים" only once Robi says it, "ממשיכים" there from the start and leading home (no break reminder), where the
  // shop tour starts; a tap on it before Robi speaks; the gift kept when the app closes on the celebration; with no voice, the lines as text; a small
  // phone brings "ממשיכים" into view; a lesson's own pack (the chooser and the first flip explained, how stars grow said again after it if the pack
  // came first); nothing of it in the second lesson; a tap on "ממשיכים" stops a line
  await check('(h) celebration and gift', async () => {
    let p = await mk();
    await form(p, { grade:1 }); await next(p); await next(p);
    const clock = await p.evaluate(() => { window.__spoken.length = 0; S.settings.breakMin = 10; const c = SITTING[S.id]; if(c){ c.lms = 60 * 60000; c.shown = false; } return !!c; });
    if(!clock) fail('(h) no lesson clock: the break check below means nothing');
    await firstEnd(p); await p.waitForSelector('.celebrate');
    const GIFTSTATE = () => { const cont = document.getElementById('cont'), gt = document.querySelector('.gift-tip');
      return { hand:cont.classList.contains('coach-pt') && cont.classList.contains('coach-in'), pad:parseFloat(getComputedStyle(cont).paddingRight), cont:!cont.hidden && cont.offsetHeight > 0,
        pk:!!document.getElementById('pk'), cele:(document.querySelector('.cele-tip:not(.gift-tip)') || {}).textContent, gift:gt && gt.textContent,
        shown:!!gt && getComputedStyle(gt).visibility === 'visible', above:!!gt && !!(gt.compareDocumentPosition(cont) & Node.DOCUMENT_POSITION_FOLLOWING), stars:S.stars, marks:[S.tips.gift, S.tips.shopDue] }; };
    // at first: the stars line shows, the gift line not yet and no hand (nothing about the gift while the stars line is read), "ממשיכים" already there
    const c0 = await p.evaluate(GIFTSTATE);
    if(c0.hand || c0.shown || !c0.cont || c0.pk || c0.cele !== CELE || c0.gift !== GIFT11 || !c0.above || c0.stars !== 25 || c0.marks.join() !== 'true,true')
      fail('(h) the first celebration, before Robi speaks: ' + JSON.stringify(c0));
    await p.waitForTimeout(2500);
    const c0b = await p.evaluate(GIFTSTATE);
    if(!c0b.hand || c0b.pad < 56 || !c0b.shown || !c0b.cont) fail('(h) the hand and the gift line once Robi says it: ' + JSON.stringify(c0b));
    const order = await p.evaluate(() => window.__spoken.filter(s => /^(he|en)/.test(s)));
    const iy = order.indexOf('en-US: You did it!'), ic = order.indexOf('he-IL: ' + CELE), ig = order.indexOf('he-IL: ' + GIFT11);
    if(!(iy >= 0 && ic > iy && ig > ic)) fail('(h) not "You did it!", then how stars grow, then the gift: ' + JSON.stringify(order));
    await p.screenshot({ path:path.join(OUT, 'cele-gift.png') });
    await p.click('#cont'); await p.waitForSelector('.hub'); await p.waitForTimeout(300);
    const h1 = await p.evaluate(() => ({ L:!!L, brk:!!document.getElementById('bye'), mode:TOUR && TOUR.mode, line:(document.querySelector('.tour-line') || {}).textContent, cele:!!document.querySelector('.celebrate') }));
    if(h1.L || h1.brk || h1.mode !== 'shop' || h1.line !== SHOP[0] || h1.cele) fail('(h) "ממשיכים" after the gift: not home with the shop tour (and no break): ' + JSON.stringify(h1));
    await p.context().close();
    // 25 stars or more: no stars added, "giftReady"; a tap on "ממשיכים" before Robi speaks: home and the shop tour, and nothing more is said
    p = await mk();
    await form(p, { grade:1 }); await p.click('.tour-skip');
    await p.evaluate(() => { runEnglish(PATH[0]); window.__spoken.length = 0; }); await firstEnd(p, 30); await p.waitForSelector('.celebrate');
    const r = await p.evaluate(() => ({ gift:(document.querySelector('.gift-tip') || {}).textContent, stars:S.stars, got:+document.querySelector('.celebrate .stars').textContent.match(/\d+/)[0] }));
    if(r.gift !== GIFT_READY || r.stars !== 30 + r.got) fail('(h) with 25 stars or more: ' + JSON.stringify(r));
    await p.click('#cont'); await p.waitForTimeout(2600);
    const r2 = await p.evaluate(() => ({ he:window.__spoken.filter(s => s.startsWith('he')).map(s => s.slice(7)), mode:TOUR && TOUR.mode, hub:!!document.querySelector('.hub'), cele:!!document.querySelector('.celebrate') }));
    if(r2.he.some(t => t === CELE || t === GIFT_READY) || r2.mode !== 'shop' || !r2.hub || r2.cele) fail('(h) "ממשיכים" before Robi spoke: ' + JSON.stringify(r2));
    await p.context().close();
    // the app closed on the celebration: the stars stay, the shop tour comes on the next home screen, and the next lesson gives no gift
    p = await mk({ voice:false });
    await form(p, { grade:2 }); await p.click('.tour-skip');
    await p.evaluate(() => runEnglish(PATH[0])); await firstEnd(p); await p.waitForSelector('.celebrate');
    await p.reload(); await p.waitForTimeout(250); await p.click('.pbtn'); await p.waitForSelector('.hub'); await p.waitForTimeout(200);
    const k1 = await p.evaluate(() => ({ stars:S.stars, mode:TOUR && TOUR.mode }));
    if(k1.stars !== 25 || k1.mode !== 'shop') fail('(h) the app closed on the celebration: ' + JSON.stringify(k1));
    await p.evaluate(() => { tourClose(); runEnglish(PATH[1]); }); await firstEnd(p); await p.waitForSelector('.celebrate');
    const k2 = await p.evaluate(() => ({ tip:!!document.querySelector('.gift-tip'), stars:S.stars, got:+document.querySelector('.celebrate .stars').textContent.match(/\d+/)[0] }));
    if(k2.tip || k2.stars !== k2.got) fail('(h) a second gift: ' + JSON.stringify(k2));
    await p.context().close();
    // no Hebrew voice: the two lines are still there as text, and the hand comes on "ממשיכים"
    p = await mk({ voice:false });
    await form(p, { grade:2 }); await p.click('.tour-skip');
    await p.evaluate(() => runEnglish(PATH[0])); await firstEnd(p); await p.waitForSelector('.celebrate');
    await p.waitForTimeout(2500);
    const nv = await p.evaluate(GIFTSTATE);
    if(nv.cele !== CELE || nv.gift !== GIFT11 || !nv.shown || !nv.hand || !nv.cont) fail('(h) with no voice, the lines are not shown: ' + JSON.stringify(nv));
    // a lesson's own pack: "ממשיכים" opens it, and no gift line
    const k = await p.evaluate(() => { document.querySelector('.celebrate').remove(); celebrate({ stars:8, title:'x', pack:true, back:hub });
      return { pk:!!document.getElementById('pk'), cont:!document.getElementById('cont').hidden, tip:!!document.querySelector('.gift-tip') }; });
    if(!k.pk || !k.cont || k.tip) fail('(h) a lesson pack: ' + JSON.stringify(k));
    await p.click('#cont'); await p.waitForTimeout(300);
    if(!await p.$('.overlay [data-s]')) fail('(h) "ממשיכים" did not open the lesson pack');
    await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.remove()));
    // openPack failing: "ממשיכים" still there, and it leads on
    const th = await p.evaluate(() => { const op = openPack; window.openPack = () => { throw new Error('test'); };
      celebrate({ stars:4, title:'y', pack:true, back:hub }); try{ document.getElementById('pk').click(); } finally { window.openPack = op; } return { cont:!document.getElementById('cont').hidden }; });
    await p.click('#cont'); await p.waitForTimeout(300);
    if(!th.cont || await p.$('.celebrate') || !await p.$('.hub')) fail('(h) with openPack failing, "ממשיכים" did not lead on: ' + JSON.stringify(th));
    await p.context().close();
    // a small phone: "ממשיכים" comes into view when Robi says to tap it
    for(const vp of [{ width:320, height:568 }, { width:360, height:640 }]){
      p = await mk({ vp });
      await form(p, { grade:1 }); await p.click('.tour-skip');
      await p.evaluate(() => runEnglish(PATH[0])); await firstEnd(p); await p.waitForSelector('.celebrate');
      await p.waitForTimeout(3400);
      const b = await p.evaluate(() => { const r = document.getElementById('cont').getBoundingClientRect(); return { top:Math.round(r.top), bottom:Math.round(r.bottom), H:innerHeight }; });
      if(!(await he(p)).includes(GIFT11)) fail(`(h) ${vp.width}x${vp.height}: no gift line`);
      if(b.top < 0 || b.bottom > b.H) fail(`(h) ${vp.width}x${vp.height}: "ממשיכים" is not in view when Robi says to tap it: ` + JSON.stringify(b));
      if(vp.width === 320) await p.screenshot({ path:path.join(OUT, 'gift-320.png') });
      await p.context().close();
    }
    // a lesson's own pack in the first celebration (Robi's gift already given), opened at once: the chooser and the first flip explained;
    // back from the cards, how stars grow is said whole, once. Hebrew lines take 1.2 s here
    p = await mk();
    await form(p, { grade:1 }); await p.click('.tour-skip');
    const PACKCELE = () => { S.tips.gift = true; window.__slow = 1200; window.__spoken.length = 0; runEnglish(PATH[0]); L.rating = 3; celebrate({ stars:8, title:'x', pack:true, back:() => { L = null; hub(); } }); };
    await p.evaluate(PACKCELE); await p.waitForSelector('#pk');
    await p.click('#pk'); await p.waitForSelector('.overlay [data-s]');
    const ch = await p.evaluate(() => ({ line:(document.querySelector('.overlay .coach') || {}).textContent, glow:!!document.querySelector('.overlay .col.tour-glow'), said:window.__spoken.slice(-1)[0] }));
    if(ch.line !== CHOOSER || !ch.glow || ch.said !== 'he-IL: ' + CHOOSER) fail('(h) the chooser: ' + JSON.stringify(ch));
    await p.screenshot({ path:path.join(OUT, 'chooser.png') });
    await p.waitForTimeout(1400); await p.click('.overlay [data-s="ball"]'); await p.waitForSelector('.packov');
    const f0 = await p.evaluate(() => ({ dn:document.querySelector('.packov .flipc').classList.contains('coach-dn'), said:window.__spoken.slice(-1)[0] }));
    if(!f0.dn || f0.said !== 'he-IL: ' + FLIP('m')) fail('(h) the first flip: ' + JSON.stringify(f0));
    await p.screenshot({ path:path.join(OUT, 'flip.png') });
    await p.waitForTimeout(1300); await p.locator('.packov .flipc').nth(0).click();
    if(await p.$('.packov .coach-pt')) fail('(h) the hand stayed after the first flip');
    for(let i = 1; i < 3; i++) await p.locator('.packov .flipc').nth(i).click();
    await p.evaluate(() => { window.__back = window.__spoken.length; }); await p.click('#pok'); await p.waitForTimeout(3000);
    const bk = await p.evaluate(() => window.__spoken.slice(window.__back));
    if(bk.filter(x => x === 'he-IL: ' + CELE).length !== 1) fail('(h) back from a pack opened at once, how stars grow was not said once: ' + JSON.stringify(bk));
    await p.click('#cont'); await p.waitForSelector('.hub');
    const n1 = await p.evaluate(() => ({ cards:Object.values(S.cards).reduce((a, b) => a + b, 0), cele:S.tips.cele, chooser:S.tips.chooser, flip:S.tips.flip, L:!!L }));
    if(n1.cards !== 3 || !n1.cele || !n1.chooser || !n1.flip || n1.L) fail('(h) after the lesson pack: ' + JSON.stringify(n1));
    // heard whole before the pack: not said again after it
    await p.evaluate(() => { delete S.tips.cele; window.__slow = 0; }); await p.evaluate(PACKCELE); await p.evaluate(() => { window.__slow = 0; }); await p.waitForSelector('#pk'); await p.waitForTimeout(3600);
    await p.click('#pk'); await p.click('.overlay [data-s="ball"]'); await flip3(p); await p.waitForTimeout(1500);
    if(await p.evaluate(CELE => window.__spoken.filter(s => s === 'he-IL: ' + CELE).length, CELE) !== 1) fail('(h) the stars line, heard whole, came again after the pack');
    await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.remove()));
    // a bought mystery card: its own first-flip line, once
    const one = await p.evaluate(() => { delete S.tips.flip; window.__spoken.length = 0; revealCard(CARDS.find(c => !S.cards[c.id]), () => {}); const f = document.querySelector('.packov .flipc');
      return { dn:!!f && f.classList.contains('coach-dn'), said:window.__spoken.slice(-1)[0] }; });
    if(!one.dn || one.said !== 'he-IL: ' + FLIP1('m')) fail('(h) the first flip of a single card: ' + JSON.stringify(one));
    await p.evaluate(() => document.querySelectorAll('.packov').forEach(o => o.remove()));
    // the second lesson: no gift, no line
    await p.evaluate(() => { window.__spoken.length = 0; hub('tour'); runEnglish(PATH[1]); L.hooks.finish(L); }); await p.waitForSelector('.celebrate'); await p.waitForTimeout(2600);
    const s2 = await p.evaluate(() => ({ pk:!!document.getElementById('pk'), tip:!!document.querySelector('.cele-tip'), cont:!document.getElementById('cont').hidden, he:window.__spoken.filter(s => s.startsWith('he')) }));
    if(s2.pk || s2.tip || !s2.cont || s2.he.length) fail('(h) the second lesson: ' + JSON.stringify(s2));
    // a tap on "ממשיכים" while the line is read stops it (hush), and nothing more is said
    await p.evaluate(() => { delete S.tips.cele; window.__slow = 3000; window.__spoken.length = 0; document.querySelector('.celebrate').remove(); runEnglish(PATH[1]); L.hooks.finish(L); });
    await p.waitForSelector('.celebrate'); await p.waitForTimeout(2500);
    if(!(await he(p)).includes(CELE)) fail('(h) the line of the stop test was not read');
    await p.evaluate(() => { window.__stops = 0; window.__cut.length = 0; window.__mark = window.__spoken.length; }); await p.click('#cont'); await p.waitForTimeout(800);
    const s3 = await p.evaluate(() => ({ stops:window.__stops, cut:window.__cut.slice(), after:window.__spoken.slice(window.__mark).filter(s => s.startsWith('he')) }));
    if(!s3.stops || !s3.cut.includes('he-IL: ' + CELE) || s3.after.length) fail('(h) "ממשיכים" did not stop the line: ' + JSON.stringify(s3));
    await p.evaluate(() => { window.__slow = 0; });
    await p.context().close();
  });

  // (i) the tips: the team (0..5 players, played), the "ready" tip, slime, pet egg, creatures, the ⚽ badge; no tip repeats a tour line; none during the tour
  await check('(i) tips', async () => {
    const p = await mk();
    await saved(p, { name:'מיה', gender:'f', grade:3, fav:'ball', total:50, tips:{ tour:true, gift:true, v143:true } });
    const team = (n, played) => p.evaluate(([n, played]) => { LEGENDS.forEach((l, i) => { if(i < n) S.cards[l.id] = 2; else delete S.cards[l.id]; });
      if(played) S.matchDay = today(); else delete S.matchDay; delete S.tips.team; S.tips.match5 = true; teamScreen();
      const t = document.querySelector('.tour-tip .tour-line');
      return { line:t && t.textContent, lit:!!document.querySelector('#match.tour-glow'), on:document.querySelectorAll('.tour-slots i.on').length, all:document.querySelectorAll('.tour-slots i').length }; }, [n, played]);
    for(const [n, played, want] of [[0, false, TEAM[0]], [1, false, TEAM[1]], [3, false, TEAM[3]], [4, false, TEAM[4]], [5, false, TEAM[5]], [5, true, TEAM.played]]){
      const r = await team(n, played);
      if(r.line !== want || !r.lit || r.on !== Math.min(n, 5) || r.all !== 5) fail(`(i) team tip for ${n} players${played ? ', played today' : ''}: ` + JSON.stringify(r));
    }
    await p.screenshot({ path:path.join(OUT, 'team-tip.png') });
    if(await p.evaluate(() => { teamScreen(); return !!document.querySelector('.tour-tip'); })) fail('(i) the team tip came twice');
    // the ⚽ badge: on the home screen's "חנות ואוספים" button, and inside it on the cards tile (only there)
    for(const [n, played, want] of [[4, false, false], [5, false, true], [5, true, false]]){
      const b = await p.evaluate(([n, played]) => { LEGENDS.forEach((l, i) => { if(i < n) S.cards[l.id] = 1; else delete S.cards[l.id]; }); if(played) S.matchDay = today(); else delete S.matchDay;
        S.tips.match5 = true; hub(); const home = !!document.querySelector('#h-shop .tour-dot'); shopHub();
        return { badge:home, inside:[...document.querySelectorAll('.shophub .tour-dot')].map(d => d.closest('.item').dataset.t).join(), ready:matchReady() }; }, [n, played]);
      if(b.badge !== want || b.inside !== (want ? 'cards' : '') || b.ready !== want) fail(`(i) the ⚽ badge with ${n} players${played ? ', played today' : ''}: ` + JSON.stringify(b));
    }
    await p.evaluate(() => { LEGENDS.slice(0, 4).forEach(l => S.cards[l.id] = 1); delete S.cards[LEGENDS[4].id]; delete S.matchDay; S.tips = { tour:true, gift:true, team:true, v143:true }; shop('cards'); });
    if(await p.$('.tour-tip')) fail('(i) a tip on the cards tab with four players');
    await p.evaluate(() => { S.cards[LEGENDS[4].id] = 1; shop('cards'); });
    if((await p.textContent('.tour-tip .tour-line').catch(() => '')) !== MATCH5 || !await p.$('#team.tour-glow')) fail('(i) no "ready" tip on the cards tab after five players');
    await p.click('#team'); await p.waitForTimeout(250);
    if((await p.textContent('.tour-tip .tour-line').catch(() => '')) !== TEAM[5]) fail('(i) the next team screen does not show the "ready" line');
    await p.evaluate(() => { S.tips = { tour:true, gift:true, v143:true }; hub(); });
    // the home screen's "ready" tip: on the "חנות ואוספים" button, and it says the way in (the button, the cards, the team); "חנות ואוספים" has no tip of its own
    const hubTip = await p.evaluate(() => ({ line:(document.querySelector('.tour-tip .tour-line') || {}).textContent, lit:!!document.querySelector('#h-shop.tour-glow'), m5:S.tips.match5 }));
    if(hubTip.line !== MATCH5HUB || !hubTip.lit || !hubTip.m5) fail('(i) the home screen\'s "ready" tip: ' + JSON.stringify(hubTip));
    await p.screenshot({ path:path.join(OUT, 'ready-tip-home.png') });
    // a player of grade 3 from before the tower (no level saved): the English door opens Robi's tower by itself, with no card that offers it
    // and no tip in it; leaving it goes home
    await p.click('#go-en'); await p.waitForSelector('.towercard');
    if(await p.$('.tour-tip')) fail('(i) a tap elsewhere did not close the tip');
    if(await p.$('.placecard, #map') || await p.evaluate(() => !L || L.node.id !== 'place')) fail('(i) an old player of grade 3: the English door did not open the tower');
    await p.evaluate(() => { delete S.tips.slime; tourAt('slime'); });
    if(await p.$('.tour-tip')) fail('(i) a tip in the tower');
    await p.click('#x'); await p.click('#leave'); await p.waitForSelector('.hub');
    if(await p.evaluate(() => 'eng' in S || !placeDue())) fail('(i) leaving the tower saved a level, or it is not due any more');
    if(await p.evaluate(() => !!S.tips.slime)) fail('(i) the slime tip was marked as seen in the tower');
    const inTip = await p.evaluate(() => { delete S.tips.match5; shopHub(); const a = { tip:!!document.querySelector('.tour-tip'), m5:!!S.tips.match5 }; S.tips.match5 = true; return a; });
    if(inTip.tip || inTip.m5) fail('(i) a "ready" tip on "חנות ואוספים": ' + JSON.stringify(inTip));
    await p.evaluate(() => slimeLab(hub));
    if((await p.textContent('.tour-tip .tour-line').catch(() => '')) !== SLIMETIP('f')) fail('(i) no slime tip, or not its line');
    await p.click('.tour-ok'); await p.evaluate(() => slimeLab(hub));
    if(await p.$('.tour-tip')) fail('(i) the slime tip came twice');
    const few = await p.evaluate(() => { delete S.pet; S.stars = PET_COST - 1; shop('pet'); return { tip:!!document.querySelector('.tour-tip'), mark:!!S.tips.pet }; });
    if(few.tip || few.mark) fail('(i) the pet tip came with too few stars for an egg: ' + JSON.stringify(few));
    await p.evaluate(() => { S.stars = PET_COST; shop('pet'); });
    if((await p.textContent('.tour-tip .tour-line').catch(() => '')) !== PETTIP('f') || !await p.$('.petpick.tour-glow') || !await p.evaluate(() => S.tips.pet === true)) fail('(i) no pet tip, or not its line or mark');
    await p.screenshot({ path:path.join(OUT, 'pet-tip.png') });
    await p.click('.tour-ok'); await p.evaluate(() => shop('pet'));
    if(await p.$('.tour-tip')) fail('(i) the pet tip came twice');
    await p.evaluate(() => creatureHome());
    if((await p.textContent('.tour-tip .tour-line').catch(() => '')) !== CREA || !await p.$('.crhome.tour-glow')) fail('(i) no creature tip');
    await p.click('#back'); await p.evaluate(() => creatureHome());
    if(await p.$('.tour-tip')) fail('(i) the creature tip came twice');
    await p.evaluate(() => { delete S.tips.slime; L = {}; tourAt('slime'); L = null; });
    if(await p.$('.tour-tip')) fail('(i) a tip during a lesson');
    // no tip during the tour, also on its pet step with enough stars for an egg
    await p.evaluate(() => { delete S.tips.pet; delete S.pet; S.stars = 99; hub('tour'); tourRun('replay'); for(let k = 1; k < 8; k++) document.querySelector('.tour-next').click(); });
    const dt = await p.evaluate(() => { const a = { scr:tourScr(), tip:!!document.querySelector('.tour-tip') }; shop('pet'); a.again = !!document.querySelector('.tour-tip'); return a; });
    if(dt.scr !== 'pet' || dt.tip || dt.again) fail('(i) a tip during the tour: ' + JSON.stringify(dt));
    await p.evaluate(() => tourClose());
    // no tip, overlay or first-time line says again a sentence of the tours. Not the gift's "giftReady": it leads into the shop tour, whose first
    // line ("shopGo") starts with the same sentence on purpose
    const lines = await p.evaluate(() => { const out = { steps:[], others:[] };
      for(const g of ['m', 'f']){ S.gender = g; const W = tourLines(), C = coachLines();
        ['hello', 'helloAgain', 'shopIn', 'cards', 'price', 'team', 'album', 'ship', 'pet', 'petHave', 'aids', 'double', 'robi', 'slime', 'parents', 'go', 'goOn',
          'shopGo', 'cardsGo', 'buy', 'scroll', 'teamGo', 'robiGo', 'robiIn', 'parentsGo', 'parentsIn'].forEach(k => out.steps.push(W[k]));
        ['team0', 'team5', 'played', 'match5', 'match5Hub', 'slimeTip', 'petTip', 'crea', 'offer'].forEach(k => out.others.push(W[k])); [1, 2, 3, 4].forEach(n => out.others.push(W.teamN(n), W.giftStars(n)));
        Object.values(C).forEach(v => out.others.push(typeof v === 'string' ? v : v.t)); }
      return out; });
    const st = lines.steps.map(s => sentences(s).join(' | '));
    lines.others.forEach(o => sentences(o).forEach(s => { if(st.some(x => x.includes(s))) fail(`(i) a tip says again a tour sentence: "${s}"`); }));
    await p.context().close();
  });

  // (k) the store build: it builds, and no real player's name shows in the tour, a tip or a first-time explanation
  await check('(k) store build', async () => {
    const T = fs.mkdtempSync(path.join(os.tmpdir(), 'robi-store-'));
    try{
      fs.mkdirSync(path.join(T, 'android-app', 'scripts'), { recursive:true });
      for(const f of ['build-www.mjs', 'store-names.mjs', 'test-open.mjs']) fs.copyFileSync(path.join(__dirname, '..', 'android-app', 'scripts', f), path.join(T, 'android-app', 'scripts', f));
      if(fs.existsSync(path.join(ROBI, 'voice', 'he.js'))) fs.symlinkSync(ROBI, path.join(T, 'robi'), 'dir');
      else {      // the Hebrew is not recorded yet: the build needs voice/he.js, so a copy of the game gets an empty one
        fs.cpSync(ROBI, path.join(T, 'robi'), { recursive:true });
        fs.writeFileSync(path.join(T, 'robi', 'voice', 'he.js'), "window.VOICE_HE = {\"v\":\"none\",\"files\":{},\"lines\":{}};\n");
      }
      fs.symlinkSync(path.join(__dirname, '..', 'android-app', 'node_modules'), path.join(T, 'android-app', 'node_modules'), 'dir');
      execFileSync('node', [path.join(T, 'android-app', 'scripts', 'build-www.mjs'), '--store'], { encoding:'utf8', stdio:'pipe' });
      if(!fs.existsSync(path.join(T, 'android-app', 'www', 'tour.js')) || !fs.readFileSync(path.join(T, 'android-app', 'www', 'index.html'), 'utf8').includes('tour.js')) fail('(k) the store build has no tour.js');
      const ctx = await browser.newContext({ viewport:{ width:393, height:851 }, deviceScaleFactor:1, isMobile:true, hasTouch:true });
      const ap = await ctx.newPage(); ap.on('pageerror', e => fail('(k) app page error: ' + e.message));
      await ap.goto('file://' + path.join(T, 'android-app', 'www', 'index.html'));
      await ap.evaluate(() => { localStorage.clear(); const q = newProfile({ name:'x', grade:4, fav:'ball', tips:{v143:true} }); STORE = { profiles:[q], cur:q.id }; save(); });
      await ap.reload(); await ap.waitForTimeout(250);
      await ap.evaluate(() => document.documentElement.style.setProperty('--safe-area-inset-top', '32px'));
      await ap.click('.pbtn'); await ap.waitForSelector('.tour'); await ap.waitForTimeout(400);
      const sk = await ap.evaluate(() => ({ skip:Math.round(document.querySelector('.tour-skip').getBoundingClientRect().top), card:Math.round(document.querySelector('.tour-card').getBoundingClientRect().top) }));
      if(sk.skip < 32 || sk.card < 32) fail('(k) the tour sits under the Android status bar: ' + JSON.stringify(sk));
      await ctx.close();
    }catch(e){ fail('(k) the store build failed: ' + String(e.stderr || e.message).split('\n').filter(Boolean).slice(-2).join(' ')); }
    finally{ fs.rmSync(T, { recursive:true, force:true }); }
    const p = await mk({ store:true });
    await form(p, { grade:1 });
    const names = await p.evaluate(() => LEGENDS.flatMap(l => [l.n, l.alt]).filter(Boolean));
    const seen = [];
    for(let k = 1; k <= 2; k++){ seen.push(await p.evaluate(() => document.querySelector('.tour').innerHTML)); if(k < 2) await next(p); }
    await p.click('.tour-next'); await p.waitForTimeout(900);
    seen.push(await p.evaluate(() => document.getElementById('stage').innerHTML));
    await firstEnd(p); await p.waitForSelector('.celebrate'); await p.waitForTimeout(2500);
    seen.push(await p.textContent('.gift-tip')); await p.click('#cont'); await p.waitForSelector('.tour');
    await shopWalk(p, '(k)', { each:async () => { seen.push(await p.evaluate(() => document.querySelector('.tour').innerHTML)); } });
    seen.push(await p.evaluate(() => { const out = []; for(const g of ['m', 'f']){ S.gender = g; out.push(JSON.stringify(tourLines()), JSON.stringify(coachLines()), [1, 2, 3, 4].map(tourLines().teamN).join()); } return out.join(); }));
    await p.evaluate(() => { L = null; hub(); LEGENDS.slice(0, 6).forEach(l => S.cards[l.id] = 1); delete S.tips.team; teamScreen(); });
    seen.push(await p.textContent('.tour-tip'));
    await p.evaluate(() => { delete S.tips.match5; shop('cards'); }); seen.push(await p.textContent('.tour-tip'));
    const hit = names.filter(n => seen.some(t => NAMED(t, n)));
    if(hit.length) fail('(k) a player name in the tour, a tip or a first-time explanation: ' + hit.join(', '));
    await p.context().close();
  });

  // (l) the marks through a transfer code, a pasted junk value, a reset, and the parents' replay (which also brings the first-time explanations back)
  await check('(l) saving', async () => {
    const p = await mk({ voice:false });
    await saved(p, { name:'עדי', grade:3, fav:'ball', total:40, tips:{ tour:true, gift:true, team:true, v143:true } });
    const rt = await p.evaluate(async () => { const o = await readProgressCode(await progressCode()); mergeProgress(o); return JSON.stringify(STORE.profiles[0].tips); });
    if(rt !== '{"tour":true,"gift":true,"team":true,"v143":true}') fail('(l) a transfer lost the marks: ' + rt);
    const junk = await p.evaluate(async () => {
      const code = 'ROBI1.' + b64(new TextEncoder().encode(JSON.stringify({ profiles:[
        { id:'pjunk001', name:'גל', fav:'ball', total:30, tips:'<img src=x onerror=window.__x=1>' },
        { id:'pjunk002', name:'שי', fav:'ball', total:30, tips:{ tour:1, gift:0, '<b>':1, team:'<i>' } } ] })));
      mergeProgress(await readProgressCode(code));
      return STORE.profiles.map(q => q.name + ':' + JSON.stringify(q.tips)); });
    if(!junk.includes('גל:undefined') || !junk.includes('שי:{"tour":true,"team":true}')) fail('(l) junk marks not cleaned: ' + junk.join(' '));
    await p.evaluate(() => { S = STORE.profiles.find(q => q.name==='גל'); STORE.cur = S.id; hub(); });
    if(!await p.$('.tour-offer')) fail('(l) a player whose marks were junk did not get the offer');
    await p.evaluate(() => { tourClose(); S = STORE.profiles.find(q => q.name==='עדי'); STORE.cur = S.id; PSEC = 'set'; parents(S.id); });
    await p.evaluate(() => { S.settings.heAudio = true; S.settings.rate = 1.1; save(); });      // the parent's settings (grades 1-2 get heAudio by default) stay after a reset
    await p.click('#reset'); await p.click('#yes'); await p.waitForTimeout(200);
    const rs = await p.evaluate(() => ({ tips:JSON.stringify(S.tips), total:S.total, heAudio:S.settings.heAudio, rate:S.settings.rate, box:document.getElementById('s-heaudio').checked }));
    if(rs.tips !== '{"tour":true,"gift":true,"team":true,"v143":true}' || rs.total !== 0) fail('(l) a reset lost the marks: ' + JSON.stringify(rs));
    if(rs.heAudio !== true || rs.rate !== 1.1 || !rs.box) fail('(l) a reset lost the parent\'s settings: ' + JSON.stringify(rs));
    await p.evaluate(() => { S.fav = 'ball'; save(); });
    // a 1.4.2 profile (no v143): the replay keeps the gift and sets v143, so the next home screen does not mark the explanations again
    await p.evaluate(() => { S.tips = { gift:true, tour:true }; save(); PSEC = 'set'; parents(S.id); }); await p.click('#tour-again'); await p.waitForTimeout(150);
    const r1 = await p.evaluate(() => JSON.stringify(S.tips));
    if(r1 !== '{"gift":true,"v143":true}') fail('(l) the parents\' replay of a 1.4.2 profile: ' + r1);
    // a 1.4.3 profile who saw everything: every explanation mark goes, v143 and the gift stay
    await p.evaluate(() => { Object.assign(S.tips, coachMarks(), { tour:true, team:true, match5:true, slime:true, pet:true, crea:true }); save(); PSEC = 'set'; parents(S.id); });
    await p.click('#tour-again'); await p.waitForTimeout(150);
    const r2 = await p.evaluate(() => JSON.stringify(S.tips));
    if(r2 !== '{"gift":true,"v143":true}') fail('(l) the parents\' replay of a 1.4.3 profile: ' + r2);
    await p.evaluate(() => hub()); await p.waitForTimeout(150);
    if(!await p.$('.tour') || await p.evaluate(() => TOUR.mode + TOUR.list.length) !== 'replay14') fail('(l) the parents\' replay did not bring the whole tour back: ' + await ids(p));
    await p.evaluate(() => { tourClose(); runEnglish(PATH[0]); }); await p.waitForTimeout(500);
    if(!await p.$('.prompt .bubble.coach') || await p.evaluate(() => S.tips['c.intro'] !== true)) fail('(l) after the replay, the next lesson does not explain again');
    await p.evaluate(() => { L = null; hub('tour'); delete S.tips; PSEC = 'set'; parents(S.id); }); await p.click('#tour-again');
    await p.evaluate(() => { S.total = 90; save(); hub(); }); await p.waitForTimeout(150);
    if(!await p.$('.tour') || await p.$('.tour-offer') || await p.evaluate(() => tourGift())) fail('(l) the parents\' replay for a player from before the tour');
    await p.context().close();
  });

  // (m) every line, boy and girl, every variant: plain, no emoji, no money, no parents, no hurry, no name, no "לך"; lengths; numbers only as words, from heNum
  await check('(m) lines', async () => {
    const p = await mk();
    const L2 = await p.evaluate(() => { const out = { tour:[], coach:[] }; S = newProfile({ name:'דני', tips:{v143:true} });
      for(const g of ['m', 'f']){ S.gender = g; const W = tourLines(), C = coachLines();
        Object.values(W).forEach(v => typeof v === 'function' ? [1, 2, 3, 4].forEach(n => out.tour.push(v(n))) : out.tour.push(v));
        Object.entries(C).forEach(([k, v]) => [v.t || v, v.sp].filter(Boolean).forEach(t => (/^(cele|chooser|flip)/.test(k) ? out.tour : out.coach).push(t))); }
      return out; });
    const all = L2.tour.concat(L2.coach);
    all.forEach(t => BAD.forEach(rx => { if(rx.test(t)) fail(`(m) "${t}" has ${rx}`); }));
    L2.tour.forEach(t => { if(t.length > 140) fail(`(m) a long tour line (${t.length}): ${t}`); });
    L2.coach.forEach(t => { if(t.length > 90) fail(`(m) a long first-time line (${t.length}): ${t}`); });
    const legends = await p.evaluate(() => LEGENDS.flatMap(l => [l.n, l.alt]).filter(Boolean));
    all.forEach(t => legends.forEach(n => { if(NAMED(t, n)) fail(`(m) a player name in "${t}"`); }));
    if(all.length < 60) fail('(m) too few lines checked: ' + all.length);
    // number words are typed nowhere in tour.js but in the memory line's "two cards" (a rule of the game): they come from heNum / heCount
    const src = fs.readFileSync(path.join(ROBI, 'tour.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '').replace("} שני קלפים, ו$", '');
    const words = (src.match(/(['"`])(?:(?!\1)[^\\]|\\.)*\1/g) || []).filter(s => /(^|[^א-ת])(שניים|שני|שלושה|ארבעה|חמישה|שלושים|ארבעים|עשרים|שמונה)([^א-ת]|$)/.test(s));
    if(words.length) fail('(m) number words typed in tour.js (use heNum / heCount): ' + words.join(' | '));
    await p.context().close();
  });

  // (n) a one-time tip over a button: a tap on the tip (on its words, not its own buttons: 🔊 says the line again) closes it and does nothing else, and
  // the next tap on the same point reaches the button. The home screen's "ready" tip lights "חנות ואוספים" at the bottom, so it docks at the top, over
  // Robi and the pet (and on a short phone a strip of the yellow card)
  for(const [vp, sel] of [[{ width:320, height:568 }, '#h-go'], [{ width:320, height:568 }, '#h-robi'], [{ width:393, height:851 }, '#h-robi'], [{ width:393, height:851 }, '#h-pet']]){
    await check(`(n) ${vp.width}x${vp.height} ${sel}`, async () => {
      const p = await mk({ vp });
      await p.evaluate(() => { const q = newProfile({ name:'x', grade:2, fav:'ball', visits:5, total:40, stars:300, tips:{ tour:true, gift:true, team:true, v143:true } });
        LEGENDS.slice(0, 5).forEach(l => q.cards[l.id] = 1); q.done[PATH[0].id] = true; STORE = { profiles:[q], cur:q.id }; save(); });
      await p.reload(); await p.waitForTimeout(250); await p.click('.pbtn'); await p.waitForSelector('.hub'); await p.waitForTimeout(500);
      const at = await p.evaluate(sel => { const b = document.querySelector(sel).getBoundingClientRect(), fs = [.5, .4, .6, .3, .7, .2, .8, .1, .9];
        for(const fy of fs) for(const fx of fs){ const x = b.left + b.width * fx, y = b.top + b.height * fy, e = document.elementFromPoint(x, y);
          if(e && e.closest('.tour-tip') && !e.closest('button')) return { x, y, tip:true }; }
        return { tip:!!document.querySelector('.tour-tip') }; }, sel);
      if(!at.tip) return fail('(n) no "ready" tip on the home screen');
      if(at.x === undefined) return fail(`(n) the tip no longer covers ${sel} at ${vp.width}x${vp.height}: point this check at a button it covers`);
      const did = () => p.evaluate(sel => ({ '#h-go':!!L, '#h-robi':!!document.querySelector('.tabs .on[data-t="robi"]'), '#h-pet':!!document.querySelector('.tabs .on[data-t="pet"]') })[sel], sel);
      await p.touchscreen.tap(at.x, at.y); await p.waitForTimeout(300);
      const a = await p.evaluate(([sel, x, y]) => ({ tip:!!document.querySelector('.tour-tip'), hub:!!document.querySelector('.hub'), on:!!(document.elementFromPoint(x, y) || document.body).closest(sel) }), [sel, at.x, at.y]);
      if(a.tip || !a.hub || await did()) fail(`(n) ${sel}: a tap on the tip did not just close it: ` + JSON.stringify(a));
      if(!a.on) fail(`(n) ${sel}: the point under the tip is not on the button once the tip is closed`);
      await p.touchscreen.tap(at.x, at.y); await p.waitForTimeout(300);
      if(!await did()) fail(`(n) ${sel}: the button did not work once the tip was closed`);
      await p.context().close();
    });
  }

  // (o) a second child in the same sitting: the English "Hello!" of entering does not cut Robi's first line, or the offer line
  await check('(o) second child', async () => {
    const p = await mk();
    await form(p, { name:'דני', grade:1 }); await p.waitForTimeout(2800); await p.click('.tour-skip');
    await p.click('#b-prof'); await p.waitForSelector('.splash'); await p.evaluate(() => { window.__spoken.length = 0; });
    await form(p, { name:'נועה', gender:'f', grade:1 }); await p.waitForTimeout(1500);
    const a = await p.evaluate(() => window.__spoken.slice()), want = 'he-IL: ' + STEPS('f')[0];
    if(a[a.length - 1] !== want) fail('(o) the second child\'s first line was cut: ' + JSON.stringify(a));
    await p.click('.tour-skip');
    await p.evaluate(() => { STORE.profiles.push(newProfile({ name:'רון', grade:2, fav:'ball', total:40, stars:40 })); save(); splash(); window.__spoken.length = 0; });
    await p.locator('.pbtn', { hasText:'רון' }).click(); await p.waitForSelector('.tour-offer'); await p.waitForTimeout(1500);
    const b = await p.evaluate(() => window.__spoken.slice());
    if(b[b.length - 1] !== 'he-IL: ' + OFFER) fail('(o) the offer line was cut: ' + JSON.stringify(b));
    await p.context().close();
  });

  // (p) the "?" never sits on the home screen's greeting, also with the longest names, and a greeting with a name from the form is never cut
  await check('(p) the "?" and the greeting', async () => {
    for(const vp of [{ width:320, height:568 }, { width:360, height:740 }, { width:412, height:915 }]){
      const p = await mk({ vp, voice:false });
      const r = await p.evaluate(() => { const out = [];
        for(const name of ['נועה', 'עמנואלה אלכסנדרה', 'א'.repeat(64)]) for(const g of ['m', 'f']){
          const q = newProfile({ name, gender:g, grade:2, fav:'ball', visits:5, tips:{ tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true, v143:true } });
          STORE = { profiles:[q], cur:q.id }; S = q; hub();
          const nx = nextStep(), nm = esc(S.name), talk = nx ? nx.talk || (nx.subj === 'en' && nx.node.kind === 'learn' ? `נמשיך עם ${unitOf(nx.node).name}?` : 'נמשיך במסע?') : 'מה נשחק היום?';
          for(const greet of [`נעים להכיר, ${nm}! אני רובי`, `היי ${nm}! ${talk}`, `${G('מוכן', 'מוכנה')} למסע, ${nm}?`, `איזה כיף שחזרת! ${talk}`, `היי ${nm}! נרענן את מה שכבר למדנו?`, `איזה כיף שחזרת! נרענן את מה שכבר למדנו?`]){
            const say = document.querySelector('.scene .say'); say.innerHTML = greet;
            const a = say.getBoundingClientRect(), b = document.getElementById('h-tour').getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(say);
            if(a.bottom > b.top && a.top < b.bottom && a.right > b.left && a.left < b.right) out.push(`the "?" is on the greeting (${name.length} letters): ${greet}`);
            if(name.length <= 16 && rg.getBoundingClientRect().bottom > a.bottom + 1) out.push(`the greeting is cut: ${greet}`); } }
        return out; });
      r.forEach(x => fail(`(p) ${vp.width}x${vp.height}: ${x}`));
      await p.context().close();
    }
  });

  // (q) Hebrew number words; (r) the replay's and the shop tour's spoken time (0.12 s a Hebrew letter + 1 s a step) is at most 135 s for boy and girl
  await check('(q) heNum, (r) time', async () => {
    const p = await mk({ voice:false });
    const r = await p.evaluate(() => { const w = []; for(const [n, f, c] of [[0], [1], [1, 1], [2], [2, 1], [2, 0, 1], [2, 1, 1], [3], [3, 1], [10], [10, 1], [11], [11, 1], [12], [12, 1], [19], [19, 1], [21], [22], [25], [25, 1],
        [30], [40], [99], [100], [101], [111], [120], [200], [300], [999]]) w.push(heNum(n, f, c));
      return { w, c:[heCount(1, 'שחקן', 'שחקנים'), heCount(2, 'שחקן', 'שחקנים'), heCount(5, 'שחקן', 'שחקנים'), heCount(1, 'פעם', 'פעמים', 1), heCount(2, 'פעם', 'פעמים', 1)] }; });
    const want = ['אפס', 'אחד', 'אחת', 'שניים', 'שתיים', 'שני', 'שתי', 'שלושה', 'שלוש', 'עשרה', 'עשר', 'אחד עשר', 'אחת עשרה', 'שנים עשר', 'שתים עשרה', 'תשעה עשר', 'תשע עשרה', 'עשרים ואחד', 'עשרים ושניים',
      'עשרים וחמישה', 'עשרים וחמש', 'שלושים', 'ארבעים', 'תשעים ותשעה', 'מאה', 'מאה ואחד', 'מאה ואחד עשר', 'מאה ועשרים', 'מאתיים', 'שלוש מאות', 'תשע מאות תשעים ותשעה'];
    r.w.forEach((x, i) => { if(x !== want[i]) fail(`(q) heNum #${i}: ${x} instead of ${want[i]}`); });
    if(r.c.join('|') !== 'שחקן אחד|שני שחקנים|חמישה שחקנים|פעם אחת|שתי פעמים') fail('(q) heCount: ' + r.c.join('|'));
    for(const g of ['m', 'f']) for(const [tour, s] of [['replay', STEPS(g)], ['shop', SHOP]]){ const t = 0.12 * s.join('').replace(/[^א-ת]/g, '').length + s.length;
      if(t > 135) fail(`(r) the ${tour} tour takes about ${Math.round(t)} s to hear (${g}), more than 135`); }
    await p.context().close();
  });

  // (s) first-time coaching, one child per gender: every kind of exercise (English and math, every arena and variant): the line, its mark,
  // its hand and glow, Hebrew before English; the same kind again says and shows nothing more; a stale line never speaks over the next exercise
  const RUN = () => {        // page helpers: a lesson of the given English items, a math lesson of one problem of a given kind
    const back = () => { L = null; hub('tour'); };
    window.__en = items => runLesson(PATH[0], items, { finish:back, back });
    window.__P = { num:() => num('כמה זה?', '2 + 3 = ?', 5), fields:() => fieldsP('כמה זה? (מנה ושארית)', '7 : 2 = ?', [{label:'מנה', ans:3}, {label:'שארית', ans:1}]),
      frac:() => fracP('איזה חלק מהפיצה צבוע?', null, 1, 4, {vis:pieSVG(1, 4), whole:false}), 'frac.w':() => fracP('כמה זה?', `${FR(1, 2)} + ${FR(1, 4)} = ?`, 3, 4), col:() => colP(23, 45, '+'),
      mc:() => mcP('מה בא אחרי 4?', ['5', '6', '3']), mkick:() => mcP('מה בא אחרי 4?', ['5', '6', '3']), cmp:() => cmpP('איזה סימן מתאים?', '3', '5', 3, 5), yn:() => ynP('האם 4 זוגי?', true),
      ynl:() => ynP('נכון או לא נכון? 4 זוגי.', true, {labels:['נכון', 'לא נכון']}), nl:() => nlP('איפה נמצא 4? גע בישר', {min:0, max:10, step:1, labels:[0, 5, 10], snap:1, tol:0}, 4) };
    window.__ma = k => { SK['t.k'] = Object.assign({}, SK['g1.add10'], { id:'t.k', gen:() => window.__P[k]() });
      runLesson({ id:'t.node', grade:1, kind:'learn' }, [{ t:'math', skill:'t.k', lvl:1, kick:k === 'mkick' }], { finish:back, back }); };
    window.__mx = () => runLesson({ id:'t.node', grade:1, kind:'learn' }, [{ t:'mexample', skill:'g1.add10', lvl:1 }], { finish:back, back });
    const u = UNITS.find(u => u.q && u.tpr) || UNITS[0]; window.__W = u.words.slice(0, 4);
  };
  const look = (p, kind) => p.evaluate(([kind, at]) => { const st = document.getElementById('stage'), pt = st.querySelector('.coach-pt'), cls = pt ? [...pt.classList].find(c => /^coach-(side|in|dn)$/.test(c)) : null;
    const b = st.querySelector('.prompt .bubble'), x = b && b.cloneNode(true); if(x) x.querySelectorAll('span.en').forEach(e => e.remove());
    return { text:x ? x.textContent.trim() : '', math:(st.querySelector('.bubble .coach') || {}).textContent || '', sol:(st.querySelector('.mhint.sol .coach') || {}).textContent || '',
      coach:!!st.querySelector('.coach'), mark:S.tips['c.' + kind] === true, onPt:!!(pt && at[0] && pt.matches(at[0])), anyPt:!!pt, cls,
      glow:at[2] ? !!st.querySelector(at[2] + '.tour-glow') : !st.querySelector('.tour-glow'), spoken:window.__spoken.filter(s => /^(he|en)/.test(s)) }; }, [kind, AT[kind]]);
  for(const g of ['m', 'f']){
    await check(`(s) coaching ${g}`, async () => {
      const C = COACH(g), p = await mk();
      await saved(p, { name:'טל', gender:g, grade:3, fav:'ball', tips:{ tour:true, gift:true, v143:true } });
      await p.evaluate(RUN);
      const one = async (kind, start, want, o = {}) => {
        await p.evaluate(() => { window.__spoken.length = 0; }); await p.evaluate(start, o.arg); await p.waitForTimeout(o.wait || 1100);
        const s = await look(p, kind), at = AT[kind], shown = o.math ? s.math : s.text;
        if(shown !== want) fail(`(s) ${g} ${kind}${o.v ? '.' + o.v : ''}: the line shown is "${shown}" instead of "${want}"`);
        if(!s.mark) fail(`(s) ${g} ${kind}: not marked`);
        if(at[0] && (!s.onPt || (s.cls !== 'coach-' + at[1] && !(at[1] === 'side' && s.cls === 'coach-dn')))) fail(`(s) ${g} ${kind}: the hand is not on ${at[0]} (${at[1]}): ` + JSON.stringify({ onPt:s.onPt, cls:s.cls }));
        if(!at[0] && s.anyPt) fail(`(s) ${g} ${kind}: a hand where there should be none`);
        if(!s.glow) fail(`(s) ${g} ${kind}: the glow is not on ${at[2] || 'nothing'}`);
        const ih = s.spoken.indexOf('he-IL: ' + (o.sp || want)), ie = o.en ? s.spoken.findIndex(x => x.startsWith('en-US: ') && x.includes(o.en)) : -1;
        if(ih < 0) fail(`(s) ${g} ${kind}: the line was not spoken: ` + JSON.stringify(s.spoken.slice(-4)));
        if(o.en && !(ie > ih)) fail(`(s) ${g} ${kind}: the English target is not said after the Hebrew line: ` + JSON.stringify(s.spoken.slice(-4)));
        if(s.spoken.some((x, i) => x.startsWith('he') && i !== ih && i < ih)) fail(`(s) ${g} ${kind}: Hebrew before the first-time line: ` + JSON.stringify(s.spoken));
        if(o.shot) await p.screenshot({ path:path.join(OUT, `coach-${o.shot}-${g}.png`) });
      };
      const again = async (kind, start, o = {}) => {
        await p.evaluate(() => { window.__spoken.length = 0; }); await p.evaluate(start, o.arg); await p.waitForTimeout(900);
        const s = await look(p, kind);
        const glow = await p.evaluate(() => !!document.querySelector('#stage .tour-glow'));
        if(s.coach || s.anyPt || glow || s.spoken.some(x => x.startsWith('he'))) fail(`(s) ${g} ${kind} again: ` + JSON.stringify(Object.assign(s, { glow })));
      };
      const w0 = await p.evaluate(() => window.__W[0].en);
      // English
      await one('intro', () => __en([{ t:'intro', words:__W.slice(0, 3), noStar:true }]), C.intro, { en:w0, shot:'intro' });
      await p.click('#stage .btn-go'); await p.waitForTimeout(300);
      if(await p.$('#stage .coach-pt') || await p.$('#stage .bubble.coach')) fail(`(s) ${g} intro: the second card still has the hand or the line`);
      await one('abcintro', () => __en([{ t:'abcintro', letters:['A', 'B'], noStar:true }]), C.abcintro, { en:'A' });
      await one('listen', () => __en([{ t:'listen', w:__W[0], n:3, prefer:__W }]), C.listen, { en:w0, shot:'listen' });
      await again('listen', () => __en([{ t:'listen', w:__W[1], n:3, prefer:__W }]));
      await one('picword', () => __en([{ t:'picword', w:__W[0], prefer:__W }]), C.picword);
      await one('bubbles', () => __en([{ t:'bubbles', w:__W[0], prefer:__W }]), C.bubbles, { en:w0 });
      await one('yesno', () => __en([{ t:'yesno', w:__W[0] }]), C.yesno, { sp:C['yesno.sp'], en:'?', shot:'yesno' });
      const yn = await p.evaluate(() => { const b = [...document.querySelectorAll('#stage .bubble bdi.en-in')], bb = document.querySelector('#stage .bubble'), x = bb.cloneNode(true);
        x.querySelectorAll('span.en').forEach(e => e.remove()); x.style.cssText = 'position:absolute;visibility:hidden;width:' + bb.clientWidth + 'px'; bb.parentElement.appendChild(x);
        const lh = parseFloat(getComputedStyle(bb).lineHeight) || 24, lines = Math.round(x.getBoundingClientRect().height / lh); x.remove();
        return { n:b.length, inline:b.every(e => getComputedStyle(e).display === 'inline'), lines }; });
      if(yn.n !== 2 || !yn.inline) fail(`(s) ${g} yesno: Yes / No are not inline in the line: ` + JSON.stringify(yn));
      await one('memory', () => __en([{ t:'memory', words:__W.slice(0, 3) }]), C.memory);
      await p.evaluate(() => { delete S.tips['c.memory']; });
      await one('memory', () => __en([{ t:'memory', letters:['A', 'B', 'C'] }]), C['memory.abc'], { v:'abc' });
      await one('robot', () => __en([{ t:'robot', w:__W[0] }]), C.robot);
      await one('speak', () => __en([{ t:'speak', w:__W[0] }]), C.speak, { en:w0 });
      await one('letterListen', () => __en([{ t:'letterListen', L:'A', pool:['A', 'B', 'C'] }]), C.letterListen);
      await one('letterPic', () => __en([{ t:'letterPic', L:'B', pool:['A', 'B', 'C'] }]), C.letterPic);
      await p.evaluate(() => { delete S.tips['c.letterPic']; });
      await one('letterPic', () => __en([{ t:'letterPic', L:'X', pool:['A', 'X', 'C'] }]), C['letterPic.x'], { v:'x' });
      // English level 2 (english-levels.js): read a word, pick a spelling by its sound, build a word from letters and a sentence from words
      await one('read', () => __en([{ t:'read', w:WORDMAP.get('pencil'), prefer:UNITS2[0].words.slice(0, 4) }]), C.read, { shot:'read' });
      await one('sound', () => __en([{ t:'sound', w:WORDMAP.get('cheese') }]), C.sound, { en:'cheese', shot:'sound' });
      await one('spell', () => __en([{ t:'spell', w:WORDMAP.get('pencil') }]), C.spell, { en:'pencil', shot:'spell' });
      await one('order', () => __en([{ t:'order', w:WORDMAP.get('pilot'), text:frameOf(WORDMAP.get('pilot')) }]), C.order, { en:'I want to be a pilot.', shot:'order' });
      await again('spell', () => __en([{ t:'spell', w:WORDMAP.get('ruler') }]));
      // English level 3 (english-levels.js): a word missing from a sentence, Robi's question, a story; and the sentence lines of intro, listen,
      // read and yes/no (their own variants: a child who saw the word lines does not hear them, so the marks go first)
      await one('gap', () => __en([{ t:'gap', w:S3MAP.get('iam-2'), key:'s.iam-2' }]), C.gap, { shot:'gap' });
      // Robi's question about a story; a question of the wh world is asked to Robi (its own line)
      await one('chat', () => __en([{ t:'chat', w:{ en:"What is the cat's name?", a:'Pepper.' }, foils:['Maya.', 'Robi.'], ctx:0, key:'st.0.1' }]), C.chat, { en:"What is the cat's name?", shot:'chat-story' });
      await p.evaluate(() => { delete S.tips['c.chat']; });
      await one('chat', () => __en([{ t:'chat', w:S3MAP.get('wh-0'), key:'s.wh-0' }]), C['chat.wh'], { v:'wh', en:'What is your name?', shot:'chat' });
      await one('story', () => __en([{ t:'story', story:0, noStar:true }]), C.story, { en:"Maya's Cat", shot:'story' });
      await again('gap', () => __en([{ t:'gap', w:S3MAP.get('iam-3'), key:'s.iam-3' }]));
      await p.evaluate(() => { ['intro', 'listen', 'read', 'yesno'].forEach(k => delete S.tips['c.' + k]); });
      await one('intro', () => __en([{ t:'intro', words:UNITS3[1].words.slice(0, 2), noStar:true }]), C['intro.s'], { v:'s', en:'The cat is on the box.' });
      await one('listen', () => __en([{ t:'listen', w:S3MAP.get('where-1'), opts:picOpts(S3MAP.get('where-1')) }]), C['listen.s'], { v:'s', en:'The ball is under the bed.' });
      await one('read', () => __en([{ t:'read', w:S3MAP.get('thereis-1'), opts:picOpts(S3MAP.get('thereis-1')) }]), C['read.s'], { v:'s' });
      await one('yesno', () => __en([{ t:'yesno', tf:1, w:S3MAP.get('ican-0') }]), C['yesno.tf'], { v:'tf', sp:C['yesno.tf.sp'] });
      await p.evaluate(() => { delete S.tips['c.yesno']; });      // a story's true or false: right by the story, not by its picture
      await one('yesno', () => __en([{ t:'yesno', tf:1, story:1, w:{ en:'The cat is big.' }, shown:{ e:'🐱' }, yes:false, ctx:0, key:'st.0.0' }]), C['yesno.st'], { v:'st', sp:C['yesno.st.sp'] });
      for(const a of Object.keys(ARENA)){
        await p.evaluate(a => { S.fav = a; delete S.tips['c.kick']; delete S.tips['c.mkick']; }, a);
        await one('kick', () => __en([{ t:'kick', w:__W[0], prefer:__W }]), C['kick.' + a], { en:w0, shot:a === 'ball' ? 'kick' : '' });
        await one('mkick', () => __ma('mkick'), C['mkick.' + a], { math:true, wait:900 });
      }
      await p.evaluate(() => { S.fav = 'ball'; });
      // math: the worked example, every kind of answer and both fraction lines, then a yes / no with words (it plays as choices)
      await p.evaluate(() => { window.__spoken.length = 0; __mx(); }); await p.waitForTimeout(900);
      // the device voice says the line, a topic name with a number in words (math.js mathTopicDev: "חיבור וחיסור עד עשר"), the first-time line as shown
      const mx = await p.evaluate(() => { const b = document.querySelector('#stage .prompt .bubble').textContent;
        return { b, w:String(mathTopicDev(b)), said:window.__spoken.filter(s => s.startsWith('he')).slice(-1)[0], pt:!!document.querySelector('#stage .btn-go.coach-pt.coach-in'), mark:S.tips['c.mexample'] }; });
      if(!mx.b.endsWith(C.mexample) || !mx.b.startsWith('נושא חדש: ') || mx.said !== 'he-IL: ' + mx.w || !mx.said.endsWith(C.mexample) || /\d/.test(mx.said) || !mx.pt || !mx.mark) fail(`(s) ${g} mexample: ` + JSON.stringify(mx));
      await p.screenshot({ path:path.join(OUT, `coach-mexample-${g}.png`) });
      for(const k of ['num', 'fields', 'col', 'mc', 'cmp', 'yn', 'nl']) await one(k, k => __ma(k), C[k], { math:true, wait:900, arg:k, shot:['num', 'col'].includes(k) ? k : '' });
      await one('frac', () => __ma('frac'), C.frac, { math:true, wait:900 });
      await p.evaluate(() => { delete S.tips['c.frac']; });
      await one('frac', () => __ma('frac.w'), C['frac.w'], { math:true, wait:900, v:'w' });
      await p.evaluate(() => { delete S.tips['c.mc']; });
      await one('mc', () => __ma('ynl'), C.mc, { math:true, wait:900 });
      await again('num', () => __ma('num'));
      // the first worked solution: two wrong answers; the line and the hand on its button; going on stops the line
      await p.evaluate(() => { window.__slow = 4000; __ma('num'); }); await p.waitForTimeout(500);
      for(let i = 0; i < 2; i++){ await p.locator('#stage .numpad .key', { hasText:'9' }).click(); await p.click('#stage .btn.check'); await p.waitForTimeout(350); }
      const ms = await p.evaluate(() => ({ line:(document.querySelector('#stage .mhint.sol .coach') || {}).textContent, pt:!!document.querySelector('#stage .sol-go.coach-pt.coach-in'), mark:S.tips['c.msol'], said:window.__spoken.slice(-1)[0] }));
      if(ms.line !== C.msol || !ms.pt || !ms.mark || ms.said !== 'he-IL: ' + C.msol) fail(`(s) ${g} msol: ` + JSON.stringify(ms));
      await p.screenshot({ path:path.join(OUT, `coach-msol-${g}.png`) });
      await p.evaluate(() => { window.__cut.length = 0; }); await p.click('#stage .sol-go'); await p.waitForTimeout(300);
      if(!(await p.evaluate(() => window.__cut)).includes('he-IL: ' + C.msol)) fail(`(s) ${g} msol: going on did not stop the line`);
      // the worked example's line stops too when the child goes on
      await p.evaluate(() => { delete S.tips['c.mexample']; window.__cut.length = 0; __mx(); }); await p.waitForTimeout(600);
      await p.click('#stage .btn-go'); await p.waitForTimeout(300);
      if(!(await p.evaluate(() => window.__cut)).some(x => x.endsWith(C.mexample))) fail(`(s) ${g} mexample: going on did not stop the line`);
      await p.evaluate(() => { window.__slow = 0; L = null; hub('tour'); });
      // a stale line: the child answers while the first-time line is still read; the old English word is never said once the next exercise is up
      await p.evaluate(() => { delete S.tips['c.listen']; window.__slow = 1500; window.__spoken.length = 0; __en([{ t:'listen', w:__W[0], n:3, prefer:__W }, { t:'picword', w:__W[1], prefer:__W }]); });
      await p.waitForTimeout(700);
      const tap = await p.evaluate(() => { window.__cut.length = 0; [...document.querySelectorAll('#stage .choice')].find(b => b.textContent.includes(__W[0].e)).click(); return window.__spoken.length; });
      await p.waitForSelector('#stage .choices.words', { timeout:8000 }); const mark = await p.evaluate(() => window.__spoken.length); await p.waitForTimeout(1800);
      const late = await p.evaluate(m => window.__spoken.slice(m), mark), after = await p.evaluate(m => ({ said:window.__spoken.slice(m), cut:window.__cut.filter(x => x.startsWith('en')) }), tap);
      if(late.includes('en-US: ' + w0)) fail(`(s) ${g} stale: the old word was said over the next exercise: ` + JSON.stringify(late));
      if(after.said.includes('en-US: ' + w0) || after.cut.length) fail(`(s) ${g} stale: after the answer, the target word cut the praise: ` + JSON.stringify(after));
      await p.evaluate(() => { window.__slow = 0; L = null; hub('tour'); });
      await p.context().close();
    });
  }

  // (t) migration: a 1.4.2 child who plays knows the exercises (all marked, no coaching) but English level 2's, which came later (still due);
  // one who has not played gets them all; a child from before gets tourOld()
  await check('(t) migration', async () => {
    const p = await mk({ voice:false });
    await saved(p, { name:'x', grade:3, fav:'ball', total:30, tips:{ tour:true, gift:true } });
    const known = "COACH_KEYS().every(k => ['c.read', 'c.sound', 'c.spell', 'c.order', 'c.gap', 'c.chat', 'c.story'].includes(k) ? !S.tips[k] : S.tips[k] === true)";
    const a = await p.evaluate(known => ({ v:S.tips.v143, all:eval(known) }), known);
    if(!a.v || !a.all) fail('(t) a 1.4.2 child who plays: ' + JSON.stringify(a));
    await saved(p, { name:'y', grade:3, fav:'ball', tips:{ tour:true, gift:true } });
    const b = await p.evaluate(() => JSON.stringify(S.tips));
    if(b !== '{"tour":true,"gift":true,"v143":true}') fail('(t) a 1.4.2 child who has not played: ' + b);
    await saved(p, { name:'z', grade:3, fav:'ball', total:30 });
    const c = await p.evaluate(known => ({ offer:!!document.querySelector('.tour-offer'), v:S.tips && S.tips.v143, all:!!S.tips && eval(known) }), known);
    if(!c.offer || !c.v || !c.all) fail('(t) a child from before the tour: ' + JSON.stringify(c));
    await p.context().close();
  });

  // (u) Hebrew voice by default: grades 1-2 on, 3-6 off; editing keeps it; an old profile loads off. In math it reads a word problem every time, "כמה זה?" once
  await check('(u) heAudio', async () => {
    const p = await mk();
    for(const gr of [1, 2, 3, 4, 5, 6]){
      await p.evaluate(() => { localStorage.clear(); STORE = { profiles:[], cur:null }; save(); splash(); });
      await form(p, { grade:gr, name:'גל' }); await p.evaluate(() => tourClose());
      const on = await p.evaluate(() => S.settings.heAudio);
      if(on !== true) fail(`(u) grade ${gr}: heAudio ${on}`);      // every new child hears the Hebrew instructions
      // grade 3 and up: the grade's level, with Robi's tower waiting for the first visit to English; below it no level at all (no key)
      const eng = await p.evaluate(() => 'eng' in S ? JSON.stringify(S.eng) : 'none');
      const want = gr < 3 ? 'none' : JSON.stringify({ lv:gr >= 5 ? 3 : gr === 4 ? 2 : 1, sk:0, pl:0, by:'new' });
      if(eng !== want) fail(`(u) grade ${gr}: the English level ${eng}, not ${want}`);
    }
    // the grade corrected right after the form (grade 6 to 1, nothing played): no level below grade 3, the settings as they were
    const ed = await p.evaluate(() => { const was = S.settings.heAudio, set = JSON.stringify(S.settings); profileForm(S); document.querySelector('#pgr [data-v="1"]').click(); document.querySelector('#pf button[type=submit]').click();
      return { was, now:S.settings.heAudio, grade:S.grade, eng:'eng' in S, set:JSON.stringify(S.settings) === set, due:placeDue() }; });
    if(ed.grade !== 1 || ed.now !== ed.was || !ed.set) fail('(u) editing the grade changed heAudio: ' + JSON.stringify(ed));
    if(ed.eng || ed.due) fail('(u) grade 6 corrected to 1 kept an English level, or the tower: ' + JSON.stringify(ed));
    if(await p.evaluate(() => newProfile({ name:'o' }).settings.heAudio) !== false) fail('(u) an old profile does not load with heAudio off');
    for(const [skill, on, want] of [['g1.word', true, 3], ['g1.add10', true, 1], ['g1.add10', false, 0]]){
      await p.evaluate(([skill, on]) => { S.settings.heAudio = on; Object.assign(S.tips, coachMarks()); window.__spoken.length = 0;
        runLesson({ id:'t.node', grade:1, kind:'learn' }, [1, 2, 3].map(() => ({ t:'math', skill, lvl:1 })), { finish:() => { L = null; hub('tour'); }, back:() => { L = null; hub('tour'); } }); }, [skill, on]);
      for(let i = 0; i < 3; i++){ await p.waitForTimeout(500); await p.evaluate(() => { L.i++; nextItem(); }); }
      await p.waitForTimeout(300);
      const n = (await he(p)).length;
      if(n !== want) fail(`(u) ${skill} with heAudio ${on}: ${n} lines read instead of ${want}: ` + (await he(p)).join(' | '));
    }
    // listen4 is listen with four pictures: one instruction a lesson for both, and none after listen's first-time line
    for(const [first, want] of [[true, 1], [false, 1]]){
      await p.evaluate(first => { S.settings.heAudio = true; Object.assign(S.tips, coachMarks()); if(first) delete S.tips['c.listen']; window.__spoken.length = 0;
        const u = UNITS[0], back = () => { L = null; hub('tour'); };
        runLesson(PATH[0], [{ t:'listen', w:u.words[0], n:3, prefer:u.words }, { t:'listen4', w:u.words[1], prefer:u.words }], { finish:back, back }); }, first);
      await p.waitForTimeout(600); await p.evaluate(() => { L.i++; nextItem(); }); await p.waitForTimeout(600);
      const hl = await he(p);
      if(hl.length !== want) fail(`(u) listen then listen4${first ? ' (first time)' : ''}: ${hl.length} Hebrew lines instead of ${want}: ` + hl.join(' | '));
      await p.evaluate(() => { L = null; hub('tour'); });
    }
    // the worked example: a topic whose name ends in "?" gets no "." after it (shown and said); with heAudio a question in words is read, with its answer
    const qsk = await p.evaluate(() => (Object.values(SK).find(s => /\?$/.test(s.name)) || {}).id);
    if(!qsk) fail('(u) no topic name ends in "?" (the check below needs one)');
    for(const [skill, on] of [[qsk, false], ['g1.word', true]]){
      const mx = await p.evaluate(([skill, on]) => { S.settings.heAudio = on; delete S.tips['c.mexample']; window.__spoken.length = 0; const back = () => { L = null; hub('tour'); };
        runLesson({ id:'t.node', grade:1, kind:'learn' }, [{ t:'mexample', skill, lvl:1 }], { finish:back, back });
        return { b:document.querySelector('#stage .prompt .bubble').textContent, q:document.querySelector('#stage .excard .mq').textContent, expr:!!document.querySelector('#stage .excard .mexpr'),
          ans:document.querySelector('#stage .excard .ans').textContent.replace('התשובה:', '').trim(),
          qw:String(heMath(document.querySelector('#stage .excard .mq').innerHTML)).trim(),      // the question, and the answer, in words (core.js heMath)
          aw:String(heMath(document.querySelector('#stage .excard .ans').textContent.trim())) }; }, [skill, on]);
      await p.waitForTimeout(500);
      const hl = await he(p);
      if(/[?!.]\./.test(mx.b) || hl.some(x => /[?!.]\./.test(x))) fail(`(u) worked example of ${skill}: a "." after the topic name: ` + JSON.stringify({ b:mx.b, hl }));
      // (the answer of a count is said in its noun's gender, "התשובה: שבעה" for עפרונות: math.js mathAnsSay; any answer in words is taken here)
      if(on && !mx.expr && !hl.some(x => x.startsWith(mx.qw) && (x.endsWith('התשובה: ' + mx.ans) || x.endsWith(mx.aw) || /[.?!:…] התשובה: [א-ת ]+$/.test(x)))) fail(`(u) worked example of ${skill} with heAudio: the question in words and its answer were not read: ` + JSON.stringify({ mx, hl }));
      if(!on && hl.length !== 1) fail(`(u) worked example of ${skill} without heAudio: ${hl.length} lines read: ` + hl.join(' | '));
      await p.evaluate(() => { L = null; hub('tour'); });
    }
    await p.context().close();
  });

  // (v) sizes: every step of the first tour, the replay and the shop tour at five sizes (one a phone on its side): its first place in view, not under the
  // card, the button not cut, the dots on one row, no sideways scroll, buttons at least 44px; first-time coaching at 320x568 in view, not under the dock
  const MEASURE = () => {
    const box = e => e.getBoundingClientRect(), W = innerWidth, H = innerHeight, out = [];
    const c = box(document.querySelector('.tour .tour-card')), lit = [...document.querySelectorAll('.tour .tour-ring')].map(box);
    if(!lit.length) out.push('nothing is lit');
    lit.forEach(r => { if(r.bottom > c.top && r.top < c.bottom && r.right > c.left && r.left < c.right) out.push('the card covers a lit place');
      if(r.top < -1 || r.bottom > H + 1 || r.left < -1 || r.right > W + 1) out.push('a lit place is out of view'); });
    if(c.top < 0 || c.bottom > H + 1 || c.left < 0 || c.right > W + 1) out.push('the card is out of view');
    const hand = document.querySelector('.tour .tour-hand:not([hidden])'); if(hand){ const r = box(hand); if(r.bottom > c.top && r.top < c.bottom && r.right > c.left && r.left < c.right) out.push('the card covers the hand'); }
    if(document.documentElement.scrollWidth > W + 1) out.push('the page scrolls sideways');
    const nx = document.querySelector('.tour-next'); if(nx.scrollWidth > nx.clientWidth + 1) out.push('the button text is cut');
    const dots = [...document.querySelectorAll('.tour-dots:not([hidden]) i')].map(d => Math.round(box(d).top)); if(new Set(dots).size > 1) out.push('the dots wrap');
    document.querySelectorAll('.tour button').forEach(b => { const r = box(b); if(r.width && (r.width < 44 || r.height < 44)) out.push(`a button under 44px (${b.className} ${Math.round(r.width)}x${Math.round(r.height)})`); });
    return out; };
  for(const [name, vp] of Object.entries({ s320:{width:320, height:568}, p360:{width:360, height:740}, p412:{width:412, height:915}, tab:{width:768, height:1024}, l740:{width:740, height:360} })){
    await check(`(v) ${name}`, async () => {
      const p = await mk({ vp });
      await form(p, { grade:2, gender:name==='p360' ? 'f' : 'm' });
      const size = async (tag, lit, shot) => { await p.waitForTimeout(350);         // the card slides for .25s
        (await p.evaluate(MEASURE)).forEach(b => fail(`(v) ${name} ${tag}: ${b}`));
        const s = await p.evaluate(STEP, lit); if(s.bad) fail(`(v) ${name} ${tag}: ${s.bad}`);
        if(shot) await p.screenshot({ path:path.join(OUT, `${name}-${tag.replace(/ /g, '-')}.png`) }); };
      for(let k = 1; k <= 2; k++){ await size(`first step ${k}`, FIRST_LIT[k - 1], k === 2); if(k < 2) await next(p); }
      await p.click('.tour-skip'); await p.click('#h-tour'); await p.waitForSelector('.tour');
      for(let k = 1; k <= 14; k++){ await size(`replay step ${k}`, LIT[k - 1], [1, 3, 8, 13].includes(k)); if(k < 14) await next(p); }
      await next(p);
      await p.evaluate(() => runEnglish(PATH[0])); await firstEnd(p); await p.waitForSelector('.celebrate'); await p.click('#cont'); await p.waitForSelector('.tour');
      await shopWalk(p, `(v) ${name}`, { each:async (k, free) => { if(free){ await p.screenshot({ path:path.join(OUT, `${name}-shop-scroll.png`) }); return; }
        await p.waitForTimeout(100); (await p.evaluate(MEASURE)).forEach(b => fail(`(v) ${name} shop step ${k + 1}: ${b}`));
        if([1, 2, 6, 11].includes(k)) await p.screenshot({ path:path.join(OUT, `${name}-shop${k + 1}.png`) }); } });
      await p.context().close();
    });
  }
  await check('(v) coaching at 320x568', async () => {
    const p = await mk({ vp:{ width:320, height:568 } });
    await saved(p, { name:'טל', grade:3, fav:'ball', tips:{ tour:true, gift:true, v143:true } });
    await p.evaluate(RUN);
    for(const [kind, start, main, arg] of [['listen', () => __en([{ t:'listen', w:__W[0], n:3, prefer:__W }]), '.choices'], ['kick', () => __en([{ t:'kick', w:__W[0], prefer:__W }]), '.pitch'],
      ['num', k => __ma(k), '.numpad', 'num'], ['col', k => __ma(k), '.colg', 'col'], ['frac', k => __ma(k), '.mfields', 'frac.w'], ['nl', k => __ma(k), '.nlwrap', 'nl'],
      ['sound', () => __en([{ t:'sound', w:WORDMAP.get('cheese') }]), '.choices'], ['spell', () => __en([{ t:'spell', w:WORDMAP.get('notebook') }]), '.tiles'],
      ['order', () => __en([{ t:'order', w:WORDMAP.get('firefighter'), text:frameOf(WORDMAP.get('firefighter')) }]), '.tiles']]){
      await p.evaluate(start, arg); await p.waitForTimeout(900);
      const r = await p.evaluate(([main, pt]) => { const st = document.getElementById('stage').getBoundingClientRect(), b = document.querySelector('#stage .prompt .bubble').getBoundingClientRect(), out = [];
        const dock = document.querySelector('#stage .dock'), dt = dock ? dock.getBoundingClientRect().top : st.bottom, m = document.querySelector('#stage ' + main);
        const inView = e => { const r = e.getBoundingClientRect(); return r.top >= st.top - 1 && r.bottom <= st.bottom + 1 && r.left >= -1 && r.right <= innerWidth + 1; };
        if(!document.querySelector('#stage .coach')) out.push('no first-time line');
        if(b.top < st.top - 1 || b.bottom > dt + 1) out.push('the bubble is not in view above the dock');
        if(pt){ const e = document.querySelector('#stage ' + pt); if(!e) out.push('no hand target'); else if(!inView(e)) out.push('the hand target is out of view'); }
        if(!m) out.push('no ' + main); else if(!inView(m) && !(m.closest('.dock') && m.getBoundingClientRect().top < st.bottom)) out.push(main + ' is out of view');
        if(document.documentElement.scrollWidth > innerWidth + 1) out.push('the page scrolls sideways');
        return out; }, [main, AT[kind][0]]);
      r.forEach(x => fail(`(v) coaching ${kind} at 320x568: ${x}`));
      await p.screenshot({ path:path.join(OUT, `coach320-${kind}.png`) });
    }
    await p.context().close();
  });

  // (x) short phones: the green button a first-time line names is below the fold on some cards. While Robi talks the card stays put (its top in view);
  // once the line (and the word) is over, the button comes into view. The pack chooser scrolls to the mixed pack its line names. Hebrew lines take 900 ms
  for(const vp of [{ width:320, height:568 }, { width:360, height:640 }, { width:360, height:740 }]){
    await check(`(x) ${vp.width}x${vp.height}`, async () => {
      const p = await mk({ vp }), sz = `${vp.width}x${vp.height}`;
      await saved(p, { name:'טל', grade:1, fav:'ball', tips:{ tour:true, gift:true, v143:true } });
      await p.evaluate(RUN);
      const btn = sel => p.evaluate(sel => { const b = document.querySelector('#stage ' + sel), st = document.getElementById('stage'), r = b.getBoundingClientRect(), s = st.getBoundingClientRect();
        return { inView:r.top >= s.top - 1 && r.bottom <= Math.min(s.bottom, innerHeight) + 1, scrolled:Math.round(st.scrollTop), hand:b.classList.contains('coach-pt') }; }, sel);
      for(const [kind, start, sel] of [['intro', () => __en([{ t:'intro', words:__W.slice(0, 3), noStar:true }]), '.btn-go'], ['abcintro', () => __en([{ t:'abcintro', letters:['A', 'B'], noStar:true }]), '.btn-go'],
        ['robot', () => __en([{ t:'robot', w:__W[0] }]), '.btn-go'], ['mexample', () => __mx(), '.btn-go']]){
        await p.evaluate(() => { window.__slow = 900; }); await p.evaluate(start); await p.waitForTimeout(500);
        const a = await btn(sel); await p.waitForTimeout(2600);
        const b = await btn(sel);
        if(a.scrolled) fail(`(x) ${sz} ${kind}: the card moved while Robi was talking`);
        if(!b.inView || !b.hand) fail(`(x) ${sz} ${kind}: the green button is not in view once the line is over: ` + JSON.stringify({ a, b }));
        await p.screenshot({ path:path.join(OUT, `fold-${sz}-${kind}.png`) });
        await p.evaluate(() => { L = null; hub('tour'); });
      }
      await p.evaluate(() => { window.__slow = 0; });
      // the chooser
      await p.evaluate(() => { window.__slow = 900; packChooser(() => {}); }); await p.waitForTimeout(300);
      const top = await p.evaluate(() => [...document.querySelectorAll('.overlay')].pop().scrollTop); await p.waitForTimeout(1100);
      const m = await p.evaluate(() => { const o = [...document.querySelectorAll('.overlay')].pop(), r = o.querySelector('[data-s=""]').getBoundingClientRect(); return { inView:r.top >= 0 && r.bottom <= innerHeight + 1 }; });
      if(top) fail(`(x) ${sz} chooser: the list moved while Robi was talking`);
      if(!m.inView) fail(`(x) ${sz} chooser: the mixed pack is not in view once the line is over`);
      await p.screenshot({ path:path.join(OUT, `fold-${sz}-chooser.png`) });
      // no Hebrew voice: nothing scrolls by itself (the child reads, and scrolls)
      await p.context().close();
      const q = await mk({ vp, voice:false });
      await saved(q, { name:'טל', grade:1, fav:'ball', tips:{ tour:true, gift:true, v143:true } });
      await q.evaluate(RUN); await q.evaluate(() => __en([{ t:'abcintro', letters:['A', 'B'], noStar:true }])); await q.waitForTimeout(2500);
      if(await q.evaluate(() => document.getElementById('stage').scrollTop)) fail(`(x) ${sz} no voice: the card scrolled by itself`);
      await q.context().close();
    });
  }

  // (w) robustness: a tab that renders nothing is skipped; an error mid-tour ends it on the home screen; a reload mid-tour lands on the home screen
  await check('(w) robustness', async () => {
    const p = await mk({ voice:false });
    await form(p, { grade:3 });
    await p.evaluate(() => { tourClose(); window.__ship = shopShip; window.shopShip = () => {}; tourRun('replay'); for(let k = 1; k < 11; k++) document.querySelector('.tour-next').click(); });
    const a = await p.evaluate(() => ({ id:TOUR && TOUR.list[TOUR.step()].id, scr:tourScr() }));
    if(a.id !== 'robi' || a.scr !== 'robi') fail('(w) the step of an empty tab was not skipped: ' + JSON.stringify(a));
    // the tour's own window listeners (resize, keydown) are counted from here: every way the tour ends takes them away, an error too
    await p.evaluate(() => { window.__ls = new Set(); const a = window.addEventListener, r = window.removeEventListener;
      window.addEventListener = function(t, f, o){ if(t === 'resize' || t === 'keydown') window.__ls.add(f); return a.call(this, t, f, o); };
      window.removeEventListener = function(t, f, o){ window.__ls.delete(f); return r.call(this, t, f, o); }; });
    const left = () => p.evaluate(() => [...window.__ls].filter(f => /tourFail|'Escape'/.test(String(f))).length);
    if(await left()) fail('(w) the tour\'s listeners stayed after a normal end: ' + await left());
    await p.evaluate(() => { window.shopShip = window.__ship; tourClose(); tourRun('replay'); for(let k = 1; k < 8; k++) document.querySelector('.tour-next').click();
      const q = document.querySelectorAll; document.querySelectorAll = function(s){ if(s === '.prow') throw new Error('test'); return q.call(this, s); };
      try{ document.querySelector('.tour-next').click(); } finally { document.querySelectorAll = q; } });
    await p.waitForTimeout(200);
    const b = await p.evaluate(() => ({ tour:!!document.querySelector('.tour'), hub:!!document.querySelector('.hub'), mark:S.tips.tour, T:!!TOUR, on:document.documentElement.classList.contains('tour-on') }));
    if(b.tour || !b.hub || b.mark !== true || b.T || b.on) fail('(w) an error on step 9 did not end the tour on the home screen: ' + JSON.stringify(b));
    if(await left()) fail('(w) the tour\'s listeners stayed after an error: ' + await left());
    // an error while a step is placed (place() itself): the same
    await p.evaluate(() => { tourRun('replay'); for(let k = 1; k < 4; k++) document.querySelector('.tour-next').click();
      const g = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function(){ if(this.closest && this.closest('.panel')) throw new Error('test'); return g.call(this); };
      try{ dispatchEvent(new Event('resize')); } finally { Element.prototype.getBoundingClientRect = g; } });
    await p.waitForTimeout(200);
    const b2 = await p.evaluate(() => ({ tour:!!document.querySelector('.tour'), hub:!!document.querySelector('.hub'), T:!!TOUR, pad:[...document.querySelectorAll('.panel')].some(e => e.style.paddingTop || e.style.paddingBottom) }));
    if(b2.tour || !b2.hub || b2.T || b2.pad || await left()) fail('(w) an error while placing a step: ' + JSON.stringify(Object.assign(b2, { listeners:await left() })));
    // an error in tour.js never takes the celebration away: tourLines, tourGift or celeTalk throwing still gives the celebration and a working "ממשיכים"
    // (this child of grade 3 has climbed Robi's tower: else the way back to the map is the tower)
    await p.evaluate(() => { S.eng.pl = 1; save(); });
    for(const fn of ['tourLines', 'tourGift', 'celeTalk']){
      const c = await p.evaluate(fn => { delete S.tips.gift; const keep = window[fn]; window[fn] = () => { throw new Error('test ' + fn); };
        try{ runEnglish(PATH[0]); L.hooks.finish(L); } finally { window[fn] = keep; }
        return { cele:!!document.querySelector('.celebrate'), cont:!document.getElementById('cont').hidden && document.getElementById('cont').offsetHeight > 0 }; }, fn);
      if(!c.cele || !c.cont) fail(`(w) ${fn} throwing took the celebration away: ` + JSON.stringify(c));
      await p.click('#cont'); await p.waitForTimeout(300);
      if(await p.$('.celebrate') || !await p.$('#map, .hub') || await p.evaluate(() => !!L)) fail(`(w) ${fn} throwing: "ממשיכים" did not lead on`);      // the gift leads home, else to the map
      await p.evaluate(() => { tourClose(); L = null; hub('tour'); });
    }
    await p.evaluate(() => { tourRun('replay'); for(let k = 1; k < 6; k++) document.querySelector('.tour-next').click(); });
    await p.reload(); await p.waitForTimeout(250); await p.click('.pbtn'); await p.waitForSelector('.hub'); await p.waitForTimeout(300);
    if(await p.$('.tour')) fail('(w) the tour came back after a reload mid-tour');
    await p.context().close();
  });

  await browser.close();
  console.log(errs.length ? errs.join('\n') : 'tour ok');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
