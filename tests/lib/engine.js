'use strict';
/* The game's maths in node: robi/math.js and core.js's maths speech (cleanHe, heParts, heTime, heMathText, the compiler heMath, heNumVocab,
   and the stitched-sentence rule heJoin with heUnitText)
   loaded into one vm context, the way the page has them, so the tests call the real generators and the real mathSays(p).
   R / pick / shuffle / Math.random()<p go through a choice engine, so a generator can be
     - sampled like the game: mode 'rand' (the same draws, in the same order, as core.js's R, pick and shuffle, from a seeded generator),
     - enumerated exhaustively: mode 'dfs' (every choice path, depth first; a rejection loop's retry and the two recursive retries are pruned;
       the options of a multiple choice are not shuffled, and shuffles are not enumerated unless setShufFull, for arrays of 6 or fewer),
     - pushed to its edges: mode 'edge' (each choice is its lowest value, its highest, or a random one: a quarter, a quarter, a half).
   math.js's text is rewritten in memory only (its line numbers are kept). The page's <div> is a small stand-in that reads and writes HTML the
   way a browser does for the maths HTML: innerHTML gives the tags back as written and escapes & < > and the no-break space in the text,
   textContent is the text with the entities decoded (tests/math-voice.js checks it against the real page).
   Moved here from tools/voice/he/math-proto/catalog/engine.js (the catalog scripts load it through that file). */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROBI = path.join(__dirname, '..', '..', 'robi');
const MATH_SRC = fs.readFileSync(path.join(ROBI, 'math.js'), 'utf8');
const CORE_SRC = fs.readFileSync(path.join(ROBI, 'core.js'), 'utf8');

