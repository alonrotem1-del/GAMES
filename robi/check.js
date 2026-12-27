/* Loaded before the game: when its scripts could not run, a plain message instead of an empty screen. An old browser refuses a whole
   file over one sign it does not know, so this file itself is written for old browsers (ES5: no const, arrows or template strings). */
(function(){
  var lost = false, old = false;      // a file did not arrive (no connection), or the browser could not read one
  function mark(e){
    if(e.target && e.target.tagName === 'SCRIPT'){ if(!/\/voice\//.test(e.target.src)) lost = true; }      // with no voice index the game plays with the device's voice
    else if(/SyntaxError/i.test(e.message || '')){ if(/Unexpected token '?</.test(e.message)) lost = true; else old = true; }      // a page came in place of a script (a hotel's login page)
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
    if(lost) old = false;
    if(old || lost){ show(); return; }
    // nothing on the screen all the same: the browser lacks something the game starts with (the Android app first reads its saved copy, so it gets a few seconds)
    setTimeout(function(){ if(!document.getElementById('app').firstChild){ old = true; show(); } }, window.Capacitor ? 10000 : 1000);
  });
})();
