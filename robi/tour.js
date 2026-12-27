'use strict';
/* =========================================================
   ROBI — Robi's tour (הסיור של רובי), his one-time tips, and his first-time explanations
   The tour walks the real screens: the home screen (its "חנות ואוספים" button), then the parts of the shop, the cards first and the others
   in the order of their tab row (the slime lab, the pet, the aids, the ship, Robi's look), then home again for the parents' zone. The screen is dimmed, the
   place Robi talks about is lit, and Robi's card says what is there, shown and read aloud in every grade. Its last tap starts the first
   lesson. Skip, Back, Escape or an error always end it on the home screen.
   The tips: a card that does not block, once per child, the first time a child reaches a ready team, the slime lab, the pet tab once an
   egg can be bought, and the creature home. A new child's first lesson ends with enough stars for a pack, and the shop tour follows.
   First-time explanations (coachFor): the first time a child meets each kind of exercise, the end of a lesson, the pack chooser and a card
   flip, Robi says (and shows) what to do and which button to press.
   Marks live in S.tips (per child): tour, gift, team, match5, slime, pet, crea; c.<kind> for each kind of exercise, cele, chooser, flip;
   v143 (this child's marks are of version 1.4.3). Only a new child gets S.tips (profileForm); a player without it is from before the
   tour and gets one offer instead.
   Uses globals from core.js and rewards.js. No line holds the child's name, a real person's name or a football player's name.
   ========================================================= */

/* Every line Robi says. Numbers are words, made from the game's own numbers (heNum, heCount), no emoji, and no "לך" / "שלך"
   (the voice reads them as for a boy). A step can add sp: the same line with vowel marks, spoken instead, if the voice misreads a word. */
function tourLines(){
  const MATCH = 'הכפתור הזה נדלק, והקבוצה משחקת נגד החייזרים!', TEAM = heCount(MATCH_MIN,'שחקן','שחקנים');
  return {
    hello: 'נעים להכיר, אני רובי! בכל שיעור אוספים כוכבים, והם נשמרים פה, למעלה. בכוכבים קונים הרבה דברים!',
    helloAgain: `${G('בוא','בואי')} נעשה סיור! בכל שיעור אוספים כוכבים, והם נשמרים פה, למעלה. בכוכבים קונים הרבה דברים!`,
    shopIn: `כאן נכנסים לחנות ולכל האוספים: קלפים, סליים, חיות ועוד. ${G('בוא','בואי')} נתחיל בקלפים!`,
    cards: `פה קונים חבילות קלפים: כדורגל, סקווישים, חייזרים ועוד. בכל חבילה ${heCount(PACK_SIZE,'קלף','קלפים')}.`,
    price: `חבילה מסדרה אחת עולה ${heCount(PACK_COST,'כוכב','כוכבים')}, וחבילה מעורבת עולה ${heNum(MIX_COST)}.`,
    team: `פה קבוצת הכדורגל. כשיש בה ${TEAM}, היא משחקת נגד החייזרים, פעם ביום, וכל משחק נותן כוכבים!`,
    album: 'וזה האלבום: כל קלף שמקבלים נכנס לכאן. קלף עם סימן שאלה אפשר לקנות בכוכבים.',
    ship: 'זאת החללית שלי! בכוכבים קונים לה נוף לחלון ודברים. נוגעים בדברים, ואני משחק איתם.',
    pet: `פה בוחרים ביצה, ב${heCount(PET_COST,'כוכב','כוכבים')}. אחרי ${heCount(petHatchLessons(),'שיעור','שיעורים')} היא בוקעת, ובכל שיעור החיה גדלה!`,
    petHave: 'פה החיה. בכל שיעור היא גדלה, ואפשר גם לפנק אותה בכוכבים.',
    aids: 'ופה עזרים לשיעור: רמז עוזר בשאלה קשה, וחמישים חמישים מסתיר חצי מהתשובות הלא נכונות.',
    double: `וכוכבים כפולים: ב${heCount(DOUBLE_LESSONS,'שיעור','שיעורים')}, כל כוכב נספר פעמיים! בשיעור, העזרים מחכים למעלה.`,
    robi: 'ופה מלבישים אותי: צבע, כובע ומשקפיים. גם את זה קונים בכוכבים!',
    slime: 'וכאן הסליים, ליד כל השאר! מותחים אותו, ובכוכבים קונים לו צבעים ונצנצים.',
    parents: 'ולהורה: פה רואים את ההתקדמות ומשנים הגדרות. נכנסים בתרגיל כפל, כדי שרק מבוגר ייכנס, ומשם אפשר להפעיל את הסיור שוב.',
    go: `${G('מוכן','מוכנה')}? לוחצים פה ומתחילים את השיעור הראשון. יאללה!`,
    goOn: 'לוחצים פה וממשיכים במסע. יאללה!',
    offer: 'יש לי משהו חדש להראות: איך הקבוצה משחקת נגד החייזרים, ועוד כמה דברים. זה קצר!',
    gift: 'מתנה ממני: חבילת קלפים! לוחצים על הכפתור הצהוב כדי לפתוח.',
    team0: `זאת קבוצת הכדורגל. שחקנים מגיעים מחבילות הכדורגל. כשיש ${TEAM}, ${MATCH}`,
    teamN: n => `כשיש ${TEAM}, ${MATCH} עוד ${heCount(MATCH_MIN - n,'שחקן','שחקנים')}, וזה קורה!`,
    team5: 'לוחצים פה, והמשחק מתחיל! גם הפסד נותן כוכבים.',
    played: 'היום הקבוצה כבר שיחקה. מחר הכפתור יידלק שוב!',
    match5: 'הקבוצה מוכנה! יש מספיק שחקנים כדי לשחק נגד החייזרים. לוחצים על הקבוצה!',
    match5Hub: 'הקבוצה מוכנה! יש מספיק שחקנים כדי לשחק נגד החייזרים. לוחצים על חנות ואוספים, אחר כך על הקלפים, ואז על הקבוצה.',
    slimeTip: `${G('משוך','משכי')} את הסליים עם האצבע! מה שקונים פה קונים פעם אחת, והוא נשאר לתמיד.`,
    petTip: `יש מספיק כוכבים לביצה! ${G('לחץ על הביצה שאתה רוצה','לחצי על הביצה שאת רוצה')}.`,
    mtabs: `יש עכשיו ${heCount(2, 'מסלול', 'מסלולים')}: מספרים, וצורות ומדידות. לוחצים כאן למעלה כדי לעבור ביניהם.`,
    shopGo: 'עכשיו יש מספיק כוכבים לחבילת קלפים! לוחצים על חנות ואוספים.',
    cardsGo: 'כאן כל האוספים והחנות. לוחצים על הקלפים!',
    buy: `פה קונים חבילות קלפים. בכל חבילה ${heCount(PACK_SIZE,'קלף','קלפים')}. חבילה מסדרה אחת עולה ${heCount(PACK_COST,'כוכב','כוכבים')}, ומעורבת ${heNum(MIX_COST)}. לוחצים על החבילה המעורבת!`,
    scroll: 'הקלפים נכנסו לאלבום! גוללים למטה, עד אגדות הכדורגל.',
    teamGo: 'שחקני הכדורגל משחקים בקבוצה. לוחצים למעלה, על הקבוצה שלי!',
    robiGo: 'ובלחיצה על רובי, מלבישים אותי! לוחצים פה.',
    robiIn: 'פה בוחרים לי צבע, כובע ומשקפיים. גם את זה קונים בכוכבים!',
    parentsGo: 'ולהורה: פה האזור של ההורה. לוחצים, פותרים תרגיל כפל, ונכנסים.',
    parentsIn: 'זה האזור של ההורה: רואים פה כמה זמן למדו ומה קשה. בהגדרות אפשר לכבות את ההקראה בעברית, כשהילד כבר לא צריך אותה, ולהפעיל את הסיור שוב.',
    giftStars: n => `מתנה ממני: עוד ${heCount(n,'כוכב','כוכבים')}! עכשיו יש מספיק לחבילת קלפים. לוחצים על ממשיכים, ונלך לקנות!`,
    giftReady: 'עכשיו יש מספיק כוכבים לחבילת קלפים! לוחצים על ממשיכים, ונלך לקנות!',
    crea: `פה גרים היצורים! כל יצור גדל אחרי ${heCount(CREA_STEPS[0],'שיעור','שיעורים')}, ושוב אחרי ${heNum(CREA_STEPS[1])}.`,
  };
}
let TOUR = null, TIP = null;        // the open tour and the open tip (or offer), each with its own clean-up
const tourLegends = () => LEGENDS.filter(p=>S.cards[p.id]).length;   // the team screen shows each player once: copies don't count
function matchReady(){ return !!S && tourLegends() >= MATCH_MIN && S.matchDay !== today(); }
/* the marks of a child who already plays: no gift, no first-time explanations (they know the games), and nothing about places already used.
   English levels 2 and 3's kinds of exercise came later: no child knew them, so their first-time lines stay due (oldMarks) */
