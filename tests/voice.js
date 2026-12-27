/* The recorded English voice: every line the game can say is recorded, and a line really plays from the
   recording (the page is served over http, as on the site and in the app). */
const { execFileSync } = require('child_process');
const path = require('path'), http = require('http'), fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', 'robi');

// lines not recorded yet are a failure, and the rest of the test still runs
try{ execFileSync('node', [path.join(__dirname, '..', 'tools', 'voice', 'phrases.js'), '--check'], { stdio: 'inherit', cwd: __dirname }); }
catch(e){ console.error('FAIL phrases.js --check: an English line the game says is not recorded (see above)'); process.exitCode = 1; }

const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.mp3':'audio/mpeg', '.png':'image/png', '.webmanifest':'application/manifest+json' };
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if(!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
server.listen(0, async () => {
  const fail = m => { console.error('FAIL', m); process.exitCode = 1; };
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { window.__device = []; const ss = window.speechSynthesis;
    if(ss){ ss.speak = u => { window.__device.push(u.text); setTimeout(() => u.onend && u.onend(), 10); }; ss.cancel = () => {}; } });
  await page.goto(`http://localhost:${server.address().port}/index.html`);
  await page.waitForTimeout(300);
  const r = await page.evaluate(async () => {
    S = newProfile({ name:'x', tips:{ tour:true, gift:true } });
    const out = {};
    for(const [t, rate] of [['dog', .8], ['bee... ball!', .8], ['No! It is a horse.', .65], ['Try again! hair', .95], ['This is my book.', .8], ['Is she a doctor?', .8]]){      // the last two: English level 2
      const t0 = performance.now(); const ok = await playVoice(t, rate);
      out[t] = { ok, ms: Math.round(performance.now() - t0), parts: voiceParts(t).length };
    }
    const cut = playVoice('Hello! I am Robi.', .8); await wait(150); hush(); out.cut = await cut;
    out.unknown = await playVoice('Something we never recorded.', .8);
    await say('Something we never recorded.'); out.device = window.__device.slice();
    return out;
  });
  console.log(JSON.stringify(r));
  for(const t of ['dog', 'bee... ball!', 'No! It is a horse.', 'Try again! hair', 'This is my book.', 'Is she a doctor?']) if(!r[t].ok || r[t].ms < 300) fail(`"${t}" did not play from the recording`);
  if(r.cut !== true) fail('hush() did not stop the recording cleanly');
  if(r.unknown !== false || !r.device.includes('Something we never recorded.')) fail('a line that is not recorded should go to the device voice');
  if(errors.length) fail(errors.join('\n'));
  await browser.close(); server.close();
  if(!process.exitCode) console.log('voice ok');
});
