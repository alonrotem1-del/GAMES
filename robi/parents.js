/* Parents' dashboard: progress charts built from the profile's own records.
   Recording: after every rewarded lesson the day record gets
     en / ma   lessons per subject
     q / ok    questions answered on the first try / answered right on the first try
     known     English words known (s ≥ 1) after an English lesson
     m[skill]  [first-try questions, first-try right] per math skill
   Older profiles have only {lessons, ms}; the dashboard falls back gracefully. */

AFTER_LESSON.push((L, d) => {
  const n = L.node || {};
  if(/^m/.test(n.kind || '')){
    d.ma = (d.ma || 0) + 1; d.m = d.m || {};
    // first-try stats per skill: every first-try miss comes back once as a retry:1 copy
    const per = {};
    L.items.forEach(it => {
      if(it.t !== 'math' || it.noStar || !it.skill) return;
      const r = per[it.skill] || (per[it.skill] = { q:0, miss:0 });
      if(!it.retry) r.q++; else if(it.retry === 1) r.miss++;
    });
    Object.entries(per).forEach(([id, r]) => { if(!r.q) return; const m = d.m[id] || (d.m[id] = [0, 0]); m[0] += r.q; m[1] += Math.max(0, r.q - r.miss); });
  } else {
    d.en = (d.en || 0) + 1;
    d.known = Object.values(S.words).filter(w => w.s >= 1).length;
  }
  d.q = (d.q || 0) + (L.scored || 0); d.ok = (d.ok || 0) + (L.firstOk || 0);
});

const PD_DAYS = ['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'];
const pdEsc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pdKey = dt => dt.getFullYear() + '-' + String(dt.getMonth()+1).padStart(2,'0') + '-' + String(dt.getDate()).padStart(2,'0');
const pdFmt = dt => `${dt.getDate()}.${dt.getMonth()+1}`;
const pdSum = a => a.reduce((s, x) => s + x, 0);
const pdPlayed = r => !!r && ((r.lessons || 0) > 0 || (r.ms || 0) > 0 || (r.lm || 0) > 0);      // a day with app time only (no lesson) is not a practice day
/* learning minutes: time in lessons, each pause counted up to 30 s (core.js actTick). A day from before that has no lm: its lesson time (ms) */
const pdMin = r => pdPlayed(r) ? Math.max(1, Math.round((r.lm != null ? r.lm : r.ms || 0) / 60000)) : 0;
/* app minutes: all the time with Robi (games and slime too); never less than the learning minutes */
const pdAppMin = r => r && r.app ? Math.max(pdMin(r), Math.round(r.app / 60000)) : 0;
/* day records are checked when a save or a code is loaded; what is drawn here is made a number again, as it is drawn */
const pdNum = v => Math.min(1e12, Math.max(0, +v || 0));
const pdDay = r => !isObj(r) ? null : { lessons:pdNum(r.lessons), ms:pdNum(r.ms), en:pdNum(r.en), ma:pdNum(r.ma), q:pdNum(r.q), ok:pdNum(r.ok),
  known: r.known == null ? null : pdNum(r.known), m: isObj(r.m) ? r.m : null, lm: r.lm == null ? null : pdNum(r.lm), app: r.app == null ? null : pdNum(r.app) };
/* a round step for chart lines (1, 2 or 5 times ten to a power, at least lo) that splits top into at most `parts`:
   a day with a lesson left open for days, or a huge word count, still draws a few lines */
const pdStep = (top, lo, parts) => { for(let s = 1; s < 1e15; s *= 10) for(const f of [1, 2, 5]) if(s * f >= lo && s * f * parts >= top) return s * f; return Math.max(lo, top); };
const pl = (n, one, many) => n === 1 ? one : `${n} ${many}`;          // Hebrew: "מילה אחת" but "3 מילים"
const plMin = n => pl(n, 'דקה אחת', 'דקות'), plWord = n => pl(n, 'מילה אחת', 'מילים');

