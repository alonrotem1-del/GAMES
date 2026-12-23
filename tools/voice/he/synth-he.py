"""Records the game's Hebrew sentences with the BlueV3 voice model ("maya", at 0.85 of its normal speed, for young children).

    python -I tools/voice/he/synth-he.py --models MODELS --out REC [--speed 0.85] [--only KEY ...]
    python -I tools/voice/he/synth-he.py --models MODELS --out REC --parts --asr TURBO_DIR --asr2 LARGE_DIR [--workers 4]   (and the parts)

MODELS is the downloaded notmax123/BlueV3-onnx folder (onnx/, voices/, frontend/renikud/, frontend/polyg2p_data/). Reads
phrases-he.json (from collect-he.js) and fixes-he.json, and writes REC/wav/<take id>.wav (44.1 kHz mono 16-bit, silence trimmed with
60 ms pads, -16 LUFS) and REC/lines.json {key: {f, input, ipa, take, seed, dur, syl, lufs, peak}}.

How a sentence is read: its input (the key, or fixes-he.json) has its Latin words tagged as English (<en>Yes</en>), and goes through
RenikudPlus (Hebrew letters to stressed IPA) with the model's own text normaliser off (it drops ':' and then misreads words). Words the
G2P misreads are put right from fixes-he.json: its "_words" table ({word: IPA}) wherever the word is, a sentence's own "words", or the
whole IPA of a sentence ({"ipa": "..."}). The take is made from the IPA with a fixed seed (from the IPA and the take number), 8 flow
steps and CFG 4, so the same IPA always gives the same audio: a take is only made again when its IPA, take number, voice or speed
changed, and two keys that read the same (the skill name with and without its final dot) share one file.

With --parts (or --parts-only), the parts of the stitched maths voice too: every number unit and fragment of phrases-he.json, cut out of
carrier takes and chosen by ear (parts_he.py: REC/parts/ and REC/parts.json).
"""
import argparse, hashlib, json, os, re, sys, time
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE, SPEED, STEPS, CFG = 'maya', 0.85, 8, 4.0
# the main step model in int8, on every computer: blue_onnx would pick it by itself only on x86 and ARM Linux (float32 on macOS), and
# float32 gives different audio for the same take id. All the takes were made in int8
PRECISION = 'int8'
PAD, TARGET_LUFS, PEAK = 0.06, -16.0, 0.89      # 60 ms of silence each side; -16 LUFS; peaks under -1 dBFS
VOWELS = re.compile(r'[aeiouəɛɪɔʊæɑʌ]+')


def load_json(p, default=None):
    if not os.path.exists(p):
        return default
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def fixes_of(path=os.path.join(HERE, 'fixes-he.json')):
    """(per sentence {input?, ipa?, words?, take?}, the words table {word: IPA} used in every sentence)"""
    f = load_json(path, {}) or {}
    f.pop('_doc', None)
    words = f.pop('_words', {})
    return {k: ({'input': v} if isinstance(v, str) else v) for k, v in f.items()}, words


HE_WORD = re.compile(r'[\u05d0-\u05ea][\u05d0-\u05ea\'"׳״-]*|[A-Za-z]+(?:[\'-][A-Za-z]+)*')
EDGE = re.compile(r'^([^\w\u02c8\u02cc\u0294\u0281]*)(.*?)([^\w\u02c8\u02cc\u0294\u0281]*)$')


def set_words(inp, ipa, table):
    """the G2P output with the words of the table read as the table says. The G2P keeps one IPA word per written word, so the
    words are matched by their place; a sentence where the counts differ is left as it is (and reported)."""
    if not table:
        return ipa, []
    m = re.fullmatch(r'<he>(.*)</he>', ipa.strip(), re.S)
    src = [w.strip('\'"׳״') for w in HE_WORD.findall(re.sub(r'</?en>', ' ', inp))]
    if not any(w in table for w in src):
        return ipa, []
    if not m:
        return ipa, ['not one Hebrew span']
    toks = m.group(1).split(' ')
    idx = [i for i, t in enumerate(toks) if re.search(r'[^\W\d_]', t)]
    if len(idx) != len(src):
        return ipa, [f'{len(src)} words but {len(idx)} in the IPA']
    for w, i in zip(src, idx):
        if w in table:
            pre, _, post = EDGE.match(toks[i]).groups()
            toks[i] = pre + table[w] + post
    return '<he>' + ' '.join(toks) + '</he>', []


