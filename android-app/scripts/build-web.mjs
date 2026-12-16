// Builds the store web version: the game as it is in the Google Play app (the players' twisted names), for browsers
// (iPhone, iPad, computers). It lives next to the family web version on the same site, so it keeps its own saved
// progress (another storage key) and its own offline copies (another cache name), and never touches the family's.
// During the closed test (test-open.mjs, TEST_OPEN) its flag also opens the whole game.
//   node scripts/build-web.mjs [--src <the game's folder, default ../robi>] [--out <folder, default web-store>]
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { twistNames } from './store-names.mjs';
import { TEST_OPEN } from './test-open.mjs';

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const src = resolve(arg('--src') || join(root, '..', 'robi')), out = resolve(arg('--out') || join(root, 'web-store'));
if (!existsSync(join(src, 'voice', 'index.js'))) throw new Error(`${src}/voice is missing`);
// the recorded Hebrew: needed only by a version whose page loads it (an older store version, rebuilt for /play/, has none)
if (readFileSync(join(src, 'index.html'), 'utf8').includes('voice/he.js') && !existsSync(join(src, 'voice', 'he.js')))
  throw new Error(`${src}/voice/he.js is missing: record the Hebrew first`);
rmSync(out, { recursive: true, force: true });
cpSync(src, out, { recursive: true });

const edit = (f, fn) => { const t = readFileSync(join(out, f), 'utf8'), n = fn(t); if (n === t) throw new Error(`${f}: nothing changed`); writeFileSync(join(out, f), n); };
const once = (t, a, b) => { if (t.split(a).length !== 2) throw new Error(`expected "${a}" once`); return t.replace(a, b); };

// a file, so the page's Content-Security-Policy allows it
writeFileSync(join(out, 'store-flag.js'), 'window.ROBI_STORE = true;\n' + (TEST_OPEN ? 'window.ROBI_OPEN = true;\n' : ''));
edit('index.html', t => once(t, '<script src="core.js"></script>', '<script src="store-flag.js"></script>\n<script src="core.js"></script>'));
// its own saved progress: the family's (and the first version's) is never read, moved or overwritten here
edit('core.js', t => {
  t = once(t, "const KEY = 'robi-app-v2', OLD_KEY = 'robi-english-v1';", "const KEY = 'robi-play-v2', OLD_KEY = 'robi-play-v1';");
  return t.includes("const ENT_KEY = 'robi-ent'") ? once(t, "const ENT_KEY = 'robi-ent'", "const ENT_KEY = 'robi-play-ent'") : t;
});
// its own offline copies: deletes only its own old ones
edit('sw.js', t => {
  if (!t.includes("k.startsWith('robi-web-')")) t = once(t, 'ks.filter(k => k !== CACHE)', "ks.filter(k => k !== CACHE && k.startsWith('robi-web-'))");
  t = t.replaceAll('robi-web-', 'robi-play-');
  t = once(t, "'core.js',", "'store-flag.js', 'core.js',");   // saved for offline use with the rest
  if (/robi-web|'robi-app-v2'/.test(t)) throw new Error('sw.js still names the family copies');
  return t;
});
// another home-screen app
edit('manifest.webmanifest', t => { const m = JSON.parse(t); m.id = './?v=play'; return JSON.stringify(m, null, 2) + '\n'; });
twistNames(src, out);
for (const f of ['core.js', 'sw.js']) if (/robi-app-v2|robi-web-|'robi-ent'/.test(readFileSync(join(out, f), 'utf8'))) throw new Error(`${f} still uses the family's storage`);
console.log('store web version ready:', out, TEST_OPEN ? '(closed test: the whole game open)' : '');
