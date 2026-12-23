'use strict';
/* Stage B: catalog.json + catalog.md from ../jobs (enumerate.js), ../exact (exactcount.js), ../live-check.json (live.js) and the
   browser validation (validate.js: 486/486). */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const { load } = require('./engine.js');
const BASE = '/tmp/claude-0/s/597170894939/scratchpad/mathvoice';
const E = load();
const MLINES = E.MATH_SRC.split('\n'), CLINES = E.CORE_SRC.split('\n');
const TOUR_SRC = fs.readFileSync('/home/user/GAMES/robi/tour.js', 'utf8');
const findL = (lines, re, from) => { for(let i = (from || 0); i < lines.length; i++) if(re.test(lines[i])) return i + 1; return null; };
const RANGES = {}; MLINES.forEach((ln, i) => { const m = ln.match(/^skill\('([^']+)'/); if(m){ let j = i; while(j < MLINES.length && !/^\}\);/.test(MLINES[j])) j++; RANGES[m[1]] = [i + 1, j + 1]; } });

/* ---------- where the game speaks ---------- */
const L = {
  mathCue:findL(CLINES, /^function mathCue\(p, c\)\{/), mathCueSay:findL(CLINES, /if\(readQ\) sayHe\(heMath\(p\.q\)\)/),
  heMath:findL(CLINES, /^const heMath = html =>/), HE_SIGN:findL(CLINES, /^const HE_SIGN = /), heTime:findL(CLINES, /^const heTime = /),
  cleanHe:findL(CLINES, /^const cleanHe = /), heParts:findL(CLINES, /^const heParts = /), sayHe:findL(CLINES, /^const sayHe = /),
  heRec:findL(CLINES, /^function heRec\(t\)\{/), speak:findL(CLINES, /^function speak\(text, lang, rate, quick\)\{/), deviceSpeak:findL(CLINES, /^function deviceSpeak\(/),
  prompt:findL(CLINES, /^function prompt\(heText, enText, c\)\{/), bubbleTap:findL(CLINES, /b\.onclick = \(\)=>\{ if\(enText\) say\(cleanHe\(enText\)\); else sayHe\(he\); \};/),
  heNum:findL(CLINES, /^function heNum\(n, f, c\)\{/),
  showHint:findL(MLINES, /const showHint = \(\) =>/), hintSay:findL(MLINES, /if\(S\.settings\.heAudio\)\{ \+\+CUE; sayHe\(heMath\(box\.innerHTML\)\); \}/),
  hintTap:findL(MLINES, /box\.onclick = \(\)=>\{ if\(!box\.hidden/), showSolution:findL(MLINES, /const showSolution = \(\) =>/),
  ansSaid:findL(MLINES, /said = \/\^\[\\p\{L\}\\d\]/), ansSay:findL(MLINES, /else if\(said\)\{ \+\+CUE; sayHe\(said\); \}/), ansHTML:findL(MLINES, /^function ansHTML\(p\)\{/),
  exQ:findL(MLINES, /const q = S\.settings\.heAudio && !p\.expr && cleanHe\(p\.q\)/), exAns:findL(MLINES, /const ans = \/\^\(num\|col\|mc\|yn\)\$\/\.test\(p\.type\)/),
  exSpoken:findL(MLINES, /const spoken = cc \? `נושא חדש:/), exStart:findL(MLINES, /^EX\.mexample = /), exColLoop:findL(MLINES, /if\(p\.type==='col'\) for\(let t=0;t<60;t\+\+\)/),
  colSteps:findL(MLINES, /^function colSteps\(a, b, op\)\{/), colInputHint:findL(MLINES, /hint\(\)\{ if\(i >= k\.steps\.length\) return null;/),
  colBad:findL(MLINES, /if\(input\.step\)\{ showHint\(\);/), exMath:findL(MLINES, /^EX\.math = /), mathCueCall:findL(MLINES, /^  mathCue\(p, c\);/),
  goldSheet:findL(CLINES, /^function goldSheet\(go\)\{/), goldSay:findL(CLINES, /if\(S\.settings\.heAudio\) sayHe\(t\);/, findL(CLINES, /^function goldSheet\(go\)\{/)),
  GOLD_PER_SHINY:findL(CLINES, /GOLD_PER_SHINY\s*=/) || findL(fs.readFileSync('/home/user/GAMES/robi/rewards.js', 'utf8').split('\n'), /GOLD_PER_SHINY\s*=/),
};
const at = (f, a, b) => `${f}:${a}${b && b !== a ? '-' + b : ''}`;
const KINDS = {
  q:{ name:'question, read automatically', trigger:'each new exercise, when the parent turned on Hebrew instructions (S.settings.heAudio). A question with an expression line (p.expr) is read only when its text differs from the last one read in the lesson ("כמה זה?" once a lesson); a question in words every time',
    transform:'heMath(p.q)', site:`${at('math.js', L.mathCueCall)} -> ${at('core.js', L.mathCue, L.mathCueSay)} (mathCue) -> sayHe(heMath(p.q))`, heAudio:true },
  qtap:{ name:'tap on the question bubble', trigger:'the child taps the speech bubble with the question; any time, also with Hebrew instructions off (no heAudio check)',
    transform:'cleanHe(p.q) only: no heMath (fractions, signs and times are left as written)', site:`${at('core.js', L.prompt, L.bubbleTap)} (prompt: b.onclick -> sayHe(he)) -> ${at('core.js', L.sayHe)} sayHe -> cleanHe`, heAudio:false },
  hint:{ name:'hint (after the 1st miss)', trigger:'the 1st wrong answer, the hint power, or a tap on the open hint box (heAudio on)',
    transform:'heMath(box.innerHTML), box = "<b>💡 רמז:</b> " + p.hint (spoken "רמז: ...")', site:`${at('math.js', L.showHint, L.hintSay)} (showHint), tap ${at('math.js', L.hintTap)}`, heAudio:true },
  colhint:{ name:'column-step hint (column exercises)', trigger:'every wrong digit in a column exercise (g3.col, g4.vmul L1-L2), and the hint power: the hint of the column the child is on (heAudio on)',
    transform:'heMath("💡 " + step.hint)', site:`${at('math.js', L.colBad)} -> showHint ${at('math.js', L.showHint, L.hintSay)} -> input.hint() ${at('math.js', L.colInputHint)} -> colSteps ${at('math.js', L.colSteps)}`, heAudio:true },
  answer:{ name:'answer (after the 2nd miss)', trigger:'the 2nd wrong answer (or a column exercise with a column filled in), when the answer is "a number or words": /^[\\p{L}\\d][\\p{L}\\d\\s,.׳״\'"-]*$/u; never for pictures (p.pics)',
    transform:'"התשובה: " + heTime(cleanHe(ansHTML(p))) (no heMath)', site:`${at('math.js', L.showSolution)} showSolution, said at ${at('math.js', L.ansSaid, L.ansSay)}; ansHTML ${at('math.js', L.ansHTML)}`, heAudio:true },
  example:{ name:'worked example', trigger:'the first lesson of a skill (and again after two misses in a row): after "נושא חדש: <skill>", the question when it has no expression line, with " התשובה: " + the answer for num/col/mc/yn (heAudio on). Generated at the item\'s lowest level (gen(it.lo||1)); a column skill at level 2 (or the missed level)',
    transform:'heMath(p.q) + (answer ok ? " התשובה: " + heTime(cleanHe(ansHTML(p))) : "")', site:`${at('math.js', L.exStart)} EX.mexample: ${at('math.js', L.exAns, L.exQ)}`, heAudio:true },
};

/* ---------- skills, grades, warm-up ---------- */
const SKILL = {};
for(const g of [1, 2, 3, 4, 5, 6]) E.MUNITS[g].forEach(u => u.skills.forEach(s => {
  const o = SKILL[s] || (SKILL[s] = { id:s, name:E.SK[s].name, grade:null, track:null, unit:null, warm:[] });
  if(u.warm) o.warm.push({ grade:g, levels:u.lv[s] }); else { o.grade = g; o.track = u.track; o.unit = u.name; }
}));
const exampleLevels = id => {
  const s = SKILL[id]; const set = new Set([1]); s.warm.forEach(w => set.add(w.levels[0]));
  if(id === 'g3.col') return { levels:[2, 3], note:'column skill: the example is a level-2 problem with a carry or borrow (level 3 when level 3 was missed)' };
  if(id === 'g4.vmul') return { levels:[2], note:'column skill: the example is a level-2 problem (level 3 is not a column problem and is skipped)' };
  return { levels:[...set].sort(), note:set.size > 1 ? 'level 1, and the lowest level of its warm-up range' : 'gen(it.lo||1): level 1' };
};

/* ---------- slot types ---------- */
const UNITS = { 'ס״מ':'סנטימטר', 'מ׳':'מטר', 'ק״מ':'קילומטר', 'ק״ג':'קילוגרם', 'גרם':'גרם', 'מ״מ':'מילימטר', 'מ״ל':'מיליליטר', 'ליטר':'ליטר',
  'סמ״ר':'סנטימטר רבוע', 'סמ״ק':'סנטימטר מעוקב', 'מ״ר':'מטר רבוע', 'דונם':'דונם', 'דצמ״ר':'דצימטר רבוע', 'סנטימטרים':'סנטימטר' };
const DUR = { 'שעות':'f', 'דקות':'f', 'ימים':'m', 'שבועות':'m', 'חודשים':'m', 'יממות':'f', 'שנים':'f' };
const COUNT = { 'תפוחים':'m', 'כדורים':'m', 'עפרונות':'m', 'פרפרים':'m', 'ממתקים':'m', 'ילדים':'m', 'ריבועים':'m', 'קלפים':'m', 'מבחנים':'m', 'בנים':'m',
  'חלקים':'m', 'מקומות':'m', 'שלמים':'m', 'קודקודים':'m', 'משולשים':'m', 'צעדים':'m', 'מטרים':'m', 'אפסים':'m',
  'מדבקות':'f', 'סוכריות':'f', 'ציפורים':'f', 'עוגיות':'f', 'קוביות':'f', 'משבצות':'f', 'שורות':'f', 'פאות':'f', 'צלעות':'f', 'פעמים':'f', 'מעלות':'f',
  'פיצות':'f', 'בנות':'f', 'עשרות':'f', 'אחדות':'f', 'מאות':'f', 'מאיות':'f', 'עשיריות':'f', 'שנתות':'f', 'קופסות':'f', 'שקיות':'f', 'ספרות':'f', 'זוויות':'f', 'שכבות':'f' };
const SIGNW = /(ועוד|פחות|כפול|חלקי|שווה)$/;
function typeSlot(kind, disp, j, slot){
  const parts = disp.split(/(\{\d+\})/), idx = parts.indexOf(`{${j}}`);
  const left = parts.slice(0, idx).join('').replace(/\{\d+\}/g, '#'), right = parts.slice(idx + 1).join('').replace(/\{\d+\}/g, '#');
  const role = slot.role, t = { role, kind:null, reading:null, noun:null, gender:null, prefix:null, signs:[], flags:[] };
  const pre = left.match(/(?:^|[^\u05D0-\u05EA])([\u05D0-\u05EA]{1,2})-$/); if(pre) t.prefix = pre[1] + '-';
  const lw = left.trimEnd(), rw = right.trimStart();
  const sl = lw.match(SIGNW) || (lw.length < left.length ? left.trimEnd().match(/([+−×=<>≈])$/) : left.match(/(:)$/)) || left.match(/ (:)\s$/);
  const sr = rw.match(/^(ועוד|פחות|כפול|חלקי|שווה)(?![\u05D0-\u05EA])/) || right.match(/^\s([+−×=<>≈])(\s|$)/) || right.match(/^(:)#/) || right.match(/^\s(:)\s/);
  if(sl) t.signs.push('before:' + sl[1]); if(sr) t.signs.push('after:' + sr[1]);
  const nw = (right.match(/^\s+([^\s.,?!;()"]+)/) || [])[1] || '', nwc = nw.replace(/[:]$/, '');
  if(role === 'time'){ t.kind = 'time'; t.reading = kind === 'qtap' ? 'time as written (H:MM), left to the device voice' : 'time via heTime: H / H וחצי / H ורבע / H ו-M דקות (hour and minutes feminine)'; }
  else if(/^frac\./.test(role)){ t.kind = 'fraction'; t.reading = /^(qtap|answer)$/.test(kind) || (kind === 'example' && /^התשובה/.test(right.trim()) === false && /התשובה: [^.]*$/.test(left)) ? 'fraction part spoken as a bare number: the fraction bar is dropped ("3 4")' : `fraction ${role === 'frac.num' ? 'numerator' : 'denominator'}: "n חלקי d" (feminine abstract)`; }
  else if(/^mixed\./.test(role)){ t.kind = 'mixed'; t.reading = /^(qtap|answer)$/.test(kind) || (kind === 'example' && /התשובה: [^.]*$/.test(left)) ? 'mixed number part spoken as a bare number ("2 1 3")' : `mixed number ${role.slice(6)}: "w ו-n חלקי d"`; }
  else if(role === 'dec'){ t.kind = 'decimal'; t.reading = 'decimal: "w.dd", device voice reads the point (נקודה)'; }
  if(/^%/.test(right)){ t.kind = t.kind || 'percent'; t.noun = '%'; t.gender = 'm'; t.reading = t.reading || 'percent sign "%" after the number (אחוז, masculine)'; }
  else if(/^°/.test(right)){ t.kind = t.kind || 'degree'; t.noun = '°'; t.gender = 'f'; t.reading = t.reading || 'degree sign "°" after the number (מעלות, feminine)'; }
  else if(nw === '₪'){ t.kind = t.kind || 'money'; t.noun = '₪'; t.gender = 'm'; t.reading = t.reading || 'shekel sign "₪" after the number (שקלים, masculine)'; }
  else if(UNITS[nwc]){ t.kind = t.kind || 'measure'; t.noun = nwc; t.gender = 'm'; t.reading = t.reading || `measure: number + abbreviation "${nwc}" (${UNITS[nwc]}, masculine)`; }
  else if(DUR[nwc]){ t.kind = t.kind || 'duration'; t.noun = nwc; t.gender = DUR[nwc]; t.reading = t.reading || `count with the time noun "${nwc}" (${DUR[nwc] === 'f' ? 'feminine' : 'masculine'})`; }
  else if(COUNT[nwc]){ t.kind = t.kind || 'count'; t.noun = nwc; t.gender = COUNT[nwc]; t.reading = t.reading || `count with the noun "${nwc}" (${COUNT[nwc] === 'f' ? 'feminine' : 'masculine'})`; }
  else if(/^\sב\{חודש\}/.test(right)){ t.kind = t.kind || 'date'; t.reading = t.reading || 'day of the month before ב<month> (masculine: שלושה בינואר)'; }
  else if(/^\s\{חלק היום\}/.test(right) || /(השעה|בשעה)\s$/.test(left)){ t.kind = t.kind || 'hour'; t.reading = t.reading || 'hour of the day (feminine: השעה שלוש, בשעה תשע בבוקר)'; }
  if(!t.kind && /(^|\s|")פי\s$/.test(left)){ t.kind = 'times'; t.reading = 'after "פי" (masculine: פי שלושה)'; }
  if(!t.kind){ t.kind = 'abstract'; t.reading = 'abstract number (feminine counting form: אחת, שתיים, שלוש...)'; }
  if(t.prefix) t.flags.push(`after the prefix letter ${t.prefix} (one word in speech: "${t.prefix.replace('-', '')}+number")`);
  if(t.gender && slot.min <= 2 && slot.max >= 1 && !/^(frac|mixed|time)/.test(role)) t.flags.push('1 and 2 before a noun: 1 follows the noun (קילומטר אחד / דקה אחת), 2 is construct (שני / שתי)');
  if(slot.max >= 1000 && role !== 'time') t.flags.push(slot.max >= 3000 ? 'reaches 1,000 or more, with 3,000-10,999: thousands words (אלף, אלפיים, construct שלושת ... עשרת אלפים)' : 'reaches 1,000-2,999 (אלף, אלפיים)');
  if(slot.sampleHasComma) t.flags.push('written with a thousands comma (1,234)');
  return t;
}

/* ---------- template source lines ---------- */
function textLine(rawT, id, kind){
  const plain = String(rawT).replace(/<[^>]+>/g, ' ').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/^(רמז|התשובה):\s*/, '');
  const chunks = plain.split(/\{\d+\}|\{[^}]*\}|‖/).map(s => s.trim()).filter(s => (s.match(/[\u05D0-\u05EA]/g) || []).length >= 3).sort((a, b) => b.length - a.length);
  const [a, b] = kind === 'colhint' ? [L.colSteps, L.colSteps + 40] : (RANGES[id] || [0, 0]);
  const cands = [];
  for(const c of chunks) for(const s of [c, ...c.split(/[.,:?()]\s*/).map(s => s.trim()).filter(s => s.length >= 6).sort((x, y) => y.length - x.length)]){
    const hits = []; MLINES.forEach((ln, i) => { if(ln.includes(s)) hits.push(i + 1); }); cands.push(hits); }
  for(const hits of cands){ const inR = hits.filter(n => n >= a && n <= b); if(inR.length) return inR[0]; }
  if(kind === 'colhint') return null;
  for(const hits of cands) if(hits.length && hits.length <= 3) return hits[0];
  return null;
}

/* ---------- counts ---------- */
const EXACT = {}; if(fs.existsSync(path.join(BASE, 'exact'))) for(const f of fs.readdirSync(path.join(BASE, 'exact'))){ const r = JSON.parse(fs.readFileSync(path.join(BASE, 'exact', f))); if(r.done) EXACT[r.id + '|' + r.level] = r; }
function mle(n, d){ if(d >= n * 0.999) return null; let lo = d, hi = 1e13; for(let i = 0; i < 200; i++){ const m = (lo + hi) / 2; if(m * (1 - Math.exp(-n / m)) < d) lo = m; else hi = m; } return lo; }
function famCount(job, kind, F, steps){
  const ex = EXACT[job.id + '|' + job.level];
  if(job.dfs.m.done && job.dfs.f.done) return { texts:F.texts, sentences:F.sentences, exact:true, complete:true, basis:'exact: exhaustive enumeration of the generator (both genders)' };
  if(ex && ex.kinds[kind] && ex.kinds[kind].texts === F.texts && ex.kinds[kind].sentences === F.sentences) return { texts:F.texts, sentences:F.sentences, exact:true, complete:true, basis:(ex.analytic ? ex.note : `exact: exhaustive enumeration (${ex.leaves.toLocaleString('en-US')} choice paths)`) + '; every text was also seen in the samples' };
  if(ex && ex.kinds[kind]) return { texts:ex.kinds[kind].texts, sentList:ex.kinds[kind].sentList, list:ex.kinds[kind].list, sentences:ex.kinds[kind].sentences, exact:true, basis:ex.analytic ? ex.note : `exact: exhaustive enumeration (${ex.leaves.toLocaleString('en-US')} choice paths, hashes only; the skill has no gendered word)` };
  const { n, d, f1, f2 } = F.samp;
  if(n && f1 === 0) return { texts:F.texts, sentences:F.sentences, exact:true, complete:true, basis:`saturated: ${n.toLocaleString('en-US')} seeded samples (both genders), every text seen at least twice` };
  const upper = Math.round((F.genders.both === F.texts ? Math.max(job.probe.m.paths, job.probe.f.paths) : job.probe.m.paths + job.probe.f.paths) * (steps || 1));
  const chao = d + f1 * (f1 - 1) / (2 * (f2 + 1)), m = mle(n, d);
  const est = Math.min(upper, Math.max(F.texts, chao, m || 0));
  return { texts:Math.round(est), sentences:null, exact:false, lower:F.texts, upper, chao1:Math.round(chao), mle:m ? Math.round(m) : null,
    basis:`estimate from ${n.toLocaleString('en-US')} seeded samples (Chao1 / uniform MLE, bounded by the Knuth estimate of the choice paths); lower bound = texts seen` , sentencesSeen:F.sentences };
}

/* ---------- build the families ---------- */
const jobs = fs.readdirSync(path.join(BASE, 'jobs')).map(f => JSON.parse(fs.readFileSync(path.join(BASE, 'jobs', f))));
jobs.sort((a, b) => (SKILL[a.id].grade - SKILL[b.id].grade) || (Object.keys(SKILL).indexOf(a.id) - Object.keys(SKILL).indexOf(b.id)) || a.level - b.level);
const families = [], unreachable = [];
let maxNum = { v:-1 };
const KORDER = ['q', 'qtap', 'hint', 'colhint', 'answer', 'example'];
for(const job of jobs){
  const sk = SKILL[job.id], exL = exampleLevels(job.id);
  for(const kind of KORDER){
    const F = job.families[kind]; if(!F || !F.texts) continue;
    const reach = kind !== 'example' || exL.levels.includes(job.level);
    const steps = kind === 'colhint' ? 6 : 1;
    const cnt = famCount(job, kind, F, steps);
    const templates = F.templates.map(T => {
      /* constant slots inlined */
      const keep = [], consts = {};
      T.slots.forEach((S, i) => { if(!S.over && S.distinct === 1){ const v = S.values ? S.values[0] : S.sample[0]; consts[i + 1] = S.role === 'time' && kind !== 'qtap' ? E.heTime(v) : v; consts['raw' + (i + 1)] = v; } else keep.push(i + 1); });
      const ren = {}; keep.forEach((o, i) => ren[o] = i + 1);
      const disp = T.disp.replace(/\{(\d+)\}/g, (m, j) => consts[j] !== undefined ? consts[j] : `{${ren[j]}}`);
      const rawT = String(T.rawT).replace(/\{(\d+)\}/g, (m, j) => consts['raw' + j] !== undefined ? consts['raw' + j] : `{${ren[j]}}`);
      T.slots.forEach(S => { const nums = (S.values || S.sample).map(v => /:/.test(v) ? null : +String(v).replace(/,/g, '')).filter(x => x != null);
        nums.forEach(x => { if(x > maxNum.v) maxNum = { v:x, id:job.id, level:job.level, kind, ex:T.ex }; });
        if(S.role !== 'time' && S.max > maxNum.v) maxNum = { v:S.max, id:job.id, level:job.level, kind, ex:T.ex }; });
      let slots = keep.map(o => { const S = T.slots[o - 1]; S.sampleHasComma = (S.values || S.sample).some(v => /,/.test(v));
        const ty = typeSlot(kind, disp, ren[o], S);
        const fmtV = v => S.role === 'time' ? `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}` : v;
        return Object.assign({ slot:`{${ren[o]}}`, min:fmtV(S.min), max:fmtV(S.max), distinct:S.distinct, values:S.values && S.values.length <= 40 ? S.values : null, sample:S.values && S.values.length <= 40 ? undefined : S.sample.slice(0, 8) }, ty); });
      /* a bare number that counts a noun said earlier ("היא נתנה לחברים 1" = one apple, "ול{שם} יש 7" = seven stickers) takes that noun's gender */
      const nounSlot = slots.find(x => x.kind === 'count' || x.kind === 'duration');
      if(nounSlot) for(const x of slots) if(x.kind === 'abstract' && !x.signs.length && x !== nounSlot && !/^(frac|mixed)/.test(x.role))
        x.flags.push(`may count the noun "${nounSlot.noun}" said before it (${nounSlot.gender === 'f' ? 'feminine' : 'masculine'}), not an abstract number: check the sentence`);
      const genL = T.gen || null, tl = kind === 'answer' ? null : textLine(T.rawT, job.id, kind);
      return { template:disp, raw_template:rawT, texts:T.n, genders:T.g, gendered_words:/\{G:/.test(disp), example:T.ex, expr_question:T.expr || undefined, problem_type:T.type, unit:T.unit || undefined,
        column_step:T.step != null ? T.step : undefined, source:{ generator:genL ? `math.js:${genL}` : null, text:tl ? `math.js:${tl}` : null }, slots };
    });
    const fam = {
      key:`${job.id}|L${job.level}|${kind}`, skill:job.id, skill_name:sk.name, grade:sk.grade, track:sk.track, world:sk.unit, warmup:sk.warm.length ? sk.warm : undefined,
      level:job.level, kind, kind_name:KINDS[kind].name, reachable:reach, reach_note:kind === 'example' ? exL.note : undefined,
      auto_read:kind === 'q' ? (F.templates.every(T => !T.expr) ? 'every exercise (heAudio on)' : 'once per lesson per question text (expression question)') : undefined,
      texts:cnt.texts, texts_exact:cnt.exact, count_basis:cnt.basis, texts_seen:cnt.exact ? undefined : cnt.lower, texts_upper:cnt.upper, chao1:cnt.chao1, mle:cnt.mle,
      digit_sentences:cnt.sentences != null ? cnt.sentences : undefined, digit_sentences_seen:cnt.sentences == null ? F.sentences : undefined,
      gendered:templates.some(t => t.gendered_words),
      source:{ generator_lines:[...new Set(templates.map(t => t.source.generator).filter(Boolean))], text_lines:[...new Set(templates.map(t => t.source.text).filter(Boolean))], speech:KINDS[kind].site },
      templates,
      texts_list:cnt.list && cnt.list.length < 3000 ? cnt.list : cnt.exact && cnt.texts < 300 && F.list ? F.list.map(([t, g]) => g === 'mf' ? t : { text:t, gender:g }) : undefined,
      sentences_list:cnt.exact && cnt.texts < 300 && F.sentList ? F.sentList : cnt.sentList && cnt.sentList.length <= 3000 ? cnt.sentList : cnt.complete && F.sentList && F.sentList.length <= 3000 ? F.sentList : undefined,
      _sentList:cnt.complete ? F.sentList : cnt.sentList || null,
    };
    (reach ? families : unreachable).push(fam);
  }
}

/* ---------- other spoken lines with digits (not maths problems) ---------- */
const he = (() => { const sb = { window:{} }; require('vm').runInNewContext(fs.readFileSync('/home/user/GAMES/robi/voice/he.js', 'utf8'), sb); return sb.window.VOICE_HE.lines; })();
const exampleTitles = Object.entries(SKILL).filter(([id, s]) => /\d/.test(s.name)).map(([id, s]) => {
  const dot = /[?!.]$/.test(s.name) ? '' : '.'; const lines = [`נושא חדש: ${s.name}`, `נושא חדש: ${s.name}${dot} <first-time line>`];
  const parts = E.heParts(`נושא חדש: ${s.name}${dot}`).concat(E.heParts(`נושא חדש: ${s.name}`));
  return { skill:id, name:s.name, grade:s.grade, spoken:lines, sentences:[...new Set(parts)], recorded:[...new Set(parts)].every(k => !!he[k]),
    source:`math.js:${findL(MLINES, new RegExp(`^skill\\('${id.replace('.', '\\.')}'`))} (name), spoken at math.js:${L.exSpoken} (EX.mexample)` };
});
const goldLines = Object.keys(he).filter(k => /\d/.test(k) && /כתר/.test(k));

/* ---------- summaries ---------- */
const G6 = [1, 2, 3, 4, 5, 6];
const byKG = {}; for(const k of KORDER){ byKG[k] = {}; for(const g of G6) byKG[k][g] = { families:0, templates:0, texts:0, est:false, sentences:0, sentEst:false }; }
for(const f of families){ const c = byKG[f.kind][f.grade]; c.families++; c.templates += f.templates.length; c.texts += f.texts; if(!f.texts_exact) c.est = true;
  if(f.digit_sentences != null) c.sentences += f.digit_sentences; else { c.sentences += f.digit_sentences_seen; c.sentEst = true; } }
/* unique digit sentences per grade (a sentence said in several families counted once), from the lists where they exist */
const uniq = {}; for(const g of G6) uniq[g] = { set:new Set(), missing:[] };
for(const f of families){ if(f.kind === 'qtap') continue; if(f._sentList) f._sentList.forEach(s => uniq[f.grade].set.add(s)); else uniq[f.grade].missing.push(f.key); }
const uniqAll = new Set(); G6.forEach(g => uniq[g].set.forEach(s => uniqAll.add(s)));
const bare = [...uniqAll].filter(s => /^[\d,.]+$/.test(s)).length;
/* slot types */
const slotStats = { byKind:{}, byRole:{}, prefixes:{}, signs:{}, nouns:{}, flags:{} };
const inc = (o, k, n) => { o[k] = o[k] || { slots:0, texts:0 }; o[k].slots++; o[k].texts += n; };
for(const f of families) for(const t of f.templates) for(const s of t.slots){
  inc(slotStats.byKind, s.kind, t.texts); inc(slotStats.byRole, s.role, t.texts);
  if(s.prefix) inc(slotStats.prefixes, s.prefix, t.texts); s.signs.forEach(x => inc(slotStats.signs, x, t.texts));
  if(s.noun) inc(slotStats.nouns, `${s.noun} (${s.gender})`, t.texts); s.flags.forEach(x => inc(slotStats.flags, x.replace(/ \(one word.*$/, '').replace(/ letter .*$/, ' letter').replace(/the noun "[^"]+" said before it \([a-z]+\)/, 'a noun said before it'), t.texts)); }
/* small families */
const SMALLN = 300;
const small = families.filter(f => f.texts_exact && f.texts < SMALLN), big = families.filter(f => !(f.texts_exact && f.texts < SMALLN));
const smallSent = new Set(); small.forEach(f => { if(f.kind !== 'qtap' && f._sentList) f._sentList.forEach(s => smallSent.add(s)); });

/* ---------- live check ---------- */
const live = fs.existsSync(path.join(BASE, 'live-check.json')) ? JSON.parse(fs.readFileSync(path.join(BASE, 'live-check.json'))) : null;

/* ---------- write JSON ---------- */
const commit = (() => { try{ return cp.execSync('git -C /home/user/GAMES rev-parse HEAD').toString().trim(); }catch(e){ return null; } })();
const sha1 = s => crypto.createHash('sha1').update(s).digest('hex');
const transforms = {
  heMath:{ source:`core.js:${L.heMath}-${L.heMath + 5} (HE_SIGN core.js:${L.HE_SIGN})`, used_by:['q', 'hint', 'colhint', 'example (question part)'],
    steps:[
      'a stacked fraction <span class="fr">n|d</span> -> " n חלקי d"; with a whole part <span class="mw">w</span> just before it (a mixed number) -> " w ו-n חלקי d"',
      'every other tag -> a space; entities decoded (textContent); cleanHe: emoji and bidi marks removed, spaces collapsed',
      'heTime: H:MM -> "H" (:00), "H וחצי" (:30), "H ורבע" (:15), "H ו-M דקות" (any other minute, leading zero dropped)',
      'a "?" next to a number or a sign -> "כמה" (/(^|[\\d+−×:=] )\\?(?= |$)/ and /(^|\\s)\\?(?= [\\d+−×:=])/)',
      'a sign with a space on both sides: "+" -> "ועוד", "−" (U+2212) -> "פחות", "×" -> "כפול", ":" -> "חלקי", "=" -> "שווה"'],
    left_for_the_device_voice:[
      'every number itself (digits, thousands commas "1,000", decimal points "3.14"): no number is turned into words',
      'signs without spaces around them: the ratio "1:6" (g6.ratio), "25%" , "35°"',
      'signs not in HE_SIGN: "≈" and "π" (g6.circle "(π ≈ 3.14)"), "<" ">" (never spoken: cmp answers are not read), "₪", "%", "°"',
      'abbreviated units with geresh/gershayim: ס״מ, מ׳, ק״מ, ק״ג, מ״מ, מ״ל, סמ״ר, סמ״ק, מ״ר, דצמ״ר',
      'a hyphen between a prefix letter and a number: "מ-24", "ב-3", "ל-10", "ו-6", "ה-1"',
      'the gender, construct state and word order of every number (heNum in core.js:' + L.heNum + ' exists, 0-999 with gender and construct, but maths lines do not use it)'] },
  cleanHe:{ source:`core.js:${L.cleanHe}`, used_by:['qtap (alone)', 'answer (with heTime)', 'and inside heMath / sayHe'],
    steps:['every tag -> a space (so a stacked fraction "3/4" becomes "3 4", a mixed number "2 1/3" becomes "2 1 3")', 'emoji (Extended_Pictographic, FE0F, ZWJ) removed', 'bidi marks removed', 'spaces collapsed, trimmed'],
    left_for_the_device_voice:['everything heMath would change: "+", "−", "×", ":", "=" stay signs; "?" stays "?"; times stay "H:MM"; fractions lose their bar'] },
  heTime:{ source:`core.js:${L.heTime}`, rule:'(\\d{1,2}):(\\d\\d)(?!\\d) -> H | H וחצי | H ורבע | H ו-M דקות' },
  sayHe:{ source:`core.js:${L.sayHe}`, rule:'sayHe(t) = cleanHe(t), then the recording when every heParts sentence is in voice/he.js (heRec core.js:' + L.heRec + '), else the device Hebrew voice with the text unchanged (deviceSpeak core.js:' + L.deviceSpeak + '); no Hebrew voice on the device: silent' },
  heParts:{ source:`core.js:${L.heParts}`, rule:'cleanHe, vowel marks removed, no space before . , ! ? : ; …, split after . ! ? … and after ":" followed by a space. "התשובה:" and "רמז:" and the column names ("אחדות:") are sentences of their own' },
  answer_filter:{ source:`math.js:${L.ansSaid}`, rule:'the answer is read only when heTime(cleanHe(ansHTML(p))) matches /^[\\p{L}\\d][\\p{L}\\d\\s,.׳״\'"-]*$/u and the answer is not a picture',
    consequences:['₪ answers (g1.coins, g5.decAS L3, g6.pct L3) and ° answers (g5.deg L2/L3) are never read (₪ and ° are symbols)',
      'cmp answers (<, =, >) and fields answers ("מנה: 7 · שארית: 2") are never read',
      'BUG: a fraction or mixed-number answer passes the filter after cleanHe and is read as bare numbers: "התשובה: 3 4" for 3/4, "התשובה: 2 1 3" for 2 1/3 (frac exercises, g5.fracNL nl answers, g5.pct L3 mc answer). The comment at math.js:' + L.ansSaid + ' says a fraction is not read; the live check heard "התשובה: 1 1 2", "התשובה: 1 4", "התשובה: 5 2"'] },
};
const catalog = {
  meta:{ generated:'2026-12-22', params:{ browser_validation_samples_per_job:4000, dfs_cap_paths_per_gender:200000, samples_per_gender:30000, small_family_threshold:300 }, repo_commit:commit, math_js_sha1:sha1(E.MATH_SRC), core_js_sha1:sha1(E.CORE_SRC),
    method:['robi/math.js and core.js loaded unchanged in text (vm, line numbers kept); R/pick/shuffle/Math.random()<p replaced by a choice engine',
      'validation: the Node copy and the real game in Chromium (Playwright, drive.js) give the identical sequence of spoken texts for every skill, level and gender: 486/486 runs of 4,000 seeded problems (hash of the whole sequence)',
      'live check (live.js): 16 real lessons played in the game (skill-levels with fractions, money, degrees, times, ratios, pi, columns, units); the speech engine heard exactly the predicted q / tap / hint / answer / example texts (g4.fracAdd: the misses could not be simulated)',
      'counts: exhaustive DFS over every choice (enumerate.js; rejection-loop retries and the 2 recursive retries pruned; shuffles of options that are never spoken not enumerated) up to 300,000 paths per gender. Bigger generators: hash-only exhaustive DFS (exactcount.js: g4.div39 L2-L3, g3.col L3, g5.mean L2 with 11.9 million paths), or every parameter combination walked directly (colexact.js: g3.col L1-L3, 55.6 million problems; g4.big L1-L3 and g2.wordCmp L3 from their ranges). Every family is counted exactly; the 30,000-samples-per-gender estimates (Chao1 / MLE) are no longer used',
      'a text is kept when it has a digit; texts are per kind, per skill and level, both genders together'],
    totals:{} },
  kinds:KINDS, transforms, speech_paths_lines:L,
  example_titles:exampleTitles,
  other_spoken_digit_lines:[{ what:'gold sheet (first time)', text:goldLines, recorded:goldLines.every(k => !!he[k]), source:`core.js:${L.goldSheet}, said at core.js:${L.goldSay}` },
    { what:'maths map, lock messages, warm-up end, mexample first-time lines, tour', text:[], note:'no digits (collect-he.js --check: every non-maths sentence with a digit is the 22 keys in fixes-he.json, all recorded)' }],
  largest_number:{ value:maxNum.v, where:`${maxNum.id} L${maxNum.level} ${maxNum.kind}`, example:maxNum.ex },
  summary:{ by_kind_and_grade:byKG, unique_digit_sentences_by_grade:Object.fromEntries(G6.map(g => [g, { listed:uniq[g].set.size, families_without_list:uniq[g].missing }])),
    unique_digit_sentences_all_listed:uniqAll.size, bare_number_sentences:bare, slot_types:slotStats,
    small_families:{ threshold:SMALLN, families:small.length, texts:small.reduce((a, f) => a + f.texts, 0), unique_digit_sentences_without_qtap:smallSent.size, list:small.map(f => [f.key, f.texts, f.digit_sentences]) },
    big_families:{ families:big.length, list:big.map(f => [f.key, f.texts, f.texts_exact ? 'exact' : 'estimate']) } },
  live_check:live ? live.results.map(r => ({ skill:r.id, level:r.lvl, kind:r.kind, type:r.type, auto:r.auto, tap:r.tap, miss1:r.miss1, miss2:r.miss2, err:r.err })) : null,
  families:families.map(f => { const o = Object.assign({}, f); delete o._sentList; return o; }),
  not_reachable:unreachable.map(f => ({ key:f.key, texts:f.texts, note:f.reach_note })),
};
catalog.meta.totals = { families:families.length, templates:families.reduce((a, f) => a + f.templates.length, 0), texts:families.reduce((a, f) => a + f.texts, 0),
  texts_exact_families:families.filter(f => f.texts_exact).length, estimated_families:families.filter(f => !f.texts_exact).map(f => f.key) };
fs.writeFileSync(path.join(BASE, 'catalog.json'), JSON.stringify(catalog, null, 1));
module.exports = { catalog, families, small, big, byKG, uniq, slotStats, exampleTitles, goldLines, L, KINDS, SKILL, maxNum, live, transforms, smallSent, bare, uniqAll, unreachable };
if(require.main === module) console.log('catalog.json:', catalog.meta.totals.families, 'families,', catalog.meta.totals.templates, 'templates, largest', maxNum);
