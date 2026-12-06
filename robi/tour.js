'use strict';
/* =========================================================
   ROBI — Robi's tour (הסיור של רובי) and his one-time tips
   The tour: the real home screen is dimmed, the place Robi talks about is lit, and Robi's card says what is there
   (read aloud on its own for grades 1–3, and on 🔊 for everyone). Its last tap starts the first lesson.
   The tips: a card that does not block, once per child, the first time a child reaches the team, a ready team,
   the slime lab, the pet tab with no pet yet (once an egg can be bought), and the creature home. A new child also gets one card pack as a gift after the first lesson.
   Marks live in S.tips (per child): tour, gift, team, match5, slime, pet, crea. Only a new child gets S.tips (profileForm);
   a player without it is from before the tour and gets one offer instead.
   Uses globals from core.js and rewards.js. No line holds the child's name or a football player's name.
   ========================================================= */

/* Every line Robi says. Numbers are words, no emoji, and no "לך" / "שלך" (the voice reads them as for a boy).
   A step can add sp: the same line with vowel marks, spoken instead, if the voice misreads a word. */
const TOUR_MORE = ['', 'שחקן אחד', 'שני שחקנים', 'שלושה שחקנים', 'ארבעה שחקנים'];
function tourLines(){
  const MATCH = 'הכפתור הזה נדלק, והקבוצה משחקת נגד החייזרים!';
  return {
    hello: 'נעים להכיר, אני רובי! בכל שיעור אוספים כוכבים, והם נשמרים פה, למעלה.',
    helloAgain: `${G('בוא','בואי')} נעשה סיור! בכל שיעור אוספים כוכבים, והם נשמרים פה, למעלה.`,
    cards: 'בכוכבים פותחים חבילות קלפים. בכל חבילה שלושה קלפים: כדורגל, סקווישים, חייזרים ועוד!',
    match: 'בקלפים יש גם קבוצת כדורגל. כשיש בה חמישה שחקנים, הקבוצה משחקת נגד החייזרים, פעם ביום, וכל משחק נותן עוד כוכבים!',
    slime: 'ופה מעבדת הסליים! מותחים את הסליים, ובכוכבים מוסיפים צבעים ונצנצים.',
    more: 'יש עוד: חיה שבוקעת מביצה, בגדים בשבילי, וחללית לקשט. הכול בכוכבים מהשיעורים!',
    go: `${G('מוכן','מוכנה')}? לוחצים פה ומתחילים את השיעור הראשון. יאללה!`,
    goOn: 'לוחצים פה וממשיכים במסע. יאללה!',
    offer: 'יש לי משהו חדש להראות: איך הקבוצה משחקת נגד החייזרים, ועוד כמה דברים. זה קצר!',
    gift: 'מתנה ממני: חבילת קלפים! לוחצים על הכפתור הצהוב כדי לפתוח.',
    team0: `זאת קבוצת הכדורגל. שחקנים מגיעים מחבילות הכדורגל. כשיש חמישה שחקנים, ${MATCH}`,
    teamN: n => `כשיש חמישה שחקנים, ${MATCH} עוד ${TOUR_MORE[5 - n]}, וזה קורה!`,
    team5: 'יש מספיק שחקנים! לוחצים פה, והקבוצה משחקת נגד החייזרים. משחק אחד בכל יום, וכל משחק נותן כוכבים, גם הפסד!',
    played: 'היום הקבוצה כבר שיחקה. מחר הכפתור יידלק שוב!',
    match5: 'הקבוצה מוכנה! יש מספיק שחקנים כדי לשחק נגד החייזרים. לוחצים על הקבוצה!',
    match5Hub: 'הקבוצה מוכנה! יש מספיק שחקנים כדי לשחק נגד החייזרים. לוחצים על הקלפים, ואחר כך על הקבוצה.',
    slimeTip: `${G('משוך','משכי')} את הסליים עם האצבע! צבעים ונצנצים קונים פעם אחת בכוכבים, והם נשארים לתמיד.`,
    // the egg hatches at 3 points, 2 points a lesson (rewards.js petNext, core.js); creatures grow after CREA_STEPS = [3, 8] lessons (creatures.js)
    pet: `${G('בחר','בחרי')} ביצה! אחרי שני שיעורים היא בוקעת, ובכל שיעור החיה גדלה.`,
    crea: 'פה גרים היצורים! כל יצור גדל אחרי שלושה שיעורים, ושוב אחרי שמונה.',
  };
}
let TOUR = null, TIP = null;        // the open tour and the open tip (or offer), each with its own clean-up
const tourAuto = () => S.grade <= 3 || !!S.settings.heAudio;      // reads aloud by itself: children who may not read yet
const tourLegends = () => LEGENDS.filter(p=>S.cards[p.id]).length;   // the team screen shows each player once: copies don't count
function matchReady(){ return !!S && tourLegends() >= 5 && S.matchDay !== today(); }
/* the marks of a child who already plays: no gift, and nothing about places already used */
const tourOld = () => Object.assign({tour:true, gift:true}, S.matchDay ? {team:true, match5:true} : {}, S.slime !== undefined ? {slime:true} : {},
  isObj(S.crea) && Object.keys(S.crea).length ? {crea:true} : {});
