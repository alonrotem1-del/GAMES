'use strict';
/* =========================================================
   ROBI ENGLISH — levels (docs/english-levels-plan.md)
   Level 1 stays in english.js, unchanged. This file loads right after english.js and registers levels 2 and 3 on LEVELS.
   A child with no S.eng is on level 1, exactly as before; enLvOf (core.js) gives a child's level.
   ========================================================= */
const heOf = x => Array.isArray(x.he) ? G(x.he[0], x.he[1]) : x.he;      // [m,f] data is resolved when shown, never at load time
const unitOf = x => x.u || UNITS[x.unit];                                // level-1 words and nodes have no .u; levels 2-3 carry their unit
const gradeLevel = g => g>=5 ? 3 : g===4 ? 2 : 1;
const enLevel = () => enLvOf(S);
/* pictures that look alike are never options together (each pair has a level-2 member, so level-1 option sets never change) */
const LOOKALIKE = [['⛵','🚢'],['☀️','🌞'],['📖','📓'],['🌧️','⛈️'],['☁️','🌫️'],['☁️','🌬️']];
const lookalike = (a, list) => list.some(b => LOOKALIKE.some(([x,y]) => (x===a&&y===b)||(x===b&&y===a)));

/* the levels' worlds: filled in by levels 2 and 3. A level is registered on LEVELS only once its worlds exist,
   so a saved level that this version does not have yet (a code from a newer version) plays as level 1, and is kept */
const UNITS2 = [], UNITS3 = [];
const LEVELS = { 1:{ units:UNITS, path:PATH, grades:'א׳–ג׳' } };
/* a level's own lessons: LEVELS[lv].build(node) (english.js buildItems sends every node with .lvl>1 there) */
const levelPath = lv => (LEVELS[lv] || LEVELS[1]).path;
const WORDMAP = new Map(ALLWORDS.map(w=>[w.en, w]));      // every word whose results go into S.words (levels 2's words are pushed after index 103)

/* where the child starts on a level: the first learn stage of world sk (0 = the level's start). The free build starts inside the free part;
   the stored value is kept for after purchase */
function startIdx(lv, P){ P = P||S; const e = P.eng; if(!e || e.lv!==lv || !e.sk) return 0;
  const sk = isFull() ? e.sk : Math.min(e.sk, FREE_EN_WORLDS-1);
  const i = levelPath(lv).findIndex(n=>n.unit===sk && n.kind==='learn'); return i<0 ? 0 : i; }
/* a word's sentence frame ("This is my pencil."), from the word or its world; level 1 has none */
function frameOf(w){ if(w.fr) return w.fr; const u = unitOf(w); if(!u || !u.fr) return null;
  const a = (w.pl || w.a===0) ? w.en : (/^[aeiou]/.test(w.en)?'an ':'a ')+w.en;
  return u.fr.replace('{a}', a).replace('{w}', w.en); }
function frameHe(w){ const u = unitOf(w), t = w.frHe || (u && u.frHe); if(!t) return heOf(w);
  const fill = s => s.replace('{h}', w.he).replace('{ith}', w.ith||'').replace('{hm}', w.hm||'').replace('{hf}', w.hf||'');
  return Array.isArray(t) ? fill(G(t[0], t[1])) : fill(t); }
/* a parent's choice or a finished level: the new level from its start. Progress on every level stays.
   pl: 0 = Robi's tower is waiting for the child, 1 = it is not (taken, or the level was chosen): a chosen level never brings the tower back */
function setEnLevel(lv, by, P){ P = P||S;
  P.eng = Object.assign({}, P.eng || {}, { lv, sk:0, by, pl:1 }); save(); }
