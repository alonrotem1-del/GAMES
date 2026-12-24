// Runs every check before a release: math generators, a full play-through, and screenshots on 4 device sizes.
// Usage (from this folder): npm install && npm test        Screenshots land in tests/out/
const { execFileSync } = require('child_process');
const path = require('path');
const steps = [
  ['math-generators.js', /errors: 0\b/, 'every math exercise generator, 400 problems per level (2,000 for the new ones): Hebrew agreement, no answer in a hint, the warm-up, the two tracks and their locks'],
  ['col-steps.js',       /col steps ok/, 'column exercises solved digit by digit: carries, borrowing, mistakes, the solution, the layout'],
  ['full-flow.js',       /ERRORS: none/, 'a full play-through: profiles, English and math lessons, "חנות ואוספים" (every tile, the tab row, Back), cards'],
  ['math-map.js',        /math map ok/,  'the math map: the warm-up first, then two tracks (numbers; shapes and measures), each opening its next stage; old saves and their move to the new warm-up; spoken help'],
  ['time.js',           /time ok/,      'learning and app minutes from taps (none in the parents\' zone or its gate), the update day, the break reminder by lesson minutes, the parents\' time tile'],
  ['english-review.js', /english review ok/, 'English "תרגול עם רובי": always there once a word is known, early words keep their schedule'],
  ['english-levels.js', /english levels ok/, "English levels: level 1 frozen, levels 2 and 3's data and exercises (every stage of both played, every line collectable, level 2's recorded), old players unchanged (no level, same next step and free part), the saved level checked, the lesson runner's new seams, the free part of each level, the road (one map: level 2's worlds after level 1's, level 3's after level 2's, the level-ups, the stories), the parents' level control"],
  ['transfer.js',       /no errors/,    'moving players to another device with the copy-and-paste code'],
  ['voice.js',          /voice ok/,     'every English line is recorded, and a line plays from the recording'],
  ['voice-he.js',       /voice he ok/,  'the recorded Hebrew: a line plays from the recording with no Hebrew voice on the device, a line not fully recorded goes to the device voice, cancelling, packs loaded per area, no he.js or a failed pack, the store build; maths lines with numbers stitched from recorded parts (one sound per sentence, a part missing or a failed or slow number pack sends the whole line to the device voice as words, hush, the iPad\'s resume); the real recordings: a new child\'s first tour and coaching lines play from them, every row a whole number of MP3 frames, every line with no number that the game said before the maths compiler is still recorded (the new number-free sentences of maths lines are math-voice.js\'s warning, phase 2)'],
  ['he-join.js',        /he join ok/,   'heJoin, the rule a stitched maths sentence plays by, in node through tools/voice/he/hejoin.js (the voice pipeline\'s renders): speech spans, guards, gaps, fades, overlaps, join kinds with the game\'s words, the same as the page'],
  ['he-say.js',         /he say ok/,    'maths lines in Hebrew words (heMath): every number, fraction, time, sum of money and unit as the owner decided, the clips each line is made of, and no change to a line with no digit'],
  ['math-voice.js',     /math voice ok/, 'every maths line Robi can say is said in words: every skill, level and gender, all six speech paths (question, tap, hint, column hint, answer, worked example) through the game\'s mathSays, every choice path of each generator (up to 10,000) plus game-like and edge draws; the page says exactly what mathSays says; counts said in their noun\'s gender at every site, the device words free of signs; numbers not recorded yet are only a warning'],
  ['tour.js',           /tour ok/,      "Robi's tour across the real screens, first-time coaching for every exercise, the first celebration and gift (the stars line heard whole), short phones, Hebrew voice defaults, lines boy and girl, sizes, the store build"],
  ['shop-hub.js',       /shop hub ok/,  '"חנות ואוספים": the home button, its six tiles, one tab row on every part (the slime lab too) reaching every other part, Back (and Android\'s back) to the hub or home, the squish fan\'s order, the team\'s ⚽, nothing sideways at 320 px and a home screen that never scrolls; every continue card in two lines inside the card, the doors\' names clear of their marks, the tiles\' names in one line, all six tabs in view, the open tab inert'],
  ['lesson-fill.js',    /lesson fill ok/, 'a lesson on a tall screen: a maths picture never under the keypad (every skill, levels 1-3, tall phones and tablets), and an older WebView without :has() shows the lessons as they were'],
  ['web.js',            /web ok/,       'the web version over http: the CSP blocks nothing, nothing loads from outside, a lesson, the offline copy (every file the page loads)'],
  ['store-open.js',     /store open ok/, "the closed test (test-open.mjs): the store app and store web version open the whole game with nothing saved for it and no Google Play Billing; with the switch off, the free part, the locks and the parents' purchase exactly as before; a gift code either way; the family build has no store flag; after the test, the locked build on the same device keeps what was done (children, cards, finished stages) and takes a progress code for children already there; the owner's guide (step 7 builds the app and play/ again, what stays, the release notes)"],
  ['devices.js',         /no issues/,    'every main screen on a small phone, a phone, a big phone and a tablet ("חנות ואוספים" and its tab row on the cards, ship, pet and slime screens); the maths tabs, clocks and shapes at 320, 360 and 412 px (with the shop hub, the slime lab and Robi\'s part); the level-2 map and exercises and the English level row in the parents\' zone; level 3 at 320, 360 and 412 px (the road with a story and its world names in two lines at most, scenes, counts, the gap, Robi\'s question, true or false with Yes and No in view (a two-line sentence, a story\'s), a sentence built, the stories and the 📜 button with a round speaker, a story\'s celebration, the album)'],
];
let failed = 0;
for (const [file, ok, what] of steps) {
  process.stdout.write(`• ${what} ... `);
  let out = '';
  try { out = execFileSync('node', [path.join(__dirname, file)], { encoding: 'utf8', timeout: 10 * 60e3 }); }
  catch (e) { out = (e.stdout || '') + (e.stderr || '') + e.message; }
  if (ok.test(out)) console.log('OK');
  else { failed++; console.log('FAILED\n' + out.split('\n').slice(-15).join('\n')); }
}
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
