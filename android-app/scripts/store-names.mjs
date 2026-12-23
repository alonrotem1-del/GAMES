// The store build's names: the real football players' names out of the game (rewards.js, the recorded English voice, comments; the build stops if the recorded Hebrew has one),
// and a check that no file in the build still names one. Used by build-www.mjs (Android) and build-web.mjs (the store web version).
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Script } from 'node:vm';

/* src: the game's source folder (robi), out: the build folder, which already has a copy of rewards.js and voice/ */
export function twistNames(src, out) {
  // real players' names, Hebrew (every LEGENDS n: in rewards.js too, also after ו/ה/ל...) and English, as whole words ("מסיבה" and "גרונאלדו" are fine)
  const rx = a => [...new Set(a)].map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const HE = ['בופון', 'מאלדיני', 'קנאבארו', 'ראמוס', 'מראדונה', 'מארדונה', 'זידאן', 'קרויף', 'לאמין', 'ימאל', 'רונאלדו', 'כריסטיאנו', 'פלה', 'מסי', 'ליונל', 'דייגו']
    .concat([...readFileSync(join(src, 'rewards.js'), 'utf8').matchAll(/\bn:'([^']+)',\s*alt:'/g)].map(m => m[1]));
  const EN = ['Messi', 'Lionel', 'Lamine', 'Yamal', 'Ronaldo', 'Cristiano', 'Maradona', 'Diego', 'Pele', 'Pelé', 'Buffon', 'Maldini', 'Cannavaro', 'Ramos', 'Zidane', 'Cruyff', 'Trent'];
  const REAL = new RegExp(`(?<![\\u0590-\\u05FF])[ובהלמשכ]{0,2}(${rx(HE)})(?![\\u0590-\\u05FF])|(?<![A-Za-z])(${rx(EN)})(?![A-Za-z])`);
  // English in any case too ("messi", "MESSI"), except the inner card ids (fb-messi): the child never sees them, and saved progress
  // and transfer codes between the family and store builds depend on them
  const REAL_I = new RegExp(`(?<![A-Za-z])(${rx(EN)})(?![A-Za-z])`, 'i'), named = t => REAL.test(t) || REAL_I.test(t.replace(/\bfb-[a-z]+/g, ''));
  const js = readFileSync(join(out, 'rewards.js'), 'utf8')
    .replace(/\bn:'([^']*)',(\s*)alt:'([^']*)'/g, "n:'$3',$2alt:'$3'")            // LEGENDS: the twisted name in both fields
    .replaceAll("'Wow! Messi!'", "'Wow! A legendary card!'")
    .replace(/^[ \t]*if\([^\n]*\bsay\('Lamine Yamal!'\)[^\n]*\n/m, '')          // the line that says a player's name
    .replace(/[ \t]*\/\/ [^\n]*/g, c => named(c) ? '' : c);                       // comments that name a player
  new Script(js, { filename: 'rewards.js' });                                    // throws if the rewrite broke the code
  writeFileSync(join(out, 'rewards.js'), js);
  // the recorded voice: drop the sentences with a player's name (the store build never says them) from the index and the sound files
  const vd = join(out, 'voice'), vf = join(vd, 'index.js'), vi = readFileSync(vf, 'utf8').match(/^([\s\S]*?window\.VOICE_INDEX = )(\{[\s\S]*\});\s*$/);
  const V = vi && JSON.parse(vi[2]), keep = V ? Object.entries(V.lines).filter(([k]) => !named(k)) : [];
  if (V && keep.length < Object.keys(V.lines).length) {
    V.lines = Object.fromEntries(keep.map(([k]) => [k, []]));
    ['n', 's'].forEach((sp, i) => {   // a row is [n offset, n length, s offset, s length]: copy the kept sentences into a new file
      const old = readFileSync(join(vd, V.files[sp])), parts = []; let at = 0;
      for (const [k, r] of keep) { parts.push(old.subarray(r[2 * i], r[2 * i] + r[2 * i + 1])); V.lines[k].push(at, r[2 * i + 1]); at += r[2 * i + 1]; }
      const b = Buffer.concat(parts); rmSync(join(vd, V.files[sp]));
      V.files[sp] = `${sp}-${createHash('sha1').update(b).digest('hex').slice(0, 8)}.mp3`; writeFileSync(join(vd, V.files[sp]), b);   // the name carries the content
    });
    writeFileSync(vf, vi[1] + JSON.stringify(V) + ';\n');
  }
  // the recorded Hebrew (voice/he.js): no line of the game says a player's name in Hebrew, so none is recorded. One that is would be
  // wrong in the store build either way (dropped: the line goes quiet; twisted: the sound still says the real name), so the build stops.
  // The parts of the stitched maths lines too (when he.js has them): their fragments hold the word problems' names
  const hf = join(vd, 'he.js');
  if (existsSync(hf)) {
    const win = {}; new Script(readFileSync(hf, 'utf8'), { filename: 'voice/he.js' }).runInNewContext({ window: win });
    const H = win.VOICE_HE;
    if (!H || typeof H.lines !== 'object' || typeof H.files !== 'object') throw new Error('store build: voice/he.js has no VOICE_HE lines and files');
    const parts = H.parts && typeof H.parts === 'object' ? Object.keys(H.parts).map(k => k.replace(/^[nx]\|/, '')) : [];
    const bad = Object.keys(H.lines).concat(parts).filter(named);
    if (bad.length) throw new Error(`store build: the recorded Hebrew says a real player's name: ${bad.slice(0, 5).join(' | ')} (re-record without it)`);
  }
  for (const f of readdirSync(out, { recursive: true }).filter(f => /\.(js|html|css)$/.test(f))) {
    const t = readFileSync(join(out, f), 'utf8'), m = t.match(REAL) || t.replace(/\bfb-[a-z]+/g, '').match(REAL_I);
    if (m) throw new Error(`store build: www/${f} still names a real player (${m[0]})`);
  }
}
