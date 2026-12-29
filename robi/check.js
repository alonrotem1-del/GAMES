/* Loaded before the game: when its scripts could not run, a plain message instead of an empty screen. An old browser refuses a whole
   file over one sign it does not know, so this file itself is written for old browsers (ES5: no const, arrows or template strings). */
(function(){
  var missed = [], old = false;      // the files that did not arrive (no connection), or the browser could not read one
  var LOOKS = /(^|\/)(scenes(-maths)?|looks-\w+|art-\w+)\.js(\?|$)/;      // the look of the lessons (scenes.js): without one of these files the game plays all the same
  function mark(e){
    if(LOOKS.test(e.target && e.target.src || e.filename || '')) return;
    if(e.target && e.target.tagName === 'SCRIPT'){ if(!/\/voice\//.test(e.target.src)) missed.push(e.target.src.split('/').pop()); }      // with no voice index the game plays with the device's voice
    else if(/SyntaxError/i.test(e.message || '')){ if(/Unexpected token '?</.test(e.message)) missed.push('page'); else old = true; }      // a page came in place of a script (a hotel's login page)
  }
  /* the first opening after the version before (robi-web-v11): its sw.js asks the site for one file after another, and gives its own old copy of any
     that does not come. An old core.js with new lesson files cannot finish a lesson, and does not open the newer version by itself as a new
     one does (openNewer): 'mix'. Every script old: 'before', the whole older game, which plays as it did and does not know keep.js.
     The names are functions that came with this version */
  function parts(){
    if(typeof window.joinKid === 'function') return '';
    return typeof window.mixIn === 'function' || typeof window.sceneOpt === 'function' || typeof window.solStart === 'function' ? 'mix' : typeof window.splash === 'function' ? 'before' : '';
  }
  window.addEventListener('error', mark, true);
  function show(){
    var app = document.getElementById('app'), ua = navigator.userAgent, ios = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    app.innerHTML = '<div class="splash pad" id="cantrun" role="alert"><h1>' + (old ? 'צריך לעדכן את המכשיר' : 'המשחק לא נטען עד הסוף') + '</h1>'
      + (old ? '<p>הדפדפן במכשיר הזה ישן מדי בשביל רובי, ולכן המשחק לא נפתח.</p><p>'
          + (ios ? 'באייפד ובאייפון: הגדרות, כללי, עדכון תוכנה. צריך גרסה 16.4 או חדשה יותר.' : 'כדאי לעדכן את הדפדפן, למשל Chrome, לגרסה חדשה. בטלפון Android מעדכנים בחנות Play גם את Android System WebView.') + '</p>'
        : '<p>כדאי לבדוק את החיבור לאינטרנט ולנסות שוב.</p>')
      + '<p>מה שכבר נשמר במכשיר לא נמחק.</p><button class="btn btn-sun" type="button" id="again">לנסות שוב</button></div>';
    document.getElementById('again').onclick = function(){ location.reload(); };
  }
  window.addEventListener('load', function(){
    window.removeEventListener('error', mark, true);
    var game = parts(), lost = (missed.length > 0 && !(game === 'before' && missed.join() === 'keep.js')) || (game === 'mix' && !old);      // (in an old browser that refuses core.js it is no mix)
    if(lost) old = false;
    if(old || lost){ show(); return; }
    // nothing on the screen all the same: the browser lacks something the game starts with (the Android app first reads its saved copy, so it gets a few seconds)
    setTimeout(function(){ if(!document.getElementById('app').firstChild){ old = true; show(); } }, window.Capacitor ? 10000 : 1000);
  });
})();
