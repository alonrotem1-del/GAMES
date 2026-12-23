# The recorded Hebrew voice

Robi's Hebrew lines (the tour, tips, first-time explanations, instruction bubbles, lock messages, sheets, the worked-example titles and
the maths sentences with no numbers) are recorded in advance with a natural voice, so every computer and phone hears them, even one with
no Hebrew voice of its own. A line plays from the recording only when every sentence of it is recorded; otherwise the whole line goes to
the device's Hebrew voice, as before (never a mix inside one line). Lines with numbers in them (most maths questions, hints and answers)
stay with the device voice for now. The game can already play them stitched from recorded parts once he.js has a `parts` table (number clips in the
areas `d1` and `d2`, fragments in `m1`..`m6`) and a `join` table: see `hejoin.js` and docs/math-voice/plan.md §4.

Voice: **BlueV3** (BlueTTS, flow matching, ONNX), voice **maya**, read at **0.85** of its normal speed for young children (about 4.3
syllables a second; 0.88 and 0.92 were tried and were faster than wanted), 8 flow steps, CFG 4. Each sentence: silence trimmed with 60 ms pads, -16 LUFS, peaks under -1 dBFS, then MP3
24 kHz mono at a constant bit rate (32 kb/s; 40 kb/s, like the English voice, when the Hebrew total would stay under 7 MB). Now: 774
sentences, 694 takes, 30.4 minutes, 6.91 MB at 32 kb/s, he.js about 48 KB.

## Files

| file | what |
|---|---|
| `collect-he.js` | asks the game for every Hebrew sentence it can say (keys from the game's own `heParts()` in `core.js`) and writes `phrases-he.json`; `--check he.js` lists every sentence he.js lacks and exits 1 |
| `phrases-he.json` | `{sentence: {area, input, src}}`: the pack it goes in, what the voice reads, where the game says it (generated) |
| `fixes-he.json` | hand-made: `sentence -> "what to read instead"` or `{input, words, ipa, take, ear}`, and `_words`, the words the G2P misreads (see below) |
| `synth-he.py` | records every sentence into a work folder (`wav/` + `lines.json`); only new or changed sentences are made again |
| `check-he.py` | hears every take with a Hebrew speech recogniser, retakes what it hears wrong with other seeds, reports what is still doubtful (homophones such as טרפז/תרפז count as heard right); a take chosen by ear (`ear`) is reported, never retaken |
| `pack-he.py` | writes `robi/voice/he.js` and the area files `robi/voice/h<area>-<sha1:8>.mp3` (removes old ones) |
| `hejoin.js` | the game's rule for a stitched maths sentence (`heJoin`, `heSpan`, `heJoinKinds` from `robi/core.js` itself) in Node: `require` it, or run `node hejoin.js job.json out.f32` from another language. Offline renders must use it, so they are exactly what plays |

Areas: `t` the tour, tips and gift lines; `c` every other fixed line (first-time coaching, instruction bubbles and arenas, lock
messages, the paid and gold sheets, "נושא חדש:" and the skill names, the warm-up's end, the voice test); `m1`..`m6` the maths sentences of
each grade. A sentence said in several areas is stored once, in the first of t, c, m1..m6, so a grade-3 maths line may also need `m1`
or `m2` (and `c`, for "רמז:").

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
# 1. the sentences -> tools/voice/he/phrases-he.json (about a minute; it also lists sentences with digits that need a spoken form)
cd tests && node ../tools/voice/he/collect-he.js && cd ..
# 2. record (about 0.6 s a sentence on 4 cores; only new or changed sentences)
$PY tools/voice/he/synth-he.py --models $M/notmax123__BlueV3-onnx --out $REC
# 3. hear every take, retake what is misheard (writes {"take": n} into fixes-he.json and REC/check-he.json)
$PY tools/voice/he/check-he.py --models $M/notmax123__BlueV3-onnx --rec $REC \
    --asr $M/ivrit-ai__whisper-large-v3-turbo-ct2 --asr2 $M/ivrit-ai__whisper-large-v3-ct2
# 4. pack into robi/voice (he.js + ht/hc/hm1..hm6 files)
$PY tools/voice/he/pack-he.py --rec $REC --out robi/voice
# 5. check: every sentence the game says is in he.js
cd tests && node ../tools/voice/he/collect-he.js --check ../robi/voice/he.js
```

## Adding or fixing a line

- **A line changed or was added in the game:** run steps 1-5. Only the new sentences are recorded and heard. The check fails (and so does
  the test that runs it) until they are packed.
- **A sentence with digits** (a skill name such as "חיבור וחיסור עד 10", the gold sheet's "3 כתרים"): give its spoken form in
  `fixes-he.json`, numbers as words in the right gender: `"חיבור וחיסור עד 10": "חיבור וחיסור עד עשר"`. collect-he.js lists the ones
  missing. Maths sentences with numbers are not recorded at all (they stay with the device voice).
- **English inside Hebrew:** a Latin word is read as English by itself (`Yes`); Hebrew letters standing for English get a tag:
  `"לחץ על יס.": "לחץ על <en>Yes</en>."`.
- **A misread word** (check-he.py says DOUBTFUL, or you hear it): vowel marks do not help (the G2P drops them). If the word is misread
  everywhere, add it to the `_words` table at the top of `fixes-he.json` with its IPA (`"לחץ": "laχˈats"`; stress mark before the
  stressed vowel, `ʔ` for א/ע, `χ` for ח/כ, `ʁ` for ר, as in `lines.json`). Prefixed forms are separate words (`ולחץ`, `בלחץ`). If it is a
  homograph read right in some sentences, give it to that sentence only: `{"words": {"לחצי": "laχˈetsi"}}` ("to half", not "press").
  A word in the table is replaced in place, by its position, so a sentence must keep one IPA word per written word (synth-he.py says so
  when it cannot). Last resort, the whole IPA: `{"ipa": "<he>...</he>"}`. Homographs are not caught by the speech recogniser (it writes
  the same letters), so read `lines.json` when you add words to the game. Then steps 2-5.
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
