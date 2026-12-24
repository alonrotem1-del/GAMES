"""Records every English line of the game with the Kokoro voice model (Apache-2.0 weights).

    python synth.py --model DIR --voice af_heart --speed 0.85 --out OUTDIR [--only "dog,hair"]

DIR holds model_ts.onnx (onnx/model.onnx of huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped,
which also returns each sound's duration), config.json and voices/<voice>.bin
(config.json from hexgrad/Kokoro-82M). Pronunciations come from the misaki US dictionaries (--lexicon DIR with
us_gold.json and us_silver.json); the few words they lack are spelled out below. Writes one WAV per line plus
lines.json (sentence -> file).
"""
import argparse, json, os, re, sys, hashlib
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))

# words the dictionaries lack, or that need the letter's own stressed name
EXTRA = {
    'robi': 'ɹˈObi', 'animals': 'ˈænəməlz', 'messi': 'mˈɛsi', 'lamine': 'lɐmˈin', 'yamal': 'jɐmˈɑl', 'gloves': 'ɡlˈʌvz',
    'great': 'ɡɹˈAt', 'wow': 'wˈW', 'bye': 'bˈI', 'jee': 'ʤˈi', 'ee': 'ˈi', 'dee': 'dˈi', 'splat': 'splˈæt',
    'no': 'nˈOː',      # a long o: with the short one, "no" was heard as "now"
    'close': 'klˈOz',  # the verb ("Close your eyes!"), not the dictionary's "near" (klˈOs)
    'bed': 'bˈᵻd',     # with ɛ the voice said "bad" (one of bed's look-alike spellings in the sounds game); ᵻ is heard as "bed"
    'sandwiches': 'sˈændwˌɪʧᵻz', 'carrots': 'kˈɛɹəts',
    'dogs': 'dˈɔɡz', 'questions': 'kwˈɛsʧᵊnz', 'tv': 'tˌivˈi',     # level 3 words the dictionaries lack
}
# letter names as the game passes them (LETTERS[..][3]) -> stressed letter name
LETTER = {
    'A': 'ˈA', 'bee': 'bˈi', 'see': 'sˈi', 'dee': 'dˈi', 'ee': 'ˈi', 'F': 'ˈɛf', 'jee': 'ʤˈi', 'aitch': 'ˈAʧ',
    'eye': 'ˈI', 'jay': 'ʤˈA', 'kay': 'kˈA', 'el': 'ˈɛl', 'em': 'ˈɛm', 'en': 'ˈɛn', 'oh': 'ˈO', 'pee': 'pˈi',
    'cue': 'kjˈu', 'are': 'ˈɑɹ', 'ess': 'ˈɛs', 'tee': 'tˈi', 'you': 'jˈu', 'vee': 'vˈi', 'double you': 'dˈʌbᵊl jˌu',
    'ex': 'ˈɛks', 'why': 'wˈI', 'zee': 'zˈi',
}
# unstressed small words inside sentences
WEAK = {'a': 'ɐ', 'an': 'ɐn', 'the': 'ðə', 'to': 'tə', 'are': 'ɑɹ', 'you': 'ju', 'your': 'jʊɹ'}
# the first word of a question is said clearly: "Is it three?" was heard as "is at three"
STRESSED_Q = {'is': 'ˈɪz', 'are': 'ˈɑɹ'}
NUM = {'1': 'one', '3': 'three', '4': 'four', '5': 'five', '7': 'seven', '10': 'ten', '14': 'fourteen', '19': 'nineteen'}


SR = 24000
HOP = 600          # samples per duration frame
CARRIER = 'ˈOkA.'


def segments(w, fr=240, thr=0.02, gap=4):
    """(start, end) sample ranges of sound, joining dips shorter than gap frames of 10 ms"""
    e = np.array([np.sqrt(np.mean(w[i:i + fr] ** 2)) for i in range(0, len(w) - fr, fr)])
    on = e > thr * e.max()
    out, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j:j + gap].any(): j += 1
            out.append((i * fr, j * fr)); i = j
        else: i += 1
    return out


def split_line(text):
    """The game's own split (voiceParts in core.js): sentences, and the two sides of "...".
    Returns (sentence, long pause after it)."""
    t = re.sub(r'\.\.\.\s*', '…|', text)
    t = re.sub(r'([.!?])\s+', r'\1|', t)
    return [(x.strip().rstrip('…').strip(), x.strip().endswith('…')) for x in t.split('|') if x.strip()]


