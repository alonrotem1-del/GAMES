/* The recorded Hebrew voice (robi/voice/he.js and its packs), with a stand-in recording: the page is served over http as on the site,
   and the server answers voice/he.js and the Hebrew packs (ht-, hc-, hm1-) with short clips cut from the English recording, keyed by the
   game's own heParts. With no Hebrew voice on the device, a tour line and a coaching line play from the recording, the tour goes on and
   its stars line counts as heard; a line with a sentence that is not recorded goes whole to the device's Hebrew voice (and is quiet but
   safe without one); a newer line or hush() cuts a recorded one; the English speed setting leaves Hebrew alone; each area's pack loads
   only when it is needed; and with no voice/he.js, or a pack that fails, the game speaks as before the recordings (the device voice).
   On a slow connection a pack on its way holds a cue's English word up only briefly and each pack is waited for once, and a new child's
   tour pack loads before the rest; on iPhone and iPad the first tap speaks an empty line (so the device voice works later).
   Also: the store build stops when a recorded Hebrew sentence names a real player. The real recordings (robi/voice/he.js, required):
   their files and rows are whole; in the real game with no Hebrew device voice, a new child's first tour line and first-time coaching
   line play from them; and tools/voice/he/collect-he.js --check finds every line the game says (with no digits) recorded.
   Stitched maths lines (docs/math-voice/plan.md §4, §6), with a stand-in "parts" table and number pack d1: a line with numbers plays from its
   parts with no device voice (one sound per sentence, its parts cut and joined by heJoin with he.js join), one part missing sends the whole
   line to the device as its words, a line can span d1, m1 and c, hush() stops it, a failed or slow d1 is handled like any pack, a he.js
   without parts stitches nothing, the page's heJoin is the Node one (tools/voice/he/hejoin.js), the AudioContext is resumed from any
   state but 'running' (iPad's 'interrupted'), also on a touchend, and the parents' read-aloud note says that the maths with numbers
   is recorded only when he.js has parts. The real he.js: area ids t, c, m1-m6, d1, d2, every row (lines and
   parts) a whole number of MP3 frames inside its file, and, once it has parts, one real stitched line plays.
   Usage: node voice-he.js   ("voice he ok" at the end) */
const path = require('path'), http = require('http'), fs = require('fs'), os = require('os'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROBI = path.join(__dirname, '..', 'robi');
const errs = [], fail = m => errs.push(m);
const sha8 = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 8);
/* an MPEG layer III frame's length in bytes from its header at i (0: no frame header there), and the frames of a row (0: not a whole number) */
const frameLen = (b, i) => {
  if(i + 4 > b.length || b[i] !== 0xff || (b[i + 1] & 0xe0) !== 0xe0) return 0;
  const ver = (b[i + 1] >> 3) & 3, lay = (b[i + 1] >> 1) & 3, bri = b[i + 2] >> 4, sri = (b[i + 2] >> 2) & 3, pad = (b[i + 2] >> 1) & 1;
  if(ver === 1 || lay !== 1 || bri === 0 || bri === 15 || sri === 3) return 0;
  const v1 = ver === 3, BR = v1 ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320] : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
  const SR = [[11025, 12000, 8000], null, [22050, 24000, 16000], [44100, 48000, 32000]][ver][sri];
  return Math.floor((v1 ? 144 : 72) * BR[bri] * 1000 / SR) + pad; };
const frames = (b, off, len) => { let i = off, n = 0; while(i < off + len){ const f = frameLen(b, i); if(!f) return 0; i += f; n++; } return i === off + len ? n : 0; };

/* the server: the game's files, except what a scenario puts in place of the Hebrew (he: the text of voice/he.js, or null for a 404;
   packs: file name -> bytes; broken: file names answered with a 500; hold: file name -> a promise the answer waits for). hits: every path asked for */
let SV = { he:undefined, packs:{}, broken:new Set() }; const hits = [];
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.mp3':'audio/mpeg', '.png':'image/png', '.webmanifest':'application/manifest+json', '.woff2':'font/woff2' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html'), name = u.split('/').pop(); hits.push(u);
  const send = (b, ext) => { res.writeHead(200, { 'Content-Type':TYPES[ext] || 'application/octet-stream' }); res.end(b); };
  if(u === '/voice/he.js' && SV.he !== undefined) { if(SV.he === null){ res.writeHead(404); return res.end(); } return send(SV.he, '.js'); }
  if(/^\/voice\/h[a-z0-9]+-[0-9a-f]+\.mp3$/.test(u) && SV.he !== undefined) {
    if(SV.broken.has(name)){ res.writeHead(500); return res.end(); }
    if(SV.packs[name]) return SV.hold && SV.hold[name] ? SV.hold[name].then(() => send(SV.packs[name], '.mp3')) : send(SV.packs[name], '.mp3');
    res.writeHead(404); return res.end(); }
  const f = path.join(ROBI, u);
  if(!f.startsWith(ROBI) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  send(fs.readFileSync(f), path.extname(f));
});

/* clips for the stand-in packs: standalone MP3 slices of the English recording (each slice decodes alone) */
const EN = JSON.parse(fs.readFileSync(path.join(ROBI, 'voice', 'index.js'), 'utf8').match(/window\.VOICE_INDEX = (\{[\s\S]*\});\s*$/)[1]);
const ENPACK = fs.readFileSync(path.join(ROBI, 'voice', EN.files.n));
const clips = Object.values(EN.lines).filter(r => r[1] >= 2600 && r[1] <= 3400).slice(0, 3).map(r => ENPACK.subarray(r[0], r[0] + r[1]));   // about 0.5-0.7 s each
/* he.js and its packs from the sentences of each area: every sentence gets its own copy of the area's clip, like a real pack.
   parts (optional): area -> clip ids of stitched sentences (the "parts" table: each its own clip, in turn of the three), join: he.js join */
function stub(areas, parts, join){
  const H = { v:'test', files:{}, lines:{} }, packs = {};
  if(parts) H.parts = {};
  if(join) H.join = join;
  [...new Set(Object.keys(areas).concat(Object.keys(parts || {})))].forEach((id, i) => {
    const clip = clips[i % clips.length], bs = []; let at = 0;
    (areas[id] || []).forEach(k => { if(H.lines[k]) return; H.lines[k] = [id, at, clip.length]; bs.push(clip); at += clip.length; });
    ((parts || {})[id] || []).forEach((k, j) => { if(H.parts[k]) return; const c = clips[(i + j) % clips.length]; H.parts[k] = [id, at, c.length]; bs.push(c); at += c.length; });
    const b = Buffer.concat(bs), name = `h${id}-${sha8(b)}.mp3`; H.files[id] = name; packs[name] = b;
  });
  return { js:`/* stand-in for the test */\nwindow.VOICE_HE = ${JSON.stringify(H)};\n`, packs, H };
}

