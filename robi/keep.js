/* What keeps the children's progress safe, on the screen (the data side is in core.js: save, binList, removeKid, restoreKid, joinKid, care):
   the backup to a file, "גובה לאחרונה" and its note, the iPad's home screen card, and the bin of deleted children. For parents: nothing here is
   spoken, and nothing here changes a child by itself */
const keepAge = t => Math.max(0, Math.round((new Date().setHours(12,0,0,0) - new Date(t).setHours(12,0,0,0)) / BIN_DAY));      // whole days, by the calendar
const keepDays = d => d === 2 ? 'יומיים' : `${d} ${d > 10 ? 'יום' : 'ימים'}`;
const keepAgo = t => { const d = keepAge(t); return d === 0 ? 'היום' : d === 1 ? 'אתמול' : `לפני ${keepDays(d)}`; };
const keepDate = t => { const d = new Date(t); return `${d.getDate()}.${d.getMonth()+1}`; };

/* ---------- the backup ----------
   A small text file with a line of Hebrew and the same code as "העתקת קוד" (readProgressCode finds it inside). Its name has the date and no child's name.
   In the Android app there is no way to save a file, so there the code is sent; a file can be opened everywhere */
const BACKUP_NOTE = 14;      // days with no backup before the parents' zone says so
async function backupFile(){
  const d = new Date(), text = `גיבוי של המשחק רובי מלמד, ${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}\r\nכדי לשחזר: באזור ההורים, "גיבוי ומעבר", ואז "פתיחת גיבוי מקובץ".\r\n\r\n${await progressCode()}\r\n`;
  return new File([text], `robi-backup-${today()}.txt`, {type:'text/plain'});
}
/* 'share' (a phone or tablet: Files, Drive, a message to oneself), 'file' (downloaded), or null when the parent closed the share sheet */
async function backupSave(ready){
  const f = await (ready || backupFile());
  if((IOS || matchMedia('(pointer: coarse)').matches) && navigator.canShare && navigator.canShare({files:[f]})){
    try{ await navigator.share({files:[f]}); careSet({at:Date.now()}); return 'share'; }catch(e){ if(e && e.name === 'AbortError') return null; } }
  const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u), 60000);
  careSet({at:Date.now()}); return 'file';
}
/* a backup file is chosen, and read like a pasted code: the same checks, the same list of children, and nobody here goes down or away */
function openBackup(m){
  SFX.tap(); const i = document.createElement('input'); i.type = 'file'; i.accept = '.txt,text/plain'; i.hidden = true; document.body.appendChild(i);      // (Safari needs it in the page)
  i.onchange = async ()=>{ const f = i.files && i.files[0]; i.remove(); if(!f) return;
    let t = ''; try{ t = f.size > XFER_RAW * 1.4 ? 'x'.repeat(XFER_RAW * 1.4 + 1) : await f.text(); }catch(e){}
    await xferPick(m, t, true); m.scrollIntoView({block:'nearest', behavior:'smooth'}); };
  i.oncancel = ()=>i.remove(); i.click();
}
/* on the web only: Android's own backup looks after the app. Never backed up: counted from the first child's first day */
function backupDue(){
  if(NATIVE || !STORE.profiles.some(p=>p.total > 0)) return false;
  return Date.now() - (care().at || Math.min(...STORE.profiles.map(p=>p.created))) > BACKUP_NOTE * BIN_DAY;
}

/* ---------- the top of the parents' zone: one thing at a time ----------
   On an iPhone or iPad in Safari, how to move the game to the home screen (until it is closed; then it waits, folded, in "גיבוי ומעבר"). Else the
   note about a backup, when it is due. Else, on the first visit, what there is here (it used to be a step of the child's tour) */
