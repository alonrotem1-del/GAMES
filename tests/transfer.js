const { chromium } = require('playwright');
require('fs').mkdirSync(require('path').join(__dirname, 'out'), {recursive:true});
// Moving players to another device: copy the code on one, paste on a fresh one, leave one player behind; a player who is there already is joined.
(async () => {
  const b = await chromium.launch(); const errs = [];
  const mk = async (o) => { const ctx = await b.newContext({ viewport:{width:405,height:760}, isMobile:true, hasTouch:true, ...o });
    await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text=t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices=()=>[]; ss.speak=u=>setTimeout(()=>u.onend&&u.onend(),10); ss.cancel=()=>{}; } });
    const p = await ctx.newPage(); p.on('pageerror', e=>errs.push(e.message)); await p.goto('file://' + require('path').join(__dirname, '..', 'robi', 'index.html')); await p.waitForTimeout(300); return p; };
  const A = await mk();
  await A.evaluate(()=>{ localStorage.clear(); const mkp=(n,g,gr,st)=>{ const q=newProfile({name:n, gender:g, grade:gr, stars:st, tips:{tour:true, gift:true, v143:true, 'c.listen':true, cele:true}}); q.fav='ball'; q.visits=4; return q; };
    const a=mkp('נועם','m',2,410), r=mkp('שירה','f',1,95), y=mkp('מאיה','f',5,30); STORE={profiles:[a,r,y],cur:a.id}; save(); });
  await A.reload(); await A.waitForTimeout(300); await A.click('.pbtn'); await A.waitForSelector('.hub');
  await A.evaluate(()=>parents()); await A.click('[data-sec="move"]'); await A.click('[data-x="copy"]'); await A.waitForTimeout(400);
  const code = await A.$eval('[data-x="out"]', t=>t.value);
  const B = await mk();
  await B.evaluate(()=>{ localStorage.clear(); STORE={profiles:[],cur:null}; save(); splash(); });
  await B.click('.linkbtn'); await B.fill('.overlay [data-x="in"]', code); await B.click('.overlay [data-x="get"]'); await B.waitForTimeout(300);
  await B.locator('.overlay .xpick label', {hasText:'מאיה'}).locator('input').uncheck();
  await B.screenshot({ path: require('path').join(__dirname, 'out', 'xfer-pick.png') });
  await B.click('.overlay [data-x="yes"]'); await B.waitForTimeout(1300);
  const got = await B.evaluate(()=>STORE.profiles.map(p=>p.name+' '+p.stars).join(', ')); console.log('imported:', got); if(got !== 'נועם 410, שירה 95') errs.push('wrong players moved: ' + got);
  // what Robi's tour, tips and first-time lines already showed moves too: a child is not shown them all again
  const tips = await B.evaluate(()=>Object.keys(STORE.profiles[0].tips||{}).sort().join()); if(tips !== 'c.listen,cele,gift,tour,v143') errs.push('the tour and first-time marks did not move: ' + tips);
  // players with no English level (english-levels.js) get none on the way: no level means level 1, as before
  const noEng = await B.evaluate(()=>STORE.profiles.filter(p=>'eng' in p).map(p=>p.name)); if(noEng.length) errs.push('an English level appeared on the way: ' + noEng);

  // ---------- a crafted code must stay plain text: names, stars, pets and slime names never run script ----------
  // bypassCSP: an injected handler would really run here, so the check does not lean on the page's CSP
  const X = '<img src=x onerror=window.__x=1>', d = new Date(), day = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const xss = async (p, where) => { await p.waitForTimeout(250);
    const r = await p.evaluate(()=>({ ran: window.__x, el: !!document.querySelector('img[src="x"],[onerror],[onfocus]') }));
    if(r.ran !== undefined || r.el) errs.push('script got in (' + where + '): ' + JSON.stringify(r)); };
  const evil = { cur:'bad"id', full:true, paid:1, profiles:[
    { id:'bad"id', name:'רו"ני'+X, grade:'2'+X, gender:X, stars:X, total:X, visits:X, lessonCount:X, doubleLeft:X, ent:1, legacy:1,
      power:{hint:X, half:1, double:X}, cards:{c10:X}, fav:X, crea:{c10:X}, rate:X, view:X, words:{cat:null, dog:X}, math:{skills:{a:null}},
      pet:{type:'cat', xp:X, name:X}, pets:[{type:'fox', xp:3, name:X}, {type:X, xp:0, name:X}],
      slime:{shelf:[{name:X, color:'mint'}, {name:'גלקסיה', color:X, addins:[X]}]}, eng:{lv:9, sk:-4, pl:7, by:'<img src=x>', at:'x', f:[1,2], zz:1},
      days:{ [day]:{lessons:X, ms:600000, known:X}, [X]:{lessons:1, ms:60000} } },
    // markup in record KEYS (lesson, word, card and skill ids): nothing shows a key today, and none is kept for a screen that might
    { id:'pjoni01', name:"ג'וני", gender:'m', grade:3, stars:12, done:{[X]:1, 'a"b':1, "c'd":1, 'hello-0':1}, words:{[X]:{s:1}, cat:{s:1}}, stickers:{[X]:1}, cards:{[X]:1, c10:2}, treats:{[X]:1},
      math:{done:{[X]:1}, skills:{[X]:{s:1}, 'g2.add':{s:1}}, stickers:{[X]:1}}, crea:{[X]:1}, rate:{[X]:1, 'hello-0':2}, seriesDone:{[X]:1},
      tips:{tour:1, gift:true, v143:true, 'c.listen':true, cele:true, 'c listen':true, [X]:true}, eng:{lv:2, sk:3, pl:1, by:'test', at:1700000000000, f:[3,3,1]},
      days:{ [day]:{lessons:1, ms:60000, m:{[X]:[1,1], 'g2.add':[2,1]}} } } ] };
  try{
  const C = await mk({ bypassCSP:true });
  await C.evaluate(()=>{ localStorage.clear(); STORE={profiles:[],cur:null}; save(); splash(); });
  await C.click('.linkbtn'); await C.fill('.overlay [data-x="in"]', 'ROBI1.' + Buffer.from(JSON.stringify(evil)).toString('base64'));
  await C.click('.overlay [data-x="get"]'); await xss(C, 'import preview');
  await C.click('.overlay [data-x="yes"]'); await C.waitForTimeout(1300); await xss(C, 'after import');
  const clean = async (p, where) => { const r = await p.evaluate(()=>{ const a = STORE.profiles[0];
      return { json: JSON.stringify(STORE.profiles.map(q=>Object.assign({}, q, {name:''}))), cur: STORE.cur, ids: STORE.profiles.map(q=>q.id), names: STORE.profiles.map(q=>q.name), stars: a.stars, grade: a.grade, gender: a.gender,
        pet: a.pet && a.pet.name, pets: (a.pets||[]).map(q=>q.name), xp: a.pet && a.pet.xp, fav: a.fav, hint: a.power.hint, card: a.cards.c10, lessons: a.days[Object.keys(a.days)[0]].lessons,
        bad: ['full','paid','ent','legacy'].filter(k=>k in STORE || STORE.profiles.some(q=>k in q)),
        keys: (()=>{ const out = [], walk = v => { if(v && typeof v === 'object') Object.keys(v).forEach(k=>{ if(!/^[\w.-]{1,64}$/.test(k)) out.push(k); walk(v[k]); }); }; STORE.profiles.forEach(walk); return out; })(),
        kept: (b => b && [b.done['hello-0'], b.words.cat && b.words.cat.s, b.cards.c10, !!b.math.skills['g2.add'], b.rate && b.rate['hello-0'], Object.values(b.days).map(d=>d.m && d.m['g2.add'] && d.m['g2.add'].join('/')).join(), JSON.stringify(b.tips), JSON.stringify(b.eng)])(STORE.profiles.find(q=>q.name==="ג'וני")),
        eng: JSON.stringify(a.eng) }; });
    const fail = m => errs.push(where + ': ' + m);
    if(/[<>]/.test(r.json)) fail('< or > stored outside a name');
    if(r.keys.length) fail('record keys that are not ids kept: ' + JSON.stringify(r.keys));
    if(JSON.stringify(r.kept) !== JSON.stringify([true, 1, 2, true, 2, '2/1', JSON.stringify({tour:true, gift:true, v143:true, 'c.listen':true, cele:true}), JSON.stringify({lv:2, sk:3, pl:1, by:'test', at:1700000000000, f:[3,3,1]})])) fail('real lesson, word, card, skill, tip ids or English level lost (or a bad tip key kept): ' + JSON.stringify(r.kept));
    if(r.eng !== JSON.stringify({lv:1, sk:0, by:'new'})) fail('a crafted English level not cleaned: ' + r.eng);
    if(!r.ids.every(id=>/^p[a-z0-9]{4,30}$/.test(id)) || r.cur !== r.ids[0]) fail('bad ids ' + JSON.stringify([r.cur, r.ids]));
    if(r.names[0] !== 'רו"ני' + X || r.names[1] !== "ג'וני") fail('names changed (a name keeps what was typed, shown as text): ' + JSON.stringify(r.names));
    if(r.stars !== 0 || r.grade !== 2 || r.gender !== 'm' || r.hint !== 0 || r.card !== 0 || r.lessons !== 0 || r.xp !== 0) fail('numbers not cleaned ' + JSON.stringify(Object.assign({}, r, {json:undefined})));
    if(r.pet !== 'מיצי' || r.pets.join() !== 'שועלי' || r.fav !== undefined) fail('pets/fav not cleaned ' + JSON.stringify([r.pet, r.pets, r.fav]));
    if(r.bad.length) fail('paid keys kept: ' + r.bad); };
  await clean(C, 'after import');
  await C.reload(); await C.waitForTimeout(400); await xss(C, 'after reload'); await clean(C, 'after reload');
  // play as the crafted player: hub (asks for a favourite again), edit form, pets, slime lab, the parents' zone
  await C.click('.pbtn'); await C.waitForSelector('.hub'); await xss(C, 'hub');
  if(await C.$('.favgrid')) await C.click('.favgrid [data-v="ball"]');
  await C.evaluate(()=>profileForm(S)); await xss(C, 'profile form');
  const nameOk = await C.evaluate(()=>document.getElementById('pname').value === S.name); if(!nameOk) errs.push('edit form shows a different name');
  await C.click('#pcancel');
  await C.evaluate(()=>shop('pet')); await xss(C, 'pet shop');
  await C.evaluate(()=>slimeLab(hub)); await xss(C, 'slime lab');
  const shelf = await C.evaluate(()=>S.slime.shelf.map(s=>s.name)); if(shelf.join() !== 'ענן ורוד,גלקסיה') errs.push('slime shelf names not cleaned: ' + shelf);
  await C.evaluate(()=>parents(S.id)); await xss(C, 'parents zone');
  // the same screens with hostile values put straight into memory: every sink escapes on its own (the " also breaks out of attributes)
  await C.evaluate(X=>{ S.name = X + '" autofocus onfocus="window.__x=1'; S.stars = X; S.doubleLeft = X; S.lessonCount = X; S.power.hint = X; S.pet.name = X; S.pets.forEach(q=>q.name = X);
    // day records as the parents' charts and tables draw them: today's bar, an older bar, the words chart, the tables
    const y = new Date(); y.setDate(y.getDate() - 1);
    S.days[today()] = {lessons:X, ms:600000, en:1, known:X, q:X, ok:X, m:{'g2.add':[X, X]}}; S.days[pdKey(y)] = {lessons:X, ms:120000, en:1, known:X}; S.math.skills['g2.add'] = {s:1, n:X, ok:X};
    delete S.fav; hub(); toastLite(X); }, '">' + X);
  await xss(C, 'hub, raw values'); await C.click('.favgrid [data-v="ball"]');
  for(const [k, f] of [['profile form', ()=>profileForm(S)], ['pet shop', ()=>shop('pet')], ['ship', ()=>shop('ship')], ['power shop', ()=>shop('power')],
      ['math map', ()=>mathMap(S.grade===1?2:1)], ['creatures', ()=>creatureHome()], ['slime lab', ()=>slimeLab(hub)], ['splash', ()=>splash()], ['parents zone', ()=>parents(S.id)]]){
    await C.evaluate(f); await xss(C, k + ', raw values'); }
  await C.evaluate(()=>profileForm(S));
  if(!await C.evaluate(()=>document.getElementById('pname').value === S.name)) errs.push('edit form breaks a name with a double quote');
  // the stored hostile values are cleaned again on the next start; the name stays as typed, and shows as text
  await C.reload(); await C.waitForTimeout(400); await xss(C, 'reload after raw values');
  if(await C.evaluate(()=>/[<>]/.test(JSON.stringify(STORE.profiles.map(q=>Object.assign({}, q, {name:''})))))) errs.push('stored < > outside a name not cleaned at start-up');
  if(await C.evaluate(n=>!STORE.profiles.some(q=>q.name===Array.from(n).slice(0, NAME_MAX).join('')), '">' + X + '" autofocus onfocus="window.__x=1'))   // longer than any real name: cut at NAME_MAX
    errs.push('a name with < > " changed at start-up: ' + await C.evaluate(()=>JSON.stringify(STORE.profiles.map(q=>q.name))));
  // ג'וני survives a full round trip: copy the code here, read it back
  const back = await C.evaluate(async ()=>(await readProgressCode(await progressCode())).profiles.map(p=>p.name));
  if(!back.includes("ג'וני")) errs.push('round trip lost ג\'וני: ' + back);
  // import limits: oversized and gzip-bomb codes, too many players, players that are not objects, bad or repeated ids
  const lim = await C.evaluate(async ()=>{
    const enc = o => 'ROBI1.' + b64(new TextEncoder().encode(JSON.stringify(o)));
    const rd = async c => { try{ return await readProgressCode(c); }catch(e){ return null; } }, why = async c => { try{ await readProgressCode(c); return 'read'; }catch(e){ return e.message; } };
    // the message a parent sees for a code
    const say = async c => { const d = document.createElement('div'); document.body.appendChild(d); transferBox(d, false);
      d.querySelector('[data-x="in"]').value = c; d.querySelector('[data-x="get"]').click(); await new Promise(r=>setTimeout(r, 400)); const t = d.querySelector('[data-x="m2"]').textContent; d.remove(); return t; };
    // a big family's code: packed, far over 300,000 characters, unpacked under 2 MB (random words do not pack well)
    const rnd = () => Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
    const fam = {profiles:[{id:'pfamily1', name:'משפחה', words:Object.fromEntries(Array.from({length:20000}, ()=>[rnd(), {s:1, due:1, up:''}]))}]};
    const famCode = 'ROBI1z.' + b64(await viaStream(new TextEncoder().encode(JSON.stringify(fam)), new CompressionStream('gzip')));
    const bomb = 'ROBI1z.' + b64(await viaStream(new TextEncoder().encode(JSON.stringify({profiles:[{id:'pbomb1', name:'a'.repeat(3e6)}]})), new CompressionStream('gzip')));
    const ids = await rd(enc({cur:'<b>', profiles:[{id:'<b>', name:'א'}, {id:'pgood1', name:'ב'}, {id:'pgood1', name:'ג'}]}));
    const team = n => enc({profiles:Array.from({length:n}, (_, i)=>({id:'pmany'+i, name:'x'+i}))});
    return { long: await why('ROBI1z.' + 'A'.repeat(XFER_RAW * 1.4 + 10)), bomb: await why(bomb), many: await why(team(61)),
      famLen: famCode.length, family: await why(famCode), sayMany: await say(team(61)), sayBig: await say('ROBI1z.' + 'A'.repeat(XFER_RAW * 1.4 + 10)), sayBad: await say('hello'),
      notObj: await rd(enc({profiles:[{id:'pfine1', name:'a'}, 'x']})), arr: await rd(enc({profiles:[[1]]})),
      ids: ids && [ids.cur, ...ids.profiles.map(p=>p.id)], thirteen: !!await rd(team(13)), bombLen: bomb.length };
  });
  if(lim.long !== 'too big' || lim.bomb !== 'too big' || lim.many !== 'too many' || lim.notObj || lim.arr) errs.push('import limits not enforced: ' + JSON.stringify({long:lim.long, bomb:lim.bomb, many:lim.many, notObj:!!lim.notObj, arr:!!lim.arr}));
  if(lim.famLen < 3e5 || lim.family !== 'read') errs.push(`a big family's code (${lim.famLen} characters) was not read: ${lim.family}`);
  if(!lim.sayMany.includes('יותר מ־60 שחקנים') || !lim.sayBig.includes('גדול מדי') || !lim.sayBad.includes('לא נראה כמו קוד')) errs.push('wrong message for a code that cannot move: ' + JSON.stringify([lim.sayMany, lim.sayBig, lim.sayBad]));
  if(!lim.thirteen) errs.push('a code with 13 players should still be read (12 move at a time)');
  if(!lim.ids || !lim.ids.slice(1).every(id=>/^p[a-z0-9]{4,30}$/.test(id)) || new Set(lim.ids.slice(1)).size !== 3 || lim.ids[0] !== lim.ids[1] || lim.ids[2] !== 'pgood1') errs.push('ids not fixed: ' + JSON.stringify(lim.ids));
  }catch(e){ errs.push('crafted code check stopped: ' + e.message.split('\n')[0]); }

  // ---------- a hand-edited save (localStorage, or the Android copy put back into it) is checked like a code ----------
  // An own "__proto__" key once made a saved player skip every check and stay as saved: its day records then ran as markup in
  // the parents' zone, and a player after it was never checked. The CSP is off here too.
  try{
  const F = await mk({ bypassCSP:true }), Q = '"><img src=x onerror=window.__x=1>';
  const ago = n => { const t = new Date(); t.setDate(t.getDate() - n); return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'); };
  // whole players, as the game saves them, so that each one opens; the second one also breaks the card check that runs at start-up
  const whole = o => Object.assign({ grade:2, gender:'m', stars:7, total:7, color:'blue', hat:'none', face:'none', view:'earth', fav:'ball', done:{}, words:{}, stickers:{}, cards:{}, pet:null, treats:{},
    owned:{color:['blue'], hat:['none'], face:['none'], ship:[], view:['earth']}, power:{hint:1, half:1, double:0}, math:{done:{}, skills:{}, stickers:{}},
    settings:{he:true, tr:true, heAudio:false, rate:0.8, mic:false, breakMin:15} }, o);
  const saved = JSON.stringify({ cur:'praw0001', profiles:[
    whole({ id:'praw0001', name:"ג'וני", PROTO:{rate:'ab'}, done:{[X]:1}, math:{done:{}, skills:{'g2.add':{s:1, n:Q, ok:1}}, stickers:{}},
      days:{ [ago(0)]:{lessons:X, ms:600000, en:1}, [ago(1)]:{lessons:Q, ms:120000, known:Q, en:1}, [ago(2)]:{lessons:1, ms:60000, known:2, m:{'g2.add':[Q, 1], [X]:[1, 1]}} } }),
    whole({ id:'praw0002', name:'רון', PROTO:{rate:'ab'}, cards:null }),
    whole({ id:'pnext001', name:'שירה', fav:Q, pet:{type:'cat', xp:3, name:Q}, pets:[{type:'fox', name:X}], view:'constructor', slime:{shelf:[{name:X, color:'pink'}]} }) ] }).replace(/"PROTO":/g, '"__proto__":');
  await F.evaluate(s=>{ localStorage.clear(); localStorage.setItem(KEY, s); }, saved);
  await F.reload(); await F.waitForTimeout(400); await xss(F, 'hand-edited save, start');
  const ld = await F.evaluate(()=>STORE.profiles.map(p=>({ name:p.name, proto:Object.getPrototypeOf(p)===Object.prototype, json:JSON.stringify(Object.assign({}, p, {name:''})),
    pet:p.pet && p.pet.name, fav:p.fav, lessons:Object.values(p.days || {}).map(d=>d.lessons) })));
  if(ld.map(x=>x.name).join() !== "ג'וני,רון,שירה") errs.push('hand-edited save lost or renamed players: ' + JSON.stringify(ld.map(x=>x.name)));
  else{
    if(!ld.every(x=>x.proto) || ld.some(x=>/[<>]|__proto__/.test(x.json)) || !ld[0].lessons.every(n=>typeof n === 'number')) errs.push('hand-edited save not checked at start-up: ' + ld.map(x=>x.json).join().slice(0, 300));
    if(ld[2].pet !== 'מיצי' || ld[2].fav !== undefined) errs.push('the player after a bad one was not checked: ' + JSON.stringify([ld[2].pet, ld[2].fav]));
  }
  // into the parents' zone the way a parent gets there: the player, the parents' button, the gate; every part, the tables open
  await F.click('.pbtn'); await F.waitForSelector('.hub'); if(await F.$('.favgrid')) await F.click('.favgrid [data-v="ball"]'); await xss(F, 'hand-edited save, hub');
  await F.click('#b-parent'); const [ga, gb] = (await F.textContent('#gf p[dir=ltr]')).match(/\d+/g).map(Number);
  await F.fill('#ga', String(ga * gb)); await F.click('#gf button[type=submit]'); await F.waitForSelector('.parents');
  for(const k of ['prog', 'set', 'move', 'more']){ await F.click(`[data-sec="${k}"]`); await F.evaluate(()=>document.querySelectorAll('details').forEach(d=>{ d.open = true; })); await xss(F, 'hand-edited save, parents ' + k); }
  if(await F.evaluate(()=>{ save(); return /__proto__|<img/.test(localStorage.getItem(KEY)); })) errs.push('a hand-edited save was written back unchecked');
  // a player that still cannot be checked stays, checked: its id, name, grade and stars, and the saved copy as text that nothing shows
  const fb = await F.evaluate(s=>{ const f = fixProfile; let n = 0;      // the first check throws: 4 calls, the bad player twice and the other two once
    fixProfile = o=>{ if(!n++) throw new Error('cannot check'); return f(o); };
    try{ localStorage.setItem(KEY, s); STORE = loadStore(); S = STORE.profiles[0]; }finally{ fixProfile = f; }
    PSEC = 'prog'; parents(S.id); document.querySelectorAll('details').forEach(d=>{ d.open = true; });
    return { n, who:[S.id, S.name, S.grade, S.stars].join(), raw:typeof S.rawSave === 'string' && S.rawSave.includes('praw0001'), json:JSON.stringify(Object.assign({}, S, {name:'', rawSave:''})) }; }, saved);
  await xss(F, 'a player that could not be checked');
  if(fb.n !== 4 || fb.who !== "praw0001,ג'וני,2,7" || !fb.raw || /[<>]/.test(fb.json)) errs.push('a player that could not be checked was not kept as a checked player: ' + JSON.stringify(fb).slice(0, 300));
  // a pet whose numbers cannot be read stops the pet check that runs once the pets are known: that player is checked again from a copy
  const bad = {valueOf:1, toString:1};
  await F.evaluate(s=>{ localStorage.setItem(KEY, s); }, JSON.stringify({ cur:'ppet0001', profiles:[
    whole({ id:'ppet0001', name:'נועה', fav:Q, view:Q, owned:{color:['blue'], hat:['none'], face:['none'], ship:[Q], view:['earth', Q]}, pet:{type:'cat', xp:bad, name:Q}, pets:[{type:'fox', xp:bad}] }),
    whole({ id:'pnext002', name:'טל' }) ] }));
  await F.reload(); await F.waitForTimeout(400);
  const pb = await F.evaluate(()=>{ const P = STORE.profiles[0], e = [];
    try{ enterProfile(P); }catch(x){ e.push('hub: ' + x.message); }
    try{ shop('pet'); }catch(x){ e.push('pet shop: ' + x.message); }
    return { e, hub:!!document.querySelector('.hub,.shop'), cur:S === P, who:STORE.profiles.map(p=>p.name).join(), raw:typeof P.rawSave === 'string',
      json:JSON.stringify(Object.assign({}, P, {rawSave:''})) }; });
  await xss(F, 'a player whose pet could not be checked');
  if(pb.e.length || !pb.hub || !pb.cur || pb.who !== 'נועה,טל' || !pb.raw || /[<>]/.test(pb.json)) errs.push('a player whose pet could not be checked was kept half-checked: ' + JSON.stringify(pb).slice(0, 300));
  // a huge word count, then a lesson left open for days (minutes are kept up to 1e12 ms): a few chart lines, and the parents' zone opens at once
  for(const [what, rec] of [['a huge word count', {lessons:1, ms:60000, en:1, known:1e7}], ['a lesson left open for days', {lessons:1, ms:1e12}]]){
    const big = await Promise.race([ F.evaluate(async ([a, b, rec])=>{ const p = fixProfile({name:'ארוך', fav:'ball', days:{[a]:rec, [b]:{lessons:1, ms:60000, en:1, known:1}}});
        STORE.profiles.push(p); PSEC = 'prog'; parents(p.id); await new Promise(r=>setTimeout(r, 400));
        return { bars:document.querySelectorAll('.pd-bars .gl').length, words:document.querySelectorAll('#pd-words line').length, size:document.body.innerHTML.length }; }, [ago(1), ago(0), rec]),
      new Promise(r=>setTimeout(()=>r(null), 20000)) ]);
    if(!big){ errs.push(`the parents' zone hangs on ${what}`); break; }
    if(!big.bars || big.bars > 12 || (rec.known && !big.words) || big.words > 12 || big.size > 3e5) errs.push(`charts drawn with too many lines for ${what}: ` + JSON.stringify(big));
  }
  await F.context().close();
  }catch(e){ errs.push('hand-edited save check stopped: ' + e.message.split('\n')[0]); }

  // ---------- a hand-made code with odd shapes: no crash, no bloat, nobody lost ----------
  try{
  const D = await mk();
  await D.evaluate(()=>{ localStorage.clear(); STORE={profiles:[],cur:null}; save(); splash(); });
  const odd = { profiles:[
    { id:'pslime01', name:'דנה', gender:'f', fav:'squish', junk:'a'.repeat(5000), done:{x:'<b>'}, slime:{own:{colors:['mint','x','pink','pink'], addins:['glitter','zz']}},
      pet:{type:'fox'}, pets:Array(5000).fill({type:'fox'}).concat({type:'cat'}, {type:'cat'}, {type:'nope'}),
      days:{ [day]:{lessons:2, ms:6e5, m:{constructor:[9,2], toString:[8,7]}} }, math:{skills:{constructor:{s:3,n:9,ok:2}, __defineGetter__:{s:2,n:6,ok:5}}} },
    { id:'pname001', name:'<<>>' }, { id:'pname002', name:'' }, { id:'pname003', name:['<b>'] }, { id:'pname004', name:{a:1}, gender:'f' }, { id:'pname005', name:"ג'וני" } ] };
  await D.click('.linkbtn'); await D.fill('.overlay [data-x="in"]', 'ROBI1.' + Buffer.from(JSON.stringify(odd)).toString('base64'));
  await D.click('.overlay [data-x="get"]'); await D.waitForTimeout(300); await D.click('.overlay [data-x="yes"]'); await D.waitForTimeout(1300);
  const o = await D.evaluate(()=>{ const a = STORE.profiles[0];
    return { names: STORE.profiles.map(p=>p.name), junk: 'junk' in a, done: a.done.x, pets: a.pets.map(p=>p.type), pet: a.pet.type, own: a.slime.own, size: JSON.stringify(STORE).length }; });
  if(o.names.join() !== "דנה,<<>>,שחקן,שחקן,שחקנית,ג'וני") errs.push('players with empty names lost or not named: ' + o.names);
  if(o.junk || o.done !== true || o.pet !== 'fox' || o.pets.join() !== 'cat' || o.size > 5000) errs.push('odd code not cleaned: ' + JSON.stringify(o));
  if(o.own.colors.join() !== 'mint,pink' || o.own.addins.join() !== 'glitter') errs.push('unknown slime ids kept: ' + JSON.stringify(o.own));
  await D.click('.pbtn'); await D.waitForSelector('.hub'); if(await D.$('.favgrid')) await D.click('.favgrid [data-v="ball"]');
  await D.evaluate(()=>slimeLab(hub)); await D.waitForTimeout(300);
  if(!await D.$('.sl-adds[data-kind=charms] *')) errs.push('slime lab not fully drawn');
  await D.evaluate(()=>parents(S.id)); await D.waitForTimeout(300);
  const dash = await D.$eval('#pdash', e=>e.textContent); if(/Object|toString|constructor|__define/.test(dash)) errs.push('built-in names shown as math topics');
  // 13 players: the first 12 are ticked, and at most 12 move at a time
  const many = await D.evaluate(()=>{ const o = {profiles:Array.from({length:13}, (_, i)=>newProfile({id:'pteam'+String(i).padStart(2,'0'), name:'ילד '+i}))};
    const n0 = STORE.profiles.length; mergeProgress(o, o.profiles.map(p=>p.id)); return STORE.profiles.length - n0; });
  if(many !== 12) errs.push('more than 12 players moved at once: ' + many);
  // no room on the device: nothing changes, and the players already here stay saved
  const room = await D.evaluate(()=>{ const n0 = STORE.profiles.length; let i = 0;
    for(const n of [5e5, 5e4, 5e3, 500]) for(;;){ try{ localStorage.setItem('fill'+i++, 'x'.repeat(n)); }catch(e){ break; } }
    const big = {profiles:[{id:'pbig0001', name:'גדול', words:Object.fromEntries(Array.from({length:8000}, (_, k)=>['w'+k, {s:1, due:1, up:''}]))}]};
    let err = null; try{ mergeProgress(big, ['pbig0001']); }catch(e){ err = e.message; }
    const r = { err, mem: STORE.profiles.length === n0, disk: JSON.parse(localStorage.getItem(KEY)).profiles.length === n0 };
    Object.keys(localStorage).filter(k=>k.startsWith('fill')).forEach(k=>localStorage.removeItem(k)); return r; });
  if(room.err !== 'no room' || !room.mem || !room.disk) errs.push('a full device lost or half-imported players: ' + JSON.stringify(room));
  }catch(e){ errs.push('odd code check stopped: ' + e.message.split('\n')[0]); }

  // ---------- a player who is here already is joined with the one in the code: nobody goes down, nothing is lost, and twice is the same as once ----------
  try{
  const J = await mk();
  const r = await J.evaluate(async ()=>{ localStorage.clear(); const e = [], err = m => e.push(m), copy = o => JSON.parse(JSON.stringify(o));
    const kid = o => { const p = newProfile({ fav:'ball' }); Object.keys(o).forEach(k=>{ p[k] = isObj(o[k]) && isObj(p[k]) ? Object.assign(p[k], o[k]) : o[k]; }); return fixProfile(copy(p)); };
    const imp = async (here, code) => { STORE = { profiles:[], cur:null }; S = null; mergeProgress(await (async()=>{ STORE = { profiles:code, cur:code[0].id }; const c = await progressCode(); STORE = { profiles:here, cur:here[0].id }; S = here[0]; save(); return readProgressCode(c); })()); return JSON.parse(localStorage.getItem(KEY)).profiles; };
    // the tablet: more English. The phone: more maths and another creature
    const tab = { id:'psame0001', name:'נועה', gender:'f', grade:2, created:1700000000000, stars:120, total:900, done:{'hello-0':true, 'hello-1':true}, rate:{'hello-0':2}, words:{ hello:{s:4, due:9e12, up:'2026-12-20'}, cat:{s:1, due:5, up:'2026-12-01'} },
      cards:{c10:3, c11:1}, owned:{color:['blue','red']}, color:'red', pet:{type:'cat', xp:9, name:'מיצי'}, pets:[{type:'fox', xp:2, name:'שועלי'}], power:{hint:4, half:0, double:1}, days:{'2026-12-20':{lessons:3, ms:9e5}}, eng:{lv:2, sk:3, pl:1, by:'test', at:1700000000000, f:[3,3,1]}, tips:{tour:true},
      settings:{breakMin:20, rate:0.9}, math:{ v:2, done:{}, skills:{'g2.add':{s:2, n:9, ok:5, lv:2}}, stickers:{} } };
    const pho = { id:'psame0001', name:'נועה', gender:'f', grade:2, created:1690000000000, stars:300, total:400, done:{'hello-0':true}, rate:{'hello-0':3}, words:{ hello:{s:2, due:3, up:'2026-12-22'}, cat:{s:3, due:8e12, up:'2026-12-22'}, dog:{s:1, due:7, up:'2026-12-22'} },
      cards:{c10:1, c12:2}, owned:{color:['blue','green'], hat:['none','cap']}, color:'green', pet:{type:'fox', xp:7, name:'שועלי'}, pets:[{type:'cat', xp:1, name:'מיצי'}], power:{hint:1, half:3, double:0}, days:{'2026-12-20':{lessons:1, ms:1e5}, '2026-12-22':{lessons:2, ms:3e5}},
      math:{ v:2, done:{'m-g2.add':true}, skills:{'g2.add':{s:3, n:20, ok:18}}, stickers:{} }, eng:{lv:1, sk:0, by:'new'}, tips:{gift:true}, settings:{breakMin:30, rate:0.7} };
    // misses, sentences of level 3, what the yellow card remembers, and lessons left in the middle; hello-1 was finished on the tablet since. Two of the lessons were closed with the page: 3 and 2 stars are still owed
    const mid = (id, h, i, paid)=>({ id, gold:false, at:Date.now() - h*36e5, i, stars:i, paid, scored:i, ok:i, items:Array.from({ length:8 }, ()=>({ t:'listen', w:{ w:'dog' }, n:3 })) });
    tab.words.cat.m = 4; pho.words.cat.m = 2; tab.sent = { 'where-1':{ s:2, due:5, up:'2026-12-01', m:3 } }; pho.sent = { 'where-1':{ s:3, due:6e12, up:'2026-12-22' }, 'where-2':{ s:1, due:7, up:'' } };
    tab.flow = { n:3, k:'new', d:'2026-12-20', r:{ 'hello-0':2 } }; pho.flow = { n:5, k:'rev', d:'2026-12-22', r:{} };
    tab.pause = [mid('review', 1, 4, 4), mid('colors-0', 30, 3, 0)]; pho.pause = [mid('mix-2', 1, 4, 4), mid('colors-0', 2, 5, 5), mid('hello-1', 3, 2, 0)];
    const geq = (j, x, path) => { for(const k of Object.keys(x)){ const v = x[k], w = j[k]; if(['id','name','settings','created','due','up','color','hat','face','view','eng','pet','pets','fav','lastSubj','matchDay','flow','pause'].includes(k)) continue;
      if(isObj(v)){ if(!isObj(w)) err('lost ' + path + k); else geq(w, v, path + k + '.'); } else if(Array.isArray(v)){ if(v.some(q=>typeof q === 'string' && !w.includes(q))) err('lost in ' + path + k); } else if(typeof v === 'number' ? !(w >= v) : typeof v === 'boolean' && v && !w) err(`${path + k} went from ${v} to ${w}`); } };
    for(const [what, h, c] of [['tablet here', tab, pho], ['phone here', pho, tab]]){ const H = kid(h), C = kid(c), out = await imp([H], [C]), j = out[0]; if(out.length !== 1) err(what + ': ' + out.length + ' players');
      geq(j, kid(h), what + ': '); geq(j, kid(c), what + ': ');
      // (what can only be one thing: the phone's, with the later lesson, though the tablet won more stars)
      const all = [j.stars, j.total, j.words.hello.s, j.words.hello.due, j.words.cat.s, j.words.cat.due, j.rate['hello-0'], j.eng.lv, j.eng.by, j.pet.type, j.pet.xp, j.pets.map(q=>q.type + q.xp).join(), j.settings.breakMin, j.color, j.created, j.days['2026-12-20'].lessons, Object.keys(j.days).length].join();
      if(all !== '302,903,4,9000000000000,3,8000000000000,3,2,test,fox,7,cat9,30,green,1690000000000,3,2') err(what + ' joined: ' + all);
      const more = [j.words.cat.m, j.math.skills['g2.add'], j.sent, j.flow, j.pause.map(x=>[x.id, x.i, x.stars - x.paid].join(' '))], wantMore = [4, {s:3, due:0, up:'', n:20, ok:18, lv:2}, {'where-1':{s:3, due:6e12, up:'2026-12-22', m:3}, 'where-2':{s:1, due:7, up:''}}, pho.flow, ['mix-2 4 0', 'colors-0 5 0']];
      if(JSON.stringify(more, (k, v) => isObj(v) ? Object.fromEntries(Object.keys(v).sort().map(q=>[q, v[q]])) : v) !== JSON.stringify(wantMore, (k, v) => isObj(v) ? Object.fromEntries(Object.keys(v).sort().map(q=>[q, v[q]])) : v)) err(what + ' joined: misses, levels, sentences, the card, lessons left in the middle: ' + JSON.stringify(more));
      // the player as they were waits in the bin (once: the same code again brings nothing new, and leaves no second copy)
      const b = binList(); if(b.length !== 1 || b[0].how !== 'join' || JSON.stringify(b[0].p) !== JSON.stringify(H)) err(what + ': the player as it was is not in the bin: ' + JSON.stringify(b.map(x=>x.how)));
      const again = (await imp([loadProfile(copy(j))], [kid(c)]))[0], flat = o => JSON.stringify(o, (k, v) => isObj(v) ? Object.fromEntries(Object.keys(v).sort().map(q=>[q, v[q]])) : v); if(flat(again) !== flat(j)) err(what + ': the same code twice changed something');
      if(binList().length !== 1) err(what + ': the same code twice: ' + binList().length + ' in the bin');
      binSave([]); }
    // the same name with another id may be another child: joined, and the player as it was waits in the bin
    const was = kid(Object.assign({}, tab, { id:'pother0001' })), out = await imp([was], [kid(pho)]), b = binList();
    if(out.length !== 1 || out[0].id !== 'psame0001' || b.length !== 1 || b[0].how !== 'join' || JSON.stringify(b[0].p) !== JSON.stringify(kid(Object.assign({}, tab, { id:'pother0001' })))) err('a player with the same name: ' + JSON.stringify([out.length, out[0].id, b.map(x=>x.how)]));
    // the child's own old code after the name, the grade, the look and the settings were changed here, with no lesson since: nothing goes back
    binSave([]); { const o = kid({ id:'pnews0001', name:'נועה', gender:'f', grade:2, stars:50, total:90, lessonCount:3, days:{'2026-12-20':{lessons:3, ms:9e5}} }), n = kid(Object.assign(copy(o), { name:'נועה כ', grade:3, color:'green', settings:{ heAudio:true, breakMin:30 } })), look = q => [q.name, q.grade, q.color, q.settings.heAudio, q.settings.breakMin].join();
      migrateCards(n); const j = (await imp([copy(n)], [copy(o)]))[0]; if(look(j) !== 'נועה כ,3,green,true,30' || binList().length) err('the own old code took back the settings: ' + look(j) + ', ' + binList().length + ' in the bin');
      // a tablet played today in grade 3, and the code of a phone from the summer in grade 2 with more stars: the grade and the settings of today, the stars of both.
      // The phone was only opened today, to copy the code: a day with no lesson says nothing. The other way round too
      const pad = kid(Object.assign(copy(n), { stars:400, total:500, days:{'2026-12-26':{lessons:2, ms:6e5, lm:5e5, app:7e5}} })), old = kid(Object.assign(copy(o), { stars:70, total:900, days:{'2026-08-10':{lessons:9, ms:9e5}, '2026-12-27':{lessons:0, ms:0, app:40000}} }));
      for(const [what, h, c] of [['tablet here', pad, old], ['phone here', old, pad]]){ const j = (await imp([copy(h)], [copy(c)]))[0]; if(look(j) !== 'נועה כ,3,green,true,30' || j.total !== 900 || j.stars !== 400) err(`today's tablet and the summer's phone, ${what}: ${look(j)} ${j.total} ${j.stars}`); }
      // the same day in both, and neither is a copy of the other: the one that won more stars
      const d1 = kid(Object.assign(copy(o), { total:300, grade:4, days:{'2026-12-20':{lessons:1, ms:1e5}, '2026-12-19':{lessons:1, ms:1e5}} })); for(const [h, c] of [[o, d1], [d1, o]]) if((await imp([copy(h)], [copy(c)]))[0].grade !== 4) err('the same day in both: not the grade of the copy with more stars'); binSave([]); }
    // the same name and another id, in grades far apart: another child. In the grade or next to it, the same one; and the parent's answer decides
    { const far = { id:'pfara0001', name:'דני', grade:1, total:10, done:{'hello-0':true} }, big = { id:'pfarb0002', name:'דני', grade:5, total:500, done:{'colors-0':true} }, near = Object.assign({}, big, { grade:2 }), seen = () => STORE.profiles.map(q=>[q.id, q.grade, q.total].join(' ')).join();
      const go = (here, code, said) => { STORE = { profiles:here.map(kid), cur:here[0].id }; S = STORE.profiles[0]; binSave([]); mergeProgress(checkProgress({ profiles:code.map(kid) }), null, said); return seen(); }, two = 'pfara0001 1 10,pfarb0002 5 500';
      for(const [what, got, want] of [['grades 1 and 5', () => go([far], [big]), two], ['... the parent says: the same', () => go([far], [big], { pfarb0002:true }), 'pfarb0002 5 500'], ['grades 1 and 2', () => go([far], [near]), 'pfarb0002 2 500'], ['... the parent says: another child', () => go([far], [near], { pfarb0002:false }), 'pfara0001 1 10,pfarb0002 2 500'],
        ['two in the code, the nearer grade second', () => go([far], [big, Object.assign({}, near, { id:'pfarc0003', total:20 })]), 'pfarc0003 2 20,pfarb0002 5 500'], ['by the id no answer is asked', () => go([far], [Object.assign({}, big, { id:far.id })], { pfara0001:false }), 'pfara0001 5 500']]){ const g = got(); if(g !== want) err(`one name, ${what}: ${g}`); }
      // on the screen: the question under its row, the answer by the grades, and the tap that changes it; no question for a child found by its id
      STORE = { profiles:[kid(far), kid({ id:'pfard0004', name:'נועה', gender:'f', grade:3, total:5 }), kid({ id:'pfare0005', name:'גל', total:5 })], cur:far.id }; S = STORE.profiles[0]; const code = 'ROBI1.' + b64(new TextEncoder().encode(JSON.stringify({ profiles:[kid(big), kid({ id:'pfarf0006', name:'נועה', gender:'f', grade:3, total:7 }), kid({ id:'pfare0005', name:'גל', total:9 })] })));
      const m = h('div'); app.appendChild(m); await xferPick(m, code); const qs = () => [...m.querySelectorAll('.xsame')].map(x=>x.dataset.same + ' ' + x.querySelector('.on').firstChild.textContent).join(); if(qs() !== 'pfarb0002 ילד אחר,pfarf0006 אותה ילדה') err('the question in the list: ' + qs());
      if(!/כיתה א׳ · ⭐ 0\. זה אותו ילד\?/.test(m.querySelector('.xsame p').textContent)) err('... does not say who is here: ' + m.querySelector('.xsame p').textContent); m.querySelectorAll('.xsame')[1].querySelectorAll('button')[1].click(); if(qs() !== 'pfarb0002 ילד אחר,pfarf0006 ילדה אחרת') err('... a tap: ' + qs());
      m.querySelector('[data-x="yes"]').click(); if(seen() !== 'pfara0001 1 10,pfard0004 3 5,pfare0005 2 9,pfarb0002 5 500,pfarf0006 3 7') err('... and what came of it: ' + seen()); m.remove(); binSave([]); }
    // two in the code with one name: one joins, one is added; a player the code does not have stays
    binSave([]); const two = await imp([kid({ name:'גל', total:7 }), kid({ name:'טל', total:9 })], [kid({ name:'גל', total:50 }), kid({ name:'גל', total:60 })]); if(two.map(q=>q.name + q.total).join() !== 'גל50,טל9,גל60') err('two with one name: ' + two.map(q=>q.name + q.total));
    // a player is found by its id before any name: another child in the code with the same name never takes its place, ticked alone or with it
    const A = { id:'paaaa0001', name:'גל', grade:1, total:10, done:{'hello-0':true} }, B = { id:'pbbbb0002', name:'גל', grade:4, total:500, done:{'colors-0':true} }, see = l => l.map(q=>[q.id, q.grade, q.total, Object.keys(q.done).join('+')].join(' ')).join();
    let l = await imp([kid(B)], [kid(A), kid(B)]); if(see(l) !== 'pbbbb0002 4 500 colors-0,paaaa0001 1 10 hello-0') err('two with one name, one of them here: ' + see(l));
    STORE = { profiles:[kid(B)], cur:B.id }; S = STORE.profiles[0]; mergeProgress(checkProgress({ profiles:[kid(A), kid(B)] }), [A.id]); if(see(STORE.profiles) !== 'pbbbb0002 4 500 colors-0,paaaa0001 1 10 hello-0') err('... only the other one ticked: ' + see(STORE.profiles));
    // a name nobody typed ("שחקן") says nothing about who it is: joined only in the same grade
    l = await imp([kid({ id:'pcccc0003', name:'שחקן', grade:4, total:5 })], [kid({ id:'pdddd0004', name:'שחקן', grade:1, total:7 })]); if(see(l) !== 'pcccc0003 4 5 ,pdddd0004 1 7 ') err('two called שחקן in two grades: ' + see(l));
    l = await imp([kid({ id:'pcccc0003', name:'שחקן', grade:1, total:5 })], [kid({ id:'pdddd0004', name:'שחקן', grade:1, total:7 })]); if(see(l) !== 'pdddd0004 1 7 ') err('two called שחקן in one grade: ' + see(l));
    // the slimes on the shelves of both, this device's first, also after the workshop has read them; a new one is saved again when there are less than six
    const slimes = (id, n, total) => { STORE = { profiles:[kid({ id:'pslim0001', name:'מאיה', total })], cur:'pslim0001' }; S = STORE.profiles[0]; const st = SLIME.state(S); for(let i=0;i<n;i++) st.shelf.push({ name:'סליים '+(i+1), color:'mint', mix:null, rot:0, addins:[], charms:[], magic:[], seed:id + i });
      const cr = CARDS.find(c=>c.cr).id; for(let i=0;i<8;i++) st.made.push({ cr, magic:[], seed:id + i, rot:0 }); SLIME.state(S); return copy(S); };
    for(const [ta, tb] of [[10, 500], [500, 10]]){ const h = slimes(100, 5, ta), c = slimes(200, 5, tb), j = loadProfile((await imp([loadProfile(copy(h))], [c]))[0]), st = SLIME.state(j), seeds = a => a.map(x=>x.seed).join();
      if(seeds(st.shelf) !== '100,101,102,103,104,200,201,202,203,204') err('the shelves of both: ' + seeds(st.shelf)); if(seeds(st.made) !== '100,101,102,103,104,105,106,107,200,201,202,203,204,205,206,207') err('the creatures\' shelves of both: ' + seeds(st.made)); }
    // a shelf that a join made longer than six: the message says how many places are missing, and that one slime may give its place
    { slimes(300, 8, 10); const said = [], tl = toastLite; toastLite = t => { said.push(t); }; const press = () => { slimeLab(hub); document.querySelector('[data-act=save]').click(); }; press(); S.slime.shelf.splice(6); press(); S.slime.shelf.splice(5); press(); toastLite = tl; const n = S.slime.shelf.length; L = null; hub('tour');
      if(!/לפנות שלושה מקומות, או להחליף/.test(said[0]) || !/^המדף מלא! \S+ בסליים במדף כדי לפנות מקום$/.test(said[1]) || !/נשמר במדף/.test(said[2]) || n !== 6) err('a full shelf: ' + said.join(' | ')); }
    // a creature keeps its age: grown up in one copy, just won in the other
    const cr = CARDS.find(c=>c.cr).id, grown = { id:'pcrea0001', name:'עדי', total:300, lessonCount:40, cards:{[cr]:1}, crea:{[cr]:10} }, baby = { id:'pcrea0001', name:'עדי', total:400, lessonCount:40, cards:{[cr]:1}, crea:{[cr]:39} };
    for(const [h, c] of [[grown, baby], [baby, grown]]){ const j = (await imp([kid(h)], [kid(c)]))[0]; if(j.lessonCount - j.crea[cr] !== 30) err('a grown creature shrank to ' + (j.lessonCount - j.crea[cr]) + ' lessons'); }
    // the child's own old code: what was bought since is paid for, and the powers used since are used
    const old = kid({ id:'powne0001', name:'רוני', stars:800, total:900, lessonCount:5, done:{'hello-0':true}, days:{'2026-12-20':{lessons:5, ms:9e5}}, power:{hint:4, half:2, double:1} }), later = kid(Object.assign(copy(old), { stars:512, total:912, lessonCount:6, done:{'hello-0':true, 'hello-1':true}, days:{'2026-12-20':{lessons:6, ms:1e6}}, owned:{color:['blue','red']}, power:{hint:1, half:2, double:0} }));
    const ready = o => { o = loadProfile(copy(o)); fixLater(o); migrateCards(o); return o; };      // as the game has it once it has opened
    let j = (await imp([ready(later)], [copy(old)]))[0]; if([j.stars, j.total, j.power.hint, j.power.double, j.owned.color.join('+')].join() !== '512,912,1,0,blue+red') err('the own old code: ' + JSON.stringify([j.stars, j.total, j.power]));
    if(binList().some(x=>x.p.id==='powne0001')) err('... it brought nothing, and still left a copy in the bin');
    j = (await imp([copy(old)], [copy(later)]))[0]; if(j.stars < 800 || j.total !== 912) err('a newer code took stars away: ' + j.stars);
    // the date a stage was first finished stays a date: read again, and joined (the earlier of the two)
    const t0 = Date.now(); let g = kid({ id:'pgold0001', name:'נוי', gold:{ at:{'hello-0':t0, 'hello-1':1e7}, crown:{'hello-0':1}, shiny:[] } }); g = loadProfile(copy(loadProfile(copy(g)))); if(g.gold.at['hello-0'] !== t0 || g.gold.at['hello-1'] !== 1e7 || g.gold.crown['hello-0'] !== 1) err('the dates of finished stages: ' + JSON.stringify(g.gold));
    g = (await imp([g], [kid({ id:'pgold0001', name:'נוי', gold:{ at:{'hello-0':t0 - 9e7}, crown:{}, shiny:[] } })]))[0]; if(g.gold.at['hello-0'] !== t0 - 9e7) err('... joined: ' + JSON.stringify(g.gold));
    // codes that move every day: three copies of one player at most, and a deleted child stays in the bin
    binSave([]); toBin(kid({ id:'pgone0001', name:'אור' }), 'del'); for(let i=1;i<=6;i++) await imp([kid({ id:'pbina0001', name:'שני', total:i })], [kid({ id:'pbina0001', name:'שני', total:i + 1 })]);
    if(binList().map(x=>x.how + x.p.total).join() !== 'join6,join5,join4,del0') err('the bin after six codes: ' + binList().map(x=>x.how + x.p.total));
    return e; });
  if(r.length) errs.push('joining a player: ' + r.join(' | '));
  await J.context().close();
  }catch(e){ errs.push('joining check stopped: ' + e.message.split('\n')[0]); }

  // ---------- the maths version (math.v) and the day's learning and app minutes move; an old code (no math.v) gets the new warm-up ----------
  try{
  const M = await mk(), big = 12345678;
  const r = await M.evaluate(async big=>{ localStorage.clear(); const k = today();
    const a = newProfile({ name:'גל', grade:3, fav:'ball' }); a.math.done = {'m-g3.big':true}; a.math.skills = { 'g3.col':{ s:2, n:9, ok:7, due:5, up:'', lv:3 }, 'g3.ops':{ s:2, n:9, ok:7, due:5, up:'' } }; a.days[k] = { lessons:2, ms:big, lm:big, app:big + 60000 };
    // a code from before the tracks: a grade-ב׳ player with a grade-א׳ stage done (★3) and no math.v
    const o = newProfile({ name:'רון', grade:2, fav:'ball' }); delete o.math.v; o.math.done = {'m-g1.add20':true}; o.rate = {'m-g1.add20':3};
    STORE = { profiles:[a], cur:a.id }; save();
    const code = await progressCode(), old = 'ROBI1.' + b64(new TextEncoder().encode(JSON.stringify({ profiles:[o], cur:o.id })));
    STORE = { profiles:[], cur:null }; save();
    mergeProgress(await readProgressCode(code)); mergeProgress(await readProgressCode(old));
    const s = JSON.parse(localStorage.getItem(KEY)), A = s.profiles.find(p=>p.name==='גל'), R = s.profiles.find(p=>p.name==='רון');
    return { v:A.math.v, day:A.days[k], done:Object.keys(A.math.done).join(), sk:JSON.stringify(A.math.skills), rv:R.math.v, warm:!!R.math.done['m-g2w.g1.add20'], rate:R.rate['m-g2w.g1.add20'], kept:!!R.math.done['m-g1.add20'] };
  }, big);
  if(r.v !== 2 || r.done !== 'm-g3.big' || !r.day || r.day.lm !== big || r.day.app !== big + 60000 || r.day.ms !== big) errs.push('math.v or the day minutes did not move: ' + JSON.stringify(r));
  // the level the next lesson of a stage starts at moves too; a stage from before it has none
  if(r.sk !== '{"g3.col":{"s":2,"due":5,"up":"","n":9,"ok":7,"lv":3},"g3.ops":{"s":2,"due":5,"up":"","n":9,"ok":7}}') errs.push('the level of a maths skill did not move: ' + r.sk);
  if(r.rv !== 2 || !r.warm || r.rate !== 3 || !r.kept) errs.push('an old code did not get the new warm-up: ' + JSON.stringify(r));
  await M.context().close();
  }catch(e){ errs.push('maths version check stopped: ' + e.message.split('\n')[0]); }

  // ---------- saved data from earlier versions loads as it was ----------
  try{
  const E = await mk(), long = 'אלכסנדרה-מרגריטה כהן';
  // names as families typed them (< >, a name a keyboard let past 16 letters, a tab from a paste) and a lesson left open overnight
  await E.evaluate(o=>{ localStorage.clear(); localStorage.setItem(KEY, JSON.stringify(o)); }, { cur:'pold0001', profiles:[
    { id:'pold0001', name:'דני <3', grade:3, stars:120, days:{ '2026-12-02':{lessons:1, ms:89999360} } }, { id:'pold0002', name:'אור>שי' }, { id:'pold0003', name:long }, { id:'pold0004', name:'טל\tרון' } ] });
  await E.reload(); await E.waitForTimeout(400);
  const kept = await E.evaluate(()=>{ splash(); save(); const s = JSON.parse(localStorage.getItem(KEY));
    return { names: s.profiles.map(p=>p.name), ms: s.profiles[0].days['2026-12-02'].ms, stars: s.profiles[0].stars, shown: [...document.querySelectorAll('.pbtn b')].map(b=>b.textContent) }; });
  const want = ['דני <3', 'אור>שי', long, 'טל רון'];
  if(kept.names.join('|') !== want.join('|') || kept.shown.join('|') !== want.join('|')) errs.push('saved names changed: ' + JSON.stringify(kept));
  if(kept.ms !== 89999360 || kept.stars !== 120) errs.push('saved numbers changed: ' + JSON.stringify(kept));
  await E.evaluate(()=>profileForm(STORE.profiles[2])); await E.click('#pf button[type=submit]');
  if(await E.evaluate(n=>STORE.profiles[2].name !== n, long)) errs.push('saving the edit form cut a long name');
  // the first version's progress moves into the first player, and its old copy goes once the move is saved
  const v1 = { stars:222, total:152, done:{'hello-0':true}, words:{hello:{s:2, due:1795712400469, up:'2026-11-23'}}, stickers:{}, owned:{color:['blue']}, color:'blue', hat:'none', settings:{he:true}, days:{}, heard:{}, intro:true };
  await E.evaluate(v=>{ localStorage.clear(); localStorage.setItem(OLD_KEY, JSON.stringify(v)); }, v1);
  await E.reload(); await E.waitForTimeout(400);
  const mv = await E.evaluate(()=>{ save(); const s = JSON.parse(localStorage.getItem(KEY)); return { v1: localStorage.getItem(OLD_KEY) !== null, n: s.profiles.length, stars: s.profiles[0].stars, word: s.profiles[0].words.hello.s }; });
  if(mv.v1 || mv.n !== 1 || mv.stars !== 222 || mv.word !== 2) errs.push('first-version progress not moved: ' + JSON.stringify(mv));
  // a first-version copy that cannot be read, or that an earlier version already moved, is never deleted
  for(const [v, k] of [['{"stars":5,', null], [JSON.stringify(v1), JSON.stringify({cur:null, profiles:[]})]]){
    await E.evaluate(([v, k])=>{ localStorage.clear(); localStorage.setItem(OLD_KEY, v); if(k) localStorage.setItem(KEY, k); }, [v, k]);
    await E.reload(); await E.waitForTimeout(400);
    const left = await E.evaluate(()=>{ STORE.profiles.push(newProfile({name:'חדש'})); save(); return localStorage.getItem(OLD_KEY); });
    if(left !== v) errs.push('a first-version copy that was not moved now was deleted: ' + v); }
  }catch(e){ errs.push('earlier versions check stopped: ' + e.message.split('\n')[0]); }
  console.log(errs.length?errs:'no errors'); await b.close();
})();