# ---------- the model ----------
class Voice:
    def __init__(self, models, voice=VOICE, speed=SPEED):
        os.environ.setdefault('POLYG2P_DATA', os.path.join(models, 'frontend', 'polyg2p_data'))
        import blue_onnx
        self.blue = blue_onnx
        self.tts = blue_onnx.BlueTTS(onnx_dir=os.path.join(models, 'onnx'), style_json=os.path.join(models, 'voices', voice + '.json'),
                                     precision=PRECISION)      # given here, so BLUE_ONNX_PRECISION cannot change it
        self.sr = self.tts.sample_rate
        self.voice, self.speed = voice, speed

    def ipa(self, text):
        return self.canon(self.tts.tts.g2p.phonemize(self.blue.tag_latin_runs(text, 'he'), lang='he'))

    def canon(self, ipa):
        """the IPA with the final '.' the model adds anyway when it has no sign at its end, so "חילוק" and "חילוק." are one take"""
        from blue_onnx.ipa_text import TERMINAL
        ipa = ipa.strip()
        m = re.match(r'^(.*?)(</[a-z]+>)?$', ipa, re.S)
        body, close = m.group(1).rstrip(), m.group(2) or ''
        return ipa if TERMINAL.search(body) else body + '.' + close

    def take(self, ipa, seed):
        np.random.seed(seed)       # the flow sampler draws its start noise from np.random
        a, _ = self.tts.synthesize(ipa, lang='he', speed=self.speed, total_step=STEPS, cfg_scale=CFG, text_is_phonemes=True)
        return np.asarray(a, dtype=np.float32).reshape(-1)


def take_id(voice, speed, ipa, take):
    return hashlib.sha1(f'{voice}|{speed}|{STEPS}|{CFG}|{take}|{ipa}'.encode()).hexdigest()[:12]


def seed_of(ipa, take):
    return (int(hashlib.sha1(ipa.encode()).hexdigest()[:8], 16) + 7919 * take) % (2 ** 31)


def syllables(ipa):
    return len(VOWELS.findall(re.sub(r'<[^>]*>', '', ipa)))


