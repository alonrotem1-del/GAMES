'use strict';
/* The catalog's choice engine: robi/math.js in a vm, sampled like the game ('rand') or enumerated exhaustively ('dfs'), with core.js's speech
   helpers. The engine itself moved to tests/lib/engine.js (the tests run the generators with it); this file keeps the catalog's API. For the
   catalog, E.heMath is today's spoken text (core.js heMathText): core.js heMath now gives a Say, and the catalog studies the text */
const ENG = require('../../../../../tests/lib/engine.js');
const { seedOf, prng, rewrite } = ENG;
function load(){ const E = ENG.load(); return Object.assign(E, { heMath:E.heMathText }); }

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