const tourFresh = () => !S.total && !ownedCount();
/* anything goes wrong: no tour layer or tip is left on screen, and the tour never comes back by itself */
function tourFail(e){
  console.warn(e);
  try{ tourClose(); }catch(x){}
  document.querySelectorAll('.tour,.tour-tip').forEach(x=>x.remove()); document.querySelectorAll('.tour-glow').forEach(x=>x.classList.remove('tour-glow'));
  TOUR = TIP = null;
  if(S){ if(!isObj(S.tips)) S.tips = tourOld(); S.tips.tour = true; save(); }
}
/* closes the tour or a tip (the Android back button); true when something was open */
function tourClose(){
  let did = false;
  if(TOUR){ did = TOUR.el.isConnected; TOUR.end(); }
  if(TIP) did = tipClose(true) || did;
  return did;
}

/* ---------------- the tour over the home screen ---------------- */
const TSEL = { stars:'.hud .pill', cards:'.shelf .item[data-t="cards"]', slime:'.shelf .item[data-t="slime"]', ship:'.shelf .item[data-t="ship"]',
  pet:'#h-pet', robi:'#h-robi', go:'#h-go', en:'#go-en' };
const tq = k => document.querySelector(TSEL[k]);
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
/* mode: 'first' (a new child; the last tap starts the lesson), 'replay' (the "?" on the hub), 'short' (the offer: only places never used) */
function tourSteps(mode){
  const W = tourLines(), noLesson = !Object.keys(S.done).length && !Object.keys(S.math.done).length;
  const chips = MATCH_PRIZE.map((n, i)=>`<span>${['🏆','🤝','💪'][i]} <b class="tour-n">+${n}</b>⭐</span>`).join('');
  const all = {
    hello: { at:['stars'], t: mode==='first' && tourFresh() ? W.hello : W.helloAgain, pic:'⭐ ⭐ ⭐' },
    cards: { at:['cards'], t:W.cards, pic:'⚽ 🧁 👽 🐉 🚀 🌟' },
    match: { at:['cards'], t:W.match, pic:`${LEGENDS.slice(0, 5).map(p=>botSVG(p, 'tiny')).join('')}<span class="tour-vs">🆚</span>👽<span class="tour-chips">${chips}</span>` },
    slime: { at:['slime'], t:W.slime },
    more:  { at:['pet', 'robi', 'ship'], t:W.more, pic:'🥚 ⬅ 🐲 · 🎩 · 🚀' },
    go:    { at:[tq('go') ? 'go' : 'en'], t: noLesson ? W.go : W.goOn, last:true },
  };
  let ids = ['hello', 'cards', 'match', 'slime', 'more', 'go'];
  if(mode==='short'){
    ids = [!ownedCount() && 'cards', !S.matchDay && 'match', S.slime===undefined && 'slime', !(S.pet && S.owned.ship.length) && 'more'].filter(Boolean);
    if(!ids.length) ids = ['match'];
    ids.push('go');
  }
  return ids.map(id=>Object.assign({id}, all[id], {at:all[id].at.filter(tq)})).filter(s=>s.at.length);
}
function tourRun(mode){
  try{
    tourClose();
    if(!S || L || !document.querySelector('.hub')) return false;
    if(!isObj(S.tips)) S.tips = tourFresh() ? {} : tourOld();
    S.tips.tour = true; save();          // marked at once: a skip, Back, a closed app or an error never brings it back by itself
    const list = tourSteps(mode);
    if(!list.length) return false;
    tourBuild(mode, list);
    return true;
  }catch(e){ tourFail(e); return false; }
}
function tourBuild(mode, list){
  const auto = tourAuto(), lastLabel = mode==='first' ? 'מתחילים! ▶' : 'הבנתי 👍';
  const el = h('div', 'tour');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'סיור עם רובי');
  el.innerHTML = `<svg class="tour-dim" aria-hidden="true"><defs><mask id="tour-mask"><rect width="100%" height="100%" fill="#fff"/><g class="tour-holes"></g></mask></defs>
      <rect width="100%" height="100%" fill="rgba(8,10,36,.74)" mask="url(#tour-mask)"/></svg>
    <div class="tour-rings"></div><div class="tour-hand" aria-hidden="true">👆</div>
    <button class="tour-skip" type="button">דילוג ✕</button>
    <div class="tour-card">${robiSVG('bob')}<p class="tour-line" aria-live="polite"></p><div class="tour-pic" aria-hidden="true" hidden></div>
      <div class="tour-bar"><button class="tour-spk" type="button" aria-label="לשמוע שוב">${ICON.speaker}</button>
        <div class="tour-dots" aria-hidden="true">${list.map(()=>'<i></i>').join('')}</div><button class="btn btn-go tour-next" type="button"></button></div></div>`;
  app.appendChild(el);
  const $ = s => el.querySelector(s), card = $('.tour-card'), next = $('.tour-next'), hand = $('.tour-hand'), skip = $('.tour-skip');
  let i = 0, alive = true, lit = '', nudged = -1;
  const ro = typeof ResizeObserver==='function' ? new ResizeObserver(()=>place()) : null;
  const key = e => { if(e.key==='Escape'){ SFX.tap(); end(); } };
  function end(go){
    if(!alive) return; alive = false;
    if(TOUR===T) TOUR = null;
    removeEventListener('resize', place); removeEventListener('keydown', key); if(ro) ro.disconnect();
    const was = el.isConnected, target = go && was && tq(list[i].at[0]);
    el.remove(); if(was) hush();
    if(target) target.click();          // the lit button runs: the first lesson starts
  }
  const T = TOUR = { el, list, mode, end, step:()=>i };
  function place(){
    try{
      if(!alive) return;
      if(!el.isConnected){ end(); return; }           // the screen was replaced under the tour
      const H = el.clientHeight, hs = getComputedStyle(document.documentElement), padT = parseFloat(hs.paddingTop) || 0, padB = parseFloat(hs.paddingBottom) || 0;
      const rs = list[i].at.map(tq).filter(Boolean).filter((e, k)=>!k || tourSeen(e)).map(e=>{       // a short screen lights only what is in view
        const r = e.getBoundingClientRect(), rad = parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0;
        return { x:r.left - 6, y:r.top - 6, w:r.width + 12, h:r.height + 12, rx:Math.min(rad + 6, (r.height + 12) / 2) }; });
      const sig = i + JSON.stringify(rs);         // the same places as last time: keep the rings (a tap may be on one)
      if(sig !== lit){ lit = sig;
      $('.tour-holes').innerHTML = rs.map(r=>`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${r.rx}" fill="#000"/>`).join('');
      const rings = $('.tour-rings'); rings.innerHTML = '';
      rs.forEach(r=>{ const b = h('button', 'tour-ring'); b.type = 'button'; b.setAttribute('aria-label', list[i].last ? next.textContent : 'הבא');
        Object.assign(b.style, { left:r.x + 'px', top:r.y + 'px', width:r.w + 'px', height:r.h + 'px', borderRadius:r.rx + 'px' });
        b.onclick = ()=>{ SFX.tap(); if(list[i].last) end(true); else go(1); };
        rings.appendChild(b); }); }
      // the skip pill sits in the top-left corner, or the top-right one when a lit place is there
      const meet = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      const box = e => { const r = e.getBoundingClientRect(); return { x:r.left, y:r.top, w:r.width, h:r.height }; };
      skip.classList.remove('tour-r'); if(rs.some(r=>meet(box(skip), r))) skip.classList.add('tour-r');
      // Robi's card goes where it covers no lit place and leaves room for the hand: at the bottom, at the top, or next to a lit place.
      // A phone on its side has no room above or below, so there the card also tries the space beside the first lit place
      const m = 12, top = box(skip).y + box(skip).h + 8, W = el.clientWidth;
      const area = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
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
        hands.forEach(o=>ys.forEach(y=>{ const c = { x:cx.left, y, w:cx.width, h:ch };
          const cost = 100 * rs.reduce((s, r)=>s + area(c, r), 0) + (o.r ? area(c, o.r) : 0) + (y + ch > H - padB + 1 ? 1e7 : 0);
          if(!b || cost < b.cost) b = { cost, y, o, side, c }; }));
        return b;
      };
      let best = fit(null);
      if(best.cost > 0 && W > H){
        [{ x:r0.x - m - Math.min(440, r0.x - m - 10), w:Math.min(440, r0.x - m - 10) }, { x:r0.x + r0.w + m, w:Math.min(440, W - r0.x - r0.w - m - 10) }]
          .filter(s=>s.w >= 240).forEach(s=>{ const b = fit(s); if(b.cost < best.cost) best = b; });
        fit(best.side);
      }
      if(best.cost >= 100 && nudged !== i){ nudged = i;      // still over a lit place: scroll it to the far end of its panel, away from the card, once a step
        const t = tq(list[i].at[0]), y0 = t && t.getBoundingClientRect().top;
        if(t){ tourScroll(t, best.y < r0.y ? 'end' : 'start'); if(t.getBoundingClientRect().top !== y0){ place(); return; } }
      }
      card.style.top = best.y + 'px';
      hand.textContent = best.o.dn ? '👇' : '👆'; hand.classList.toggle('tour-dn', best.o.dn); hand.hidden = !best.o.r || area(best.c, best.o.r) > 0;     // no hand peeking out from under the card
      if(best.o.r){ hand.style.left = best.o.r.x + 'px'; hand.style.top = best.o.r.y + 'px'; }
    }catch(e){ alive = false; tourFail(e); }
  }
  function show(){
    const s = list[i], t = tq(s.at[0]);
    if(t) tourScroll(t, 'center');
    $('.tour-line').textContent = s.t;
    const pic = $('.tour-pic'); pic.hidden = !s.pic; pic.innerHTML = s.pic || '';
    el.querySelectorAll('.tour-dots i').forEach((d, k)=>d.classList.toggle('on', k <= i)); $('.tour-dots').hidden = !!s.last;
    next.textContent = s.last ? lastLabel : 'הבא ⬅'; next.classList.toggle('tour-last', !!s.last);
    $('.tour-spk').hidden = !heVoice;
    place();
    if(auto) sayHe(s.sp || s.t); else hush();        // a new line cuts the one before it
  }
  function go(d){ try{ i += d; show(); }catch(e){ alive = false; tourFail(e); } }
  next.onclick = ()=>{ SFX.tap(); if(list[i].last) end(mode==='first'); else go(1); };
  skip.onclick = ()=>{ SFX.tap(); end(); };
  $('.tour-spk').onclick = ()=>{ SFX.tap(); sayHe(list[i].sp || list[i].t); };
  addEventListener('resize', place); addEventListener('keydown', key);
  if(ro) ro.observe(card);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(()=>place(), ()=>{});
  show();
  try{ next.focus({ preventScroll:true }); }catch(e){}
}