# ---------- loudness (ITU-R BS.1770: K-weighting, 400 ms blocks, gates at -70 LUFS and -10 LU) ----------
def _k_weight_gain(n, sr):
    f = np.fft.rfftfreq(n, 1 / sr)
    w = 2 * np.pi * f / sr
    z = np.exp(-1j * w)

    def biquad(b, a):
        return (b[0] + b[1] * z + b[2] * z * z) / (a[0] + a[1] * z + a[2] * z * z)

    def shelf():
        f0, G, Q = 1681.974450955533, 3.999843853973347, 0.7071752369554196
        K = np.tan(np.pi * f0 / sr); Vh = 10 ** (G / 20); Vb = Vh ** 0.4996667741545416
        a0 = 1 + K / Q + K * K
        return biquad([(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0],
                      [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0])

    def highpass():
        f0, Q = 38.13547087602444, 0.5003270373238773
        K = np.tan(np.pi * f0 / sr)
        a0 = 1 + K / Q + K * K
        return biquad([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0])

    return shelf() * highpass()


def lufs(a, sr):
    n = len(a)
    if n < int(0.4 * sr):
        a = np.pad(a, (0, int(0.4 * sr) - n)); n = len(a)
    y = np.fft.irfft(np.fft.rfft(a) * _k_weight_gain(n, sr), n)
    blk, hop = int(0.4 * sr), int(0.1 * sr)
    ms = np.array([np.mean(y[i:i + blk] ** 2) for i in range(0, n - blk + 1, hop)])
    lk = -0.691 + 10 * np.log10(ms + 1e-12)
    g = ms[lk > -70]
    if not len(g):
        return -70.0
    rel = -0.691 + 10 * np.log10(np.mean(g)) - 10
    g = ms[(lk > -70) & (lk > rel)]
    return float(-0.691 + 10 * np.log10(np.mean(g)))


# ---------- finishing a take ----------
def speech_span(a, sr, rel_db=-42.0, abs_db=-55.0):
    """(start, end) samples of the speech: 10 ms frames louder than max(-42 dB under the loudest frame, -55 dBFS)"""
    fr = int(0.01 * sr)
    e = np.array([np.sqrt(np.mean(a[i:i + fr] ** 2) + 1e-12) for i in range(0, max(1, len(a) - fr + 1), fr)])
    db = 20 * np.log10(e)
    on = np.where(db > max(db.max() + rel_db, abs_db))[0]
    if not len(on):
        return 0, len(a)
    return on[0] * fr, min(len(a), (on[-1] + 1) * fr)


def limit(a, sr, thr=PEAK):
    """a gentle peak limiter: gain from each 1 ms block's peak, held 3 ms either side and smoothed over 5 ms"""
    b = int(0.001 * sr)
    n = (len(a) + b - 1) // b
    pk = np.abs(np.pad(a, (0, n * b - len(a)))).reshape(n, b).max(axis=1)
    g = np.minimum(1.0, thr / np.maximum(pk, 1e-9))
    if g.min() >= 1.0:
        return a
    g = np.array([g[max(0, i - 3):i + 4].min() for i in range(n)])
    g = np.convolve(np.pad(g, 2, mode='edge'), np.ones(5) / 5, mode='valid')
    return a * np.repeat(g, b)[:len(a)]


def finish(a, sr):
    s, e = speech_span(a, sr)
    p = int(PAD * sr)
    a = a[max(0, s - p // 3):min(len(a), e + p // 3)].astype(np.float64)       # a little of the model's own edge, then digital silence
    f = int(0.008 * sr)
    if len(a) > 2 * f:
        a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    a = np.concatenate([np.zeros(p - p // 3), a, np.zeros(p - p // 3)])
    lu = lufs(a, sr)
    a = a * 10 ** ((TARGET_LUFS - lu) / 20)
    a = limit(a, sr)
    return a.astype(np.float32), (e - s) / sr


def write_wav(path, a, sr):
    import soundfile as sf
    sf.write(path, a, sr, subtype='PCM_16')


def make(v, key, inp, ipa, take, wavdir):
    """one take of one sentence -> its row in lines.json (the file is kept when it exists)"""
    tid = take_id(v.voice, v.speed, ipa, take)
    path = os.path.join(wavdir, tid + '.wav')
    if os.path.exists(path) and os.path.exists(path + '.json'):
        return load_json(path + '.json'), False
    seed = seed_of(ipa, take)
    a, speech = finish(v.take(ipa, seed), v.sr)
    write_wav(path, a, v.sr)
    row = {'f': tid, 'input': inp, 'ipa': ipa, 'take': take, 'seed': seed, 'dur': round(len(a) / v.sr, 3), 'speech': round(speech, 3),
           'syl': syllables(ipa), 'lufs': round(lufs(a, v.sr), 2), 'peak': round(float(np.abs(a).max()), 3)}
    with open(path + '.json', 'w', encoding='utf-8') as f:
        json.dump(row, f, ensure_ascii=False)
    return row, True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--models', required=True, help='the notmax123/BlueV3-onnx folder')
    ap.add_argument('--out', required=True, help='recordings folder (wav/ + lines.json)')
    ap.add_argument('--phrases', default=os.path.join(HERE, 'phrases-he.json'))
    ap.add_argument('--fixes', default=os.path.join(HERE, 'fixes-he.json'))
    ap.add_argument('--voice', default=VOICE)
    ap.add_argument('--speed', type=float, default=SPEED)
    ap.add_argument('--only', nargs='*', help='only these keys')
    ap.add_argument('--parts', action='store_true', help='also the maths parts (number units and fragments: parts_he.py); needs --asr and --asr2')
    ap.add_argument('--parts-only', action='store_true', help='the parts only, no sentence')
    ap.add_argument('--asr', help='ivrit-ai/whisper-large-v3-turbo-ct2 (hears the parts\' takes)')
    ap.add_argument('--asr2', help='ivrit-ai/whisper-large-v3-ct2 (the second opinion on an uncut part take)')
    ap.add_argument('--workers', type=int, default=os.cpu_count() or 4, help='parallel processes for the parts (one thread each)')
    ap.add_argument('--hejs', default=os.path.join(HERE, '..', '..', '..', 'robi', 'voice', 'he.js'),
                    help="the shipped voice: its sentences' median voiced RMS is the parts' loudness")
    a = ap.parse_args()
    if a.parts_only:
        a.parts = True
    if a.parts and not (a.asr and a.asr2):
        ap.error('--parts needs --asr and --asr2')
    phrases = load_json(a.phrases)
    fixes, words = fixes_of(a.fixes)
    wavdir = os.path.join(a.out, 'wav')
    os.makedirs(wavdir, exist_ok=True)
    out_path = os.path.join(a.out, 'lines.json')
    lines = load_json(out_path, {}) or {}
    if a.parts:
        sys.path.insert(0, HERE)         # parts_he (also for its worker processes, which get this path)
    if a.parts_only:
        import parts_he
        parts_he.run(a, phrases, fixes, words)
        return
    v = Voice(a.models, a.voice, a.speed)
    keys = [k for k in phrases if phrases[k].get('kind', 'sentence') == 'sentence' and (not a.only or k in a.only)]
    t0, made = time.time(), 0
    for i, k in enumerate(keys):
        fx = fixes.get(k, {})
        inp = phrases[k]['input']
        if fx.get('ipa'):
            ipa = v.canon(fx['ipa'])
        else:
            ipa, why = set_words(inp, v.ipa(inp), dict(words, **fx.get('words', {})))
            if why:
                print(f'words table not used for "{k}": {why[0]}', flush=True)
        row, new = make(v, k, inp, ipa, int(fx.get('take', 0)), wavdir)
        lines[k] = dict(row, area=phrases[k]['area'])
        made += new
        if new and made % 25 == 0:
            print(f'{i + 1}/{len(keys)} ({made} new, {time.time() - t0:.0f} s)', flush=True)
    if not a.only:
        lines = {k: lines[k] for k in phrases if k in lines}      # sentences the game no longer says are dropped
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(lines, f, ensure_ascii=False, indent=1)
    with open(os.path.join(a.out, 'voice.json'), 'w', encoding='utf-8') as f:      # the voice's name in he.js
        json.dump({'id': f'blue-{a.voice}-{a.speed:g}', 'model': 'notmax123/BlueV3-onnx v3.0.1', 'voice': a.voice, 'speed': a.speed, 'steps': STEPS, 'cfg': CFG,
                   'precision': PRECISION}, f)
    sp = [r['syl'] / r['speech'] for r in lines.values() if r['speech'] > 0.6 and r['syl'] >= 4]
    print(f'{len(keys)} sentences, {made} new takes in {time.time() - t0:.0f} s; audio {sum(r["dur"] for r in lines.values()) / 60:.1f} min; '
          f'pace median {np.median(sp):.2f} syllables/s' if sp else '')
    if a.parts:
        del v
        import gc, parts_he
        gc.collect()
        parts_he.run(a, phrases, fixes, words)


if __name__ == '__main__':
    main()
