"""Shared helpers for the maths-voice listening prototype (read-only use of the repo's synth-he.py and check-he.py).
Run with the voice venv's python and -I. Scratch only under mathvoice/proto/."""
import importlib.util, os, sys, json, re, subprocess, hashlib, time
import numpy as np, soundfile as sf

ROOT = '/tmp/claude-0/s/597170894939/scratchpad'
MV = ROOT + '/mathvoice'
PROTO = MV + '/proto'
HV = ROOT + '/he-voice/models'
MODELS = HV + '/notmax123__BlueV3-onnx'
TURBO = HV + '/ivrit-ai__whisper-large-v3-turbo-ct2'
LARGE = HV + '/ivrit-ai__whisper-large-v3-ct2'
HE = '/home/user/GAMES/tools/voice/he'
CACHE = PROTO + '/cache'
TMP = PROTO + '/tmp'
os.makedirs(CACHE, exist_ok=True); os.makedirs(TMP, exist_ok=True)


def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


SY = _load('synth_he', HE + '/synth-he.py')
CH = _load('check_he', HE + '/check-he.py')
PK = _load('pack_he', HE + '/pack-he.py')
FIXES, WORDS = SY.fixes_of(HE + '/fixes-he.json')

_v = None


def voice():
    global _v
    if _v is None:
        _v = SY.Voice(MODELS)
    return _v


def ipa_of(text, words=None):
    """G2P of the text with the fixes-he.json _words table and the given per-word IPA (the unit IPAs)"""
    v = voice()
    tab = dict(WORDS); tab.update(words or {})
    ipa, why = SY.set_words(text, v.ipa(text), tab)
    if why:
        raise ValueError(f'{text}: {why}')
    return ipa


def synth(ipa, take=0):
    """one take with the exact synth-he.py settings; returns (finished audio: trimmed, 60 ms pads, -16 LUFS, limited), tid, raw speech s"""
    v = voice()
    tid = SY.take_id(v.voice, v.speed, ipa, take)
    p = f'{CACHE}/{tid}.wav'
    if os.path.exists(p) and os.path.exists(p + '.json'):
        a, sr = sf.read(p, dtype='float32')
        return a, tid, json.load(open(p + '.json'))
    t0 = time.time()
    raw = v.take(ipa, SY.seed_of(ipa, take))
    a, speech = SY.finish(raw, v.sr)
    sf.write(p, a, v.sr, subtype='PCM_16')
    a, _ = sf.read(p, dtype='float32')
    meta = {'ipa': ipa, 'take': take, 'seed': SY.seed_of(ipa, take), 'speech': round(speech, 3), 'dur': round(len(a) / v.sr, 3),
            'secs': round(time.time() - t0, 3)}
    json.dump(meta, open(p + '.json', 'w'), ensure_ascii=False)
    return a, tid, meta


def sr():
    return voice().sr


# ---------- ears ----------
_ears = {}


def ear(which='turbo'):
    if which not in _ears:
        _ears[which] = CH.Ear(TURBO if which == 'turbo' else LARGE)
    return _ears[which]


def write(path, a, rate):
    sf.write(path, np.asarray(a, np.float32), rate, subtype='PCM_16')


def hear(a, rate, which='turbo'):
    p = f'{TMP}/hear-{os.getpid()}.wav'
    write(p, a, rate)
    return ear(which).hear(p)


def listen(ref, a, rate):
    """check-he.py's rule: turbo; on rank 2 large-v3 gives a second opinion (rank 1 when it hears it right)"""
    t, p = hear(a, rate, 'turbo')
    j = CH.judge(ref, t)
    res = {'asr': t, 'p': p, 'rank': j[0], 'dist': j[1]}
    if j[0] == 2:
        t2, p2 = hear(a, rate, 'large')
        j2 = CH.judge(ref, t2)
        res.update(asr2=t2, rank2=j2[0])
        if j2[0] < 2:
            res['rank'], res['dist'] = 1, 0
    return res


