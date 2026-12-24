"""Listens to every recorded sentence with a speech recogniser (Whisper) and re-records the ones it mishears.

    python retake.py --model DIR --lexicon DIR --voice af_heart --speed 0.85 --out OUTDIR

For a misheard sentence it tries other takes (a nearby voice style, slightly slower or faster, a clearer spelling of
the sound) until the recogniser hears the right words, keeps that take and writes it to fixes.json, so the next
synth.py run makes the same take. Prints what it could not fix. Needs: pip install faster-whisper scipy
With --mp3 each take is heard as the game plays it: made into pack.py's MP3 and decoded again (a take can be heard right
as a WAV and wrong as the MP3: "Dan's Party" became "dance party").
"""
import argparse, json, os, re, subprocess, sys, hashlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import Voice, SR, HERE

LET = {'bee': 'b', 'be': 'b', 'pee': 'p', 'pea': 'p', 'see': 'c', 'sea': 'c', 'dee': 'd', 'ee': 'e', 'ef': 'f', 'jee': 'g',
       'gee': 'g', 'aitch': 'h', 'eye': 'i', 'aye': 'i', 'jay': 'j', 'kay': 'k', 'el': 'l', 'em': 'm', 'en': 'n', 'oh': 'o',
       'cue': 'q', 'queue': 'q', 'are': 'r', 'ess': 's', 'tee': 't', 'tea': 't', 'you': 'u', 'vee': 'v', 'ex': 'x',
       'why': 'y', 'zee': 'z'}
# spellings that sound the same, and how the recogniser writes numbers
SAME = {'robie': 'robi', 'roby': 'robi', 'robbie': 'robi', 'robey': 'robi', 'yoyo': 'yo yo', 'too': 'two', 'to': 'two',
        'for': 'four', 'won': 'one', 'ate': 'eight', 'know': 'no', 'grandmother': 'grandma', 'okay': 'ok',
        'messy': 'messi', 'lameen': 'lamine', 'jamal': 'yamal', 'genes': 'jeans', 'lunchtime': 'lunch time',
        'noah': 'noa',
        **{str(i): w for i, w in enumerate('zero one two three four five six seven eight nine ten'.split())},
        '11': 'eleven', '12': 'twelve', '14': 'fourteen', '19': 'nineteen'}
# clearer spellings of sounds the model blurs
ALT = [('bˈᵻd', 'bˈɛd'), ('nˈOː', 'nˈoʊ'), ('sˈɪks', 'sˈɪːks'), ('mˈWθ', 'mˈaʊθ'), ('ˈɛɡ', 'ˈɛːɡ'), ('ɪz ɪt', 'ɪz ˌɪt'), ('ˈɪz ɪt', 'ˈɪz ˌɪt')]


def norm(s, letter=False):
    s = s.lower().replace('-', ' ').replace('double you', 'w').replace('double u', 'w')
    ws = ' '.join(SAME.get(w, w) for w in re.sub(r"[^a-z0-9 ]", ' ', s).split()).split()
    return ''.join(LET.get(w, w) for w in ws) if letter else ws      # letters may come back joined: "A, bee" -> "AB"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--model', required=True); ap.add_argument('--lexicon', required=True)
    ap.add_argument('--voice', default='af_heart'); ap.add_argument('--speed', type=float, default=0.85)
    ap.add_argument('--out', required=True); ap.add_argument('--asr', default='small.en')
    ap.add_argument('--confirm', default='medium.en', help='a bigger model asked before retaking ("" to skip)')
    ap.add_argument('--fixes', default=os.path.join(HERE, 'fixes.json'))
    ap.add_argument('--mp3', action='store_true', help="hear each take as the game plays it (pack.py's MP3), not the WAV")
    a = ap.parse_args()
    import soundfile as sf, scipy.signal as ss, tempfile
    from pack import mp3
    from faster_whisper import WhisperModel
    asr = WhisperModel(a.asr, device='cpu', compute_type='int8')
    big = WhisperModel(a.confirm, device='cpu', compute_type='int8') if a.confirm else None

    def played(w):                                                 # the take -> the game's MP3 -> 16 kHz
        with tempfile.NamedTemporaryFile(suffix='.wav') as f:
            sf.write(f.name, w, SR); b = mp3(f.name)
        return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                                            input=b, capture_output=True, check=True).stdout, np.float32)

    def hear(w, m=None):
        x = played(w) if a.mp3 else ss.resample_poly(w, 2, 3).astype(np.float32)          # 24 kHz -> 16 kHz
        segs, _ = (m or asr).transcribe(x, language='en', beam_size=5, without_timestamps=True)
        return ' '.join(s.text for s in segs).strip()

    lp = os.path.join(a.out, 'lines.json'); lines = json.load(open(lp))
    allfix = json.load(open(a.fixes)) if os.path.exists(a.fixes) else {}
    fixes = allfix.setdefault(f'{a.speed:g}', {})
    v = Voice(a.model, a.lexicon, a.voice, a.speed)
    bad = []
    for text, rec in lines.items():
        w, _ = sf.read(os.path.join(a.out, rec['f'] + '.wav'))
        got = hear(w)
        if norm(got, rec['letter']) == norm(text, rec['letter']): continue
        if big and norm(hear(w, big), rec['letter']) == norm(text, rec['letter']): continue    # the small model's slip ("egg" -> "AG")
        bad.append((text, got))
    print(f'{len(lines) - len(bad)}/{len(lines)} heard right; retaking {len(bad)}', flush=True)
    left = []
    for text, got in bad:
        rec = lines[text]; base = rec['ph']
        phs = [base] + [base.replace(x, y) for x, y in ALT if x in base]
        tries = [(ph, sh, sp) for sp in (1.0, 0.92, 1.08) for ph in phs for sh in (0, 3, -3, 6, -6, 10, -10, 15)]
        ok = None
        for ph, sh, sp in tries:
            if (ph, sh, sp) == (base, rec.get('shift', 0), rec.get('speed', 1.0)): continue
            w = v.take(ph, sh, sp); h = hear(w)
            if norm(h, rec['letter']) == norm(text, rec['letter']): ok = (ph, sh, sp, w); break
        if not ok:
            left.append((text, got)); print(f'  still misheard: {text!r} -> {got!r}', flush=True); continue
        ph, sh, sp, w = ok
        sf.write(os.path.join(a.out, rec['f'] + '.wav'), w, SR)
        rec.update(ph=ph, shift=sh, speed=sp)
        fixes[text] = {k: x for k, x in (('ph', ph if ph != base else None), ('shift', sh), ('speed', sp)) if x not in (None, 0, 1.0)}
        print(f'  fixed: {text!r} (was {got!r}) with {fixes[text]}', flush=True)
    json.dump(lines, open(lp, 'w'), ensure_ascii=False, indent=1)
    json.dump(allfix, open(a.fixes, 'w'), ensure_ascii=False, indent=1, sort_keys=True)
    print(f'done: {len(bad) - len(left)} fixed, {len(left)} still misheard')
    json.dump(left, open(os.path.join(a.out, 'misheard.json'), 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
