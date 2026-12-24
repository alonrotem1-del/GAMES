# The recorded Hebrew voice

Robi's Hebrew lines (the tour, tips, first-time explanations, instruction bubbles, lock messages, sheets, the worked-example titles and
the maths sentences with no numbers) are recorded in advance with a natural voice, so every computer and phone hears them, even one with
no Hebrew voice of its own. A line plays from the recording only when every sentence of it is recorded; otherwise the whole line goes to
the device's Hebrew voice, as before (never a mix inside one line). Lines with numbers in them (most maths questions, hints and answers)
play stitched from recorded parts: he.js has a `parts` table (number clips in the areas `d1` and `d2`, fragments in `m1`..`m6`) and a
`join` table, and the game joins them by the rule in `hejoin.js` (docs/math-voice/plan.md §4). A sentence that also has a whole take
plays the whole take.

Voice: **BlueV3** (BlueTTS, flow matching, ONNX), voice **maya**, read at **0.85** of its normal speed for young children (about 4.3
syllables a second; 0.88 and 0.92 were tried and were faster than wanted), 8 flow steps, CFG 4. Each sentence: silence trimmed with 60 ms pads, -16 LUFS, peaks under -1 dBFS, then MP3
24 kHz mono at a constant bit rate (32 kb/s; 40 kb/s, like the English voice, when the Hebrew total would stay under 7 MB). Now: 1031
sentences (950 takes) and 1786 parts (1271 number units, 515 fragments), 67.4 minutes, 16.18 MB at 32 kb/s, he.js about 128 KB. Of the
774 sentences recorded before the parts, the game still says 773: the tap on a units question
now says "שעתיים שווה כמה דקות?" (heMath), not "שעתיים = כמה דקות?", and both keys point at the same take. So `collect-he.js --check`
says 773/773, and `pack-he.py --verify` says 773/773 and lists the old key as no longer said.

## Files