def finish(w):
    """short fades, same loudness for every line, peaks kept under -1 dB"""
    w = w.astype(np.float32).copy()
    fi, fo = int(SR * .01), int(SR * .04)
    w[:fi] *= np.linspace(0, 1, fi); w[-fo:] *= np.linspace(1, 0, fo)
    loud = w[np.abs(w) > 0.02 * np.abs(w).max()]
    w *= 0.14 / max(1e-6, np.sqrt(np.mean(loud ** 2)))         # about -17 dBFS while speaking
    pk = np.abs(w).max()
    if pk > 0.94: w *= 0.94 / pk
    return w


class G2P:
    def __init__(self, lexdir):
        self.d = {}
        for f in ('us_silver.json', 'us_gold.json'):         # gold wins
            for k, v in json.load(open(os.path.join(lexdir, f))).items():
                if isinstance(v, dict): v = v.get('DEFAULT') or next(iter(v.values()))
                if v: self.d[k] = v

    def word(self, w, nxt):
        lw = w.lower()
        if lw in EXTRA: return EXTRA[lw]
        if w == 'A' and nxt and nxt[0].isalpha(): return WEAK['a']          # "Wow! A rainbow!" (article)
        if w == 'A': return LETTER['A']
        if lw == 'the' and nxt and nxt[0].lower() in 'aeiou': return 'ði'
        if lw in WEAK and w != 'I': return WEAK[lw]
        for k in (w, lw, lw.capitalize()):
            if k in self.d: return self.d[k]
        if '-' in w: return ' '.join(self.word(p, None) for p in w.split('-'))
        if lw.endswith("'s"):                                               # "Noa's Day", "the cat's name"
            b = self.word(w[:-2], None)
            return b + ('ᵻz' if b[-1] in 'szʃʒʧʤ' else 's' if b[-1] in 'ptkfθ' else 'z')
        raise KeyError(w)

    def __call__(self, text, letter=False):
        q = text.rstrip().endswith('?')
        text = text.replace('...', '…')
        if letter:   # the letter name is the whole line, the part before "…", or one item of a comma list
            parts = re.split(r'(…|,|!)', text)
            text = ''.join('\u0001' + LETTER[p.strip()] + '\u0002' if p.strip() in LETTER else p for p in parts)
        toks = re.findall(r'\u0001[^\u0002]*\u0002|[A-Za-z][A-Za-z\'-]*|\d+|[.!?,…]', text)
        out = []
        for i, t in enumerate(toks):
            if t[0] == '\u0001': out.append(t[1:-1]); continue
            if t.isdigit(): t = NUM[t]
            if t[0].isalpha():
                nxt = next((x for x in toks[i + 1:]), None)
                if q and not out and t.lower() in STRESSED_Q: out.append(STRESSED_Q[t.lower()]); continue
                out.append(self.word(t, nxt))
            else:
                if out: out[-1] += t
                else: out.append(t)
        ph = ' '.join(out)
        if ph[-1] not in '.!?…': ph += '.'                 # a single word ends like a statement
        return ph