const tourOld = () => Object.assign({tour:true, gift:true, v143:true}, oldMarks(), S.matchDay ? {team:true, match5:true} : {}, S.slime !== undefined ? {slime:true} : {},
  isObj(S.crea) && Object.keys(S.crea).length ? {crea:true} : {});
const tourFresh = () => !S.total && !ownedCount();
/* anything goes wrong: no tour layer or tip is left on screen, the tour never comes back by itself, and a child in the tour lands on the home screen */
function tourFail(e){
  console.warn(e);
  const wasTour = !!TOUR;
  try{ tourClose(); }catch(x){}
  document.querySelectorAll('.tour,.tour-tip').forEach(x=>x.remove()); document.querySelectorAll('.tour-glow').forEach(x=>x.classList.remove('tour-glow'));
  document.documentElement.classList.remove('tour-on');
  TOUR = TIP = null;
  if(S){ if(!isObj(S.tips)) S.tips = tourOld(); S.tips.tour = true; save(); }
  if(wasTour && S && !L && !document.querySelector('.hub')) try{ hub('tour'); }catch(x){ console.warn(x); }
}
/* closes the tour or a tip (the Android back button); true when something was open */
function tourClose(){
  let did = false;
  if(TOUR){ did = TOUR.el.isConnected; TOUR.end(); }
  if(TIP) did = tipClose(true) || did;
  return did;
}

/* ---------------- the tour over the real screens ---------------- */
/* the places Robi lights; "@n" is the n-th match. shop: the home screen's "חנות ואוספים" button; cards: its tile on the "חנות ואוספים"
   screen (shopHub, rewards.js); t…: the tab row that every part of the shop has (the slime lab too) */
const TSEL = { stars:'.hud .pill', shop:'#h-shop', cards:'.shophub .item[data-t="cards"]', parent:'#b-parent', go:'#h-go', en:'#go-en',
  tCards:'.tabs [data-t="cards"]', tSlime:'.tabs [data-t="slime"]', tShip:'.tabs [data-t="ship"]', tPet:'.tabs [data-t="pet"]', tPower:'.tabs [data-t="power"]', tRobi:'.tabs [data-t="robi"]',
  pack:'.packbtn@0', price:'.packbtn .pc@0', mix:'.packbtn[data-s=""] .pc', team:'#team', album:'.cseries h3@0', card1:'.cseries .cbtn@0',
  mixbtn:'.packbtn[data-s=""]', ball:'.cseries[data-ser="ball"] h3', match:'#match', psec:'.parents .psec', slime:'.sl-mat',
  ship:'.ship2', petpick:'.petpick', petbox:'.petbox', aid0:'.prow@0', aid1:'.prow@1', aid2:'.prow@2', robi:'.shopbox .robi' };
const tq = k => { const [s, n] = TSEL[k].split('@'); return n === undefined ? document.querySelector(s) : document.querySelectorAll(s)[+n] || null; };
/* the screen on show: 'hub', 'shophub' (the "חנות ואוספים" screen), or the shop's open part ('cards', … and 'slime': its tab row's lit tab) */
const tourScr = () => document.querySelector('.hub') ? 'hub' : document.querySelector('.shophub') ? 'shophub' : document.querySelector('.parents') ? 'parents'
  : document.getElementById('match') ? 'team' : document.querySelector('.gate') ? 'gate' : ((app.querySelector('.tabs .on') || {}).dataset || {}).t || '';
/* the parents' zone is reached only through its gate, by a tap: a step there is skipped when it is not on show. shop('slime') opens the slime lab */
function tourGo(scr){ if(tourScr() !== scr){ if(scr === 'hub') hub('tour'); else if(scr === 'shophub') shopHub(); else if(scr === 'team') teamScreen(); else if(scr !== 'parents') shop(scr); } }
/* the panel a place scrolls in (not a box that only hides its overflow, like the hub scene) */
const tourPanel = e => { for(let p = e.parentElement; p && p !== app; p = p.parentElement){ const o = getComputedStyle(p).overflowY; if(o==='auto' || o==='scroll') return p; } return null; };
/* fully in view: on the screen, and inside the part of its panel that shows */
const tourSeen = e => { const r = e.getBoundingClientRect(), p = tourPanel(e), b = p ? p.getBoundingClientRect() : {top:0, bottom:innerHeight};
  return r.width > 0 && r.top >= Math.max(0, b.top) - 1 && r.bottom <= Math.min(innerHeight, b.bottom) + 1; };
