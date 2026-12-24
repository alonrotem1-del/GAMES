# Math voice: after the full recording run

The full run (`tools/voice/he/run-math-voice.sh`, started 2026-12-23 22:04 UTC, work folder `REC`) was started before the playback and
pipeline review. The review found two kinds of parts that the run makes wrong. The run was not stopped. These parts are made again
after it ends. Nothing here changes a sentence take, and nothing here needs a new run of the sentences.

**Update 2026-12-24 02:50 UTC:** the container was restarted at about 23:50 UTC while the run was in step 3 (91 of 1786 parts heard).
The work folder survived. The patch below was applied before the run was started again, so the resumed run makes `n|w:כפול` right,
and it reads the three fragments with their fixed IPA. Skip steps 1 and 2 below; start at step 3 only if the run's own step 4 did not run.

**Update 2026-12-24 07:00 UTC, after the run:** the run ended "RUN DONE ok" (249 min; 773/773 shipped sentences keep their bytes,
994/994 sentences, 1786/1786 parts, 349910/349910 different maths lines play; IPA guard 0). The stitched check of 600 lines heard two
seams that the parts check alone does not hear, and they were fixed before shipping:

| heard | cause | fix |
|---|---|---|
| "שווה החצי", "שווה הכמה" (9 of 600 lines) | `n\|w:שווה\|M`: every "כפול שווה כפול." take kept the start of the next כפול; the fallback "כפול שווה אחת." cut before a vowel and kept a breath | fixes-he.json `"carrier": "תשע"` ("תשע שווה תשע.") |
| "אחת כלי שתיים" | a right cut in a short dip after the /k/ release of כפול (the part keeps the release) | `partcut.mid_sound`: such a take (before a word starting with a voiceless stop) is not heard; 13 units had one chosen |
| "מאה שמונה" for "מאה ושמונה" | `n\|f.u:8\|M`: the ו is weak after the cut after כפול (ואחת..ותשע are heard right there) | fixes-he.json `"recipes": ["T2", "T1"]` ("ושמונה כפול.") |

Stitched check, 600 lines: lines heard right 564 -> 579 after the first two fixes; no line that was heard right before is heard wrong
after. REC keeps the runs' reports: parts-run1.json, stitch-check-run1.json, stitch-check-ctx*.json (29 lines of the fixed parts in
context). The remaining misses are the ears' (large-v3 stops after a few words, or writes מ-עשרים) or known (the Q unit after a
comma: "איפה נמצא? שלושים.").

## What the run makes wrong

| part | why | fix |
|---|---|---|
| `x\|במשולש שווה צלעות כל צלע`, `x\|במשולש שווה שוקיים כל שוק`, `x\|סנטימטרים, והבסיס` | their template reads שווה as ʃavˈe ("equal"); here it is ʃvˈe ("shve tslaot", "shve shokayim") | done: fixes-he.json gives these keys `"שווה": "ʃvˈe"` (the run had already read the file) |
| `n\|w:כפול\|M`, `n\|w:כפול\|F` | in the carrier "כפול כפול כפול." DTW finds the unit at the last word, said with a statement's end and a falling pitch | the patch below: the carrier word around כפול is תשע ("תשע כפול תשע.") |

The patch was tried on the voice: «תשע כפול תשע.» takes 0-3 cut at the middle word (R:closure), edge cost 1.03-2.58 (the dry run's
median for M units is 1.2), play length 0.35-0.55 s (the wrong cut: 0.50 s), and turbo heard 3 of 4 right (the 4th, cut late, was
heard as two words and would not be kept). F («תשע, כפול.»): 4 of 4 heard right, take 1 cost 1.05 with a falling end. The patch only
changes these two units: every other part keeps its take id, so nothing else is made again.

## Steps

```sh
M=/tmp/claude-0/s/597170894939/scratchpad/he-voice/models; REC=/tmp/claude-0/s/597170894939/scratchpad/he-rec
PY="/tmp/claude-0/s/597170894939/scratchpad/he-voice/venv-he/bin/python -I"; B=$M/notmax123__BlueV3-onnx
ASR="--asr $M/ivrit-ai__whisper-large-v3-turbo-ct2 --asr2 $M/ivrit-ai__whisper-large-v3-ct2"
# 0. wait for the last line of $REC/run.log: "RUN DONE ok" (or "RUN DONE failed: ..."; see below)
#    check-parts.json should list the 3 fragments above in its IPA guard ("read ʃavˈe, the table says ʃvˈe")
# 1. apply the patch (only after the run: its worker processes load parts_he.py again for every round)
sed -n '/^```diff$/,/^```$/p' docs/math-voice/after-run.md | sed '1d;$d' | git apply
# 2. make the 5 parts again (minutes)
$PY tools/voice/he/synth-he.py --models $B --out $REC --parts-only $ASR --workers 4 --only 'n|w:כפול|M' 'n|w:כפול|F' \
    'x|במשולש שווה צלעות כל צלע' 'x|במשולש שווה שוקיים כל שוק' 'x|סנטימטרים, והבסיס'
# 3. the report and the stitched check again: it hears only the sentences whose sound changed (REC/stitch/heard keeps the rest)
$PY tools/voice/he/check-he.py --models $B --rec $REC $ASR --no-sentences --parts --stitch $REC/stitch-lines.json
#    expect: IPA guard 0 problems
# 4. pack into the work folder and check it
$PY tools/voice/he/pack-he.py --rec $REC --out $REC/pack --verify robi/voice/he.js
cd tests && node ../tools/voice/he/collect-he.js --check $REC/pack/he.js; cd ..
#    expect: "773/773 shipped sentences keep their bytes; 1 shipped sentences the game no longer says: שעתיים = כמה דקות?"
#    and "994/994 sentences", "1786/1786 parts", every maths line plays
```