class Voice:
    """The model, one voice and one speed. take() records one sentence."""
    def __init__(self, model, lexicon, voice, speed):
        import onnxruntime as ort
        self.vocab = json.load(open(os.path.join(model, 'config.json')))['vocab']
        self.style = np.fromfile(os.path.join(model, 'voices', voice + '.bin'), dtype=np.float32).reshape(-1, 1, 256)
        self.sess = ort.InferenceSession(os.path.join(model, 'model_ts.onnx'), providers=['CPUExecutionProvider'])
        self.g2p, self.speed = G2P(lexicon), speed
        self.lead = 1 + len([c for c in CARRIER + ' ' if c in self.vocab])     # start token + lead-in + space

    def tts(self, ph, shift=0, speed=1.0):
        ids = [self.vocab[c] for c in ph if c in self.vocab]
        miss = [c for c in ph if c not in self.vocab]
        if miss: print('not in vocab:', ph, miss, file=sys.stderr)
        st = self.style[max(0, min(len(ids) + shift, len(self.style) - 1))]
        wav, dur = self.sess.run(None, {'input_ids': np.array([[0, *ids, 0]], dtype=np.int64), 'style': st,
                                        'speed': np.array([self.speed * speed], dtype=np.float32)})
        return wav[0], dur[0]

    def take(self, ph, shift=0, speed=1.0):
        """Said on its own, a short line starts with a buzz ("duck" was heard as "zduck", "bee" as "buh-bye").
        So the sentence is said after a lead-in word and a full stop, and the lead-in is cut off: the model's own
        timing says roughly where the sentence starts; the cut goes just before it rises out of the quiet gap."""
        wav, dur = self.tts(CARRIER + ' ' + ph, shift, speed)
        cum = np.concatenate([[0], np.cumsum(np.maximum(1, np.round(dur)))]) * HOP
        lo, hi, fr = int(cum[self.lead - 2]), min(len(wav), int(cum[self.lead] + .03 * SR)), 120
        e = np.array([np.sqrt(np.mean(wav[i:i + fr] ** 2)) for i in range(lo, hi - fr, fr)])
        k = int(np.argmin(e)); thr = 0.008 * np.abs(wav).max()
        while k + 1 < len(e) and e[k + 1] < thr: k += 1
        start = max(lo + int(np.argmin(e)) * fr, lo + k * fr - int(SR * .03))
        end = segments(wav)[-1][1] + int(SR * .1)
        return finish(wav[start:end])


def sentences(phrases):
    """Each sentence is recorded once, on its own: in "No! It is a horse." the model says "No!" very quietly,
    and in "bee... ball!" it runs the two together. The game joins the sentences with a pause (core.js)."""
    todo = {}
    for p in phrases:
        for part, _ in split_line(p['text']):
            isl = p['tag'] in ('letter', 'tryletter') and all(x.strip() in LETTER for x in part.split(','))
            if todo.get(part, isl) != isl: sys.exit(f'"{part}" is needed both as a letter name and as a word')
            todo[part] = isl
    return todo


def load_fixes(path, speed):
    """fixes.json: {speed: {sentence: {"ph": phonemes, "shift": style offset, "speed": factor}}}, found by retake.py
    for the few sentences a speech recogniser misheard (for example "It is six." heard as "It is sex.")"""
    return (json.load(open(path)) if path and os.path.exists(path) else {}).get(f'{speed:g}', {})


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--model', required=True); ap.add_argument('--lexicon', required=True)
    ap.add_argument('--voice', default='af_heart'); ap.add_argument('--speed', type=float, default=0.85)
    ap.add_argument('--out', required=True); ap.add_argument('--only', default='')
    ap.add_argument('--phrases', default=os.path.join(HERE, 'phrases.json'))
    ap.add_argument('--fixes', default=os.path.join(HERE, 'fixes.json'))
    a = ap.parse_args()
    import soundfile as sf
    v = Voice(a.model, a.lexicon, a.voice, a.speed)
    todo = sentences(json.load(open(a.phrases)))
    if a.only: todo = {k: x for k, x in todo.items() if k in a.only.split('|')}
    fixes = load_fixes(a.fixes, a.speed)
    os.makedirs(a.out, exist_ok=True)
    lp = os.path.join(a.out, 'lines.json')
    old = json.load(open(lp)) if os.path.exists(lp) else {}
    lines, made = {}, 0
    for n, (part, isl) in enumerate(todo.items()):
        fx = fixes.get(part, {})
        ph = fx.get('ph') or v.g2p(part, letter=isl)
        rec = {'ph': ph, 'letter': isl, 'shift': fx.get('shift', 0), 'speed': fx.get('speed', 1.0), 'voice': a.voice, 'base': a.speed}
        name = hashlib.sha1(part.encode()).hexdigest()[:10]
        was = old.get(part)
        if was and all(was.get(k) == x for k, x in rec.items()) and os.path.exists(os.path.join(a.out, name + '.wav')):
            lines[part] = was; continue                              # same take as last time
        sf.write(os.path.join(a.out, name + '.wav'), v.take(ph, rec['shift'], rec['speed']), SR)
        lines[part] = dict(rec, f=name); made += 1
        if made % 50 == 1: print(n, part, '->', ph, flush=True)
    if a.only: lines = dict(old, **lines)
    json.dump(lines, open(lp, 'w'), ensure_ascii=False, indent=1)
    print(f'{made} recorded, {len(lines) - made} kept')


if __name__ == '__main__':
    main()
