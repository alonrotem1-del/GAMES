/* The English word a child taps while the voice files (3-5 MB each) are still downloading: only that word is asked for and heard at once; where a host
   cannot send a part of a file, a ring turns around the speaker and the word is heard when the file comes, with no second tap; with no connection a
   line on the screen says so. The Hebrew reading is switched off, as when this was found: the English is then the first file asked for */
const path = require('path'), http = require('http'), fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', 'robi');
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.mp3':'audio/mpeg', '.png':'image/png', '.webmanifest':'application/manifest+json' };
const HOSTS = { slow:{ whole:14000, parts:true }, noParts:{ whole:4000 }, later:{ whole:6500 }, dead:{ whole:1e9 } };
const fail = m => { console.error('FAIL', m); process.exitCode = 1; }, wait = ms => new Promise(r => setTimeout(r, ms));
const serve = host => new Promise(ok => { const s = http.createServer((q, a) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')), type = { 'Content-Type':TYPES[path.extname(f)] || 'application/octet-stream' };
  if(!f.startsWith(ROOT) || !fs.existsSync(f)){ a.writeHead(404); return a.end(); }
  const r = /\.mp3$/.test(f) && host.parts && /^bytes=(\d+)-(\d+)$/.exec(q.headers.range || '');
  if(r){ const b = fs.readFileSync(f).subarray(+r[1], +r[2] + 1); a.writeHead(206, { ...type, 'Content-Range':`bytes ${r[1]}-${r[2]}/${fs.statSync(f).size}` }); return a.end(b); }
  setTimeout(() => { if(a.destroyed) return; a.writeHead(200, type); fs.createReadStream(f).pipe(a); }, /\.mp3$/.test(f) ? host.whole : 0).unref(); }).listen(0, () => ok(s)); });
(async () => {
  const browser = await chromium.launch({ args:['--autoplay-policy=no-user-gesture-required'] });
  // device: the browser has an English voice of its own (it must not talk over the recording, or in its place when the word is there at once)
  const run = async (name, device) => { const s = await serve(HOSTS[name]), c = await browser.newContext({ viewport:{ width:393, height:851 }, isMobile:true, hasTouch:true, serviceWorkers:device ? 'allow' : 'block' }), p = await c.newPage(), id = `${name}${device === 'mute' ? ', a device voice that is not heard' : device ? ', a device voice' : ''}: `, asked = [];
    p.on('pageerror', e => fail(id + e.message)); p.on('request', r => { const m = /voice\/([a-z0-9]+)-.*mp3/.exec(r.url()); if(m && !r.headers().range) asked.push(m[1]); });
    await p.addInitScript(device => { window.__voiceLog = []; window.__dev = []; window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
      const ss = window.speechSynthesis; ss.getVoices = () => device ? [{ lang:'en-US', name:'x', localService:true, default:true }] : []; ss.speak = u => { __dev.push(u.text); if(device !== 'mute') setTimeout(() => u.onend && u.onend(), 50); }; ss.cancel = () => {}; }, device);
    await p.goto(`http://localhost:${s.address().port}/`);
    if(device){ await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout:15000 }); asked.length = 0; await p.reload(); }      // this one through the offline worker (sw.js), as on the site
    await p.evaluate(() => { const q = newProfile({ name:'x', gender:'m', grade:2 }); q.settings.heAudio = false; q.tips = Object.assign({}, q.tips, { tour:true, gift:true, team:true, v143:true }, coachMarks()); STORE = { profiles:[q], cur:q.id }; S = null; save(); splash(); });
    await p.locator('.pbtn').first().tap(); await wait(1200); if(asked[0] !== 'n') fail(id + 'the reading in Hebrew is off, and the first file asked for is ' + asked[0]);
    await p.evaluate(() => { const A = UNITS[2].words; L = null; EX.zz = () => {}; runLesson(PATH.find(n => n.kind === 'learn' && n.unit === 2), [{ t:'listen', w:A[0], prefer:A }, { t:'zz' }], { finish(){}, back(){}, restart(){} }); });
    const heard = () => p.evaluate(() => __voiceLog.filter(x => x.startsWith('rec en')).length), ring = () => p.evaluate(() => { const b = document.querySelector('.saybig'); return !!b && getComputedStyle(b, '::after').content !== 'none'; });
    const tap = async () => { await p.evaluate(() => { __voiceLog.length = __dev.length = 0; }); await p.locator('.saybig').tap(); };
    if(name === 'slow'){ await wait(1500); if(!await heard()) fail(id + 'the word was not said by itself while the file is on its way');
      for(let i = 0; i < 3; i++){ await tap(); await wait(700); if(await heard() !== 1) fail(id + `tap ${i + 1}: the word is not heard at once`); if(await ring()) fail(id + 'the ring stays after the word'); }
      if(await p.evaluate(() => __dev.length)) fail(id + 'the device voice talked too'); }
    // an iPad has a voice of its own, and may refuse to let it speak: the word is then heard from the recording, after one tap
    if(name === 'later'){ await tap(); await wait(4900); if(await heard() !== 1) fail(id + 'one tap, and the word was not heard when the file came: ' + await heard()); if(await ring()) fail(id + 'the ring stays');
      await tap(); await wait(700); if(await heard() !== 1) fail(id + 'the next tap is silent'); }
    if(name === 'noParts'){ await tap(); await wait(900); if(!await ring()) fail(id + 'no ring around the speaker while the sound is on its way');
      await wait(4500); if(await heard() !== 1) fail(id + 'the word was not heard when the file came'); if(await ring()) fail(id + 'the ring stays'); }
    if(name === 'dead'){ await tap(); await wait(900); if(!await ring()) fail(id + 'no ring'); await wait(14800); if(!await p.evaluate(() => /הקול עוד לא הגיע/.test(document.body.innerText))) fail(id + 'nothing on the screen says that the sound did not come'); if(await ring()) fail(id + 'the ring stays');
      // that line and another message are never one over the other: it leaves when one comes, and does not come while one is there
      const two = await p.evaluate(async () => { const o = [], q = window.fetch, on = () => [...document.querySelectorAll('.toast.show')].map(t => /הקול עוד לא הגיע/.test(t.textContent) ? 'sound' : t.textContent).join('+'),
          clear = () => { document.querySelectorAll('.toast').forEach(t => t.id ? t.classList.remove('show') : t.remove()); VOICE.packs = {}; VOICE.told = 0; }, dumb = () => playVoice('dog', .8);
        window.fetch = () => Promise.reject(new Error('no connection')); hush();
        clear(); await dumb(); o.push(on()); toastLite('A'); o.push(on()); clear(); await dumb(); toast('good', 'B'); o.push(on());
        clear(); toastLite('C'); await dumb(); o.push(on()); window.fetch = q; return o.join(' | '); });
      if(two !== 'sound | A | B | C') fail(id + 'the line about the sound and another message: ' + two); }
    await c.close(); s.closeAllConnections && s.closeAllConnections(); s.close(); };
  await Promise.all([run('slow', false), run('slow', true), run('slow', 'mute'), run('noParts', false), run('later', 'mute'), run('dead', false)]);
  await browser.close(); if(!process.exitCode) console.log('voice wait ok');
})().catch(e => { fail(e.stack); process.exit(1); });
