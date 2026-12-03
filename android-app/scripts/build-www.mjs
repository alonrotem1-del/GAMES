// Builds the offline web bundle for the Android app from ../robi
// - copies the game files, its bundled fonts (no network calls from a kids' app) and the privacy and licenses pages
// - adds Android safe-area CSS (Capacitor injects --safe-area-inset-*)
// - store build (--store): sets the store flag and takes the real football players' names out of the code
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const src = join(root, '..', 'robi');
const out = join(root, 'www');
const STORE = process.argv.includes('--store');   // Google Play build: twisted player names

if (!existsSync(join(src, 'voice', 'index.js'))) throw new Error('robi/voice is missing: record it first (tools/voice/README.md)');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
// every script and stylesheet of the game (fonts.css too), plus the privacy and licenses pages
for (const f of readdirSync(src).filter(f => /\.(js|css)$/.test(f) && f !== 'sw.js').concat('privacy.html', 'licenses.html')) cpSync(join(src, f), join(out, f));
// the font files and their OFL licence texts
cpSync(join(src, 'fonts'), join(out, 'fonts'), { recursive: true });
// the recorded English voice (tools/voice)
cpSync(join(src, 'voice'), join(out, 'voice'), { recursive: true });
// Capacitor runtime: registers the native plugins (speech, storage, back button) for plain <script> pages
cpSync(join(root, 'node_modules', '@capacitor', 'core', 'dist', 'capacitor.js'), join(out, 'capacitor.js'));

writeFileSync(join(out, 'native.css'), `
html{padding-top:var(--safe-area-inset-top,env(safe-area-inset-top,0px));padding-bottom:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))}
.pad{padding-left:max(16px,var(--safe-area-inset-left,0px));padding-right:max(16px,var(--safe-area-inset-right,0px))}
body{-webkit-user-select:none;user-select:none}
`);

if (STORE) {
  // the flag is a file, not an inline script, so a Content-Security-Policy can never block it
  writeFileSync(join(out, 'store-flag.js'), 'window.ROBI_STORE = true;\n');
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
  for (const f of readdirSync(out, { recursive: true }).filter(f => /\.(js|html|css)$/.test(f))) {
    const t = readFileSync(join(out, f), 'utf8'), m = t.match(REAL) || t.replace(/\bfb-[a-z]+/g, '').match(REAL_I);
    if (m) throw new Error(`store build: www/${f} still names a real player (${m[0]})`);
  }
}

let html = readFileSync(join(src, 'index.html'), 'utf8');
// the CSP is for the web version only: on older WebViews Capacitor injects an inline bridge script, and a CSP could block it and break the app
html = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/, '')
           .replace('<link rel="stylesheet" href="app.css">', '<link rel="stylesheet" href="app.css">\n<link rel="stylesheet" href="native.css">')
           .replace(/<meta name="claude:[^>]*>\n?/, '')
           .replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>\n?/g, '')   // home-screen bits are for the web version only
           .replace('<script src="core.js"></script>', (STORE ? '<script src="store-flag.js"></script>\n' : '') + '<script src="capacitor.js"></script>\n<script src="core.js"></script>');
if (!html.includes('capacitor.js')) throw new Error('capacitor.js was not added');
if (STORE && !html.includes('store-flag.js')) throw new Error('store-flag.js was not added');
if (/Content-Security-Policy/i.test(html)) throw new Error('the web CSP is still in index.html');
if (/https?:\/\//.test(html)) throw new Error('index.html still references the network');
if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(html)) throw new Error('index.html has an inline <script>');
// every file index.html and fonts.css point to is in www
for (const [, f] of html.matchAll(/(?:src|href)="([^"]+)"/g)) if (!existsSync(join(out, f))) throw new Error(`index.html needs ${f}, which is missing`);
for (const [, f] of readFileSync(join(out, 'fonts.css'), 'utf8').matchAll(/url\(([^)]+)\)/g)) if (!existsSync(join(out, f))) throw new Error(`fonts.css needs ${f}, which is missing`);
writeFileSync(join(out, 'index.html'), html);
console.log('www ready:', out, STORE ? '(store build)' : '(family build)');
