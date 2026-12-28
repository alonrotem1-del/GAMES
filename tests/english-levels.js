/* English levels (docs/english-levels-plan.md, section 16). Levels 2 and 3 are in (their worlds, the sounds and the stories, the new kinds
   of exercise) and Robi's tower (section 8); a player with no English level plays exactly as before, except that a child of grade 3 and
   up gets the tower once (the owner's decisions):
   A. level 1 is frozen: its worlds, path and words equal the snapshot (english-l1.snapshot.json, changed only on purpose: last for the
      home tips, four spellings, the rocket and the cup in Hebrew, and "Is this Mom?"), level 2's 78 words come after them, and every world
      lookup goes through unitOf
   B. level 2's data: words and pictures unique, the sounds groups and their foils, the road's 31 stages, the sentence frames (English and
      Hebrew, boy and girl), the new question forms, and level 1's questions unchanged (but a family member is "this", never "it");
      look-alike pictures never side by side; "זאת" and "אלה" where the Hebrew needs them (every line against a list written apart);
      the home tips speak of children, never of one boy; how a word is said in Hebrew letters shows for level 1's words only
   B3. level 3's data: 64 sentences (a gap once as a whole word, two other words, the Hebrew for a boy and a girl, a picture or a scene or
      a count), their three pictures (never two alike, a scene's others the same two things elsewhere), the 7 stories and their questions,
      the road's 31 stages (a story after worlds 2..8), every lesson built (keys s.<id> and st.<g>.<i>, never a word), the voice list
   C. saved players with no English level (grades 1-6) get none: same settings, "ממשיכים במסע", home door, parents' home activity, the
      same next stage in grades 1 and 2 (in grades 3 to 6 it is Robi's tower: the English door opens it, and leaving it goes home with no
      level saved); the parents' reset adds none (and keeps one that is there); the free part is still 11 of 47 stages
   D. a saved or pasted English level is checked: a bad record is cleaned or dropped, a good one is kept as it is, and no record
      can make the check throw (that would drop every player on the device)
   M. the map with a start point: a letter stage that comes back never locks a stage that was open, and done stages stay open
   E. Robi's tower, its rule: every climb of grades 3 to 6 (a table written apart from the game, both ways: the next floor and the start
      it gives), at most ten questions, the floors' order, the warm-up, and keeping what is there (it only opens more)
   T. Robi's tower, played: a new girl of grade 4 from the profile form to the top (her level saved before the climb as due, the home
      card, the first card's words, the warm-up, "don't know", the card between floors, one try, no marks, no level shown, the stars, the
      map at the start world, nothing else saved); once only; who it is due for (by grade and record), new and edited children; leaving
      midway (home, nothing saved, due again, from the start) and an old player of grade 3 climbing; the parents' zone (the note with the
      date and the start world, "tower again" from grade 3, the store build's note); the store build (always free, the start world
      clamped into the free part)
   U. Robi's tower under a finger (real touch taps at 320x568 and 393x851): a double tap on a card's button, on 🤷, or a second tap as the
      next question comes up answers one screen only (a one-try pick is final and silent)
   G. a start world on level 1 (the tower can start a child there): the road from it, the letters stages back on the way, no locks before
      it, and the free build's clamp
   R. the lesson runner's new seams (one-try questions, the after hook, a fixed progress length) work, and change nothing without them
   H. level 2's exercises (read, sound, spell, order, a word's sentence in listen, two look-alike words): right, wrong then right, one try;
      then every level-2 stage played to its end through runEnglish (a fake clock), what it stores, and every line it says (English and
      Hebrew) is one the voice collectors list (tools/voice/phrases.js, tools/voice/he/collect-he.js), so the recordings can cover it
   H3. level 3's exercises (a scene and a count heard, a sentence read, the gap, Robi asks, true or false, a sentence built, the sentence
      cards, a story heard with no text, then read with each line's Hebrew behind its own button, its questions and their 📜 button, which shows
      no Hebrew): right, wrong then right, one try; a finished lesson keeps words, and sentences apart from them
   L. the spoken lines of levels 2 and 3: every level-3 stage played to its end (a girl, a fake clock); every line said is listed by the
      voice collectors, level 2's are all recorded, level 3's not recorded yet are counted (a note), and one of them goes to the device voice;
      Robi's tower climbed by a boy of grade 3 (no test words, the boy's forms, every line listed, the unrecorded ones counted)
   J. the free part of the store build: 11 of level 2's 31 stages on the child's own level 2, none on another level; level 1's 11 for all;
      on the road, the next step goes through the free stages of both levels, and the free part ends when all are done
   I. the English level in the parents' zone: shown with its grades, raising it opens the new level from its start (level 1 stays open),
      lowering it keeps what was done, a finished level goes on to the next, each child has their own, settings untouched, fits at 320 px
   K. the road (the owner's decisions): one map, level 1's worlds then level 2's once the child is there; finishing level 1 says "עולמות
      חדשים נפתחו!" and saves level 2 (it only opens more); the sounds stages on the map, the home screen, the celebration and the album;
      a child who finished level 1 before the levels; the child never sees a level's number
   K3. level 3 on the road: level 2 finished says "עולמות חדשים נפתחו!" and saves level 3, its 8 worlds after level 2's (109 stages), the
      story stages (📜, their own colour), the next step on a challenge and a story, a story's celebration (its sticker, its title to tap),
      the album's 50 stickers, the parents' home activity (the world in quotes, the level), the journey's end; no "??", no level shown
   J3. level 3's free part (11 of its 31 stages on the child's own level 3, none on another), the free road of a level-3 child, and the
      parents choosing level 3 (and back to 2)
   F. the review of level 2, kept fixed: the store build's free part follows the level played now (a finished level chosen by a parent
      saves nothing); a saved level this version lacks is kept; the drill and the creature show the child's own levels' pictures, never
      two look-alikes; no look-alikes in memory, yes/no or options, and the jobs' he/she fits the picture; the map's last line; old
      players keep level 2's first-time lines; the album's stickers and the tiles' slots apart; the days' letters readable; the sounds
      tips in order (th, the silent e's example); the level-up said; no hand on the picture to spell, no toast over the tiles; order tiles
      give nothing away; the oo group, the scarf, the transliterations
   Usage: node english-levels.js   ("english levels ok" at the end; ONLY=B3,H3 node english-levels.js runs just those parts) */
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROBI = path.join(__dirname, '..', 'robi'), GAME = 'file://' + path.join(ROBI, 'index.html');
const SNAP = JSON.parse(fs.readFileSync(path.join(__dirname, 'english-l1.snapshot.json'), 'utf8'));
const errs = [], fail = m => errs.push(m);
/* the voice collectors' lists (tools/voice): what the recordings cover. The Hebrew list is made once (it walks the whole game) */
const tool = (...a) => JSON.parse(execFileSync(process.execPath, a, { cwd: path.join(__dirname, '..'), maxBuffer: 1 << 26 }).toString());
let heListC = null; const heListAll = () => heListC || (heListC = new Set(tool('tools/voice/he/collect-he.js', '--list', '--n', '1')));

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport:{ width:360, height:740 }, deviceScaleFactor:1, isMobile:true, hasTouch:true });
  await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
    const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => []; ss.speak = u => setTimeout(() => u.onend && u.onend(), 10); ss.cancel = () => {}; } });
  const p = await ctx.newPage();
  p.on('pageerror', e => fail('pageerror: ' + e.message));
  p.on('console', m => { if(m.type()==='error' && !/Fetch API cannot load file:.*\/voice\//.test(m.text()) && !/\/voice\/he\.js$/.test(m.location().url)) fail('console: ' + m.text()); });
  const only = (process.env.ONLY || '').split(',').filter(Boolean);      // ONLY=B3,H3 node english-levels.js: just those parts (while working on them)
  const check = async (what, f) => { if(only.length && !only.some(k => what.startsWith(k + '.') || what.startsWith(k + ' '))) return;
    try{ await f(); }catch(e){ fail(`${what}: stopped: ${e.message.split('\n')[0]}`); } };
  let said2 = null;      // the lines the level-2 road said that are not recorded (H road), for the audit (L)
  const fresh = async () => { await p.goto(GAME); await p.evaluate(() => { localStorage.clear(); STORE = { profiles:[], cur:null }; save(); }); await p.reload(); await p.waitForTimeout(300); };
  await fresh();

  /* ---------- A. level 1 frozen ---------- */
  await check('A. level 1 frozen', async () => {
    const r = await p.evaluate(() => ({ UNITS: JSON.parse(JSON.stringify(UNITS)), PATH: JSON.parse(JSON.stringify(PATH)),
      ALLWORDS: ALLWORDS.slice(0, 104).map(w => ({ en:w.en, e:w.e, he:w.he, unit:w.unit })), n: ALLWORDS.length,
      lv1: LEVELS[1].units === UNITS && LEVELS[1].path === PATH && levelPath(1) === PATH,
      units: ALLWORDS.slice(0, 104).every(w => unitOf(w) === UNITS[w.unit]) && PATH.every(n => unitOf(n) === UNITS[n.unit]),
      lv2: ALLWORDS.slice(104).every(w => w.lvl === 2 && !('unit' in w) && w.u && unitOf(w) === w.u && (UNITS2.includes(w.u) || w.u === SND_UNIT)),
      words: ALLWORDS.every(w => WORDMAP.get(w.en) === w) && WORDMAP.size === ALLWORDS.length }));
    for(const k of ['UNITS', 'PATH', 'ALLWORDS']) if(JSON.stringify(r[k]) !== JSON.stringify(SNAP[k])) fail(`A: level 1's ${k} changed from the snapshot`);
    if(r.n !== 182) fail('A: ALLWORDS has ' + r.n + ' words (104 of level 1, 62 of level 2\'s worlds, 16 of its sounds)');
    if(!r.lv2) fail('A: a word after index 103 is not a level-2 word with its world (.u) and no .unit');
    if(!r.lv1) fail('A: LEVELS[1] is not UNITS and PATH');
    if(!r.units) fail('A: unitOf of a level-1 word or stage is not its world');
    if(!r.words) fail('A: WORDMAP does not hold every word');
    // every world lookup goes through unitOf: UNITS[<anything ending in .unit>] only inside it. The index is read up to its own
    // closing bracket, so UNITS[PATH[i].unit] and UNITS[(a || b).unit] are found too
    const byUnit = line => { const out = []; let k = -1;
      while((k = line.indexOf('UNITS[', k + 1)) >= 0){ let d = 0, j = k + 5;
        for(; j < line.length; j++){ if(line[j] === '[') d++; else if(line[j] === ']' && --d === 0) break; }
        if(/\.unit[\s)]*$/.test(line.slice(k + 6, j))) out.push(k); }
      return out.length > 0; };
    const SELF = ['UNITS[w.unit]', 'UNITS[ n.unit ]', 'UNITS[(PATH[ui] || PATH[PATH.length-1]).unit]', 'UNITS[PATH[ci].unit]', 'UNITS[P[i].unit]', 'x = UNITS[(n.unit)].name'];
    const NOT = ['UNITS[0].words.map(w=>w.unit)', 'UNITS[i].units', 'UNITS[n.unitNo]'];
    if(!SELF.every(byUnit) || NOT.some(byUnit)) fail('A: the UNITS[x.unit] finder misreads its own examples');
    const hits = [];
    const files = fs.readdirSync(ROBI).filter(f => f.endsWith('.js')).map(f => path.join(ROBI, f)).concat(['phrases.js', 'he/collect-he.js'].map(f => path.join(__dirname, '..', 'tools', 'voice', f)));
    for(const f of files) fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => { if(byUnit(line) && !/const unitOf = /.test(line)) hits.push(`${path.basename(f)}:${i+1}`); });
    if(hits.length) fail('A: UNITS[x.unit] outside unitOf: ' + hits.join(', '));
    // the next stage with no level: exactly the first stage not done, for random progress
    const bad = await p.evaluate(() => { const out = [];
      for(let k=0; k<300; k++){ const q = newProfile({ name:'x', grade:1 + k%6 }); PATH.forEach(n => { if(Math.random() < (k%3)/3) q.done[n.id] = true; });
        if(k%50===0) PATH.forEach(n => q.done[n.id] = true);
        const i = PATH.findIndex(n => !q.done[n.id]), want = i < 0 ? PATH.length : i;
        if(currentIndex(0, q) !== want || currentIndex(1, q) !== want) out.push(k); }
      return out; });
    if(bad.length) fail('A: currentIndex differs from the first stage not done, ' + bad.length + ' times');
  });

  /* ---------- B. level 2's data ---------- */
  await check('B. level 2 data', async () => {
    const r = await p.evaluate(() => { const out = [], bad = m => out.push(m);
      const L2 = ALLWORDS.slice(104), dup = f => { const seen = new Set(), d = []; ALLWORDS.forEach(w => { const k = f(w); if(seen.has(k)) d.push(k); seen.add(k); }); return d; };
      // words: one picture and one key each; a key the saved data and the recordings can hold, never a letter's spoken name
      const de = dup(w => w.en.toLowerCase()), dp = dup(w => w.e); if(de.length) bad('the same word twice: ' + de); if(dp.length) bad('the same picture twice: ' + dp);
      const names = new Set(Object.values(LETTERS).map(x => String(x[3]).toLowerCase()));
      ALLWORDS.forEach(w => { if(!KEY_OK.test(w.en)) bad('a word key the saved data cannot hold: ' + w.en); if(names.has(w.en.toLowerCase())) bad('a word is a letter\'s name: ' + w.en); });
      L2.forEach(w => { if(!w.e || !w.tr || !(typeof w.he === 'string' ? w.he : Array.isArray(w.he) && w.he.length === 2)) bad('a level-2 word without its picture, Hebrew or how it sounds: ' + w.en); });
      // worlds
      const l1ids = new Set(UNITS.map(u => u.id));
      UNITS2.forEach(u => { ['id', 'name', 'en', 'icon', 'fly', 'color', 'home'].forEach(k => { if(!u[k]) bad(`world ${u.id} has no ${k}`); });
        if(!WORLD_LOOK[u.look]) bad(`world ${u.id} has no landscape (${u.look})`); if(!['this', 'job', 'none', 'a'].includes(u.q)) bad(`world ${u.id} asks ${u.q}`);
        if(l1ids.has(u.id) || u.id === 'snd') bad(`world ${u.id}: its sticker key is taken`);
        if(u.q === 'job') u.words.forEach(w => { if(!['he', 'she'].includes(w.who) || !w.hm || !w.hf) bad('a job without he/she and its two Hebrew words: ' + w.en); });
        if(u.tpr) u.words.forEach(w => { if(!w.cmd || !CMD_HE[w.en] || !CMD_HE_F[w.en]) bad('a "Robi says" word without its command: ' + w.en); }); });
      // sentence frames (English and Hebrew, for a boy and a girl), and the yes/no questions
      const keepG = S, frames = [];
      UNITS2.forEach(u => u.words.forEach(w => { const f = frameOf(w);
        if(!f) { bad('a level-2 word without a sentence: ' + w.en); return; }
        if(!new RegExp('\\b' + w.en + '(e?s)?\\b').test(f)) bad(`the sentence "${f}" does not have its word ${w.en}`);
        if(f.split(/\s+/).length > 7 || !/[.?!]$/.test(f) || /\{|\}/.test(f)) bad('a sentence too long, unfinished or with a gap: ' + f);
        const he = ['m', 'f'].map(g => { S = { gender:g, settings:{} }; try{ return frameHe(w); } finally{ S = keepG; } });
        he.forEach(t => { if(!t || /[{}]|\s[.?!]|\s\s/.test(t) || !/[א-ת]/.test(t)) bad(`a Hebrew sentence with a gap: ${w.en} ${t}`); });
        if(u.q === 'job' && !(he[0].includes(w.hm) && he[1].includes(w.hf))) bad('a job sentence that is not a boy\'s and a girl\'s: ' + he);
        const q = qText(w), it = itText(w), ih = itHe(w);
        if(!q.endsWith('?') || !q.includes(w.en) || !it.includes(w.en) || /undefined/.test(q + it + ih)) bad(`the question about ${w.en}: ${q} / ${it} / ${ih}`);
        frames.push(f); }));
      if(new Set(frames).size !== frames.length) bad('two words share a sentence');
      [...ALLWORDS.slice(0, 104), ...SND_WORDS].forEach(w => { if(frameOf(w) !== null) bad('a level-1 or sounds word has a sentence: ' + w.en); });
      // level 1's questions are as they were (phase 1's code)
      const old = { q: w => { const u = unitOf(w); if(w.pl) return `Are they ${w.en}?`; if(u.q==='feel') return `Is he ${w.en}?`; if(u.q==='none' || w.a===0) return `Is it ${w.en}?`; if(w.the) return `Is it the ${w.en}?`; return `Is it ${/^[aeiou]/.test(w.en)?'an':'a'} ${w.en}?`; },
        it: w => { const u = unitOf(w); if(w.pl) return `They are ${w.en}.`; if(u.q==='feel') return `He is ${w.en}.`; if(u.q==='none' || w.a===0) return `It is ${w.en}.`; if(w.the) return `It is the ${w.en}.`; return `It is ${/^[aeiou]/.test(w.en)?'an':'a'} ${w.en}.`; },
        he: w => { const u = unitOf(w); return FEEL_HE[w.en] || (u.q==='feel'?'הוא ':w.pl?'אלה ':'(זה|זאת|אלה) ')+w.he.split(' (')[0]; } };
      const FAM = { mom:'Mom', dad:'Dad', grandma:'Grandma', grandpa:'Grandpa' };      // a person is introduced, by name
      ALLWORDS.slice(0, 104).forEach(w => { const f = FAM[w.en];
        if(qText(w) !== (f ? `Is this ${f}?` : old.q(w)) || itText(w) !== (f ? `This is ${f}.` : old.it(w)) || !new RegExp('^' + old.he(w) + '$').test(itHe(w))) bad('a level-1 question changed: ' + w.en + ' ' + itHe(w)); });
      // the Hebrew under "Yes! It is a cow.": זאת for a feminine noun, אלה for a plural one, זה for the rest (the lists are written here, apart from the game's)
      const FEMH = 'פרה ציפור צפרדע נעל חולצה אוזן יד רגל שמש רקטה ביצה בננה פיצה עוגה אמא סבתא משפחה אהבה ג׳ירפה זברה מכונית רכבת סירה משאית מחברת שמלה מיטה דלת ספה אמבטיה מקלחת מנורה עוגייה גבינה תרנגולת עז כבשה שבת'.split(' ').concat('כף רגל'),
        PLH = 'כפפות עיניים מים אופניים מספריים גרביים ג׳ינס מגפיים משקפיים'.split(' '), seenH = new Set();
      ALLWORDS.filter(w => unitOf(w).q && !['feel', 'job'].includes(unitOf(w).q) && !w.ith).forEach(w => { const h = itHe(w), [, d, noun] = h.match(/^(זה|זאת|אלה) (.+)$/) || []; seenH.add(noun);
        if(!d || d !== (PLH.includes(noun) ? 'אלה' : FEMH.includes(noun) ? 'זאת' : 'זה')) bad('זה, זאת or אלה: ' + w.en + ' ' + h); if(/[()]/.test(h)) bad('a bracket in an answer: ' + h); });
      if([...FEMH, ...PLH].some(x => !seenH.has(x))) bad('a Hebrew noun no question has: ' + [...FEMH, ...PLH].filter(x => !seenH.has(x)));
      // the home tips are for any family: children, never "he" (English parts apart)
      [1, 2, 3].forEach(k => LEVELS[k].units.forEach(u => { const t = u.home.replace(/<b>.*?<\/b>/g, ' ');
        if(/(^|[^א-ת])ו?(הוא|היא|לו|לה|אותו|אותה|ממנו|ממנה|שיגיד|שתגיד|הילד|הילדה|הבן|הבת)(?![א-ת])/.test(t)) bad('a home tip about one boy or girl: ' + u.id + ' ' + t); }));
      // the sounds: 7 groups of words the game has, pictures apart, every new word in a group, letters to light in each word, two foils each
      if(SND.length !== 7 || SND_WORDS.length !== 16) bad(`${SND.length} sounds groups, ${SND_WORDS.length} sounds words`);
      SND.forEach((g, i) => { const ws = g.words.map(en => WORDMAP.get(en));
        if(ws.some(w => !w)) bad(`sounds group ${i}: a word the game does not have: ` + g.words.filter(en => !WORDMAP.has(en)));
        else { if(new Set(ws.map(w => w.e)).size !== ws.length) bad(`sounds group ${i}: two pictures alike`);
          ws.forEach(w => { if(lookalike(w.e, ws.filter(x => x !== w).map(x => x.e))) bad(`sounds group ${i}: look-alike pictures`); }); }
        if(!Array.isArray(g.tip) || g.tip.length !== 2 || !g.name || !g.face) bad(`sounds group ${i} has no tip, name or face`);
        if(g.pairs){ if(g.pairs.flat().join() !== g.words.join()) bad('the pairs group\'s words are not its pairs'); return; }
        g.words.forEach(en => { const f = FOILS[en] || [];
          if(f.length !== 2 || f.includes(en) || new Set(f).size !== 2 || f.some(x => !/^[a-z]+$/.test(x))) bad(`the foils of ${en}: ${f}`);
          if(!g.hi.test(en)) bad(`sounds group ${i}: nothing to light in ${en}`); }); });
      SND_WORDS.forEach(w => { if(!SND.some(g => g.words.includes(w.en))) bad('a sounds word in no group: ' + w.en); });
      // the road: 31 stages with keys the saved data can hold, a sounds stage after worlds 2..8, every word learnt once
      const ids = PATH.concat(PATH2).map(n => n.id);
      if(new Set(ids).size !== ids.length || ids.some(id => !KEY_OK.test(id))) bad('stage ids repeat or cannot be saved');
      if(PATH2.length !== 31) bad('level 2 has ' + PATH2.length + ' stages');
      PATH2.forEach((n, i) => { if(n.lvl !== 2 || n.u !== UNITS2[n.unit] || unitOf(n) !== n.u) bad('a level-2 stage without its world: ' + n.id);
        if(n.kind === 'snd' && (n.unit !== n.group + 1 || PATH2[i - 1].id !== UNITS2[n.unit].id + '-x')) bad('a sounds stage out of place: ' + n.id); });
      if(PATH2.filter(n => n.kind === 'snd').map(n => n.group).join() !== '0,1,2,3,4,5,6') bad('the sounds stages: ' + PATH2.filter(n => n.kind === 'snd').map(n => n.id));
      UNITS2.forEach((u, ui) => { const idx = PATH2.filter(n => n.unit === ui && n.kind === 'learn').flatMap(n => n.idx).sort((a, b) => a - b);
        if(idx.join() !== u.words.map((_, k) => k).join()) bad(`world ${u.id}: its lessons teach ${idx}`); });
      // the level itself
      const L2v = LEVELS[2];
      if(!L2v || L2v.units !== UNITS2 || L2v.path !== PATH2 || L2v.grades !== 'ד׳' || typeof L2v.build !== 'function' || levelPath(2) !== PATH2 || levelPath(9) !== PATH) bad('LEVELS[2] is not level 2');
      // every lesson of the road: exercises the game has, words it knows, sentences that are the word's own, words to spell that fit the tiles
      const keepS = S; S = newProfile({ name:'x', grade:4 }); S.settings.mic = false;
      try{ for(let k = 0; k < 15; k++) PATH2.forEach(n => { const its = buildItems(n);
        if(!its.length) bad('an empty lesson: ' + n.id);
        its.forEach(it => { if(!EX[it.t]) bad(`${n.id}: no exercise ${it.t}`);
          (it.words || (it.w ? [it.w] : [])).forEach(w => { if(WORDMAP.get(w.en) !== w) bad(`${n.id}: a word the game does not have: ${w.en}`); });
          if(it.t === 'spell' && !spellable(it.w)) bad(`${n.id}: spells ${it.w.en}`);
          if(it.t === 'order' && it.text !== frameOf(it.w)) bad(`${n.id}: builds "${it.text}" for ${it.w.en}`);
          if(it.say && it.say !== frameOf(it.w)) bad(`${n.id}: says "${it.say}" for ${it.w.en}`);
          if(it.t === 'sound' && !SND[n.group].words.includes(it.w.en)) bad(`${n.id}: a sound from another group: ${it.w.en}`);
          if(it.opts && !it.opts.includes(it.w)) bad(`${n.id}: options without the answer`); });
        if(n.kind === 'snd' && its[0].snd !== n.group) bad(`${n.id}: its intro is not the group's`); });
        // look-alike pictures are never options together
        let seen = 0; for(let k = 0; k < 2000; k++){ const w = pick(ALLWORDS), n = 1 + k % 3, d = distractors(w, n, k % 2 ? unitOf(w).words : null);
          const es = [w.e, ...d.map(x => x.e)]; if(es.some((e, i) => lookalike(e, es.filter((_, j) => j !== i)))) seen++; }
        if(seen) bad(seen + ' option sets with look-alike pictures'); }
      finally{ S = keepS; }
      return out; });
    r.forEach(m => fail('B: ' + m));
  });

  /* ---------- B3. level 3's data ---------- */
  await check('B3. level 3 data', async () => {
    const r = await p.evaluate(() => { const out = [], bad = m => out.push(m), keepS = S;
      const all = UNITS3.flatMap(u => u.words), ids = all.map(s => s.id), HE = /[א-ת]/;
      if(UNITS3.length !== 8 || UNITS3.some(u => u.words.length !== 8) || new Set(ids).size !== 64 || S3MAP.size !== 64) bad(`${UNITS3.length} worlds, ${all.length} sentences, ${new Set(ids).size} ids, ${S3MAP.size} in S3MAP`);
      // worlds: what the map, the album and the parents need; sticker keys apart from every other level's and strand's
      const wids = UNITS.concat(UNITS2, UNITS3).map(u => u.id);
      if(new Set(wids).size !== wids.length || wids.some(id => /^(abc|snd|story)-/.test(id) || id === 'snd' || id === 'review')) bad('world ids (sticker keys) repeat: ' + wids.join());
      UNITS3.forEach((u, ui) => { ['id', 'name', 'en', 'icon', 'fly', 'color', 'home'].forEach(k => { if(!u[k]) bad(`world ${u.id} has no ${k}`); });
        if(!WORLD_LOOK[u.look]) bad(`world ${u.id} has no landscape (${u.look})`);
        if(!Array.isArray(u.spell) || u.spell.length < 2 || u.spell.some(en => !WORDMAP.get(en) || !spellable(WORDMAP.get(en)))) bad(`world ${u.id}: words to spell the game cannot spell: ${u.spell}`);
        u.words.forEach((s, k) => { if(s.id !== `${u.id}-${k}` || s.u !== u || s.ui !== ui || s.kind !== 's' || s.lvl !== 3 || S3MAP.get(s.id) !== s) bad('a sentence not registered with its world: ' + s.id); }); });
      // sentences: a gap that is in the sentence exactly once as a whole word, two other words, the Hebrew for a boy and a girl, a picture
      all.forEach(s => { const m = s.en.match(new RegExp('\\b' + escRe(s.gap) + '\\b', 'g'));
        if(!/^[A-Z].*[.?!]$/.test(s.en) || /\s\s/.test(s.en)) bad('a sentence not written as one: ' + s.en);
        if(!m || m.length !== 1 || !gapSplit(s)) bad(`the gap "${s.gap}" is not once in "${s.en}"`);
        if(!Array.isArray(s.no) || s.no.length !== 2 || new Set(s.no).size !== 2 || s.no.includes(s.gap)) bad(`the wrong words of ${s.id}: ${s.no}`);
        if(!orderable(s)) bad('a sentence too long to build from its words: ' + s.en);
        const he = ['m', 'f'].map(g => { S = { gender:g, settings:{} }; try{ return heOf(s); } finally{ S = keepS; } });
        if(!(typeof s.he === 'string' || Array.isArray(s.he) && s.he.length === 2) || he.some(t => typeof t !== 'string' || !HE.test(t) || /undefined|[{}]/.test(t))) bad(`the Hebrew of ${s.id}: ${JSON.stringify(he)}`);
        if(s.sc){ if(s.sc.length !== 3 || !RELS.includes(s.sc[1]) || s.e !== SC(...s.sc)) bad('a scene not drawn: ' + s.id);
          if(s.alt && (s.alt.length < 2 || s.alt.includes(s.sc[1]) || s.alt.some(x => !RELS.includes(x)))) bad('a scene\'s other places: ' + s.id); }
        else if(s.cnt){ if(!(s.cnt[1] >= 1 && s.cnt[1] <= 5) || s.e !== CNT(...s.cnt)) bad('a count not drawn: ' + s.id); }
        else if(!s.e || /</.test(s.e)) bad('a sentence without its picture: ' + s.id);
        if(s.u.id === 'wh' ? !s.a || !/\?$/.test(s.en) : 'a' in s) bad(`${s.id}: a question without its answer, or an answer that is not a question's`); });
      // its three pictures: its own first, never two alike; a scene's others are the same two things elsewhere (never a place of no alt),
      // a count's the same thing another number of times, the others two sentences of its world with pictures not alike
      let dup = 0, off = [];
      for(let k = 0; k < 120; k++) all.forEach(s => { const o = picOpts(s), es = o.map(x => x.e);
        if(o[0] !== s || o.length !== 3 || new Set(es).size !== 3) dup++;
        if(s.sc){ const [a, rel, b] = s.sc; o.slice(1).forEach(x => { const r = x.id.split('~')[1]; if(x.e !== SC(a, r, b) || r === rel || s.alt && !s.alt.includes(r)) off.push(s.id + '~' + r); }); }
        else if(s.cnt){ o.slice(1).forEach(x => { const n = +x.id.split('~')[1]; if(x.e !== CNT(s.cnt[0], n) || n === s.cnt[1] || n < 1 || n > 5) off.push(s.id + '~' + n); }); }
        else o.slice(1).forEach(x => { if(x.u !== s.u || lookalike(x.e, es.filter(e => e !== x.e))) off.push(s.id + ' with ' + x.id); }); });
      if(dup) bad(dup + ' picture sets that repeat a picture or lack the sentence\'s own');
      // pictures that fit each other's sentence are never together (the smiling hug is happy and a friend; friends and a family); a thing on
      // the bed is never offered "in" it (the mattress is low in the bed's picture: a book in the bed lies on it)
      [['😀', '🤗'], ['👫', '🤗'], ['👫', '👨‍👩‍👧‍👦'], ['🤗', '👨‍👩‍👧‍👦'], ['⏰', '🛌']].forEach(([a, b]) => { if(!lookalike(a, [b]) || !lookalike(b, [a])) bad(`${a} and ${b} are not kept apart`); });
      all.filter(s => s.sc && s.sc[1] === 'on' && s.sc[2] === '🛏️').forEach(s => { if(!s.alt || s.alt.includes('in')) bad(`${s.id}: "in the bed" offered for "on the bed"`); });
      // the wh world's questions are asked to Robi (EX.chat): their Hebrew speaks to him, the same for a boy and a girl; no "לך" in a sentence's Hebrew
      UNITS3.find(u => u.id === 'wh').words.forEach(s => { if(typeof s.he !== 'string') bad(`${s.id}: a question to Robi with a boy's and a girl's Hebrew`); });
      all.forEach(s => { if([].concat(s.he).some(t => /(^|[^א-ת])ש?לך([^א-ת]|$)/.test(t))) bad(`${s.id}: "לך" in its Hebrew`); });
      if(off.length) bad('pictures that do not differ only in what the world teaches: ' + [...new Set(off)].slice(0, 6).join(', '));
      // the stories: a title (English and Hebrew), lines, and three questions: true or false, three written answers, three pictures.
      // At least two of the true-or-false sentences are false, so Yes alone never passes
      if(STORIES.length !== 7) bad(STORIES.length + ' stories');
      const tfs = STORIES.flatMap(T => T.qs.filter(q => 'tf' in q)); if(tfs.filter(q => !q.yes).length < 2 || tfs.filter(q => q.yes).length < 2) bad('the stories\' true or false: ' + tfs.map(q => q.tf + ' ' + q.yes).join(' | '));
      STORIES.forEach((T, g) => { if(!T.title || !HE.test(T.he || '') || !T.icon || !Array.isArray(T.lines) || T.lines.length < 4) bad(`story ${g}: title, Hebrew, icon or lines`);
        T.lines.forEach(l => { if(!Array.isArray(l) || !/^[A-Z].*[.?!]$/.test(l[0]) || !HE.test(l[1] || '')) bad(`story ${g}: a line ${JSON.stringify(l)}`); });
        const kinds = T.qs.map(q => 'tf' in q ? 'tf' : q.q ? 'q' : q.pic ? 'pic' : '?').sort().join();
        if(kinds !== 'pic,q,tf') bad(`story ${g}: its questions are ${kinds}`);
        T.qs.forEach(q => { if('tf' in q && (typeof q.yes !== 'boolean' || !/[.]$/.test(q.tf))) bad(`story ${g}: a true or false ${q.tf}`);
          if(q.q && (!/\?$/.test(q.q) || !q.a || q.no.length !== 2 || q.no.includes(q.a) || new Set(q.no).size !== 2)) bad(`story ${g}: a question ${q.q}`);
          if(q.pic && (!/\?$/.test(q.pic) || !q.a || q.no.length !== 2 || new Set([q.a, ...q.no]).size !== 3)) bad(`story ${g}: a picture question ${q.pic}`); }); });
      // the road: 31 stages, a story after worlds 2..8 (after its world's challenge), every sentence taught once; ids that can be saved, apart from every other level's
      const pids = PATH.concat(PATH2, PATH3).map(n => n.id);
      if(new Set(pids).size !== pids.length || pids.some(id => !KEY_OK.test(id))) bad('stage ids repeat or cannot be saved');
      if(PATH3.length !== 31) bad('level 3 has ' + PATH3.length + ' stages');
      PATH3.forEach((n, i) => { if(n.lvl !== 3 || n.u !== UNITS3[n.unit] || unitOf(n) !== n.u) bad('a level-3 stage without its world: ' + n.id);
        if(n.kind === 'story' && (n.unit !== n.group + 1 || PATH3[i - 1].id !== UNITS3[n.unit].id + '-x')) bad('a story stage out of place: ' + n.id); });
      if(PATH3.filter(n => n.kind === 'story').map(n => n.group).join() !== '0,1,2,3,4,5,6') bad('the story stages: ' + PATH3.filter(n => n.kind === 'story').map(n => n.id));
      UNITS3.forEach((u, ui) => { const idx = PATH3.filter(n => n.unit === ui && n.kind === 'learn').flatMap(n => n.idx).sort((a, b) => a - b);
        if(idx.join() !== u.words.map((_, k) => k).join()) bad(`world ${u.id}: its lessons teach ${idx}`); });
      const L3v = LEVELS[3];
      if(!L3v || L3v.units !== UNITS3 || L3v.path !== PATH3 || L3v.grades !== 'ה׳–ו׳' || typeof L3v.build !== 'function' || levelPath(3) !== PATH3) bad('LEVELS[3] is not level 3');
      if(ALLWORDS.length !== 182 || all.some(s => WORDMAP.has(s.en) || ALLWORDS.includes(s))) bad('a level-3 sentence is a word (ALLWORDS / WORDMAP)');
      // every lesson of the road, built many times: exercises the game has, items keyed by their sentence ('s.<id>') or their story ('st.<g>.<i>'),
      // the right option among the options, words to spell and sentences to build that fit, and the wh world asks and answers
      S = newProfile({ name:'x', grade:5 }); S.settings.mic = false;
      try{ for(let k = 0; k < 15; k++) PATH3.forEach(n => { const its = buildItems(n);
        if(!its.length) bad('an empty lesson: ' + n.id);
        // a story is heard first, with one picture question and no text; then read, then its two other questions, then the review
        if(n.kind === 'story' && (its.slice(0, 4).map(it => it.t).sort((a, b) => a < b ? -1 : 1).join() !== 'chat,hear,story,yesno' || its[0].t !== 'hear' || its[0].story !== n.group || !its[0].ask || its[0].ctx !== undefined || its[1].t !== 'story' || its[1].story !== n.group)) bad(`${n.id}: it is not heard, then read, then asked about: ${its.map(it => it.t)}`);
        its.forEach((it, i) => { if(!EX[it.t]) bad(`${n.id}: no exercise ${it.t}`);
          if(it.review){ if(it.w.kind === 's' ? it.key !== 's.' + it.w.id || S3MAP.get(it.w.id) !== it.w || it.w.u === n.u && n.kind !== 'story' : !WORDMAP.has(it.w.en)) bad(`${n.id}: a review of ${it.w.en}`); return; }
          if(it.t === 'spell'){ if(!spellable(it.w) || WORDMAP.get(it.w.en) !== it.w || !n.u.spell.includes(it.w.en)) bad(`${n.id}: spells ${it.w.en}`); return; }
          if(it.t === 'intro'){ if(it.words.some(s => s.u !== n.u)) bad(`${n.id}: an intro of another world`); return; }
          if(it.t === 'story') return;
          if(n.kind === 'story'){ if(it.ctx !== (it.t === 'hear' ? undefined : n.group) || !/^st\.\d\.\d$/.test(it.key)) bad(`${n.id}: a story question keyed ${it.key}, ctx ${it.ctx}`); }
          else if(it.key !== 's.' + it.w.id || S3MAP.get(it.w.id) !== it.w) bad(`${n.id}: an item keyed ${it.key} for ${it.w && it.w.id}`);
          if(it.opts && !it.opts.includes(it.ans || it.w)) bad(`${n.id}: options without the answer`);
          if(it.t === 'order' && !orderable(it.w)) bad(`${n.id}: builds "${it.w.en}"`);
          if(n.u.id === 'wh' && n.kind !== 'story' && ['listen', 'read', 'yesno'].includes(it.t)) bad(`${n.id}: a question heard as a picture (${it.t})`);
          if(n.u.id !== 'wh' && it.t === 'chat' && n.kind !== 'story') bad(`${n.id}: a chat outside the wh world`); });
        if(n.kind === 'challenge'){ const heard = new Set(its.filter(it => it.t === (n.u.id === 'wh' ? 'chat' : 'listen')).map(it => it.w.id));
          if(heard.size !== 8) bad(`${n.id}: its challenge hears ${heard.size} of its 8 sentences`); } }); }
      finally{ S = keepS; }
      // the voice list: every sentence, the wh answers, the stories' titles, lines and questions (what the game says), nothing undefined
      const ll = levelLines().map(x => x[0]), has = t => ll.includes(t);
      all.forEach(s => { if(!has(s.en) || !has('Try again! ' + s.en) || s.a && !has(s.a)) bad('the voice list lacks ' + s.id); });
      STORIES.forEach((T, g) => { if(!has(T.title) || T.lines.some(l => !has(l[0])) || !has(T.lines.map(l => l[0]).join(' '))) bad(`the voice list lacks story ${g}`);
        T.qs.forEach(q => { ['tf', 'q', 'pic'].forEach(k => { if(q[k] && !has(q[k])) bad('the voice list lacks ' + q[k]); }); if(q.q && (!has(q.a) || !has('Try again! ' + q.q))) bad('the voice list lacks ' + q.a); }); });
      if(ll.some(t => typeof t !== 'string' || /undefined|<|[{}]/.test(t))) bad('the voice list has a line that is not a sentence');
      tfs.forEach(q => { if(has('Yes! ' + q.tf) !== q.yes) bad(`the voice list ${q.yes ? 'lacks' : 'has'} "Yes! ${q.tf}"`); });      // a false one is never said with Yes
      return out; });
    r.forEach(m => fail('B3: ' + m));
  });

  /* ---------- C. saved players with no English level ---------- */
  await check('C. old players', async () => {
    const before = await p.evaluate(() => { localStorage.clear();
      const tips = Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks());
      const kids = [1,2,3,4,5,6].map(g => { const q = newProfile({ name:'ילד' + g, gender: g%2 ? 'm' : 'f', grade:g, fav:'ball', tips:Object.assign({}, tips) });
        q.settings = Object.assign(q.settings, { he: g%2===0, tr: g<4, heAudio: g===3, rate: [0.65, 0.8, 0.95][g%3], breakMin: 5*g });
        PATH.slice(0, 3*g).forEach(n => q.done[n.id] = true); if(g===4) delete q.done[PATH[2].id];      // one with a gap
        ALLWORDS.slice(0, 2*g).forEach(w => q.words[w.en] = { s:2, due:Date.now() + 864e5, up:'2026-01-01' });
        q.lastSubj = 'en'; q.visits = 3; return q; });
      STORE = { profiles:kids, cur:kids[0].id }; save();
      return kids.map(q => ({ id:q.id, grade:q.grade, settings:JSON.stringify(q.settings) })); });
    await p.reload(); await p.waitForTimeout(300);
    for(const b of before){
      const r = await p.evaluate(id => { const q = STORE.profiles.find(x => x.id === id); enterProfile(q);
        const i = PATH.findIndex(n => !S.done[n.id]), nx = nextStep(), door = document.querySelector('#go-en');
        parents(S.id); const pd = (document.getElementById('pdash') || {}).textContent || '';
        const ui = Math.max(0, PATH.findIndex(n => !S.done[n.id])), home = `מה לתרגל יחד בבית: ${UNITS[PATH[ui].unit].name} באנגלית`;
        const r = { eng:'eng' in S, saved: /"eng"/.test(localStorage.getItem('robi-app-v2')), settings:JSON.stringify(S.settings), ci:currentIndex(), want: i<0 ? PATH.length : i,
          next: nx && nx.node.id, wantNext: S.grade >= 3 ? 'place' : PATH[i].id, title: nx && nx.title, door: door && door.getAttribute('aria-label'), shown: door && door.textContent, bar: door && door.querySelector('.bar i').style.width,
          doneN: PATH.filter(n => S.done[n.id]).length, home: pd.includes(home), lvl: enLevel(), extra: !!document.querySelector('.lvchips, .placecard, .lvbadge') };
        // the way into English: grades 1-2 the map as before; grade 3 and up Robi's tower, by itself (never a card that offers it), and leaving it saves nothing
        hub(); document.getElementById('go-en').click(); r.mapExtra = !!document.querySelector('.lvchips, .placecard, .lvbadge');
        r.map = !!document.getElementById('map'); r.tower = !!L && L.node.id === 'place' && !!document.querySelector('.towercard');
        if(r.tower){ document.getElementById('x').click(); document.getElementById('leave').click(); r.outHome = !!document.querySelector('.hub'); }
        r.engAfter = 'eng' in S || /"eng"/.test(localStorage.getItem('robi-app-v2')); hub();
        return r; }, b.id);
      const g = 'C grade ' + b.grade + ': ';
      if(r.eng || r.saved) fail(g + 'an English level appeared');
      if(r.settings !== b.settings) fail(g + 'settings changed: ' + r.settings + ' (was ' + b.settings + ')');
      if(r.ci !== r.want) fail(g + `currentIndex ${r.ci}, the first stage not done is ${r.want}`);
      if(r.next !== r.wantNext) fail(g + `the next step is ${r.next}, not ${r.wantNext}`);
      // the home door: its name, the abc mark and a bar; the numbers only for a screen reader (the whole level-1 road: 47 stages)
      if(r.door !== `אנגלית: ${r.doneN} מתוך 47 שלבים`) fail(g + 'the English door reads ' + r.door);
      if(r.shown.replace(/\s+/g, '') !== 'אנגליתabc') fail(g + 'the English door shows ' + r.shown);
      if(r.bar !== (r.doneN ? Math.max(6, r.doneN / 47 * 100).toFixed(1) + '%' : '0%')) fail(g + `the English door's bar is ${r.bar} for ${r.doneN} of 47`);
      if(r.lvl !== 1) fail(g + 'level ' + r.lvl);
      if(!r.home) fail(g + "the parents' home activity is not the first world not finished");
      if(r.extra || r.mapExtra) fail(g + 'a level chip, card or badge is shown');
      if(b.grade >= 3 ? !r.tower || r.map || !r.outHome : r.tower || !r.map) fail(g + `the way into English opened ${r.tower ? "Robi's tower" : r.map ? 'the map' : 'nothing'}` + (r.tower && !r.outHome ? ', and leaving it did not go home' : ''));
      if(r.engAfter) fail(g + 'leaving the tower saved an English level');
    }
    // "ממשיכים במסע" names the world as before
    const talk = await p.evaluate(() => { S = STORE.profiles[0]; S.done = { 'hello-0':true }; const nx = nextStep(); return nx.title; });
    if(talk !== 'שלום! · שיעור 2') fail('C: the next-step card title is ' + talk);
    // the parents' reset: no level appears; a level that is there stays
    const rs = await p.evaluate(() => { const q = STORE.profiles[2]; S = q; parents(q.id);
      document.getElementById('reset').click(); document.getElementById('rzname').value = q.name; document.getElementById('yes').click();
      const a = STORE.profiles.find(x => x.id === q.id), r = { none: !('eng' in a), done: Object.keys(a.done).length, saved: /"eng"/.test(localStorage.getItem('robi-app-v2')) };
      const b = STORE.profiles[3]; b.eng = { lv:2, sk:3, pl:1, by:'test', at:1700000000000, f:[3,3,1] }; save(); parents(b.id);
      document.getElementById('reset').click(); document.getElementById('rzname').value = b.name; document.getElementById('yes').click();
      const c = STORE.profiles.find(x => x.id === b.id); r.kept = JSON.stringify(c.eng); r.copy = c.eng !== b.eng; r.done2 = Object.keys(c.done).length;
      return r; });
    if(!rs.none || rs.saved) fail("C: the parents' reset added an English level");
    if(rs.done || rs.done2) fail("C: the parents' reset kept progress");
    if(rs.kept !== JSON.stringify({ lv:2, sk:3, pl:1, by:'test', at:1700000000000, f:[3,3,1] }) || !rs.copy) fail("C: the parents' reset did not keep the English level (a copy): " + rs.kept);
    // the free part of the store build: level 1's first 3 worlds, 11 of 47 stages, for any player
    const free = await p.evaluate(() => { const keep = [window.ROBI_STORE, ENT]; window.ROBI_STORE = true; ENT = '';
      try{ return [newProfile({ grade:2 }), Object.assign(newProfile({ grade:5 }), { eng:{ lv:1, sk:0, by:'new' } })].map(q => PATH.filter(n => freeStage(n, q)).map(n => n.id).join()); }
      finally{ [window.ROBI_STORE, ENT] = keep; } });
    const want = await p.evaluate(() => PATH.filter(n => n.unit < 3).map(n => n.id).join());
    free.forEach((f, i) => { if(f !== want || f.split(',').length !== 11) fail(`C: free stages ${i}: ${f}`); });
  });

  /* ---------- D. the saved English level is checked ---------- */
  await check('D. sanitizer', async () => {
    const GOOD = { lv:2, sk:3, pl:1, by:'test', at:1700000000000, f:[3,3,1] };
    const TABLE = [      // [saved eng, what it becomes ('none': no eng key)]
      [null, 'none'], ['x', 'none'], [[1,2], 'none'], [5, 'none'], [true, 'none'],
      [{}, { lv:1, sk:0, by:'new' }],
      [{ lv:9, sk:-4, pl:7, by:'<img src=x>', at:'x', f:[1,2], zz:1 }, { lv:1, sk:0, by:'new' }],
      [{ lv:'2', sk:'3', by:'parent' }, { lv:1, sk:3, by:'parent' }],
      [{ lv:3, sk:99, pl:2, by:'no' }, { lv:3, sk:12, by:'new' }],              // no "declined" any more (the tower is never offered)
      [{ lv:2, sk:1.7, pl:0, by:'up', at:1e20, f:[9,-5,'2'] }, { lv:2, sk:1, pl:0, by:'up', at:9e15, f:[3,-1,2] }],
      [{ lv:1, sk:0, by:'new', f:{0:1,1:1,2:1,length:3}, at:-5 }, { lv:1, sk:0, by:'new' }],
      [GOOD, GOOD] ];
    const r = await p.evaluate(T => T.map(([e]) => { const q = fixProfile(Object.assign(newProfile({ name:'x' }), { eng:e })); return 'eng' in q ? JSON.stringify(q.eng) : 'none'; }), TABLE);
    TABLE.forEach(([e, want], i) => { const w = want === 'none' ? 'none' : JSON.stringify(want); if(r[i] !== w) fail(`D: fixProfile eng ${JSON.stringify(e)} gave ${r[i]}, not ${w}`); });
    // undefined in memory (never in JSON): no level, so a record is never made from nothing
    const u = await p.evaluate(() => 'eng' in fixProfile(newProfile({ name:'x', eng:undefined })));
    if(u) fail('D: eng:undefined made an English level');
    // the loadProfile fallback (a save that fixProfile cannot check) keeps the level
    const lf = await p.evaluate(G => { const keep = fixProfile; let n = 0;
      fixProfile = o => { if(n++ === 0) throw new Error('x'); return keep(o); };
      try{ const q = loadProfile({ id:'pabcdef', name:'x', grade:4, eng:G, words:{} }); return JSON.stringify(q.eng); } finally{ fixProfile = keep; } }, GOOD);
    if(lf !== JSON.stringify(GOOD)) fail('D: the loadProfile fallback lost the English level: ' + lf);
    // values that throw when read as a number (valueOf and toString are not functions): the check never throws, and they read as 0
    const BAD = { valueOf:0, toString:0 };
    const th = await p.evaluate(B => [{ lv:2, sk:B }, { lv:2, sk:1, at:B }, { lv:2, sk:1, f:[B, 2, 1] }].map(e => {
      try{ const q = fixProfile(newProfile({ name:'x', grade:4, eng:JSON.parse(JSON.stringify(e)) })); return JSON.stringify(q.eng) + (q.rawSave ? ' raw' : ''); }catch(x){ return 'threw: ' + x.message; } }), BAD);
    const thWant = ['{"lv":2,"sk":0,"by":"new"}', '{"lv":2,"sk":1,"by":"new"}', '{"lv":2,"sk":1,"by":"new","f":[0,2,1]}'];
    th.forEach((t, i) => { if(t !== thWant[i]) fail(`D: an eng value that cannot be a number gave ${t}, not ${thWant[i]}`); });
    // the fallback never throws, even when the level is what could not be checked: the player is kept, with a rawSave
    const fb = await p.evaluate(B => { const keep = fixProfile;
      fixProfile = o => { if(isObj(o) && isObj(o.eng)) throw new Error('x'); return keep(o); };
      try{ const q = loadProfile({ id:'pabcdef', name:'x', grade:4, stars:7, eng:{ lv:2, sk:B } }); return { id:q.id, stars:q.stars, eng:'eng' in q, raw:!!q.rawSave }; }
      catch(x){ return 'threw: ' + x.message; } finally{ fixProfile = keep; } }, BAD);
    if(JSON.stringify(fb) !== JSON.stringify({ id:'pabcdef', stars:7, eng:false, raw:true })) fail('D: the loadProfile fallback with a level it cannot check: ' + JSON.stringify(fb));
    // a hand-edited save with such a level: every player still loads, and the current one is the one saved
    const ld = await p.evaluate(B => { localStorage.setItem('robi-app-v2', JSON.stringify({ cur:'pkidb02', profiles:[
      { id:'pkida01', name:'נועה', grade:3, stars:40, eng:{ lv:1, sk:B } }, { id:'pkida03', name:'גל', grade:3, eng:{ lv:2, sk:1, at:B, f:[B, 0, 0] } },
      { id:'pkidb02', name:'דן', grade:5, stars:90 } ] })); }, BAD);
    await p.reload(); await p.waitForTimeout(300);
    const ldr = await p.evaluate(() => ({ n:STORE.profiles.length, cur:S && S.name, ids:STORE.profiles.map(q => q.id).join(), stars:STORE.profiles.map(q => q.stars).join(),
      eng:STORE.profiles.map(q => 'eng' in q ? JSON.stringify(q.eng) : 'none').join(' ') }));
    if(ldr.n !== 3 || ldr.cur !== 'דן' || ldr.ids !== 'pkida01,pkida03,pkidb02' || ldr.stars !== '40,0,90') fail('D: a save with a level that cannot be a number: ' + JSON.stringify(ldr));
    if(ldr.eng !== '{"lv":1,"sk":0,"by":"new"} {"lv":2,"sk":1,"by":"new","f":[0,0,0]} none') fail('D: such a level was checked as ' + ldr.eng);
    // recheckProfile (after a later check fails, rewards.js and slime.js) keeps the player too
    const rc = await p.evaluate(B => { try{ const q = recheckProfile({ id:'pkidc04', name:'רון', grade:4, stars:5, eng:{ lv:2, sk:B } }); return q.id + ' ' + q.stars; }catch(x){ return 'threw: ' + x.message; } }, BAD);
    if(rc !== 'pkidc04 5') fail('D: recheckProfile with a level that cannot be a number: ' + rc);
    // through a transfer code: the same table, and a player with no level gets none
    const toCode = profiles => 'ROBI1.' + Buffer.from(JSON.stringify({ cur:profiles[0].id, profiles }), 'utf8').toString('base64');      // 12 players move at a time
    const codes = [toCode(TABLE.map(([e], i) => ({ id:'pk000' + i.toString(36), name:'k' + i, grade:3, eng:e }))), toCode([{ id:'pnoeng1', name:'בלי', grade:5 }])];
    const x = await p.evaluate(async cs => { localStorage.clear(); STORE = { profiles:[], cur:null }; save();
      for(const c of cs) mergeProgress(await readProgressCode(c)); const saved = JSON.parse(localStorage.getItem('robi-app-v2')).profiles;
      return saved.map(q => 'eng' in q ? JSON.stringify(q.eng) : 'none'); }, codes);
    TABLE.forEach(([e, want], i) => { const w = want === 'none' ? 'none' : JSON.stringify(want); if(x[i] !== w) fail(`D: a code with eng ${JSON.stringify(e)} gave ${x[i]}, not ${w}`); });
    if(x[TABLE.length] !== 'none') fail('D: a code player with no level got ' + x[TABLE.length]);
    // a level this version does not have yet (level 3 comes later) is kept, and plays as level 1 until then; level 2 is there
    const lv = await p.evaluate(() => { const q = newProfile({ name:'x', grade:5, eng:{ lv:3, sk:3, pl:1, by:'test' } }); PATH.slice(0, 5).forEach(n => q.done[n.id] = true);
      const q2 = newProfile({ name:'y', grade:4, eng:{ lv:2, sk:0, pl:1, by:'parent' } }); q2.done[PATH2[0].id] = true;
      return { has: !!LEVELS[3], lv: enLvOf(q), ci: currentIndex(0, q), lv2: enLvOf(q2), ci2: currentIndex(0, q2), kept: JSON.stringify(fixProfile(q).eng) }; });
    if(!lv.has && (lv.lv !== 1 || lv.ci !== 5 || lv.kept !== '{"lv":3,"sk":3,"pl":1,"by":"test"}')) fail('D: a saved level 3 before level 3 exists: ' + JSON.stringify(lv));
    if(lv.lv2 !== 2 || lv.ci2 !== 1) fail('D: a saved level 2 does not play level 2: ' + JSON.stringify(lv));
  });

  /* ---------- R. the runner's new seams ---------- */
  await check('R. runner seams', async () => {
    await fresh();
    await p.evaluate(() => { const q = newProfile({ name:'מיה', gender:'f', grade:2, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
      STORE.profiles.push(q); save(); enterProfile(q); });
    await p.waitForSelector('.hub');
    // the tower's seams (node.place, it.pl): the pick is final, nothing is green or red, no correction round, no powers or gold (the powers' row holds only "don't know");
    // after() hears every answer; the bar's length is node.total
    const r = await p.evaluate(async () => { const W = UNITS[2].words, log = [], said = [], keep = speak; speak = (t, lang) => { if(lang === 'en') said.push(t); return Promise.resolve(); };
      let fin = null; GOLD_NEXT = true;      // a gold stage was asked for: the tower still has none
      runLesson({ id:'t-once', kind:'test', total:8, place:true }, [{ t:'listen', w:W[0], n:3, prefer:W, pl:1, noStar:true }, { t:'listen', w:W[1], n:3, prefer:W, pl:1, noStar:true }],
        { finish: L => { fin = { missed:L.missed.length, items:L.items.length }; }, back: () => {}, after: (it, ok) => log.push([it.w.en, ok]) });
      const bar = () => document.getElementById('fill').style.width;
      const b0 = bar(), pb = document.getElementById('pwbar'), pw = pb.querySelectorAll('.pw, .goldbar').length, idk = [...pb.children].map(b => b.className + ':' + b.textContent).join(), gold = L.gold; said.length = 0;
      // right or wrong is looked for on the picked button itself, before the next question replaces it (450 ms)
      const shown = () => !!document.querySelector('.choice.wrong, .choice.right, .choice.hint');
      // a tap in the question's first moments (a double tap's second half) is not a pick (tapTooSoon); a moment later it is
      const soon = [...document.querySelectorAll('.choice')].find(b => b._o !== W[0]); soon.click(); const tooSoon = soon.classList.contains('picked') || L.took; await wait(450);
      soon.click(); let wrongShown = shown(); await wait(250); wrongShown = wrongShown || shown();
      await wait(650); const b1 = bar(), saidOnPick = said.slice();
      const right = [...document.querySelectorAll('.choice')].find(b => b._o === W[1]); right.click(); const picked = right.classList.contains('picked'); await wait(700);
      speak = keep; return { log, fin, b0, b1, wrongShown, saidOnPick, picked, pw, idk, gold, tooSoon }; });
    if(JSON.stringify(r.log) !== JSON.stringify([[ 'dog', false ], [ 'cat', true ]])) fail('R: after() heard ' + JSON.stringify(r.log));
    if(!r.fin || r.fin.missed || r.fin.items !== 2) fail('R: one-try lesson ended with ' + JSON.stringify(r.fin));
    if(r.b0 !== '0%' || r.b1 !== '13%') fail(`R: the bar with total 8: ${r.b0}, ${r.b1}`);
    if(r.pw || r.gold) fail('R: powers or gold in the tower: ' + JSON.stringify([r.pw, r.gold]));
    if(r.idk !== 'idk:🤷 לא יודעת') fail('R: the powers\' row of a one-try question is not just "don\'t know": ' + r.idk);
    if(r.wrongShown || !r.picked) fail('R: a one-try pick showed right or wrong, or was not marked as picked');
    if(r.tooSoon) fail('R: a one-try question took a tap as it opened');
    if(r.saidOnPick.some(t => /Try again|Great|Super|got it/i.test(t))) fail('R: a one-try pick said ' + JSON.stringify(r.saidOnPick));
    // a one-try "which word" (picword, whose normal wrong pick says the word picked): nothing is said and nothing is coloured
    const pw = await p.evaluate(async () => { const W = UNITS[2].words, said = [], keep = speak; speak = (t, lang) => { if(lang === 'en') said.push(t); return Promise.resolve(); };
      let ok = null; runLesson({ id:'t-pw', kind:'test', total:1, place:true }, [{ t:'picword', w:W[0], prefer:W, pl:1, noStar:true }],
        { finish: () => {}, back: () => {}, after: (it, k) => { ok = k; } });
      await wait(600); said.length = 0;
      const b = [...document.querySelectorAll('.choice')].find(x => x._o !== W[0]), words = [...document.querySelectorAll('.choice')].map(x => x._o.en);
      b.click(); let col = !!document.querySelector('.choice.wrong, .choice.right'); await wait(250); col = col || !!document.querySelector('.choice.wrong, .choice.right');
      const sayNow = said.slice(); await wait(500); speak = keep;
      return { col, picked: b.classList.contains('picked'), said: sayNow.filter(t => words.some(w => t.toLowerCase().includes(w))), ok }; });
    if(pw.col || !pw.picked || pw.said.length || pw.ok !== false) fail('R: a one-try picword: ' + JSON.stringify(pw));
    // without them: a miss still comes back in the correction round
    const q = await p.evaluate(async () => { const W = UNITS[2].words, keep = speak; speak = () => Promise.resolve(); let fin = null;
      runLesson({ id:'t-two', kind:'test' }, [{ t:'listen', w:W[0], n:3, prefer:W }], { finish: L => { fin = L.items.length; }, back: () => {} });
      const once = L.once; [...document.querySelectorAll('.choice')].find(b => b._o !== W[0]).click(); await wait(100);
      const red = !!document.querySelector('.choice.wrong'); [...document.querySelectorAll('.choice')].find(b => b._o === W[0]).click(); await wait(2200);
      const round = L && L.items.length; speak = keep; return { once, red, round, fin }; });
    if(q.once || !q.red || q.round !== 2) fail('R: a normal lesson changed: ' + JSON.stringify(q));
  });

  /* ---------- H. level 2's exercises ---------- */
  await check('H. level 2 exercises', async () => {
    await fresh();
    await p.evaluate(() => { const q = newProfile({ name:'מיה', gender:'f', grade:4, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
      q.eng = { lv:2, sk:0, pl:1, by:'test' }; STORE.profiles.push(q); save(); enterProfile(q); });
    await p.waitForSelector('.hub');
    // each exercise alone in a lesson: what it says as it opens, what it shows, then a right answer, or a miss and then the right answer
    const r = await p.evaluate(async () => { const said = [], keep = speak, W = en => WORDMAP.get(en), out = {};
      speak = (t, lang) => { if(lang === 'en') said.push(t); return Promise.resolve(); };
      const $$ = s => [...document.querySelectorAll('#stage ' + s)], txt = s => { const e = document.querySelector('#stage ' + s); return e ? e.textContent.trim() : null; };
      const pickC = (o, right) => { const b = $$('.choice').find(x => right ? x._o === o : x._o !== o); b.click(); return b; };
      const tiles = () => { for(let k = 0; k < $$('.tile[data-k]').length; k++) document.querySelector(`#stage .tile[data-k="${k}"]`).click(); };
      const run = async (name, it, act, node) => { let ok = null, keys = null; said.length = 0;
        runLesson(Object.assign({ id:'t-' + name, kind:'test' }, node || {}), [it], { finish: L => { keys = Object.keys(L.res); }, back: () => {}, after: (x, k) => { ok = k; } });
        await wait(800); const o = { start: said.slice(), readme: txt('.readme'), bubble: txt('.prompt .bubble'), he: txt('.tilehe'), grid: (document.querySelector('#stage .choices') || {}).className,
          opts: $$('.choice').map(b => b.textContent.trim()), tiles: $$('.tile').map(b => b.textContent), keyed: $$('.tile[data-k]').length, slots: $$('.tslot').length };
        said.length = 0; const x = await act(o); await wait(1600); Object.assign(o, { ok, said: said.slice(), keys }, x || {}); out[name] = o; return o; };
      const pencil = W('pencil'), cheese = W('cheese'), fire = W('firefighter'), pilot = W('pilot'), ship = W('ship'), sheep = W('sheep');
      await run('read', { t:'read', w:pencil, prefer:UNITS2[0].words }, () => { pickC(pencil, true); });
      await run('readMiss', { t:'read', w:pencil, prefer:UNITS2[0].words }, async () => { pickC(pencil, false); await wait(500); pickC(pencil, true); });
      await run('sound', { t:'sound', w:cheese }, o => { o.word = $$('.choices.words .choice.word').length; pickC(cheese, true); });
      await run('soundMiss', { t:'sound', w:cheese }, async () => { pickC(cheese, false); await wait(500); pickC(cheese, true); });
      await run('spell', { t:'spell', w:pencil }, () => { tiles(); return { built: $$('.tslot.on').map(x => x.textContent).join('') }; });
      await run('spellMiss', { t:'spell', w:pencil }, async () => { const d = $$('.tile:not([data-k])'); d[0].click(); await wait(400); d[1].click(); await wait(400);
        const glow = $$('.tile.hint').map(b => b.textContent).join(); tiles(); return { glow }; });
      await run('order', { t:'order', w:fire, text:frameOf(fire) }, () => { tiles(); return { built: $$('.tslot.on').map(x => x.textContent).join(' ') }; });
      await run('orderMiss', { t:'order', w:fire, text:frameOf(fire) }, async () => { document.querySelector('#stage .tile[data-k="1"]').click(); await wait(400); tiles(); });
      await run('frame', { t:'listen', w:pilot, n:3, prefer:UNITS2[6].words, say:frameOf(pilot) }, async () => { pickC(pilot, false); await wait(500); pickC(pilot, true); });
      await run('pair', { t:'listen', w:ship, opts:[ship, sheep], pair:1 }, () => { pickC(ship, true); });
      await run('pairRead', { t:'read', w:sheep, opts:[ship, sheep] }, () => { pickC(sheep, true); });
      // one try (Robi's tower): the pick is final, marked as picked, and nothing is said
      for(const [name, it] of [['readOnce', { t:'read', w:pencil, prefer:UNITS2[0].words, pl:1 }], ['soundOnce', { t:'sound', w:cheese, pl:1 }]])
        await run(name, it, async () => { const b = pickC(it.w, false); const picked = b.classList.contains('picked'), shown = !!document.querySelector('#stage .choice.wrong, #stage .choice.right'); await wait(100); return { picked, shown }; }, { place:true, total:1 });
      // a lesson of the four: its results are its words, and nothing else
      let keys = null; said.length = 0;
      runLesson({ id:'t-four', kind:'test' }, [{ t:'read', w:pencil }, { t:'sound', w:cheese }, { t:'spell', w:W('ruler') }, { t:'order', w:fire, text:frameOf(fire) }], { finish: L => { keys = Object.keys(L.res); }, back: () => {} });
      for(let k = 0; k < 4; k++){ await wait(700); const it = L.items[L.i]; if(it.t === 'spell' || it.t === 'order') tiles(); else pickC(it.w, true); await wait(1500); }
      out.four = keys;
      speak = keep; return out; });
    const want = (name, cond, what) => { if(!cond) fail(`H: ${name}: ${what}: ` + JSON.stringify(r[name])); };
    const has = (name, line) => r[name].said.includes(line);
    want('read', r.read.ok === true && has('read', 'Pencil! Great job!') && !r.read.start.length && r.read.readme === 'pencil' && r.read.opts.length === 3 && r.read.opts.includes('✏️'), 'right');
    want('readMiss', r.readMiss.ok === false && has('readMiss', 'Try again!'), 'a miss');
    want('sound', r.sound.ok === true && has('sound', 'Cheese! Great job!') && r.sound.start.join() === 'cheese' && r.sound.opts.slice().sort().join() === 'cheese,chess,choose' && r.sound.word === 3, 'right');
    want('soundMiss', r.soundMiss.ok === false && has('soundMiss', 'Try again! cheese'), 'a miss');
    want('spell', r.spell.ok === true && has('spell', 'Pencil! Great job!') && r.spell.start.join() === 'pencil' && r.spell.built === 'pencil' && r.spell.slots === 6 && r.spell.keyed === 6
      && r.spell.tiles.length === 8 && r.spell.tiles.filter(c => !'pencil'.includes(c)).length === 2, 'right');
    want('spellMiss', r.spellMiss.ok === false && r.spellMiss.said.filter(t => t === 'Try again! pencil').length === 1 && r.spellMiss.glow === 'p', 'two misses (one "Try again!", then the next tile glows)');
    want('order', r.order.ok === true && has('order', 'I want to be a firefighter.') && r.order.start.join() === 'I want to be a firefighter.' && r.order.built === 'I want to be a firefighter.'
      && r.order.he === 'אני רוצה להיות כבאית.' && r.order.tiles.length === 6, 'right');
    want('orderMiss', r.orderMiss.ok === false && has('orderMiss', 'Try again! I want to be a firefighter.'), 'a miss');
    want('frame', r.frame.ok === false && r.frame.start.join() === 'I want to be a pilot.' && has('frame', 'Try again! I want to be a pilot.'), 'the word in its sentence');
    want('pair', r.pair.ok === true && r.pair.opts.length === 2 && /\bc2\b/.test(r.pair.grid) && r.pair.bubble.includes('הקשיבי טוב! המילים דומות') && r.pair.start.join() === 'ship', 'two look-alike words, heard');
    want('pairRead', r.pairRead.ok === true && r.pairRead.opts.length === 2 && r.pairRead.readme === 'sheep' && !r.pairRead.start.length && has('pairRead', 'Sheep! Great job!'), 'two look-alike words, read');
    ['readOnce', 'soundOnce'].forEach(n => want(n, r[n].ok === false && r[n].picked && !r[n].shown && !r[n].said.some(t => /Try again|Great|cheese|pencil/i.test(t)), 'one try'));
    if(JSON.stringify((r.four || []).sort()) !== JSON.stringify(['cheese', 'firefighter', 'pencil', 'ruler'])) fail('H: a lesson of the four stored ' + JSON.stringify(r.four));
  });

  /* ---------- H3. level 3's exercises ---------- */
  await check('H3. level 3 exercises', async () => {
    await fresh();
    await p.evaluate(() => { const q = newProfile({ name:'נועה', gender:'f', grade:5, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
      q.eng = { lv:3, sk:0, pl:1, by:'test' }; q.settings.he = true; STORE.profiles.push(q); save(); enterProfile(q); });
    await p.waitForSelector('.hub');
    // each exercise alone in a lesson, as in H: what it says as it opens and shows, a right answer, or a miss and then the right answer
    const r = await p.evaluate(async () => { const said = [], keep = speak, S3 = id => S3MAP.get(id), out = {};
      speak = (t, lang) => { if(lang === 'en') said.push(t); return Promise.resolve(); };
      const $$ = s => [...document.querySelectorAll('#stage ' + s)], txt = s => { const e = document.querySelector('#stage ' + s); return e ? e.textContent.trim() : null; };
      const pickC = (o, right) => { const b = $$('.choice').find(x => right ? x._o === o : x._o !== o); b.click(); return b; };
      const parts = () => $$('.choice .spc').map(x => x.dataset.art.split(' '));      // a composed picture in a lesson's scene: "🐱 on 📦", "⭐ x5" (robi/scenes.js scenePic)
      const tiles = () => { for(let k = 0; k < $$('.tile[data-k]').length; k++) document.querySelector(`#stage .tile[data-k="${k}"]`).click(); };
      const run = async (name, it, act, node) => { let ok = null, keys = null; said.length = 0;
        runLesson(Object.assign({ id:'t3-' + name, kind:'test' }, node || {}), [it], { finish: L => { keys = Object.keys(L.res); }, back: () => {}, after: (x, k) => { ok = k; } });
        await wait(800); const o = { start: said.slice(), readme: txt('.readme'), bubble: txt('.prompt .bubble'), he: txt('.tilehe'), pic: (document.querySelector('#stage .gpic, #stage .tfpic') || {}).innerHTML || '',
          opts: $$('.choice').map(b => b.textContent.trim()), n: $$('.choice').length, tiles: $$('.tile').map(b => b.textContent), reply: txt('.reply'), ans: it.ans, isYes: it.isYes };
        said.length = 0; const x = await act(o, it); await wait(1700); Object.assign(o, { ok, said: said.slice(), keys }, x || {}); out[name] = o; return o; };
      const cat = S3('where-0'), dog = S3('where-3'), bird = S3('where-4'), stars = S3('thereis-5'), home = S3('wh-6'), name = S3('wh-0'), happy = S3('iam-0'), beach = S3('past-1');
      // a scene heard, its three pictures (the same two things in three places), a miss
      await run('listen', { t:'listen', w:cat, opts:picOpts(cat), key:'s.where-0' }, o => { o.scn = parts().length; o.rels = parts().map(x => x[1]).sort().join(); pickC(cat, true); });
      await run('listenMiss', { t:'listen', w:cat, opts:picOpts(cat), key:'s.where-0' }, async () => { pickC(cat, false); await wait(500); pickC(cat, true); });
      await run('count', { t:'listen', w:stars, opts:picOpts(stars), key:'s.thereis-5' }, o => { o.counts = parts().map(x => +x[1].slice(1)); pickC(stars, true); });
      // a sentence read (nothing said first), its picture; the bird is never drawn on the tree as a wrong picture
      await run('read', { t:'read', w:bird, opts:picOpts(bird), key:'s.where-4' }, o => { o.rels = parts().map(x => x[1]).sort().join(); pickC(bird, true); });
      await run('readMiss', { t:'read', w:bird, opts:picOpts(bird), key:'s.where-4' }, async () => { pickC(bird, false); await wait(500); pickC(bird, true); });
      // the gap: a blank in the sentence, three words, the whole sentence said and the blank filled; a question's answer under it
      await run('gap', { t:'gap', w:dog, key:'s.where-3' }, async (o, it) => { o.blank = $$('.gapline .blank').length; o.empty = txt('.gapline .blank'); pickC(it.ans, true); await wait(150); return { filled: txt('.gapline .blank') }; });
      await run('gapMiss', { t:'gap', w:dog, key:'s.where-3' }, async (o, it) => { pickC(it.ans, false); await wait(500); pickC(it.ans, true); });
      await run('gapWh', { t:'gap', w:home, key:'s.wh-6' }, (o, it) => { pickC(it.ans, true); });
      // chat: Robi asks (said), three written answers; a story's question with its own two wrong answers
      await run('chat', { t:'chat', w:name, key:'s.wh-0' }, (o, it) => { pickC(it.ans, true); });
      await run('chatMiss', { t:'chat', w:name, key:'s.wh-0' }, async (o, it) => { pickC(it.ans, false); await wait(500); pickC(it.ans, true); });
      // true or false under a picture: its own (yes) or a scene elsewhere (no); then a story's
      await run('tfYes', { t:'yesno', tf:1, w:happy, yes:true, key:'s.iam-0' }, () => { document.querySelector('#stage .yn .yes').click(); });
      await run('tfNo', { t:'yesno', tf:1, w:cat, yes:false, key:'s.where-0' }, async () => { document.querySelector('#stage .yn .yes').click(); await wait(500); document.querySelector('#stage .yn .no').click(); });
      // a sentence built from its words: the first tile gives nothing away (no capital), the slots show it as written, its Hebrew under it
      await run('order', { t:'order', w:beach, key:'s.past-1' }, () => { tiles(); return { built: $$('.tslot.on').map(x => x.textContent).join(' ') }; });
      // the sentence intro cards: their own bubbles and font
      await run('intro', { t:'intro', words:[cat, dog], noStar:true }, async o => { o.sent = $$('.card .word.en.sent').length; o.he1 = txt('.card .he'); document.querySelector('#stage .btn-go').click(); await wait(100);
        o.b2 = txt('.prompt .bubble'); document.querySelector('#stage .btn-go').click(); });
      // a story heard first: its title and picture, no line of it on the screen; the speaker tells all of it, then the question (a tap on it says it); three pictures, all in view (on a phone two and one, so each is big)
      const H0 = buildStory(PATH3.find(n => n.kind === 'story' && n.group === 0))[0], H3s = buildStory(PATH3.find(n => n.kind === 'story' && n.group === 3))[0];
      await run('hear', H0, async (o, it) => { const T = STORIES[0], all = document.getElementById('stage').textContent; o.title = txt('.stitle'); o.text = T.lines.filter(l => all.includes(l[0]) || all.includes(l[1])).length; o.want = T.lines.map(l => l[0]).join(' ') + ' Where is Pepper?'; o.ctx = !!document.querySelector('#stage .ctxbtn, #stage .slhe, #stage .he');
        const tops = $$('.choice').map(b => Math.round(b.getBoundingClientRect().top)); o.row = new Set(tops).size; o.fit = Math.max(...$$('.choice').map(b => b.getBoundingClientRect().bottom)) <= innerHeight;
        said.length = 0; document.querySelector('#stage .saybig').click(); await wait(50); o.again = said.slice(); said.length = 0; document.querySelector('#stage .readme').click(); await wait(50); o.ask = said.slice(); said.length = 0; pickC(it.ans, true); });
      await run('hearMiss', H3s, async (o, it) => { pickC(it.ans, false); await wait(700); pickC(it.ans, true); });
      // the story to read: English only. Each line said when tapped; its Hebrew opens from the line's own small button (and closes the others), all of it from one
      // button; the speaker reads it all; "קראתי!" goes on. With the Hebrew off in the parents' settings there are no such buttons
      const heb = () => $$('.story .he').map(x => x.offsetHeight > 0 ? 1 : 0).join('');
      await run('story', { t:'story', story:0, noStar:true }, async o => { const T = STORIES[0], A = $$('.slhe'), all = document.querySelector('#stage .sheall'); o.lines = $$('.story .sl').length; o.title = txt('.story .stitle'); o.big = A.every(b => { const r = b.getBoundingClientRect(); return r.width >= 44 && r.height >= 44; });
        o.he = [heb()]; const tap = b => { b.click(); o.he.push(heb()); }; said.length = 0; tap(A[1]); o.exp = A[1].getAttribute('aria-expanded'); o.line1 = $$('.story .he')[1].textContent === T.lines[1][1]; tap(A[4]); tap(A[4]); tap(all); o.all4 = all.textContent; tap(A[0]); tap(all); tap(all); o.hsaid = said.length;
        said.length = 0; $$('.story .sl')[1].click(); await wait(50); o.tap = said.slice(); o.on = $$('.story .sl.on').length;
        said.length = 0; document.querySelector('#stage .story .saybig').click(); await wait(50); o.all = said.slice(); o.want = T.lines.map(l => l[0]).join(' ');
        said.length = 0; document.querySelector('#stage .btn-go').click(); });
      S.settings.he = false; await run('storyOff', { t:'story', story:0, noStar:true }, async o => { o.bare = !document.querySelector('#stage .slhe, #stage .he, #stage .sheall') && $$('.story .sl').length === 6; document.querySelector('#stage .btn-go').click(); }); S.settings.he = true;
      // a story's questions: the 📜 button opens the story again, and goes back to the question
      const qs = buildStory(PATH3.find(n => n.kind === 'story' && n.group === 3)), ch = qs.find(it => it.t === 'chat'), tf = qs.find(it => it.t === 'yesno');
      await run('stChat', ch, async (o, it) => { o.foils = it.foils; o.ctx = !!document.querySelector('#stage .ctxbtn'); document.querySelector('#stage .ctxbtn').click(); await wait(50);
        const ov = document.querySelector('.storyov'); o.ov = !!ov.querySelector('.story'); o.ovLines = ov.querySelectorAll('.sl').length; o.ovHe = !!ov.querySelector('.he, .slhe, .sheall') || /[א-ת]/.test(ov.querySelector('.story').textContent);
        [...document.querySelectorAll('.storyov .btn')].pop().click(); await wait(50); o.ovGone = !document.querySelector('.storyov'); said.length = 0; pickC(it.ans, true); });
      await run('stTf', tf, async (o, it) => { o.yes = it.isYes; document.querySelector('#stage .yn ' + (it.isYes ? '.no' : '.yes')).click(); await wait(500); document.querySelector('#stage .yn ' + (it.isYes ? '.yes' : '.no')).click(); });
      // one try (the tower's seam): the pick is final and silent
      for(const [nm, it] of [['gapOnce', { t:'gap', w:dog, key:'s.where-3', pl:1 }], ['chatOnce', { t:'chat', w:name, key:'s.wh-0', pl:1 }]])
        await run(nm, it, async (o, it2) => { const b = pickC(it2.ans, false); const picked = b.classList.contains('picked'), shown = !!document.querySelector('#stage .choice.wrong, #stage .choice.right'); await wait(100); return { picked, shown }; }, { place:true, total:1 });
      // a lesson of level-3 items, finished: S.words gets only the word spelt, never a sentence's or a story's key
      const keep2 = JSON.stringify(S.words); let fin = null; said.length = 0;
      runLesson(PATH3[0], [{ t:'gap', w:happy, key:'s.iam-0' }, Object.assign({}, ch), { t:'spell', w:WORDMAP.get('happy') }], { finish: L => { fin = Object.keys(L.res); englishFinish(L); }, back: () => {} });
      for(let k = 0; k < 3; k++){ await wait(800); const it = L.items[L.i]; if(it.t === 'spell') tiles(); else pickC(it.ans, true); await wait(1700); }
      out.fin = { res: fin, words: Object.keys(S.words), sent: Object.keys(S.sent || {}), was: keep2 }; document.querySelectorAll('.overlay').forEach(o => o.remove()); L = null;
      speak = keep; return out; });
    const want = (name, cond, what) => { if(!cond) fail(`H3: ${name}: ${what}: ` + JSON.stringify(r[name])); };
    const has = (name, line) => r[name].said.includes(line);
    want('listen', r.listen.ok === true && r.listen.start.join() === 'The cat is on the box.' && r.listen.n === 3 && r.listen.scn === 3 && r.listen.rels.split(',').length === 3 && new Set(r.listen.rels.split(',')).size === 3 && r.listen.rels.includes('on'), 'a scene heard');
    want('listenMiss', r.listenMiss.ok === false && has('listenMiss', 'Try again! The cat is on the box.'), 'a miss');
    want('count', r.count.ok === true && r.count.counts.length === 3 && r.count.counts.includes(5) && new Set(r.count.counts).size === 3, 'a count heard');
    want('read', r.read.ok === true && !r.read.start.length && r.read.readme === 'The bird is in the tree.' && has('read', 'The bird is in the tree.') && r.read.rels.split(',').length === 3 && !r.read.rels.split(',').includes('on'), 'a sentence read');
    want('readMiss', r.readMiss.ok === false && has('readMiss', 'Try again!'), 'a miss');
    want('gap', r.gap.ok === true && !r.gap.start.length && r.gap.blank === 1 && r.gap.empty === '' && r.gap.filled === 'next to' && r.gap.n === 3 && r.gap.opts.slice().sort().join() === 'in,next to,under' && has('gap', 'The dog is next to the door.') && r.gap.keys.join() === 's.where-3', 'the gap');
    want('gapMiss', r.gapMiss.ok === false && has('gapMiss', 'Try again!'), 'a miss');
    want('gapWh', r.gapWh.ok === true && r.gapWh.reply === '— I live in a small town.' && r.gapWh.opts.slice().sort().join() === 'What,Where,Who', 'a question with its answer');
    want('chat', r.chat.ok === true && r.chat.start.join() === 'What is your name?' && r.chat.n === 3 && r.chat.opts.includes('My name is Robi.') && has('chat', 'My name is Robi.') && r.chat.readme === 'What is your name?'
      && r.chat.bubble === 'שואלים את רובי באנגלית. מה הוא עונה?', 'Robi is asked, and answers');
    want('chatMiss', r.chatMiss.ok === false && has('chatMiss', 'Try again! What is your name?'), 'a miss');
    want('tfYes', r.tfYes.ok === true && r.tfYes.isYes === true && has('tfYes', 'Yes! I am happy.') && r.tfYes.readme === 'I am happy.' && /😀|data-art="iam-0"/.test(r.tfYes.pic) && r.tfYes.bubble.includes('קראי את המשפט'), 'true');
    want('tfNo', r.tfNo.ok === false && r.tfNo.isYes === false && /data-art="\S+ (in|under|next) \S+"/.test(r.tfNo.pic) && has('tfNo', 'Try again!') && has('tfNo', 'No!'), 'false, a scene elsewhere');
    want('order', r.order.ok === true && r.order.built === 'Yesterday I went to the beach.' && r.order.tiles.includes('yesterday') && !r.order.tiles.some(t => /[.?!]$/.test(t)) && r.order.he === 'אתמול הלכתי לחוף הים.' && has('order', 'Yesterday I went to the beach.'), 'a sentence built');
    want('intro', r.intro.ok === true && r.intro.sent === 1 && r.intro.he1 === 'החתול על הקופסה.' && /^משפטים חדשים!/.test(r.intro.bubble) && /^עוד משפט!/.test(r.intro.b2) && r.intro.start.join() === 'The cat is on the box.', 'the sentence cards');
    want('story', r.story.ok === true && r.story.start.join() === "Maya's Cat" && r.story.lines === 6 && r.story.tap.join() === 'She is ten.' && r.story.on === 1 && r.story.all.join() === r.story.want && r.story.title === "Maya's Cat", 'the story');
    want('story', r.story.he.join() === '000000,010000,000010,000000,111111,011111,111111,000000' && r.story.line1 && r.story.exp === 'true' && !r.story.hsaid && r.story.all4 === 'להסתיר את העברית' && r.story.big, "the lines' Hebrew opens only from its own button, and all of it from one");
    want('storyOff', r.storyOff.bare, 'the Hebrew off in the settings');
    want('hear', r.hear.ok === true && r.hear.start.join() === r.hear.want && r.hear.again.join() === r.hear.want && r.hear.title === "Maya's Cat" && r.hear.text === 0 && !r.hear.ctx && r.hear.readme === 'Where is Pepper?' && r.hear.ask.join() === 'Where is Pepper?' && r.hear.n === 3 && r.hear.row <= 2 && r.hear.fit
      && r.hear.bubble === 'הקשיבי 👂 ובחרי את התמונה הנכונה' && r.hear.keys.join() === 'st.0.2', 'a story heard before it is read');
    want('hearMiss', r.hearMiss.ok === false && has('hearMiss', 'Try again!'), 'a miss');
    want('stChat', r.stChat.ctx && r.stChat.ov && r.stChat.ovLines === 6 && !r.stChat.ovHe && r.stChat.ovGone, "a story's question and the 📜 button: the story in English only");
    want('stChat', r.stChat.ok === true && r.stChat.opts.slice().sort().join() === ['He is riding his bike.', 'He is sleeping.', 'He is eating.'].sort().join() && has('stChat', 'He is riding his bike.')
      && r.stChat.bubble === 'רובי שואל באנגלית. מה התשובה הנכונה?', "a story's question");
    want('stTf', r.stTf.ok === false && r.stTf.bubble === 'לפי הסיפור: זה נכון?' && has('stTf', 'Try again!'), "a story's true or false");
    ['gapOnce', 'chatOnce'].forEach(n => want(n, r[n].ok === false && r[n].picked && !r[n].shown && !r[n].said.some(t => /Try again|Great|\./i.test(t)), 'one try'));
    const odd = r.fin.words.filter(k => /^(s|st)\./.test(k));
    if(!r.fin.res || r.fin.res.sort().join() !== 'happy,s.iam-0,st.3.1' || odd.length || r.fin.words.join() !== 'happy' || r.fin.sent.join() !== 'iam-0') fail('H3: a finished level-3 lesson stored ' + JSON.stringify(r.fin));
  });

  /* every level-2 stage played to its end through runEnglish, with a fake clock (a child of grade 4, Hebrew instructions on, a Hebrew voice
     so every Hebrew line is said, the first-time lines of the new kinds still due). The first time each kind comes up it is answered
     wrong first. Every line said must be one the voice collectors list, so the recordings can cover it */
  await check('H. the level-2 road played', async () => {
    const c2 = await browser.newContext({ viewport:{ width:360, height:740 }, reducedMotion:'reduce' });
    await c2.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => [{ name:'FakeHebrew', lang:'he-IL' }, { name:'Samantha', lang:'en-US' }]; ss.speak = u => setTimeout(() => u.onend && u.onend(), 10); ss.cancel = () => {}; } });
    const q = await c2.newPage();
    q.on('pageerror', e => fail('H road: pageerror: ' + e.message));
    q.on('console', m => { if(m.type()==='error' && !/Fetch API cannot load file:.*\/voice\//.test(m.text()) && !/\/voice\/he\.js$/.test(m.location().url)) fail('H road: console: ' + m.text()); });
    await q.clock.install();
    await q.goto(GAME); await q.evaluate(() => { localStorage.clear(); STORE = { profiles:[], cur:null }; save(); }); await q.reload(); await q.clock.runFor(500);
    await q.evaluate(() => {
      const tips = Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()); ['read', 'sound', 'spell', 'order'].forEach(k => delete tips['c.' + k]);
      const k = newProfile({ name:'דן', gender:'m', grade:4, fav:'ball', tips, settings:Object.assign(newProfile().settings, { heAudio:true }) });
      k.eng = { lv:2, sk:0, pl:1, by:'test' }; STORE.profiles.push(k); save(); enterProfile(k);
      window.__said = []; speak = (t, lang) => { __said.push([lang, t]); return Promise.resolve(lang === 'he' ? true : undefined); };
      const wrongFirst = new Set();
      window.__auto = () => {
        if(document.querySelector('.celebrate')) return 'end';
        const it = L && L.items[L.i]; if(!it) return 'wait';
        const t = it.t, st = document.getElementById('stage'), one = s => st.querySelector(s), all = s => [...st.querySelectorAll(s)], target = it.ans || it.w;
        const miss = ['listen', 'listen4', 'read', 'sound', 'picword', 'bubbles', 'yesno', 'spell', 'order'].includes(t) && !wrongFirst.has(t);
        if(t === 'intro' || t === 'robot'){ const b = one('.btn-go'); if(!b || b.disabled) return 'wait'; b.click(); return t; }
        if(t === 'memory'){ const left = all('.mcard:not(.matched)'); if(!left.length || all('.mcard.open:not(.matched)').length) return 'wait';
          left[0].click(); left.find(b => b !== left[0] && b.dataset.id === left[0].dataset.id).click(); return t; }
        if(t === 'kick'){ const b = all('.target').find(x => x._o === target); if(!b || b.disabled) return 'wait'; b.click(); return t; }
        if(t === 'bubbles'){ const bs = all('.bub'); if(!bs.length || bs.some(b => b.classList.contains('popped'))) return 'wait';
          if(miss){ wrongFirst.add(t); bs.find(b => b._o !== target).click(); } bs.find(b => b._o === target).click(); return t; }
        if(t === 'yesno'){ const y = one('.yn .yes'), n = one('.yn .no'); if(!y) return 'wait'; const yes = (one('.bigpic .pce') || one('.bigpic')).textContent === it.w.e;
          if(miss){ wrongFirst.add(t); (yes ? n : y).click(); } (yes ? y : n).click(); return t; }
        if(t === 'spell' || t === 'order'){ const ts = all('.tile'); if(!ts.length || ts.some(b => b.disabled)) return 'wait';
          if(miss){ wrongFirst.add(t); const k0 = ts.find(b => b.dataset.k === '0'), w = ts.find(b => b.dataset.k == null) || ts.find(b => b.dataset.k != null && b.textContent !== k0.textContent); w.click(); }
          for(let k = 0; k < ts.filter(b => b.dataset.k != null).length; k++) one(`.tile[data-k="${k}"]`).click(); return t; }
        const cs = all('.choice'); if(!cs.length || cs.some(b => b.disabled || b.classList.contains('right'))) return 'wait';
        const r = cs.find(b => b._o === target); if(!r) return 'stuck: ' + t;
        if(miss){ wrongFirst.add(t); cs.find(b => b._o !== target).click(); } r.click(); return t;
      };
    });
    const ids = await q.evaluate(() => PATH2.map(n => n.id)), stuck = [];
    for(let i = 0; i < ids.length; i++){
      await q.evaluate(i => { document.querySelectorAll('.overlay').forEach(o => o.remove()); runEnglish(PATH2[i]); }, i);
      let res = '';
      for(let k = 0; k < 300 && res !== 'end' && !res.startsWith('stuck'); k++){ await q.clock.runFor(1200); res = await q.evaluate(() => __auto()); }
      if(res !== 'end') stuck.push(`${ids[i]} (${res})`);
    }
    if(stuck.length) fail('H road: stages that did not end: ' + stuck.join(', '));
    const r = await q.evaluate(() => ({ notDone: PATH2.filter(n => !S.done[n.id]).map(n => n.id), l1: PATH.filter(n => S.done[n.id]).length,
      words: Object.keys(S.words), odd: Object.keys(S.words).filter(k => WORDMAP.get(k) === undefined), lv2: ALLWORDS.slice(104).filter(w => !S.words[w.en]).map(w => w.en),
      stickers: UNITS2.filter(u => !S.stickers[u.id]).map(u => u.id), eng: JSON.stringify(S.eng),
      coach: ['read', 'sound', 'spell', 'order'].filter(k => { const C = coachLines(), l = typeof C[k] === 'string' ? { t:C[k] } : C[k], line = l && cleanHe(l.sp || l.t);
        return !__said.some(([g, t]) => g === 'he' && t === line); }),
      heParts: __said.filter(x => x[0] === 'he').map(x => heParts(x[1])), enSplit: __said.filter(x => x[0] === 'en').map(x => voiceParts(x[1]).map(v => v.k)),
      unrec: { en: [...new Set(__said.filter(x => x[0] === 'en').flatMap(x => voiceParts(x[1]).map(v => v.k)).filter(k => !hasKey(VOICE_INDEX.lines, k)))],
        he: [...new Set(__said.filter(x => x[0] === 'he' && !heParts(heWords(x[1])).every(k => hasKey(VOICE_HE.lines, k))).map(x => cleanHe(heWords(x[1]))))] } }));      // (heRec: false here once a file failed to load, file://)
    said2 = r.unrec;      // for L: level 2's lines are all recorded
    if(r.notDone.length) fail('H road: stages not done: ' + r.notDone.join(', '));
    if(r.l1) fail('H road: level-1 stages were marked done');
    if(r.odd.length) fail('H road: results stored for keys that are not words: ' + r.odd.join(', '));
    if(r.lv2.length) fail('H road: level-2 words never learnt: ' + r.lv2.join(', '));
    if(r.stickers.length) fail('H road: worlds with no sticker after their challenge: ' + r.stickers.join(', '));
    if(r.eng !== '{"lv":3,"sk":0,"pl":1,"by":"up"}') fail('H road: the English level did not go up to level 3 when level 2 was done: ' + r.eng);
    // the lines said: every English sentence is one tools/voice/phrases.js lists (the recordings' list), every Hebrew sentence one collect-he.js lists
    const enList = tool('tools/voice/phrases.js', '--list'), heList = heListAll();
    const enKeys = new Set(await q.evaluate(list => list.flatMap(t => voiceParts(t).map(v => v.k)), enList));
    const missEn = [...new Set(r.enSplit.flat().filter(k => !enKeys.has(k)))], missHe = [...new Set(r.heParts.flat().filter(k => !heList.has(k)))];
    if(missEn.length) fail('H road: English said that the voice list does not have: ' + missEn.join(' | '));
    if(missHe.length) fail('H road: Hebrew said that the Hebrew collector does not have: ' + missHe.join(' | '));
    if(r.coach.length) fail('H road: first-time lines not said: ' + r.coach.join(', '));
    if(r.enSplit.length < 500 || r.heParts.length < 50) fail(`H road: only ${r.enSplit.length} English and ${r.heParts.length} Hebrew lines said`);
    await c2.close();
  });

  /* ---------- L. the spoken lines of levels 2 and 3 ----------
     every level-3 stage played to its end through runEnglish (a girl of grade 5, the Hebrew under the English, Hebrew instructions on, a
     Hebrew voice, level 3's first-time lines still due), each kind answered wrong first the first time (a story's questions apart). Every line
     said is one the voice collectors list; level 2's lines (the H road) are all recorded; level 3's that are not recorded yet are counted,
     and one of them goes to the device's voice, whole */
  await check('L. the level-3 road played, the lines said', async () => {
    const c3 = await browser.newContext({ viewport:{ width:360, height:740 }, reducedMotion:'reduce' });
    await c3.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => [{ name:'FakeHebrew', lang:'he-IL' }, { name:'Samantha', lang:'en-US' }]; ss.speak = u => setTimeout(() => u.onend && u.onend(), 10); ss.cancel = () => {}; } });
    const q = await c3.newPage();
    q.on('pageerror', e => fail('L: pageerror: ' + e.message));
    q.on('console', m => { if(m.type()==='error' && !/Fetch API cannot load file:.*\/voice\//.test(m.text()) && !/\/voice\/he\.js$/.test(m.location().url)) fail('L: console: ' + m.text()); });
    await q.clock.install();
    await q.goto(GAME); await q.evaluate(() => { localStorage.clear(); STORE = { profiles:[], cur:null }; save(); }); await q.reload(); await q.clock.runFor(500);
    await q.evaluate(() => {
      const tips = Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()); ['gap', 'chat', 'story', 'intro', 'listen', 'read', 'yesno'].forEach(k => delete tips['c.' + k]);
      const k = newProfile({ name:'נועה', gender:'f', grade:5, fav:'ball', tips, settings:Object.assign(newProfile().settings, { heAudio:true, he:true }) });
      k.eng = { lv:3, sk:0, pl:1, by:'test' }; STORE.profiles.push(k); save(); enterProfile(k);
      window.__said = []; speak = (t, lang) => { __said.push([lang, t]); return Promise.resolve(lang === 'he' ? true : undefined); };
      const wrongFirst = new Set(); window.__kinds = {}; window.__lvup = [];
      window.__auto = () => {
        if(document.querySelector('.celebrate')){ if(document.querySelector('.celebrate .lvup')) __lvup.push(L && L.node.id); return 'end'; }
        const it = L && L.items[L.i]; if(!it) return 'wait';
        const t = it.t, st = document.getElementById('stage'), one = s => st.querySelector(s), all = s => [...st.querySelectorAll(s)], target = it.ans || it.w;
        const kind = t + (it.tf ? '.tf' : '') + (it.ctx != null ? '.story' : ''); __kinds[kind] = (__kinds[kind] || 0) + 1;
        const miss = !wrongFirst.has(kind) && !['intro', 'story', 'memory', 'robot'].includes(t) && !it.pl;      // (Robi's tower: one try, each right)
        if(t === 'intro' || t === 'robot' || t === 'story' || t === 'placeintro' || t === 'floor'){ const b = one('.btn-go'); if(!b || b.disabled) return 'wait'; b.click(); return t; }
        if(t === 'memory'){ const left = all('.mcard:not(.matched)'); if(!left.length || all('.mcard.open:not(.matched)').length) return 'wait';
          left[0].click(); left.find(b => b !== left[0] && b.dataset.id === left[0].dataset.id).click(); return t; }
        if(t === 'yesno'){ const y = one('.yn .yes'), n = one('.yn .no'); if(!y) return 'wait'; const yes = it.tf ? it.isYes : (one('.bigpic .pce') || one('.bigpic')).textContent === it.w.e;
          if(miss){ wrongFirst.add(kind); (yes ? n : y).click(); } (yes ? y : n).click(); return t; }
        if(t === 'spell' || t === 'order'){ const ts = all('.tile'); if(!ts.length || ts.some(b => b.disabled)) return 'wait';
          if(miss){ wrongFirst.add(kind); const k0 = ts.find(b => b.dataset.k === '0'), w = ts.find(b => b.dataset.k == null) || ts.find(b => b.dataset.k != null && b.textContent !== k0.textContent); if(w) w.click(); }
          for(let k = 0; k < ts.filter(b => b.dataset.k != null).length; k++) one(`.tile[data-k="${k}"]`).click(); return t; }
        const cs = all('.choice'); if(!cs.length || cs.some(b => b.disabled || b.classList.contains('right'))) return 'wait';
        const r = cs.find(b => b._o === target); if(!r) return 'stuck: ' + t;
        if(miss){ wrongFirst.add(kind); cs.find(b => b._o !== target).click(); } r.click(); return t;
      };
    });
    const ids = await q.evaluate(() => PATH3.map(n => n.id)), stuck = [];
    for(let i = 0; i < ids.length; i++){
      await q.evaluate(i => { document.querySelectorAll('.overlay').forEach(o => o.remove()); runEnglish(PATH3[i]); }, i);
      let res = '';
      for(let k = 0; k < 400 && res !== 'end' && !res.startsWith('stuck'); k++){ await q.clock.runFor(1200); res = await q.evaluate(() => __auto()); }
      if(res !== 'end') stuck.push(`${ids[i]} (${res})`);
    }
    if(stuck.length) fail('L: stages that did not end: ' + stuck.join(', '));
    const r = await q.evaluate(() => ({ notDone: PATH3.filter(n => !S.done[n.id]).map(n => n.id), other: PATH.concat(PATH2).filter(n => S.done[n.id]).length,
      odd: Object.keys(S.words).filter(k => WORDMAP.get(k) === undefined),
      stickers: UNITS3.map(u => u.id).concat(STORIES.map((_, g) => 'story-' + g)).filter(k => !S.stickers[k]), eng: JSON.stringify(S.eng), kinds: __kinds, lvup: __lvup,
      coach: ['gap', 'chat', 'story', 'intro.s', 'listen.s', 'read.s', 'yesno.tf'].filter(k => { const C = coachLines(), l = typeof C[k] === 'string' ? { t:C[k] } : C[k], line = l && cleanHe(l.sp || l.t);
        return !__said.some(([g, t]) => g === 'he' && t === line); }),
      boyish: [...new Set(__said.filter(x => x[0] === 'he' && /(^|\s)ו?(קרא|בחר|הקשב|לחץ|אמור|חזור)(\s|[.,!?:]|$)/.test(cleanHe(x[1]))).map(x => cleanHe(x[1])))],
      heParts: __said.filter(x => x[0] === 'he').map(x => heParts(x[1])), enSplit: __said.filter(x => x[0] === 'en').map(x => voiceParts(x[1]).map(v => v.k)),
      unrec: { en: [...new Set(__said.filter(x => x[0] === 'en').flatMap(x => voiceParts(x[1]).map(v => v.k)).filter(k => !hasKey(VOICE_INDEX.lines, k)))],
        he: [...new Set(__said.filter(x => x[0] === 'he' && !heParts(heWords(x[1])).every(k => hasKey(VOICE_HE.lines, k))).map(x => cleanHe(heWords(x[1]))))] } }));      // (heRec: false here once a file failed to load, file://)
    if(r.notDone.length) fail('L: level-3 stages not done: ' + r.notDone.join(', '));
    if(r.other) fail('L: stages of levels 1 and 2 were marked done');
    if(r.odd.length) fail('L: results stored for keys that are not words: ' + r.odd.join(', '));
    if(r.stickers.length) fail('L: stickers not given (a world\'s challenge, a story): ' + r.stickers.join(', '));
    if(r.eng !== '{"lv":3,"sk":0,"pl":1,"by":"test"}' || r.lvup.length) fail('L: level 3 done changed the level, or said new worlds opened: ' + r.eng + ' ' + r.lvup);
    const kinds = ['intro', 'listen', 'read', 'gap', 'yesno.tf', 'order', 'spell', 'chat', 'story', 'yesno.tf.story', 'chat.story', 'hear'].filter(k => !r.kinds[k]);
    if(kinds.length) fail('L: kinds of exercise the road never gave: ' + kinds.join(', ') + ' ' + JSON.stringify(r.kinds));
    if(r.coach.length) fail('L: first-time lines not said: ' + r.coach.join(', '));
    if(r.boyish.length) fail('L: a girl heard a boy\'s instruction: ' + r.boyish.join(' | '));
    const enList = tool('tools/voice/phrases.js', '--list'), heList = heListAll();
    const enKeys = new Set(await q.evaluate(list => list.flatMap(t => voiceParts(t).map(v => v.k)), enList));
    const missEn = [...new Set(r.enSplit.flat().filter(k => !enKeys.has(k)))], missHe = [...new Set(r.heParts.flat().filter(k => !heList.has(k)))];
    if(missEn.length) fail('L: English said that the voice list does not have: ' + missEn.join(' | '));
    if(missHe.length) fail('L: Hebrew said that the Hebrew collector does not have: ' + missHe.join(' | '));
    if(r.enSplit.length < 400 || r.heParts.length < 40) fail(`L: only ${r.enSplit.length} English and ${r.heParts.length} Hebrew lines said`);
    // Robi's tower, played by the same girl as a child of grade 3 (so every floor is climbed: each question right, the warm-up as the road's
    // yes/no): every line it says is one the voice collectors list too; its lines that are not recorded yet are counted
    await q.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.remove()); window.__t0 = __said.length; window.__g = S.grade; S.grade = 3; runPlace(); });
    let tres = ''; for(let k = 0; k < 200 && tres !== 'end' && !tres.startsWith('stuck'); k++){ await q.clock.runFor(1200); tres = await q.evaluate(() => __auto()); }
    const tw = await q.evaluate(() => { S.grade = __g; const s = __said.slice(__t0);
      return { floors: L && L.node.place && L.pf ? Object.keys(L.pf).join() : '', he: s.filter(x => x[0] === 'he').map(x => cleanHe(x[1])), en: s.filter(x => x[0] === 'en').map(x => x[1]),
        heParts: s.filter(x => x[0] === 'he').map(x => heParts(x[1])), enSplit: s.filter(x => x[0] === 'en').map(x => voiceParts(x[1]).map(v => v.k)),
        boyish: [...new Set(s.filter(x => x[0] === 'he' && /(^|\s)ו?(קרא|בחר|הקשב|לחץ|אמור|חזור|מוכן|יודע)(\s|[.,!?:]|$)/.test(cleanHe(x[1]))).map(x => cleanHe(x[1])))],
        unrec: { en: [...new Set(s.filter(x => x[0] === 'en').flatMap(x => voiceParts(x[1]).map(v => v.k)).filter(k => !hasKey(VOICE_INDEX.lines, k)))],
          he: [...new Set(s.filter(x => x[0] === 'he' && !heParts(heWords(x[1])).every(k => hasKey(VOICE_HE.lines, k))).map(x => cleanHe(heWords(x[1]))))] } }; });
    if(tres !== 'end') fail('L: Robi\'s tower did not end: ' + tres);
    if(tw.floors !== '1,2,3') fail('L: the tower\'s floors climbed: ' + tw.floors);
    if(!tw.en.includes('You did it!') || !tw.he.some(t => /^המגדל של רובי! עונים ומטפסים למעלה\./.test(t)) || !tw.he.some(t => /^יופי! רובי עלה עוד קומה\./.test(t))) fail('L: the tower\'s lines said: ' + JSON.stringify([tw.en.slice(-3), tw.he]));
    if(tw.he.some(t => /מבחן|נבדוק|בודק/.test(t))) fail('L: the tower says it is a test: ' + tw.he.join(' | '));
    if(tw.boyish.length) fail('L: a girl heard a boy\'s line in the tower: ' + tw.boyish.join(' | '));
    const twEn = [...new Set(tw.enSplit.flat().filter(k => !enKeys.has(k)))], twHe = [...new Set(tw.heParts.flat().filter(k => !heList.has(k)))];
    if(twEn.length) fail('L: English the tower said that the voice list does not have: ' + twEn.join(' | '));
    if(twHe.length) fail('L: Hebrew the tower said that the Hebrew collector does not have: ' + twHe.join(' | '));
    if(tw.unrec.en.length || tw.unrec.he.length) console.log(`note: Robi's tower said ${tw.unrec.en.length} English sentences and ${tw.unrec.he.length} Hebrew lines that are not recorded yet: ` + tw.unrec.en.concat(tw.unrec.he).join(' | '));
    // recorded: level 2's lines all; level 3's not yet (they play in the device's voice until they are)
    if(said2 && (said2.en.length || said2.he.length)) fail('L: level-2 lines that are not recorded: ' + said2.en.concat(said2.he).slice(0, 8).join(' | '));
    if(r.unrec.en.length || r.unrec.he.length) console.log(`note: level 3 said ${r.unrec.en.length} English sentences and ${r.unrec.he.length} Hebrew lines that are not recorded yet (the device's voice says them)`);
    await c3.close();
    // an unrecorded line goes to the device's voice, whole and once (the real speak, not the tests' stand-in)
    const enPick = r.unrec.en.find(k => /^[A-Z]/.test(k)) || null, hePick = r.unrec.he[0] || null;
    const dv = await p.evaluate(async ({ en, he }) => { const got = [], ss = speechSynthesis, keep = ss.speak; ss.speak = u => { got.push([u.lang, u.text]); keep(u); };
      const out = {};
      try{ if(en){ out.enPlayed = await playVoice(en, 0.8); got.length = 0; await speak(en, 'en'); out.en = got.slice(); }
        if(he){ got.length = 0; out.heRet = await speak(he, 'he'); out.he = got.slice(); } }
      finally{ ss.speak = keep; }
      return out; }, { en: enPick, he: hePick });
    if(enPick && (dv.enPlayed !== false || JSON.stringify(dv.en) !== JSON.stringify([['en-US', enPick]]))) fail('L: an unrecorded English line in the device voice: ' + JSON.stringify(dv));
    if(hePick && (dv.heRet !== true || dv.he.length !== 1 || dv.he[0][0] !== 'he-IL')) fail('L: an unrecorded Hebrew line in the device voice: ' + JSON.stringify(dv));
  });

  /* ---------- M. the map with a start point ---------- */
  await check('M. start-aware map', async () => {
    await fresh();
    const r = await p.evaluate(() => { const q = newProfile({ name:'נועה', gender:'f', grade:3, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
      q.eng = { lv:1, sk:3, pl:1, by:'test' }; STORE.profiles.push(q); save(); enterProfile(q);
      const order = UNITS.flatMap((u, ui) => PATH.filter(n => n.unit === ui));      // the map's stages, in the order they are drawn
      const look = () => { englishMap(); const bs = [...document.querySelectorAll('#map .wnode')], o = {};
        bs.forEach((b, k) => { o[order[k].id] = { lock: b.classList.contains('lock'), cur: b.classList.contains('cur'), done: b.classList.contains('done') }; });
        return { n: bs.length, o, worlds: [...document.querySelectorAll('#map section.world')].map(w => w.classList.contains('locked')) }; };
      const s = startIdx(1), a = look();
      PATH.filter(n => n.unit === 3 && n.kind !== 'abc').forEach(n => S.done[n.id] = true);
      const ci = currentIndex(), b = look();
      return { s, start: PATH[s].id, pre: PATH.slice(0, s).map(n => n.id), a, b, ci, ciNode: PATH[ci] && PATH[ci].id, nx: nextStep().node.id, total: PATH.length }; });
    if(r.a.n !== r.total || r.b.n !== r.total) fail('M: the map drew ' + r.a.n + ' stages');
    if(r.start !== 'football-0') fail('M: the start stage is ' + r.start);
    if(!(r.ci < r.s) || !/^abc-/.test(r.ciNode) || r.nx !== r.ciNode) fail(`M: after the start world's challenge the next stage is ${r.ciNode} (next step ${r.nx}), not a letter stage before the start`);
    if(!r.b.o[r.ciNode].cur || r.b.o[r.ciNode].lock) fail('M: the letter stage that came back is not the current, open stage');
    const shut = Object.keys(r.a.o).filter(id => !r.a.o[id].lock && r.b.o[id].lock);
    if(shut.length) fail('M: stages that were open are locked after a letter stage came back: ' + shut.join(', '));
    const doneLocked = Object.keys(r.b.o).filter(id => r.b.o[id].done && r.b.o[id].lock);
    if(doneLocked.length) fail('M: done stages are locked: ' + doneLocked.join(', '));
    const before = r.pre.filter(id => r.a.o[id].lock);
    if(before.length) fail('M: stages before the start are locked: ' + before.join(', '));
    if(r.a.worlds.slice(0, 4).some(Boolean) || r.b.worlds.slice(0, 4).some(Boolean)) fail('M: a world up to the start world is shown locked');
    if(!r.a.o['football-0'].cur || r.a.o['football-1'].lock !== true) fail('M: on the first visit the start stage is not current, or the next one is not locked');
  });

  /* ---------- E. the tower's rule (plan section 8's table) ---------- */
  await check('E. the tower rule', async () => {
    await fresh();
    // the table, written out apart from the game's code: [grade, the floors climbed in order with their scores] -> [level, start world]
    const TABLE = [];
    for(const g of [3, 4]){
      for(const a of [0, 1]) TABLE.push([g, [[1, a]], [1, 0]]);
      for(const a of [2, 3]){
        if(g === 3 && a === 2){ TABLE.push([g, [[1, 2]], [1, 1]]); continue; }      // grade 3: floor 2 opens level 2, above the grade: 3 of 3 to pass
        for(const b of [0, 1, 2]) TABLE.push([g, [[1, a], [2, b]], g === 3 ? [1, 3] : [2, 0]]);
        for(const c of [0, 1, 2]) TABLE.push([g, [[1, a], [2, 3], [3, c]], [2, 3]]);
        TABLE.push([g, [[1, a], [2, 3], [3, 3]], [3, 1]]);
      }
    }
    for(const g of [5, 6]){
      for(const b of [0, 1]){ for(const a of [0, 1]) TABLE.push([g, [[2, b], [1, a]], [1, 0]]); for(const a of [2, 3]) TABLE.push([g, [[2, b], [1, a]], [2, 0]]); }
      for(const b of [2, 3]){ for(const c of [0, 1]) TABLE.push([g, [[2, b], [3, c]], [2, 3]]); TABLE.push([g, [[2, b], [3, 2]], [3, 0]]); TABLE.push([g, [[2, b], [3, 3]], [3, 1]]); }
    }
    // every climb the game can make: placeNext from nothing, each floor scored 0..3, until it says the climb is over
    const got = await p.evaluate(() => { const out = [];
      const walk = (g, f, seq) => { const nx = placeNext(f, g);
        if(nx === null){ const r = placeDecide(f, g); out.push([g, seq, [r.lv, r.sk], f.slice()]); return; }
        if(seq.some(([k]) => k === nx)) { out.push([g, seq.concat([[nx, 'again']]), null, f.slice()]); return; }
        for(let s = 0; s <= 3; s++){ const f2 = f.slice(); f2[nx - 1] = s; walk(g, f2, seq.concat([[nx, s]])); } };
      for(const g of [3, 4, 5, 6]) walk(g, [-1, -1, -1], []);
      // the floors' questions: the warm-up and three a floor, one right answer each
      const q = { warm: PLACE.warm(), n: [1, 2, 3].map(k => PLACE[k]().length), total: PLACE_NODE.total };
      return { out, tot: Object.fromEntries([3, 4, 5, 6].map(g => [g, placeTotal(g)])), q: { warmYes: q.warm.yes, warm: q.warm.w.en + '/' + q.warm.shown.en, n: q.n, total: q.total } }; });
    const key = (g, seq) => g + ':' + seq.map(([k, s]) => k + '=' + s).join(',');
    const want = new Map(TABLE.map(([g, seq, r]) => [key(g, seq), r]));
    const seen = new Set(), longest = {};
    for(const [g, seq, r] of got.out){
      const k = key(g, seq); seen.add(k);
      // the bar's length: the grade's longest climb (the first card, the warm-up, the floors of three and the cards between them)
      const len = 2 + 3 * seq.length + seq.length - 1; longest[g] = Math.max(longest[g] || 0, len);
      if(len > got.tot[g]) fail(`E: grade ${g}'s climb ${k} has ${len} screens, the bar only ${got.tot[g]}`);
      if(!r) { fail('E: a floor comes twice: ' + k); continue; }
      if(!want.has(k)) { fail('E: a climb the table does not have: ' + k + ' -> ' + r); continue; }
      if(want.get(k).join() !== r.join()) fail(`E: ${k} gives level ${r[0]} from world ${r[1]}, not ${want.get(k).join(' from ')}`);
      if(1 + 3 * seq.length > 10) fail('E: more than 10 questions: ' + k);
      const order = seq.map(([f]) => f).join('');
      if(g >= 5 ? !['2', '23', '21'].includes(order) : !['1', '12', '123'].includes(order)) fail(`E: grade ${g} climbs the floors in the order ${order}`);
    }
    TABLE.forEach(([g, seq]) => { if(!seen.has(key(g, seq))) fail('E: a row of the table that no climb reaches: ' + key(g, seq)); });
    [3, 4, 5, 6].forEach(g => { if(longest[g] !== got.tot[g]) fail(`E: grade ${g}'s bar is ${got.tot[g]} long, its longest climb ${longest[g]}`); });
    if(got.q.warm !== 'horse/cow' || got.q.warmYes !== false || got.q.n.join() !== '3,3,3' || got.q.total !== 13) fail('E: the questions: ' + JSON.stringify(got.q));
    // "it only ever opens more": a child who plays (a level not from the grade alone, or a stage done) never starts earlier than now
    const keep = await p.evaluate(() => { const mk = (eng, done) => { const q = newProfile({ name:'x', grade:4 }); if(eng) q.eng = eng; (done || []).forEach(id => q.done[id] = true); return q; };
      const K = (r, q) => JSON.stringify(placeKeep(r, q));
      return {
        newKid: K({ lv:1, sk:0 }, mk({ lv:2, sk:0, pl:0, by:'new' })),                                   // a new child: the tower's
        newUp: K({ lv:3, sk:1 }, mk({ lv:2, sk:0, pl:0, by:'new' })),
        lower: K({ lv:1, sk:0 }, mk({ lv:2, sk:3, pl:0, by:'test' })),                                   // a lower level: the level played now, its start
        same: K({ lv:2, sk:0 }, mk({ lv:2, sk:3, pl:0, by:'parent' })),                                  // the same level: the later start
        sameUp: K({ lv:2, sk:3 }, mk({ lv:2, sk:1, pl:0, by:'test' })),
        higher: K({ lv:3, sk:0 }, mk({ lv:2, sk:3, pl:0, by:'test' })),                                  // a higher level: the tower's
        noLevel: K({ lv:1, sk:1 }, mk(null, PATH.slice(0, 20).map(n => n.id))),                          // no level saved, level 1 played: level 1, the later start
        noLevelUp: K({ lv:2, sk:0 }, mk(null, PATH.slice(0, 20).map(n => n.id))),
        finished: K({ lv:1, sk:3 }, mk(null, PATH.map(n => n.id))) };                                    // level 1 finished before the levels: level 2 (the road's)
    });
    const KW = { newKid:{ lv:1, sk:0 }, newUp:{ lv:3, sk:1 }, lower:{ lv:2, sk:3 }, same:{ lv:2, sk:3 }, sameUp:{ lv:2, sk:3 }, higher:{ lv:3, sk:0 }, noLevel:{ lv:1, sk:1 }, noLevelUp:{ lv:2, sk:0 }, finished:{ lv:2, sk:0 } };
    for(const k in KW) if(keep[k] !== JSON.stringify(KW[k])) fail(`E: it only opens more (${k}): ${keep[k]}, not ${JSON.stringify(KW[k])}`);
  });

  /* ---------- T. Robi's tower played: when it runs, the climb, the silent end ---------- */
  await check('T. the tower', async () => {
    await fresh();
    // the page's helpers: one tower step answered right, wrong or "don't know"; the right and wrong marks on a floor's question, and what was said
    const helpers = () => p.evaluate(() => {
      window.__marks = []; window.__said = [];
      const keep = speak; speak = (t, lang) => { const it = L && L.items[L.i]; __said.push([lang, t, !!(it && it.fl)]); return keep(t, lang); };
      new MutationObserver(ms => { const it = L && L.items[L.i]; if(!it || !it.fl) return;
        ms.forEach(m => [m.target, ...m.addedNodes].forEach(t => { if(t.classList && (t.classList.contains('wrong') || t.classList.contains('right') || t.classList.contains('hint'))) __marks.push(it.t + ':' + t.className); })); })
        .observe(document.body, { subtree:true, childList:true, attributes:true, attributeFilter:['class'] });
      window.__tw = how => { const it = L && L.node.place && L.items[L.i], st = document.getElementById('stage'); if(!it || !st || it === window.__lastIt || tapTooSoon()) return 'wait';      // (a screen takes no tap in its first moments)
        const act = b => { window.__lastIt = it; b.click(); };
        if(it.t === 'placeintro' || it.t === 'floor'){ const b = st.querySelector('.towercard') && st.querySelector('.btn-go'); if(!b || b.disabled) return 'wait'; act(b); return it.t; }
        if(st.querySelector('.picked')) return 'wait';
        if(how === 'idk'){ const b = document.querySelector('#pwbar .idk'); if(!b) return 'wait'; act(b); return 'idk'; }
        if(it.t === 'yesno'){ const y = st.querySelector('.yn .yes'), n = st.querySelector('.yn .no'); if(!y) return 'wait'; act((how === 'right') === (it.yes === false) ? n : y); return 'yesno'; }
        const cs = [...st.querySelectorAll('.choice')], target = it.ans || it.w; if(!cs.length || cs.some(b => b.disabled)) return 'wait';
        const b = how === 'right' ? cs.find(x => x._o === target) : cs.find(x => x._o !== target); if(!b) return 'stuck ' + it.t; act(b); return it.t; }; });
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const step = async how => { for(let k = 0; k < 60; k++){ const r = await p.evaluate(h => window.__tw(h), how); if(r !== 'wait'){ await wait(300); return r; } await wait(100); } return 'stuck'; };
    // the item on the screen now, once the one just answered has gone
    const now = async () => { for(let k = 0; k < 50; k++){ const r = await p.evaluate(() => { const it = L && L.items[L.i]; if(it && it === window.__lastIt) return 'wait';
      return it ? { t:it.t, fl:it.fl || 0, i:L.i, n:L.items.length } : null; }); if(r !== 'wait') return r; await wait(100); } return null; };
    // what the tower must never touch: everything but the English level, the stars, the app minutes and the last subject
    const SNAP = () => { const days = Object.fromEntries(Object.entries(S.days).map(([k, d]) => [k, Object.fromEntries(Object.entries(d).filter(([x]) => x !== 'app'))])
        .filter(([, d]) => Object.keys(d).some(x => !(x === 'lessons' || x === 'ms') || d[x])));
      return JSON.stringify({ done:S.done, words:S.words, rate:S.rate || {}, gold:S.gold || null, settings:S.settings, days, math:S.math, stickers:S.stickers, power:S.power, cards:S.cards, gift:!!S.tips.gift }); };

    // 1. a new girl of grade 4 through the form: the level from the grade, the tower waiting, and on the home screen a climb (no level, no test)
    await p.click('.splash .btn'); await p.waitForSelector('#pf'); await p.fill('#pname', 'מיה'); await p.click('#pg [data-v="f"]'); await p.click('#pgr [data-v="4"]');
    await p.click('#pf button[type=submit]'); await p.waitForSelector('.hub');
    const h0 = await p.evaluate(() => { if(typeof tourClose === 'function') tourClose(); S.lastSubj = 'en'; hub('tour');
      const go = document.getElementById('h-go'), d = document.getElementById('go-en');
      return { eng:JSON.stringify(S.eng), due:placeDue(), title:go.querySelector('b').textContent, small:go.querySelector('small').textContent, pic:go.querySelector('.gw').textContent,
        text:document.querySelector('.hub').textContent, door:d.getAttribute('aria-label'), nx:nextStep().node.id }; });
    if(h0.eng !== JSON.stringify({ lv:2, sk:0, pl:0, by:'new' }) || !h0.due) fail('T: a new grade-4 child: ' + h0.eng + (h0.due ? '' : ', the tower not due'));
    if(h0.title !== 'המגדל של רובי' || h0.small !== 'ממשיכים במסע · אנגלית' || h0.pic !== '🏢' || h0.nx !== 'place') fail('T: the home screen\'s card: ' + JSON.stringify(h0));
    if(/רמה|מבחן|בדיקה|א׳–ג׳|ה׳–ו׳/.test(h0.text) || /\d/.test(h0.title + h0.small)) fail('T: the home screen names a level or a test: ' + h0.text);
    await p.evaluate(() => { S.stars = 7; S.total = 7; save(); });      // a few stars already (from maths): the tower adds its own
    await helpers();
    const before = await p.evaluate(SNAP);
    // 2. the continue card opens the tower: its first card (a climbing game; never "test" or "we will check"), the warm-up answered "No"
    await p.click('#h-go'); await wait(300);
    const intro = await p.evaluate(() => { const st = document.getElementById('stage'), b = st.querySelector('.bubble, .prompt') || st;
      return { t:L && L.items[L.i].t, node:L && L.node.id, bubble:(st.querySelector('.he') || st.querySelector('.prompt') || st).textContent, card:st.querySelector('.towercard') && st.querySelector('.towercard').textContent,
        go:(st.querySelector('.btn-go') || {}).textContent, pw:document.getElementById('pwbar').textContent.trim(), bar:document.getElementById('fill').style.width }; });
    if(intro.node !== 'place' || intro.t !== 'placeintro') fail('T: the continue card opened ' + JSON.stringify(intro));
    if(!/המגדל של רובי! עונים ומטפסים למעלה/.test(intro.bubble) || /מבחן|נבדוק|בודק|\d/.test(intro.bubble + intro.card)) fail('T: the tower\'s first card: ' + JSON.stringify(intro));
    if(intro.go !== 'בואי נטפס! ⬆️' || intro.pw) fail('T: the first card\'s button or the powers\' row: ' + JSON.stringify([intro.go, intro.pw]));
    const seq = [];
    seq.push(await step('right'));                                       // the first card
    const warm = await now(); seq.push(await step('right'));             // "Is it a horse?" under the cow: No
    if(!warm || warm.t !== 'yesno' || warm.fl) fail('T: the warm-up: ' + JSON.stringify(warm));
    // 3. floor 1: three right; the card between floors; floor 2: two right and "don't know"
    const f1 = []; for(let k = 0; k < 3; k++){ const n = await now(); f1.push(n && n.fl); seq.push(await step('right')); }
    await now(); const card = await p.evaluate(() => { const st = document.getElementById('stage'), it = L && L.items[L.i];
      return it && { t:it.t, n:it.n, text:st.textContent, lit:st.querySelectorAll('.tower .lit').length, robi:!!st.querySelector('.tower .tat .trobi'), go:(st.querySelector('.btn-go') || {}).textContent }; });
    if(!card || card.t !== 'floor' || card.n !== 2 || !/יופי! רובי עלה עוד קומה\. מוכנה לקומה הבאה\?/.test(card.text) || !card.robi || card.go !== 'ממשיכים לטפס ⬆️') fail('T: the card between floors: ' + JSON.stringify(card));
    seq.push(await step('right'));
    const f2 = []; for(const how of ['right', 'right', 'idk']){ const n = await now(); f2.push(n && n.fl); seq.push(await step(how)); }
    if(f1.join() !== '1,1,1' || f2.join() !== '2,2,2') fail('T: the floors played: ' + JSON.stringify([f1, f2, seq]));
    await p.waitForSelector('.celebrate', { timeout:5000 }).catch(() => {});
    // 4. the top: the level saved (pl 1: the tower waits no more), silent: no level, no grade, no badge; the stars; no first-lesson gift
    const end = await p.evaluate(() => { const c = document.querySelector('.celebrate');
      return { cel:!!c, text:c && c.textContent, title:c && c.querySelector('h2').textContent, badge:!!document.querySelector('.lvbadge, .lvup, .rating, .gift-tip'), eng:S.eng, due:placeDue(),
        bar:(document.getElementById('fill') || { style:{} }).style.width, node:PLACE_NODE.total,
        stars:S.stars, total:S.total, last:S.lastSubj, said:__said.filter(x => x[0] === 'en').map(x => x[1]), floorSaid:__said.filter(x => x[2]).map(x => x[1]), marks:__marks.slice(),
        saved:JSON.parse(localStorage.getItem('robi-app-v2')).profiles.find(q => q.id === S.id).eng }; });
    const after = await p.evaluate(SNAP);
    if(!end.cel) fail('T: no celebration at the top: ' + JSON.stringify(seq));
    else {
      const e = end.eng || {};
      if(JSON.stringify({ lv:e.lv, sk:e.sk, pl:e.pl, by:e.by, f:e.f }) !== JSON.stringify({ lv:2, sk:0, pl:1, by:'test', f:[3,2,-1] }) || !(e.at > Date.now() - 600000) || end.due) fail('T: the level the tower saved: ' + JSON.stringify(e) + (end.due ? ' (still due)' : ''));
      if(JSON.stringify(end.saved) !== JSON.stringify(e)) fail('T: the level was not saved: ' + JSON.stringify(end.saved));
      if(!/You did it!/.test(end.title) || !/טיפסת על המגדל!/.test(end.title)) fail('T: the celebration\'s title: ' + end.title);
      if(end.badge || /רמה|מבחן|א׳–ג׳|ד׳|ה׳–ו׳/.test(end.text) || (end.text.match(/\d+/g) || []).join() !== '10') fail('T: the celebration names a level, a grade or a number other than the stars: ' + end.text);
      if(end.stars !== 17 || end.total !== 17) fail(`T: the stars after the tower: ${end.stars} (total ${end.total}), not 7 + 10`);
      if(end.last !== 'en') fail('T: the last subject is ' + end.last);
      if(after !== before) fail('T: the tower changed what it must never touch: ' + before + ' -> ' + after);
      if(end.marks.length) fail('T: a floor\'s question showed right or wrong: ' + end.marks.join(', '));
      if(end.floorSaid.some(t => /Try again|Great|Super|Well done|got it/i.test(t))) fail('T: a floor\'s question said ' + JSON.stringify(end.floorSaid));
      if(!end.said.includes('You did it!')) fail('T: "You did it!" was not said');
      if(end.bar !== '100%' || end.node !== 13) fail(`T: the rocket at the top: ${end.bar} (the tower's own node ${end.node})`);      // two floors climbed of three: the bar still ends full
    }
    // 5. the map opens at the start world (school), "מכאן ⬇️" on it; no level shown
    await p.evaluate(() => { const pk = document.querySelector('.celebrate #pk'); if(pk) pk.remove(); document.getElementById('cont').click(); }); await wait(300);
    const map = await p.evaluate(() => { const m = document.getElementById('map'), cur = m && m.querySelector('.wnode.cur'), w = cur && cur.closest('section.world');
      return { map:!!m, cur:cur && cur.getAttribute('aria-label'), prog:w && w.querySelector('.wpr').textContent, text:m && document.getElementById('app').textContent, L:!!L }; });
    if(!map.map || map.cur !== 'שיעור בית הספר' || map.prog !== 'מכאן ⬇️' || map.L) fail('T: after the tower, the map: ' + JSON.stringify({ ...map, text:undefined }));
    if(map.text && /רמה|א׳–ג׳|ה׳–ו׳/.test(map.text)) fail('T: the map names a level');
    // 6. once: the next visit opens the map, the home screen's card a lesson
    const again = await p.evaluate(() => { hub('tour'); document.getElementById('go-en').click(); const m = !!document.getElementById('map'); hub('tour'); return { map:m, nx:nextStep().node.id }; });
    if(!again.map || again.nx !== 'school-0') fail('T: after the climb, English opens ' + JSON.stringify(again));

    // 7. who it runs for (the owner's decisions): by itself in grade 3 and up, never below, never once a level was chosen or finished
    const rule = await p.evaluate(() => { const mk = (grade, eng) => { const q = newProfile({ name:'x', grade }); if(eng !== undefined) q.eng = eng; return q; };
      return [[1], [2], [2, { lv:2, sk:0, pl:0, by:'new' }], [3], [4], [5], [6], [3, { lv:1, sk:0, pl:0, by:'new' }], [6, { lv:3, sk:0, pl:0, by:'new' }],
        [5, { lv:3, sk:0, pl:0, by:'test', at:1, f:[-1,3,1] }], [5, { lv:3, sk:0, pl:1, by:'test' }], [5, { lv:2, sk:0, pl:1, by:'parent' }], [4, { lv:2, sk:0, pl:1, by:'up' }],
        [4, { lv:1, sk:0, by:'new' }]].map(([g, e]) => (placeDue(mk(g, e)) ? 1 : 0)).join(''); });
    if(rule !== '00011111110000') fail('T: when the tower is due (grades 1, 2, 2 with a level, 3-6 with none, 3 and 6 new, tower again, climbed, a parent\'s, finished, no pl): ' + rule);
    // the form: grades 1-2 get no level key at all, grades 3-6 the grade's level with the tower waiting
    const forms = [];
    for(const g of [1, 2, 3, 5, 6]){
      await p.evaluate(() => { document.querySelectorAll('.overlay, .tour').forEach(x => x.remove()); profileForm(); });
      await p.fill('#pname', 'ילד' + g); await p.click('#pg [data-v="m"]'); await p.click(`#pgr [data-v="${g}"]`); await p.click('#pf button[type=submit]'); await p.waitForSelector('.hub');
      forms.push(await p.evaluate(() => { if(typeof tourClose === 'function') tourClose(); const q = S; S.lastSubj = 'en';
        const o = { g:q.grade, has:'eng' in q, eng:q.eng ? JSON.stringify(q.eng) : null, nx:nextStep().node.id }; hub('tour'); document.getElementById('go-en').click();
        o.open = L && L.node.id === 'place' ? 'tower' : document.getElementById('map') ? 'map' : '?'; L = null; hub('tour'); return o; }));
    }
    const FW = { 1:[false, null, 'hello-0', 'map'], 2:[false, null, 'hello-0', 'map'], 3:[true, '{"lv":1,"sk":0,"pl":0,"by":"new"}', 'place', 'tower'],
      5:[true, '{"lv":3,"sk":0,"pl":0,"by":"new"}', 'place', 'tower'], 6:[true, '{"lv":3,"sk":0,"pl":0,"by":"new"}', 'place', 'tower'] };
    forms.forEach(o => { const w = FW[o.g]; if(JSON.stringify([o.has, o.eng, o.nx, o.open]) !== JSON.stringify(w)) fail(`T: a new child of grade ${o.g}: ` + JSON.stringify(o)); });

    // 8. left midway: home, nothing saved, still due; the next visit starts it again from its first card. An old player of grade 3 (no level)
    const mid = await p.evaluate(async () => { const q = newProfile({ name:'דן', gender:'m', grade:3, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
      PATH.slice(0, 20).forEach(n => q.done[n.id] = true); q.stars = 30; q.total = 30; q.lastSubj = 'en'; q.visits = 4; STORE.profiles.push(q); save(); enterProfile(q);
      const o = { ci0:currentIndex(), nx0:nextStep().node.id }; document.getElementById('go-en').click(); o.L = L && L.node.id; return o; });
    if(mid.L !== 'place' || mid.nx0 !== 'place') fail('T: an old player of grade 3 with no level: ' + JSON.stringify(mid));
    await helpers();
    await step('right'); await step('right'); await step('right');      // the first card, the warm-up, one question of floor 1
    await now();      // (its pick moves on after 450 ms: a child never leaves faster than that)
    const left = await p.evaluate(() => { const o = { i:L && L.i }; document.getElementById('x').click(); o.ask = (document.querySelector('.overlay h2') || {}).textContent;
      document.getElementById('leave').click(); o.home = !!document.querySelector('.hub'); o.eng = 'eng' in S || 'eng' in JSON.parse(localStorage.getItem('robi-app-v2')).profiles.find(q => q.id === S.id); o.due = placeDue();
      o.stars = S.stars; o.nx = nextStep().node.id; document.getElementById('go-en').click(); o.again = L && L.node.id === 'place' && L.i === 0 && L.items[0].t === 'placeintro'; return o; });
    if(left.ask !== 'לצאת מהמגדל?' || !left.home || left.eng || !left.due || left.stars !== 30 || left.nx !== 'place' || !left.again) fail('T: leaving the tower midway: ' + JSON.stringify(left));
    // played to its top from here: floor 1 two right, so level 1 from colors; it only opens more: the child goes on where they were (20 stages done)
    await p.evaluate(() => { const o = document.querySelector('.overlay'); if(o) o.remove(); });
    const seq8 = [await step('right'), await step('right')];
    for(const how of ['right', 'right', 'wrong']) seq8.push(await step(how));
    await p.waitForSelector('.celebrate', { timeout:5000 }).catch(() => {});
    const old = await p.evaluate(() => ({ eng:S.eng && { lv:S.eng.lv, sk:S.eng.sk, pl:S.eng.pl, by:S.eng.by, f:S.eng.f }, ci:currentIndex(), done:Object.keys(S.done).length, stars:S.stars }));
    if(JSON.stringify(old.eng) !== JSON.stringify({ lv:1, sk:1, pl:1, by:'test', f:[2,-1,-1] }) || old.ci !== mid.ci0 || old.done !== 20 || old.stars !== 40) fail('T: an old player\'s climb: ' + JSON.stringify(old) + ' (was at ' + mid.ci0 + ') ' + seq8.join());

    // 9. the parents' zone: "tower again" (grade 3 and up), the date and the start world; the climb again only opens more
    const par = await p.evaluate(async () => { const tips = Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks());
      const a = newProfile({ name:'נועה', gender:'f', grade:4, fav:'ball', tips:Object.assign({}, tips) }), b = newProfile({ name:'גל', gender:'m', grade:2, fav:'ball', tips:Object.assign({}, tips) });
      a.eng = { lv:2, sk:3, pl:1, by:'test', at:1700000000000, f:[3,3,1] }; PATH2.slice(0, 2).forEach(n => a.done[n.id] = true); STORE.profiles = [a, b]; save(); enterProfile(a);
      const set0 = JSON.stringify(a.settings), done0 = JSON.stringify(a.done), toast = () => { const t = [...document.querySelectorAll('.toast')].pop(); return t ? t.textContent : ''; };
      PSEC = 'set'; parents(a.id); const o = { note0:document.getElementById('lv-note').textContent, btn:(document.getElementById('tower-again') || {}).textContent,
        date:new Date(1700000000000).toLocaleDateString('he-IL'), world:UNITS2[3].name };
      document.getElementById('tower-again').click(); await wait(50);
      o.eng = JSON.stringify(a.eng); o.saved = JSON.stringify(JSON.parse(localStorage.getItem('robi-app-v2')).profiles.find(q => q.id === a.id).eng); o.toast = toast();
      o.note1 = document.getElementById('lv-note').textContent; o.set = JSON.stringify(a.settings) === set0 && JSON.stringify(a.done) === done0;
      S = a; o.nx = nextStep().node.id;
      parents(b.id); o.btnB = !!document.getElementById('tower-again');
      // the store build: the start world as the map shows it (inside the free part); the stored world is kept
      const keep = [window.ROBI_STORE, ENT]; window.ROBI_STORE = true; ENT = ''; try{ o.freeNote = lvNote(Object.assign({}, a, { eng:Object.assign({}, a.eng, { pl:1 }) })); o.freeTower = freeStage(PLACE_NODE); } finally{ [window.ROBI_STORE, ENT] = keep; }
      return o; });
    if(par.note0 !== `עכשיו: רמה 2 · ד׳ (נקבעה במגדל של רובי ב-${par.date} · מתחילים בעולם ${par.world})`) fail("T: the parents' note for a level set in the tower: " + par.note0);
    if(par.btn !== 'להפעיל שוב לנועה' || par.btnB) fail(`T: the "tower again" button: "${par.btn}", for grade 2: ${par.btnB}`);
    if(par.eng !== JSON.stringify({ lv:2, sk:3, by:'test', pl:0, at:1700000000000, f:[3,3,1] }) || par.saved !== par.eng) fail('T: "tower again" saved ' + par.eng + ' / ' + par.saved);
    if(!/המגדל של רובי יתחיל בכניסה הבאה לאנגלית/.test(par.toast) || !/המגדל של רובי יתחיל בכניסה הבאה לאנגלית/.test(par.note1) || !par.set || par.nx !== 'place') fail('T: after "tower again": ' + JSON.stringify(par));
    if(!par.freeNote.includes('מתחילים בעולם מזג אוויר') || par.freeNote.includes(par.world) || !par.freeTower) fail('T: the store build: the note names ' + par.freeNote + (par.freeTower ? '' : ', the tower is not free'));
    // the climb again, every answer "don't know": it never starts earlier (level 2, days), and done stays done
    await p.evaluate(() => { S = STORE.profiles[0]; STORE.cur = S.id; save(); hub('tour'); document.getElementById('go-en').click(); }); await helpers();
    await step('right'); await step('right'); for(let k = 0; k < 3; k++) await step('idk');
    await p.waitForSelector('.celebrate', { timeout:5000 }).catch(() => {});
    const re = await p.evaluate(() => ({ eng:S.eng && { lv:S.eng.lv, sk:S.eng.sk, pl:S.eng.pl, by:S.eng.by, f:S.eng.f }, done:PATH2.slice(0, 2).every(n => S.done[n.id]), cel:!!document.querySelector('.celebrate') }));
    if(!re.cel || JSON.stringify(re.eng) !== JSON.stringify({ lv:2, sk:3, pl:1, by:'test', f:[0,-1,-1] }) || !re.done) fail('T: the tower again, nothing known: ' + JSON.stringify(re));

    // 10. the edit form: a grade corrected right after the form follows the level (none below grade 3); played or set by the tower, nothing changes
    const ed = await p.evaluate(async () => { const o = {};
      const form = (q, grade) => { profileForm(q); document.querySelector(`#pgr [data-v="${grade}"]`).click(); document.querySelector('#pf button[type=submit]').click(); };
      const a = newProfile({ name:'א', grade:5, eng:{ lv:3, sk:0, pl:0, by:'new' } }), b = newProfile({ name:'ב', grade:3, eng:{ lv:1, sk:0, pl:0, by:'new' } }),
        c = newProfile({ name:'ג', grade:5, eng:{ lv:3, sk:0, pl:0, by:'new' } }), d = newProfile({ name:'ד', grade:4, eng:{ lv:2, sk:3, pl:1, by:'test', at:5, f:[3,3,1] } }), e = newProfile({ name:'ה', grade:2 });
      c.done[PATH3[0].id] = true; c.stars = 12; d.done[PATH[0].id] = true; STORE.profiles = [a, b, c, d, e]; S = a; save();
      form(a, 2); form(b, 6); form(c, 2); form(d, 1); form(e, 4);
      return { a:'eng' in a, b:JSON.stringify(b.eng), c:JSON.stringify(c.eng) + ' ' + c.stars + ' ' + Object.keys(c.done).length, d:JSON.stringify(d.eng) + ' ' + Object.keys(d.done).length, e:'eng' in e, eDue:placeDue(e), grades:[a, b, c, d, e].map(q => q.grade).join() }; });
    if(ed.a || ed.b !== '{"lv":3,"sk":0,"pl":0,"by":"new"}' || ed.c !== '{"lv":3,"sk":0,"pl":0,"by":"new"} 12 1' || ed.d !== '{"lv":2,"sk":3,"pl":1,"by":"test","at":5,"f":[3,3,1]} 1' || ed.e || !ed.eDue || ed.grades !== '2,6,2,1,4')
      fail('T: the edit form\'s grade: ' + JSON.stringify(ed));

    // 11. the store build: the tower is free when the free part is done, and a far start world is played inside the free part (the stored one kept)
    const fr = await p.evaluate(() => { const keep = [window.ROBI_STORE, ENT]; window.ROBI_STORE = true; ENT = '';
      try{ const k = newProfile({ name:'רון', gender:'m', grade:4, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
        PATH.filter(n => freeStage(n, k)).forEach(n => k.done[n.id] = true); k.lastSubj = 'en'; STORE.profiles = [k]; save(); enterProfile(k);
        const mn = mathNext; mathNext = () => null; const o = { nx:(nextStep() || { node:{} }).node.id }; hub('tour'); o.free = !document.getElementById('h-free'); mathNext = mn;
        runEnglish(PLACE_NODE); o.open = !!L && L.node.id === 'place' && !document.querySelector('.paidsheet');
        // the tower placed this child on level 2 from the days (world 3): the free build starts at its third world, the stored world stays 3
        L = null; S.eng = { lv:2, sk:3, pl:1, by:'test', at:Date.now(), f:[3,3,0] }; save();
        englishMap(); const cur = document.querySelector('#map .wnode.cur'); o.cur = cur && cur.getAttribute('aria-label'); o.sk = S.eng.sk; o.start = PATH2[startIdx(2)].id;
        return o; }
      finally{ [window.ROBI_STORE, ENT] = keep; } });
    if(fr.nx !== 'place' || !fr.free || !fr.open) fail('T: the store build, the free part done: the tower ' + JSON.stringify(fr));
    if(fr.start !== 'weather-0' || fr.cur !== 'שיעור מזג אוויר' || fr.sk !== 3) fail('T: the store build\'s start world: ' + JSON.stringify(fr));
  });

  /* ---------- U. Robi's tower under a finger: a double tap answers one screen only ---------- */
  await check('U. the tower under a finger', async () => {
    // a boy of grade 4, the tower by real touch taps (the game's touch-action:manipulation makes each tap a click) at 320x568 and 393x851:
    // a double tap on the first card's button, on 🤷 and on the card between floors, and a second tap as the next question comes up
    const wait = ms => p.waitForTimeout(ms);
    for(const vp of [{ width:320, height:568 }, { width:393, height:851 }]){
      const sz = vp.width + 'x' + vp.height; await p.setViewportSize(vp); await fresh();
      await p.evaluate(() => { const q = newProfile({ name:'דן', gender:'m', grade:4, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
        q.eng = { lv:2, sk:0, pl:0, by:'new' }; STORE.profiles.push(q); save(); enterProfile(q); window.__keepSpeak = speak; speak = () => Promise.resolve();
        window.__age = []; if(!window.__ageOn){ window.__ageOn = true; document.addEventListener('click', () => __age.push(L ? Date.now() - L.openAt : -1), true); }      // how long each tapped screen had been up
        runPlace(); });
      const state = () => p.evaluate(() => { const it = L && L.items[L.i], t = document.getElementById('toast');
        return { i:L ? L.i : -1, t:it ? it.t : null, fl:it && it.fl || 0, pf:JSON.stringify(L && L.pf || {}), open:!tapTooSoon(), since:L ? Date.now() - L.openAt : -1,
          picked:!!document.querySelector('#stage .picked, #pwbar .picked'), dim:!!document.querySelector('#stage .yn .dim'), toast:!!t && t.classList.contains('show') }; });
      const until = async (f, ms) => { for(let k = 0; k < (ms || 4000) / 40; k++){ const o = await state(); if(f(o)) return o; await wait(40); } return null; };
      // the centre of what is tapped: the card's button, 🤷, the warm-up's No, the right answer or any answer
      const pt = k => p.evaluate(k => { const it = L && L.items[L.i], st = document.getElementById('stage'), cs = it ? [...st.querySelectorAll('.choice')] : [];
        const b = k === 'go' ? st.querySelector('.btn-go') : k === 'idk' ? document.querySelector('#pwbar .idk') : k === 'no' ? st.querySelector('.yn .no')
          : k === 'right' ? cs.find(x => x._o === (it.ans || it.w)) : cs[0];
        if(!b) return null; b.scrollIntoView({ block:'nearest' }); const r = b.getBoundingClientRect(); return { x:r.left + r.width / 2, y:r.top + r.height / 2 }; }, k);
      const tap = async k => { const o = await pt(k); if(!o) throw new Error(`${sz}: nothing to tap (${k})`); await p.touchscreen.tap(o.x, o.y); return o; };
      const dbl = async k => { const o = await tap(k); await wait(110); await p.touchscreen.tap(o.x, o.y); };
      const bad = (what, o) => fail(`U: ${sz}: ${what}: ` + JSON.stringify(o));
      // 1. the first card: a double tap starts the climb, and the warm-up is not answered (no "Try again", no praise, no dim button)
      await until(o => o.t === 'placeintro' && o.open); await dbl('go'); await wait(900);
      let o = await state(); if(o.i !== 1 || o.t !== 'yesno' || o.dim || o.toast) bad('a double tap on the first card answered the warm-up', o);
      await tap('no');
      // 2. floor 1's first question: a double tap on 🤷 is one "don't know"
      o = await until(x => x.fl === 1 && x.open); if(!o) { bad('floor 1 did not come', await state()); continue; }
      const i1 = o.i; await dbl('idk'); await wait(1200);
      o = await state(); if(o.i !== i1 + 1 || o.pf !== '{"1":[false]}' || o.picked) bad('a double tap on 🤷 answered more than one question', o);
      // 3. the next two right (floor 1 passes with two of three in grade 4), each tapped once the question is open
      for(let k = 0; k < 2; k++){ await until(x => x.fl === 1 && x.open && !x.picked); await tap('right'); await wait(600); }
      // 4. the card between floors: a double tap goes on to floor 2, whose first question is not answered
      o = await until(x => x.t === 'floor' && x.open); if(!o) { bad('the card between floors did not come', await state()); continue; }
      const i2 = o.i; await dbl('go'); await wait(1100);
      o = await state(); if(o.i !== i2 + 1 || o.fl !== 2 || /"2"/.test(o.pf) || o.picked) bad('a double tap on the card between floors answered floor 2', o);
      // 5. floor 2: a pick, then a tap on the next question's answer as soon as it is there (a second tap a moment later): one answer
      await until(x => x.fl === 2 && x.open); const i3 = (await state()).i; await tap('right');
      o = await until(x => x.i === i3 + 1, 2000); let late = false;
      if(!o) bad('floor 2\'s second question did not come', await state());
      else { await tap('any'); const age = await p.evaluate(() => __age[__age.length - 1]); await wait(700); o = await state();
        if(age < 400 && (o.i !== i3 + 1 || o.pf !== '{"1":[false,true,true],"2":[true]}' || o.picked)) bad(`a tap ${age} ms after the next question came up answered it`, o);
        if(age >= 400){ late = true; console.log(`note: U ${sz}: the tap on the new question came ${age} ms after it (a slow machine), not checked`); } }
      // 6. once it is open, a tap is an answer as before
      if(!late){ await until(x => x.open && !x.picked); await tap('idk'); await wait(700);
        o = await state(); if(o.pf !== '{"1":[false,true,true],"2":[true,false]}') bad('an open question did not take its tap', o); }
      await p.evaluate(() => { speak = window.__keepSpeak; L = null; hub(); });
    }
    await p.setViewportSize({ width:360, height:740 });
  });

  /* ---------- G. letters return: the tower started a child at football (level 1, world 3) ---------- */
  await check('G. letters return', async () => {
    await fresh();
    const r = await p.evaluate(() => { const q = newProfile({ name:'דן', gender:'m', grade:3, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
      q.eng = { lv:1, sk:3, pl:1, by:'test' }; STORE.profiles.push(q); save(); enterProfile(q);
      const id = () => PATH[currentIndex()] && PATH[currentIndex()].id, o = { a:id(), due:placeDue() };
      PATH.filter(n => n.unit === 3 && n.kind !== 'abc').forEach(n => S.done[n.id] = true); o.b = id();      // the start world finished: its letters come back
      S.done[o.b] = true; o.c = id();
      englishMap(); o.lock = [...document.querySelectorAll('#map section.world')].slice(0, 3).flatMap(w => [...w.querySelectorAll('.wnode')]).filter(b => b.classList.contains('lock')).length;
      // the store build: a start world past the free part is played from its last free world (the stored one kept)
      const keep = [window.ROBI_STORE, ENT]; window.ROBI_STORE = true; ENT = '';
      try{ S.eng = { lv:1, sk:5, pl:1, by:'test' }; o.free = PATH[startIdx(1)].id; o.sk = S.eng.sk; } finally{ [window.ROBI_STORE, ENT] = keep; }
      o.full = PATH[startIdx(1)].id; o.want = PATH.find(n => n.unit === 5 && n.kind === 'learn').id;
      return o; });
    if(r.a !== 'football-0' || r.due) fail('G: the start is ' + r.a + (r.due ? ' (and the tower is due)' : ''));
    if(r.b !== 'abc-0') fail('G: after the start world\'s challenge the next stage is ' + r.b);
    if(r.c !== 'abc-2') fail('G: after the letters that came back, the next stage is ' + r.c + ', not the start world\'s own letters');
    if(r.lock) fail(`G: ${r.lock} stages of hello, colors and animals are locked`);
    if(r.free !== 'animals-0' || r.sk !== 5 || r.full !== r.want) fail('G: the store build clamps the start world: ' + JSON.stringify(r));
  });

  /* ---------- J. the free part of the store build ---------- */
  await check('J. free part', async () => {
    await fresh();
    const r = await p.evaluate(() => { const keep = [window.ROBI_STORE, ENT]; window.ROBI_STORE = true; ENT = '';
      try{ const mk = eng => Object.assign(newProfile({ name:'x', grade:4 }), eng ? { eng } : {}), o = {};
        const kids = { lv2: mk({ lv:2, sk:0, pl:1, by:'test' }), none: mk(null), lv1: mk({ lv:1, sk:0, by:'new' }), far: mk({ lv:2, sk:6, pl:1, by:'parent' }) };
        for(const k in kids) o[k] = { l1: PATH.filter(n => freeStage(n, kids[k])).length, l2: PATH2.filter(n => freeStage(n, kids[k])).map(n => n.id).join() };
        o.start = PATH2[startIdx(2, kids.far)].id;
        // a level-2 child taps the 12th stage: the full game's sheet, and no lesson; the 11th (the second sounds stage) plays
        const k = newProfile({ name:'גל', gender:'m', grade:4, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
        k.eng = { lv:2, sk:0, pl:1, by:'test' }; STORE.profiles.push(k); save(); enterProfile(k);
        runEnglish(PATH2[11]); o.paid = !!document.querySelector('.paidsheet') && !L;
        document.querySelectorAll('.overlay').forEach(x => x.remove()); runEnglish(PATH2[10]); o.free = !!L && L.node === PATH2[10]; L = null;
        return o; }
      finally{ [window.ROBI_STORE, ENT] = keep; } });
    const own = 'school-0,school-1,school-x,clothes-0,clothes-1,clothes-x,snd-0,weather-0,weather-1,weather-x,snd-1';
    if(r.lv2.l2 !== own) fail('J: the free part of level 2 on level 2: ' + r.lv2.l2);
    if(r.none.l2 || r.lv1.l2) fail('J: level-2 stages free for a child not on level 2: ' + JSON.stringify([r.none.l2, r.lv1.l2]));
    ['lv2', 'none', 'lv1', 'far'].forEach(k => { if(r[k].l1 !== 11) fail(`J: ${r[k].l1} of level 1's stages free (${k})`); });
    if(r.start !== 'weather-0') fail('J: the free build starts a far start at ' + r.start);
    if(!r.paid) fail('J: a stage of the full game opened a lesson');
    if(!r.free) fail('J: a free sounds stage did not open');
    // on the road (the store build): a level-2 child sees level 1's first 3 worlds free and the rest of it in the full game, then its own
    // level's first 3 worlds free; the next step goes through the free stages of both, and the free part ends only when all are done
    const rd = await p.evaluate(() => { const keep = [window.ROBI_STORE, ENT]; window.ROBI_STORE = true; ENT = '';
      try{ const tips = Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks());
        const k = newProfile({ name:'רון', gender:'m', grade:4, fav:'ball', tips }); k.eng = { lv:2, sk:0, pl:1, by:'parent' }; STORE.profiles = [k]; save(); enterProfile(k);
        const look = () => { englishMap(); const ws = [...document.querySelectorAll('#map section.world')];
          return { n: ws.length, prog: ws.map(w => w.querySelector('.wpr').textContent), cur: (document.querySelector('#map .wnode.cur') || {}).getAttribute && document.querySelector('#map .wnode.cur').getAttribute('aria-label'),
            open: [...document.querySelectorAll('#map .wnode:not(.lock):not(.paid)')].length, paid: document.querySelectorAll('#map .wnode.paid').length }; };
        const o = { a: look(), nx: nextStep().node.id };
        PATH2.filter(n => freeStage(n)).forEach(n => S.done[n.id] = true);
        o.b = look(); o.nx2 = nextStep(); o.nx2 = o.nx2 && o.nx2.node.id;
        PATH.filter(n => freeStage(n)).forEach(n => S.done[n.id] = true); S.lastSubj = 'en';
        const mn = mathNext; mathNext = () => null; o.nx3 = nextStep(); hub('tour'); o.hfree = !!document.getElementById('h-free'); mathNext = mn;
        parents(S.id); o.unlock = (document.querySelector('[data-s="full"] .unlock') || {}).textContent || '';
        return o; }
      finally{ [window.ROBI_STORE, ENT] = keep; } });
    const free3 = rd.a.prog.slice(0, 3).concat(rd.a.prog.slice(13, 16));
    if(rd.a.n !== 21) fail('J road: the free road has ' + rd.a.n + ' worlds');
    if(free3.some(t => /🔒/.test(t)) || rd.a.prog.slice(3, 13).concat(rd.a.prog.slice(16)).some(t => t !== '🔒 במשחק המלא')) fail('J road: the worlds of the full game: ' + rd.a.prog.join(' | '));
    if(rd.a.cur !== 'שיעור בית הספר' || rd.nx !== 'school-0') fail(`J road: the start is ${rd.a.cur} (next step ${rd.nx})`);
    if(rd.a.open !== 12 || rd.a.paid !== 56) fail(`J road: ${rd.a.open} stages open (level 1's 11 and level 2's first), ${rd.a.paid} of the full game (36 of level 1, 20 of level 2)`);
    if(rd.nx2 !== 'colors-0') fail('J road: with the free part of level 2 done, the next step is ' + rd.nx2 + ' (a child of grade 4: level 1 without its first world)');
    if(rd.nx3 || !rd.hfree) fail('J road: with all the free stages done, the next step is ' + JSON.stringify(rd.nx3) + (rd.hfree ? '' : ', and no "free part done" button'));
    if(!/כל 29 העולמות באנגלית, בשלוש רמות/.test(rd.unlock) || !/ברמה 1, ועוד שלושה עולמות ראשונים ברמה של הילד/.test(rd.unlock)) fail("J road: the parents' unlock text: " + rd.unlock.replace(/\s+/g, ' ').slice(0, 300));
  });

  /* ---------- I. the English level in the parents' zone ---------- */
  await check("I. parents' level control", async () => {
    await fresh();
    const r = await p.evaluate(async () => { const tips = Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()), o = {};
      const a = newProfile({ name:'נועה', gender:'f', grade:4, fav:'ball', tips:Object.assign({}, tips) }), b = newProfile({ name:'דן', gender:'m', grade:2, fav:'ball', tips:Object.assign({}, tips) });
      a.settings = Object.assign(a.settings, { he:false, tr:false, heAudio:true, rate:0.65, breakMin:10 });
      PATH.slice(0, 6).forEach(n => a.done[n.id] = true); STORE.profiles = [a, b]; STORE.cur = a.id; save(); enterProfile(a);
      const set0 = JSON.stringify(a.settings), done0 = JSON.stringify(a.done);
      const seg = () => [...document.querySelectorAll('#s-lv button')].map(x => x.textContent + (x.classList.contains('on') ? '*' : ''));
      const toast = () => { const t = [...document.querySelectorAll('.toast')].pop(); return t ? t.textContent : ''; };
      PSEC = 'set'; parents(a.id);
      o.seg0 = seg(); o.note0 = document.getElementById('lv-note').textContent; o.tower = !!document.getElementById('tower-again'); o.eng0 = 'eng' in a;
      o.wide = document.querySelector('.parents').scrollWidth - document.querySelector('.parents').clientWidth;
      // raising: level 2 from its start, level 1 stays open, the settings and progress untouched
      document.querySelector('#s-lv [data-v="2"]').click(); await wait(50);
      o.toast1 = toast(); o.eng1 = JSON.stringify(a.eng); o.seg1 = seg(); o.note1 = document.getElementById('lv-note').textContent;
      o.saved1 = JSON.parse(localStorage.getItem('robi-app-v2')).profiles.find(q => q.id === a.id).eng;
      o.set1 = JSON.stringify(a.settings) === set0; o.done1 = JSON.stringify(a.done) === done0;
      englishMap(); o.map1 = { worlds: document.querySelectorAll('#map section.world').length, cur: document.querySelector('#map .wnode.cur').getAttribute('aria-label'),
        l1lock: [...document.querySelectorAll('#map section.world')].slice(0, 13).some(w => w.querySelector('.wnode.lock')) };
      // the other child's tab: its own level, not this child's
      PSEC = 'set'; parents(b.id); o.segB = seg(); document.querySelector('#s-lv [data-v="2"]').click(); await wait(50);
      o.engB = JSON.stringify(b.eng); o.engA = JSON.stringify(a.eng);
      // lowering: what was done on level 2 stays done and open; level 2's other stages wait for level 1
      PATH2.slice(0, 3).forEach(n => a.done[n.id] = true); a.done[PATH[20].id] = true; save();      // and a level-1 stage done further on: it stays open too
      PSEC = 'set'; parents(a.id); document.querySelector('#s-lv [data-v="1"]').click(); await wait(50);
      o.eng2 = JSON.stringify(a.eng); o.seg2 = seg(); o.keptDone = PATH2.slice(0, 3).every(n => a.done[n.id]);
      S = a; englishMap(); const ws = [...document.querySelectorAll('#map section.world')], bs = [...document.querySelectorAll('#map .wnode')];
      o.map2 = { worlds: ws.length, doneLocked: bs.filter(x => x.classList.contains('done') && x.classList.contains('lock')).length,
        l2: [...ws[13].querySelectorAll('.wnode')].map(x => x.classList.contains('done') ? 'done' : x.classList.contains('lock') ? 'lock' : 'open'),
        later: ws.slice(14).flatMap(w => [...w.querySelectorAll('.wnode')]).map(x => x.classList.contains('lock') ? 'lock' : 'open'), cur: document.querySelector('#map .wnode.cur').getAttribute('aria-label') };
      // the same level again: nothing changes; a level already finished goes on to the next one
      PSEC = 'set'; parents(a.id); const before = JSON.stringify(a.eng); document.querySelector('#s-lv [data-v="1"]').click(); await wait(50); o.same = JSON.stringify(a.eng) === before; o.toastSame = toast();
      PATH.forEach(n => a.done[n.id] = true); save(); parents(a.id); o.seg3 = seg(); o.note3 = document.getElementById('lv-note').textContent;
      document.querySelector('#s-lv [data-v="1"]').click(); await wait(50); o.toast3 = toast(); o.seg3b = seg();
      // at 320 px the row fits
      return o; });
    if(JSON.stringify(r.seg0) !== JSON.stringify(['רמה 1 · א׳–ג׳*', 'רמה 2 · ד׳', 'רמה 3 · ה׳–ו׳'])) fail("I: the parents' level buttons: " + r.seg0);
    // grade 4 with no level saved: as before, and Robi's tower waits for the next visit to English (T); "tower again" is there from grade 3
    if(r.note0 !== 'עכשיו: רמה 1 · א׳–ג׳ (כמו עד היום). המגדל של רובי יתחיל בכניסה הבאה לאנגלית.' || r.eng0) fail('I: a child with no level: ' + r.note0 + (r.eng0 ? ' (and an eng record)' : ''));
    if(!r.tower) fail('I: no "tower again" button for a child of grade 4');
    if(r.wide > 0) fail("I: the parents' zone is wider than the screen by " + r.wide);
    if(r.eng1 !== JSON.stringify({ lv:2, sk:0, by:'parent', pl:1 }) || JSON.stringify(r.saved1) !== r.eng1) fail('I: level 2 chosen: ' + r.eng1 + ' saved ' + JSON.stringify(r.saved1));
    if(!r.set1 || !r.done1) fail('I: choosing a level changed the settings or the progress');
    if(JSON.stringify(r.seg1) !== JSON.stringify(['רמה 1 · א׳–ג׳', 'רמה 2 · ד׳*', 'רמה 3 · ה׳–ו׳']) || r.note1 !== 'עכשיו: רמה 2 · ד׳ (נבחרה כאן)' || !/הרמה עודכנה/.test(r.toast1)) fail('I: after choosing level 2: ' + JSON.stringify([r.seg1, r.note1, r.toast1]));
    if(r.map1.worlds !== 21 || r.map1.cur !== 'שיעור בית הספר' || r.map1.l1lock) fail('I: the map after choosing level 2: ' + JSON.stringify(r.map1));
    if(JSON.stringify(r.segB) !== JSON.stringify(['רמה 1 · א׳–ג׳*', 'רמה 2 · ד׳', 'רמה 3 · ה׳–ו׳']) || r.engB !== JSON.stringify({ lv:2, sk:0, by:'parent', pl:1 }) || r.engA !== JSON.stringify({ lv:2, sk:0, by:'parent', pl:1 })) fail("I: the other child's level: " + JSON.stringify([r.segB, r.engB, r.engA]));
    if(r.eng2 !== JSON.stringify({ lv:1, sk:0, by:'parent', pl:1 }) || !r.keptDone || JSON.stringify(r.seg2) !== JSON.stringify(['רמה 1 · א׳–ג׳*', 'רמה 2 · ד׳', 'רמה 3 · ה׳–ו׳'])) fail('I: lowering to level 1: ' + JSON.stringify([r.eng2, r.keptDone, r.seg2]));
    if(r.map2.worlds !== 21 || r.map2.doneLocked || r.map2.l2.join() !== 'done,done,done' || r.map2.later.some(x => x !== 'lock') || r.map2.cur !== 'אותיות') fail('I: the map after lowering (level 2\'s stages done stay done and open, its others wait): ' + JSON.stringify(r.map2));
    if(!r.same || !/זו הרמה/.test(r.toastSame)) fail('I: the same level again changed something: ' + r.toastSame);
    if(JSON.stringify(r.seg3) !== JSON.stringify(['רמה 1 · א׳–ג׳', 'רמה 2 · ד׳*', 'רמה 3 · ה׳–ו׳']) || r.note3 !== 'עכשיו: רמה 2 · ד׳ (רמה 1 הושלמה)') fail('I: level 1 finished, level 1 chosen: ' + JSON.stringify([r.seg3, r.note3]));
    if(!/כבר הושלמה/.test(r.toast3) || JSON.stringify(r.seg3b) !== JSON.stringify(r.seg3)) fail('I: choosing a finished level: ' + JSON.stringify([r.toast3, r.seg3b]));
    // at 320 px, the settings with the level row: nothing wider than the screen
    await p.setViewportSize({ width:320, height:568 });
    const w = await p.evaluate(() => { PSEC = 'set'; parents(S.id); const el = document.querySelector('.parents'), row = document.querySelector('.lv-row');
      return { over: el.scrollWidth - el.clientWidth, row: row.getBoundingClientRect().right <= innerWidth && row.getBoundingClientRect().left >= 0,
        btns: [...row.querySelectorAll('button')].every(b => b.scrollWidth <= b.clientWidth + 1) }; });
    await p.setViewportSize({ width:360, height:740 });
    if(w.over > 0 || !w.row || !w.btns) fail("I: at 320 px the parents' level row does not fit: " + JSON.stringify(w));
  });

  /* ---------- K. the road: one map, level-up, no level shown to the child ---------- */
  await check('K. the road', async () => {
    await fresh();
    const r = await p.evaluate(async () => { const tips = Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()), o = {};
      // grade 2: no level saved and no tower (in grade 3 and up the tower comes first, T)
      const mk = (name, extra) => { const q = Object.assign(newProfile({ name, gender:'m', grade:2, fav:'ball', tips:Object.assign({}, tips) }), extra || {}); STORE.profiles.push(q); save(); enterProfile(q); return q; };
      const order = () => roadLevels().flatMap(k => LEVELS[k].units.flatMap((u, ui) => levelPath(k).filter(n => n.unit === ui)));      // the map's stages, in the order drawn
      const look = () => { englishMap(); const ws = [...document.querySelectorAll('#map section.world')], bs = [...document.querySelectorAll('#map .wnode')], ids = order().map(n => n.id), m = {};
        bs.forEach((b, i) => { m[ids[i]] = b.classList.contains('cur') ? 'cur' : b.classList.contains('done') ? (b.classList.contains('lock') ? 'donelock' : 'done') : b.classList.contains('lock') ? 'lock' : 'open'; });
        return { worlds: ws.length, nodes: bs.length, ids: ids.length, m, prog: ws.map(w => w.querySelector('.wpr').textContent), text: document.getElementById('app').textContent,
          extra: !!document.querySelector('.lvchips, .lvbadge, .placecard'), snd: bs.filter(b => b.classList.contains('snd')).map(b => b.textContent + '|' + b.getAttribute('aria-label')) }; };
      const hubLook = () => { hub('tour'); const d = document.querySelector('#go-en'); return { door: d.getAttribute('aria-label'), shown: d.textContent.replace(/\s+/g, ''), bar: d.querySelector('.bar i').style.width, text: document.querySelector('.hub').textContent }; };
      // 1. no level, level 1 not finished: level 1's road only
      const a = mk('אורי'); PATH.slice(0, 44).forEach(n => a.done[n.id] = true); save();
      o.a = look(); o.ah = hubLook(); o.aEng = 'eng' in a;
      // 2. the last stage of level 1, played and finished: "new worlds" in the celebration, level 2 saved (by:'up'), its worlds on the road
      PATH.slice(44, 46).forEach(n => a.done[n.id] = true); save();
      const set0 = JSON.stringify(a.settings), last = PATH[PATH.length - 1];
      runEnglish(last); englishFinish(L);
      const cel = document.querySelector('.celebrate');
      o.cel = { lvup: (cel.querySelector('.lvup') || {}).textContent, top: cel.querySelector('h2').nextElementSibling === cel.querySelector('.lvup'), text: cel.textContent, extra: !!cel.querySelector('.lvbadge') };
      o.aEng2 = JSON.stringify(a.eng); o.set = JSON.stringify(a.settings) === set0;
      cel.querySelector('#pk').remove();      // the last stage is a challenge: its gift pack would open first
      document.getElementById('cont').click(); await wait(50);
      o.back = !!document.getElementById('map');
      o.b = look(); o.bh = hubLook(); o.bnx = nextStep(); o.bnx = o.bnx && [o.bnx.node.id, o.bnx.sub, o.bnx.title];
      // 3. it only opens more: replaying a stage of level 1 says nothing new and keeps the level
      runEnglish(PATH[3]); englishFinish(L); o.replay = { lvup: !!document.querySelector('.celebrate .lvup'), eng: JSON.stringify(a.eng) }; document.querySelectorAll('.overlay').forEach(x => x.remove());
      // 4. a sounds stage: its face on the map, its card on the home screen, its sticker and its words in the celebration and the album
      PATH2.slice(0, 6).forEach(n => a.done[n.id] = true); ['hello', 'book', 'map'].forEach(en => a.words[en] = { s:2, due:Date.now() + 864e5, up:'2026-01-01' }); save();
      o.c = look(); const sn = nextStep(); o.sndNext = [sn.node.id, sn.sub, sn.title, sn.chips.join('')];
      runEnglish(PATH2[6]); englishFinish(L); const c2 = document.querySelector('.celebrate');
      o.sndCel = { sticker: (c2.querySelector('.sticker') || {}).textContent, chips: [...c2.querySelectorAll('.chip')].map(x => x.textContent.trim()).join(','), got: !!S.stickers['snd-0'] };
      document.querySelectorAll('.overlay').forEach(x => x.remove());
      album('stickers'); o.album = { slots: document.querySelectorAll('.album .slot').length, note: document.querySelector('#pn .note').textContent, snd: [...document.querySelectorAll('.album .slot.got')].map(x => x.textContent).filter(t => /צלילים/.test(t)) };
      album('words'); o.words = [...document.querySelectorAll('.wgroup h3')].map(x => x.textContent);
      o.albumText = document.getElementById('app').textContent;
      // 5. a child who finished level 1 before the levels: level 2 is on the road with nothing saved; the next lesson saves it, quietly
      const d = mk('גיל'); PATH.forEach(n => d.done[n.id] = true); save();
      o.d = look(); o.dEng = 'eng' in d; o.dh = hubLook(); o.dEngH = 'eng' in d || 'eng' in JSON.parse(localStorage.getItem('robi-app-v2')).profiles.find(q => q.id === d.id);
      d.words = { cat:{ s:2, due:Date.now() + 864e5 } }; save(); parents(d.id); o.dHome = (document.getElementById('pdash') || {}).textContent || ''; S = d;      // the parents' home activity: level 2's first world, where the child is now
      runEnglish(PATH2[0]); englishFinish(L); o.dCel = !!document.querySelector('.celebrate .lvup'); o.dEng2 = JSON.stringify(d.eng); document.querySelectorAll('.overlay').forEach(x => x.remove());
      // 6. parents' home activity: the world the child is on
      S = a; parents(a.id); o.home = (document.getElementById('pdash') || {}).textContent || ''; o.homeWant = 'מה לתרגל יחד בבית: ' + unitOf(PATH2[currentIndex(2, a)]).name + ' באנגלית';
      // 7. a locked level-2 stage says why, with the recorded line
      S = a; englishMap(); const lk = document.querySelector('#map .wnode.lock'); lk.click(); await wait(30); o.lockToast = [...document.querySelectorAll('.toast')].pop().textContent;
      return o; });
    const no = (t, where) => { if(/רמה|ד׳–|א׳–ג׳/.test(t)) fail(`K: a level is named to the child (${where})`); };
    // 1
    if(r.a.worlds !== 13 || r.a.nodes !== 47 || r.aEng) fail('K: a child on level 1 (no level saved) sees ' + r.a.worlds + ' worlds, ' + r.a.nodes + ' stages');
    if(r.ah.door !== 'אנגלית: 44 מתוך 47 שלבים' || r.ah.shown !== 'אנגליתabc' || r.ah.bar !== (44 / 47 * 100).toFixed(1) + '%') fail('K: the English door before the level-up: ' + JSON.stringify([r.ah.door, r.ah.shown, r.ah.bar]));
    if(r.a.extra) fail('K: a level chip, badge or card on the map');
    // 2
    if(r.cel.lvup !== '🎉 עולמות חדשים נפתחו!' || r.cel.extra) fail('K: the level-up line in the celebration: ' + r.cel.lvup);
    if(!r.cel.top) fail('K: the level-up line is not right under the title (it must be seen without scrolling)');
    no(r.cel.text, 'celebration'); no(r.b.text, 'map'); no(r.bh.text, 'home'); no(r.a.text, 'map before');
    if(r.aEng2 !== JSON.stringify({ lv:2, sk:0, by:'up', pl:1 })) fail('K: the level saved after level 1: ' + r.aEng2);
    if(!r.set) fail('K: the level-up changed the settings');
    if(!r.back) fail('K: "ממשיכים" after the level-up did not go back to the map');
    if(r.b.worlds !== 21 || r.b.nodes !== 78 || r.b.ids !== 78) fail('K: after the level-up the road has ' + r.b.worlds + ' worlds, ' + r.b.nodes + ' stages');
    const l1 = Object.keys(r.b.m).filter(id => !/^(school|clothes|weather|days|house|lunch|jobs|farm|snd)-/.test(id));
    if(l1.some(id => r.b.m[id] !== 'done')) fail('K: level 1 is not all done and open after the level-up');
    if(r.b.m['school-0'] !== 'cur' || Object.keys(r.b.m).filter(id => !l1.includes(id) && id !== 'school-0').some(id => r.b.m[id] !== 'lock')) fail('K: level 2 after the level-up: ' + JSON.stringify(Object.entries(r.b.m).slice(47, 52)));
    if(r.b.prog[13] !== 'מכאן ⬇️' || r.b.prog.slice(14).some(t => t !== 'נפתח בהמשך')) fail("K: level 2's worlds say " + r.b.prog.slice(13).join(' | '));
    if(r.bh.door !== 'אנגלית: 47 מתוך 78 שלבים' || r.bh.shown !== 'אנגליתabc' || r.bh.bar !== (47 / 78 * 100).toFixed(1) + '%') fail('K: the English door after the level-up: ' + JSON.stringify([r.bh.door, r.bh.shown, r.bh.bar]));
    if(JSON.stringify(r.bnx) !== JSON.stringify(['school-0', 'אנגלית · בית הספר', 'בית הספר · שיעור 1'])) fail('K: the next step after the level-up: ' + JSON.stringify(r.bnx));
    // 3
    if(r.replay.lvup || r.replay.eng !== JSON.stringify({ lv:2, sk:0, by:'up', pl:1 })) fail('K: replaying a level-1 stage: ' + JSON.stringify(r.replay));
    // 4
    if(r.c.snd.length !== 7 || r.c.snd[0] !== 'a|צלילים' || r.c.m['snd-0'] !== 'cur') fail('K: the sounds stages on the map: ' + JSON.stringify([r.c.snd, r.c.m['snd-0']]));
    if(JSON.stringify(r.sndNext) !== JSON.stringify(['snd-0', 'אנגלית · צלילים', 'הצליל a', '🐱👒🎒'])) fail('K: the next step on a sounds stage: ' + JSON.stringify(r.sndNext));
    if(r.sndCel.sticker !== 'a' || !r.sndCel.got || r.sndCel.chips.split(',').length !== 6 || !/cat/.test(r.sndCel.chips)) fail('K: the sounds stage\'s celebration: ' + JSON.stringify(r.sndCel));
    if(r.album.slots !== 35 || !/מתוך 35 מדבקות/.test(r.album.note) || r.album.snd.length !== 1) fail('K: the album on the road: ' + JSON.stringify(r.album));
    if(r.words.join() !== '👋 שלום!,🏫 בית הספר,🔤 צלילים') fail('K: the words tab: ' + r.words.join(', '));
    no(r.albumText, 'album');
    // 5
    if(r.d.worlds !== 21 || r.d.m['school-0'] !== 'cur' || r.dEng || r.dEngH) fail('K: a child who finished level 1 before the levels: ' + JSON.stringify([r.d.worlds, r.d.m['school-0'], r.dEng, r.dEngH]));
    if(r.dh.door !== 'אנגלית: 47 מתוך 78 שלבים') fail('K: their English door: ' + r.dh.door);
    if(r.dCel || r.dEng2 !== JSON.stringify({ lv:2, sk:0, by:'up', pl:1 })) fail('K: their first level-2 lesson: ' + JSON.stringify([r.dCel, r.dEng2]));
    if(!r.dHome.includes('מה לתרגל יחד בבית: בית הספר באנגלית')) fail("K: the parents' home activity of a child who finished level 1 before the levels: " + (r.dHome.match(/מה לתרגל[^.]*/) || [''])[0]);
    // 6, 7
    if(!r.home.includes(r.homeWant) || !/מזג אוויר/.test(r.homeWant)) fail("K: the parents' home activity is not the level-2 world the child is on: " + r.homeWant);
    if(r.lockToast !== 'קודם מסיימים את השלב המסומן') fail('K: a locked level-2 stage says ' + r.lockToast);
  });

  /* ---------- K3. level 3 on the road: level 2 finished, its worlds and stories, the home screen, the celebration, the album ---------- */
  await check('K3. level 3 on the road', async () => {
    await fresh();
    const r = await p.evaluate(async () => { const tips = Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()), o = {};
      const a = newProfile({ name:'נועה', gender:'f', grade:4, fav:'ball', tips }); a.eng = { lv:2, sk:0, pl:1, by:'test' };
      PATH.forEach(n => a.done[n.id] = true); PATH2.slice(0, -1).forEach(n => a.done[n.id] = true); STORE.profiles = [a]; save(); enterProfile(a);
      const order = () => roadLevels().flatMap(k => LEVELS[k].units.flatMap((u, ui) => levelPath(k).filter(n => n.unit === ui)));
      const look = () => { englishMap(); const ws = [...document.querySelectorAll('#map section.world')], bs = [...document.querySelectorAll('#map .wnode')], ids = order().map(n => n.id), m = {};
        bs.forEach((b, i) => { m[ids[i]] = b.classList.contains('cur') ? 'cur' : b.classList.contains('done') ? 'done' : b.classList.contains('lock') ? 'lock' : 'open'; });
        return { worlds: ws.length, nodes: bs.length, ids: ids.length, m, prog: ws.map(w => w.querySelector('.wpr').textContent),
          text: document.getElementById('app').textContent, end: document.querySelector('#map .mapend').textContent, extra: !!document.querySelector('.lvchips, .lvbadge, .placecard'),
          story: bs.filter(b => b.classList.contains('story')).map(b => b.textContent + '|' + b.getAttribute('aria-label')),
          storyBg: (() => { const b = bs.find(x => x.classList.contains('story') && !x.classList.contains('lock')); return b ? getComputedStyle(b).backgroundColor : null; })() }; };
      const hubLook = () => { hub('tour'); const d = document.querySelector('#go-en'); return { door: d.getAttribute('aria-label'), text: document.querySelector('.hub').textContent, card: (document.getElementById('h-go') || {}).textContent || '' }; };
      // 1. level 2's last stage: "new worlds", level 3 saved (by:'up'), its worlds on the road after level 2's, its first world open
      const last = PATH2[PATH2.length - 1]; runEnglish(last); englishFinish(L);
      const cel = document.querySelector('.celebrate'); o.cel = { lvup: (cel.querySelector('.lvup') || {}).textContent, text: cel.textContent };
      o.eng = JSON.stringify(a.eng); document.querySelectorAll('.overlay').forEach(x => x.remove());
      o.b = look(); o.bh = hubLook(); const nx = nextStep(); o.bnx = [nx.node.id, nx.sub, nx.title, nx.chips.join('')];
      // the greetings never end in "??" (a level-3 world's name is a question)
      o.greet = []; for(let k = 0; k < 30; k++){ hub(); const t = (document.querySelector('.scene .say') || {}).textContent || ''; if(/\?\?|\?"\?/.test(t)) o.greet.push(t); }
      // 2. a challenge next: its title; then a story next: its face on the map, its card, its celebration (sticker and title chip)
      PATH3.slice(0, 2).forEach(n => a.done[n.id] = true); save(); const cx = nextStep(); o.chal = [cx.node.id, cx.sub, cx.title];
      // a world named by a time word ("אתמול", "היום שלי") is in quotes too: never "האתגר של אתמול" or "נמשיך עם אתמול?"
      const d0 = JSON.stringify(a.done), upTo = id => { a.done = JSON.parse(d0); PATH3.slice(0, PATH3.findIndex(n => n.id === id)).forEach(n => a.done[n.id] = true); S = a; save(); };
      upTo('past-x'); o.pastChal = nextStep().title;
      upTo('myday-0'); o.dayTalk = []; a.visits = 5; for(let k = 0; k < 30; k++){ hub(); const t = (document.querySelector('.scene .say') || {}).textContent || ''; if(/נמשיך עם/.test(t)) o.dayTalk.push(t); }
      a.done = JSON.parse(d0); S = a; save();
      PATH3.slice(0, 6).forEach(n => a.done[n.id] = true); save();
      o.c = look(); const sx = nextStep(); o.storyNext = [sx.node.id, sx.sub, sx.title, sx.chips.join('')];
      runEnglish(PATH3[6]); englishFinish(L); const c2 = document.querySelector('.celebrate');
      o.storyCel = { sticker: (c2.querySelector('.sticker') || {}).textContent, small: !!c2.querySelector('.sticker.small, .sticker.sm'), chips: [...c2.querySelectorAll('.chip')].map(x => x.textContent.trim() + '|' + x.dataset.w), got: !!S.stickers['story-0'], text: c2.textContent };
      const said = [], keep = speak; speak = (t, lang) => { said.push([lang, t]); return Promise.resolve(); };
      c2.querySelector('.chip').click(); await wait(20); o.chipSaid = said.slice(); speak = keep;
      document.querySelectorAll('.overlay').forEach(x => x.remove());
      // 3. a level-3 world's lessons on the celebration: its sentences as chips
      runEnglish(PATH3[7]); englishFinish(L); o.sentChips = [...document.querySelectorAll('.celebrate .chip.s')].map(x => x.dataset.w); document.querySelectorAll('.overlay').forEach(x => x.remove());
      o.sentWant = PATH3[7].idx.map(i => PATH3[7].u.words[i].en);
      // 4. the album: every level's stickers in the road's order, a missing level-3 sticker says how to get it
      album('stickers'); o.album = { slots: document.querySelectorAll('.album .slot').length, note: document.querySelector('#pn .note').textContent, got: [...document.querySelectorAll('.album .slot.got')].map(x => x.textContent) };
      const slots = [...document.querySelectorAll('.album .slot')]; slots[50 - 7 - 8 + 1].click(); await wait(20);      // level 3's second world ("איפה זה?"): its worlds, then the 7 stories, come last
      o.albumToast = [...document.querySelectorAll('.toast')].map(t => t.textContent).pop() || '';
      slots[50 - 7 - 1].click(); await wait(20); o.albumToast3 = [...document.querySelectorAll('.toast')].map(t => t.textContent).pop() || '';      // its last world ("אתמול")
      slots[49].click(); await wait(20); o.albumToast2 = [...document.querySelectorAll('.toast')].map(t => t.textContent).pop() || '';
      o.albumText = document.getElementById('app').textContent;
      // 5. the parents' home activity: the level-3 world the child is on, its name in quotes, the level for the parents
      a.words.cat = { s:2, due:Date.now() + 864e5 }; save(); parents(a.id); o.home = ((document.getElementById('pdash') || {}).textContent || '').match(/מה לתרגל יחד בבית:[^.]*?באנגלית( · רמה \d)?/); o.home = o.home && o.home[0]; S = a;
      // 6. all of level 3 done: the journey's end, and no level after it
      PATH3.forEach(n => a.done[n.id] = true); save(); o.e = look(); o.eng2 = JSON.stringify(a.eng); o.enx = nextStep().node.id; S.flow = { n:0, k:'new', d:'', r:{} }; o.enx += nextStep().gold ? ' gold' : ' ?';
      o.eh = hubLook();
      return o; });
    const no = (t, where) => { if(/רמה|ה׳–ו׳|ד׳–|א׳–ג׳/.test(t)) fail(`K3: a level is named to the child (${where})`); };
    // 1
    if(r.cel.lvup !== '🎉 עולמות חדשים נפתחו!') fail('K3: the level-up line after level 2: ' + r.cel.lvup);
    if(r.eng !== JSON.stringify({ lv:3, sk:0, pl:1, by:'up' })) fail('K3: the level saved after level 2: ' + r.eng);
    no(r.cel.text, 'celebration'); no(r.b.text, 'map'); no(r.bh.text, 'home');
    if(r.b.worlds !== 29 || r.b.nodes !== 109 || r.b.ids !== 109 || r.b.extra) fail(`K3: after level 2 the road has ${r.b.worlds} worlds, ${r.b.nodes} stages` + (r.b.extra ? ', and a level chip or badge' : ''));
    const l3 = id => /^(iam|where|ican|thereis|doing|myday|wh|past|story)-/.test(id);
    const notDone = Object.keys(r.b.m).filter(id => !l3(id) && r.b.m[id] !== 'done');
    if(notDone.length) fail('K3: levels 1 and 2 are not all done and open: ' + notDone.map(id => id + ':' + r.b.m[id]).join(', '));
    if(r.b.m['iam-0'] !== 'cur' || Object.keys(r.b.m).filter(id => l3(id) && id !== 'iam-0').some(id => r.b.m[id] !== 'lock')) fail('K3: level 3 after the level-up: ' + JSON.stringify(Object.entries(r.b.m).slice(78, 84)));
    if(r.b.prog[21] !== 'מכאן ⬇️' || r.b.prog.slice(22).some(t => t !== 'נפתח בהמשך')) fail("K3: level 3's worlds say " + r.b.prog.slice(21).join(' | '));
    if(r.b.story.length !== 7 || r.c.story[0] !== '📜|סיפור') fail('K3: the story stages on the map: ' + r.b.story.join(', ') + ' / ' + r.c.story[0]);
    if(r.bh.door !== 'אנגלית: 78 מתוך 109 שלבים') fail('K3: the English door: ' + r.bh.door);
    if(JSON.stringify(r.bnx) !== JSON.stringify(['iam-0', 'אנגלית · מי אני?', 'מי אני? · שיעור 1', '🙋💬'])) fail('K3: the next step after level 2: ' + JSON.stringify(r.bnx));
    if(r.greet.length) fail('K3: a greeting with "??": ' + r.greet[0]);
    if(r.b.end !== 'עוד עולמות מחכים בהמשך המסע...') fail('K3: the map\'s last line on level 3: ' + r.b.end);
    // 2
    if(JSON.stringify(r.chal) !== JSON.stringify(['iam-x', 'אנגלית · מי אני?', 'האתגר "מי אני?"'])) fail('K3: the next step on a level-3 challenge: ' + JSON.stringify(r.chal));
    if(r.pastChal !== 'האתגר "אתמול"') fail('K3: the next step on the challenge of "אתמול": ' + r.pastChal);
    if(!r.dayTalk.length || r.dayTalk.some(t => !t.includes('נמשיך עם "היום שלי"?'))) fail('K3: the greeting on "היום שלי": ' + JSON.stringify(r.dayTalk.slice(0, 2)));
    if(r.c.m['story-0'] !== 'cur' || r.c.storyBg !== 'rgb(255, 233, 179)') fail('K3: the story stage on the map (current, its own colour): ' + JSON.stringify([r.c.m['story-0'], r.c.storyBg]));
    if(JSON.stringify(r.storyNext) !== JSON.stringify(['story-0', 'אנגלית · סיפור', 'החתול של מאיה', '🐱📜'])) fail('K3: the next step on a story: ' + JSON.stringify(r.storyNext));
    if(r.storyCel.sticker !== '🐱' || r.storyCel.small || !r.storyCel.got || JSON.stringify(r.storyCel.chips) !== JSON.stringify(["📜 Maya's Cat|Maya's Cat"])) fail("K3: the story's celebration: " + JSON.stringify(r.storyCel));
    if(JSON.stringify(r.chipSaid) !== JSON.stringify([['en', "Maya's Cat"]])) fail("K3: the story's chip says " + JSON.stringify(r.chipSaid));
    no(r.storyCel.text, 'story celebration');
    if(JSON.stringify(r.sentChips) !== JSON.stringify(r.sentWant) || r.sentWant.length !== 4) fail("K3: a level-3 lesson's chips: " + r.sentChips.join(' | '));
    // 4
    if(r.album.slots !== 50 || !/מתוך 50 מדבקות/.test(r.album.note) || !r.album.got.some(t => /החתול של מאיה/.test(t))) fail('K3: the album: ' + JSON.stringify(r.album));
    if(r.albumToast !== '🏆 מנצחים באתגר "איפה זה?" ומקבלים את המדבקה') fail('K3: a missing level-3 sticker says ' + r.albumToast);
    if(r.albumToast2 !== 'קוראים את הסיפור ועונים על השאלות, ומקבלים את המדבקה') fail('K3: a missing story sticker says ' + r.albumToast2);
    if(r.albumToast3 !== '🏆 מנצחים באתגר "אתמול" ומקבלים את המדבקה') fail('K3: the missing sticker of "אתמול" says ' + r.albumToast3);
    no(r.albumText, 'album');
    // 5
    if(r.home !== 'מה לתרגל יחד בבית: "מה אפשר לעשות?" באנגלית · רמה 3') fail("K3: the parents' home activity: " + r.home);
    // 6
    if(r.e.end !== 'סיימת את כל המסע! אפשר לחזור לכל שלב ולשחק שוב.' || r.e.worlds !== 29 || r.eng2 !== JSON.stringify({ lv:3, sk:0, pl:1, by:'up' }) || r.enx !== 'review gold') fail('K3: level 3 finished: ' + JSON.stringify([r.e.end, r.e.worlds, r.eng2, r.enx]));
    if(r.eh.door !== 'אנגלית: 109 מתוך 109 שלבים') fail('K3: the English door at the end: ' + r.eh.door);
  });

  /* ---------- J3 and I3. level 3: the free part of the store build, and the parents' level control ---------- */
  await check('J3. level 3 free part and parents', async () => {
    await fresh();
    const r = await p.evaluate(async () => { const keep = [window.ROBI_STORE, ENT]; window.ROBI_STORE = true; ENT = ''; const o = {};
      try{ const mk = eng => Object.assign(newProfile({ name:'x', grade:5 }), eng ? { eng } : {});
        const kids = { lv3: mk({ lv:3, sk:0, pl:1, by:'test' }), lv2: mk({ lv:2, sk:0, pl:1, by:'test' }), lv1: mk({ lv:1, sk:0, by:'new' }), far: mk({ lv:3, sk:5, pl:1, by:'parent' }) };
        for(const k in kids) o[k] = { l1: PATH.filter(n => freeStage(n, kids[k])).length, l2: PATH2.filter(n => freeStage(n, kids[k])).length, l3: PATH3.filter(n => freeStage(n, kids[k])).map(n => n.id).join() };
        o.start = PATH3[startIdx(3, kids.far)].id;
        // the road of a level-3 child in the store build
        const tips = Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks());
        const k = newProfile({ name:'רון', gender:'m', grade:5, fav:'ball', tips }); k.eng = { lv:3, sk:0, pl:1, by:'test' }; STORE.profiles = [k]; save(); enterProfile(k);
        const look = () => { englishMap(); const ws = [...document.querySelectorAll('#map section.world')];
          return { n: ws.length, prog: ws.map(w => w.querySelector('.wpr').textContent), cur: (document.querySelector('#map .wnode.cur') || { getAttribute:() => null }).getAttribute('aria-label'),
            open: document.querySelectorAll('#map .wnode:not(.lock):not(.paid)').length, paid: document.querySelectorAll('#map .wnode.paid').length }; };
        o.a = look(); o.nx = nextStep().node.id;
        runEnglish(PATH3[11]); o.paidSheet = !!document.querySelector('.paidsheet') && !L; document.querySelectorAll('.overlay').forEach(x => x.remove());
        runEnglish(PATH3[10]); o.freeOpen = !!L && L.node === PATH3[10]; L = null; document.querySelectorAll('.overlay').forEach(x => x.remove());
        PATH3.filter(n => freeStage(n)).forEach(n => S.done[n.id] = true); o.rev = (nextStep() || { node:{} }).node.id; S.flow = { n:0, k:'rev', d:'', r:{} }; o.nx2 = nextStep(); o.nx2 = o.nx2 && o.nx2.node.id;
        PATH.filter(n => freeStage(n)).forEach(n => S.done[n.id] = true); S.lastSubj = 'en';
        // all the free stages done: the due sentences come back on the card (once a day), and after that review the "free part done" button is there
        const mn = mathNext; mathNext = () => null; o.nx3 = (nextStep() || { node:{} }).node.id; S.flow = { n:0, k:'rev', d:today(), r:{} }; o.nx4 = nextStep(); hub('tour'); o.hfree = !!document.getElementById('h-free'); mathNext = mn;
      } finally{ [window.ROBI_STORE, ENT] = keep; }
      // the parents choose level 3 for a grade-4 child: saved, the map opens at level 3's start with levels 1 and 2 open, settings untouched
      const tips = Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks());
      const a = newProfile({ name:'מיה', gender:'f', grade:4, fav:'ball', tips }); a.settings = Object.assign(a.settings, { he:false, heAudio:true, rate:0.65 });
      STORE.profiles = [a]; STORE.cur = a.id; save(); enterProfile(a); const set0 = JSON.stringify(a.settings);
      const seg = () => [...document.querySelectorAll('#s-lv button')].map(x => x.textContent + (x.classList.contains('on') ? '*' : ''));
      PSEC = 'set'; parents(a.id); document.querySelector('#s-lv [data-v="3"]').click(); await wait(50);
      o.eng = JSON.stringify(a.eng); o.seg = seg(); o.note = document.getElementById('lv-note').textContent; o.set = JSON.stringify(a.settings) === set0; o.tower = !!document.getElementById('tower-again');
      S = a; englishMap(); const ws = [...document.querySelectorAll('#map section.world')];
      o.map = { worlds: ws.length, cur: document.querySelector('#map .wnode.cur').getAttribute('aria-label'), lower: ws.slice(0, 21).some(w => w.querySelector('.wnode.lock')),
        later: ws.slice(21).flatMap(w => [...w.querySelectorAll('.wnode')]).filter(x => !x.classList.contains('cur') && !x.classList.contains('lock')).length };
      hub('tour'); o.door = document.querySelector('#go-en').getAttribute('aria-label');
      // lowering to 2 keeps level 3's stages done, open and done
      PATH3.slice(0, 3).forEach(n => a.done[n.id] = true); save(); PSEC = 'set'; parents(a.id); document.querySelector('#s-lv [data-v="2"]').click(); await wait(50);
      o.eng2 = JSON.stringify(a.eng); S = a; englishMap(); const bs = [...document.querySelectorAll('#map .wnode')];
      o.map2 = { worlds: document.querySelectorAll('#map section.world').length, doneLocked: bs.filter(x => x.classList.contains('done') && x.classList.contains('lock')).length };
      return o; });
    const own = 'iam-0,iam-1,iam-x,where-0,where-1,where-x,story-0,ican-0,ican-1,ican-x,story-1';
    if(r.lv3.l3 !== own || r.lv3.l2 || r.lv3.l1 !== 11) fail('J3: the free part of a level-3 child: ' + JSON.stringify(r.lv3));
    if(r.lv2.l3 || r.lv1.l3 || r.lv2.l2 !== 11 || r.lv1.l1 !== 11) fail('J3: level-3 stages free for a child not on level 3: ' + JSON.stringify([r.lv2, r.lv1]));
    if(r.start !== 'ican-0') fail('J3: the free build starts a far level-3 start at ' + r.start);
    const free = r.a.prog.slice(0, 3).concat(r.a.prog.slice(21, 24)), paid = r.a.prog.slice(3, 21).concat(r.a.prog.slice(24));
    if(r.a.n !== 29 || free.some(t => /🔒/.test(t)) || paid.some(t => t !== '🔒 במשחק המלא')) fail('J3 road: the worlds of the free road: ' + r.a.prog.join(' | '));
    if(r.a.cur !== 'שיעור מי אני?' || r.nx !== 'iam-0') fail(`J3 road: the start is ${r.a.cur} (next step ${r.nx})`);
    if(r.a.open !== 12 || r.a.paid !== 36 + 31 + 20) fail(`J3 road: ${r.a.open} stages open (level 1's 11 and level 3's first), ${r.a.paid} of the full game (36 of level 1, 31 of level 2, 20 of level 3)`);
    if(!r.paidSheet || !r.freeOpen) fail('J3 road: the 12th stage of level 3 opened a lesson, or the 11th (the second story) did not: ' + JSON.stringify([r.paidSheet, r.freeOpen]));
    if(r.rev !== 'review') fail('J3 road: the sentences of the finished worlds are due, and the next step is ' + r.rev);
    if(r.nx2 !== 'colors-0') fail('J3 road: with the free part of level 3 done, the next step is ' + r.nx2);
    if(r.nx3 !== 'review' || r.nx4 || !r.hfree) fail('J3 road: with all the free stages done, the next step is ' + r.nx3 + ', and after that day\'s review ' + JSON.stringify(r.nx4) + (r.hfree ? '' : ', and no "free part done" button'));
    // I3
    if(r.eng !== JSON.stringify({ lv:3, sk:0, by:'parent', pl:1 }) || !r.set || !r.tower) fail('I3: level 3 chosen: ' + r.eng + (r.set ? '' : ', the settings changed') + (r.tower ? '' : ', no "tower again" button in grade 4'));
    if(JSON.stringify(r.seg) !== JSON.stringify(['רמה 1 · א׳–ג׳', 'רמה 2 · ד׳', 'רמה 3 · ה׳–ו׳*']) || r.note !== 'עכשיו: רמה 3 · ה׳–ו׳ (נבחרה כאן)') fail('I3: after choosing level 3: ' + JSON.stringify([r.seg, r.note]));
    if(r.map.worlds !== 29 || r.map.cur !== 'שיעור מי אני?' || r.map.lower || r.map.later) fail('I3: the map after choosing level 3 (levels 1 and 2 open, level 3 from its start): ' + JSON.stringify(r.map));
    if(r.door !== 'אנגלית: 0 מתוך 109 שלבים') fail('I3: the English door: ' + r.door);
    if(r.eng2 !== JSON.stringify({ lv:2, sk:0, by:'parent', pl:1 }) || r.map2.worlds !== 29 || r.map2.doneLocked) fail('I3: lowering to level 2 after level-3 stages: ' + JSON.stringify([r.eng2, r.map2]));
  });

  /* ---------- F. the review of level 2: what it found, fixed and kept fixed ---------- */
  await check('F. the review of level 2', async () => {
    await fresh();
    const tipsAll = () => Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks());
    // 1. the store build: level 2's free worlds follow the level the child plays now (the road), as the map and the parents' zone do
    const st = await p.evaluate(async tipsSrc => { const keep = [window.ROBI_STORE, ENT]; window.ROBI_STORE = true; ENT = '';
      try{ const tips = () => JSON.parse(tipsSrc), o = {}, toast = () => { const t = [...document.querySelectorAll('.toast')].pop(); return t ? t.textContent : ''; };
        // (a) level 2 opened at the end of level 1, inside its free part: the parent taps level 1 (finished). Nothing is saved, the free part stays
        const k = newProfile({ name:'רון', gender:'m', grade:4, fav:'ball', tips:tips() }); PATH.forEach(n => k.done[n.id] = true);
        k.eng = { lv:2, sk:0, by:'up', pl:1 }; PATH2.slice(0, 3).forEach(n => k.done[n.id] = true); STORE.profiles = [k]; save(); enterProfile(k);
        const before = JSON.stringify(k.eng); PSEC = 'set'; parents(k.id); document.querySelector('#s-lv [data-v="1"]').click(); await wait(50);
        o.a = { same: JSON.stringify(k.eng) === before && JSON.stringify(JSON.parse(localStorage.getItem('robi-app-v2')).profiles[0].eng) === before,
          toast: toast(), free: PATH2.filter(n => freeStage(n)).length, nx: (nextStep() || { node:{} }).node.id };
        runEnglish(PATH2[3]); o.a.lesson = !!L && L.node === PATH2[3]; L = null; document.querySelectorAll('.overlay').forEach(x => x.remove());
        // (b) no level saved and level 1 finished (progress moved from the full game): level 2's first worlds are free, it starts at school-0
        const d = newProfile({ name:'גיל', gender:'m', grade:2, fav:'ball', tips:tips() }); PATH.forEach(n => d.done[n.id] = true); STORE.profiles.push(d); save(); enterProfile(d);      // (grade 2: no tower)
        englishMap(); const cur = document.querySelector('#map .wnode.cur');
        o.b = { free: PATH2.filter(n => freeStage(n)).length, nx: (nextStep() || { node:{} }).node.id, eng: 'eng' in d, cur: cur && cur.getAttribute('aria-label'),
          paid: [...document.querySelectorAll('#map section.world')].slice(13, 16).map(w => w.querySelector('.wpr').textContent).filter(t => /🔒/.test(t)).length };
        runEnglish(PATH2[0]); o.b.lesson = !!L && L.node === PATH2[0]; L = null; document.querySelectorAll('.overlay').forEach(x => x.remove());
        return o; }
      finally{ [window.ROBI_STORE, ENT] = keep; } }, JSON.stringify(await p.evaluate(() => Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()))));
    if(!st.a.same || !/כבר הושלמה/.test(st.a.toast) || st.a.free !== 11 || st.a.nx !== 'clothes-0' || !st.a.lesson) fail('F1: store build, a finished level chosen by the parent: ' + JSON.stringify(st.a));
    if(st.b.free !== 11 || st.b.nx !== 'school-0' || st.b.eng || st.b.cur !== 'שיעור בית הספר' || st.b.paid || !st.b.lesson) fail('F1: store build, level 1 finished with no level saved: ' + JSON.stringify(st.b));

    // 2. a saved level 3 (once a level this version did not have yet; level 3 is here now) plays as level 3 and is kept, even when level 1 is
    //    finished and lessons of every level go on (fixProfile reads a level it does not know as level 1)
    const lv3 = await p.evaluate(() => { const k = newProfile({ name:'רון', gender:'m', grade:6, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
      PATH.forEach(n => k.done[n.id] = true); k.eng = { lv:3, sk:0, by:'test', pl:1, at:1765000000000 };
      const loaded = fixProfile(JSON.parse(JSON.stringify(k))); STORE.profiles = [loaded]; save(); enterProfile(loaded); const o = { road: roadLv() };
      runEnglish(PATH[0]); englishFinish(L); document.querySelectorAll('.overlay').forEach(x => x.remove());
      runEnglish(PATH2[0]); englishFinish(L); document.querySelectorAll('.overlay').forEach(x => x.remove());
      runEnglish(PATH3[0]); englishFinish(L); document.querySelectorAll('.overlay').forEach(x => x.remove()); L = null;
      o.eng = JSON.stringify(S.eng); o.saved = JSON.stringify(JSON.parse(localStorage.getItem('robi-app-v2')).profiles[0].eng); return o; });
    const want3 = JSON.stringify({ lv:3, sk:0, pl:1, by:'test', at:1765000000000 });
    if(lv3.road !== 3 || lv3.eng !== want3 || lv3.saved !== want3) fail('F2: a saved level 3 was changed by a lesson: ' + JSON.stringify(lv3));

    // 3. the football drill and teaching a creature: a child on level 1 sees level 1's pictures only (as before level 2 existed),
    //    and no two look-alike pictures are ever options together
    const pool = await p.evaluate(() => { const o = { drill1:0, teach1:0, look:0, n:0 };
      const mk = eng => { const k = Object.assign(newProfile({ name:'דן', gender:'m', grade:2, fav:'ball' }), eng ? { eng } : {}); STORE.profiles = [k]; save(); enterProfile(k); return k; };
      const l1 = new Set(ALLWORDS.slice(0, 104).map(w => w.e)), look = es => es.some((a, i) => lookalike(a, es.filter((_, j) => j !== i)));
      mk(null); ['sun', 'dog', 'cat', 'red', 'boat'].forEach(en => S.words[en] = { s:2, due:Date.now() + 864e5, up:'' });
      for(let i = 0; i < 1500; i++){ const q = drillQ('en'); if(q.opts.some(e => !l1.has(e))) o.drill1++; }
      mk(null); S.lastSubj = 'en'; ['hello', 'yes', 'no'].forEach(en => S.words[en] = { s:1, due:Date.now() + 864e5, up:'' });
      for(let i = 0; i < 800; i++) teachTries({ res:{ hello:true, yes:true, no:true } }).forEach(t => { if(t.opts && t.opts.some(e => !l1.has(e))) o.teach1++; });
      mk({ lv:2, sk:0, by:'parent', pl:1 }); S.lastSubj = 'en'; ['sun', 'sunny', 'boat', 'ship', 'book', 'notebook', 'cloudy', 'rainy', 'lamp', 'sofa'].forEach(en => S.words[en] = { s:2, due:Date.now() + 864e5, up:'' });
      for(let i = 0; i < 2000; i++){ const q = drillQ('en'); o.n++; if(look(q.opts)) o.look++; }
      for(let i = 0; i < 800; i++) teachTries({ res:{ sun:true, boat:true, book:true } }).forEach(t => { if(t.opts && look(t.opts)) o.look++; });
      return o; });
    if(pool.drill1 || pool.teach1) fail(`F3: a level-1 child saw level-2 pictures: ${pool.drill1} drills, ${pool.teach1} creature tries`);
    if(pool.look) fail(`F3: look-alike pictures together in the drill or the creature's tries: ${pool.look}`);

    // 4. look-alike pictures are never on screen together: memory boards, the yes/no picture, the options (the house and the weather);
    //    the jobs' yes/no shows a person the question's he/she fits
    const lk = await p.evaluate(() => { const o = { mem:[], yn:[], opts:[], who:0, n:0 };
      const k = newProfile({ name:'דן', gender:'m', grade:4, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
      k.eng = { lv:2, sk:0, by:'parent', pl:1 }; STORE.profiles = [k]; save(); enterProfile(k);
      const look = ws => ws.some((a, i) => lookalike(a.e, ws.filter((_, j) => j !== i).map(b => b.e)));
      for(const n of PATH2) for(let i = 0; i < 40; i++) buildItems(n).filter(it => it.t === 'memory').forEach(it => { if(look(it.words)) o.mem.push(n.id + ': ' + it.words.map(w => w.en).join(' ')); });
      ALLWORDS.forEach(w => S.words[w.en] = { s:2, due:Date.now() - 1, up:'' });
      for(let i = 0; i < 200; i++) buildItems({ id:'review', kind:'review' }).filter(it => it.t === 'memory').forEach(it => { if(look(it.words)) o.mem.push('review: ' + it.words.map(w => w.en).join(' ')); });
      const pairs = [['lamp', 'sofa'], ['sofa', 'lamp'], ['shower', 'bath'], ['bath', 'shower'], ['cloudy', 'rainy'], ['cloudy', 'stormy']];
      for(const [a, b] of pairs) for(let i = 0; i < 300; i++) if(distractors(WORDMAP.get(a), 3).some(x => x.en === b)) { o.opts.push(a + '+' + b); break; }
      const st = document.getElementById('stage') || document.body.appendChild(Object.assign(document.createElement('div'), { id:'stage' }));
      const shownOf = w => { st.innerHTML = ''; EX.yesno(st, { t:'yesno', w, yes:false }, () => {}); const e = (st.querySelector('.bigpic .pce') || st.querySelector('.bigpic')).textContent; return UNITS2.flatMap(u => u.words).find(x => x.e === e); };
      for(const en of ['cloudy', 'lamp', 'sofa', 'bath', 'shower', 'book', 'notebook']) for(let i = 0; i < 150; i++){ const s = shownOf(WORDMAP.get(en)); if(s && lookalike(s.e, [WORDMAP.get(en).e])){ o.yn.push(en + ' over ' + s.en); break; } }
      for(const w of UNITS2.find(u => u.id === 'jobs').words) for(let i = 0; i < 60; i++){ const s = shownOf(w); o.n++; if(!s || s.who !== w.who) o.who++; }
      CUE++; hush(); return o; });
    if(lk.mem.length) fail('F4: look-alike pictures in one memory board: ' + [...new Set(lk.mem)].slice(0, 6).join(' | '));
    if(lk.opts.length) fail('F4: look-alike pictures offered together: ' + lk.opts.join(', '));
    if(lk.yn.length) fail('F4: a yes/no question over a look-alike picture: ' + lk.yn.join(', '));
    if(lk.who) fail(`F4: the jobs' yes/no showed the other gender for the question's he/she ${lk.who} times of ${lk.n}`);

    // 5. the map's last line: the whole journey is done only when every stage on the road is (a stage of level 1 left: more to do)
    const end = await p.evaluate(() => { const o = {}, mk = () => { const k = newProfile({ name:'נועה', gender:'f', grade:4, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
        k.eng = { lv:2, sk:0, by:'parent', pl:1 }; STORE.profiles = [k]; save(); enterProfile(k); return k; };
      const k = mk(); PATH.slice(0, 3).forEach(n => k.done[n.id] = true); PATH2.concat(PATH3).forEach(n => k.done[n.id] = true); save();      // level 2 done: level 3 is on the road too
      englishMap(); o.some = document.querySelector('#map .mapend').textContent;
      PATH.forEach(n => k.done[n.id] = true); save(); englishMap(); o.all = document.querySelector('#map .mapend').textContent; return o; });
    if(/סיימת/.test(end.some) || !/סיימת את כל המסע/.test(end.all)) fail('F5: the map\'s last line: ' + JSON.stringify(end));

    // 6. a child from before 1.4.3 who already plays knows level 1's exercises, not level 2's: their first-time lines stay due
    const tm = await p.evaluate(() => { const o = {};
      const k = newProfile({ name:'דן', gender:'m', grade:4, fav:'ball' }); k.tips = { tour:true, gift:true }; k.total = 50; PATH.slice(0, 5).forEach(n => k.done[n.id] = true);
      STORE.profiles = [k]; save(); enterProfile(k); tourMigrate();
      o.mig = ['read', 'sound', 'spell', 'order'].filter(x => S.tips['c.' + x]); o.migL1 = ['listen', 'memory', 'yesno', 'intro'].every(x => S.tips['c.' + x]);
      const old = tourOld(); o.old = ['read', 'sound', 'spell', 'order'].filter(x => old['c.' + x]); o.oldL1 = ['listen', 'memory', 'yesno', 'intro'].every(x => old['c.' + x]);
      return o; });
    if(tm.mig.length || tm.old.length || !tm.migL1 || !tm.oldL1) fail('F6: the marks of a child from before 1.4.3: ' + JSON.stringify(tm));

    // 7. the album's stickers (every child) and the tile games' slots are their own: an album sticker is a big square with its name inside,
    //    a placed word fits its slot (320 px), and no two slots overlap
    await p.setViewportSize({ width:393, height:851 });
    const al = await p.evaluate(() => { const k = newProfile({ name:'דן', gender:'m', grade:2, fav:'ball' }); k.stickers = { hello:true, 'abc-0':true }; STORE.profiles = [k]; save(); enterProfile(k);
      album('stickers'); return [...document.querySelectorAll('.album .slot')].map(s => { const r = s.getBoundingClientRect(), n = s.querySelector('.n').getBoundingClientRect(), e = s.querySelector('.e');
        return { w: Math.round(r.width), h: Math.round(r.height), inside: n.top >= r.top - 1 && n.bottom <= r.bottom + 1, fits: e.scrollWidth <= Math.ceil(r.width) }; }); });
    const badAl = al.filter(s => s.w < 100 || Math.abs(s.w - s.h) > 2 || !s.inside || !s.fits);
    if(!al.length || badAl.length) fail('F7: the album\'s stickers at 393 px: ' + JSON.stringify(badAl.slice(0, 3)));
    await p.setViewportSize({ width:320, height:568 });
    const tl = await p.evaluate(async () => { const out = [], keepS = success; success = () => new Promise(() => {});    // the praise never ends: a lesson left here does not move the next one on
      const k = newProfile({ name:'נועה', gender:'f', grade:4, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
      k.eng = { lv:2, sk:0, by:'parent', pl:1 }; STORE.profiles = [k]; save(); enterProfile(k);
      for(const en of ['glasses', 'firefighter', 'Wednesday', 'scissors', 'sandwich', 'computer']){ const w = WORDMAP.get(en);
        runLesson(PATH2[0], [{ t:'order', w, text:frameOf(w) }, { t:'spell', w:WORDMAP.get('notebook') }], { finish:()=>{}, back:()=>{} }); await wait(30);
        const n = document.querySelectorAll('.tiles .tile[data-k]').length; for(let i = 0; i < n; i++){ document.querySelector(`.tiles .tile[data-k="${i}"]`).click(); await wait(5); }
        const sl = [...document.querySelectorAll('#stage .tslots .tslot')], rs = sl.map(s => s.getBoundingClientRect());
        out.push({ en, n: sl.length, text: sl.map(s => s.textContent).join(' '), want: frameOf(w), over: sl.filter(s => s.scrollWidth > s.clientWidth + 1).map(s => s.textContent),
          clash: rs.some((a, i) => rs.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)),
          out: rs.some(r => r.left < 0 || r.right > innerWidth) });
        CUE++; hush(); L = null; }
      success = keepS; return out; });
    tl.forEach(t => { if(!t.n || t.text !== t.want || t.over.length || t.clash || t.out) fail('F7: an order item at 320 px: ' + JSON.stringify(t)); });

    // 8. the days' pictures are Hebrew letters: on the big picture card they are dark on light, as everywhere else
    const dy = await p.evaluate(() => { const st = document.createElement('div'); st.id = 'stage'; document.getElementById('app').appendChild(st);
      const lum = c => { const [r, g, b] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
      const ratio = el => { const cs = getComputedStyle(el), a = lum(cs.color), b = lum(cs.backgroundColor); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
      const o = {}; const w = WORDMAP.get('Saturday');
      st.innerHTML = ''; EX.yesno(st, { t:'yesno', w, yes:true }, () => {}); o.yesno = ratio(st.querySelector('.bigpic'));
      st.innerHTML = ''; EX.picword(st, { t:'picword', w }, () => {}); o.picword = ratio(st.querySelector('.bigpic'));
      st.innerHTML = ''; EX.yesno(st, { t:'yesno', w:WORDMAP.get('pig'), yes:true }, () => {}); o.emoji = st.querySelector('.bigpic').className;
      st.remove(); CUE++; hush(); return o; });
    if(!(dy.yesno >= 4.5) || !(dy.picword >= 4.5)) fail('F8: a day\'s letter on the big picture card is hard to see: contrast ' + JSON.stringify(dy));
    if(dy.emoji !== 'bigpic') fail('F8: an emoji picture card changed its class: ' + dy.emoji);

    // 9. the sounds tips: the Latin words keep their place in the Hebrew line (ב-ship next to ship); the voice reads the plain line;
    //    every letter pair the group lights is explained, and the silent e has its example
    const bi = await p.evaluate(async () => { const o = { near:[], order:[], he:[], th:false, ex:false };
      const k = newProfile({ name:'דן', gender:'m', grade:4, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
      k.eng = { lv:2, sk:0, by:'parent', pl:1 }; STORE.profiles = [k]; save(); enterProfile(k);
      for(let g = 0; g < SND.length; g++){
        runLesson(PATH2.find(n => n.kind === 'snd' && n.group === g), [{ t:'intro', words:SND[g].words.slice(0, 2).map(en => WORDMAP.get(en)), snd:g, noStar:true }], { finish:()=>{}, back:()=>{} }); await wait(20);
        const b = document.querySelector('.prompt .bubble'), tip = G(SND[g].tip[0], SND[g].tip[1]);
        if(b.dataset.he !== cleanHe(tip).replace(/[⁦-⁩]/g, '') || heParts(b.dataset.he).some(x => /[⁦-⁩‎‏]/.test(x))) o.he.push(g);
        // where each piece of text is drawn
        const tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), runs = []; let t;
        while((t = tw.nextNode())){ const s = t.textContent, re = /[A-Za-z]+|ב-|כמו/g; let m;
          while((m = re.exec(s))){ const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); const rc = r.getClientRects(); if(rc.length) runs.push({ s:m[0], r:rc[0] }); } }
        runs.forEach((x, i) => { if(x.s !== 'ב-') return; const nx = runs[i + 1]; if(!nx || !/^[a-z]+$/.test(nx.s)) return;
          if(Math.abs(nx.r.top - x.r.top) < 4 && !(x.r.left >= nx.r.right - 2 && x.r.left - nx.r.right < 14)) o.near.push(g + ': ב-' + nx.s); });
        const lat = runs.filter(x => /^[A-Za-z]+$/.test(x.s));
        lat.forEach((x, i) => { const y = lat[i + 1]; if(y && Math.abs(y.r.top - x.r.top) < 4 && x.r.left < y.r.right - 2) o.order.push(g + ': ' + x.s + ' before ' + y.s); });
        CUE++; hush(); L = null;
      }
      o.th = SND.find(s => s.name.includes('th')).tip.every(t => /\bth\b/.test(t));
      const se = SND.find(s => s.name.includes('e השקטה')); o.ex = se.tip.every(t => se.words.some(w => new RegExp('\\b' + w + '\\b').test(t)));
      return o; });
    if(bi.near.length || bi.order.length) fail('F9: the sounds tips draw their Latin words out of place: ' + bi.near.concat(bi.order).join(', '));
    if(bi.he.length) fail('F9: a sounds tip is not read as its plain line (groups ' + bi.he.join() + ')');
    if(!bi.th) fail('F9: the sh · ch · th tip does not say what th sounds like');
    if(!bi.ex) fail('F9: the silent-e tip has no example word');

    // 10. finishing a level says "עולמות חדשים נפתחו!" after "You did it!" (Hebrew instructions on); and the Hebrew collector lists it
    const up = await p.evaluate(async () => { const o = {}, sp0 = speak, hv = heVoice;
      try{ heVoice = heVoice || { name:'FakeHebrew', lang:'he-IL' }; window.__said = []; speak = (t, lang) => { __said.push([lang, t]); return Promise.resolve(lang === 'he' ? true : undefined); };
        for(const heAudio of [true, false]){
          const k = newProfile({ name:'דן', gender:'m', grade:3, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
          k.settings.heAudio = heAudio; PATH.slice(0, 46).forEach(n => k.done[n.id] = true); STORE.profiles = [k]; save(); enterProfile(k); __said.length = 0;
          runEnglish(PATH[46]); englishFinish(L); await wait(3500);
          o[heAudio ? 'on' : 'off'] = __said.map(x => x[0] + ':' + x[1]); document.querySelectorAll('.overlay').forEach(x => x.remove()); L = null; }
      } finally { speak = sp0; heVoice = hv; }
      return o; });
    const iy = up.on.indexOf('en:You did it!'), iu = up.on.indexOf('he:עולמות חדשים נפתחו!');
    if(!(iy >= 0 && iu > iy)) fail('F10: the level-up line is not said after "You did it!": ' + JSON.stringify(up.on));
    if(up.off.some(x => /^he:/.test(x))) fail('F10: with Hebrew instructions off, Hebrew was said at the level-up: ' + JSON.stringify(up.off));
    if(!heListAll().has('עולמות חדשים נפתחו!')) fail('F10: the Hebrew collector does not list the level-up line');

    // 11. the first-time spell line puts no hand over the picture to spell; a miss's toast does not cover the tiles (320 x 568)
    const sp = await p.evaluate(async () => { const o = {};
      const k = newProfile({ name:'דן', gender:'m', grade:4, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
      delete k.tips['c.spell']; k.eng = { lv:2, sk:0, by:'parent', pl:1 }; STORE.profiles = [k]; save(); enterProfile(k);
      runLesson(PATH2[0], [{ t:'spell', w:WORDMAP.get('pencil') }, { t:'order', w:WORDMAP.get('firefighter'), text:frameOf(WORDMAP.get('firefighter')) }], { finish:()=>{}, back:()=>{} }); await wait(50);
      o.hand = !!document.querySelector('.tilehead .coach-pt, .tilehead.coach-pt');      // the hand beside the speaker sits on the picture next to it
      CUE++; hush(); L = null;
      runLesson(PATH2[0], [{ t:'order', w:WORDMAP.get('firefighter'), text:frameOf(WORDMAP.get('firefighter')) }, { t:'spell', w:WORDMAP.get('pencil') }], { finish:()=>{}, back:()=>{} }); await wait(50);
      const ts = [...document.querySelectorAll('.tiles .tile')], k0 = ts.find(b => b.dataset.k === '0'); ts.find(b => b.textContent !== k0.textContent).click(); await wait(500);
      const cover = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const tr = document.querySelector('.tiles').getBoundingClientRect(), to = document.querySelector('.toast.show'); o.toast = !!to;
      o.covers = to ? cover(to.getBoundingClientRect(), tr) || cover(to.getBoundingClientRect(), (document.querySelector('#stage .tslots') || document.querySelector('#stage .slots')).getBoundingClientRect()) : false;
      CUE++; hush(); L = null; return o; });
    if(sp.hand) fail('F11: the first-time spell line puts the hand over the picture');
    if(!sp.toast || sp.covers) fail('F11: after a miss in a tile game, the toast ' + (sp.toast ? 'covers the tiles at 320 x 568' : 'did not show'));
    await p.setViewportSize({ width:360, height:740 });

    // 12. a sentence to build: its tiles do not give away the first and last word (no capital but I, Robi and the days; no full stop),
    //     and the built sentence shows them; the order prompt is the same words for a boy and a girl (the voice blurred בנה and בני)
    const od = await p.evaluate(async () => { const o = { tiles:[], built:[], gen:null }, keepS = success; success = () => new Promise(() => {});
      const k = newProfile({ name:'דן', gender:'m', grade:4, fav:'ball', tips:Object.assign({ tour:true, gift:true, cele:true, v143:true }, coachMarks()) });
      k.eng = { lv:2, sk:0, by:'parent', pl:1 }; STORE.profiles = [k]; save(); enterProfile(k);
      for(const w of UNITS2.flatMap(u => u.words)){ const text = frameOf(w);
        runLesson(PATH2[0], [{ t:'order', w, text }, { t:'spell', w:WORDMAP.get('pencil') }], { finish:()=>{}, back:()=>{} }); await wait(5);
        const ts = [...document.querySelectorAll('.tiles .tile')].map(b => b.textContent);
        ts.forEach(t => { if(/[.?!]$/.test(t) || (/^[A-Z]/.test(t) && !/^(I|Robi|[A-Z][a-z]+day)$/.test(t))) o.tiles.push(w.en + ': ' + t); });
        const n = ts.length; for(let i = 0; i < n; i++) document.querySelector(`.tiles .tile[data-k="${i}"]`).click();
        const got = [...document.querySelectorAll('#stage .tslots .tslot')].map(s => s.textContent).join(' '); if(got !== text) o.built.push(w.en + ': ' + got);
        CUE++; hush(); L = null; }
      const he = g => { S.gender = g; runLesson(PATH2[0], [{ t:'order', w:WORDMAP.get('pen'), text:frameOf(WORDMAP.get('pen')) }, { t:'spell', w:WORDMAP.get('pencil') }], { finish:()=>{}, back:()=>{} });
        const t = document.querySelector('.prompt .bubble').dataset.he; CUE++; hush(); L = null; return t; };
      o.gen = [he('m'), he('f')]; S.gender = 'm';
      const C = g => { S.gender = g; const c = coachLines().order; return typeof c === 'string' ? c : c.sp || c.t; }; o.coach = [C('m'), C('f')]; S.gender = 'm';
      success = keepS; return o; });
    if(od.tiles.length) fail('F12: order tiles that give away their place: ' + od.tiles.slice(0, 6).join(' | '));
    if(od.built.length) fail('F12: a built sentence is not the sentence: ' + od.built.slice(0, 4).join(' | '));
    if(od.gen[0] !== od.gen[1] || od.coach.some(t => /(^|\s)ו?(בנה|בני)(\s|$)/.test(t))) fail('F12: the order prompt or its first-time line: ' + JSON.stringify([od.gen, od.coach]));

    // 13. the content: the sounds' oo group has only the long oo, the scarf is worn, and the Hebrew spellings of the sounds follow the US voice
    const ct = await p.evaluate(() => ({ oo: SND.find(s => /ee/.test(s.face)).words, scarf: frameHe(WORDMAP.get('scarf')),
      tr: ['bath', 'glasses', 'Tuesday', 'doctor', 'pilot', 'tractor', 'banana', 'lion', 'boat'].map(en => WORDMAP.get(en).tr) }));
    if(ct.oo.some(en => ['book', 'cook', 'foot', 'good', 'look'].includes(en))) fail('F13: the long-oo group has a short oo word: ' + ct.oo.join(', '));
    if(ct.scarf !== 'רובי עוטה צעיף.') fail('F13: the scarf\'s sentence: ' + ct.scarf);
    if(JSON.stringify(ct.tr) !== JSON.stringify(['בֶּת׳', 'גְלֶסֶז', 'טוּזְדֵיי', 'דָקְטֶר', 'פַּיילֶט', 'טְרֶקְטֶר', 'בֶּנֶנָה', 'לַייֶן', 'בּוֹאוּט'])) fail('F13: the transliterations: ' + ct.tr.join(', '));

    // 14. the Hebrew-letter pronunciation (a parent's setting) shows on a new word of level 1 only: never in a sounds stage (cat and bed would both read as
    // one vowel) nor in levels 2 and 3; and no foil of a sounds word is another word that sounds the same (sun and son)
    const tr = await p.evaluate(() => { const keepS = S, o = {}; S = newProfile({ name:'ת', grade:4 }); S.settings.tr = true; S.settings.heAudio = false;
      const show = (node, w) => { runLesson(node, [{ t:'intro', words:[w], noStar:true }], { finish:()=>{}, back:()=>{} }); const t = document.querySelector('#stage .tr'); CUE++; hush(); L = null; return t ? t.textContent : null; };
      o.l1 = show(PATH[0], UNITS[2].words[1]); o.l2 = show(PATH2[0], UNITS2[0].words[0]);
      o.snd = SND.flatMap((g, i) => { const it = buildItems(PATH2.find(n => n.kind === 'snd' && n.group === i))[0]; runLesson(PATH2.find(n => n.kind === 'snd' && n.group === i), [it], { finish:()=>{}, back:()=>{} }); const t = document.querySelector('#stage .tr'); CUE++; hush(); L = null; return t ? [g.name] : []; });
      S = keepS; o.same = (FOILS.sun || []).filter(f => f === 'son');
      o.vowel = ['sun', 'map', 'hen', 'web'].map(en => en + ':' + FOILS[en].join()); return o; });
    if(tr.l1 !== 'אומרים: קֶט' || tr.l2 !== null || tr.snd.length) fail('F14: how a word is said in Hebrew letters: ' + JSON.stringify(tr));
    if(tr.same.length || tr.vowel.join(' ') !== 'sun:sin,soon map:mop,mat hen:hand,hem web:wed,wig') fail('F14: the foils: ' + JSON.stringify([tr.same, tr.vowel]));
  });

  await browser.close();
  if(errs.length){ console.log('ERRORS:\n  ' + errs.join('\n  ')); process.exit(1); }
  console.log('english levels ok');
})().catch(e => { console.log('ERRORS:\n  ' + e.stack); process.exit(1); });
