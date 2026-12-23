'use strict';
/* Loads the CURRENT robi/math.js into a vm context (read-only: the file text is rewritten in memory only, line numbers kept),
   with a choice engine for R / pick / shuffle / Math.random()<p so a generator can be
     - sampled exactly like the game (mode 'rand': the same draws, in the same order, as core.js's R/pick/shuffle), or
     - enumerated exhaustively (mode 'dfs': every choice path; rejection loops and the two recursive retries are pruned on retry).
   Also loads the game's own speech text helpers from core.js (cleanHe, heParts, heTime, HE_SIGN, heMath) with a tiny DOM stand-in. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROBI = '/home/user/GAMES/robi';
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
  if(__mode === 'probe'){ __prod *= n; return Math.floor(__rng() * n); }
  if(__pos < __path.length) return __path[__pos++].i;
  __path.push({n, i:0}); __pos++; return 0;
}
const R = (a,b) => __mode === 'rand' ? a + Math.floor(__rng()*(b-a+1)) : a + __choose(b-a+1);
const pick = a => a[__choose(a.length)];
const shuffle = a => { a = a.slice(); if(__mode !== 'rand' && !(__shufFull && a.length <= 6)) return a;
  for(let i=a.length-1;i>0;i--){ const j=__choose(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const __coin = p => __mode === 'rand' ? __rng() < p : __choose(2) === 0;
function __L(id){ if(__mode === 'rand') return; __loops[id] = (__loops[id]||0) + 1; if(__loops[id] > 1) throw new __Prune('loop'); }
function __P(k){ if(__mode === 'rand') return SK[k].gen(3); throw new __Prune('retry'); }
`;

const POST = `
const __origMcP = mcP;
mcP = function(q, opts, o){ if(__mode === 'rand') return __origMcP(q, opts, o);
  opts = opts.filter((x,i)=>opts.indexOf(x)===i); return Object.assign({__e:new Error(), type:'mc', q, opts, ans:0}, o||{}); };
({ SK, MUNITS, WARMUP, ansHTML, colSteps, fmt, fracShow, FR, MX, XP, NAMES_M, NAMES_F, WEEKDAYS, MONTHS, COLS, COLD, TABLE_HINT,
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

/* the game's own text helpers, taken from core.js (heMath needs a <div>: innerHTML in, textContent out) */
function coreHelpers(){
  const pick1 = re => { const m = CORE_SRC.match(re); if(!m) throw new Error('core.js: not found ' + re); return m[0]; };
  const src = [
    pick1(/^const cleanHe = .*$/m),
    pick1(/^const heParts = [\s\S]*?\n.*\.filter\(Boolean\);$/m),
    pick1(/^const heTime = .*$/m),
    pick1(/^const HE_SIGN = .*$/m),
    pick1(/^const heMathText = html => \{[\s\S]*?\.replace\(\/ \(\[\+−×:=\]\) \/g, \(_, x\) => ` \$\{HE_SIGN\[x\]\} `\); \};$/m),
  ].join('\n') + '\nconst heMath = heMathText;      // today\'s spoken words (core.js heMath now gives a Say: heMathText is the text this catalog studies)';
  const decode = s => s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e) => ({amp:'&', lt:'<', gt:'>', quot:'"', '#39':"'", nbsp:'\u00a0'})[e]);
  const document = { createElement: () => { let h = ''; return { set innerHTML(v){ h = String(v); }, get innerHTML(){ return h; }, get textContent(){ return decode(h); } }; } };
  return { src, ...new Function('document', src + '\nreturn {cleanHe, heParts, heTime, HE_SIGN, heMath};')(document) };
}

function load(){
  const ctx = vm.createContext({ console });
  new vm.Script(PRELUDE, { filename:'prelude.js' }).runInContext(ctx);
  new vm.Script(rewrite(MATH_SRC), { filename:'math.js' }).runInContext(ctx);
  const M = new vm.Script(POST, { filename:'post.js' }).runInContext(ctx);
  const H = coreHelpers();
  return Object.assign(M, H, { MATH_SRC, CORE_SRC });
}

/* the browser's seeded generator (tools/voice/he/collect-he.js) */
const seedOf = s => { let h = 2166136261; for(const c of s){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const prng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const ANS_OK = /^[\p{L}\d][\p{L}\d\s,.׳״'"-]*$/u;
/* what the game says for one problem, by kind: [kind, raw html given to the speech path, spoken text, extra] */
function texts(E, p){
  const o = [['q', p.q, E.heMath(p.q)], ['qtap', p.q, E.cleanHe(p.q)]];
  if(p.type === 'col') E.colSteps(p.a, p.b, p.op).steps.forEach((s, i) => { const h = `💡 ${s.hint}`; o.push(['colhint', h, E.heMath(h), i]); });
  else { const h = `<b>💡 רמז:</b> ${p.hint || 'קוראים שוב את השאלה לאט.'}`; o.push(['hint', h, E.heMath(h)]); }
  const A = E.ansHTML(p), a = !p.pics ? E.heTime(E.cleanHe(A)) : '';
  if(ANS_OK.test(a)) o.push(['answer', A, 'התשובה: ' + a]);
  const ea = /^(num|col|mc|yn)$/.test(p.type) && !p.pics ? E.heTime(E.cleanHe(A)) : '';
  if(!p.expr && E.cleanHe(p.q)) o.push(['example', p.q, `${E.heMath(p.q)}${ANS_OK.test(ea) ? ' התשובה: ' + ea : ''}`, ANS_OK.test(ea) ? A : null]);
  return o;
}

module.exports = { load, seedOf, prng, texts, ANS_OK, rewrite };
