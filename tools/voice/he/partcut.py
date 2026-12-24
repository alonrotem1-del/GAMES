"""The signal tools of the maths voice's parts (docs/math-voice/plan.md §5): where a unit sits in its carrier take (MFCC subsequence DTW),
the cut rules (cut3), the loudness of a part (norm_part), its F0 (YIN) and the pack's decode. Copied unchanged from math-proto/lib.py, the
prototype these rules were tuned on (docs/math-voice/prototype.md), so the pipeline cuts exactly as the listening tests did; lib.py keeps
its own copy for the prototype's scripts. SY is synth-he.py (speech_span, limit): set by the caller (synth-he.py, check-he.py)."""
import re, subprocess
import numpy as np

SY = None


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


def decode_mp3(b, rate=24000):
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'mp3', '-i', '-', '-ac', '1', '-ar', str(rate), '-f', 'f32le', '-'],
                         input=b, capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.float32).copy()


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


def mid_sound(host, rate, t, inside=-30.0, outside=-25.0):
    """a right cut at time t (s), made before a word that starts with a voiceless stop (כפול, תשע), that is not at that stop's closure:
    loud in the 15 ms before it (the unit's end) and in the 3-18 ms after it, against the take's loudest 10 ms. A closure of /k/ or /t/ is
    silent for 30 ms or more, so such a cut sits in a short dip after the stop's release, and the part keeps that release (the /k/ of
    כפול heard as "אחת כ..." in "אחת לשתיים"). Before any other word (ו, ב, ש, the vowel of אחת) a short dip can be the true boundary:
    the caller does not ask then."""
    def db(x):
        return 20 * np.log10(np.sqrt(np.mean(np.asarray(x, np.float64) ** 2)) + 1e-9) if len(x) else -180.0
    w = int(rate * 0.01)
    mx = max(db(host[i:i + w]) for i in range(0, max(1, len(host) - w), w))
    e = int(t * rate)
    return db(host[max(0, e - int(0.015 * rate)):e]) - mx > inside and db(host[e + int(0.003 * rate):e + int(0.018 * rate)]) - mx > outside


def speech_only(a, rate):
    s, e = SY.speech_span(a, rate)
    return a[s:e]


def locate(ref, host, rate, hop=0.005):
    """where the (trimmed) reference take sits inside the host take: (start s, end s, cost)"""
    R, _ = mfcc(speech_only(ref, rate), rate, hop=hop)
    Q, _ = mfcc(host, rate, hop=hop)
    a, b, c = subseq_dtw(R, Q)
    return a * hop, (b + 1) * hop, c


def norm_part(x, rate, target):
    """design §5.2: a part is normalised on its voiced span to the sentences' median speech RMS, then peak-limited (-1 dBFS)"""
    g = target / max(voiced_rms(x, rate), 1e-6)
    return SY.limit((x * g).astype(np.float64), rate).astype(np.float32)