/* brings a place into view by scrolling its panel only: scrollIntoView would also scroll the hub scene's own drawing */
function tourScroll(e, block, smooth){
  const p = tourPanel(e); if(!p) return;
  const r = e.getBoundingClientRect(), b = p.getBoundingClientRect();
  const d = block==='center' ? (r.top + r.bottom) / 2 - (b.top + b.bottom) / 2 : block==='start' ? r.top - b.top - 10 : block==='end' ? r.bottom - b.bottom + 10
    : r.top < b.top ? r.top - b.top - 10 : r.bottom > b.bottom ? r.bottom - b.bottom + 10 : 0;
  const calm = !smooth || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(d) p.scrollTo({ top:p.scrollTop + d, behavior:calm ? 'instant' : 'smooth' });
}
/* the steps in order. mode: 'first' (a new child: hello, then the first lesson right away), 'shop' (after that first lesson: the child taps
   "חנות ואוספים" and its cards, buys a pack, scrolls to the album, opens the team, then the slime lab, the pet, the aids, the ship, dresses
   Robi by his tab and the parents' zone; its last tap starts the next lesson), 'replay' (the "?" on the hub, the parents' row), 'short'
   (the offer to a child from before the tour: only places never used, in the same order, no aids and no parents' step).
   After the cards, the other parts come in the order of the shop's tab row (shopParts, rewards.js), each on its own screen with its tab lit.
   A step with tap waits for the child's own tap on the lit place (no Next button), and for what the tap opens (tap() is true there);
   a step with scroll waits for the child to scroll the lit place into view */