const HOME_PIC = [
  '<rect x="17" y="8" width="26" height="33" rx="4" fill="#cfd4ff"/><rect x="25" y="15" width="28" height="35" rx="4" fill="#fff8ec" stroke="#22245e" stroke-width="2"/><path d="M31 24h16M31 30h16M31 36h10" stroke="#5b4fd6" stroke-width="3" stroke-linecap="round"/><path d="M48 41l4 4 8-9" stroke="#2fae72" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  '<path d="M20 22h-3a4 4 0 0 0-4 4v19a4 4 0 0 0 4 4h18a4 4 0 0 0 4-4V26a4 4 0 0 0-4-4h-3" stroke="#53a8ff" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M26 37V9M19.5 15.5L26 9l6.5 6.5" stroke="#53a8ff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="46" y="22" width="25" height="25" rx="7" fill="#fff8ec" stroke="#22245e" stroke-width="2"/><path d="M58.5 28.5v12M52.5 34.5h12" stroke="#22245e" stroke-width="3" stroke-linecap="round"/>',
  '<rect x="16" y="4" width="42" height="50" rx="7" fill="#22245e" stroke="#cfd4ff" stroke-width="2"/><rect x="27" y="14" width="20" height="20" rx="6" fill="#53a8ff"/><rect x="30.5" y="19" width="13" height="8.5" rx="3.5" fill="#22245e"/><circle cx="34.5" cy="23.2" r="1.7" fill="#7ff0ff"/><circle cx="39.5" cy="23.2" r="1.7" fill="#7ff0ff"/><path d="M37 14v-3" stroke="#ffc93c" stroke-width="2.5" stroke-linecap="round"/><rect x="24" y="40" width="26" height="7" rx="3.5" fill="#ffc93c"/>'
].map(x=>`<svg viewBox="0 0 76 58" aria-hidden="true">${x}</svg>`);
function homeCard(open){
  const li = (i, b, s)=>`<li><span class="hs-pic">${HOME_PIC[i]}</span><div><b>${b}</b>${s}</div></li>`;
  return `<details class="hcard" data-s="${open ? 'prog move' : 'move'}" ${open ? 'open' : ''}><summary>📲 רובי במסך הבית <small>כך ההתקדמות נשמרת גם בחופש ארוך</small></summary>
    <p>עכשיו ההתקדמות שמורה בתוך ספארי. לפי הכללים של Apple, ספארי יכול למחוק נתונים של אתר שלא נכנסו אליו בערך שבוע. משחק שפותחים מהסמל במסך הבית שומר אותם גם אחרי הפסקה ארוכה.</p>
    <ol class="hsteps">
      ${li(0, 'מעתיקים את הקוד', '<button class="btn btn-sun" type="button" data-h="copy">העתקת קוד</button><textarea class="xcode" data-h="out" readonly hidden aria-label="קוד ההתקדמות"></textarea><span class="note" data-h="m" aria-live="polite"></span>')}
      ${li(1, 'מוסיפים למסך הבית', '<span>לוחצים על סימן השיתוף (באייפד למעלה, באייפון למטה, ולפעמים בתוך ⋯) ובוחרים <b>"הוספה למסך הבית"</b>.</span>')}
      ${li(2, 'פותחים מהסמל החדש ומדביקים', '<span>לוחצים <b>"שיחקתם כבר בספארי?"</b>, ואז <b>"הדבקה"</b> ו<b>"קבלת ההתקדמות"</b>.</span>')}
    </ol>
    <p class="hwarn"><b>חשוב:</b> מהסמל החדש המשחק נפתח ריק, עד שמדביקים בו את הקוד. זה בסדר, שום דבר לא נמחק. אחרי שעברתם משחקים רק מהסמל, כי מה שנצבר שם לא מגיע לספארי.</p>
    ${open ? '<button class="linkbtn" type="button" data-h="shut">לא עכשיו (זה מחכה ב"גיבוי ומעבר")</button>' : ''}</details>`;
}
function careTop(){
  const c = care(), home = IOS_SAFARI && !STANDALONE;
  const note = (cls, html, k, btn)=>`<div class="carenote ${cls}" data-s="prog"><p>${html}</p><button class="btn ${k === 'hi' ? 'btn-ghost' : 'btn-sun'}" type="button" data-care="${k}">${btn}</button></div>`;
  const top = home && !c.shut ? '' : backupDue() ? note('due', c.at ? `הגיבוי האחרון היה ${keepAgo(c.at)}. גיבוי לקובץ לוקח רגע, והוא שומר את כל הילדים.` : 'ההתקדמות נשמרת רק במכשיר הזה, ועוד לא נעשה גיבוי. גיבוי לקובץ לוקח רגע, והוא שומר את כל הילדים.', 'go', 'לגיבוי')
    : c.hi ? '' : note('hi', '<b>האזור של ההורים.</b> כאן רואים כמה זמן למדו ומה עוד קשה. ב"הגדרות" אפשר לכבות את ההקראה בעברית כשכבר לא צריך אותה, ולהראות שוב את הסיור של רובי.', 'hi', 'הבנתי');
  return (home ? homeCard(!c.shut) : '') + top;
}
function backupBox(el){
  const c = care(), last = `גובה לאחרונה: <b data-b="last">${c.at ? keepAgo(c.at) : 'עוד לא'}</b>`;
  el.innerHTML = `<section class="xpart bk"><h3 class="psh">גיבוי</h3>
    <p>${NATIVE ? 'ההתקדמות נשמרת בטלפון הזה. כדי לשמור עותק במקום נוסף, שולחים לעצמכם את הקוד שכאן למטה, בוואטסאפ או במייל.'
      : 'ההתקדמות נשמרת רק במכשיר הזה. גיבוי לקובץ שומר עותק של כל הילדים, למקרה שהמכשיר התקלקל או שהנתונים נמחקו.'}</p>
    <p class="bk-last">${last}</p>
    ${NATIVE ? '' : '<button class="btn btn-sun" type="button" data-b="save">שמירת גיבוי לקובץ</button>'}<button class="btn btn-ghost" type="button" data-b="open">פתיחת גיבוי מקובץ</button>
    <div data-b="m" aria-live="polite"></div>
    <p class="note">${NATIVE ? '' : 'שומרים את הקובץ במקום שלכם, למשל ב"קבצים" או ב-Drive. הוא לא מוצפן. '}פותחים רק קובץ ששמרתם בעצמכם. פתיחת גיבוי מוסיפה ולא מוחקת: מי שכבר כאן לא יורד בכלום.</p></section>`;
  const q = k => el.querySelector(`[data-b="${k}"]`), sv = q('save');
  if(sv){ let ready = null;      // the file is made as the finger goes down: a share must open inside the tap
    sv.addEventListener('pointerdown', ()=>{ ready = backupFile(); });
    sv.onclick = async ()=>{ const r = ready; ready = null; sv.disabled = true; let how = null;
      try{ how = await backupSave(r); }catch(e){ console.warn(e); q('m').innerHTML = '<p class="note">הגיבוי לא נשמר. אפשר להעתיק את הקוד כאן למטה ולשלוח אותו לעצמכם.</p>'; }
      sv.disabled = false; if(!how) return; SFX.pop();
      q('last').textContent = keepAgo(Date.now()); q('m').innerHTML = `<p class="note">${how === 'file' ? 'הקובץ ירד ל"הורדות" ✓' : 'הגיבוי נשמר ✓'}</p>`; document.querySelectorAll('.carenote.due').forEach(x=>x.remove()); }; }
  q('open').onclick = ()=>openBackup(q('m'));
}
function careBind(P, showSec){
  backupBox(document.getElementById('backup')); binBox(document.getElementById('bin'), ()=>parents(P.id));
  app.querySelectorAll('[data-care]').forEach(b=>b.onclick = ()=>{ SFX.tap(); if(b.dataset.care === 'go'){ showSec('move'); document.querySelector('.parents').scrollTop = 0; document.getElementById('backup').scrollIntoView({block:'center'}); } else { careSet({hi:1}); b.closest('.carenote').remove(); } });
  const hc = app.querySelector('.hcard'); if(!hc) return;
  const q = k => hc.querySelector(`[data-h="${k}"]`), shut = q('shut');
  q('copy').onclick = async ()=>{ SFX.tap(); const ok = await copyCode(q('out')); q('out').hidden = ok;
    q('m').textContent = ok ? 'הקוד הועתק ✓ עכשיו לשלב הבא.' : 'לא הצלחתי להעתיק לבד. לחיצה ארוכה על הקוד בתיבה, "בחר הכול", ואז "העתק".'; };
  if(shut) shut.onclick = ()=>{ SFX.tap(); careSet({shut:1}); hc.open = false; hc.dataset.s = 'move'; shut.remove(); showSec(PSEC); document.querySelector('.parents').scrollTop = 0; };      // (the card was a screen high: from here the report starts at its top)
}