# ---------- signal tools ----------
def frames_db(a, rate, win=0.01, hop=0.01):
    n, h = int(win * rate), int(hop * rate)
    if len(a) < n:
        return np.array([-120.0])
    idx = np.arange(0, len(a) - n + 1, h)
    e = np.array([np.sqrt(np.mean(a[i:i + n] ** 2) + 1e-12) for i in idx])
    return 20 * np.log10(e)


def voiced_rms(a, rate):
    """RMS over the speech frames (10 ms frames within 30 dB of the loudest)"""
    db = frames_db(a, rate)
    m = db > db.max() - 30
    n = int(0.01 * rate)
    fr = [a[i * n:(i + 1) * n] for i in np.where(m)[0]]
    x = np.concatenate(fr) if fr else a
    return float(np.sqrt(np.mean(x ** 2) + 1e-12))


def yin_f0(a, rate, fmin=110, fmax=420, win=0.04, hop=0.01, thr=0.15):
    """F0 track (Hz, 0 = unvoiced), one value per 10 ms"""
    W = int(win * rate); h = int(hop * rate)
    lo, hi = int(rate / fmax), int(rate / fmin)
    out = []
    for i in range(0, max(0, len(a) - W - hi), h):
        x = a[i:i + W + hi].astype(np.float64)
        if np.sqrt(np.mean(x[:W] ** 2)) < 0.01:
            out.append(0.0); continue
        x0 = x[:W]
        cs = np.concatenate([[0], np.cumsum(x ** 2)])
        e0 = cs[W]
        et = cs[np.arange(hi + 1) + W] - cs[np.arange(hi + 1)]
        n = 1 << int(np.ceil(np.log2(W + hi + W)))
        cr = np.fft.irfft(np.conj(np.fft.rfft(x0, n)) * np.fft.rfft(x, n), n)[:hi + 1]
        d = e0 + et - 2 * cr
        d[0] = 0
        cm = np.cumsum(d[1:]); dn = np.ones(hi + 1)
        dn[1:] = d[1:] * np.arange(1, hi + 1) / np.maximum(cm, 1e-12)
        seg = dn[lo:hi]
        below = np.where(seg < thr)[0]
        if len(below):
            k = below[0]
            while k + 1 < len(seg) and seg[k + 1] < seg[k]:
                k += 1
        else:
            k = int(np.argmin(seg))
            if seg[k] > 0.35:
                out.append(0.0); continue
        tau = lo + k
        if 1 <= tau < hi:
            y0, y1, y2 = dn[tau - 1], dn[tau], dn[tau + 1]
            den = y0 - 2 * y1 + y2
            tau = tau + (0.5 * (y0 - y2) / den if abs(den) > 1e-12 else 0)
        out.append(rate / tau)
    f = np.array(out)
    # remove octave jumps against a running median
    v = f > 0
    if v.sum() > 5:
        med = np.median(f[v])
        f[(f > 0) & ((f > med * 1.8) | (f < med / 1.8))] = 0
    return f


def st(a, b):
    return 12 * np.log2(a / b)


def f0_stats(a, rate):
    """median, onset (first 100 ms voiced), end (last 100 ms voiced) F0 in Hz; None if too little voicing"""
    f = yin_f0(a, rate)
    vo = f[f > 0]
    if len(vo) < 8:
        return None
    return {'med': round(float(np.median(vo)), 1), 'on': round(float(np.median(vo[:10])), 1), 'end': round(float(np.median(vo[-10:])), 1)}


_melfb = {}