const TOUR_ORDER = ['hello', 'shopIn', 'cards', 'price', 'team', 'album', 'slime', 'pet', 'aids', 'double', 'ship', 'robi', 'parents', 'go'];
const TOUR_FIRST = ['hello', 'go'];
const TOUR_SHOP = ['shopGo', 'cardsGo', 'buy', 'scroll', 'teamGo', 'teamIn', 'slime', 'pet', 'aids', 'double', 'ship', 'robiGo', 'robiIn', 'parentsGo', 'parentsIn', 'go'];
const tourCopies = () => Object.values(S.cards || {}).reduce((a, b)=>a + (+b || 0), 0);
function tourSteps(mode){
  const c0 = tourCopies(), W = tourLines(), noLesson = !Object.keys(S.done).length && !Object.keys(S.math.done).length, fs = favSeries();
  const chips = MATCH_PRIZE.map((n, i)=>`<span>${['🏆','🤝','💪'][i]} <b class="tour-n">+${n}</b>⭐</span>`).join('');
  const all = {
    hello:  { scr:'hub', at:['stars'], t: mode==='first' && tourFresh() ? W.hello : W.helloAgain, pic:'⭐ ⭐ ⭐' },
    shopIn: { scr:'hub', at:['shop'], t:W.shopIn },        // the home screen's "חנות ואוספים" button
    cards:  { scr:'cards', at:['pack', 'tCards'], t:W.cards, pic:fs.map(s=>s.e).join(' ') },
    price:  { scr:'cards', at:['price', 'mix'], t:W.price, pic:`<span>${fs[0].e} <b class="tour-n">${PACK_COST}</b>⭐</span><span>🎲 <b class="tour-n">${MIX_COST}</b>⭐</span>` },
    team:   { scr:'cards', at:['team'], t:W.team, mark:'team',       // the team screen's first tip is told here
              pic:`${LEGENDS.slice(0, MATCH_MIN).map(p=>botSVG(p, 'tiny')).join('')}<span class="tour-vs">🆚</span>👽<span class="tour-chips">${chips}</span>` },
    album:  { scr:'cards', at:['album', 'card1'], t:W.album },
    ship:   { scr:'ship', at:['ship', 'tShip'], t:W.ship },
    pet:    S.pet ? { scr:'pet', at:['petbox', 'tPet'], t:W.petHave } : { scr:'pet', at:['petpick', 'tPet'], t:W.pet, pic:`🥚 <b class="tour-n">${PET_COST}</b>⭐` },
    aids:   { scr:'power', at:['aid0', 'aid1', 'tPower'], t:W.aids, pic:`${POWERS.hint.e} ${POWERS.half.e}` },
    double: { scr:'power', at:['aid2'], t:W.double, pic:POWERS.double.e },
    robi:   { scr:'robi', at:['robi', 'tRobi'], t:W.robi },
    slime:  { scr:'slime', at:['tSlime', 'slime'], t:W.slime },      // the slime lab: its tab, one of the row, and the slime
    parents:{ scr:'hub', at:['parent'], t:W.parents },
    go:     { scr:'hub', at:[tq('go') ? 'go' : 'en'], t: noLesson ? W.go : W.goOn, last:true },
    shopGo: { scr:'hub', at:['shop'], t:W.shopGo, tap:()=>tourScr()==='shophub' },
    cardsGo:{ scr:'shophub', at:['cards'], t:W.cardsGo, tap:()=>tourScr()==='cards' },      // the cards tile of "חנות ואוספים"
    buy:    S.stars >= MIX_COST ? { scr:'cards', at:['mixbtn'], t:W.buy, tap:()=>tourCopies() > c0 && !app.querySelector('.overlay') && tourScr()==='cards',
              pic:`<span>${fs[0].e} <b class="tour-n">${PACK_COST}</b>⭐</span><span>🎲 <b class="tour-n">${MIX_COST}</b>⭐</span>` }
            : { scr:'cards', at:['pack', 'tCards'], t:W.cards + ' ' + W.price },
    scroll: { scr:'cards', at:['ball'], t:W.scroll, scroll:true, pic:'👇 ⚽' },
    teamGo: { scr:'cards', at:['team'], t:W.teamGo, tap:()=>tourScr()==='team' },
    teamIn: { scr:'team', at:['match'], t:W.team, mark:'team',
              pic:`${LEGENDS.slice(0, MATCH_MIN).map(p=>botSVG(p, 'tiny')).join('')}<span class="tour-vs">🆚</span>👽<span class="tour-chips">${chips}</span>` },
    robiGo: { scr:'ship', at:['tRobi'], t:W.robiGo, tap:()=>tourScr()==='robi' },      // the next tab after the ship's
    robiIn: { scr:'robi', at:['robi'], t:W.robiIn },
    parentsGo: { scr:'hub', at:['parent'], t:W.parentsGo, tap:()=>tourScr()==='parents' },
    parentsIn: { scr:'parents', at:['psec'], t:W.parentsIn },
  };
  let ids = mode==='first' ? TOUR_FIRST : mode==='shop' ? TOUR_SHOP : TOUR_ORDER;
  if(mode==='short'){
    const none = !ownedCount(), use = { shopIn:none, cards:none, price:none, album:none, team:!S.matchDay, ship:!S.owned.ship.length, pet:!S.pet,
      robi:S.owned.hat.length <= 1 && S.owned.face.length <= 1, slime:S.slime===undefined };
    ids = TOUR_ORDER.filter(id=>use[id] && (id!=='slime' || typeof slimeLab==='function'));
    if(!ids.length) ids = ['team'];
    ids.push('go');
  }
  return ids.filter(id=>id!=='slime' || typeof slimeLab==='function').map(id=>Object.assign({id}, all[id]));
}
function tourRun(mode){
  try{
    tourClose();
    if(!S || L || !document.querySelector('.hub')) return false;
    if(!isObj(S.tips)) S.tips = tourFresh() ? {v143:true} : tourOld();
    S.tips.tour = true; if(mode==='shop') S.tips.shop = true; save();          // marked at once: a skip, Back, a closed app or an error never brings it back by itself
    const list = tourSteps(mode);
    if(!list.length) return false;
    tourBuild(mode, list);
    return true;
  }catch(e){ tourFail(e); return false; }
}
function tourBuild(mode, list){
  const lesson = mode==='first' || mode==='shop', lastLabel = mode==='first' ? 'מתחילים! ▶' : mode==='shop' ? 'יאללה! ▶' : 'הבנתי 👍';
  const el = h('div', 'tour');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'סיור עם רובי');
  el.innerHTML = `<svg class="tour-dim" aria-hidden="true"><defs><mask id="tour-mask"><rect width="100%" height="100%" fill="#fff"/><g class="tour-holes"></g></mask></defs>
      <rect width="100%" height="100%" fill="rgba(8,10,36,.62)" mask="url(#tour-mask)"/></svg>
    <div class="tour-rings"></div><div class="tour-hand" aria-hidden="true">👆</div>
    <button class="tour-skip" type="button">דילוג ✕</button>
    <div class="tour-card">${robiSVG('bob')}<p class="tour-line" aria-live="polite"></p><div class="tour-pic" aria-hidden="true" hidden></div>
      <div class="tour-bar"><button class="tour-spk" type="button" aria-label="לשמוע שוב">${ICON.speaker}</button>
        <div class="tour-dots${list.length > 8 ? ' many' : ''}" aria-hidden="true">${list.map(()=>'<i></i>').join('')}</div><button class="btn btn-go tour-next" type="button"></button></div></div>`;
  document.body.appendChild(el);       // over every screen the tour walks to: a new screen does not take it away
  document.documentElement.classList.add('tour-on');      // a phone on its side: the ship and the eggs are drawn smaller (tour.css)
  const $ = s => el.querySelector(s), card = $('.tour-card'), next = $('.tour-next'), hand = $('.tour-hand'), skip = $('.tour-skip');
  let i = 0, alive = true, lit = '', nudged = -1;
  const ro = typeof ResizeObserver==='function' ? new ResizeObserver(()=>place()) : null;
  const key = e => { if(e.key==='Escape'){ SFX.tap(); end(); } };
  /* the listeners and the panels' strips go with the tour, however it ends (an error too: tourFail then finds nothing left to close) */
  const off = () => { removeEventListener('resize', place); removeEventListener('keydown', key); if(ro) ro.disconnect(); unpad(); };
  /* go: the last step's lit button runs (the first lesson starts). Any other end, away from home, lands on the home screen */
  function end(go){
    if(!alive) return; alive = false;
    if(TOUR===T) TOUR = null;
    off();
    const was = el.isConnected, target = go && was && tq(list[i].at[0]);
    el.remove(); if(was) hush(); document.documentElement.classList.remove('tour-on');
    if(target) target.click();
    else if(S && !L && tourScr() !== 'hub'){ try{ hub('tour'); }catch(e){ console.warn(e); } }
  }
  const T = TOUR = { el, list, mode, end, step:()=>i };
  let pads = [];          // panels given an empty strip for a step (a short screen), put back on the next step
  const unpad = () => { pads.forEach(([e, t, b])=>{ e.style.paddingTop = t; e.style.paddingBottom = b; }); pads = []; };
  function place(){
    try{
      if(!alive) return;
      if(!el.isConnected){ end(); return; }           // the layer was taken away
      if(el.classList.contains('tour-away')) return;      // the child is on what a tap opened
      const H = el.clientHeight, W = el.clientWidth, hs = getComputedStyle(document.documentElement), padT = parseFloat(hs.paddingTop) || 0, padB = parseFloat(hs.paddingBottom) || 0;
      if(el.classList.contains('tour-free')){          // the child scrolls: no dim and no ring, the card at the top
        $('.tour-holes').innerHTML = ''; $('.tour-rings').innerHTML = ''; lit = ''; hand.hidden = true;
        Object.assign(card.style, { left:'', right:'', width:'', marginInline:'' });
        const sb = skip.getBoundingClientRect(); card.style.top = Math.round(sb.bottom + 8) + 'px'; return; }
      const rects = () => list[i].at.map(tq).filter(Boolean).filter((e, k)=>!k || tourSeen(e)).map(e=>{       // a short screen lights only what is in view
        const r = e.getBoundingClientRect(), rad = parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, w = Math.max(44, r.width + 12), hh = Math.max(44, r.height + 12);      // a ring is a button: at least 44px
        return { x:r.left + r.width / 2 - w / 2, y:r.top + r.height / 2 - hh / 2, w, h:hh, rx:Math.min(rad + 6, hh / 2) }; });
      let rs = rects();
      if(!rs.length) return;          // the screen is being replaced: the next call places it
      const meet = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      const box = e => { const r = e.getBoundingClientRect(); return { x:r.left, y:r.top, w:r.width, h:r.height }; };
      const area = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      // the skip pill sits in the top-left corner, or the top-right one when a lit place is there
      skip.classList.remove('tour-r'); if(rs.some(r=>meet(box(skip), r))) skip.classList.add('tour-r');
      // Robi's card goes where it covers no lit place and leaves room for the hand: at the bottom, at the top, or next to a lit place.
      // A phone on its side has no room above or below, so there the card also tries the space beside the first lit place
      const m = 12, top = box(skip).y + box(skip).h + 8;
      const lay = () => {
        const r0 = rs[0], hx = r0.x + r0.w / 2 - 23;
        const hands = [{ dn:false, r:{x:hx, y:r0.y + r0.h - 4, w:46, h:52} }, { dn:true, r:{x:hx, y:r0.y - 48, w:46, h:52} }]
          .filter(o=>o.r.y >= padT && o.r.y + o.r.h <= H - padB);
        if(!hands.length) hands.push({ dn:r0.y + r0.h / 2 > H / 2, r:null });
        const fit = side => {          // side: {x, w} beside the first lit place, or null for the full-width card
          Object.assign(card.style, side ? { left:side.x + 'px', right:'auto', width:side.w + 'px', marginInline:'0' } : { left:'', right:'', width:'', marginInline:'' });
          const ch = card.offsetHeight, cx = card.getBoundingClientRect(), low = H - padB - ch - 10;
          const ys = [low, top, ...rs.map(r=>r.y + r.h + m), ...rs.map(r=>r.y - ch - m)].filter(y=>y >= top && y <= low);
          if(!ys.length) ys.push(Math.max(top, low));
          let b = null;
          hands.forEach(o=>ys.forEach(y=>{ const c = { x:cx.left, y, w:cx.width, h:ch }, cov = rs.reduce((s, r)=>s + area(c, r), 0), off = y + ch > H - padB + 1;
            const cost = 100 * cov + (o.r ? area(c, o.r) : 0) + (off ? 1e7 : 0);          // bad: over a lit place, or off the screen
            if(!b || cost < b.cost) b = { cost, bad:cov > 0 || off, y, o, side, c }; }));
          return b;
        };
        let b = fit(null);
        if(b.cost > 0 && W > H){
          [{ x:r0.x - m - Math.min(440, r0.x - m - 10), w:Math.min(440, r0.x - m - 10) }, { x:r0.x + r0.w + m, w:Math.min(440, W - r0.x - r0.w - m - 10) }]
            .filter(s=>s.w >= 240).forEach(s=>{ const c = fit(s); if(c.cost < b.cost) b = c; });
          fit(b.side);
        }
        return b;
      };
      // only the first lit place must be lit: a later one that the card would cover stays dark
      const solve = () => { let b = lay();
        if(b.bad && rs.length > 1){ const all = rs; rs = [all[0]]; b = lay(); rs = all.filter((r, k)=>!k || !area(b.c, r)); }
        return b; };
      let best = solve();
      // still over the first lit place (a short screen): move it in its panel, once a step, to right under a card at the top or right over
      // a card at the bottom, whichever is nearer. A panel with no room to scroll that far gets an empty strip for this step
      if(best.bad && nudged !== i){ nudged = i;
        const t = tq(list[i].at[0]), pn = t && tourPanel(t);
        if(pn){
          const y0 = pn.scrollTop, tr = t.getBoundingClientRect(), pb = pn.getBoundingClientRect(), ch = card.offsetHeight, max = pn.scrollHeight - pn.clientHeight;
          const ways = [top + ch + m + 6 - tr.top, H - padB - ch - 10 - m - 6 - tr.bottom]
            .filter(d=>tr.top + d >= pb.top - 1 && tr.bottom + d <= Math.min(pb.bottom, H - padB) + 1)
            .map(d=>({ d, s:Math.round(y0 - d) })).sort((a, b)=>(a.s < 0 || a.s > max) - (b.s < 0 || b.s > max) || Math.abs(a.d) - Math.abs(b.d));
          for(const w of ways){
            const pt = pn.style.paddingTop, pbm = pn.style.paddingBottom, cs = getComputedStyle(pn);
            if(w.s < 0) pn.style.paddingTop = parseFloat(cs.paddingTop) - w.s + 'px';
            else if(w.s > max) pn.style.paddingBottom = parseFloat(cs.paddingBottom) + w.s - max + 'px';
            pn.scrollTop = Math.max(0, w.s);
            rs = rects(); const b = rs.length && solve();
            if(b && !b.bad){ if(pt !== pn.style.paddingTop || pbm !== pn.style.paddingBottom) pads.push([pn, pt, pbm]); best = b; break; }
            pn.style.paddingTop = pt; pn.style.paddingBottom = pbm; pn.scrollTop = y0; rs = rects(); best = solve();
          }
        }
      }
      const sig = i + JSON.stringify(rs);         // the same places as last time: keep the rings (a tap may be on one)
      if(sig !== lit){ lit = sig;
        $('.tour-holes').innerHTML = rs.map(r=>`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${r.rx}" fill="#000"/>`).join('');
        const rings = $('.tour-rings'); rings.innerHTML = '';
        rs.forEach(r=>{ const b = h('button', 'tour-ring'); b.type = 'button'; b.setAttribute('aria-label', list[i].last ? next.textContent : 'הבא');
          Object.assign(b.style, { left:r.x + 'px', top:r.y + 'px', width:r.w + 'px', height:r.h + 'px', borderRadius:r.rx + 'px' });
          b.onclick = ()=>{ SFX.tap(); if(list[i].tap) act(); else if(list[i].last) end(true); else go(1); };
          rings.appendChild(b); }); }
      card.style.top = best.y + 'px';
      hand.textContent = best.o.dn ? '👇' : '👆'; hand.classList.toggle('tour-dn', best.o.dn); hand.hidden = !best.o.r || area(best.c, best.o.r) > 0;     // no hand peeking out from under the card
      if(best.o.r){ hand.style.left = best.o.r.x + 'px'; hand.style.top = best.o.r.y + 'px'; }
    }catch(e){ alive = false; off(); tourFail(e); }
  }
  /* the step's screen first (a place that is not there is skipped; the last step's missing button ends the tour), then its line, read aloud */
  function show(){
    unpad();
    for(let n = 0; ; n++){
      tourGo(list[i].scr);
      if(tq(list[i].at[0])) break;
      if(list[i].last || n >= list.length){ end(); return; }
      i++;
    }
    const s = list[i], free = !!s.scroll && !tourSeen(tq(s.at[0]));
    if(!s.scroll) tourScroll(tq(s.at[0]), 'center');
    const row = tq(s.at[0]).closest('.tabs.scroll');       // a shop tab off the side of a phone's tab row (Robi's, seen from the aids)
    if(row){ const r = tq(s.at[0]).getBoundingClientRect(), b = row.getBoundingClientRect(); if(r.left < b.left || r.right > b.right) row.scrollBy({ left:(r.left + r.right) / 2 - (b.left + b.right) / 2 }); }
    el.classList.remove('tour-away'); el.classList.toggle('tour-free', free);
    next.hidden = !!s.tap || free;
    if(s.mark && isObj(S.tips) && !S.tips[s.mark]){ S.tips[s.mark] = true; save(); }
    $('.tour-line').textContent = s.t;
    const pic = $('.tour-pic'); pic.hidden = !s.pic; pic.innerHTML = s.pic || '';
    el.querySelectorAll('.tour-dots i').forEach((d, k)=>d.classList.toggle('on', k <= i)); $('.tour-dots').hidden = !!s.last;
    next.textContent = s.last ? lastLabel : 'הבא ⬅'; next.classList.toggle('tour-last', !!s.last);
    $('.tour-spk').hidden = !heCan(s.sp || s.t);
    place();
    sayHe(s.sp || s.t);        // every grade hears it; a new line cuts the one before it
    if(free) watch();
  }
  function go(d){ try{ i += d; show(); }catch(e){ alive = false; off(); tourFail(e); } }
  /* a tap step: the lit place gets the child's tap, the tour steps aside (only its skip pill stays) until what the tap opens is there.
     Back where it was (Back, a gate not solved) or nothing opened: the same step again, now with a Next button */
  function act(){
    const s = list[i], t = tq(s.at[0]), my = i, t0 = Date.now(); let left = false;
    if(!t){ go(1); return; }
    hush(); el.classList.add('tour-away'); skip.classList.remove('tour-r'); t.click();      // ✕ back in its corner, off the Back button of what opens
    const tick = () => { try{
      if(!alive || TOUR !== T || i !== my) return;
      if(!el.isConnected){ end(); return; }
      if(s.tap()){ setTimeout(()=>{ if(alive && i === my) go(1); }, 350); return; }
      const away = tourScr() !== s.scr || !!app.querySelector('.overlay');
      if(away) left = true;
      else if(left || Date.now() - t0 > 2500){ s.tap = null; show(); return; }
      setTimeout(tick, 250);
    }catch(e){ alive = false; off(); tourFail(e); } };
    setTimeout(tick, 250);
  }
  /* a scroll step: on once the lit place is in view */
  function watch(){
    const my = i, s = list[i];
    const tick = () => { try{
      if(!alive || TOUR !== T || i !== my) return;
      const t = tq(s.at[0]); if(!t){ go(1); return; }
      const pn = tourPanel(t), past = !!pn && t.getBoundingClientRect().bottom <= pn.getBoundingClientRect().top;      // a fling went past it: on too
      if(tourSeen(t) || past){ setTimeout(()=>{ if(alive && i === my) go(1); }, 700); return; }
      setTimeout(tick, 250);
    }catch(e){ alive = false; off(); tourFail(e); } };
    setTimeout(tick, 400);
  }
  next.onclick = ()=>{ SFX.tap(); if(list[i].last) end(lesson); else go(1); };
  skip.onclick = ()=>{ SFX.tap(); end(); };
  $('.tour-spk').onclick = ()=>{ SFX.tap(); sayHe(list[i].sp || list[i].t); };
  addEventListener('resize', place); addEventListener('keydown', key);
  if(ro) ro.observe(card);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(()=>place(), ()=>{});
  show();
  try{ next.focus({ preventScroll:true }); }catch(e){}
}

