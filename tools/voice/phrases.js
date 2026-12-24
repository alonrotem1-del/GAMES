/* Lists every English line the game can say, by asking the game itself (its word lists, questions,
   letters and fixed lines), so the recorded voice covers all of it. Writes phrases.json next to this file.
   With --check it writes nothing and fails when a line has a sentence that isn't recorded (tests/voice.js).
   With --list it writes nothing and prints the lines as a JSON array (tests/english-levels.js checks that every line a lesson says is here).
   Needs the tests folder's Playwright:  cd tests && node ../tools/voice/phrases.js [--check | --list] */
const path = require('path'), fs = require('fs');
const { chromium } = require(require.resolve('playwright', { paths: [path.join(__dirname, '..', '..', 'tests')] }));
const ROOT = path.join(__dirname, '..', '..', 'robi');

/* literal say('...') lines in the code */
function literals(){
  const out = new Set();
  for(const f of fs.readdirSync(ROOT).filter(f=>f.endsWith('.js') && f!=='sw.js')){
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
    for(const m of src.matchAll(/\bsay\(\s*(['"])((?:(?!\1).)+)\1/g)) out.add(m[2]);
    for(const m of src.matchAll(/\?\s*'([A-Z][^'$]*[!?.])'\s*:\s*'([A-Z][^'$]*[!?.])'/g)){ out.add(m[1]); out.add(m[2]); }   // REAL_NAMES ? 'Wow! Messi!' : 'Wow! A legendary card!'
    for(const m of src.matchAll(/\bsay:'([^']+)'/g)) out.add(m[1]);
  }
  return [...out];
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + path.join(ROOT, 'index.html'));
  await page.waitForTimeout(400);
  const fromGame = await page.evaluate(() => {
    const out = [];
    const add = (t, tag) => out.push([t, tag]);
    S = newProfile({ name:'x' });            // a profile so G() and arena() work
    ALLWORDS.forEach(w => {
      const u = unitOf(w);
      add(w.en, 'word'); add(cap(w.en) + '! Great job!', 'word');
      add('Try again! ' + w.en, 'try');
      if(u.q){ add(qText(w), 'q'); add(itText(w), 'q'); add('Yes! ' + itText(w), 'q'); add('No! ' + itText(w), 'q'); add('Try again! ' + qText(w), 'try'); }  // yes/no questions: only units with a question form (EX.yesno)
      if(u.tpr) add(w.cmd || cap(w.en) + '!', 'cmd');
      const f = frameOf(w); if(f){ add(f, 'frame'); add('Try again! ' + f, 'try'); }      // a level-2 word's sentence (english-levels.js: listen and order)
    });
    [...UNITS, ...UNITS2, ...UNITS3].forEach(u => add(u.en + '!', 'unit'));
    if(typeof levelLines === 'function') levelLines().forEach(([t, tag]) => add(t, tag));      // level 3's sentences, questions and stories (english-levels.js)
    Object.entries(LETTERS).forEach(([L, [word, , , sn]]) => {
      add(sn, 'letter'); add(word, 'letterword'); add(`${sn}... ${word}!`, 'letter'); add('Try again! ' + sn, 'tryletter');
    });
    ABC_GROUPS.forEach(g => add(g.map(l => LETTERS[l][3]).join(', '), 'letter'));
    PRAISE.forEach(p => add(p[0], 'praise')); add('Try again!', 'praise');
    Object.values(ARENAS).forEach(A => { add(A.say, 'arena'); add(`${A.say} Great job!`, 'arena'); });
    LEGENDS.forEach(c => add(`${c.no}!`, 'legend'));
    add('Hello! I am Robi.', 'fixed');
    return out;
  });
  await browser.close();
  const seen = new Map();
  for(const [t, tag] of fromGame.concat(literals().map(t => [t, 'fixed']))){
    const key = t.replace(/\s+/g, ' ').trim();
    if(key && !seen.has(key)) seen.set(key, tag);
  }
  const list = [...seen].map(([text, tag]) => ({ text, tag }));
  if(process.argv.includes('--list')){ process.stdout.write(JSON.stringify(list.map(l => l.text))); return; }
  if(process.argv.includes('--check')){
    const page2 = await (await chromium.launch()).newPage();
    await page2.goto('file://' + path.join(ROOT, 'index.html'));
    const missing = await page2.evaluate(lines => lines.filter(l => voiceParts(l).some(p => !window.VOICE_INDEX.lines[p.k])), list.map(l => l.text));
    console.log(`voice: ${list.length - missing.length}/${list.length} lines recorded`);
    if(missing.length){ console.log('not recorded:\n  ' + missing.join('\n  ')); process.exit(1); }
    process.exit(0);
  }
  fs.writeFileSync(path.join(__dirname, 'phrases.json'), JSON.stringify(list, null, 1));
  console.log(list.length, 'phrases');
})();