server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch({ args:['--autoplay-policy=no-user-gesture-required'] });
  /* a page; he: true for a Hebrew device voice. __device: what the device voice said, __starts: every recorded clip started (its rate),
     __stops: recorded clips stopped, __voiceLog: whole lines played from a recording (core.js adds to it when it exists) */
  const mk = async (he, what) => {
    const ctx = await browser.newContext({ viewport:{ width:390, height:844 }, hasTouch:true });
    await ctx.addInitScript(he => {
      window.__device = []; window.__starts = []; window.__lens = []; window.__stops = 0; window.__voiceLog = [];
      window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
      const ss = window.speechSynthesis;
      if(ss){ ss.getVoices = () => [{ name:'Samantha', lang:'en-US' }].concat(he ? [{ name:'Carmit', lang:'he-IL' }] : []);
        ss.speak = u => { window.__device.push(u.lang + ': ' + u.text); setTimeout(() => u.onend && u.onend(), 30); }; ss.cancel = () => {}; }
      const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
      P.start = function(...a){ window.__starts.push(this.playbackRate.value); window.__lens.push(this.buffer ? this.buffer.length : -1); return start.apply(this, a); };
      P.stop = function(...a){ window.__stops++; return stop.apply(this, a); };
    }, he);
    const p = await ctx.newPage();
    p.on('pageerror', e => fail(`${what}: page error: ${e.message}`));
    p.on('console', m => { if(m.type() === 'error' && !/Failed to load resource/.test(m.text())) fail(`${what}: console: ${m.text()}`); });
    await p.goto(base + 'index.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
    return p;
  };
  const form = async (p, gender = 'm') => {
    await p.click('.splash .btn'); await p.waitForSelector('#pf'); await p.fill('#pname', 'דני');
    await p.click(`#pg [data-v="${gender}"]`); await p.click('#pgr [data-v="1"]'); await p.click('#pf button[type=submit]'); await p.waitForSelector('.hub');
  };
  const recHe = p => p.evaluate(() => window.__voiceLog.filter(s => s.startsWith('rec he: ')).map(s => s.slice(8)));
  const recParts = p => p.evaluate(() => window.__voiceLog.filter(s => s.startsWith('rec he parts: ')).map(s => JSON.parse(s.slice(14))));
  const devHe = p => p.evaluate(() => window.__device.filter(s => s.startsWith('he')).map(s => s.slice(7)));
  const check = async (what, f) => { try{ await f(); }catch(e){ fail(`${what}: stopped: ${e.message.split('\n')[0]}`); } };

  // the sentences to record, asked from the game itself (with no voice/he.js): the tour and tips and the coaching lines for a boy and a
  // girl, the voice test line and "נושא חדש:"; m1 holds one made-up maths sentence, so a line can span two packs
  SV.he = null;
  const probe = await mk(false, 'probe');
  // the stitched maths lines (heMath gives their sentences and clips): pv a line of place-value numbers and a whole sentence; word a word
  // problem across c ("רמז:"), m1 (its fragments and its whole question) and d1 (its numbers); miss a sentence whose number is not
  // recorded; sum a sum, numbers and sign words only (d1)
  const MH = { pv:'6 מאות, 1 עשרות ו-6 אחדות. איזה מספר זה?',
    word:'<b>💡 רמז:</b> לדני היו 13 תפוחים. הוא נתן לחברים <span class="n" data-of="תפוחים">5</span>. כמה תפוחים נשארו לו?',
    miss:'לדני היו 14 תפוחים.', sum:'<span class="ex" dir="ltr">5 + 3 = <span class="qb">?</span></span>' };
  const keys = await probe.evaluate(MH => {
    const t = new Set(), c = new Set(), add = (set, s) => heParts(s).forEach(k => set.add(k));
    for(const gender of ['m', 'f']){ S = newProfile({ name:'x', gender, grade:1 });
      Object.values(tourLines()).forEach(v => typeof v === 'function' ? [1, 2, 3, 4].forEach(n => add(t, v(n))) : add(t, v));
      Object.values(coachLines()).forEach(v => add(c, typeof v === 'string' ? v : v.sp || v.t)); }
    S = null; add(c, 'שלום! אני רובי.'); add(c, 'נושא חדש: ');
    const M = Object.fromEntries(Object.entries(MH).map(([k, h]) => { const s = heMath(h); return [k, { text:s.text, sents:s.sents }]; }));
    return { t:[...t], c:[...c].filter(k => !t.has(k)), m1:heParts('חיבור עד עשר.'), M };
  }, MH);
  await probe.context().close();
  const M = keys.M; delete keys.M;
  const ST = stub(keys), FILE = ST.H.files;
  // the stand-in with parts: the whole sentences of the maths lines in c ("רמז:") and m1, their fragments in m1, their numbers in d1 (but
  // the one of "miss"), and a join table with one value of its own (word), the rest from core.js HE_JOIN0
  const MU = [M.pv, M.word, M.sum].flatMap(s => s.sents).flatMap(x => x.u || []).filter(k => k !== ',');
  const MW = [M.pv, M.word].flatMap(s => s.sents).filter(x => !x.u).map(x => x.t);
  const SP = stub({ t:keys.t, c:keys.c.concat(MW.filter(k => k === 'רמז:')), m1:keys.m1.concat(MW.filter(k => k !== 'רמז:')) },
    { m1:[...new Set(MU.filter(k => k.startsWith('x|')))], d1:[...new Set(MU.filter(k => k.startsWith('n|')))] }, { word:50 });
  const PFILE = SP.H.files;
  const LINES = { cele:'', listen:'', hello:'' };

  // (a) no Hebrew voice on the device: the tour, a coaching line, the pack chooser and the celebration's "heard" all work from the recording
  await check('(a) recorded, no device voice', async () => {
    SV = { he:ST.js, packs:ST.packs, broken:new Set() }; hits.length = 0;
    const p = await mk(false, '(a)');
    await p.waitForTimeout(1500);
    const asked = hits.filter(u => /^\/voice\/h/.test(u));
    if(!asked.includes('/voice/' + FILE.t) || !asked.includes('/voice/' + FILE.c)) fail('(a) on load (no player yet) the tour and core packs were not fetched: ' + asked.join(', '));
    if(asked.indexOf('/voice/' + FILE.t) > asked.indexOf('/voice/' + FILE.c)) fail('(a) the tour pack should load before the core pack');
    if(asked.includes('/voice/' + FILE.m1)) fail('(a) a maths pack loaded before any maths');
    await form(p); await p.waitForSelector('.tour');
    const s1 = await p.evaluate(async () => { const t0 = Date.now(); while(!window.__voiceLog.some(s => s.startsWith('rec he: ')) && Date.now() - t0 < 5000) await wait(50);
      return { line:document.querySelector('.tour-line').textContent, spk:!document.querySelector('.tour-spk').hidden, heCan:heCan(document.querySelector('.tour-line').textContent) }; });
    LINES.hello = s1.line;
    if(!(await recHe(p)).includes(s1.line)) fail('(a) the first tour line did not play from the recording: ' + JSON.stringify(await recHe(p)));
    if(!s1.spk || !s1.heCan) fail('(a) the 🔊 button of the tour is hidden though the line is recorded');
    if(!(await p.evaluate(() => window.__starts.length))) fail('(a) no recorded clip was started');
    await p.click('.tour-next'); await p.waitForTimeout(1600);
    const s2 = await p.evaluate(() => document.querySelector('.tour-line').textContent);
    if(s2 === s1.line) fail('(a) the tour did not go on');
    if(!(await recHe(p)).includes(s2)) fail('(a) the second tour line did not play from the recording');
    await p.click('.tour-skip'); await p.waitForTimeout(200);
    if((await devHe(p)).length) fail('(a) the device voice was asked for Hebrew though there is none: ' + JSON.stringify(await devHe(p)));

    // a coaching line, and the 'שלום! אני רובי.' of the voice test
    const co = await p.evaluate(async () => { const l = coachLines().listen; return { l, ok:await sayHe(l), hi:await sayHe('שלום! אני רובי.') }; });
    LINES.listen = co.l;
    if(co.ok !== true || !(await recHe(p)).includes(co.l)) fail('(a) a coaching line did not play from the recording');
    if(co.hi !== true || !(await recHe(p)).includes('שלום! אני רובי.')) fail('(a) the voice test line did not play from the recording');
    // the English speed setting is for English only: Hebrew plays at its own speed
    const rates = await p.evaluate(async () => { S.settings.rate = 0.95; window.__starts.length = 0; await sayHe(coachLines().picword); return window.__starts.slice(); });
    if(!rates.length || rates.some(r => r !== 1)) fail('(a) the English speed changed the Hebrew recording: ' + JSON.stringify(rates));

    // the line is over: a short phone scrolls to the button it named (coachShow), and the pack chooser to the mixed pack
    await p.setViewportSize({ width:390, height:300 });
    const sc = await p.evaluate(async () => {
      const scroll = window.tourScroll, out = [];
      window.tourScroll = e => out.push(e.className || e.tagName);
      try{
        const root = document.createElement('div'); root.innerHTML = '<button class="x" style="position:fixed;top:2000px">x</button>'; document.body.appendChild(root);
        coachShow({ t:coachLines().listen, pt:'.x' }, root); root.remove();
        delete S.tips.chooser; let picked = false; packChooser(() => { picked = true; });
        const t0 = Date.now(); while(out.length < 2 && Date.now() - t0 < 6000) await wait(50);
        const o = document.querySelector('.overlay [data-s=""]'); if(o) o.closest('.overlay').remove();
        return out;
      } finally { window.tourScroll = scroll; } });
    await p.setViewportSize({ width:390, height:844 });
    if(sc[0] !== 'x') fail('(a) coachShow did not bring the named button into view after a recorded line: ' + JSON.stringify(sc));
    if(sc.length < 2) fail('(a) the pack chooser did not scroll to the mixed pack after its recorded line: ' + JSON.stringify(sc));

    // the celebration's stars line: heard to its end counts as heard (no repeat after a pack); cut short, it is said again
    const hd = await p.evaluate(async () => {
      const cele = { t:coachLines().cele }, mko = () => { const o = h('div', 'overlay celebrate'); app.appendChild(o); return o; };
      const a = mko(); await celeTalk(a, cele, null); const whole = a.celeBack(); a.remove();
      const b = mko(); const run = celeTalk(b, cele, null); await wait(2200 + 500); hush(); await run; const cut = b.celeBack(); b.remove();
      if(cut) cut.catch(() => {});
      return { whole:whole === null, cut:!!cut, line:cele.t };
    });
    LINES.cele = hd.line;
    if(!hd.whole) fail('(a) the stars line played whole from the recording but did not count as heard');
    if(!hd.cut) fail('(a) the stars line, cut short, counted as heard');

    // a line with a sentence that is not recorded: no device voice, so nothing is said, and nothing breaks
    const part = await p.evaluate(async () => { const n = window.__voiceLog.length; return { ok:await sayHe('נושא חדש: משהו שלא הוקלט.'), rec:window.__voiceLog.length - n }; });
    if(part.ok !== false || part.rec) fail('(a) a partly recorded line with no device voice: ' + JSON.stringify(part));
    if((await devHe(p)).length) fail('(a) a partly recorded line was half played or sent to a device voice that is not there');

    // cancelling: of two quick lines only the second plays; hush() stops a recorded line; VOICE.seq read right after sayHe stays
    // the same while the line plays to its end (tour.js celeTalk depends on it)
    const cn = await p.evaluate(async () => {
      window.__voiceLog.length = 0; const C = coachLines();
      const a = sayHe(C.listen), b = sayHe(C.picword), ab = [await a, await b], two = window.__voiceLog.slice();
      const s0 = window.__stops, c = sayHe(C.listen); await wait(400); hush(); const cut = await c;
      const d = sayHe(C.picword), my = VOICE.seq; await d;
      return { ab, two, cut, stopped:window.__stops > s0, same:VOICE.seq === my, playing:!!VOICE.done };
    });
    if(cn.ab.join() !== 'true,true' || cn.two.length !== 1 || !cn.two[0].includes(await p.evaluate(() => cleanHe(coachLines().picword)))) fail('(a) two quick lines: ' + JSON.stringify(cn));
    if(cn.cut !== true || !cn.stopped) fail('(a) hush() did not stop a recorded Hebrew line: ' + JSON.stringify(cn));
    if(!cn.same || cn.playing) fail('(a) a recorded line moved VOICE.seq or kept VOICE.done after its end: ' + JSON.stringify(cn));

    // the maths pack of a grade loads with its map, and a line can span two packs
    if(hits.includes('/voice/' + FILE.m1)) fail('(a) the grade-1 maths pack loaded before the maths map');
    await p.evaluate(() => mathMap(1)); await p.waitForTimeout(400);
    if(!hits.includes('/voice/' + FILE.m1)) fail('(a) the maths map did not load its grade\'s pack');
    const span = await p.evaluate(async () => ({ ok:await sayHe('נושא חדש: חיבור עד עשר.'), log:window.__voiceLog.slice(-1)[0] }));
    if(span.ok !== true || span.log !== 'rec he: נושא חדש: חיבור עד עשר.') fail('(a) a line across two packs did not play: ' + JSON.stringify(span));
    await p.context().close();
  });

  // (b) a Hebrew voice on the device: recorded lines still play from the recording; a partly recorded line goes whole to the device
  await check('(b) recorded, device voice', async () => {
    SV = { he:ST.js, packs:ST.packs, broken:new Set() };
    const p = await mk(true, '(b)');
    const r = await p.evaluate(async () => { S = newProfile({ name:'x', gender:'m', grade:1 });
      const a = await sayHe(coachLines().listen), b = await sayHe('נושא חדש: משהו שלא הוקלט.'); return { a, b }; });
    if(r.a !== true || !(await recHe(p)).includes(LINES.listen)) fail('(b) a recorded line went to the device voice instead of the recording');
    const dv = await devHe(p);
    if(r.b !== true || !dv.includes('נושא חדש: משהו שלא הוקלט.') || dv.includes(LINES.listen)) fail('(b) device voice: ' + JSON.stringify({ r, dv }));
    if((await recHe(p)).some(x => x.includes('משהו'))) fail('(b) a partly recorded line was played from the recording');
    await p.context().close();
  });

  // (c) no voice/he.js at all: as before the recordings (the device voice reads Hebrew; with none, the tour shows no 🔊)
  await check('(c) no voice/he.js', async () => {
    SV = { he:null, packs:{}, broken:new Set() };
    let p = await mk(false, '(c)');
    await form(p); await p.waitForSelector('.tour'); await p.waitForTimeout(400);
    const c1 = await p.evaluate(() => ({ spk:!document.querySelector('.tour-spk').hidden, he:typeof window.VOICE_HE, can:heCan('שלום! אני רובי.') }));
    if(c1.spk || c1.can || c1.he !== 'undefined') fail('(c) no recording and no device voice, yet Robi claims a Hebrew voice: ' + JSON.stringify(c1));
    if((await recHe(p)).length) fail('(c) something played from a recording that does not exist');
    await p.context().close();
    p = await mk(true, '(c) device');
    const ok = await p.evaluate(async () => { S = newProfile({ name:'x', gender:'m', grade:1 }); return sayHe(coachLines().listen); });
    if(ok !== true || !(await devHe(p)).includes(LINES.listen)) fail('(c) without voice/he.js the device voice did not read the line');
    await p.context().close();
  });

  // (d) a pack that fails to load: its lines go to the device voice (or, with none, Robi stays quiet without waiting); other packs still play
  await check('(d) a failed pack', async () => {
    SV = { he:ST.js, packs:ST.packs, broken:new Set([FILE.c]) };
    let p = await mk(true, '(d) device');
    const r = await p.evaluate(async () => { S = newProfile({ name:'x', gender:'m', grade:1 }); const ok = await sayHe(coachLines().listen); return { ok, rec:heRec(coachLines().listen) }; });
    if(r.ok !== true || !(await devHe(p)).includes(LINES.listen) || r.rec) fail('(d) with a device voice: ' + JSON.stringify(r));
    await p.context().close();
    p = await mk(false, '(d)');
    const q = await p.evaluate(async () => { S = newProfile({ name:'x', gender:'m', grade:1 }); const t0 = Date.now();
      const ok = await sayHe(coachLines().listen); return { ok, ms:Date.now() - t0, can:heCan(coachLines().listen), tour:await sayHe(tourLines().hello) }; });
    if(q.ok !== false || q.ms > 5000 || q.can) fail('(d) no device voice and a failed pack: ' + JSON.stringify(q));
    if(q.tour !== true || !(await recHe(p)).includes(LINES.hello)) fail('(d) the tour pack did not play while the core pack failed');
    await p.context().close();
  });

  // (g) a slow connection, no Hebrew voice on the device. A pack still on its way holds a cue's English word up only briefly (before the
  // recordings it came at once), and once a line has waited for a pack, the next lines do not wait for it again. A new child's tour pack
  // loads alone: the core pack and the English start only once it is there (they would share the connection with it)
  await check('(g) slow packs', async () => {
    let free; SV = { he:ST.js, packs:ST.packs, broken:new Set(), hold:{ [FILE.c]:new Promise(r => free = r) } };
    let p = await mk(false, '(g)');
    const r = await p.evaluate(async () => { S = newProfile({ name:'x', gender:'m', grade:1 }); S.settings.heAudio = true;
      const C = coachLines(), b = document.createElement('div'); b.className = 'prompt'; b.innerHTML = '<div class="bubble"></div>'; b.firstChild.dataset.he = C.listen; app.appendChild(b);
      L = { heCue:true }; let t0 = Date.now(); await cue('hello'); const cueMs = Date.now() - t0;
      const en = window.__device.includes('en-US: hello') || window.__voiceLog.includes('rec en: hello');
      t0 = Date.now(); const next = await sayHe(C.picword), nextMs = Date.now() - t0;
      L = null; b.remove(); return { cueMs, en, next, nextMs, ready:!!VOICE.ready.c }; });
    free();
    if(r.ready) fail('(g) the held core pack was ready: the test proves nothing');
    if(!r.en || r.cueMs > 6000) fail('(g) a cue\'s English word waited long for a Hebrew pack on its way: ' + JSON.stringify(r));
    if(r.next !== false || r.nextMs > 1000) fail('(g) a second line waited again for a pack still on its way: ' + JSON.stringify(r));
    await p.context().close();

    let freeT; SV = { he:ST.js, packs:ST.packs, broken:new Set(), hold:{ [FILE.t]:new Promise(r => freeT = r) } };
    p = await mk(false, '(g) order'); hits.length = 0;
    await form(p); await p.waitForSelector('.tour'); await p.waitForTimeout(1500);
    const later = ['/voice/' + FILE.c, '/voice/' + EN.files.n], early = hits.filter(u => later.includes(u));
    freeT(); await p.waitForTimeout(1500);
    if(early.length) fail('(g) a new child: asked for while the tour pack was still loading: ' + early.join(', '));
    const after = later.filter(u => !hits.includes(u));
    if(after.length) fail('(g) a new child: not asked for after the tour pack arrived: ' + after.join(', '));
    await p.context().close();
  });

  // (h) iPhone and iPad: Safari says nothing until the page has spoken during a tap, and the recorded lines play as sound, so the first tap
  // speaks one empty, silent line (only there: Safari itself is not in the tests, so this checks that it is wired, by the platform name)
  await check('(h) iPad speech unlock', async () => {
    SV = { he:ST.js, packs:ST.packs, broken:new Set() };
    for(const plat of ['iPad', 'Linux x86_64']){
      const ctx = await browser.newContext({ viewport:{ width:390, height:844 }, hasTouch:true });
      await ctx.addInitScript(plat => { Object.defineProperty(Navigator.prototype, 'platform', { get:() => plat });
        window.__utt = []; window.SpeechSynthesisUtterance = class { constructor(t){ this.text = t; } };
        const ss = window.speechSynthesis; if(ss){ ss.getVoices = () => []; ss.cancel = () => {};
          ss.speak = u => { window.__utt.push({ text:u.text, volume:u.volume }); setTimeout(() => u.onend && u.onend(), 10); }; } }, plat);
      const p = await ctx.newPage(); p.on('pageerror', e => fail(`(h) ${plat}: page error: ${e.message}`));
      await p.goto(base + 'index.html'); await p.waitForTimeout(300);
      await p.mouse.click(3, 3); await p.mouse.click(3, 3);
      const u = await p.evaluate(() => window.__utt);
      if(plat === 'iPad' ? JSON.stringify(u) !== '[{"text":"","volume":0}]' : u.length) fail(`(h) ${plat}: what the first taps said: ${JSON.stringify(u)}`);
      await ctx.close();
    }
  });

  /* ---------- stitched maths lines (plan.md §4, §6): the stand-in SP has parts (d1 numbers, m1 fragments) and a join table ---------- */
  const HJ = require(path.join(__dirname, '..', 'tools', 'voice', 'he', 'hejoin.js'));
  const play = (p, h, extra) => p.evaluate(async ([h, extra]) => {
    S = newProfile({ name:'x', gender:'m', grade:1 }); window.__voiceLog.length = 0; window.__starts.length = 0; window.__lens.length = 0;
    const say = heMath(h), pl = hePlan(say), t0 = Date.now(), ok = await sayHe(say);
    const out = { ok, ms:Date.now() - t0, text:say.text, plan:pl && pl.map(x => x.parts ? { parts:x.parts, joins:x.joins, kinds:x.kinds } : { whole:x.whole }),
      areas:pl && pl.areas.slice().sort(), log:window.__voiceLog.slice(), starts:window.__starts.length, lens:window.__lens.slice() };
    if(extra && pl){ const st = pl.filter(x => x.parts), J = heJoinTable();
      out.J = J; out.want = st.map(x => { const bs = x.parts.map(k => VOICE.bufs.get('hp|' + k));
        return bs.every(Boolean) ? { len:heJoin(bs.map(b => b.getChannelData(0)), x.joins, bs[0].sampleRate, J, x.kinds).length,
          raw:bs.reduce((a, b) => a + b.length, 0), spans:bs.every(b => b._span && b._span.J === J) } : null; }); }
    return out; }, [h, extra]);

  // (stitch a) no Hebrew voice on the device: a line with numbers plays from its parts, one sound per sentence (the stitched one as long as
  // heJoin of its decoded parts with he.js join, shorter than the parts back to back), and the device voice is never asked
  await check('(stitch a) a line from its parts', async () => {
    SV = { he:SP.js, packs:SP.packs, broken:new Set() }; hits.length = 0;
    const p = await mk(false, '(stitch a)');
    const r = await play(p, MH.pv, true);
    const st = r.plan && r.plan[0];
    if(r.ok !== true || !r.log.includes('rec he: ' + r.text)) fail('(stitch a) the line did not play from the recording: ' + JSON.stringify(r));
    if(!st || !st.parts || r.plan[1].whole !== 'איזה מספר זה?' || JSON.stringify(st.joins) !== '["comma","num"]' || st.kinds.join('') !== 'nnn')
      fail('(stitch a) the plan: ' + JSON.stringify(r.plan));
    else if(!r.log.includes('rec he parts: ' + JSON.stringify(st.parts))) fail('(stitch a) no "rec he parts:" for the stitched sentence: ' + JSON.stringify(r.log));
    if(r.starts !== 2) fail(`(stitch a) ${r.starts} sounds started for a line of two sentences (one each)`);
    const w = r.want && r.want[0];
    if(!w || r.lens[0] !== w.len || !(w.len < w.raw) || !w.spans) fail('(stitch a) the stitched sound is not heJoin of its parts: ' + JSON.stringify({ lens:r.lens, want:r.want }));
    if(!r.J || r.J.word !== 50 || r.J.num !== 0 || r.J.comma !== 140 || r.J.db !== -45) fail('(stitch a) he.js join with HE_JOIN0 for the rest: ' + JSON.stringify(r.J));
    if(JSON.stringify(r.areas) !== JSON.stringify(['d1', 'm1'])) fail('(stitch a) the files of the line: ' + JSON.stringify(r.areas));
    if(!hits.includes('/voice/' + PFILE.d1) || !hits.includes('/voice/' + PFILE.m1)) fail('(stitch a) d1 and m1 were not fetched: ' + hits.filter(u => /voice/.test(u)).join(', '));
    // numbers and sign words only, in one sentence (word joins at the signs)
    const s2 = await play(p, MH.sum, true);
    if(s2.ok !== true || s2.starts !== 1 || !s2.want[0] || s2.lens[0] !== s2.want[0].len) fail('(stitch a) a sum did not play as one stitched sound: ' + JSON.stringify(s2));
    if(s2.plan && JSON.stringify(s2.plan[0].joins) !== '["word","word","word+same","word"]') fail('(stitch a) the joins of a sum: ' + JSON.stringify(s2.plan[0].joins));
    if((await devHe(p)).length) fail('(stitch a) the device voice was asked though there is none: ' + JSON.stringify(await devHe(p)));
    // the page's heJoin is the Node one the voice pipeline renders with (tools/voice/he/hejoin.js), sample for sample
    const SYN = `const mk = (n, a, b, v) => { const x = new Float32Array(n); for(let i = 0; i < n; i++) x[i] = i >= a && i < b ? v * Math.sin(i / 7) : 0.001 * Math.cos(i); return x; };
      return [[mk(9000, 2000, 7000, .4), mk(7000, 1000, 6000, .3), mk(8000, 3000, 5000, .2)], ['word+same', 'num']];`;
    const [sc, sj] = new Function(SYN)(), JJ = Object.assign({}, HJ.HE_JOIN0, { num:-20, guards:{ n:[5, 10] } }), node = Array.from(HJ.heJoin(sc, sj, 24000, JJ, ['x', 'n', 'n']));
    const page = await p.evaluate(([SYN, JJ]) => { const [c, j] = new Function(SYN)(); return Array.from(heJoin(c, j, 24000, JJ, ['x', 'n', 'n'])); }, [SYN, JJ]);
    if(page.length !== node.length || page.some((v, i) => v !== node[i])) fail(`(stitch a) the page's heJoin differs from tools/voice/he/hejoin.js (${page.length} / ${node.length} samples)`);
    await p.context().close();
  });

  // (stitch b) one part not recorded: the whole line goes to the device voice as its words (no recording at all); with no device voice
  // Robi stays quiet. A he.js with no parts table (an old one, the tour test's stand-in) stitches nothing
  await check('(stitch b) a part missing', async () => {
    SV = { he:SP.js, packs:SP.packs, broken:new Set() };
    let p = await mk(true, '(stitch b)');
    let r = await play(p, MH.miss);
    if(r.plan !== null || r.ok !== true || (await recHe(p)).length || r.starts) fail('(stitch b) a line with a part missing played from the recording: ' + JSON.stringify(r));
    if(JSON.stringify(await devHe(p)) !== JSON.stringify([r.text]) || /\d/.test(r.text)) fail('(stitch b) the device voice did not get the words: ' + JSON.stringify({ dev:await devHe(p), text:r.text }));
    await p.context().close();
    p = await mk(false, '(stitch b) no device');
    r = await play(p, MH.miss);
    if(r.ok !== false || r.starts || (await recHe(p)).length || (await devHe(p)).length) fail('(stitch b) no device voice and a part missing: ' + JSON.stringify(r));
    await p.context().close();
    SV = { he:ST.js, packs:ST.packs, broken:new Set() };
    p = await mk(true, '(stitch b) no parts');
    r = await play(p, MH.sum);
    if(r.plan !== null || (await recHe(p)).length || !(await devHe(p)).includes(r.text)) fail('(stitch b) a he.js without parts stitched a line: ' + JSON.stringify(r));
    await p.context().close();
  });

  // (stitch c) a line across d1 (numbers), m1 (fragments and a whole question) and c ("רמז:"): four sentences, four sounds
  await check('(stitch c) d1 + m1 + c', async () => {
    SV = { he:SP.js, packs:SP.packs, broken:new Set() }; hits.length = 0;
    const p = await mk(false, '(stitch c)');
    const r = await play(p, MH.word, true);
    if(r.ok !== true || !r.log.includes('rec he: ' + r.text) || r.starts !== 4) fail('(stitch c) the line did not play whole from the recordings: ' + JSON.stringify(r));
    if(JSON.stringify(r.areas) !== JSON.stringify(['c', 'd1', 'm1'])) fail('(stitch c) the files of the line: ' + JSON.stringify(r.areas));
    if((await recParts(p)).length !== 2) fail('(stitch c) not two stitched sentences: ' + JSON.stringify(await recParts(p)));
    if(!r.want || r.want.some(w => !w) || r.want.some((w, i) => r.lens[i + 1] !== w.len)) fail('(stitch c) the stitched sounds: ' + JSON.stringify({ lens:r.lens, want:r.want }));
    const st = r.plan && r.plan[1];
    if(!st || JSON.stringify(st.joins) !== '["word","word"]' || st.kinds.join('') !== 'xnx') fail('(stitch c) the joins of "לדני היו שלושה עשר תפוחים.": ' + JSON.stringify(st));
    for(const id of ['c', 'm1', 'd1']) if(!hits.includes('/voice/' + PFILE[id])) fail(`(stitch c) ${id} was not fetched`);
    await p.context().close();
  });

  // (stitch d) hush() in the middle of a stitched line stops it at once
  await check('(stitch d) hush', async () => {
    SV = { he:SP.js, packs:SP.packs, broken:new Set() };
    const p = await mk(false, '(stitch d)');
    const r = await p.evaluate(async h => { S = newProfile({ name:'x', gender:'m', grade:1 });
      const s0 = window.__stops, run = sayHe(heMath(h)), t0 = Date.now();
      while(!window.__voiceLog.some(x => x.startsWith('rec he: ')) && Date.now() - t0 < 5000) await wait(20);
      await wait(300); const t1 = Date.now(); hush(); const ok = await run;
      return { ok, ms:Date.now() - t1, stopped:window.__stops - s0, done:!!VOICE.done, nodes:VOICE.nodes.length, started:window.__starts.length }; }, MH.word);
    if(r.ok !== true || r.stopped < 1 || r.done || r.nodes || r.ms > 300 || !r.started) fail('(stitch d) hush() did not stop a stitched line: ' + JSON.stringify(r));
    await p.context().close();
  });

  // (e) the number pack fails to load: the line goes to the device voice (or, with none, Robi stays quiet without waiting long)
  await check('(stitch e) a failed d1', async () => {
    SV = { he:SP.js, packs:SP.packs, broken:new Set([PFILE.d1]) };
    let p = await mk(true, '(stitch e)');
    const r = await play(p, MH.pv);
    const after = await p.evaluate(h => ({ rec:heRec(heMath(h)), str:heRec('איזה מספר זה?') }), MH.pv);
    if(r.ok !== true || (await recHe(p)).length || !(await devHe(p)).includes(r.text)) fail('(stitch e) with a device voice: ' + JSON.stringify(r));
    if(after.rec || !after.str) fail('(stitch e) after d1 failed, heRec: ' + JSON.stringify(after));
    await p.context().close();
    p = await mk(false, '(stitch e) no device');
    const q = await play(p, MH.pv);
    if(q.ok !== false || q.ms > 5000 || (await recHe(p)).length) fail('(stitch e) no device voice and a failed d1: ' + JSON.stringify(q));
    await p.context().close();
  });

  // (stitch i) the parents' read-aloud note, with no Hebrew device voice: with parts, the maths lines with numbers are recorded too; with
  // a he.js without parts, they need the device voice (and there is none)
  await check('(stitch i) the parents\' note', async () => {
    const note = async (st, what) => { SV = { he:st.js, packs:st.packs, broken:new Set() };
      const p = await mk(false, what); await form(p);
      const t = await p.evaluate(() => { parents(S.id); return document.querySelector('label[for="s-heaudio"] small').textContent; });
      await p.context().close(); return t; };
    let t = await note(SP, '(stitch i) parts');
    if(!/ההוראות ושאלות החשבון מוקלטות, גם אלה עם מספרים/.test(t) || /לא נמצא קול/.test(t) || !/אחרי טעות בחשבון רובי מקריא גם את הרמז ואת התשובה/.test(t))
      fail('(stitch i) with parts, the read-aloud note: ' + t);
    t = await note(ST, '(stitch i) no parts');
    if(!/שאלות חשבון עם מספרים רובי מקריא בקול העברי של הדפדפן, ולא נמצא קול כזה/.test(t) || /גם אלה עם מספרים/.test(t))
      fail('(stitch i) without parts, the read-aloud note: ' + t);
  });

  // (stitch g) the slow-pack rule covers d1: a line waits for it once (2.5 s with a device voice), then goes to the device voice; the next
  // line does not wait again; once d1 is there, lines play from it
  await check('(stitch g) a slow d1', async () => {
    let free; SV = { he:SP.js, packs:SP.packs, broken:new Set(), hold:{ [PFILE.d1]:new Promise(r => free = r) } };
    const p = await mk(true, '(stitch g)');
    await p.evaluate(() => heFetch('m1'));
    const a = await play(p, MH.pv), b = await play(p, MH.sum), ready = await p.evaluate(() => !!VOICE.ready.d1);
    free();
    await p.evaluate(async () => { const t0 = Date.now(); while(!VOICE.ready.d1 && Date.now() - t0 < 5000) await wait(50); });
    const c = await play(p, MH.sum);
    if(ready) fail('(stitch g) the held d1 was ready: the test proves nothing');
    if(a.ok !== true || a.ms < 2000 || a.ms > 6000 || b.ok !== true || b.ms > 1000) fail('(stitch g) waits: ' + JSON.stringify({ a:a.ms, b:b.ms }));
    const dv = await devHe(p);
    if(!dv.includes(a.text) || !dv.includes(b.text)) fail('(stitch g) the lines on their way did not go to the device voice: ' + JSON.stringify(dv));
    if(c.ok !== true || !c.log.includes('rec he: ' + c.text)) fail('(stitch g) once d1 was there, the line did not play from it: ' + JSON.stringify(c));
    await p.context().close();
  });

  // (stitch h) iPad: the AudioContext is resumed in any state but 'running' (WebKit's 'interrupted': a call, Siri, another app), by ac()
  // and before a recorded line; a touchend (not only a pointerdown) wakes it
  await check('(stitch h) resume', async () => {
    SV = { he:SP.js, packs:SP.packs, broken:new Set() };
    const p = await mk(false, '(stitch h)');
    const r = await p.evaluate(async () => {
      const before = AC === null; document.dispatchEvent(new Event('touchend')); const made = !!AC;
      let calls = 0, st = 'interrupted'; const real = AC.resume.bind(AC);
      AC.resume = () => { calls++; return real(); }; Object.defineProperty(AC, 'state', { get:() => st, configurable:true });
      ac(); const a = calls; st = 'running'; ac(); const b = calls;
      st = 'interrupted'; S = newProfile({ name:'x', gender:'m', grade:1 }); const ok = await sayHe(coachLines().listen); const c = calls;
      delete AC.state; delete AC.resume; return { before, made, a, b, c, ok }; });
    if(r.before && !r.made) fail('(stitch h) a touchend did not wake the sound');
    if(r.a !== 1 || r.b !== 1 || r.c < 3 || r.ok !== true) fail('(stitch h) resume from "interrupted": ' + JSON.stringify(r));
    await p.context().close();
  });

  // (e) the store build: a recorded Hebrew sentence with a real player's name stops it
  await check('(e) store build', async () => {
    const { twistNames } = await import(path.join(__dirname, '..', 'android-app', 'scripts', 'store-names.mjs'));
    const T = fs.mkdtempSync(path.join(os.tmpdir(), 'robi-he-store-'));
    try{
      const out = path.join(T, 'out'); fs.mkdirSync(path.join(out, 'voice'), { recursive:true });
      fs.copyFileSync(path.join(ROBI, 'rewards.js'), path.join(out, 'rewards.js'));
      for(const f of ['index.js', EN.files.n, EN.files.s]) fs.copyFileSync(path.join(ROBI, 'voice', f), path.join(out, 'voice', f));
      const put = H => { const S = stub(H); fs.writeFileSync(path.join(out, 'voice', 'he.js'), S.js.replace(/^\/\*.*\*\/\n/, '')); };
      put({ c:['לוחצים על התשובה הנכונה.'] });
      try{ twistNames(ROBI, out); }catch(e){ fail('(e) a clean Hebrew recording stopped the store build: ' + e.message); }
      put({ c:['לוחצים על התשובה הנכונה.', 'כמו מסי!'] });
      let stopped = ''; try{ twistNames(ROBI, out); }catch(e){ stopped = e.message; }
      if(!/recorded Hebrew/.test(stopped)) fail('(e) a recorded Hebrew sentence with a player\'s name did not stop the store build: ' + (stopped || 'built'));
      // the parts of the stitched maths lines too: a fragment with a player's name stops it, clean parts do not
      const putP = parts => { const S = stub({ c:['לוחצים על התשובה הנכונה.'] }, parts); fs.writeFileSync(path.join(out, 'voice', 'he.js'), S.js.replace(/^\/\*.*\*\/\n/, '')); };
      putP({ m1:['x|לדני היו', 'x|תפוחים.'], d1:['n|m:13|M'] });
      try{ twistNames(ROBI, out); }catch(e){ fail('(e) clean recorded parts stopped the store build: ' + e.message); }
      putP({ m1:['x|למסי היו', 'x|תפוחים.'], d1:['n|m:13|M'] }); stopped = '';
      try{ twistNames(ROBI, out); }catch(e){ stopped = e.message; }
      if(!/recorded Hebrew/.test(stopped)) fail('(e) a recorded part with a player\'s name did not stop the store build: ' + (stopped || 'built'));
    } finally { fs.rmSync(T, { recursive:true, force:true }); }
  });

  // (f) the real recordings (robi/voice/he.js and its packs, made by tools/voice/he): every file there and named by its content, every row
  // inside its file, and in the real game with no Hebrew voice on the device a new child's first tour line and first-time coaching line
  // play from them
  const REAL = path.join(ROBI, 'voice', 'he.js');
  if(!fs.existsSync(REAL)) fail('(f) robi/voice/he.js is missing (tools/voice/he makes it)');
  else await check('(f) the real recordings', async () => {
    const win = {}; new (require('vm').Script)(fs.readFileSync(REAL, 'utf8')).runInNewContext({ window:win }); const H = win.VOICE_HE;
    if(!H || !H.v || !H.files || !H.lines) { fail('(f) voice/he.js has no VOICE_HE { v, files, lines }'); return; }
    for(const [id, f] of Object.entries(H.files)){
      if(!/^(t|c|m[1-6]|d[12])$/.test(id) || f !== `h${id}-${f.split('-')[1]}` || !/^h[a-z0-9]+-[0-9a-f]{8}\.mp3$/.test(f)) fail(`(f) pack ${id}: odd file name ${f}`);
      if(!fs.existsSync(path.join(ROBI, 'voice', f))) fail(`(f) pack ${id}: voice/${f} is missing`);
      else if(sha8(fs.readFileSync(path.join(ROBI, 'voice', f))) !== f.slice(-12, -4)) fail(`(f) voice/${f}: the name does not match its content`);
    }
    const size = Object.fromEntries(Object.entries(H.files).map(([id, f]) => [id, fs.existsSync(path.join(ROBI, 'voice', f)) ? fs.statSync(path.join(ROBI, 'voice', f)).size : 0]));
    const bad = Object.entries(H.lines).filter(([, r]) => !Array.isArray(r) || r.length < 3 || r.length > 4 || !(r[0] in size) || !(r[1] >= 0 && r[2] > 0 && r[1] + r[2] <= size[r[0]]));
    if(bad.length) fail(`(f) ${bad.length} rows outside their files, e.g. ${JSON.stringify(bad.slice(0, 3))}`);
    // the stitched maths lines' parts (once he.js has them; the check stays): rows [area, off, len] inside their files, a number unit or a
    // fragment each; and every row of both tables a whole number of MP3 frames (each decodes on its own)
    const P = H.parts || {}, PR = Object.entries(P);
    if(H.parts !== undefined && (typeof H.parts !== 'object' || H.parts === null)) fail('(f) voice/he.js parts is not a table');
    const badP = PR.filter(([k, r]) => !/^(n\|[^|]+\|[MFQ]|x\|.+)$/.test(k) || !Array.isArray(r) || r.length !== 3 || !(r[0] in size) || !(r[1] >= 0 && r[2] > 0 && r[1] + r[2] <= size[r[0]]));
    if(badP.length) fail(`(f) ${badP.length} parts rows odd or outside their files, e.g. ${JSON.stringify(badP.slice(0, 3))}`);
    if(H.join !== undefined && (typeof H.join !== 'object' || !Object.values(H.join).every(v => typeof v === 'number' || Array.isArray(v) || typeof v === 'object'))) fail('(f) voice/he.js join is not a table: ' + JSON.stringify(H.join));
    const PK = Object.fromEntries(Object.entries(H.files).filter(([, f]) => fs.existsSync(path.join(ROBI, 'voice', f))).map(([id, f]) => [id, fs.readFileSync(path.join(ROBI, 'voice', f))]));
    const torn = Object.entries(H.lines).concat(PR).filter(([, r]) => Array.isArray(r) && PK[r[0]] && !frames(PK[r[0]], r[1], r[2]));
    if(torn.length) fail(`(f) ${torn.length} rows are not a whole number of MP3 frames, e.g. ${JSON.stringify(torn.slice(0, 3))}`);
    console.log(`voice he: the real he.js has ${Object.keys(H.lines).length} sentences and ${PR.length} parts` + (PR.length ? '' : ' (no "parts" table yet: maths lines with numbers go to the device voice)'));
    SV = { he:undefined, packs:{}, broken:new Set() };
    let p = await mk(false, '(f)');
    const r = await p.evaluate(async () => { const keys = heParts('שלום! אני רובי.'); if(!keys.every(k => VOICE_HE.lines[k])) return { missing:keys };
      const t0 = performance.now(), ok = await sayHe('שלום! אני רובי.'); return { ok, ms:performance.now() - t0, log:window.__voiceLog.slice() }; });
    if(r.missing || r.ok !== true || r.ms < 300 || !r.log.includes('rec he: שלום! אני רובי.')) fail('(f) the real recording of "שלום! אני רובי." did not play: ' + JSON.stringify(r));
    await p.context().close();

    // the real game, a new child, no Hebrew voice on the device: the tour's first line, then the first lesson's first-time line (its
    // coaching), each whole from the real packs (decoded clips of real length), and nothing asked of the device voice
    hits.length = 0;
    p = await mk(false, '(f) game');
    await form(p); await p.waitForSelector('.tour');
    const heard = (p, want) => p.evaluate(async want => { const t0 = Date.now(), ks = heParts(want), same = s => heParts(s).join('|') === ks.join('|');
      while(!window.__voiceLog.some(s => s.startsWith('rec he: ') && same(s.slice(8))) && Date.now() - t0 < 15000) await wait(50);
      const clips = ks.map(k => VOICE.bufs.get('he|' + k)).map(b => b ? +b.duration.toFixed(2) : 0);
      return { ok:window.__voiceLog.some(s => s.startsWith('rec he: ') && same(s.slice(8))), clips, starts:window.__starts.length, log:window.__voiceLog.slice(-3) }; }, want);
    const tour = await p.evaluate(() => { const s = TOUR && TOUR.list[TOUR.step()]; return s ? cleanHe(s.sp || s.t) : document.querySelector('.tour-line').textContent; });
    const t1 = await heard(p, tour);
    if(!t1.ok || !t1.starts || t1.clips.some(d => d < 0.3)) fail('(f) the first tour line of a new child did not play from the real recording: ' + JSON.stringify(Object.assign({ tour }, t1)));
    if(!hits.includes('/voice/' + H.files.t)) fail('(f) the real tour pack was not fetched: ' + hits.filter(u => /voice/.test(u)).join(', '));
    if(await p.evaluate(() => document.querySelector('.tour-spk').hidden)) fail('(f) the tour shows no 🔊 though its line is recorded');
    await p.evaluate(() => { tourClose(); runEnglish(PATH[0]); });
    await p.waitForSelector('.prompt .bubble.coach', { timeout:5000 }).catch(() => {});
    const co = await p.evaluate(() => { const b = document.querySelector('.prompt .bubble.coach'); return b ? b.dataset.he : ''; });
    if(!co) fail('(f) the first lesson of a new child has no first-time line');
    else {
      const c1 = await heard(p, co);
      if(!c1.ok || c1.clips.some(d => d < 0.3)) fail('(f) the first-time coaching line did not play from the real recording: ' + JSON.stringify(Object.assign({ co }, c1)));
      if(!hits.includes('/voice/' + H.files.c)) fail('(f) the real core pack was not fetched');
    }
    if((await devHe(p)).length) fail('(f) the device voice was asked for Hebrew though there is none: ' + JSON.stringify(await devHe(p)));
    await p.context().close();

    // once he.js has parts: a real maths question of grade 1 with numbers plays stitched from the real packs, with no device voice
    if(PR.length){
      p = await mk(false, '(f) stitched');
      const st = await p.evaluate(async () => { S = newProfile({ name:'x', gender:'m', grade:1 });
        for(const id of Object.keys(SK).filter(k => /^g1\./.test(k))) for(let i = 0; i < 40; i++){
          const q = mathSays(SK[id].gen(1)).q, pl = q && hePlan(q);
          if(!pl || !pl.some(x => x.parts)) continue;
          window.__voiceLog.length = 0; window.__starts.length = 0; const ok = await sayHe(q);
          return { id, text:q.text, ok, log:window.__voiceLog.slice(), starts:window.__starts.length, n:pl.length }; }
        return null; });
      if(!st) fail('(f) the real he.js has parts, but no grade-1 question with numbers can be stitched from them');
      else if(st.ok !== true || !st.log.includes('rec he: ' + st.text) || !st.log.some(x => x.startsWith('rec he parts: ')) || st.starts !== st.n)
        fail('(f) a real stitched line did not play from the real packs: ' + JSON.stringify(st));
      if((await devHe(p)).length) fail('(f) stitched: the device voice was asked though there is none');
      await p.context().close();
    }
  });

  /* coverage of the real recordings, as voice.js does for the English: tools/voice/he/collect-he.js asks the game for every Hebrew line it
     can say, through its own heParts, and with --check <he.js> fails (exit 1, listing them) when a line that should be recorded (no
     digits) has a sentence missing from robi/voice/he.js. Without the path it would rewrite tools/voice/he/phrases-he.json instead, so
     the path is always given */
  const COLLECT = path.join(__dirname, '..', 'tools', 'voice', 'he', 'collect-he.js');
  if(!fs.existsSync(COLLECT)) fail('tools/voice/he/collect-he.js is missing');
  else if(fs.existsSync(REAL)){
    try{ execFileSync('node', [COLLECT, '--check', REAL], { stdio:'inherit', cwd:__dirname }); }
    catch(e){ fail('collect-he.js --check: a Hebrew line the game says is not recorded (see above)'); }
  }

  await browser.close(); server.close();
  if(errs.length){ errs.forEach(e => console.error('FAIL', e)); process.exitCode = 1; }
  else console.log('voice he ok');
});