/* ---------------- after the tour: the gift, the offer and the tips ---------------- */
/* the first lesson of a new child ends with enough stars for a mixed pack: Robi adds what is missing (celebrate), and "ממשיכים" goes home,
   where the shop tour has the child buy it. Robi says it after the end-of-lesson line (celeTalk) */
function tourGift(){ return !!S && isObj(S.tips) && !S.tips.gift; }
/* the celebration's lines, after "You did it!" (english) or the win sound (math): how stars grow (the first time), then the gift. The gift's
   line shows, and the hand comes onto its yellow button, only when Robi says it, so nothing asks for the pack while the stars line is read.
   A pack opened before the stars line was heard to the end brings it back when the child returns from the cards (o.celeBack, called by
   celebrate before "ממשיכים" shows). A tap on "ממשיכים" stops them (hush), and nothing more is said once the screen is gone */
async function celeTalk(o, cele, gift){ try{
  const away = () => !o.isConnected || !!app.querySelector('.overlay:not(.celebrate)');      // the gift was opened: its chooser and cards speak for themselves
  let heard = !cele || !heCan(cele.sp || cele.t);          // the stars line was read to its end (with no voice to say it, its text is all there is)
  const tell = async () => { const p = sayHe(cele.sp || cele.t), my = VOICE.seq; await p; heard = heard || VOICE.seq === my; };      // nothing newer was said or stopped meanwhile
  o.celeBack = () => heard || !o.isConnected ? null : (async () => {
    await wait(700); for(let n = 0; n < 20 && (VOICE.done || (window.speechSynthesis && speechSynthesis.speaking)); n++) await wait(150);      // a card's own cheer (said just after its flip) ends first
    if(!o.isConnected || app.querySelector('.overlay:not(.celebrate)')) return;
    const t = o.querySelector('.cele-tip'); if(t && !tourSeen(t)) tourScroll(t, 'nearest', true);
    await tell(); })();
  await wait(2200); if(away()) return;
  if(cele){ const t = o.querySelector('.cele-tip'), foot = o.querySelector('.celefoot');      // the stars line comes up from under the buttons while it is said
    if(t && foot && t.getBoundingClientRect().bottom > foot.getBoundingClientRect().top + 16) tourScroll(t, 'center', true);
    await tell(); if(away()) return; }
  const cont = o.querySelector('#cont');
  if(gift && cont){ cont.classList.add('coach-pt', 'coach-in'); const gt = o.querySelector('.gift-tip'); if(gt) gt.classList.remove('tour-wait');
    if(!tourSeen(cont)) tourScroll(cont, 'center', true); sayHe(gift); }
}catch(e){ console.warn(e); } }
/* hub(): a new child gets the tour, a child from before it gets one offer, the others maybe the "team is ready" tip */
function tourHub(){
  try{
    if(!S || L || app.querySelector('.overlay')) return;
    if(!isObj(S.tips)){
      if(tourFresh()){ S.tips = {v143:true}; save(); tourRun('first'); return; }     // nothing played yet: just like a new child
      tourOffer(); return;
    }
    if(!S.tips.tour){ tourRun(S.tips.gift ? 'replay' : 'first'); return; }      // after the first lesson, the parents' "tour again": the whole tour
    if(S.tips.shopDue && !S.tips.shop && tourRun('shop')) return;      // the first lesson is over: now the shop, by the child's own taps
    tourAt('hub');
  }catch(e){ tourFail(e); }
}
/* a 1.4.2 child: a child who already plays knows the exercises, so no first-time explanations; one who has not played gets them */
function tourMigrate(){ try{ if(!S || !isObj(S.tips) || S.tips.v143) return;
  if(!tourFresh()) Object.assign(S.tips, oldMarks());
  S.tips.v143 = true; save(); }catch(e){ console.warn(e); } }
