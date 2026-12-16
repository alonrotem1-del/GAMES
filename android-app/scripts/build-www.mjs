// Builds the offline web bundle for the Android app from ../robi
// - copies the game files, its bundled fonts (no network calls from a kids' app) and the privacy and licenses pages
// - adds Android safe-area CSS (Capacitor injects --safe-area-inset-*)
// - store build (--store): sets the store flag and takes the real football players' names out of the code; during the closed test
//   (test-open.mjs, TEST_OPEN) the flag also opens the whole game
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { twistNames } from './store-names.mjs';
import { TEST_OPEN } from './test-open.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const src = join(root, '..', 'robi');
const out = join(root, 'www');
const STORE = process.argv.includes('--store');   // Google Play build: twisted player names

if (!existsSync(join(src, 'voice', 'index.js'))) throw new Error('robi/voice is missing: record it first (tools/voice/README.md)');
if (!existsSync(join(src, 'voice', 'he.js'))) throw new Error('robi/voice/he.js is missing: record the Hebrew first (tools/voice/README.md)');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
// every script and stylesheet of the game (fonts.css too), plus the privacy and licenses pages
for (const f of readdirSync(src).filter(f => /\.(js|css)$/.test(f) && f !== 'sw.js').concat('privacy.html', 'licenses.html')) cpSync(join(src, f), join(out, f));
// the font files and their OFL licence texts
cpSync(join(src, 'fonts'), join(out, 'fonts'), { recursive: true });
// the recorded voice, English and Hebrew (tools/voice)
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
  writeFileSync(join(out, 'store-flag.js'), 'window.ROBI_STORE = true;\n' + (TEST_OPEN ? 'window.ROBI_OPEN = true;\n' : ''));
  twistNames(src, out);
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
console.log('www ready:', out, STORE ? `(store build${TEST_OPEN ? ', closed test: the whole game open' : ''})` : '(family build)');
