// Builds the offline web bundle for the Android app from ../robi
// - copies the game files
// - swaps Google Fonts for bundled font files (no network calls from a kids' app)
// - adds Android safe-area CSS (Capacitor injects --safe-area-inset-*)
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const src = join(root, '..', 'robi');
const out = join(root, 'www');
const STORE = process.argv.includes('--store');   // Google Play build: twisted player names

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'fonts'), { recursive: true });
// every script and stylesheet of the game, plus the privacy page
for (const f of readdirSync(src).filter(f => /\.(js|css)$/.test(f) && f !== 'sw.js').concat('privacy.html')) cpSync(join(src, f), join(out, f));
// the recorded English voice (tools/voice)
cpSync(join(src, 'voice'), join(out, 'voice'), { recursive: true });
// Capacitor runtime: registers the native plugins (speech, storage, back button) for plain <script> pages
cpSync(join(root, 'node_modules', '@capacitor', 'core', 'dist', 'capacitor.js'), join(out, 'capacitor.js'));

const faces = [];
const font = (pkg, family, file, weight, range) => {
  cpSync(join(root, 'node_modules', '@fontsource', pkg, 'files', file), join(out, 'fonts', file));
  faces.push(`@font-face{font-family:'${family}';font-style:normal;font-weight:${weight};font-display:swap;src:url(fonts/${file}) format('woff2');unicode-range:${range}}`);
};
const HE = 'U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F';
const LAT = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
for (const w of [500, 600, 700]) {
  font('fredoka', 'Fredoka', `fredoka-hebrew-${w}-normal.woff2`, w, HE);
  font('fredoka', 'Fredoka', `fredoka-latin-${w}-normal.woff2`, w, LAT);
}
font('varela-round', 'Varela Round', 'varela-round-hebrew-400-normal.woff2', 400, HE);
font('varela-round', 'Varela Round', 'varela-round-latin-400-normal.woff2', 400, LAT);
writeFileSync(join(out, 'fonts.css'), faces.join('\n') + '\n');

writeFileSync(join(out, 'native.css'), `
html{padding-top:var(--safe-area-inset-top,env(safe-area-inset-top,0px));padding-bottom:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))}
.pad{padding-left:max(16px,var(--safe-area-inset-left,0px));padding-right:max(16px,var(--safe-area-inset-right,0px))}
body{-webkit-user-select:none;user-select:none}
`);

let html = readFileSync(join(src, 'index.html'), 'utf8');
html = html.replace(/\s*<link rel="preconnect"[^>]*>/g, '')
           .replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="fonts.css">')
           .replace('<link rel="stylesheet" href="app.css">', '<link rel="stylesheet" href="app.css">\n<link rel="stylesheet" href="native.css">')
           .replace(/<meta name="claude:[^>]*>\n?/, '')
           .replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>\n?/g, '')   // home-screen bits are for the web version only
           .replace('<script src="core.js"></script>', (STORE ? '<script>window.ROBI_STORE = true;</script>\n' : '') + '<script src="capacitor.js"></script>\n<script src="core.js"></script>');
if (!html.includes('capacitor.js')) throw new Error('capacitor.js was not added');
if (/https?:\/\//.test(html)) throw new Error('index.html still references the network');
writeFileSync(join(out, 'index.html'), html);
console.log('www ready:', out, STORE ? '(store build)' : '(family build)');
