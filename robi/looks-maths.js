'use strict';
/* =========================================================
   LANDSCAPES of the maths worlds, by theme (scenes.js SC_THEME says which world has which): mnum (numbers), maths (plus and minus), mmul (times and
   divide), mgeo (shapes and measures), mtime (clock and calendar), mfrac (fractions and percent), mwarm (the warm-up). A theme that is not
   here has the plus-and-minus landscape. The shape of a landscape is told at the top of looks-a.js
   ========================================================= */
Object.assign(SC_LOOK, {
  maths: { sky:['#1b1c69','#2f3192','#5561cc','#8ea6f0','#b9d3ff'], far:['#8f9cf0','#6d7be0'], mid:['#7a6fe6','#5a50c8','#37319a'], near:['#5a50c4','#443cae','#2a2580'], fg:'#241f73', base:'#5a50c8', line:['#c8c2ff','#a49cf5','#8f86e8'],
    sky2: q => SCB.ring(q.px(q.wide ? .5 : .14), q.hz - (q.wide ? 236 : 118)*q.k, .5*q.k, '#bff0d8', '#43b98c', '#ffe0a8'),
    mids: q => { if(q.wide && (q.foot > q.h*.7 || q.h < 480)) return ''; const C = [['#ffb52e','#d98a10','#ffe1a0'],['#38d88f','#1f9e66','#b4f5d6'],['#ff8fcf','#cf5b9d','#ffd0ea']], x = q.px(q.wide ? .07 : .11), y = q.foot, s = .92*q.k;
      return '<g class="sc-toys">' + SCB.cube(x, y, s, C[0], 0) + SCB.cube(x + 42*s, y, s, C[1], 1) + (q.wide ? SCB.cube(x + 20*s, y - 40*s, s, C[2], 2) : SCB.cube(x + 84*s, y, s, C[2], 2)) + '</g>'; },
    fgs: q => [[.08,46,1],[.9,58,2],[.5,30,3],[.7,84,1],[.27,90,2]].map(a => `<g opacity=".16" fill="#fff" font-family="Fredoka,sans-serif" font-weight="700"><text x="${q.px(a[0])}" y="${q.up(a[1])}" font-size="${(34+a[2]*8)*q.k}" text-anchor="middle">${'+−='[a[2]-1]}</text></g>`).join('') }
});