/* a child who already plays: one card, once. Either answer, or a tap elsewhere, and it never comes back */
function tourOffer(){
  S.tips = tourOld(); save();
  const el = tipShow({ t:tourLines().offer, cls:'tour-offer',
    btns:'<button class="btn btn-go tour-yes" type="button">יאללה! 👀</button><button class="btn btn-ghost tour-no" type="button">לא, תודה</button>' });
  el.querySelector('.tour-yes').onclick = ()=>{ SFX.tap(); tipClose(true); tourRun('short'); };
  el.querySelector('.tour-no').onclick = ()=>{ SFX.tap(); tipClose(true); };
}
/* one tip per screen render, each once per child; never during a lesson, over a dialog or over the tour */
function tourAt(where){
  try{
    tipClose();
    if(!S || !isObj(S.tips) || L || app.querySelector('.overlay') || (TOUR && TOUR.el.isConnected)) return;
    const T = S.tips, W = tourLines(), n = tourLegends();
    if(where==='cards' || where==='hub'){
      if(T.match5 || n < MATCH_MIN || S.matchDay) return;
      T.match5 = true; delete T.team;          // the team screen then lights the green button with the "ready" line
      tipShow(where==='hub' ? { t:W.match5Hub, at:TSEL.shop } : { t:W.match5, at:'#team' });      // home: on the shop button (its ⚽)
      return;
    }
    if(where==='team' && !T.team){
      T.team = true;
      const slots = `<span class="tour-slots">${Array.from({length:MATCH_MIN}, (_, k)=>k < n ? '<i class="on">⚽</i>' : '<i></i>').join('')}</span>`;
      tipShow({ t: n >= MATCH_MIN ? (S.matchDay===today() ? W.played : W.team5) : n ? W.teamN(n) : W.team0, at:'#match', pic:slots });
      return;
    }
    if(where==='slime' && !T.slime){ T.slime = true; tipShow({ t:W.slimeTip, at:'.sl-mat' }); }
    else if(where==='pet' && !T.pet && !S.pet && S.stars >= PET_COST && document.querySelector('.petpick')){ T.pet = true; tipShow({ t:W.petTip, at:'.petpick' }); }    // only when an egg can be bought
    else if(where==='crea' && !T.crea){ T.crea = true; tipShow({ t:W.crea, at:'.crhome' }); }
    else if(where==='mathmap' && !T.mtabs && document.querySelector('.mtabs')){ T.mtabs = true; tipShow({ t:W.mtabs, at:'.mtabs' }); }      // the two maths tracks: new to every child
  }catch(e){ tourFail(e); }
}
/* a tip: Robi's card docked at the bottom (or the top, when the lit place is low), no dim, a ring on the place.
   A tap anywhere outside the card closes it and still does what it taps; a tap on the card (not its buttons) closes it too,
   so a card over a button never holds it for long. The line finishes. */