function rewrite(src){
  let id = 0, s = src;
  s = s.replace(/Math\.random\(\)<(\.\d+|1\/6)/g, (_, p) => `__coin(${p})`);
  s = s.replace(/do\s*\{/g, () => `do{__L(${++id});`);
  s = s.replace(/while\(([^()]*)\) (\w+)=R\(([^;]*)\);/g, (_, c, v, a) => `while(${c}){__L(${++id}); ${v}=R(${a});}`);
  s = s.replace(/return SK\['(g5\.fracNL|g5\.fracAS)'\]\.gen\(3\);/g, (_, k) => `return __P('${k}');`);
  s = s.replace(/Object\.assign\(\{type:'/g, `Object.assign({__e:new Error(),type:'`);
  if(s.split('\n').length !== src.split('\n').length) throw new Error('rewrite changed the line count');
  if(/Math\.random\(\)/.test(s.replace(/\/\*[\s\S]*?\*\//g, ''))) throw new Error('math.js: a Math.random() the choice engine does not see');
  return s;
}

const PRELUDE = `
var S = {gender:'m', grade:3, name:'X', math:{skills:{},done:{},stickers:{}}, settings:{heAudio:true}};
const G = (m,f) => (S && S.gender==='f') ? f : m;
const EX = {}; const GRADES = ['א׳','ב׳','ג׳','ד׳','ה׳','ו׳'];
var __mode = 'rand', __rng = Math.random, __prod = 1, __path = [], __pos = 0, __loops = {}, __shufFull = false;
class __Prune extends Error {}
function __choose(n){
  if(__mode === 'rand') return Math.floor(__rng() * n);
  if(n <= 1) return 0;
  if(__mode === 'edge'){ const r = __rng(); return r < .25 ? 0 : r < .5 ? n - 1 : Math.floor(__rng() * n); }
  if(__mode === 'probe'){ __prod *= n; return Math.floor(__rng() * n); }
  if(__pos < __path.length) return __path[__pos++].i;
  __path.push({n, i:0}); __pos++; return 0;
}
const R = (a,b) => __mode === 'rand' ? a + Math.floor(__rng()*(b-a+1)) : a + __choose(b-a+1);
const pick = a => a[__choose(a.length)];
const shuffle = a => { a = a.slice(); if(__mode !== 'rand' && __mode !== 'edge' && !(__shufFull && a.length <= 6)) return a;
  for(let i=a.length-1;i>0;i--){ const j=__mode === 'edge' ? Math.floor(__rng()*(i+1)) : __choose(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const __coin = p => __mode === 'rand' || __mode === 'edge' ? __rng() < p : __choose(2) === 0;
function __L(id){ if(__mode === 'rand') return; __loops[id] = (__loops[id]||0) + 1; if(__loops[id] > (__mode === 'edge' ? 5000 : 1)) throw new __Prune('loop'); }
function __P(k){ if(__mode === 'rand' || __mode === 'edge') return SK[k].gen(3); throw new __Prune('retry'); }
`;

const POST = `
const __origMcP = mcP;
mcP = function(q, opts, o){ if(__mode === 'rand' || __mode === 'edge') return __origMcP(q, opts, o);
  opts = opts.filter((x,i)=>opts.indexOf(x)===i); return Object.assign({__e:new Error(), type:'mc', q, opts, ans:0}, o||{}); };
({ SK, MUNITS, WARMUP, ansHTML, colSteps, fmt, fracShow, FR, MX, XP, N, NAMES_M, NAMES_F, WEEKDAYS, MONTHS, COLS, COLD, TABLE_HINT,
   mathSays, solStart, mathHintHTML, mathBoxHTML, mathAnsSaid, mathAnsSay, mathExSay, mathAnsHTML, mathAnsNoun, mathTopicDev,
   cleanHe, heParts, heTime, HE_SIGN, heMathText, heMath, heNumVocab, HEN, isSay, heUnitText, HE_JOIN0, heSpan, heJoin, heJoinKinds,
   setMode: (m, rng) => { __mode = m; if(rng) __rng = rng; },
   setGender: g => { S.gender = g; },
   setShufFull: v => { __shufFull = v; },
   dfsReset: () => { __path = []; __pos = 0; },
   dfsStart: () => { __pos = 0; __loops = {}; __prod = 1; },
   prod: () => __prod,
   dfsNext: () => { __path.length = __pos; while(__path.length && __path[__path.length-1].i >= __path[__path.length-1].n - 1) __path.pop();
     if(!__path.length) return false; __path[__path.length-1].i++; return true; },
   dfsDepth: () => __pos,
   isPrune: e => e instanceof __Prune })
`;

/* the page's <div>, for the maths HTML: tags as written, the text escaped like a browser's innerHTML, textContent decoded */
const ENT = { amp:'&', lt:'<', gt:'>', quot:'"', apos:"'", nbsp:'\u00a0' };
const decode = s => s.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (m, e) => e[0] !== '#' ? (e in ENT ? ENT[e] : m)
  : String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1)));
const TAG = /(<\/?[a-zA-Z][^<>]*>)/;      // a '<' that does not open a tag is text
const serialize = html => String(html).split(TAG).map((seg, i) => i % 2 ? seg
  : decode(seg).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\u00a0/g, '&nbsp;')).join('');
const document = { createElement: () => { let h = '';
  return { set innerHTML(v){ h = serialize(v); }, get innerHTML(){ return h; }, get textContent(){ return decode(h.split(TAG).filter((x, i) => !(i % 2)).join('')); } }; } };

/* core.js's maths speech: cleanHe and heParts, then everything from heTime to the end of the compiler */
function coreSpeech(){
  const pick1 = re => { const m = CORE_SRC.match(re); if(!m) throw new Error('core.js: not found ' + re); return m[0]; };
  return [pick1(/^const cleanHe = .*$/m), pick1(/^const heParts = [\s\S]*?\n.*\.filter\(Boolean\);$/m),
    pick1(/^\/\* a time read aloud[\s\S]*?^\/\* end of the maths speech compiler \*\/$/m)].join('\n');
}

function load(){
  const ctx = vm.createContext({ console, document });
  new vm.Script(PRELUDE, { filename:'prelude.js' }).runInContext(ctx);
  new vm.Script(coreSpeech(), { filename:'core-speech.js' }).runInContext(ctx);
  new vm.Script(rewrite(MATH_SRC), { filename:'math.js' }).runInContext(ctx);
  const M = new vm.Script(POST, { filename:'post.js' }).runInContext(ctx);
  return Object.assign(M, { MATH_SRC, CORE_SRC, document });
}

/* the browser's seeded generator (tools/voice/he/collect-he.js, tests/math-voice.js) */
const seedOf = s => { let h = 2166136261; for(const c of s){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const prng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

module.exports = { load, seedOf, prng, rewrite, serialize, decode, ROBI };
