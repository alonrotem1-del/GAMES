/* Robi's tour (robi/tour.js): the first-time tour over the home screen and its exact lines, boy and girl; skip, Back and the "?";
   reading aloud (grades 1-3 by themselves, the others on 🔊, nothing without a Hebrew voice); the gift pack after the first lesson;
   the one offer to children who already play; the one-time tips (team, ready team, slime, pet egg, creature home) and the ⚽ badge; the marks in S.tips
   through a transfer code, a pasted junk value, a reset and the parents' replay; every step at seven screen sizes (two of them a phone on its side);
   the store build and the Android status bar; a tap on a tip that covers a button; a second child's first line not cut by "Hello!";
   the "?" off the greeting; and a check of every line (no money, no parents, no hurry, no name, no "לך").   Usage: node tour.js   ("tour ok" at the end) */
const path = require('path'), fs = require('fs'), os = require('os');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROBI = path.join(__dirname, '..', 'robi'), GAME = 'file://' + path.join(ROBI, 'index.html');
const OUT = path.join(__dirname, 'out', 'tour'); fs.mkdirSync(OUT, { recursive:true });
const errs = [], fail = m => errs.push(m);
const ALL_TIPS = { tour:true, gift:true, team:true, match5:true, slime:true };
/* the lines as the spec has them (boy / girl) */
const STEPS = g => [
  'נעים להכיר, אני רובי! בכל שיעור אוספים כוכבים, והם נשמרים פה, למעלה.',
  'בכוכבים פותחים חבילות קלפים. בכל חבילה שלושה קלפים: כדורגל, סקווישים, חייזרים ועוד!',
  'בקלפים יש גם קבוצת כדורגל. כשיש בה חמישה שחקנים, הקבוצה משחקת נגד החייזרים, פעם ביום, וכל משחק נותן עוד כוכבים!',
  'ופה מעבדת הסליים! מותחים את הסליים, ובכוכבים מוסיפים צבעים ונצנצים.',
  'יש עוד: חיה שבוקעת מביצה, בגדים בשבילי, וחללית לקשט. הכול בכוכבים מהשיעורים!',
  `${g==='f' ? 'מוכנה' : 'מוכן'}? לוחצים פה ומתחילים את השיעור הראשון. יאללה!` ];
const TEAM = {
  0: 'זאת קבוצת הכדורגל. שחקנים מגיעים מחבילות הכדורגל. כשיש חמישה שחקנים, הכפתור הזה נדלק, והקבוצה משחקת נגד החייזרים!',
  3: 'כשיש חמישה שחקנים, הכפתור הזה נדלק, והקבוצה משחקת נגד החייזרים! עוד שני שחקנים, וזה קורה!',
  4: 'כשיש חמישה שחקנים, הכפתור הזה נדלק, והקבוצה משחקת נגד החייזרים! עוד שחקן אחד, וזה קורה!',
  5: 'יש מספיק שחקנים! לוחצים פה, והקבוצה משחקת נגד החייזרים. משחק אחד בכל יום, וכל משחק נותן כוכבים, גם הפסד!',
  played: 'היום הקבוצה כבר שיחקה. מחר הכפתור יידלק שוב!' };
const MATCH5 = 'הקבוצה מוכנה! יש מספיק שחקנים כדי לשחק נגד החייזרים. לוחצים על הקבוצה!';
const OFFER = 'יש לי משהו חדש להראות: איך הקבוצה משחקת נגד החייזרים, ועוד כמה דברים. זה קצר!';
const GIFT = 'מתנה ממני: חבילת קלפים! לוחצים על הכפתור הצהוב כדי לפתוח.';