function tipShow(o){
  tipClose(); save();
  const at = o.at ? document.querySelector(o.at) : null;
  const el = h('div', 'tour-tip' + (o.cls ? ' ' + o.cls : '')); el.setAttribute('role', 'status');
  el.innerHTML = `${robiSVG('bob')}<div class="tour-tb"><p class="tour-line"></p>${o.pic ? `<div class="tour-pic" aria-hidden="true">${o.pic}</div>` : ''}
    <div class="tour-bar">${heCan(o.sp || o.t) ? `<button class="tour-spk" type="button" aria-label="לשמוע שוב">${ICON.speaker}</button>` : ''}${o.btns || '<button class="btn btn-sun tour-ok" type="button">הבנתי 👍</button>'}</div></div>`;
  el.querySelector('.tour-line').textContent = o.t;
  app.appendChild(el);
  const T = TIP = { el, at, off:null };
  if(at){ tourScroll(at, 'nearest'); at.classList.add('tour-glow'); }
  tipDock(T);
  T.off = e => { if(TIP!==T) return; if(!el.isConnected){ tipClose(); return; } if(!el.contains(e.target)) tipClose(); };
  document.addEventListener('pointerdown', T.off, true);
  el.addEventListener('click', e=>{ if(TIP===T && !e.target.closest('button')) tipClose(); });      // on click, not pointerdown: the tap ends on the card
  const ok = el.querySelector('.tour-ok'); if(ok) ok.onclick = ()=>{ SFX.tap(); tipClose(true); };
  const spk = el.querySelector('.tour-spk'); if(spk) spk.onclick = ()=>{ SFX.tap(); sayHe(o.sp || o.t); };
  sayHe(o.sp || o.t);
  return el;
}
function tipDock(T){
  const { el, at } = T, ar = app.getBoundingClientRect(), bar = app.querySelector('.ptitle,.hud');
  const top = bar ? Math.round(bar.getBoundingClientRect().bottom - ar.top) + 6 : 10;
  const put = side => { el.classList.toggle('tour-top', side==='top'); el.style.top = side==='top' ? top + 'px' : ''; };
  const hit = () => { const a = at.getBoundingClientRect(), c = el.getBoundingClientRect(); return a.bottom + 8 > c.top && a.top - 8 < c.bottom; };
  if(!at){ put('bottom'); return; }
  const r = at.getBoundingClientRect(), side = (r.top + r.bottom) / 2 - ar.top > ar.height / 2 ? 'top' : 'bottom';
  const fit = sd => { put(sd); if(!hit()) return true; tourScroll(at, sd==='top' ? 'end' : 'start'); return !hit(); };
  if(fit(side) || fit(side==='top' ? 'bottom' : 'top')) return;
  fit(side);        // a lit place taller than the room left: the tip covers a part of it
}
/* quiet: also stop the line (the "הבנתי" button, Back); a tap elsewhere lets it finish */
function tipClose(quiet){
  const T = TIP; if(!T) return false;
  TIP = null; document.removeEventListener('pointerdown', T.off, true);
  if(T.at) T.at.classList.remove('tour-glow');
  const was = T.el.isConnected; T.el.remove();
  if(quiet && was) hush();
  return was;
}

/* ---------------- first-time explanations: each kind of exercise, the end of a lesson, the pack chooser, a card flip ---------------- */
/* every line, by kind ('kind.variant' for a variant). English lines replace the bubble's text; math lines sit first in the question bubble.
   The hand never points at an answer (it would give it away): answer areas only glow */
