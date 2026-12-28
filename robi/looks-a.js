'use strict';
/* =========================================================
   LANDSCAPES of the English worlds, first part: hello, colors, animals, football, numbers, space, body.
   A landscape: its sky (top to horizon), the three hills (colour from its crest down), the front strip (fg), the light line on each crest, base
   (the colour before the first frame), and its own pieces, each a function of q: sky2 (in the sky), mids (on the middle hill), fgs (in front).
   q: { w, h, hz (the horizon), k (size), wide, foot (where Robi stands), px: a share of the width, up: a height over the bottom edge }.
   mv: a small piece that moves (scenes.js SC_FLY). clouds:0: a sky with no clouds. Shared pieces are in SCB; add your own with Object.assign(SCB, {...})
   ========================================================= */
Object.assign(SC_LOOK, {
  animals: { sky:['#1b1c69','#393897','#7660c4','#d28fc4','#ffc9a3'], far:['#8f86cf','#5f8fb0'], mid:['#7fd39a','#46b183','#2f9273'], near:['#3fae7e','#298a6c','#1b6a5c'], fg:'#17614f', base:'#2c8f72', mv:SC_FLY, line:['#c9f2b6','#8fe0a4','#6fd198'],
    sky2: q => SCB.ring(q.px(.16), q.hz - 176*q.k, .5*q.k, '#ffb6d9', '#c46fc0', '#ffe0a8'),
    mids: q => { const t = (x, y, s) => SCB.tree(q.px(x), q.hz + y*q.k, s*q.k, '#4cc08a', '#2f9d78');
      return q.wide ? t(.02, 62, .95) + t(.62, 48, .7) + t(.975, 60, .9) + SCB.bush(q.px(.34), q.hz + 52*q.k, .6*q.k, '#5fcf96', '#3aa57d') : t(.055, 38, .62) + t(.965, 44, .5) + SCB.bush(q.px(.53), q.hz + 48*q.k, .5*q.k, '#5fcf96', '#3aa57d'); },
    fgs: q => { const F = SCB.flower, k = q.k, X = q.px, U = q.up, f = [['#ff9fd0',4],['#fff',-3],['#ffc93c',3],['#bda6ff',-4],['#ff9f8f',3]];
      return [[.087,151,1.05,0],[.168,121,.85,1],[.05,95,.8,2],[.91,139,1.05,3],[.85,107,.8,4],[.957,91,.85,1]].map(a => F(X(a[0]), U(a[1]), a[2]*k, ...f[a[3]])).join('') + (q.wide ? [[.13,84,.9,3],[.62,118,1.05,3],[.575,82,.9,4],[.655,74,.85,1],[.71,66,.8,2]].map(a => F(X(a[0]), U(a[1]), a[2]*k, ...f[a[3]])).join('') : '')
        + (q.wide ? '' : SCB.mush(X(.158), U(45), .95*k) + SCB.mush(X(.225), U(39), .62*k)) + SCB.snail(X(q.wide ? .578 : .81), U(q.wide ? 14 : 33), .95*k)      // (sideways the answers stand on the left: nothing peeps out from under them)
        + [[.36,45],[q.wide ? .69 : .6,29],[.05,19],[.95,13]].map(a => SCB.tuft(X(a[0]), U(a[1]), k, '#2a8a69')).join(''); } }
});
