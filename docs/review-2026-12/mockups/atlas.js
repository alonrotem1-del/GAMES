/* scratch: an atlas of every kind of screen, as a child in the middle of the game sees it.
   node atlas.js [size ...]   sizes: phone (393x851), ipadp (820x1180), ipadl (1180x820), small (320x568) */
const path = require('path'), fs = require('fs');
const { chromium } = require(require.resolve('playwright', { paths:['/home/user/GAMES/tests'] }));
const GAME = 'file:///home/user/GAMES/robi/index.html', OUT = '/tmp/claude-0/s/597170894939/scratchpad/atlas';
const SIZES = { phone:[393,851], ipadp:[820,1180], ipadl:[1180,820], small:[320,568], land:[851,393] };
const want = process.argv.slice(2); 
const seed = () => { localStorage.clear();
  const tips = Object.assign({ tour:true, gift:true, team:true, match5:true, slime:true, pet:true, crea:true, v143:true, cele:true, chooser:true, flip:true }, coachMarks());
  const mk = o => newProfile(Object.assign({ stars:340, total:900, visits:20, tips:{...tips} }, o));
  const a = mk({ name:'נועם', gender:'m', grade:2, fav:'ball', color:'green' in {} ? 'green' : 'blue' });
  const b = mk({ name:'יעל', gender:'f', grade:5, fav:'squish' });
  const c = mk({ name:'איתי', gender:'m', grade:1, fav:'ball' });
  b.eng = { lv:3, sk:0, pl:1, by:'test', at:Date.now(), f:[-1,3,3] };
  PATH.slice(0, 16).forEach((n,i)=>{ a.done[n.id]=true; (a.rate=a.rate||{})[n.id] = 1 + i%3; });
  PATH3.slice(0, 8).forEach((n,i)=>{ b.done[n.id]=true; (b.rate=b.rate||{})[n.id] = 1 + (i+1)%3; });
  [[a,2],[b,5],[c,1]].forEach(([p,g])=>{ mathPath(g).slice(0, 14).forEach((n,i)=>{ p.math.done[n.id]=true; (p.rate=p.rate||{})[n.id] = 1 + i%3; }); });
  UNITS.slice(0,4).forEach(u=>u.words.forEach((w,i)=>{ a.words[w.en]={ s:1+i%4, due:Date.now()+(i%3?1:-1)*864e5, up:today() }; }));
  UNITS.slice(0,4).forEach(u=>{ a.stickers[u.id]=true; });
  for(const p of [a,b]){ CARDS.filter((_,i)=>i%3===0).forEach(k=>{ p.cards[k.id]=1; }); p.pet = { type:'cat', name:'פיצי', xp:12, food:60, fed:0 }; }
  for(const p of [a,b,c]) for(let d=0; d<9; d++){ const t = new Date(Date.now()-d*864e5), k = t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'); if(d%4!==3) p.days[k] = { lessons:1+d%3, ms:9e5+d*6e4, lm:6e5, app:1e6 }; }
  STORE = { profiles:[a,b,c], cur:a.id }; save(); };
const E = src => async p => { await p.evaluate(src); };
const en = it => E(`(()=>{ document.querySelectorAll('.overlay').forEach(o=>o.remove()); L=null; runEnglish(PATH.find(n=>n.id==='animals-0')||PATH[8]); L.items=[${it}]; L.i=0; nextItem(); })()`);
const ma = (sk, lvl) => E(`(()=>{ document.querySelectorAll('.overlay').forEach(o=>o.remove()); L=null; runLesson({ id:'t.${sk}', kind:'mlearn', grade:${sk[1]}, skill:'${sk}', unit:MUNITS[${sk[1]}][0] }, [{ t:'math', skill:'${sk}', lvl:${lvl}, key:'${sk}', lo:1 }], { finish:()=>hub(), back:()=>hub(), restart:()=>{} }); })()`);
const who = i => `S = STORE.profiles[${i}]; STORE.cur = S.id;`;
const clean = `document.querySelectorAll('.overlay').forEach(o=>o.remove()); fx.innerHTML=''; L=null;`;
const A = `UNITS[2].words`;
const SHOTS = [
 ['01-welcome-new', E(`(()=>{ const s=STORE; STORE={profiles:[],cur:null}; splash(); STORE=s; })()`)],
 ['02-profiles', E(`splash()`)],
 ['03-profile-form', E(`profileForm()`)],
 ['04-hub-new', E(`${clean} (()=>{ const q=newProfile({name:'נועם',grade:2,fav:'ball',tips:{...STORE.profiles[0].tips}}); S=q; hub('tour'); })()`)],
 ['05-hub-mid', E(`${clean} ${who(0)} hub()`)],
 ['06-hub-girl', E(`${clean} ${who(1)} hub()`)],
 ['07-fav', E(`${who(0)} favChooser()`)],
 ['08-tour1', E(`${clean} hub(); tourRun('replay')`)],
 ['10-enmap', E(`tourClose(); ${clean} ${who(0)} englishMap()`)],
 ['11-enmap-l3', E(`${who(1)} englishMap()`)],
 ['12-mathmap-num', E(`${who(0)} MTAB[S.id+':2']='num'; mathMap(2)`)],
 ['13-mathmap-geo', E(`MTAB[S.id+':2']='geo'; mathMap(2)`)],
 ['14-mathmap-g5', E(`${who(1)} mathMap(5)`)],
 ['20-intro', en(`{t:'intro', words:${A}.slice(0,3), noStar:true}`)],
 ['21-listen', E(`${who(0)}`), en(`{t:'listen', w:${A}[0], prefer:${A}.slice(0,4)}`)],
 ['22-yesno', en(`{t:'yesno', w:${A}[0], yes:true}`)],
 ['23-kick', en(`{t:'kick', w:${A}[0], prefer:${A}.slice(0,4)}`)],
 ['24-read', en(`{t:'read', w:${A}[1], prefer:${A}.slice(0,4)}`)],
 ['25-spell', en(`{t:'spell', w:${A}[0]}`)],
 ['26-order', en(`{t:'order', w:WORDMAP.get('firefighter'), text:frameOf(WORDMAP.get('firefighter'))}`)],
 ['27-sound', en(`{t:'sound', w:WORDMAP.get('cheese')}`)],
 ['28-abc', E(`${clean} runEnglish(PATH.find(n=>n.kind==='abc'))`)],
 ['29-lesson-first', E(`${clean} runEnglish(PATH.find(n=>n.id==='food-0')||PATH[12])`)],
 ['30-right', en(`{t:'listen', w:${A}[0], prefer:${A}.slice(0,4)},{t:'listen', w:${A}[1], prefer:${A}.slice(0,4)}`), E(`[...document.querySelectorAll('#stage .choice')].find(b=>b._o===L.items[L.i].w).click()`), 350],
 ['31-wrong', en(`{t:'listen', w:${A}[0], prefer:${A}.slice(0,4)},{t:'listen', w:${A}[1], prefer:${A}.slice(0,4)}`), E(`[...document.querySelectorAll('#stage .choice')].find(b=>b._o!==L.items[L.i].w).click()`), 350],
 ['32-cele', E(`${clean} runEnglish(PATH[17]); L.items=L.items.slice(0,1); L.scored=8; L.firstOk=8; englishFinish(L)`), 1600],
 ['33-story', E(`${clean} ${who(1)} runEnglish(PATH3[6])`)],
 ['34-gap', E(`L.items=[{t:'gap', w:S3MAP.get('where-3')}]; L.i=0; nextItem()`)],
 ['35-scene', E(`L.items=[{t:'listen', w:S3MAP.get('where-3'), opts:picOpts(S3MAP.get('where-3'))}]; L.i=0; nextItem()`)],
 ['36-album', E(`${clean} ${who(0)} album('stickers')`)],
 ['37-album-words', E(`album('words')`)],
 ...[['g1.add10',1],['g1.cmp',1],['g2.time',2],['g2.solid',2],['g2.as100',2],['g3.table',2],['g3.div2510',1],['g4.comp',1],['g3.col',2],['g5.f2d',1],['g6.pct',1],['g1.clock',1],['g1.coins',1],['g1.word',1],['g4.ldiv',1],['g5.equiv',1],['g6.ratio',1],['g4.vmul',1]].map(([s,l],i)=>[`4${i.toString(36)}-m-${s}`, E(`${who(0)} if(!SK['${s}']) throw Error('no skill ${s}')`), ma(s,l)]),
 ['50-m-wrong', E(`${clean}`), ma('g1.add10', 1), E(`(()=>{ const k=[...document.querySelectorAll('#stage .choice, #stage .key, #stage .np button')]; k[0]&&k[0].click(); })()`), 400],
 ['51-shophub', E(`${clean} ${who(0)} hub(); shopHub()`)],
 ['52-cards', E(`shop('cards')`)],
 ['53-ship', E(`shop('ship')`)],
 ['54-pet', E(`shop('pet')`)],
 ['55-robi', E(`shop('robi')`)],
 ['56-power', E(`shop('power')`)],
 ['57-slime', E(`slimeLab()`), 900],
 ['58-team', E(`${clean} teamScreen()`)],
 ['59-creatures', E(`${clean} creatureHome()`)],
 ['60-shelf', E(`${clean} shelfScreen()`)],
 ['61-pack', E(`${clean} hub(); openPack(true)`), 900],
 ['62-card', E(`${clean} shop('cards'); showCard(CARDS.find(c=>c.leg)||CARDS[0])`), 700],
 ['63-parent-gate', E(`${clean} hub(); parentGate()`)],
 ['64-parents-prog', E(`${clean} PSEC='prog'; parents()`)],
 ['65-parents-set', E(`PSEC='set'; parents()`)],
 ['66-parents-more', E(`PSEC='more'; parents()`)],
 ['67-break', E(`${clean} hub(); breakTime()`)],
 ['68-exit', E(`${clean}`), en(`{t:'listen', w:${A}[0], prefer:${A}.slice(0,4)}`), E(`confirmExit()`)],
 ['69-gold', E(`${clean} hub(); goldSheet(()=>{})`)],
];
(async () => {
  const b = await chromium.launch(); const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
  for(const sz of want.length ? want : ['phone']){ const [W,H] = SIZES[sz]; const dir = path.join(OUT, sz); fs.mkdirSync(dir, { recursive:true });
    const c = await b.newContext({ viewport:{ width:W, height:H }, deviceScaleFactor: +(process.env.DSF||1.5), isMobile:true, hasTouch:true });
    await c.addInitScript(() => { window.SpeechSynthesisUtterance = class { constructor(t){ this.text=t; } }; const ss = window.speechSynthesis; if(ss){ ss.getVoices=()=>[]; ss.speak=u=>setTimeout(()=>u.onend&&u.onend(),10); ss.cancel=()=>{}; } });
    const p = await c.newPage(); let cur=''; p.on('pageerror', e => console.log(sz, cur, 'pageerror', e.message));
    await p.goto(GAME); await p.waitForTimeout(300); await p.evaluate(seed); await p.reload(); await p.waitForTimeout(400); await p.click('.pbtn'); await p.waitForTimeout(400);
    for(const [name, ...steps] of SHOTS){ if(only && !only.test(name)) continue; cur = name;
      try{ let w = 650; for(const s of steps){ if(typeof s==='number') w = s; else await s(p); } await p.waitForTimeout(w); await p.screenshot({ path:path.join(dir, name+'.png') }); }catch(e){ console.log(sz, name, e.message.split('\n')[0]); }
    }
    await c.close(); }
  await b.close(); console.log('done');
})();
