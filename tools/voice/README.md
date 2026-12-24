# The recorded English voice

Every English line in the game is recorded in advance, so it sounds the same on every phone and tablet, needs no internet,
and the short words come out clear (device voices blurred "hair"/"hand" and "B"/"P"). The game plays the recording and
falls back to the device's speech engine only for a line that isn't recorded (`playVoice` in `robi/core.js`).
Hebrew lines have their own recorded voice: see below.

Voice: **Kokoro-82M**, voice `af_heart`, Apache-2.0 weights (https://huggingface.co/hexgrad/Kokoro-82M).
Pronunciations: the misaki US dictionaries (Apache-2.0), plus the few words listed in `synth.py`.

## When to re-record

After changing any English text the game says (words, questions, praise, letters). `tests/voice.js` fails and lists the
lines that aren't recorded yet.

## How

```sh
# 1. list every line the game can say -> tools/voice/phrases.json
cd tests && node ../tools/voice/phrases.js

# 2. once: the model (onnx/model.onnx of onnx-community/Kokoro-82M-v1.0-ONNX-timestamped saved as model_ts.onnx,
#    config.json from hexgrad/Kokoro-82M, voices/af_heart.bin) and misaki's us_gold.json + us_silver.json
pip install onnxruntime numpy soundfile

# 3. record at normal and slow speed (about 20 minutes each on a laptop)
python tools/voice/synth.py --model MODEL --lexicon LEX --voice af_heart --speed 0.85 --out rec/n
python tools/voice/synth.py --model MODEL --lexicon LEX --voice af_heart --speed 0.7  --out rec/s

# 4. pack into robi/voice (two MP3 files + index.js)
python tools/voice/pack.py --normal rec/n --slow rec/s --out robi/voice --name af_heart
#    or, after recording only the new sentences (synth.py --only "a|b|c"): the other sentences keep their MP3s, byte for byte
python tools/voice/pack.py --normal rec/n --slow rec/s --out robi/voice --name af_heart --keep robi/voice

# 5. check
cd tests && node voice.js
```

How a line is recorded: each sentence is said on its own after a short lead-in word ("OK."), and the lead-in is cut off
using the model's own timing. Said cold, a short word starts with a buzz ("duck" was heard as "zduck"). The game joins a
line's sentences with a short pause, and a longer one after "...", as in "bee... ball!".

A sentence a speech recogniser mishears is taken again (`retake.py`, which keeps the take in `fixes.json`). Hear a changed
word as the game plays it too, after `pack.py` (the MP3 can sound different from the WAV): "bed" said with ɛ was heard as
"bad" in the MP3s, one of its look-alike spellings in the sounds game, so `synth.py` spells it with ᵻ. `retake.py --mp3` hears
each take that way (made into the game's MP3 and decoded again): run it after the plain pass. Level 3's "Dan's Party" was right as
a WAV and "dance party" as the MP3. In a sentence, "bed" said with ᵻ was heard as "bid", so a sentence may keep ɛ (`fixes.json`).

## The Hebrew voice

Robi's Hebrew lines (tour, tips, first-time explanations, instruction bubbles, lock messages, sheets, skill names and the maths sentences
with no numbers) are recorded too, with the BlueV3 voice "maya" a little slower than normal, into `robi/voice/he.js` and one file per
area (`ht-`, `hc-`, `hm1-`..`hm6-*.mp3`). A Hebrew line with a sentence that isn't recorded (a number in a maths question) is said by the
device's Hebrew voice. How to make, check and fix them: [he/README.md](he/README.md).