def mfcc(a, rate, hop=0.005, win=0.025, n_mels=40, n_mfcc=13):
    n = int(win * rate); h = int(hop * rate); nfft = 1 << int(np.ceil(np.log2(n)))
    key = (rate, nfft, n_mels)
    if key not in _melfb:
        mel = lambda f: 2595 * np.log10(1 + f / 700)
        imel = lambda m: 700 * (10 ** (m / 2595) - 1)
        pts = imel(np.linspace(mel(60), mel(min(8000, rate / 2)), n_mels + 2))
        bins = np.floor((nfft + 1) * pts / rate).astype(int)
        fb = np.zeros((n_mels, nfft // 2 + 1))
        for i in range(n_mels):
            l, c, r = bins[i], bins[i + 1], bins[i + 2]
            for k in range(l, c):
                fb[i, k] = (k - l) / max(1, c - l)
            for k in range(c, r):
                fb[i, k] = (r - k) / max(1, r - c)
        dct = np.cos(np.pi / n_mels * (np.arange(n_mels)[None, :] + 0.5) * np.arange(n_mfcc)[:, None])
        _melfb[key] = (fb, dct)
    fb, dct = _melfb[key]
    win_ = np.hanning(n)
    a = np.concatenate([np.zeros(n // 2), a, np.zeros(n // 2)])
    idx = np.arange(0, len(a) - n + 1, h)
    fr = np.stack([a[i:i + n] * win_ for i in idx])
    p = np.abs(np.fft.rfft(fr, nfft)) ** 2
    lm = np.log(p @ fb.T + 1e-8)
    c = lm @ dct.T
    return c[:, 1:], lm


def subseq_dtw(R, Q, pen=0.3):
    """align the whole of R (n x d) to a part of Q (m x d): returns (a, b) frame indices in Q (inclusive) and the mean cost"""
    n, m = len(R), len(Q)
    C = np.sqrt(((R[:, None, :] - Q[None, :, :]) ** 2).sum(-1))
    C = C / C.mean()
    A = np.full((n, m), np.inf); B = np.zeros((n, m), np.int8)
    A[0] = C[0]
    for i in range(1, n):
        prev = A[i - 1]
        diag = np.concatenate([[np.inf], prev[:-1]])
        up = prev + pen
        best = np.minimum(diag, up); B[i] = np.where(diag <= up, 0, 1)
        row = C[i] + best
        # horizontal steps (Q advances, R stays): sequential
        for j in range(1, m):
            hv = row[j - 1] + C[i, j] + pen          # horizontal step from (i, j-1)
            if hv < row[j]:
                row[j] = hv; B[i, j] = 2
        A[i] = row
    b = int(np.argmin(A[n - 1])); cost = A[n - 1, b] / n
    i, j = n - 1, b
    while i > 0:
        s = B[i, j]
        if s == 0:
            i, j = i - 1, j - 1
        elif s == 1:
            i = i - 1
        else:
            j = j - 1
    return j, b, float(cost)


def energy_track(a, rate, win=0.008, hop=0.002):
    n, h = int(win * rate), int(hop * rate)
    idx = np.arange(0, max(1, len(a) - n + 1), h)
    e = np.array([np.sqrt(np.mean(a[i:i + n] ** 2) + 1e-12) for i in idx])
    return idx + n // 2, 20 * np.log10(e)


def dip_near(a, rate, t, lo=-0.035, hi=0.035):
    """the sample of the quietest 8 ms near time t (s)"""
    c, db = energy_track(a, rate)
    w = (c >= (t + lo) * rate) & (c <= (t + hi) * rate)
    if not w.any():
        return int(t * rate)
    k = np.where(w)[0][np.argmin(db[w])]
    return int(c[k])


def rc_fade(x, rate, ms=5, side='both'):
    x = x.copy(); n = min(len(x) // 2, int(ms / 1000 * rate))
    if n > 1:
        r = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))
        if side in ('both', 'in'):
            x[:n] *= r
        if side in ('both', 'out'):
            x[-n:] *= r[::-1]
    return x


# ---------- pack codec and runtime ----------
def to_pack_mp3(wav_path, kbps=32):
    return PK.mp3(wav_path, kbps)


def decode_mp3(b, rate=24000):
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'mp3', '-i', '-', '-ac', '1', '-ar', str(rate), '-f', 'f32le', '-'],
                         input=b, capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32).copy()


def runtime_span(a, rate, thr_db=-45.0, guard=(0.015, 0.025)):
    """design §4.2: 10 ms RMS windows, first/last above -45 dBFS, 15 ms guard before and 25 ms after"""
    n = int(0.01 * rate)
    k = len(a) // n
    if k == 0:
        return 0, len(a)
    e = 20 * np.log10(np.sqrt((a[:k * n].reshape(k, n) ** 2).mean(1) + 1e-12))
    on = np.where(e > thr_db)[0]
    if not len(on):
        return 0, len(a)
    s = max(0, on[0] * n - int(guard[0] * rate)); t = min(len(a), (on[-1] + 1) * n + int(guard[1] * rate))
    return s, t


def he_join(chans, gaps, rate, fade_ms=4):
    """design §4.3 heJoin: spans copied into one buffer with fixed gaps, a 4 ms raised-cosine fade at every unit edge"""
    out = []
    for i, c in enumerate(chans):
        out.append(rc_fade(c, rate, fade_ms))
        if i < len(chans) - 1:
            out.append(np.zeros(int(round(gaps[i] / 1000 * rate)), np.float32))
    return np.concatenate(out).astype(np.float32)


def mp3_out(a, rate, path, kbps=48):
    p = f'{TMP}/out-{os.getpid()}.wav'
    write(p, a, rate)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', path], check=True)


def lufs(a, rate):
    return SY.lufs(np.asarray(a, np.float64), rate)


def signal_issues(a, rate, text, speech):
    p = f'{TMP}/sig-{os.getpid()}.wav'
    write(p, a, rate)
    return CH.signal(p, {'input': text, 'speech': speech})


def best_take(text, ipa, takes=4, log=None):
    """check-he.py's loop for one whole take: hear take 0, retake with seeds 1..takes while misheard; keep the best"""
    cands = []
    for tk in range(0, takes + 1):
        a, tid, meta = synth(ipa, tk)
        r = listen(text, a, sr())
        r['sig'] = signal_issues(a, sr(), text, meta['speech'])
        r.update(take=tk, tid=tid, speech=meta['speech'], dur=meta['dur'], synth_s=meta['secs'])
        cands.append((a, r))
        if log:
            log(f'  take {tk}: rank {r["rank"]} "{r["asr"]}"' + (f' | large: "{r.get("asr2")}"' if 'asr2' in r else '') + (f' sig {r["sig"]}' if r['sig'] else ''))
        if r['rank'] < 2 and not r['sig']:
            break
    a, r = min(cands, key=lambda c: (c[1]['rank'] == 2, len(c[1]['sig']), c[1]['dist'], c[1]['take']))
    r['tries'] = [[c[1]['take'], c[1]['asr'], c[1]['rank']] for c in cands]
    return a, r


def speech_only(a, rate):
    s, e = SY.speech_span(a, rate)
    return a[s:e]


def locate(ref, host, rate, hop=0.005):
    """where the (trimmed) reference take sits inside the host take: (start s, end s, cost)"""
    R, _ = mfcc(speech_only(ref, rate), rate, hop=hop)
    Q, _ = mfcc(host, rate, hop=hop)
    a, b, c = subseq_dtw(R, Q)
    return a * hop, (b + 1) * hop, c


def cut(host, rate, t0, t1, left=True, right=True, pad=0.06, fade_ms=5):
    """cut [t0, t1] out of the host at the quietest 8 ms near each edge; a raised-cosine fade at each cut; 60 ms of silence each side"""
    s = dip_near(host, rate, t0, -0.03, 0.02) if left else 0
    e = dip_near(host, rate, t1, -0.02, 0.04) if right else len(host)
    x = host[s:e].astype(np.float32)
    if left:
        x = rc_fade(x, rate, fade_ms, 'in')
    if right:
        x = rc_fade(x, rate, fade_ms, 'out')
    if left or right:
        z = np.zeros(int(pad * rate), np.float32)
        x = np.concatenate([z if left else np.zeros(0, np.float32), x, z if right else np.zeros(0, np.float32)])
    return x, s / rate, e / rate


def norm_part(x, rate, target):
    """design §5.2: a part is normalised on its voiced span to the sentences' median speech RMS, then peak-limited (-1 dBFS)"""
    g = target / max(voiced_rms(x, rate), 1e-6)
    return SY.limit((x * g).astype(np.float64), rate).astype(np.float32)


def closure_cut(a, rate, t, lo=-0.06, hi=0.04, rel=-30.0, min_len=0.01):
    """the start of the silent stop closure nearest to time t (the /k/ of "כפול" or the /t/ of a carrier "תשעה" after the unit), or None"""
    c, db = energy_track(a, rate)
    mx = db.max()
    w = np.where((c >= (t + lo) * rate) & (c <= (t + hi) * rate))[0]
    runs, run = [], []
    for k in w:
        if db[k] < mx + rel:
            run.append(k)
        else:
            if len(run) * 0.002 >= min_len:
                runs.append(run)
            run = []
    if len(run) * 0.002 >= min_len:
        runs.append(run)
    if not runs:
        return None
    best = min(runs, key=lambda r: abs(c[r[0]] / rate - t))
    return int(c[best[0]]) + int(0.003 * rate)


def cut2(host, rate, t0, t1, left=True, right=True, pad=0.06, fade_ms=5):
    """like cut(), but the right edge is the start of the stop closure next to the unit's end when there is one"""
    s = dip_near(host, rate, t0, -0.03, 0.02) if left else 0
    e = len(host)
    if right:
        e = closure_cut(host, rate, t1)
        how = 'closure'
        if e is None:
            e = dip_near(host, rate, t1, -0.04, 0.02); how = 'dip'
    x = host[s:e].astype(np.float32)
    if left:
        x = rc_fade(x, rate, fade_ms, 'in')
    if right:
        x = rc_fade(x, rate, fade_ms, 'out')
    z = np.zeros(int(pad * rate), np.float32)
    x = np.concatenate([z if left else np.zeros(0, np.float32), x, z if right else np.zeros(0, np.float32)])
    return x, s / rate, e / rate


VOICELESS = 'ʃsχtkpfhʦʧθ'
VOWELS_IPA = 'aeiouəɛɪɔʊæɑʌ'


def first_sound(ipa):
    s = re.sub(r'<[^>]*>|[ˈˌ.,?!:;]', '', ipa).strip()
    return s[:1]


def last_sound(ipa):
    s = re.sub(r'<[^>]*>|[ˈˌ.,?!:;]', '', ipa).strip()
    return s[-1:]


def voicing_edges(a, rate, hop=0.002, win=0.03):
    """times (s) where voicing stops (offsets) and starts (onsets), from a fine YIN track (gaps of 1-2 frames filled)"""
    f = yin_f0(a, rate, win=win, hop=hop)
    v = f > 0
    for i in range(1, len(v) - 2):            # fill tiny gaps
        if not v[i] and v[i - 1] and (v[i + 1] or v[i + 2]):
            v[i] = True
    offs, ons = [], []
    for i in range(len(v) - 3):
        if v[i] and not v[i + 1] and not v[i + 2] and not v[i + 3]:
            offs.append(i * hop + win / 2 + hop)
        if not v[i] and v[i + 1] and v[i + 2] and v[i + 3]:
            ons.append((i + 1) * hop + win / 2)
    return offs, ons


def nearest(ts, t, lo, hi):
    c = [x for x in ts if t + lo <= x <= t + hi]
    return min(c, key=lambda x: abs(x - t)) if c else None


def cut3(host, rate, t0, t1, ipa, left=True, right=True, pad=0.06, fade_ms=5):
    """the cut rules after the first run: left edge at the voicing offset of the word before when the unit starts voiceless, else the
    quietest point; right edge at the stop closure after the unit, else (a unit ending in a vowel) at its voicing offset, else the
    quietest point"""
    offs, ons = voicing_edges(host, rate)
    how = []
    s = 0
    if left:
        x = nearest(offs, t0, -0.04, 0.04) if first_sound(ipa) in VOICELESS else None
        s = int(x * rate) if x is not None else dip_near(host, rate, t0, -0.03, 0.02)
        how.append('L:voicing' if x is not None else 'L:dip')
    e = len(host)
    if right:
        e = closure_cut(host, rate, t1)
        h = 'R:closure'
        if e is None and last_sound(ipa) in VOWELS_IPA:
            x = nearest(offs, t1, -0.15, 0.04)
            if x is not None:
                e = int((x + 0.008) * rate); h = 'R:voicing'
        if e is None:
            e = dip_near(host, rate, t1, -0.04, 0.02); h = 'R:dip'
        how.append(h)
    x = host[s:e].astype(np.float32)
    if left:
        x = rc_fade(x, rate, fade_ms, 'in')
    if right:
        x = rc_fade(x, rate, fade_ms, 'out')
    z = np.zeros(int(pad * rate), np.float32)
    x = np.concatenate([z if left else np.zeros(0, np.float32), x, z if right else np.zeros(0, np.float32)])
    return x, s / rate, e / rate, ' '.join(how)


def word_times(a, rate):
    """the turbo ear's words with their times (digits banned)"""
    m = ear('turbo')
    p = f'{TMP}/wt-{os.getpid()}.wav'
    write(p, a, rate)
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    segs, _ = m.m.transcribe(np.frombuffer(pcm, np.float32), language='he', beam_size=5, vad_filter=False, condition_on_previous_text=False,
                             word_timestamps=True, suppress_tokens=m.ban)
    return [(w.word.strip(), w.start, w.end) for s in segs for w in (s.words or [])]


def region_of(a, rate, carrier_text, i0, i1):
    """the part of a carrier take where words i0..i1-1 are (whisper word times when its word count matches; else by letters)"""
    cw = carrier_text.split()
    wt = word_times(a, rate)
    if len(wt) == len(cw):
        return max(0.0, wt[i0][1] - 0.15), min(len(a) / rate, wt[i1 - 1][2] + 0.15), 'whisper'
    n = [len(w) for w in cw]
    s0, e0 = SY.speech_span(a, rate)
    d = (e0 - s0) / rate
    t0 = s0 / rate + d * sum(n[:i0]) / sum(n); t1 = s0 / rate + d * sum(n[:i1]) / sum(n)
    return max(0.0, t0 - 0.25), min(len(a) / rate, t1 + 0.25), 'letters'


def subseq_dtw_path(R, Q, pen=0.3):
    """as subseq_dtw, also returning the path as {R frame: first Q frame}"""
    n, m = len(R), len(Q)
    C = np.sqrt(((R[:, None, :] - Q[None, :, :]) ** 2).sum(-1)); C = C / C.mean()
    A = np.full((n, m), np.inf); B = np.zeros((n, m), np.int8); A[0] = C[0]
    for i in range(1, n):
        prev = A[i - 1]; diag = np.concatenate([[np.inf], prev[:-1]]); up = prev + pen
        best = np.minimum(diag, up); B[i] = np.where(diag <= up, 0, 1); row = C[i] + best
        for j in range(1, m):
            hv = row[j - 1] + C[i, j] + pen
            if hv < row[j]:
                row[j] = hv; B[i, j] = 2
        A[i] = row
    b = int(np.argmin(A[n - 1])); i, j = n - 1, b; path = {i: j}
    while i > 0:
        s = B[i, j]
        if s == 0: i, j = i - 1, j - 1
        elif s == 1: i -= 1
        else: j -= 1
        path[i] = j
    return path