/* home activities by topic family (parents' plural voice, so no gendered verbs) */
const PD_FAMILY = [
  ['frac',    /frac|mixed|equiv|quot|fmul|fdiv|part|ratio/],
  ['measure', /clock|time|coins|len|units|dur|cal|day/],
  ['dec',     /dec|f2d|d10|dmul|ddiv|pct/],
  ['mul',     /mul|table|div|rem|^pi$|prime|vmul/],
  ['geo',     /shape|angle|area|rect|quad|circle|box|vol|solid|tri|comp|deg/],
  ['add',     /add|as100|col|word|noCalc|ops|mean/],
  ['num',     /count|cmp|place|nl|order|seq|parity|tens|big|round/],
];
const pdFamily = id => { const k = (id.split('.')[1] || ''); const f = PD_FAMILY.find(([, re]) => re.test(k)); return f ? f[0] : 'add'; };
const PD_ACTS = {
  num: [['מספרים בדרך','קוראים יחד מספרים על בניינים ושלטים: כמה מאות, כמה עשרות וכמה אחדות יש בהם?','2 דקות, בדרך'],
        ['מי גדול יותר?','כל אחד כותב מספר על פתק בסתר. פותחים יחד ומחליטים מי גדול, ובכמה.','5 דקות, בבית'],
        ['סופרים בקפיצות','סופרים יחד בקפיצות של 2, 5 או 10, קדימה ואחורה, תוך כדי הליכה.','2 דקות, בכל רגע']],
  add: [['קופה בסופר','בקניות מחברים יחד שני מחירים בעיגול, ובודקים כמה עודף נקבל.','5 דקות, בסופר'],
        ['המספר החסר','אחד אומר "20 ועוד משהו זה 35", והשני מגלה מה חסר. אחר כך מתחלפים.','2 דקות, בנסיעה'],
        ['סיפור מספרים','ממציאים שאלה מהחיים: "היו 12 עוגיות ואכלנו 5". פותרים יחד, ואז מתחלפים בתפקידים.','5 דקות, בארוחה']],
  mul: [['חלוקה הוגנת','מחלקים ענבים או קוביות שווה בשווה בין כמה צלחות. כמה בכל צלחת, וכמה נשאר?','5 דקות, בארוחה'],
        ['גרביים בזוגות','מקפלים כביסה יחד וסופרים בזוגות: 2, 4, 6. כמה גרביים יש בשבעה זוגות?','5 דקות, בקיפול כביסה'],
        ['תרגיל ברמזור','בכל רמזור אדום שואלים תרגיל כפל אחד, ומתחלפים בתפקידים.','2 דקות, בנסיעה']],
  frac: [['פיצה של חצאים ורבעים','חותכים פיתה או פיצה לחצאים ולרבעים ושואלים: מה יותר, חצי או שלושה רבעים? ולמה?','5 דקות, בארוחת ערב'],
         ['כוסות מדידה','במטבח ממלאים שליש כוס וחצי כוס מים ומשווים. מנחשים קודם, ובודקים אחר כך.','5 דקות, תוך כדי בישול'],
         ['מי קרוב יותר לשלם?','שבע שמיניות או חמש שישיות? מי שחסר לו פחות כדי להגיע ל-1 הוא הגדול.','2 דקות, בדרך לבית הספר']],
  dec: [['מחירים עם נקודה','בסופר משווים שני מחירים, כמו 4.90 ו-4.50: מה זול יותר, ובכמה?','5 דקות, בסופר'],
        ['שלט הנחה','מוצאים שלט של 10% או 50% הנחה ומחשבים יחד כמה יעלה המוצר.','2 דקות, בחנות'],
        ['בקבוקים עשרוניים','ממלאים חצי ליטר ורבע ליטר מים, כותבים את זה כ-0.5 ו-0.25 ומשווים.','5 דקות, במטבח']],
  geo: [['ציד צורות','מחפשים בבית משולש, ריבוע, מלבן ועיגול. מי מוצא יותר בדקה אחת?','2 דקות, בבית'],
        ['זוויות בידיים','עושים עם הידיים זווית ישרה, חדה וקהה, ומחפשים זוויות כאלה בחדר.','2 דקות, בכל רגע'],
        ['שטח במרצפות','סופרים כמה מרצפות יש מתחת לשטיח או במרפסת: אורך כפול רוחב.','5 דקות, בבית']],
  measure: [['מה השעה?','כמה פעמים ביום שואלים מה השעה בשעון מחוגים, ובעוד כמה דקות יוצאים.','1 דקה, כמה פעמים ביום'],
            ['מודדים בצעדים','מודדים את החדר בצעדים ואחר כך במטר. מה יצא יותר, ולמה?','5 דקות, בבית'],
            ['חנות אמיתית','משחקים בחנות עם מטבעות אמיתיים: קונים, משלמים ומחזירים עודף.','5 דקות, בבית']],
  en: [['Robot says','משחקים "רובי אומר" באנגלית: jump, sit, clap, והילדים עושים. אחר כך הם נותנים את ההוראות.','2 דקות, בכל רגע'],
       ['מילה של היום','בוחרים מילה מהמשחק ומשתמשים בה באנגלית כל היום, למשל water או dog.','כל היום']],
};
const PD_FAMNAME = { num:'מספרים וערך המקום', add:'חיבור וחיסור', mul:'כפל וחילוק', frac:'שברים', dec:'עשרוניים ואחוזים', geo:'צורות ושטח', measure:'זמן, כסף ומדידה' };