/* ---------- deleting, starting over, and the way back ----------
   Both ask for the child's name, so a tap by mistake (or a brother) deletes nothing, and both keep a copy for 30 days */
const sayName = t => { const k = String(t||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); return k || String(t||'').trim(); };      // the geresh, quotes and spaces of different keyboards are all the same
function askRemove(el, P){
  SFX.tap(); const PN = esc(P.name), her = P.gender === 'f';
  el.innerHTML = `<div class="rzbox"><h3 class="psh">איפוס או מחיקה של ${PN}</h3>
    <p><b>איפוס:</b> ${PN} ${her ? 'מתחילה' : 'מתחיל'} מהתחלה. המילים, הכוכבים, הקלפים והחללית יורדים, והשם וההגדרות נשארים.<br><b>מחיקה:</b> הפרופיל כולו יורד מהרשימה.</p>
    <p>עותק נשמר במכשיר הזה ל-${BIN_DAYS} יום, ואפשר לשחזר אותו מכאן.</p>
    <label for="rzname">כדי לאשר, כותבים כאן את השם: <b>${PN}</b></label><input id="rzname" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="${NAME_MAX}"><p class="note" id="rzm" aria-live="polite"></p>
    <div class="row"><button class="btn danger" type="button" id="yes">איפוס</button><button class="btn danger" type="button" id="del">מחיקת הפרופיל</button><button class="btn btn-ghost" type="button" id="no">ביטול</button></div></div>`;
  const q = id => el.querySelector('#'+id), m = q('rzm'), named = ()=>{ if(sayName(q('rzname').value) === sayName(P.name)) return true; SFX.soft(); m.textContent = q('rzname').value.trim() ? 'השם לא זהה. כותבים אותו כמו שהוא מופיע כאן.' : 'קודם כותבים את השם.'; q('rzname').focus(); return false; };
  el.scrollIntoView({block:'center'});
  /* no room on the device for the copy (rare: a very big save): the parent decides */
  const go = np => { if(!named()) return; const done = ()=>{ toastLite(np ? 'ההתקדמות אופסה. עותק נשמר ל-30 יום.' : 'הפרופיל נמחק. עותק נשמר ל-30 יום.'); if(S) parents(S.id); else splash(); };
    if(removeKid(P, np)) return done();
    m.innerHTML = 'אין במכשיר מקום לעותק, ולכן שום דבר לא נמחק. אפשר קודם לעשות גיבוי, ב"גיבוי ומעבר". <button class="linkbtn" type="button" id="rzany">להמשיך בלי עותק</button>';
    q('rzany').onclick = ()=>{ if(!named()) return; removeKid(P, np, true); if(S) parents(S.id); else splash(); }; };
  // progress goes; the parent's settings (Hebrew instructions too), the tour's marks and the English level stay
  q('yes').onclick = ()=>go(newProfile({id:P.id,name:P.name,grade:P.grade,gender:P.gender,color:P.color,tips:P.tips,settings:Object.assign(newProfile().settings,P.settings),owned:{color:[...new Set([P.color,'blue'])],hat:['none'],face:['none'],ship:[],view:['earth']},...(P.eng ? {eng:{...P.eng}} : {})}));
  q('del').onclick = ()=>go(null);
  q('no').onclick = ()=>parents(P.id);
}
const BIN_WHY = { del:'נמחק', reset:'לפני איפוס', swap:'לפני שחזור', join:'לפני שצורף קוד' };
/* the copies that can come back. gone: may a copy also be deleted for good (the parents' zone only) */
function binBox(el, after, noGone){
  const a = binList(); if(!el) return; if(!a.length){ el.innerHTML = ''; return; }
  el.innerHTML = `<section class="xpart binbox"><h3 class="psh">אפשר לשחזר</h3><p class="note">עותקים של ילדים שנמחקו, אופסו או שצורף להם קוד. כל עותק נשמר ${BIN_DAYS} יום במכשיר הזה, ואז נמחק לתמיד.</p>
    ${a.map((x, i)=>{ const p = x.p, left = Math.max(1, BIN_DAYS - keepAge(x.at)); return `<div class="binrow" data-i="${i}"><span><b>${esc(cleanText(p.name, NAME_MAX) || 'שחקן')}</b><small>כיתה ${GRADES[(+p.grade||1)-1]||''} · ⭐ ${cleanNum(p.stars)}</small><small>${BIN_WHY[x.how]||BIN_WHY.del} ב-${keepDate(x.at)} · ${left === 1 ? 'יום אחרון' : 'עוד ' + keepDays(left)}</small></span>
      <span class="binbtns"><button class="btn btn-go" type="button" data-back>שחזור</button>${noGone ? '' : '<button class="linkbtn" type="button" data-gone>למחוק לתמיד</button>'}</span></div>`; }).join('')}</section>`;
  el.querySelectorAll('.binrow').forEach(r=>{ const i = +r.dataset.i, x = a[i], gone = r.querySelector('[data-gone]');
    r.querySelector('[data-back]').onclick = ()=>{
      // (a child as they were before a code was joined to them, who has another id since: the family added nobody, so there is always room for them)
      const has = id => STORE.profiles.some(q=>q.id===id), here = has(x.p.id);
      if(!here && !(x.to && has(x.to)) && !isFull() && STORE.profiles.length >= Math.max(FREE_KIDS, +x.n||0)){ SFX.soft(); toastLite(`במשחק החינמי יש מקום ל${FREE_KIDS===1 ? 'ילד אחד' : heCount(FREE_KIDS, 'ילד', 'ילדים')}. במשחק המלא אפשר לשחזר את כולם.`); return; }
      if(!restoreKid(i)){ SFX.soft(); toastLite('אין מספיק מקום במכשיר כדי לשחזר'); return; }
      SFX.win(); toastLite(here ? 'שוחזר! מה שהיה כאן עד עכשיו נשמר ברשימת השחזור.' : 'שוחזר!'); after(); };
    if(gone) gone.onclick = ()=>{ SFX.tap(); if(gone.dataset.sure){ binSave(binList().filter((y, j)=>j!==i)); after(); return; } gone.dataset.sure = 1; gone.textContent = 'בטוח? אי אפשר להחזיר אחר כך'; }; });
}
/* no children on the device any more: the parents' zone cannot be opened, so the way back is on the first screen */
function binSheet(){
  const o = h('div','overlay pad', '<h2>שחזור פרופיל</h2><div class="xbox"></div><button class="btn btn-ghost" type="button" id="x-close">סגירה</button>');
  app.appendChild(o); binBox(o.querySelector('.xbox'), splash, true); o.querySelector('#x-close').onclick = ()=>o.remove();
}