function coachLines(){
  const lis = G('הקשב','הקשיבי'), tap = G('לחץ','לחצי'), ARENA = { ball:'ככה בועטים לשער!', squish:'ככה זורקים את הסליים!', space:'ככה משגרים את הטיל!', myth:'ככה יורים כדור אש!' };
  const mem = pair => `זה משחק הזיכרון! ${G('הפוך','הפכי')} שני קלפים, ו${G('מצא','מצאי')} זוג: ${pair}. ${G('נסה','נסי')} לזכור איפה כל קלף.`;
  const yn = (y, n) => `רובי שואל באנגלית. מתאים לתמונה? ${tap} על ${y}. לא מתאים? ${tap} על ${n}.`;
  // level 3's true or false: the sentence fits the picture (a true sentence under another picture is a No), or it is right by the story
  const tf = (y, n) => `${G('קרא','קראי')} את המשפט. הוא מתאים לתמונה? ${tap} על ${y}. לא מתאים? ${tap} על ${n}.`;
  const st = (y, n) => `${G('קרא','קראי')} את המשפט. לפי הסיפור, זה נכון? ${tap} על ${y}. לא נכון? ${tap} על ${n}.`;
  const o = {
    intro: `מילים חדשות! ${lis} ו${G('חזור','חזרי')} אחריי בקול רם. אחר כך ${tap} על הכפתור הירוק.`,
    abcintro: `אותיות באנגלית! קוראים משמאל לימין. ${lis}, ${G('אמור','אמרי')} את האות בקול, ו${tap} על הכפתור הירוק.`,
    listen: `${lis} למילה באנגלית, ו${tap} על התמונה הנכונה. ${tap} על הרמקול כדי לשמוע שוב.`,
    picword: `איך כותבים את זה באנגלית? ${tap} על המילה הנכונה.`,
    bubbles: `${lis} למילה, ו${tap} על הבועה עם התמונה הנכונה. הבועות זזות!`,
    yesno: { t:yn('Yes', 'No'), html:yn('<bdi class="en-in">Yes</bdi>', '<bdi class="en-in">No</bdi>'), sp:yn('יֶס', 'נוֹ') },
    memory: mem('תמונה והמילה שלה'), 'memory.abc': mem('אות והתמונה שלה'),
    robot: `רובי אומר משהו באנגלית. ${G('עשה','עשי')} את זה בגוף, ואז ${tap} על הכפתור הירוק.`,
    speak: `${tap} על המיקרופון, ו${G('אמור','אמרי')} את המילה באנגלית. אפשר גם לדלג.`,
    letterListen: `${lis} לשם של האות באנגלית, ו${tap} על האות הנכונה.`,
    letterPic: `איזו תמונה מתחילה באות הזאת? ${tap} על האות כדי לשמוע אותה, ואז על התמונה הנכונה.`,
    'letterPic.x': `באיזו מילה יש את האות הזאת? ${tap} על האות כדי לשמוע אותה, ואז על התמונה הנכונה.`,
    read: `${G('קרא','קראי')} את המילה, ואז ${tap} על התמונה שמתאימה לה.`,
    sound: `${lis} למילה, ואז ${tap} על המילה הכתובה שמתאימה לצליל.`,
    spell: `${lis} למילה, ואז ${tap} על האותיות לפי הסדר.`,
    order: `${tap} על המילים לפי הסדר כדי לבנות משפט.`,      // not ובנה / ובני: the voice said them alike
    // English level 3 (english-levels.js): sentences in the kinds above (a sentence's own line), and three new kinds
    'intro.s': `משפטים חדשים! ${lis} ו${G('חזור','חזרי')} אחריי בקול רם. אחר כך ${tap} על הכפתור הירוק.`,
    'listen.s': `${lis} למשפט באנגלית, ו${tap} על התמונה הנכונה. ${tap} על הרמקול כדי לשמוע שוב.`,
    'read.s': `${G('קרא','קראי')} את המשפט, ואז ${tap} על התמונה שמתאימה לו.`,
    'yesno.tf': { t:tf('Yes', 'No'), html:tf('<bdi class="en-in">Yes</bdi>', '<bdi class="en-in">No</bdi>'), sp:tf('יֶס', 'נוֹ') },
    'yesno.st': { t:st('Yes', 'No'), html:st('<bdi class="en-in">Yes</bdi>', '<bdi class="en-in">No</bdi>'), sp:st('יֶס', 'נוֹ') },
    gap: `${G('קרא','קראי')} את המשפט ${G('ובחר','ובחרי')} את המילה שחסרה.`,
    chat: `רובי שואל שאלה. ${G('קרא','קראי')} ${G('ובחר','ובחרי')} את התשובה.`,
    'chat.wh': `שואלים את רובי שאלה. ${G('קרא','קראי')} ${G('ובחר','ובחרי')} מה הוא עונה.`,      // the questions world: Robi answers
    story: `${G('קרא','קראי')} את הסיפור. ${tap} על משפט כדי לשמוע אותו, ובסוף על הכפתור הירוק.`,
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
    msol: 'ככה פותרים. קוראים את הפתרון, ולוחצים על הכפתור הירוק כדי להמשיך.',
    cele: `כל תשובה נכונה בפעם הראשונה נותנת כוכב, אז חושבים ולא מנחשים! על סיום השיעור יש עוד ${heNum(FINISH_BONUS)}, וכמעט בלי טעויות, עוד ${heNum(THREE_STAR_BONUS)} בונוס!`,
    chooser: `בוחרים איזו חבילה רוצים: ${heCount(PACK_SIZE,'קלף','קלפים')} מסדרה אחת, או חבילה מעורבת, מכל הסדרות.`,
    flip: `${tap} על כל קלף כדי להפוך אותו`, 'flip.1': `${tap} על הקלף כדי לגלות מה יש בו`,       // the same words as the pack screen's own line
  };
  Object.keys(ARENA).forEach(a=>{ o['kick.' + a] = `${lis} למילה באנגלית, ו${tap} על התמונה הנכונה. ${ARENA[a]}`; o['mkick.' + a] = 'לוחצים על התשובה הנכונה. ' + ARENA[a]; });
  return o;
}
/* where the hand and the glow go, per kind of exercise: [hand's target, 'side' (beside a round button) | 'in' (inside a wide button), glow].
   The hand goes on the speaker only where the line asks for it (listen): kick, bubbles and letterListen only glow */
const COACH_AT = { intro:['.btn-go','in'], abcintro:['.btn-go','in'], listen:['.saybig','side','.choices'], picword:[,,'.choices'], kick:[,,'.pitch'],
  bubbles:[,,'.pond'], yesno:[,,'.yn'], memory:[,,'.mem'], robot:['.btn-go','in'], speak:['.mic','side'], letterListen:[,,'.choices'],
  letterPic:['.bigpic.letter','side','.choices'], mexample:['.btn-go','in'], num:['.btn.check','in','.numpad'], fields:['.btn.check','in','.mfields'],
  frac:['.btn.check','in','.mfields'], col:[], mc:[,,'.choices'], mkick:[,,'.pitch'], cmp:[,,'.choices'], yn:[,,'.choices'], nl:['.btn.check','in','.nlwrap'], msol:['.sol-go','in'],
  read:[,,'.choices'], sound:[,,'.choices'], spell:[,,'.tiles'], order:[,,'.tiles'],      // English level 2 (english-levels.js): their lines name no speaker
  gap:[,,'.choices'], chat:[,,'.choices'], story:['.btn-go','in'] };      // English level 3
const COACH_KEYS = () => Object.keys(COACH_AT).map(k=>'c.' + k).concat('cele', 'chooser', 'flip');
const coachMarks = () => { const o = {}; COACH_KEYS().forEach(k=>{ o[k] = true; }); return o; };
const COACH_L2 = ['read', 'sound', 'spell', 'order', 'gap', 'chat', 'story'];      // English levels 2 and 3's kinds: newer than every child who played before 1.4.3
const oldMarks = () => { const o = coachMarks(); COACH_L2.forEach(k=>{ delete o['c.' + k]; }); return o; };
/* the first time only (per child): marks it, and gives the line with its hand and glow; null otherwise (a child from before 1.4.3, or seen) */
function coachFor(kind, v){ try{
  const key = COACH_AT[kind] ? 'c.' + kind : kind;
  if(!S || !isObj(S.tips) || !S.tips.v143 || S.tips[key]) return null;
  const C = coachLines(), id = kind==='kick' || kind==='mkick' ? kind + '.' + (ARENAS[S.fav] ? S.fav : 'ball') : v ? kind + '.' + v : kind;
  let l = C[id] || C[kind]; if(!l) return null;
  if(typeof l === 'string') l = { t:l };
  S.tips[key] = true; save();
  const at = COACH_AT[kind] || [];
  return { key, t:l.t, html:l.html, sp:l.sp, pt:at[0], at:at[1], glow:at[2] };
}catch(e){ console.warn(e); return null; } }
/* puts the hand (a CSS ::after on its target) and the glow on the screen; they go away with it */
function coachMark(c, root){ try{
  root = root || document.getElementById('stage') || document;
  if(c.glow){ const g = root.querySelector(c.glow); if(g) g.classList.add('tour-glow'); }
  const t = c.pt && root.querySelector(c.pt); if(!t) return;
  const side = c.at || 'side', fit = side !== 'side' || t.getBoundingClientRect().right + 50 <= innerWidth;
  t.classList.add('coach-pt', fit ? 'coach-' + side : 'coach-dn');
}catch(e){ console.warn(e); } }
/* the line is over (it was read aloud): the button it names comes into view if it is below the fold of its panel (a short phone).
   Not before: the child first sees the card while Robi talks. With nothing to say the line (no recording, no Hebrew voice), the child reads and scrolls */
function coachShow(c, root){ try{
  if(!c || !c.pt || !heCan(c.sp || c.t)) return;
  const t = (root || document.getElementById('stage') || document).querySelector(c.pt);
  if(t && t.isConnected && !tourSeen(t)) tourScroll(t, 'nearest', true);
}catch(e){ console.warn(e); } }