Then listen (`$REC/stitch-worst.m3u`, the number clips), and ship: `pack-he.py --rec $REC --out robi/voice --verify robi/voice/he.js`,
`collect-he.js --check ../robi/voice/he.js`, the full test suite. With the pack, also change the texts that say numbers go to the
device voice: tools/voice/he/README.md (the first paragraph, and "Maths sentences with numbers are not recorded at all") and
robi/privacy.html (Hebrew and English: "for example a maths question with numbers"). The parents' read-aloud note in core.js follows
he.js by itself. Commit the patch, fixes-he.json (if the steps changed it) and robi/voice by explicit path.

If the run stops at step 5 or 6, run.log says why (a part with no take, a shipped sentence whose bytes would change, a line that
cannot play). Fix that, then go on with the steps above: step 3 is quick now. Starting the whole script again also works: the
sentences and parts are kept, the parts' IPA step takes about 20 minutes, and the stitched check hears only what is new.

## The patch

```diff
--- a/tools/voice/he/parts_he.py
+++ b/tools/voice/he/parts_he.py
@@ -7,6 +7,8 @@
   F (ends a statement) "כפול, X." (T3cF), "כפול X." (T3F), "X." (T1F); Q (ends a question) the same with "?". The unit's words get the
   IPA of numbers-he.json in the carrier (synth-he.py set_words). A fragment is cut out of its template sentence (phrases-he.json tpl:
   its real sentence with each number said as a carrier word, תשע / תשעה with the number's prefix letter), else read alone.
+  Around the unit כפול itself the carrier word is תשע ("תשע כפול תשע.", as a times table says it): in "כפול כפול כפול." DTW
+  finds the unit at the take's last word, said with a statement's end.
 - Where: MFCC subsequence DTW of a take of the unit alone (take 0) inside the carrier take (for a fragment, within its words' share of
   the take by letters, so a word said twice is not taken for the other one); the cut rules of partcut.cut3 (a voicing offset, a stop
   closure or the quietest point), 5 ms fades, PART_PAD of silence at a cut edge (and at an uncut edge the take's own 60 ms are cut to it).
@@ -100,11 +102,14 @@
             return {'key': key, 'error': f'{len(tw)} words but {len(iw)} in its IPA'}
         tab = {**words, **CARRIERS, **dict(zip(tw, iw)), **fx.get('words', {})}
         end = {'M': ',', 'F': '.', 'Q': '?'}[tk]
+        # the carrier word: כפול, but תשע around the unit כפול itself (in «כפול כפול כפול.» DTW finds the unit at the take's last word,
+        # said with a statement's end)
+        K = 'תשע' if 'כפול' in tw else 'כפול'
         if tk == 'M':
-            chain = [('T3', f'כפול {text} כפול.', True, True)] + ([('T3a', f'כפול {text} אחת.', True, True)] if PC.last_sound(uipa) in PC.VOWELS_IPA else []) \
-                + [('T2', f'{text} כפול.', False, True), ('T1', f'{text},', False, False)]
+            chain = [('T3', f'{K} {text} {K}.', True, True)] + ([('T3a', f'{K} {text} אחת.', True, True)] if PC.last_sound(uipa) in PC.VOWELS_IPA else []) \
+                + [('T2', f'{text} {K}.', False, True), ('T1', f'{text},', False, False)]
         else:
-            chain = [(f'T3c{tk}', f'כפול, {text}{end}', True, False), (f'T3{tk}', f'כפול {text}{end}', True, False), (f'T1{tk}', f'{text}{end}', False, False)]
+            chain = [(f'T3c{tk}', f'{K}, {text}{end}', True, False), (f'T3{tk}', f'{K} {text}{end}', True, False), (f'T1{tk}', f'{text}{end}', False, False)]
         chain = [dict(name=n, car=c, L=L, R=R, reg=None) for n, c, L, R in chain]
         ref, final, tempo = text + end, tk == 'F', TEMPO['num']
     else:
--- a/tools/voice/he/README.md
+++ b/tools/voice/he/README.md
@@ -92,8 +92,10 @@
 
 - A number unit (`n|<id>|M` inside a sentence, `F` at a statement's end, `Q` at a question's end) is read inside a carrier and cut out:
   M "כפול X כפול." (or "כפול X אחת." when X ends in a vowel), then "X כפול.", then "X,"; F "כפול, X." / "כפול X." / "X." (Q the same with
-  "?"). The unit's words are read with the IPA of numbers-he.json. A fragment (`x|<words>`) is cut out of its template, the shortest real
-  sentence it was met in with each number said as a carrier word (תשע / תשעה, with its prefix letter), else read alone.
+  "?"; around the unit כפול itself the carrier word is תשע, "תשע כפול תשע.", as a times table says it: in "כפול כפול כפול." the
+  cut would be the take's last word, said with a statement's end). The unit's words are read with the IPA of numbers-he.json. A fragment
+  (`x|<words>`) is cut out of its template, the shortest real sentence it was met in with each number said as a carrier word (תשע /
+  תשעה, with its prefix letter), else read alone.
 - The cut: DTW of a take of the unit alone inside the carrier take, then partcut.cut3 (voicing offset, stop closure or quietest point),
   5 ms fades, 20 ms of silence at each edge. Loudness: voiced RMS to the median of the sentences. Time compression: ffmpeg atempo 1.15 for a
   number, 1.08 for a fragment (the voice stays at 0.85). Then its own 32 kb/s MP3.
```
