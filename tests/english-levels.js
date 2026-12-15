/* English levels (docs/english-levels-plan.md, section 16). Level 2 is in (its worlds, sounds and new kinds of exercise); a player with
   no English level plays exactly as before:
   A. level 1 is frozen: its worlds, path and words equal the snapshot taken before the work (english-l1.snapshot.json), level 2's 78
      words come after them, and every world lookup goes through unitOf
   B. level 2's data: words and pictures unique, the sounds groups and their foils, the road's 31 stages, the sentence frames (English and
      Hebrew, boy and girl), the new question forms, and level 1's questions unchanged; look-alike pictures never side by side
   C. saved players with no English level (grades 1-6) get none: same settings, next stage, "ממשיכים במסע", home door, parents' home
      activity; the parents' reset adds none (and keeps one that is there); the free part is still 11 of 47 stages
   D. a saved or pasted English level is checked: a bad record is cleaned or dropped, a good one is kept as it is, and no record
      can make the check throw (that would drop every player on the device)
   M. the map with a start point: a letter stage that comes back never locks a stage that was open, and done stages stay open
   R. the lesson runner's new seams (one-try questions, the after hook, a fixed progress length) work, and change nothing without them
   H. level 2's exercises (read, sound, spell, order, a word's sentence in listen, two look-alike words): right, wrong then right, one try;
      then every level-2 stage played to its end through runEnglish (a fake clock), what it stores, and every line it says (English and
      Hebrew) is one the voice collectors list (tools/voice/phrases.js, tools/voice/he/collect-he.js), so the recordings can cover it
   J. the free part of the store build: 11 of level 2's 31 stages on the child's own level 2, none on another level; level 1's 11 for all
   Usage: node english-levels.js   ("english levels ok" at the end) */
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROBI = path.join(__dirname, '..', 'robi'), GAME = 'file://' + path.join(ROBI, 'index.html');
const SNAP = JSON.parse(fs.readFileSync(path.join(__dirname, 'english-l1.snapshot.json'), 'utf8'));
const errs = [], fail = m => errs.push(m);

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport:{ width:360, height:740 }, deviceScaleFactor:1, isMobile:true, hasTouch:true });
  await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
    const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => []; ss.speak = u => setTimeout(() => u.onend && u.onend(), 10); ss.cancel = () => {}; } });
  const p = await ctx.newPage();
  p.on('pageerror', e => fail('pageerror: ' + e.message));
  p.on('console', m => { if(m.type()==='error' && !/Fetch API cannot load file:.*\/voice\//.test(m.text()) && !/\/voice\/he\.js$/.test(m.location().url)) fail('console: ' + m.text()); });
  const check = async (what, f) => { try{ await f(); }catch(e){ fail(`${what}: stopped: ${e.message.split('\n')[0]}`); } };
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
    const files = fs.readdirSync(ROBI).filter(f => f.endsWith('.js')).map(f => path.join(ROBI, f)).concat(path.join(__dirname, '..', 'tools', 'voice', 'phrases.js'));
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
          next: nx && nx.node.id, wantNext: PATH[i].id, title: nx && nx.title, door: door && door.querySelector('small').textContent, ring: door && door.querySelector('.dn').textContent,
          doneN: PATH.filter(n => S.done[n.id]).length, home: pd.includes(home), lvl: enLevel(), extra: !!document.querySelector('.lvchips, .placecard, .lvbadge') };
        englishMap(); r.mapExtra = !!document.querySelector('.lvchips, .placecard, .lvbadge'); hub();
        return r; }, b.id);
      const g = 'C grade ' + b.grade + ': ';
      if(r.eng || r.saved) fail(g + 'an English level appeared');
      if(r.settings !== b.settings) fail(g + 'settings changed: ' + r.settings + ' (was ' + b.settings + ')');
      if(r.ci !== r.want) fail(g + `currentIndex ${r.ci}, the first stage not done is ${r.want}`);
      if(r.next !== r.wantNext) fail(g + `the next step is ${r.next}, not ${r.wantNext}`);
      if(r.door !== '13 עולמות') fail(g + 'the English door says ' + r.door);
      if(r.ring !== `${r.doneN} מתוך 47`) fail(g + 'the English ring says ' + r.ring);
      if(r.lvl !== 1) fail(g + 'level ' + r.lvl);
      if(!r.home) fail(g + "the parents' home activity is not the first world not finished");
      if(r.extra || r.mapExtra) fail(g + 'a level chip, card or badge is shown');
    }
    // "ממשיכים במסע" names the world as before
    const talk = await p.evaluate(() => { S = STORE.profiles[0]; S.done = { 'hello-0':true }; const nx = nextStep(); return nx.title; });
    if(talk !== 'שלום! · שיעור 2') fail('C: the next-step card title is ' + talk);
    // the parents' reset: no level appears; a level that is there stays
    const rs = await p.evaluate(() => { const q = STORE.profiles[2]; S = q; parents(q.id);
      document.getElementById('reset').click(); document.getElementById('yes').click();
      const a = STORE.profiles.find(x => x.id === q.id), r = { none: !('eng' in a), done: Object.keys(a.done).length, saved: /"eng"/.test(localStorage.getItem('robi-app-v2')) };
      const b = STORE.profiles[3]; b.eng = { lv:2, sk:3, pl:1, by:'test', at:1700000000000, f:[3,3,1] }; save(); parents(b.id);
      document.getElementById('reset').click(); document.getElementById('yes').click();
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
    // the tower's seams (node.place, it.pl): the pick is final, nothing is green or red, no correction round, no powers or gold;
    // after() hears every answer; the bar's length is node.total
    const r = await p.evaluate(async () => { const W = UNITS[2].words, log = [], said = [], keep = speak; speak = (t, lang) => { if(lang === 'en') said.push(t); return Promise.resolve(); };
      let fin = null; GOLD_NEXT = true;      // a gold stage was asked for: the tower still has none
      runLesson({ id:'t-once', kind:'test', total:8, place:true }, [{ t:'listen', w:W[0], n:3, prefer:W, pl:1, noStar:true }, { t:'listen', w:W[1], n:3, prefer:W, pl:1, noStar:true }],
        { finish: L => { fin = { missed:L.missed.length, items:L.items.length }; }, back: () => {}, after: (it, ok) => log.push([it.w.en, ok]) });
      const bar = () => document.getElementById('fill').style.width;
      const b0 = bar(), pw = document.getElementById('pwbar').innerHTML, gold = L.gold; said.length = 0;
      // right or wrong is looked for on the picked button itself, before the next question replaces it (450 ms)
      const shown = () => !!document.querySelector('.choice.wrong, .choice.right, .choice.hint');
      [...document.querySelectorAll('.choice')].find(b => b._o !== W[0]).click(); let wrongShown = shown(); await wait(250); wrongShown = wrongShown || shown();
      await wait(450); const b1 = bar(), saidOnPick = said.slice();
      const right = [...document.querySelectorAll('.choice')].find(b => b._o === W[1]); right.click(); const picked = right.classList.contains('picked'); await wait(700);
      speak = keep; return { log, fin, b0, b1, wrongShown, saidOnPick, picked, pw, gold }; });
    if(JSON.stringify(r.log) !== JSON.stringify([[ 'dog', false ], [ 'cat', true ]])) fail('R: after() heard ' + JSON.stringify(r.log));
    if(!r.fin || r.fin.missed || r.fin.items !== 2) fail('R: one-try lesson ended with ' + JSON.stringify(r.fin));
    if(r.b0 !== '0%' || r.b1 !== '13%') fail(`R: the bar with total 8: ${r.b0}, ${r.b1}`);
    if(r.pw || r.gold) fail('R: powers or gold in the tower: ' + JSON.stringify([r.pw, r.gold]));
    if(r.wrongShown || !r.picked) fail('R: a one-try pick showed right or wrong, or was not marked as picked');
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

  await browser.close();
  if(errs.length){ console.log('ERRORS:\n  ' + errs.join('\n  ')); process.exit(1); }
  console.log('english levels ok');
})().catch(e => { console.log('ERRORS:\n  ' + e.stack); process.exit(1); });