| file | what |
|---|---|
| `collect-he.js` | asks the game for every Hebrew sentence it can say (keys from the game's own `heParts()` in `core.js`) and every part of its stitched maths sentences, and writes `phrases-he.json`; `--check he.js` lists what he.js lacks and exits 1; `--list` the sentences, `--parts` the parts, `--lines FILE` a sample of maths lines for the stitched check |
| `phrases-he.json` | `{sentence: {area, input, src}}`, `{"n\|<id>\|M": {kind: "num", area, input, ipa, take}}`, `{"x\|<words>": {kind: "frag", area, input, tpl}}`: the pack each goes in, what the voice reads, where the game says it (generated) |
| `numbers-he.json` | the number units: the speller's rules and decisions, and per unit id its words, the G2P's IPA (`ipa_g2p`) and the hand IPA (`ipa`) where the G2P is wrong (D2: u-/bi-/li-/mi- before a shva) |
| `fixes-he.json` | hand-made: `sentence -> "what to read instead"` or `{input, words, ipa, take, ear}`, a part's own `{words, carrier, recipes, note}` (`"x\|וחצי"`, `"n\|w:שווה\|M"`), and `_words`, the words the G2P misreads (see below) |
| `synth-he.py` | records every sentence into a work folder (`wav/` + `lines.json`); only new or changed sentences are made again. `--parts` also the parts (`parts_he.py`) |
| `parts_he.py` | the parts of the stitched maths voice: each number unit and fragment cut out of carrier takes (`partcut.py`), loudness matched, time-compressed, its own MP3, and its take chosen by edge pitch and by ear (`REC/parts/`, `REC/parts.json`) |
| `partcut.py` | the cut rules and signal tools of the parts (DTW location, cut3, norm_part, YIN), as the listening prototype tuned them |
| `check-he.py` | hears every take with a Hebrew speech recogniser, retakes what it hears wrong with other seeds, reports what is still doubtful (homophones such as טרפז/תרפז count as heard right); a take chosen by ear (`ear`) is reported, never retaken. `--shipped he.js` skips the takes that are the very bytes the game plays; `--parts` reports on the parts (IPA guard, homographs too); `--stitch FILE` renders sampled maths lines with heJoin and hears them (what it heard is kept in `REC/stitch/heard/`, so a second check hears only what changed) |
| `pack-he.py` | writes `robi/voice/he.js` (lines, parts, join) and the area files `robi/voice/h<area>-<sha1:8>.mp3` (removes old ones); `--verify he.js` stops when a shipped sentence's bytes would change |
| `hejoin.js` | the game's rule for a stitched maths sentence (`heJoin`, `heSpan`, `heJoinKinds` from `robi/core.js` itself) in Node: `require` it, or run `node hejoin.js job.json out.f32` (or a batch file) from another language. Offline renders must use it, so they are exactly what plays |
| `run-math-voice.sh` | the whole recording of the maths voice in the background (steps 2-6 below into a work folder, resumable), logging to `run.log` |

Areas: `t` the tour, tips and gift lines; `c` every other fixed line (first-time coaching, instruction bubbles and arenas, lock
messages, the paid and gold sheets, "נושא חדש:" and the skill names, the warm-up's end, the voice test); `m1`..`m6` the maths sentences and
fragments of each grade; `d1` the number units first said in grades 1-2, `d2` all the others (grades 3-6, and every unit the speller can
make that the walk did not meet). A sentence or part said in several areas is stored once, in the first of t, c, m1..m6, so a grade-3 maths
line may also need `m1` or `m2` (and `c`, for "רמז:").

## Setup (once)

Python 3.12 (blue-onnx and renikud-plus need >= 3.12), ffmpeg, and Node with the tests folder's Playwright.

```sh
uv venv --python 3.12 venv-he           # or: python3.12 -m venv venv-he
VIRTUAL_ENV=$PWD/venv-he uv pip install "blue-onnx==3.1.0" "renikud-plus==0.6.0" "polyg2p==0.1.0" "onnxruntime==1.29.0" \
    "faster-whisper==1.2.1" "ctranslate2==4.9.1" "numpy==2.5.5" "soundfile==0.14.0" "huggingface_hub"
```

Models (outside the repository, e.g. `~/robi-models`), with `huggingface_hub.snapshot_download(repo, revision=..., local_dir=...)`:

| Hugging Face repo | revision | files | for |
|---|---|---|---|
| `notmax123/BlueV3-onnx` (v3.0.1, checkpoint 702000) | `e9fbcd90b01e0f265c176ce00533bb14fc329944` | `onnx/*` (not `reference_encoder.onnx`), `voices/*`, `frontend/renikud/*`, `frontend/polyg2p_data/*`, `LICENSES.md`, `LICENSE.OpenRAIL-M`, `README.md`, `MANIFEST.json` | the voice; `frontend/polyg2p_data/en*` is needed too (without it "Yes" is spelled letter by letter) |
| `notmax123/RenikudPlus` | `679c56ca449d41873fb8ff7711ddf7563d28198f` | nothing to fetch: the BlueV3 bundle carries this revision as `frontend/renikud/model.onnx`, and blue-onnx uses it | Hebrew letters to stressed IPA |
| `ivrit-ai/whisper-large-v3-turbo-ct2` | `72ad623a37947395efcc3933132353790e5a12f5` | all | check-he.py (main ear) |
| `ivrit-ai/whisper-large-v3-ct2` | `e9ed4a4a98d761b0f617d668303de2c514236c66` | all | check-he.py (second opinion) |

Model files are data: keep these scripts outside the download folders, and run Python with `-I`.

## Making the voice (in this order)

```sh
M=~/robi-models; REC=~/robi-he-rec; PY="venv-he/bin/python -I"
ASR="--asr $M/ivrit-ai__whisper-large-v3-turbo-ct2 --asr2 $M/ivrit-ai__whisper-large-v3-ct2"
# 1. the sentences and parts -> tools/voice/he/phrases-he.json (about 3 minutes: the page's fixed lines, then every skill and level of
#    the maths in node; it also lists sentences with digits that need a spoken form, and number units with no IPA in numbers-he.json)
cd tests && node ../tools/voice/he/collect-he.js && cd ..
# 2. record the sentences (about 0.6 s a sentence; only new or changed sentences)
$PY tools/voice/he/synth-he.py --models $M/notmax123__BlueV3-onnx --out $REC
# 3. hear every take, retake what is misheard (writes {"take": n} into fixes-he.json and REC/check-he.json); --shipped skips the takes
#    the game plays today (the same bytes), so they are never retaken. Commit fixes-he.json afterwards: the takes it chose are in it
$PY tools/voice/he/check-he.py --models $M/notmax123__BlueV3-onnx --rec $REC $ASR --shipped robi/voice/he.js
# 4. the maths parts: number units and fragments, cut from carrier takes, chosen by ear (hours: see run-math-voice.sh; resumable)
$PY tools/voice/he/synth-he.py --models $M/notmax123__BlueV3-onnx --out $REC --parts-only $ASR --workers 4
# 5. the parts' report and the stitched check: sampled maths lines rendered by the runtime's heJoin and heard by both ears
cd tests && node ../tools/voice/he/collect-he.js --lines $REC/stitch-lines.json --nlines 600 && cd ..
$PY tools/voice/he/check-he.py --models $M/notmax123__BlueV3-onnx --rec $REC $ASR --no-sentences --parts --stitch $REC/stitch-lines.json
#    -> REC/check-parts.json, REC/stitch-check.json, REC/stitch-worst.m3u (listen to these)
# 6. pack into robi/voice (he.js with lines, parts and join + ht/hc/hm1..hm6/hd1/hd2), checking the shipped sentences keep their bytes
$PY tools/voice/he/pack-he.py --rec $REC --out $REC/pack --verify robi/voice/he.js      # first into the work folder
$PY tools/voice/he/pack-he.py --rec $REC --out robi/voice --verify robi/voice/he.js
# 7. check: every sentence and part the game says is in he.js, and every maths line it met can be played
cd tests && node ../tools/voice/he/collect-he.js --check ../robi/voice/he.js
```

`tools/voice/he/run-math-voice.sh` runs steps 2-6 (into its work folder, not robi/voice) and the check of step 7 on that pack, in the
background, and can be started again where it stopped (every step keeps what it made; the stitched check keeps what each ear heard).
Measured on 4 cores (a dry run of 49 sentences, 168 parts and 68 lines): a sentence 0.65 s to make and 7 s to hear, a part about 10 s
(4 workers), a line of the stitched check about 14 s; the whole voice (994 sentences of which 221 new, 1271 number units, 515
fragments, 600 lines checked) about 8 hours.

### How a part is made (parts_he.py)

- A number unit (`n|<id>|M` inside a sentence, `F` at a statement's end, `Q` at a question's end) is read inside a carrier and cut out:
  M "כפול X כפול." (or "כפול X אחת." when X ends in a vowel), then "X כפול.", then "X,"; F "כפול, X." / "כפול X." / "X." (Q the same with
  "?"; around the unit כפול itself the carrier word is תשע, "תשע כפול תשע.", as a times table says it: in "כפול כפול כפול." the
  cut would be the take's last word, said with a statement's end). The unit's words are read with the IPA of numbers-he.json. A fragment
  (`x|<words>`) is cut out of its template, the shortest real sentence it was met in with each number said as a carrier word (תשע /
  תשעה, with its prefix letter), else read alone.
- The cut: DTW of a take of the unit alone inside the carrier take, then partcut.cut3 (voicing offset, stop closure or quietest point),
  5 ms fades, 20 ms of silence at each edge. A take cut before a voiceless stop (כפול, תשע) that is loud on both sides of the cut
  (`partcut.mid_sound`: the cut sits after the stop's release, so the part keeps it, heard as "אחת כ..." in "אחת לשתיים") is not heard,
  so the next take is, and it is not the fallback of a doubtful part when another take is there. Loudness: voiced RMS to the median of the sentences. Time compression: ffmpeg atempo 1.15 for a
  number, 1.08 for a fragment (the voice stays at 0.85). Then its own 32 kb/s MP3.
- The take: takes 0-3 are made, scored by how far the pitch at their join edges is from the voice's typical one (184 Hz at a start,
  191 Hz at an end, a statement's end falling to 162 Hz), and heard in that order as they will play (decoded, trimmed by heJoin with the
  join table); the first that the turbo recogniser alone hears right is kept. Else take 4, then the next recipes. A part with none heard
  right is kept as doubtful and listed.
- The join table that pack-he.py writes into he.js: `{"num": -35, "word": -25, "comma": 100, "same": 30, "guard": [15, 25], "fade": 4,
  "db": -45}` (ms and dBFS: number to number overlaps 35 ms, number to word 25 ms; the tuning is in docs/math-voice/prototype.md).

## Adding or fixing a line

- **A line changed or was added in the game:** run steps 1-5. Only the new sentences are recorded and heard. The check fails (and so does
  the test that runs it) until they are packed.
- **A sentence with digits** (a skill name such as "חיבור וחיסור עד 10", the gold sheet's "3 כתרים"): give its spoken form in
  `fixes-he.json`, numbers as words in the right gender: `"חיבור וחיסור עד 10": "חיבור וחיסור עד עשר"`. collect-he.js lists the ones
  missing. A maths sentence with numbers is not recorded whole: it is said from parts (`run-math-voice.sh`).
- **English inside Hebrew:** a Latin word is read as English by itself (`Yes`); Hebrew letters standing for English get a tag:
  `"לחץ על יס.": "לחץ על <en>Yes</en>."`.
- **A misread word** (check-he.py says DOUBTFUL, or you hear it): vowel marks do not help (the G2P drops them). If the word is misread
  everywhere, add it to the `_words` table at the top of `fixes-he.json` with its IPA (`"לחץ": "laχˈats"`; stress mark before the
  stressed vowel, `ʔ` for א/ע, `χ` for ח/כ, `ʁ` for ר, as in `lines.json`). Prefixed forms are separate words (`ולחץ`, `בלחץ`). If it is a
  homograph read right in some sentences, give it to that sentence only: `{"words": {"לחצי": "laχˈetsi"}}` ("to half", not "press").
  A word in the table is replaced in place, by its position, so a sentence must keep one IPA word per written word (synth-he.py says so
  when it cannot). Last resort, the whole IPA: `{"ipa": "<he>...</he>"}`. Homographs are not caught by the speech recogniser (it writes
  the same letters), so read `lines.json` when you add words to the game. Then steps 2-5.
- **A homograph in a maths fragment:** a fragment is read in its template (`phrases-he.json` tpl), not in the sentence, so a sentence's
  own `words` do not reach it. Give the fragment's key the same words: `"x|במשולש שווה צלעות כל צלע": {"words": {"שווה": "ʃvˈe"}}`
  ("shve", as in "במשולש שווה צלעות ... שוות."). Its template takes are then made again (`synth-he.py --parts-only --only KEY`).
  `check-he.py --parts` lists a fragment whose template reads such a word with the same word next to it the other way.
- **A number unit's cut keeps a sound of its carrier** (heard alone right, wrong in a sentence: "שווה החצי"): give the unit another
  carrier word, `"n|w:שווה|M": {"carrier": "תשע"}` ("תשע שווה תשע."), or only some recipes, `"n|f.u:8|M": {"recipes": ["T2", "T1"]}`
  ("ושמונה כפול.", its ו uncut), then `synth-he.py --parts-only --only KEY` and the stitched check. `note` says why (no tool reads it).
- **A take sounds wrong** but reads right: `{"take": 2}` (or a different number) picks another seed; check-he.py does this itself for
  what it hears wrong.
- **English letters inside a line** (the sounds tips of English level 2: "sh כמו ב-ship, ch כמו ב-chips."): a Latin letter is read by its
  English name, the way it is said in Hebrew (`ʔˈej`, `ʔˈi`, `ʔˈaj`, `ˈoʊ`, `jˈuː`, `ʔˈes`, `ʔˈejʧ`, `sˈi`; a pair joined by a hyphen,
  `ʔˈo-ʔˈo`, so its two letters do not run together), and the example word keeps its English sounds, joined to its prefix
  (`bekˈæt` for ב-cat). Give the whole IPA (`{"ipa": "<he>...</he>"}`). The recogniser cannot judge such a line (it writes the letters
  in Latin or Hebrew letters, and ship and sheep alike), and neither a word it writes as another spelling that sounds the same (ובנה
  משפט comes back as ובני משפט, "uvnei"). Pick the take by ear, or by both recognisers and the vowels' formants when there is no ear to
  hand, and keep it with `{"ear": "why"}`: check-he.py hears it and reports it as "by ear" but never retakes it (a fault in the sound
  still makes it doubtful).

The same IPA, take, voice and speed always give the same audio (fixed seed), so a re-run changes nothing that was not changed. That
holds because synth-he.py runs the model's main step in int8 on every computer (`PRECISION`; `BLUE_ONNX_PRECISION` does not change it):
blue_onnx on its own picks float32 on macOS, which makes different audio under the same take ids. Two
sentences that read the same (a skill name with and without its final dot) share one take and one place in the pack.

## Licences and credit

- BlueTTS code (`blue-onnx`) and the BlueV3 weights: MIT, by Maxim Melichov (https://huggingface.co/notmax123/BlueV3-onnx,
  https://github.com/maxmelichov/BlueTTS).
- The BlueV3 audio decoder is derived from Supertone's supertonic-3 vocoder and is under the BigScience OpenRAIL-M licence. The game
  ships only the audio, but the licence also binds its output (section 6: "No use of the output can contravene any provision"), and
  Attachment A(e) asks that generated content say plainly that it is machine generated. So licenses.html and privacy.html say that the
  Hebrew voice is computer-generated; keep that sentence when you edit them.
- The "maya" voice style comes from LibriTTS-R speaker 6135 (CC BY 4.0). Credit the creators and link the licence, as licenses.html does:
  LibriTTS-R, Y. Koizumi et al., Interspeech 2023, derived from LibriTTS (H. Zen et al., 2019) and LibriVox;
  https://creativecommons.org/licenses/by/4.0/.
- RenikudPlus (Hebrew grapheme-to-phoneme): weights Apache-2.0, `renikud-plus` package MIT (Maxim Melichov, Yakov Kolani, Morris Alper).
  It only makes phonemes; nothing of it is in the audio.
- The English pronunciation data (polyg2p, CMU Pronouncing Dictionary) is used only for the few English words inside Hebrew lines.
- ivrit-ai Whisper models are used only to check the recordings; nothing of them ships.
