'use strict';
/* =========================================================
   LANDSCAPES of the English worlds, second part: food, family, actions, wild, feelings, go, and the stages between worlds: abc, snd (sounds),
   story (level 3's stories), tower (Robi's tower). The shape of a landscape is told at the top of looks-a.js
   ========================================================= */
Object.assign(SC_LOOK, {
  food: { sky:['#241a62','#54318d','#a9528f','#ef8a72','#ffcd92'], far:['#a274b4','#8d6296'], mid:['#f7b765','#dd8450','#a85a5c'], near:['#cf7a52','#96495f','#643160'], fg:'#4d2657', base:'#a5597a', line:['#ffe2a6','#f7b58a','#d98aa0'],
    sky2: q => { const y = q.hz - 196*q.k, n = q.wide ? 15 : 7, sag = 30*q.k, P = i => { const t = i/n; return [q.w*t, y + sag*Math.sin(t*Math.PI*(q.wide ? 3 : 2))*(q.wide ? .7 : .8)]; }, c = ['#ffe08a','#ffb3c4','#a9ecff','#c8f0b0'];      // a string of lights over the picnic
      return `<path d="${scRidge([...Array(n+1)].map((_, i) => P(i)))}" stroke="#3b2468" stroke-width="${2.6*q.k}" fill="none"/>` + [...Array(n-1)].map((_, i) => { const [x, v] = P(i+1), o = c[i%4]; return `<circle cx="${x.toFixed(1)}" cy="${(v+9*q.k).toFixed(1)}" r="${13*q.k}" fill="${o}" opacity=".2"/><circle cx="${x.toFixed(1)}" cy="${(v+9*q.k).toFixed(1)}" r="${5.6*q.k}" fill="${o}"/>`; }).join(''); },
    mids: q => { const t = (x, y, s) => SCB.tree(q.px(x), q.hz + y*q.k, s*q.k, '#4fa37e', '#357f68', '#f2574f'), row = (x, y, n) => [...Array(n)].map((_, i) => `<path d="M${q.px(x) + i*17*q.k} ${q.hz + y*q.k} q${3*q.k} ${-13*q.k} 0 ${-20*q.k}" stroke="#ffd98a" stroke-width="${3.4*q.k}" stroke-linecap="round" fill="none"/>`).join('');
      return q.wide ? t(.03, 62, .95) + t(.62, 50, .75) + t(.97, 60, .95) + row(.34, 58, 7) : t(.06, 40, .62) + t(.965, 46, .55) + row(.45, 52, 5); },
    fgs: q => { const k = q.k, X = q.px, U = q.up, g = scId('g'), e = 74*k, s = 26*k, ys = X(0);      // a checked blanket, in evening colours, along the bottom
      const b = [[-10,U(64)],[X(.2),U(80)],[X(.45),U(66)],[X(.72),U(82)],[q.w+10,U(68)]];
      return `<defs><pattern id="${g}" width="${s*2}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="translate(${ys} ${q.h-e}) skewX(-14)"><rect width="${s*2}" height="${s}" fill="#b25a80"/><rect width="${s}" height="${s}" fill="#d98aa0" opacity=".55"/><rect width="${s*2}" height="${s/2}" fill="#7c3a72" opacity=".42"/></pattern></defs><path d="${scRidge(b, q.h+4)}" fill="url(#${g})"/><path d="${scRidge(b)}" stroke="#f3c1cc" stroke-width="${4*k}" fill="none" opacity=".75"/>`
        + (q.wide ? SCB.basket(X(.672), U(20), .86*k) + SCB.cup(X(.562), U(18), .8*k, '#ffd0e0') + SCB.cup(X(.605), U(13), .64*k, '#bff0d8')
          : SCB.basket(X(.845), U(26), .82*k) + SCB.berry(X(.08), U(30), .78*k) + SCB.berry(X(.155), U(22), .62*k) + SCB.cup(X(.29), U(24), .8*k, '#ffd0e0') + SCB.ant(X(.56), U(24), .72*k) + SCB.ant(X(.46), U(20), .72*k)); } }
});