/* 56 days ending today, oldest first */
function pdRange(P, n){
  const out = [], t = new Date(); t.setHours(12, 0, 0, 0);
  for(let i = n - 1; i >= 0; i--){ const dt = new Date(t); dt.setDate(t.getDate() - i); const k = pdKey(dt); out.push({ dt, k, r: hasKey(P.days, k) ? pdDay(P.days[k]) : null }); }
  return out;
}
function pdTopics(P, D){
  const now = Object.create(null), prev = Object.create(null);     // topic ids come from saved data: no inherited keys
  D.forEach((x, i) => { const m = x.r && x.r.m; if(!m) return; const tgt = i >= D.length - 28 ? now : prev;
    Object.entries(m).forEach(([id, v]) => { if(!Array.isArray(v)) return; const a = tgt[id] || (tgt[id] = [0, 0]); a[0] += pdNum(v[0]); a[1] += pdNum(v[1]); }); });
  let rows = Object.entries(now).filter(([id, a]) => hasKey(SK, id) && a[0] > 0)
    .map(([id, [q, ok]]) => ({ id, q, now: Math.round(100 * ok / q), prev: prev[id] && prev[id][0] >= 3 ? Math.round(100 * prev[id][1] / prev[id][0]) : null }));
  const fromLog = rows.length > 0;
  // older profiles: all-time record per skill (every attempt counts there, retries included)
  if(!fromLog) rows = Object.entries(P.math.skills).filter(([id, r]) => hasKey(SK, id) && isObj(r) && pdNum(r.n) > 0).map(([id, r]) => ({ id, q: pdNum(r.n), now: Math.round(100 * pdNum(r.ok) / pdNum(r.n)), prev: null }));
  rows = rows.sort((a, b) => b.q - a.q).slice(0, 7).sort((a, b) => b.now - a.now || b.q - a.q);
  const cand = rows.filter(r => r.q >= 4), low = cand.length ? cand.reduce((a, b) => b.now < a.now ? b : a) : null;
  return { rows, fromLog, weak: low && low.now < 80 ? low : null, low, weakAll: cand.filter(r => r.now < 80).sort((a, b) => a.now - b.now) };
}
/* what is hard now, by name, at most five: up to two maths topics under 80%, then the English words and sentences missed most (m, english.js) that are
   still new (s ≤ 2); with fewer, ones seen once whose review is due (a save from before misses were counted has only these) */
function pdHard(P, T){
  const now = Date.now(), v = x => Array.isArray(x) ? x[P.gender === 'f' ? 1 : 0] : x, ma = T.weakAll.slice(0, 2);
  const all = Object.entries(P.words).map(([k, r]) => ({ r, w:WORDMAP.get(k) })).concat(Object.entries(P.sent || {}).map(([k, r]) => ({ r, w:S3MAP.get(k) }))).filter(x => x.w && x.r.s >= 1);
  const missed = all.filter(x => x.r.m && x.r.s <= 2).sort((a, b) => b.r.m - a.r.m || a.r.due - b.r.due), once = all.filter(x => !x.r.m && x.r.s === 1 && x.r.due <= now).sort((a, b) => a.r.due - b.r.due);
  return { ma, en: missed.concat(once).slice(0, 5 - ma.length).map(x => ({ en:x.w.en, he:v(x.w.he) })) };
}
/* the top card, "הערב, 5 דקות": the hard ones by name (an English one with its Hebrew and a button that says it) and one thing to do tonight */
function pdTonight(hard, act){
  const li = hard.ma.map(r => `<li><span class="em" aria-hidden="true">${SK[r.id].icon}</span><p><b>${pdEsc(SK[r.id].name)}</b><small>${r.now}% הצלחה</small></p></li>`)
    .concat(hard.en.map(x => `<li><button type="button" class="pd-say" data-say="${pdEsc(x.en)}" aria-label="להשמיע: ${pdEsc(x.en)}">${ICON.speaker}</button><p><b class="en">${pdEsc(x.en)}</b><small>${pdEsc(x.he)}</small></p></li>`));
  return `<section class="pd-card pd-now"><h3>הערב, 5 דקות</h3>
    ${li.length ? `<p class="sub">מה קשה עכשיו</p><ul class="pd-hard">${li.join('')}</ul>` : ''}
    <div class="pd-act"><h4>${pdEsc(act[0])}</h4><p>${act[3] ? act[1] : pdEsc(act[1])}</p><span class="t">${pdEsc(act[2])}</span></div></section>`;
}