/* ---------------- after the tour: the gift, the offer and the tips ---------------- */
/* the first lesson of a new child ends with a free card pack (celebrate: a lesson that already gives one keeps the gift for later).
   It is marked as given only when its cards are rolled (openPack 'gift'), so an app closed before that keeps it for the next lesson. */
function tourGift(){
  if(!S || !isObj(S.tips) || S.tips.gift) return false;
  setTimeout(()=>{ const pk = document.getElementById('pk'); if(!S || !pk || app.querySelector('.overlay:not(.celebrate)')) return;       // after "You did it!", unless the pack is already open
    if(!tourSeen(pk)) tourScroll(pk, 'center', true);       // a small phone: the yellow button is below the fold
    if(tourAuto()) sayHe(tourLines().gift); }, 2200);
  return true;
}
/* hub(): a new child gets the tour, a child from before it gets one offer, the others maybe the "team is ready" tip */
function tourHub(){
  try{
    if(!S || L || app.querySelector('.overlay')) return;
    if(!isObj(S.tips)){
      if(tourFresh()){ S.tips = {}; save(); tourRun('first'); return; }     // nothing played yet: just like a new child
      tourOffer(); return;
    }
    if(!S.tips.tour){ tourRun('first'); return; }
    tourAt('hub');
  }catch(e){ tourFail(e); }
}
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
      if(T.match5 || n < 5 || S.matchDay) return;
      T.match5 = true; delete T.team;          // the team screen then lights the green button with the "ready" line
      tipShow(where==='hub' ? { t:W.match5Hub, at:TSEL.cards } : { t:W.match5, at:'#team' });
      return;
    }
    if(where==='team' && !T.team){
      T.team = true;
      const slots = `<span class="tour-slots">${[0, 1, 2, 3, 4].map(k=>k < n ? '<i class="on">⚽</i>' : '<i></i>').join('')}</span>`;
      tipShow({ t: n >= 5 ? (S.matchDay===today() ? W.played : W.team5) : n ? W.teamN(n) : W.team0, at:'#match', pic:slots });
      return;
    }
    if(where==='slime' && !T.slime){ T.slime = true; tipShow({ t:W.slimeTip, at:'.sl-mat' }); }
    else if(where==='pet' && !T.pet && !S.pet && S.stars >= PET_COST && document.querySelector('.petpick')){ T.pet = true; tipShow({ t:W.pet, at:'.petpick' }); }    // only when an egg can be bought
    else if(where==='crea' && !T.crea){ T.crea = true; tipShow({ t:W.crea, at:'.crhome' }); }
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
    <div class="tour-bar">${heVoice ? `<button class="tour-spk" type="button" aria-label="לשמוע שוב">${ICON.speaker}</button>` : ''}${o.btns || '<button class="btn btn-sun tour-ok" type="button">הבנתי 👍</button>'}</div></div>`;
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
  if(tourAuto()) sayHe(o.sp || o.t);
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