(async () => {
  const browser = await chromium.launch();
  /* a fresh device; voice: a Hebrew voice (lines are recorded in __spoken) or none; store: the store build's flag */
  const mk = async (o = {}) => {
    const vp = o.vp || { width:390, height:844 };
    const ctx = await browser.newContext({ viewport:vp, deviceScaleFactor:1, isMobile:vp.width < 700, hasTouch:true });
    await ctx.addInitScript(([voice, store]) => {
      if(store) window.ROBI_STORE = true;
      window.__spoken = []; window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
      const ss = window.speechSynthesis;
      if(ss){ ss.getVoices = () => voice ? [{name:'Carmit', lang:'he-IL'}, {name:'Samantha', lang:'en-US'}] : [];
        ss.speak = u => { window.__spoken.push(u.lang + ': ' + u.text); setTimeout(() => u.onend && u.onend(), 15); }; ss.cancel = () => {}; }
    }, [o.voice !== false, !!o.store]);
    const p = await ctx.newPage();
    p.on('pageerror', e => fail('pageerror: ' + e.message));
    p.on('console', m => { if(m.type()==='error' && !/Fetch API cannot load file:.*\/voice\//.test(m.text())) fail('console: ' + m.text()); });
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

  // (a) a boy in grade 1, made in the form: the tour, its six lines read aloud, then the first lesson; never again after a reload
  await check('(a) new boy', async () => {
    const p = await mk();
    await form(p, { name:'דני', gender:'m', grade:1 });
    if(!await p.$('.tour')) return fail('(a) no tour for a new child');
    for(let k = 1; k <= 6; k++){ await p.screenshot({ path:path.join(OUT, `boy-step${k}.png`) }); if(k < 6) await next(p); }
    const last = await p.textContent('.tour-next');
    if(!last.includes('מתחילים')) fail('(a) the last button is not "מתחילים": ' + last);
    const said = await he(p);
    if(JSON.stringify(said) !== JSON.stringify(STEPS('m'))) fail('(a) the lines read aloud are not the table:\n' + said.join('\n'));
    if(said.some(s => s.includes('דני'))) fail("(a) a line has the child's name");
    await p.click('.tour-next'); await p.waitForTimeout(400);
    const st = await p.evaluate(() => ({ L:!!L, tour:S.tips.tour, gone:!document.querySelector('.tour') }));
    if(!st.L || st.tour !== true || !st.gone) fail('(a) "מתחילים" did not close the tour and start the first lesson: ' + JSON.stringify(st));
    await p.reload(); await p.waitForTimeout(250); await p.click('.pbtn'); await p.waitForSelector('.hub'); await p.waitForTimeout(300);
    if(await p.$('.tour')) fail('(a) the tour came back after a reload');
    await p.context().close();
  });

  // (b) a girl: her words, and none of the boy's
  await check('(b) new girl', async () => {
    const p = await mk();
    await form(p, { name:'נועה', gender:'f', grade:2 });
    for(let k = 1; k < 6; k++) await next(p);
    const said = await he(p);
    if(JSON.stringify(said) !== JSON.stringify(STEPS('f'))) fail('(b) the girl\'s lines are not the table:\n' + said.join('\n'));
    const all = await p.evaluate(() => { const W = tourLines(); return Object.values(W).flatMap(v => typeof v === 'function' ? [1,2,3,4].map(v) : [v]); });
    const boy = all.filter(t => /(^|[\s,])(מוכן|בוא|משוך)(?=[\s?!.,]|$)/.test(t));
    if(boy.length) fail('(b) boy words in a girl\'s lines: ' + boy.join(' | '));
    if(!all.some(t => t.includes('מוכנה?')) || !all.some(t => t.startsWith('בואי')) || !all.some(t => t.startsWith('משכי'))) fail('(b) the girl\'s words are missing');
    await p.context().close();
  });

  // (c) skip on step 1; (g) tourClose(), as the Android back button calls it; the "?" replays it
  await check('(c) skip, (g) close, the "?"', async () => {
    const p = await mk({ voice:false });
    await form(p, { grade:3 });
    await p.click('.tour-skip'); await p.waitForTimeout(200);
    const s = await p.evaluate(() => ({ tour:!!document.querySelector('.tour'), mark:S.tips.tour, L:!!L }));
    if(s.tour || s.mark !== true || s.L) fail('(c) skip did not just close the tour: ' + JSON.stringify(s));
    await p.click('#go-ma'); await p.waitForSelector('#map');
    await p.click('#back'); await p.waitForSelector('.hub');
    if(await p.$('.tour')) fail('(c) the skipped tour came back');
    // the "?": the whole tour again, in its "again" words, and its last button only closes
    const q = await p.$eval('#h-tour', b => { const r = b.getBoundingClientRect(); return [r.width, r.height]; });
    if(q[0] < 44 || q[1] < 44) fail('(c) the "?" is smaller than 44px: ' + q);
    await p.click('#h-tour'); await p.waitForSelector('.tour');
    const r1 = await p.textContent('.tour-line');
    if(!r1.startsWith('בוא נעשה סיור!')) fail('(c) the replay does not start with "בוא נעשה סיור!": ' + r1);
    for(let k = 1; k < 6; k++) await next(p);
    if((await p.textContent('.tour-next')).trim() !== 'הבנתי 👍') fail('(c) the replay\'s last button is not "הבנתי 👍"');
    await p.click('.tour-next'); await p.waitForTimeout(200);
    if(await p.evaluate(() => !!L || !!document.querySelector('.tour') || !document.querySelector('.hub'))) fail('(c) "הבנתי" in the replay did more than close');
    // (g)
    await p.click('#h-tour'); await p.waitForSelector('.tour');
    const g = await p.evaluate(() => { const a = tourClose(), b = tourClose(); return { a, b, tour:!!document.querySelector('.tour'), mark:S.tips.tour }; });
    if(!g.a || g.b || g.tour || g.mark !== true) fail('(g) tourClose() did not close the tour once: ' + JSON.stringify(g));
    const t = await p.evaluate(() => { delete S.tips.team; teamScreen(); const shown = !!document.querySelector('.tour-tip'); return { shown, closed:tourClose(), left:!!document.querySelector('.tour-tip, .tour-glow') }; });
    if(!t.shown || !t.closed || t.left) fail('(g) tourClose() did not close a tip: ' + JSON.stringify(t));
    await p.context().close();
  });

  // (d) grade 5: nothing read aloud until 🔊; with no Hebrew voice, no 🔊 and the tour still works
  await check('(d) grade 5', async () => {
    let p = await mk();
    await form(p, { grade:5 }); await p.waitForTimeout(300);
    if((await he(p)).length) fail('(d) grade 5 heard a line without tapping 🔊');
    await p.click('.tour-spk');
    if(JSON.stringify(await he(p)) !== JSON.stringify(STEPS('m').slice(0, 1))) fail('(d) 🔊 did not read the line: ' + (await he(p)).join(' | '));
    await p.context().close();
    p = await mk({ voice:false });
    await form(p, { grade:1 });
    if(await p.isVisible('.tour-spk')) fail('(d) 🔊 shows with no Hebrew voice');
    for(let k = 1; k <= 6; k++) await next(p);
    if(!await p.evaluate(() => !!L)) fail('(d) with no voice, the tour did not reach the first lesson');
    await p.context().close();
  });

  // (e) players from before the tour
  await check('(e) players from before', async () => {
    const old = { name:'אורי', grade:2, stars:80, total:200, fav:'ball', visits:7, cards:{'fb-messi':1, c10:1}, pet:{type:'fox', xp:12, name:'שועלי'}, done:{'hello-0':true} };
    let p = await mk();
    await saved(p, Object.assign({}, old, { owned:{ color:['blue'], hat:['none'], face:['none'], ship:['plant'], view:['earth'] } }));
    if(await p.$('.tour') || !await p.$('.tour-offer')) fail('(e) a player with progress did not get the offer (and only the offer)');
    else if((await p.textContent('.tour-offer .tour-line')) !== OFFER) fail('(e) the offer line is wrong');
    if(!(await he(p)).includes(OFFER)) fail('(e) the offer was not read aloud (grade 2)');
    const t = await p.evaluate(() => S.tips);
    if(!t || !t.tour || !t.gift || t.team || t.match5 || t.slime || t.crea) fail('(e) the offer marks are wrong: ' + JSON.stringify(t));
    await p.click('.tour-no'); await p.waitForTimeout(200);
    await p.evaluate(() => hub()); await p.waitForTimeout(200);
    if(await p.$('.tour-offer, .tour')) fail('(e) "לא, תודה" did not end it');
    await p.reload(); await p.waitForTimeout(250); await p.click('.pbtn'); await p.waitForSelector('.hub'); await p.waitForTimeout(200);
    if(await p.$('.tour-offer, .tour')) fail('(e) the offer came back after a reload');
    // "יאללה": cards, no match yet, never in the slime lab, a pet and a ship: the match, the slime, the end
    await p.evaluate(() => { delete S.tips; hub(); });
    await p.waitForSelector('.tour-offer'); await p.click('.tour-yes'); await p.waitForSelector('.tour');
    if(await ids(p) !== 'match,slime,go') fail('(e) the short tour is not match, slime, go: ' + await ids(p));
    await next(p); await next(p);
    if((await p.textContent('.tour-next')).trim() !== 'הבנתי 👍' || (await p.textContent('.tour-line')) !== 'לוחצים פה וממשיכים במסע. יאללה!') fail('(e) the short tour does not end with "ממשיכים" and "הבנתי"');
    await next(p);
    if(await p.evaluate(() => !!L || !!document.querySelector('.tour'))) fail('(e) the short tour\'s last button did more than close');
    // a player from before with a match played, the slime lab open, no cards: their marks; "יאללה" shows the cards and the end
    await p.evaluate(() => { delete S.tips; S.cards = {}; S.matchDay = '2026-01-02'; S.slime = {}; S.crea = { [CREA[0].id]:1 }; hub(); });
    await p.waitForSelector('.tour-offer');
    const t2 = await p.evaluate(() => S.tips);
    if(!t2.team || !t2.match5 || !t2.slime || !t2.gift || !t2.crea) fail('(e) the offer marks for a player who used everything: ' + JSON.stringify(t2));
    await p.click('.tour-yes'); await p.waitForSelector('.tour');
    if(await ids(p) !== 'cards,go') fail('(e) the short tour for a player with no cards: ' + await ids(p));
    await p.context().close();
    // a player from before with nothing played: as a new child (the whole tour, and the gift later)
    p = await mk();
    await saved(p, { name:'טל', grade:1, fav:'squish', visits:2 });
    if(await ids(p) !== 'hello,cards,match,slime,more,go') fail('(e) a player with nothing played did not get the whole tour: ' + await ids(p));
    if((await p.textContent('.tour-line')) !== STEPS('m')[0]) fail('(e) ... in its first-time words');
    if(JSON.stringify(await p.evaluate(() => S.tips)) !== '{"tour":true}') fail('(e) its marks: ' + JSON.stringify(await p.evaluate(() => S.tips)));
    await p.context().close();
  });

  // (f) no favourite: the favourite is asked alone; the tour comes on the next home screen
  await check('(f) no favourite', async () => {
    const p = await mk();
    await saved(p, { name:'רון', grade:2, tips:{} });
    if(!await p.$('.favgrid') || await p.$('.tour')) fail('(f) the favourite and the tour came together');
    await p.click('.favgrid [data-v="space"]'); await p.waitForTimeout(200);
    if(await p.$('.tour')) fail('(f) the tour opened over the favourite\'s toast');
    await p.evaluate(() => hub()); await p.waitForTimeout(200);
    if(!await p.$('.tour')) fail('(f) the tour did not come on the next home screen');
    await p.context().close();
  });

  // (h) the gift: a free pack after the first lesson ("ממשיכים" opens it too, and an opened one is not given twice); none after the second;
  // a lesson that gives its own pack keeps the gift for later
  await check('(h) gift', async () => {
    let p = await mk();
    await form(p, { grade:1 });
    for(let k = 1; k <= 6; k++) await next(p);
    await p.evaluate(() => L.hooks.finish(L)); await p.waitForSelector('.celebrate');
    if(!await p.$('#pk')) fail('(h) the first lesson has no gift pack');
    await p.waitForTimeout(2500);
    if(!(await he(p)).includes(GIFT)) fail('(h) Robi did not say the gift line (grade 1)');
    await p.click('#cont'); await p.waitForTimeout(300);
    if(!await p.$('.overlay [data-s]')) fail('(h) "ממשיכים" did not open the gift pack');
    else { await p.click('.overlay [data-s="ball"]'); for(let i = 0; i < 3; i++) await p.locator('.flipc').nth(i).click(); await p.click('#pok'); }
    await p.waitForSelector('#map');
    const n1 = await p.evaluate(() => ({ cards:Object.values(S.cards).reduce((a, b) => a + b, 0), gift:S.tips.gift }));
    if(n1.cards !== 3 || n1.gift !== true) fail('(h) after the gift: ' + JSON.stringify(n1));
    await p.evaluate(() => { runEnglish(PATH[1]); L.hooks.finish(L); }); await p.waitForSelector('.celebrate');
    if(await p.$('#pk')) fail('(h) the second lesson gave a gift pack too');
    await p.context().close();
    // "ממשיכים" tapped before Robi speaks: the pack is already open, so he does not ask for the yellow button
    p = await mk();
    await form(p, { grade:1 });
    for(let k = 1; k <= 6; k++) await next(p);
    await p.evaluate(() => L.hooks.finish(L)); await p.waitForSelector('#pk');
    await p.click('#cont'); await p.waitForSelector('.overlay [data-s]'); await p.waitForTimeout(2500);
    if((await he(p)).includes(GIFT)) fail('(h) Robi asked for the yellow button over the open pack');
    await p.context().close();
    // opened with its own button: "ממשיכים" then gives nothing more
    p = await mk({ voice:false });
    await form(p, { grade:4 }); await p.click('.tour-skip');
    await p.evaluate(() => { runEnglish(PATH[0]); L.hooks.finish(L); }); await p.waitForSelector('#pk');
    await p.click('#pk'); await p.click('.overlay [data-s="squish"]'); for(let i = 0; i < 3; i++) await p.locator('.flipc').nth(i).click(); await p.click('#pok');
    await p.click('#cont'); await p.waitForTimeout(400);
    const n2 = await p.evaluate(() => ({ more:!!document.querySelector('.overlay [data-s], .packov'), cards:Object.values(S.cards).reduce((a, b) => a + b, 0) }));
    if(n2.more || n2.cards !== 3) fail('(h) an opened gift pack was given again: ' + JSON.stringify(n2));
    // a challenge's own pack does not use the gift; the gift is marked only when its cards are in
    const k = await p.evaluate(() => { delete S.tips.gift; celebrate({ stars:8, title:'x', pack:true, back:hub }); const a = { pk:!!document.getElementById('pk'), gift:!!S.tips.gift };
      document.querySelector('.celebrate').remove(); celebrate({ stars:4, title:'y', back:hub }); return Object.assign(a, { pk2:!!document.getElementById('pk'), gift2:!!S.tips.gift }); });
    if(!k.pk || k.gift || !k.pk2 || k.gift2) fail('(h) a challenge pack used up the gift, or the gift was marked before it was opened: ' + JSON.stringify(k));
    await p.click('#pk'); await p.click('.overlay [data-s="ball"]');
    if(!await p.evaluate(() => S.tips.gift === true)) fail('(h) the gift was not marked once its cards were in');
    await p.evaluate(() => document.querySelectorAll('.packov').forEach(o => o.remove()));
    // a child from before the tour gets no gift
    const o = await p.evaluate(() => { delete S.tips; document.querySelector('.celebrate').remove(); celebrate({ stars:4, title:'z', back:hub }); return !!document.getElementById('pk'); });
    if(o) fail('(h) a child from before the tour got the gift');
    await p.context().close();
    // the app closed on the celebration screen, or on the pack chooser: the gift waits for the next lesson
    for(const where of ['celebration', 'chooser']){
      p = await mk({ voice:false });
      await form(p, { grade:2 }); await p.click('.tour-skip');
      await p.evaluate(() => { runEnglish(PATH[0]); L.hooks.finish(L); }); await p.waitForSelector('#pk');
      if(where === 'chooser'){ await p.click('#pk'); await p.waitForSelector('.overlay [data-s]'); }
      await p.reload(); await p.waitForTimeout(250); await p.click('.pbtn'); await p.waitForSelector('.hub');
      await p.evaluate(() => { runEnglish(PATH[1]); L.hooks.finish(L); }); await p.waitForSelector('.celebrate');
      if(!await p.$('#pk')) fail(`(h) the gift was lost when the app closed on the ${where}`);
      else { await p.click('#pk'); await p.click('.overlay [data-s="squish"]'); for(let i = 0; i < 3; i++) await p.locator('.flipc').nth(i).click(); await p.click('#pok');
        const n = await p.evaluate(() => ({ cards:Object.values(S.cards).reduce((a, b) => a + b, 0), gift:S.tips.gift }));
        if(n.cards !== 3 || n.gift !== true) fail(`(h) the kept gift (${where}): ` + JSON.stringify(n)); }
      await p.context().close();
    }
    // a small phone: the yellow button is below the fold, so it comes into view before Robi says to tap it
    for(const vp of [{ width:320, height:568 }, { width:360, height:640 }]){
      p = await mk({ vp });
      await form(p, { grade:1 }); await p.click('.tour-skip');
      await p.evaluate(() => { runEnglish(PATH[0]); L.hooks.finish(L); }); await p.waitForSelector('#pk');
      await p.waitForTimeout(3200);
      const r = await p.evaluate(() => { const b = document.getElementById('pk').getBoundingClientRect(); return { top:Math.round(b.top), bottom:Math.round(b.bottom), H:innerHeight }; });
      if(!(await he(p)).includes(GIFT)) fail(`(h) ${vp.width}x${vp.height}: no gift line`);
      if(r.top < 0 || r.bottom > r.H) fail(`(h) ${vp.width}x${vp.height}: the gift button is not in view when Robi says to tap it: ` + JSON.stringify(r));
      if(vp.width === 320) await p.screenshot({ path:path.join(OUT, 'gift-320.png') });
      await p.context().close();
    }
  });

  // (i) the team tip, the "ready" tip, the slime, pet and creature tips, and the ⚽ badge
  await check('(i) tips', async () => {
    const p = await mk();
    await saved(p, { name:'מיה', gender:'f', grade:3, fav:'ball', total:50, tips:{ tour:true, gift:true } });
    const team = (n, played) => p.evaluate(([n, played]) => { LEGENDS.forEach((l, i) => { if(i < n) S.cards[l.id] = 2; else delete S.cards[l.id]; });
      if(played) S.matchDay = today(); else delete S.matchDay; delete S.tips.team; S.tips.match5 = true; teamScreen();
      const t = document.querySelector('.tour-tip .tour-line'); return { line:t && t.textContent, lit:!!document.querySelector('#match.tour-glow'), on:document.querySelectorAll('.tour-slots i.on').length }; }, [n, played]);
    for(const [n, played, want] of [[0, false, TEAM[0]], [3, false, TEAM[3]], [4, false, TEAM[4]], [5, false, TEAM[5]], [5, true, TEAM.played]]){
      const r = await team(n, played);
      if(r.line !== want || !r.lit || r.on !== Math.min(n, 5)) fail(`(i) team tip for ${n} players${played ? ', played today' : ''}: ` + JSON.stringify(r));
    }
    await p.screenshot({ path:path.join(OUT, 'team-tip.png') });
    if(await p.evaluate(() => { teamScreen(); return !!document.querySelector('.tour-tip'); })) fail('(i) the team tip came twice');
    // the badge: only when a match can be played today
    for(const [n, played, want] of [[4, false, false], [5, false, true], [5, true, false]]){
      const b = await p.evaluate(([n, played]) => { LEGENDS.forEach((l, i) => { if(i < n) S.cards[l.id] = 1; else delete S.cards[l.id]; }); if(played) S.matchDay = today(); else delete S.matchDay;
        S.tips.match5 = true; hub(); return { badge:!!document.querySelector('.shelf .item[data-t="cards"] .tour-dot'), ready:matchReady() }; }, [n, played]);
      if(b.badge !== want || b.ready !== want) fail(`(i) the ⚽ badge with ${n} players${played ? ', played today' : ''}: ` + JSON.stringify(b));
    }
    // five players for the first time: the "ready" tip on the cards tab; then the team screen lights the green button with the ready line
    await p.evaluate(() => { LEGENDS.slice(0, 4).forEach(l => S.cards[l.id] = 1); delete S.cards[LEGENDS[4].id]; delete S.matchDay; S.tips = { tour:true, gift:true, team:true }; shop('cards'); });
    if(await p.$('.tour-tip')) fail('(i) a tip on the cards tab with four players');
    await p.evaluate(() => { S.cards[LEGENDS[4].id] = 1; shop('cards'); });
    if((await p.textContent('.tour-tip .tour-line').catch(() => '')) !== MATCH5 || !await p.$('#team.tour-glow')) fail('(i) no "ready" tip on the cards tab after five players');
    await p.screenshot({ path:path.join(OUT, 'match5-tip.png') });
    await p.click('#team'); await p.waitForTimeout(250);
    if((await p.textContent('.tour-tip .tour-line').catch(() => '')) !== TEAM[5]) fail('(i) the next team screen does not show the "ready" line');
    // the home screen's version, when the home screen comes first
    await p.evaluate(() => { S.tips = { tour:true, gift:true }; hub(); });
    const hubTip = await p.evaluate(() => ({ line:(document.querySelector('.tour-tip .tour-line') || {}).textContent, lit:!!document.querySelector('.shelf .item[data-t="cards"].tour-glow'), m5:S.tips.match5, team:S.tips.team }));
    if(!hubTip.line || !hubTip.line.endsWith('לוחצים על הקלפים, ואחר כך על הקבוצה.') || !hubTip.lit || !hubTip.m5) fail('(i) the home screen\'s "ready" tip: ' + JSON.stringify(hubTip));
    // a tap elsewhere closes a tip and still does what it taps
    await p.click('#go-en'); await p.waitForSelector('#map');
    if(await p.$('.tour-tip')) fail('(i) a tap elsewhere did not close the tip');
    // the slime lab: once
    await p.evaluate(() => slimeLab(hub));
    if((await p.textContent('.tour-tip .tour-line').catch(() => '')) !== 'משכי את הסליים עם האצבע! צבעים ונצנצים קונים פעם אחת בכוכבים, והם נשארים לתמיד.') fail('(i) no slime tip');
    await p.click('.tour-ok'); await p.evaluate(() => slimeLab(hub));
    if(await p.$('.tour-tip')) fail('(i) the slime tip came twice');
    // the pet tab with no pet yet, and the creature home: once each (the lines follow the game's numbers: hatch at 3 points, 2 a lesson; [3, 8])
    const nums = await p.evaluate(() => ({ hatch:Math.ceil(petNext({xp:0}) / 2), steps:CREA_STEPS.join() }));
    if(nums.hatch !== 2 || nums.steps !== '3,8') fail('(i) the pet or creature numbers changed: fix their tip lines in tour.js ' + JSON.stringify(nums));
    // too few stars for an egg: no "choose an egg" yet (tapping one only says there are not enough stars), and the tip waits
    const few = await p.evaluate(() => { delete S.pet; S.stars = PET_COST - 1; shop('pet'); return { tip:!!document.querySelector('.tour-tip'), mark:!!S.tips.pet }; });
    if(few.tip || few.mark) fail('(i) the pet tip came with too few stars for an egg: ' + JSON.stringify(few));
    await p.evaluate(() => { S.stars = PET_COST; shop('pet'); });
    if((await p.textContent('.tour-tip .tour-line').catch(() => '')) !== 'בחרי ביצה! אחרי שני שיעורים היא בוקעת, ובכל שיעור החיה גדלה.' || !await p.$('.petpick.tour-glow')) fail('(i) no pet tip');
    await p.screenshot({ path:path.join(OUT, 'pet-tip.png') });
    await p.click('.tour-ok'); await p.evaluate(() => shop('pet'));
    if(await p.$('.tour-tip')) fail('(i) the pet tip came twice');
    await p.evaluate(() => { S.pet = {type:'fox', xp:0, name:'x'}; delete S.tips.pet; shop('pet'); });
    if(await p.$('.tour-tip')) fail('(i) a pet tip for a child who has a pet');
    await p.evaluate(() => creatureHome());
    if((await p.textContent('.tour-tip .tour-line').catch(() => '')) !== 'פה גרים היצורים! כל יצור גדל אחרי שלושה שיעורים, ושוב אחרי שמונה.' || !await p.$('.crhome.tour-glow')) fail('(i) no creature tip');
    await p.screenshot({ path:path.join(OUT, 'crea-tip.png') });
    await p.click('#back'); await p.evaluate(() => creatureHome());
    if(await p.$('.tour-tip')) fail('(i) the creature tip came twice');
    // no tip during a lesson or over a dialog
    await p.evaluate(() => { delete S.tips.slime; L = {}; tourAt('slime'); L = null; });
    if(await p.$('.tour-tip')) fail('(i) a tip during a lesson');
    await p.context().close();
  });

  // (j) every step at seven sizes (two of them a phone on its side): the card covers no lit place, lit places are in view, no sideways scroll, buttons at least 44px
  const MEASURE = () => {
    const box = e => e.getBoundingClientRect(), W = innerWidth, H = innerHeight, out = [];
    const c = box(document.querySelector('.tour .tour-card')), lit = [...document.querySelectorAll('.tour .tour-ring')].map(box);
    if(!lit.length) out.push('nothing is lit');
    lit.forEach(r => { if(r.bottom > c.top && r.top < c.bottom && r.right > c.left && r.left < c.right) out.push('the card covers a lit place');
      if(r.top < -1 || r.bottom > H + 1 || r.left < -1 || r.right > W + 1) out.push('a lit place is out of view'); });
    if(c.top < 0 || c.bottom > H + 1) out.push('the card is out of view');
    const hand = document.querySelector('.tour .tour-hand:not([hidden])'); if(hand){ const r = box(hand); if(r.bottom > c.top && r.top < c.bottom && r.right > c.left && r.left < c.right) out.push('the card covers the hand'); }
    if(document.documentElement.scrollWidth > W + 1) out.push('the page scrolls sideways');
    document.querySelectorAll('.tour button').forEach(b => { const r = box(b); if(r.width && (r.width < 44 || r.height < 44)) out.push(`a button under 44px (${b.className} ${Math.round(r.width)}x${Math.round(r.height)})`); });
    return out; };
  for(const [name, vp] of Object.entries({ s320:{width:320, height:568}, p360:{width:360, height:740}, p390:{width:390, height:844}, p412:{width:412, height:915}, tab:{width:820, height:1180},
    l568:{width:568, height:320}, l740:{width:740, height:360} })){          // l: a phone on its side (the web version; the app is portrait only)
    await check(`(j) ${name}`, async () => {
      const p = await mk({ vp });
      await form(p, { grade:2, gender:name==='p360' ? 'f' : 'm' });
      for(let k = 1; k <= 6; k++){ await p.waitForTimeout(350);   // the card slides for .25s
        (await p.evaluate(MEASURE)).forEach(b => fail(`(j) ${name} step ${k}: ${b}`));
        if([1, 3, 6].includes(k)) await p.screenshot({ path:path.join(OUT, `${name}-step${k}.png`) });
        if(k < 6) await next(p); }
      await p.context().close();
    });
  }

  // (k) the store build: it builds (its check finds no real player's name in tour.js), and no player name shows in the tour or a tip
  await check('(k) store build', async () => {
    const T = fs.mkdtempSync(path.join(os.tmpdir(), 'robi-store-'));
    try{
      // a copy of the build script next to the real game, writing into its own www (the app's www is left as it is)
      fs.mkdirSync(path.join(T, 'android-app', 'scripts'), { recursive:true });
      fs.copyFileSync(path.join(__dirname, '..', 'android-app', 'scripts', 'build-www.mjs'), path.join(T, 'android-app', 'scripts', 'build-www.mjs'));
      fs.symlinkSync(ROBI, path.join(T, 'robi'), 'dir');
      fs.symlinkSync(path.join(__dirname, '..', 'android-app', 'node_modules'), path.join(T, 'android-app', 'node_modules'), 'dir');
      execFileSync('node', [path.join(T, 'android-app', 'scripts', 'build-www.mjs'), '--store'], { encoding:'utf8', stdio:'pipe' });
      if(!fs.existsSync(path.join(T, 'android-app', 'www', 'tour.js')) || !fs.readFileSync(path.join(T, 'android-app', 'www', 'index.html'), 'utf8').includes('tour.js')) fail('(k) the store build has no tour.js');
      // the app draws under the Android status bar and Capacitor gives its height in --safe-area-inset-top (env() can read 0): the skip pill stays below it
      const ctx = await browser.newContext({ viewport:{ width:393, height:851 }, deviceScaleFactor:1, isMobile:true, hasTouch:true });
      const ap = await ctx.newPage(); ap.on('pageerror', e => fail('(k) app page error: ' + e.message));
      await ap.goto('file://' + path.join(T, 'android-app', 'www', 'index.html'));
      await ap.evaluate(() => { localStorage.clear(); const q = newProfile({ name:'x', grade:4, fav:'ball', tips:{} }); STORE = { profiles:[q], cur:q.id }; save(); });
      await ap.reload(); await ap.waitForTimeout(250);
      await ap.evaluate(() => document.documentElement.style.setProperty('--safe-area-inset-top', '32px'));
      await ap.click('.pbtn'); await ap.waitForSelector('.tour'); await ap.waitForTimeout(400);      // the card slides for .25s
      const sk = await ap.evaluate(() => ({ skip:Math.round(document.querySelector('.tour-skip').getBoundingClientRect().top), card:Math.round(document.querySelector('.tour-card').getBoundingClientRect().top) }));
      if(sk.skip < 32 || sk.card < 32) fail('(k) the tour sits under the Android status bar: ' + JSON.stringify(sk));
      await ctx.close();
    }catch(e){ fail('(k) the store build failed: ' + String(e.stderr || e.message).split('\n').filter(Boolean).slice(-2).join(' ')); }
    finally{ fs.rmSync(T, { recursive:true, force:true }); }
    const p = await mk({ store:true });
    await form(p, { grade:1 });
    const names = await p.evaluate(() => LEGENDS.flatMap(l => [l.n, l.alt]));
    const seen = [];
    for(let k = 1; k <= 6; k++){ seen.push(await p.textContent('.tour')); if(k < 6) await next(p); }
    await p.click('.tour-skip');
    await p.evaluate(() => { LEGENDS.slice(0, 6).forEach(l => S.cards[l.id] = 1); delete S.tips.team; teamScreen(); });
    seen.push(await p.textContent('.tour-tip'));
    await p.evaluate(() => { delete S.tips.match5; shop('cards'); }); seen.push(await p.textContent('.tour-tip'));
    const hit = names.filter(n => seen.some(t => t.includes(n)));
    if(hit.length) fail('(k) a player name in the tour or a tip: ' + hit.join(', '));
    await p.context().close();
  });

  // (l) the marks through a transfer code, a pasted junk value, a reset, and the parents' replay
  await check('(l) saving', async () => {
    const p = await mk({ voice:false });
    await saved(p, { name:'עדי', grade:3, fav:'ball', total:40, tips:{ tour:true, gift:true, team:true } });
    const rt = await p.evaluate(async () => { const o = await readProgressCode(await progressCode()); mergeProgress(o); return JSON.stringify(STORE.profiles[0].tips); });
    if(rt !== '{"tour":true,"gift":true,"team":true}') fail('(l) a transfer lost the marks: ' + rt);
    // junk: a string is dropped (that player gets the offer), odd keys and values are cleaned
    const junk = await p.evaluate(async () => {
      const code = 'ROBI1.' + b64(new TextEncoder().encode(JSON.stringify({ profiles:[
        { id:'pjunk001', name:'גל', fav:'ball', total:30, tips:'<img src=x onerror=window.__x=1>' },
        { id:'pjunk002', name:'שי', fav:'ball', total:30, tips:{ tour:1, gift:0, '<b>':1, team:'<i>' } } ] })));
      mergeProgress(await readProgressCode(code));
      return STORE.profiles.map(q => q.name + ':' + JSON.stringify(q.tips)); });
    if(!junk.includes('גל:undefined') || !junk.includes('שי:{"tour":true,"team":true}')) fail('(l) junk marks not cleaned: ' + junk.join(' '));
    await p.evaluate(() => { S = STORE.profiles.find(q => q.name==='גל'); STORE.cur = S.id; hub(); });
    if(!await p.$('.tour-offer')) fail('(l) a player whose marks were junk did not get the offer');
    // a reset keeps the marks: no tour, no offer and no second gift
    await p.evaluate(() => { S = STORE.profiles.find(q => q.name==='עדי'); STORE.cur = S.id; PSEC = 'set'; parents(S.id); });
    await p.click('#reset'); await p.click('#yes'); await p.waitForTimeout(200);
    const rs = await p.evaluate(() => ({ tips:JSON.stringify(S.tips), total:S.total }));
    if(rs.tips !== '{"tour":true,"gift":true,"team":true}' || rs.total !== 0) fail('(l) a reset lost the marks: ' + JSON.stringify(rs));
    await p.evaluate(() => { S.fav = 'ball'; save(); });          // a reset asks the favourite again (as before the tour)
    // the parents' replay: the tour runs at the next home screen (no new gift)
    await p.evaluate(() => { Object.assign(S.tips, { slime:true, pet:true, crea:true }); PSEC = 'set'; parents(S.id); }); await p.click('#tour-again'); await p.waitForTimeout(150);
    const re = await p.evaluate(() => JSON.stringify(S.tips));
    if(re !== '{"gift":true}') fail('(l) the parents\' replay marks: ' + re);
    await p.evaluate(() => hub()); await p.waitForTimeout(150);
    if(!await p.$('.tour')) fail('(l) the parents\' replay did not bring the tour back');
    // ... also for a player from before the tour: the whole tour, not the offer, and no gift
    await p.evaluate(() => { tourClose(); delete S.tips; PSEC = 'set'; parents(S.id); }); await p.click('#tour-again');
    await p.evaluate(() => { S.total = 90; save(); hub(); }); await p.waitForTimeout(150);
    if(!await p.$('.tour') || await p.$('.tour-offer') || await p.evaluate(() => tourGift())) fail('(l) the parents\' replay for a player from before the tour');
    await p.context().close();
  });

  // (m) every line, boy and girl: short, plain, no emoji, no money, no parents, no hurry, no name, no "לך"
  await check('(m) lines', async () => {
    const p = await mk();
    const lines = await p.evaluate(() => { const out = []; S = newProfile({ name:'דני', tips:{} });
      for(const g of ['m', 'f']){ S.gender = g; const W = tourLines(); Object.values(W).forEach(v => typeof v === 'function' ? [1, 2, 3, 4].forEach(n => out.push(v(n))) : out.push(v)); }
      return out; });
    const bad = [/₪/, /כסף/, /שקל/, /הורים/, /אמא/, /אבא/, /רק היום/, /(^|[^א-ת])מהר([^א-ת]|$)/, /(^|[^א-ת])(ש?לך)([^א-ת]|$)/, /דני|נועה/, /\p{Extended_Pictographic}/u, /\d/];
    lines.forEach(t => { bad.forEach(rx => { if(rx.test(t)) fail(`(m) "${t}" has ${rx}`); }); if(t.length > 140) fail(`(m) a long line (${t.length}): ${t}`); });
    const legends = await p.evaluate(() => LEGENDS.flatMap(l => [l.n, l.alt]));
    lines.forEach(t => legends.forEach(n => { if(t.includes(n)) fail(`(m) a player name in "${t}"`); }));
    if(lines.length < 30) fail('(m) too few lines checked: ' + lines.length);
    await p.context().close();
  });

  // (n) a one-time tip over a button (the home screen's "ready" tip sits over the scene, or over the journey button on a small phone):
  // a tap on the tip closes it and does nothing else, and the next tap reaches the button
  for(const [vp, sel] of [[{ width:320, height:568 }, '#h-go'], [{ width:393, height:851 }, '#h-robi'], [{ width:393, height:851 }, '#h-pet']]){
    await check(`(n) ${vp.width}x${vp.height} ${sel}`, async () => {
      const p = await mk({ vp });
      await p.evaluate(() => { const q = newProfile({ name:'x', grade:2, fav:'ball', visits:5, total:40, stars:300, tips:{ tour:true, gift:true, team:true } });
        LEGENDS.slice(0, 5).forEach(l => q.cards[l.id] = 1); q.done[PATH[0].id] = true; STORE = { profiles:[q], cur:q.id }; save(); });
      await p.reload(); await p.waitForTimeout(250); await p.click('.pbtn'); await p.waitForSelector('.hub'); await p.waitForTimeout(500);
      const at = await p.evaluate(sel => { const b = document.querySelector(sel).getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
        return { x, y, tip:!!document.querySelector('.tour-tip'), under:!!(document.elementFromPoint(x, y) || document.body).closest('.tour-tip') }; }, sel);
      if(!at.tip) return fail('(n) no "ready" tip on the home screen');
      if(!at.under) return fail(`(n) the tip no longer covers ${sel} at ${vp.width}x${vp.height}: point this check at a button it covers`);
      if(vp.width === 320) await p.screenshot({ path:path.join(OUT, 'hub-tip-320.png') });
      const did = () => p.evaluate(sel => ({ '#h-go':!!L, '#h-robi':!!document.querySelector('.tabs .on[data-t="robi"]'), '#h-pet':!!document.querySelector('.tabs .on[data-t="pet"]') })[sel], sel);
      await p.touchscreen.tap(at.x, at.y); await p.waitForTimeout(300);
      const a = await p.evaluate(() => ({ tip:!!document.querySelector('.tour-tip'), hub:!!document.querySelector('.hub') }));
      if(a.tip || !a.hub || await did()) fail(`(n) ${sel}: a tap on the tip did not just close it: ` + JSON.stringify(a));
      await p.touchscreen.tap(at.x, at.y); await p.waitForTimeout(300);
      if(!await did()) fail(`(n) ${sel}: the button did not work once the tip was closed`);
      await p.context().close();
    });
  }

  // (o) a second child in the same sitting while the recorded voice is not there (failed or still loading; here file://):
  // the English "Hello!" of entering does not cut Robi's first line, or the offer line of a child who already plays
  await check('(o) second child', async () => {
    const p = await mk();
    await p.evaluate(() => { speechSynthesis.cancel = () => window.__spoken.push('cancel'); });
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

  // (p) the "?" never sits on the home screen's greeting, also with the longest names (16 letters from the form, 64 from a code or an old save),
  // and a greeting with a name from the form is never cut
  await check('(p) the "?" and the greeting', async () => {
    for(const vp of [{ width:320, height:568 }, { width:360, height:740 }, { width:412, height:915 }]){
      const p = await mk({ vp, voice:false });
      const r = await p.evaluate(() => { const out = [];
        for(const name of ['נועה', 'עמנואלה אלכסנדרה', 'א'.repeat(64)]) for(const g of ['m', 'f']){
          const q = newProfile({ name, gender:g, grade:2, fav:'ball', visits:5, tips:{ tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true } });
          STORE = { profiles:[q], cur:q.id }; S = q; hub();
          const nx = nextStep(), nm = esc(S.name), talk = nx ? (nx.subj === 'en' && nx.node.kind === 'learn' ? `נמשיך עם ${UNITS[nx.node.unit].name}?` : 'נמשיך במסע?') : 'מה נשחק היום?';
          for(const greet of [`נעים להכיר, ${nm}! אני רובי`, `היי ${nm}! ${talk}`, `${G('מוכן', 'מוכנה')} למסע, ${nm}?`, `איזה כיף שחזרת! ${talk}`]){
            const say = document.querySelector('.scene .say'); say.innerHTML = greet;
            const a = say.getBoundingClientRect(), b = document.getElementById('h-tour').getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(say);
            if(a.bottom > b.top && a.top < b.bottom && a.right > b.left && a.left < b.right) out.push(`the "?" is on the greeting (${name.length} letters): ${greet}`);
            if(name.length <= 16 && rg.getBoundingClientRect().bottom > a.bottom + 1) out.push(`the greeting is cut: ${greet}`); } }
        return out; });
      r.forEach(x => fail(`(p) ${vp.width}x${vp.height}: ${x}`));
      await p.context().close();
    }
  });

  await browser.close();
  console.log(errs.length ? errs.join('\n') : 'tour ok');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