function parentsDash(el, P){
  const v = (m, f) => P.gender === 'f' ? f : m, name = pdEsc(P.name || 'הילד');
  const D = pdRange(P, 56), D28 = D.slice(28), wk = D.slice(49), pw = D.slice(42, 49), last14 = D.slice(42);
  const min = x => pdMin(x.r);
  const days = wk.filter(x => pdPlayed(x.r)).length, pdays = pw.filter(x => pdPlayed(x.r)).length;
  const mins = pdSum(wk.map(min)), pmins = pdSum(pw.map(min));
  const lessons = pdSum(wk.map(x => (x.r && x.r.lessons) || 0));
  const qa = a => { const q = pdSum(a.map(x => (x.r && x.r.q) || 0)), ok = pdSum(a.map(x => (x.r && x.r.ok) || 0)); return q ? Math.round(100 * ok / q) : null; };
  const acc = qa(wk), pacc = qa(pw);
  const wordsNow = Object.values(P.words).filter(w => w.s >= 1).length, due = Object.values(P.words).filter(w => w.s >= 1 && w.due <= Date.now()).length;
  // known words per day: recorded after English lessons, carried forward; today is always the live count
  let carry = null; const kn = D28.map((x, i) => { if(x.r && x.r.known != null) carry = x.r.known; return i === 27 && (wordsNow || carry != null) ? wordsNow : carry; });
  const newWk = kn[20] != null ? wordsNow - kn[20] : null, newPw = kn[20] != null && kn[13] != null ? kn[20] - kn[13] : null;
  const T = pdTopics(P, D), anyMath = T.rows.length > 0, anyEn = wordsNow > 0 || D28.some(x => x.r && x.r.en);
  const anyDays = Object.values(P.days).some(pdPlayed);

  if(!anyDays && !anyMath && !anyEn){
    el.innerHTML = `<div class="pd-empty"><h2>עוד אין נתונים על ${name}</h2><p>אחרי כמה שיעורים יופיעו כאן זמן התרגול, הנושאים בחשבון והמילים באנגלית, וגם רעיונות לתרגול משותף בבית.</p></div>`;
    return;
  }
  const lastDay = [...D].reverse().find(x => pdPlayed(x.r));
  const allDays = Object.keys(P.days).filter(k => pdPlayed(P.days[k])).sort();
  let title = days ? `${name} ${v('תרגל','תרגלה')} ${days} מתוך 7 הימים האחרונים.` :
    `${name} לא ${v('תרגל','תרגלה')} בשבוע האחרון.${lastDay ? ` התרגול האחרון היה ב-${pdFmt(lastDay.dt)}.` : allDays.length ? ` התרגול האחרון היה ב-${allDays[allDays.length-1].split('-').reverse().slice(0,2).map(Number).join('.')}.` : ''}`;
  if(T.weak) title += ` כדאי לחזק עכשיו: ${pdEsc(SK[T.weak.id].name)}.`;
  else if(newWk > 0) title += newWk === 1 ? ' מילה חדשה אחת באנגלית השבוע.' : ` ${newWk} מילים חדשות באנגלית השבוע.`;

  const dl = (n, unit) => n == null ? '' : n === 0 ? `<span class="d">כמו בשבוע שעבר</span>` : `<span class="d ${n > 0 ? 'up' : ''}">${n > 0 ? '▲' : '▼'} ${Math.abs(n)}${unit} מהשבוע שעבר</span>`;
  const tiles = [
    ['ימי תרגול השבוע', `${days}<small> מתוך 7</small>`, dl(days - pdays, '')],
    // out of the app minutes only when every practice day of the week has them (a day from before the update has no app time)
    ['דקות למידה השבוע', `${mins}`, days && wk.every(x => !pdPlayed(x.r) || x.r.app != null) ? `<span class="d">מתוך ${plMin(pdSum(wk.map(x => pdAppMin(x.r))))} באפליקציה</span>` : dl(mins - pmins, '')],
    ['הצלחה בניסיון ראשון', acc == null ? '–' : `${acc}%`, acc == null ? `<span class="d">${days ? 'יוצג מהשיעור הבא' : 'אין שיעורים השבוע'}</span>` : dl(pacc == null ? null : acc - pacc, ' נק׳')],
    anyEn ? ['מילים באנגלית', `${wordsNow}`, newWk > 0 ? `<span class="d up">▲ ${newWk === 1 ? 'מילה חדשה' : newWk + ' חדשות'} השבוע</span>` : `<span class="d">${due === 1 ? 'אחת מחכה' : due + ' מחכות'} לחזרה</span>`]
          : ['נושאים בחשבון', `${Object.values(P.math.skills).filter(r => r.s > 0).length}`, `<span class="d">כיתה ${GRADES[P.grade-1]}</span>`]
  ];

  // 14 days of minutes, time runs right to left like the page
  const top = Math.max(20, Math.ceil(Math.max(...last14.map(min)) / 5) * 5), pct = m => Math.min(m, top) / top * 100;
  const ticks = [], tstep = top > 30 ? pdStep(top, 10, 10) : 5; for(let t = 0; t <= top; t += tstep) ticks.push(t);
  const dayLbl = x => `יום ${PD_DAYS[x.dt.getDay()]} ${pdFmt(x.dt)}`;
  const bars = `<div class="pd-bars">${ticks.map(t => `<div class="gl" style="bottom:${pct(t)}%"><span>${t}</span></div>`).join('')}
      <div class="rec" style="bottom:${pct(10)}%;height:${pct(15) - pct(10)}%"></div>
      <div class="cols">${last14.map((x, i) => { const m = min(x), now = i === 13;
        return `<div class="col${now ? ' today' : ''}" tabindex="0" data-v="${m ? plMin(m) + (x.r.lessons ? `, ${pl(x.r.lessons, 'שיעור אחד', 'שיעורים')}` : '') : 'בלי תרגול'}" data-l="${dayLbl(x)}${now ? ', היום עד עכשיו' : ''}">${m ? `<i${x.r.lm == null ? ' class="old"' : ''} style="height:${pct(m)}%"></i>` : ''}${now && m ? `<em style="bottom:${pct(m)}%">${m}</em>` : ''}</div>`; }).join('')}</div></div>
    <div class="pd-xax">${last14.map(x => `<span>${PD_DAYS[x.dt.getDay()].replace('׳','')}</span>`).join('')}</div>
    <div class="pd-wk"><span>שבוע שעבר</span><span>השבוע</span></div>`;
  const avg = days ? Math.round(mins / days) : 0;

  // 4-week calendar, Sunday-first weeks (Sunday on the right)
  const first = D28[0].dt, start = new Date(first); start.setDate(first.getDate() - first.getDay());
  const cells = []; for(let d = new Date(start); cells.length < 35; d.setDate(d.getDate() + 1)) cells.push(new Date(d));
  const rows = Math.ceil((Math.round((D28[27].dt - start) / 864e5) + 1) / 7) * 7;
  const d28 = D28.filter(x => pdPlayed(x.r)).length;
  const cal = PD_DAYS.map(d => `<div class="h">${d}</div>`).join('') + cells.slice(0, rows).map(d => {
    const i = Math.round((d - first) / 864e5); if(i < 0 || i > 27) return `<div class="c out" aria-hidden="true"></div>`;
    const m = min(D28[i]), b = !m ? '' : m < 10 ? 'b1' : m <= 15 ? 'b2' : 'b3';
    return `<div class="c ${b}${i === 27 ? ' now' : ''}" tabindex="0" data-v="${m ? plMin(m) : 'בלי תרגול'}" data-l="${PD_DAYS[d.getDay()]} ${pdFmt(d)}">${d.getDate()}</div>`; }).join('');

  // math topics: first-try accuracy, last 4 weeks vs the 4 weeks before
  let mathCard = '';
  if(anyMath){
    const lo = Math.min(40, ...T.rows.map(r => Math.floor(Math.min(r.now, r.prev == null ? 100 : r.prev) / 10) * 10)), sx = x => (x - lo) / (100 - lo) * 100;
    const note = r => { const g = +(r.id.match(/^g(\d)/) || [])[1]; return g && g < P.grade ? `חזרה מכיתה ${GRADES[g-1]}` : (r.prev == null && T.fromLog ? 'חדש בחודש האחרון' : ''); };
    const mt = T.weak ? `חשבון: כדאי לחזק את ${pdEsc(SK[T.weak.id].name)}` : T.rows.every(r => r.now >= 80) ? 'חשבון: כל הנושאים מעל 80%' : `חשבון: ${pdEsc(SK[T.rows[0].id].name)} הכי חזק`;
    mathCard = `<section class="pd-card"><h3>${mt}</h3>
      <p class="sub">${T.fromLog ? 'הצלחה בניסיון הראשון, 4 השבועות האחרונים מול 4 השבועות שלפניהם. עיגול ריק: קודם. עיגול מלא: עכשיו.' : 'הצלחה מכל הזמן, כולל ניסיונות חוזרים. מעכשיו נשמרת גם ההצלחה בניסיון הראשון לפי שבוע.'}</p>
      ${T.rows.map(r => { const w = T.weak && r.id === T.weak.id, a = r.prev == null ? r.now : Math.min(r.prev, r.now), b = r.prev == null ? r.now : Math.max(r.prev, r.now);
        return `<div class="pd-topic${w ? ' weak' : ''}" tabindex="0" data-v="${r.now}%${r.prev == null ? '' : ` (בחודש שלפני ${r.prev}%)`}" data-l="${pdEsc(SK[r.id].name)}, ${pl(r.q, 'שאלה אחת', 'שאלות')}">
          <div class="n">${pdEsc(SK[r.id].name)}${w ? '<span class="tag">לחיזוק</span>' : ''}${note(r) ? `<small>${note(r)}</small>` : ''}</div>
          <div class="trk">${r.prev == null ? '' : `<span class="seg" style="right:${sx(a)}%;width:${sx(b) - sx(a)}%"></span><span class="p" style="right:${sx(r.prev)}%"></span>`}<span class="c2" style="right:${sx(r.now)}%"></span></div>
          <div class="val">${r.now}%${r.prev == null ? '' : r.now === r.prev ? '<small class="eq">=</small>' : `<small class="${r.now > r.prev ? '' : 'dn'}">${r.now > r.prev ? '▲' : '▼'} ${Math.abs(r.now - r.prev)}</small>`}</div></div>`; }).join('')}
      <div class="pd-scale"><span></span><div><span>${lo}%</span><span>${Math.round((lo + 100) / 2)}%</span><span>100%</span></div><span></span></div>
      <p class="pd-read" aria-live="polite">נגיעה בשורה מראה כמה שאלות היו.</p>
      <details><summary>הצגה כטבלה</summary><div class="scroll"><table><tr><th>נושא</th><th>נכון בניסיון ראשון, 4 השבועות האחרונים</th><th>4 השבועות שלפני</th><th>שאלות</th></tr>${T.rows.map(r => `<tr><td>${pdEsc(SK[r.id].name)}</td><td>${r.now}%</td><td>${r.prev == null ? '–' : r.prev + '%'}</td><td>${r.q}</td></tr>`).join('')}</table></div></details>
    </section>`;
  }

  // English: words known over 4 weeks
  let enCard = '';
  if(anyEn){
    const pts = kn.map((y, i) => y == null ? null : [i, y]).filter(Boolean);
    const sub = pts.length > 1 ? (newWk != null ? `${newWk === 1 ? 'מילה חדשה אחת' : newWk + ' מילים חדשות'} השבוע${newPw != null ? `, לעומת ${newPw} בשבוע שעבר` : ''}.` : 'המילים שנלמדו מאז שהתחיל המעקב.')
      : 'הגרף יתמלא מהשיעורים הבאים באנגלית. עד עכשיו:';
    enCard = `<section class="pd-card"><h3>אנגלית: ${plWord(wordsNow)} ${v('שהוא מכיר','שהיא מכירה')}</h3><p class="sub">${sub}</p>
      ${pts.length > 1 ? `<div class="pd-fig" id="pd-words"></div>` : ''}
      <div class="pd-duo"><span><b>${due}</b> ${due === 1 ? 'מילה מחכה' : 'מילים מחכות'} לחזרה היום</span><span><b>${wordsNow}</b> ${wordsNow === 1 ? 'מילה' : 'מילים'} בסך הכול</span></div>
      ${pts.length > 1 ? `<p class="pd-read" aria-live="polite">נגיעה בגרף מראה כמה מילים היו באותו יום.</p>` : ''}
    </section>`;
  }

  // the best of the week
  const best = [];
  const up = T.rows.filter(r => r.prev != null && r.now > r.prev).sort((a, b) => (b.now - b.prev) - (a.now - a.prev))[0];
  if(up) best.push([`▲ ${up.now - up.prev}`, `נקודות ב${pdEsc(SK[up.id].name)}, השיפור הגדול ביותר החודש`]);
  const wm = wk.map(min), bi = wm.indexOf(Math.max(...wm));
  if(wm[bi] > 0) best.push([`${wm[bi]} דק׳`, `התרגול הארוך ביותר השבוע, ביום ${PD_DAYS[wk[bi].dt.getDay()]}`]);
  if(newWk > 0) best.push([`${newWk}`, newWk === 1 ? 'מילה חדשה באנגלית השבוע' : 'מילים חדשות באנגלית השבוע']);
  if(lessons > 0) best.push([`${lessons}`, lessons === 1 ? 'שיעור שהושלם השבוע' : 'שיעורים שהושלמו השבוע']);
  if(acc != null && acc >= 85) best.push([`${acc}%`, 'הצלחה בניסיון ראשון השבוע']);

  // activities for home: the weak math topic, otherwise English, otherwise the lowest math topic
  let homeTitle, homeSub, acts;
  if(T.weak || (!anyEn && T.low)){
    const t = T.weak || T.low, fam = pdFamily(t.id);
    homeTitle = `מה לתרגל יחד בבית: ${pdEsc(SK[t.id].name)}`;
    homeSub = `${t.now}% הצלחה${T.fromLog ? ' בניסיון ראשון' : ''} ב${PD_FAMNAME[fam]}. משחק קצר בבית מחבר את זה לחיים.`;
    acts = PD_ACTS[fam];
  } else if(anyEn){
    // the level the child plays now on the road (english-levels.js); with every stage done, the level's first world (as before levels)
    const lv = roadLv(P), path = levelPath(lv), ci = currentIndex(lv, P), u = unitOf(path[ci < path.length ? ci : 0]);
    // (a level-3 name is a question: in quotes). The parents see the level (never the child): with a level saved, or past level 1
    homeTitle = `מה לתרגל יחד בבית: ${wq(u.name)} באנגלית${isObj(P.eng) || lv > 1 ? ` · רמה ${lv}` : ''}`;
    homeSub = due ? `${due} מילים מחכות לחזרה. חזרה קצרה ושמחה בבית עוזרת למילים להישאר.` : 'חזרה קצרה ושמחה בבית עוזרת למילים להישאר.';
    acts = [[`${u.name} (${u.en})`, u.home, '5 דקות, בבית', true], ...PD_ACTS.en];
  }

  // tonight's one thing (the top card): a game with the hard words when it is the English that is hard, else the first activity; the home section keeps the others
  const hard = pdHard(P, T), wordsAct = !hard.ma.length && hard.en.length >= 3, tonight = !acts ? null
    : wordsAct ? ['המילים הקשות של השבוע', 'משמיעים מילה מהרשימה, והילדים מראים אותה, מציירים או אומרים מה היא בעברית. אחר כך מתחלפים.', '5 דקות, בבית'] : acts[0];
  if(acts && !wordsAct) acts = acts.slice(1);
  const two = mathCard && enCard;
  el.innerHTML = `
    <p class="pd-range">תקופה: ${pdFmt(D28[0].dt)}–${pdFmt(D28[27].dt)} · כיתה ${GRADES[P.grade-1]}</p>
    <h2 class="pd-title">${title}</h2>
    ${tonight ? pdTonight(hard, tonight) : ''}
    <div class="pd-tiles">${tiles.map(([l, val, d]) => `<div class="pd-tile"><div class="l">${l}</div><div class="v">${val}</div>${d}</div>`).join('')}</div>
    <div class="pd-grid two">
      <section class="pd-card"><h3>זמן תרגול ביום</h3>
        <p class="sub">${days ? `ממוצע ${avg === 1 ? 'של דקה אחת' : avg + ' דקות'} ביום תרגול השבוע.` : 'השבוע עוד לא היה תרגול.'} המחקר ממליץ על 10–15 דקות ביום.</p>
        ${bars}
        <div class="pd-legend"><span><i class="lg-rec"></i>טווח מומלץ: 10–15 דקות</span><span><i class="lg-now"></i>היום, עד עכשיו</span></div>
        <p class="note pd-tnote">זמן למידה: רק בתוך שיעורים. הפסקה של יותר מחצי דקה נספרת כחצי דקה. זמן באפליקציה: כל הזמן עם רובי, גם משחק וסליים.${last14.some(x => pdPlayed(x.r) && x.r.lm == null) ? ' עמודה בהירה: יום מלפני העדכון, שבו נספר כל הזמן של השיעור.' : ''}</p>
        <p class="pd-read" aria-live="polite">נגיעה בעמודה מראה את הפרטים.</p>
        <details><summary>הצגה כטבלה</summary><div class="scroll"><table><tr><th>תאריך</th><th>יום</th><th>דקות</th><th>שיעורים</th></tr>${last14.map(x => `<tr><td>${pdFmt(x.dt)}</td><td>${PD_DAYS[x.dt.getDay()]}</td><td>${min(x)}</td><td>${(x.r && x.r.lessons) || 0}</td></tr>`).join('')}</table></div></details>
      </section>
      <section class="pd-card"><h3>ימי תרגול</h3><p class="sub">${d28} מתוך 28 הימים האחרונים.</p>
        <div class="pd-cal">${cal}</div>
        <div class="pd-legend"><span><i></i>בלי תרגול</span><span><i class="b1"></i>עד 9 דק׳</span><span><i class="b2"></i>10–15 דק׳</span><span><i class="b3"></i>16 דק׳ ומעלה</span></div>
        <p class="pd-read" aria-live="polite">נגיעה ביום מראה כמה דקות היו.</p>
      </section>
    </div>
    ${mathCard || enCard ? `<div class="pd-grid${two ? ' two' : ''}">${mathCard}${enCard}</div>` : ''}
    <div class="pd-grid">
      ${best.length ? `<section class="pd-card"><h3>הכי טוב השבוע</h3><ul class="pd-best">${best.slice(0, 3).map(([b, t]) => `<li><b>${b}</b><span>${t}</span></li>`).join('')}</ul></section>` : ''}
      ${acts ? `<section class="pd-card"><h3>${homeTitle}</h3><p class="sub">${homeSub}</p><div class="pd-acts">${acts.slice(0, 3).map(([hd, p, t, html]) => `<div class="pd-act"><h4>${pdEsc(hd)}</h4><p>${html ? p : pdEsc(p)}</p><span class="t">${pdEsc(t)}</span></div>`).join('')}</div></section>` : ''}
    </div>`;

  // one readout per card instead of floating tooltips (works with touch and keyboard)
  const read = e => { const m = e.target.closest && e.target.closest('[data-v]'); if(!m || !el.contains(m)) return; const r = m.closest('.pd-card') && m.closest('.pd-card').querySelector('.pd-read'); if(r) r.textContent = `${m.dataset.l}: ${m.dataset.v}`; };
  el.onclick = e => { const b = e.target.closest && e.target.closest('.pd-say'); if(b){ say(b.dataset.say); return; } read(e); }; el.onpointerover = read; el.onfocusin = read;

  const fig = el.querySelector('#pd-words');
  if(fig){
    const draw = () => {
      if(!fig.isConnected){ if(window.__pdro) window.__pdro.disconnect(); return; }
      const W = fig.clientWidth, H = fig.clientHeight; if(W < 120 || H < 80) return;
      const vals = kn.filter(y => y != null), mx = Math.max(...vals), step = mx > 320 ? pdStep(mx, 50, 8) : mx > 80 ? 40 : mx > 40 ? 20 : mx > 16 ? 10 : 5, tp = Math.max(step, Math.ceil(mx / step) * step);
      const mR = 30, mL = 30, mT = 16, mB = 24, x = i => W - mR - i / 27 * (W - mR - mL), y = val => mT + (1 - val / tp) * (H - mT - mB);
      const P2 = kn.map((val, i) => val == null ? null : [x(i), y(val)]), seg = P2.filter(Boolean), pts = seg.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
      const fi = kn.findIndex(val => val != null), ticks = []; for(let t = 0; t <= tp; t += step) ticks.push(t);
      fig.innerHTML = `<svg role="img" aria-label="מילים באנגלית לאורך ארבעה שבועות">
        ${ticks.map(t => `<line x1="${mL}" x2="${W - mR}" y1="${y(t)}" y2="${y(t)}" stroke="var(--pd-grid)"/><text x="${W - mR + 6}" y="${y(t) + 4}" text-anchor="start">${t}</text>`).join('')}
        ${(W < 280 ? [0, 14] : [0, 7, 14, 21]).map(i => `<text x="${x(i)}" y="${H - 4}" text-anchor="middle">${pdFmt(D28[i].dt)}</text>`).join('')}
        <polygon points="${x(fi)},${y(0)} ${pts} ${x(27)},${y(0)}" fill="var(--pd-wash)"/>
        <polyline points="${pts}" fill="none" stroke="var(--pd-acc)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
        <circle cx="${x(27)}" cy="${y(kn[27])}" r="5" fill="var(--pd-acc)" stroke="var(--pd-card)" stroke-width="2"/>
        <text x="${x(27) + 8}" y="${y(kn[27]) - 12}" text-anchor="end" class="hi">${plWord(kn[27])}</text>
        ${kn.map((val, i) => val == null ? '' : `<rect x="${x(i) - (W - mR - mL) / 54}" y="${mT}" width="${(W - mR - mL) / 27}" height="${H - mT - mB}" fill="transparent" data-v="${plWord(val)}" data-l="${pdFmt(D28[i].dt)}"/>`).join('')}
      </svg>`;
    };
    if(window.__pdro) window.__pdro.disconnect();
    window.__pdro = new ResizeObserver(draw); window.__pdro.observe(fig);
  }
}
