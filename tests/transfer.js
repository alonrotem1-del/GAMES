const { chromium } = require('playwright');
require('fs').mkdirSync(require('path').join(__dirname, 'out'), {recursive:true});
// Moving players to another device: copy the code on one, paste on a fresh one, leave one player behind.
(async () => {
  const b = await chromium.launch(); const errs = [];
  const mk = async (o) => { const ctx = await b.newContext({ viewport:{width:405,height:760}, isMobile:true, hasTouch:true, ...o });
    await ctx.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text=t; } };
      const ss = window.speechSynthesis; if(ss){ ss.getVoices=()=>[]; ss.speak=u=>setTimeout(()=>u.onend&&u.onend(),10); ss.cancel=()=>{}; } });
    const p = await ctx.newPage(); p.on('pageerror', e=>errs.push(e.message)); await p.goto('file://' + require('path').join(__dirname, '..', 'robi', 'index.html')); await p.waitForTimeout(300); return p; };
  const A = await mk();
  await A.evaluate(()=>{ localStorage.clear(); const mkp=(n,g,gr,st)=>{ const q=newProfile({name:n, gender:g, grade:gr, stars:st}); q.fav='ball'; q.visits=4; return q; };
    const a=mkp('ליאו','m',2,410), r=mkp('רומי','f',1,95), y=mkp('יולי','f',5,30); STORE={profiles:[a,r,y],cur:a.id}; save(); });
  await A.reload(); await A.waitForTimeout(300); await A.click('.pbtn'); await A.waitForSelector('.hub');
  await A.evaluate(()=>parents()); await A.click('[data-sec="move"]'); await A.click('[data-x="copy"]'); await A.waitForTimeout(400);
  const code = await A.$eval('[data-x="out"]', t=>t.value);
  const B = await mk();
  await B.evaluate(()=>{ localStorage.clear(); STORE={profiles:[],cur:null}; save(); splash(); });
  await B.click('.linkbtn'); await B.fill('.overlay [data-x="in"]', code); await B.click('.overlay [data-x="get"]'); await B.waitForTimeout(300);
  await B.locator('.overlay .xpick label', {hasText:'יולי'}).locator('input').uncheck();
  await B.screenshot({ path: require('path').join(__dirname, 'out', 'xfer-pick.png') });
  await B.click('.overlay [data-x="yes"]'); await B.waitForTimeout(1300);
  const got = await B.evaluate(()=>STORE.profiles.map(p=>p.name+' '+p.stars).join(', ')); console.log('imported:', got); if(got !== 'ליאו 410, רומי 95') errs.push('wrong players moved: ' + got);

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
      slime:{shelf:[{name:X, color:'mint'}, {name:'גלקסיה', color:X, addins:[X]}]},
      days:{ [day]:{lessons:X, ms:600000, known:X}, [X]:{lessons:1, ms:60000} } },
    { id:'pjoni01', name:"ג'וני", gender:'m', grade:3, stars:12 } ] };
  try{
  const C = await mk({ bypassCSP:true });
  await C.evaluate(()=>{ localStorage.clear(); STORE={profiles:[],cur:null}; save(); splash(); });
  await C.click('.linkbtn'); await C.fill('.overlay [data-x="in"]', 'ROBI1.' + Buffer.from(JSON.stringify(evil)).toString('base64'));
  await C.click('.overlay [data-x="get"]'); await xss(C, 'import preview');
  await C.click('.overlay [data-x="yes"]'); await C.waitForTimeout(1300); await xss(C, 'after import');
  const clean = async (p, where) => { const r = await p.evaluate(()=>{ const a = STORE.profiles[0];
      return { json: JSON.stringify(STORE), cur: STORE.cur, ids: STORE.profiles.map(q=>q.id), names: STORE.profiles.map(q=>q.name), stars: a.stars, grade: a.grade, gender: a.gender,
        pet: a.pet && a.pet.name, pets: (a.pets||[]).map(q=>q.name), xp: a.pet && a.pet.xp, fav: a.fav, hint: a.power.hint, card: a.cards.c10, lessons: a.days[Object.keys(a.days)[0]].lessons,
        bad: ['full','paid','ent','legacy'].filter(k=>k in STORE || STORE.profiles.some(q=>k in q)) }; });
    const fail = m => errs.push(where + ': ' + m);
    if(/[<>]/.test(r.json)) fail('< or > still stored');
    if(!r.ids.every(id=>/^p[a-z0-9]{4,30}$/.test(id)) || r.cur !== r.ids[0]) fail('bad ids ' + JSON.stringify([r.cur, r.ids]));
    if(!r.names[0].startsWith('רו"ני') || r.names[1] !== "ג'וני") fail('names changed: ' + JSON.stringify(r.names));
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
    delete S.fav; hub(); toastLite(X); }, '">' + X);
  await xss(C, 'hub, raw values'); await C.click('.favgrid [data-v="ball"]');
  for(const [k, f] of [['profile form', ()=>profileForm(S)], ['pet shop', ()=>shop('pet')], ['ship', ()=>shop('ship')], ['power shop', ()=>shop('power')],
      ['math map', ()=>mathMap(S.grade===1?2:1)], ['creatures', ()=>creatureHome()], ['slime lab', ()=>slimeLab(hub)], ['splash', ()=>splash()], ['parents zone', ()=>parents(S.id)]]){
    await C.evaluate(f); await xss(C, k + ', raw values'); }
  await C.evaluate(()=>profileForm(S));
  if(!await C.evaluate(()=>document.getElementById('pname').value === S.name)) errs.push('edit form breaks a name with a double quote');
  // the stored hostile values are cleaned again on the next start
  await C.reload(); await C.waitForTimeout(400); await xss(C, 'reload after raw values');
  if(await C.evaluate(()=>/[<>]/.test(JSON.stringify(STORE)))) errs.push('stored < > not cleaned at start-up');
  // ג'וני survives a full round trip: copy the code here, read it back
  const back = await C.evaluate(async ()=>(await readProgressCode(await progressCode())).profiles.map(p=>p.name));
  if(!back.includes("ג'וני")) errs.push('round trip lost ג\'וני: ' + back);
  // import limits: oversized and gzip-bomb codes, too many players, players that are not objects, bad or repeated ids
  const lim = await C.evaluate(async ()=>{
    const enc = o => 'ROBI1.' + b64(new TextEncoder().encode(JSON.stringify(o)));
    const rd = async c => { try{ return await readProgressCode(c); }catch(e){ return null; } };
    const bomb = 'ROBI1z.' + b64(await viaStream(new TextEncoder().encode(JSON.stringify({profiles:[{id:'pbomb1', name:'a'.repeat(3e6)}]})), new CompressionStream('gzip')));
    const ids = await rd(enc({cur:'<b>', profiles:[{id:'<b>', name:'א'}, {id:'pgood1', name:'ב'}, {id:'pgood1', name:'ג'}]}));
    const team = n => enc({profiles:Array.from({length:n}, (_, i)=>({id:'pmany'+i, name:'x'+i}))});
    return { long: await rd('ROBI1z.' + 'A'.repeat(400000)), bomb: await rd(bomb), many: await rd(team(61)),
      notObj: await rd(enc({profiles:[{id:'pfine1', name:'a'}, 'x']})), arr: await rd(enc({profiles:[[1]]})),
      ids: ids && [ids.cur, ...ids.profiles.map(p=>p.id)], thirteen: !!await rd(team(13)), bombLen: bomb.length };
  });
  if(lim.long || lim.bomb || lim.many || lim.notObj || lim.arr) errs.push('import limits not enforced: ' + JSON.stringify({long:!!lim.long, bomb:!!lim.bomb, many:!!lim.many, notObj:!!lim.notObj, arr:!!lim.arr}));
  if(!lim.thirteen) errs.push('a code with 13 players should still be read (12 move at a time)');
  if(!lim.ids || !lim.ids.slice(1).every(id=>/^p[a-z0-9]{4,30}$/.test(id)) || new Set(lim.ids.slice(1)).size !== 3 || lim.ids[0] !== lim.ids[1] || lim.ids[2] !== 'pgood1') errs.push('ids not fixed: ' + JSON.stringify(lim.ids));
  }catch(e){ errs.push('crafted code check stopped: ' + e.message.split('\n')[0]); }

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
  if(o.names.join() !== "דנה,שחקן,שחקן,שחקן,שחקנית,ג'וני") errs.push('players with empty names lost or not named: ' + o.names);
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
  console.log(errs.length?errs:'no errors'); await b.close();
})();
